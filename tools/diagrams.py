#!/usr/bin/env python3
"""Generate the concept diagrams as crisp, theme-aware SVGs into public/diagrams/.

Run: python3 tools/diagrams.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "diagrams"
OUT.mkdir(parents=True, exist_ok=True)

STYLE = """
<style>
  .bg{fill:none}
  .box{fill:#363c46;stroke:#5d6878;stroke-width:1.5}
  .hl{fill:#3d3529;stroke:#ff9f43;stroke-width:1.5}
  .b{fill:#2f3a48;stroke:#5fb3ff;stroke-width:1.5}
  .g{fill:#2f4036;stroke:#7ee08a;stroke-width:1.5}
  .p{fill:#3a3146;stroke:#c792ea;stroke-width:1.5}
  .grp{fill:none;stroke:#5d6878;stroke-width:1.2;stroke-dasharray:5 4}
  text{font-family:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,monospace;fill:#dfe4ec;font-size:14px}
  .t{font-weight:700}
  .s{fill:#9aa5b5;font-size:12px}
  .lbl{fill:#9aa5b5;font-size:12px}
  .acc{fill:#ff9f43}
  .ln{stroke:#8b96a8;stroke-width:1.6;fill:none}
  .lo{stroke:#ff9f43;stroke-width:1.8;fill:none}
  .ah{fill:#8b96a8}.aho{fill:#ff9f43}
</style>
<defs>
  <marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker>
  <marker id="o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="aho" d="M0,0 L10,5 L0,10 z"/></marker>
</defs>
"""


class D:
    def __init__(self, w, h, title):
        self.w, self.h, self.title, self.parts = w, h, title, []

    def box(self, x, y, w, h, t, s=None, cls="box"):
        self.parts.append(f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{h}" rx="6"/>')
        cy = y + h / 2 + (5 if s is None else -3)
        self.parts.append(f'<text class="t" x="{x + w/2}" y="{cy}" text-anchor="middle">{t}</text>')
        if s:
            self.parts.append(f'<text class="s" x="{x + w/2}" y="{cy + 17}" text-anchor="middle">{s}</text>')
        return (x, y, w, h)

    def group(self, x, y, w, h, label):
        self.parts.append(f'<rect class="grp" x="{x}" y="{y}" width="{w}" height="{h}" rx="10"/>')
        self.parts.append(f'<text class="lbl" x="{x + 12}" y="{y + 18}">{label}</text>')

    def line(self, pts, label=None, orange=False, lx=None, ly=None):
        d = "M" + " L".join(f"{x},{y}" for x, y in pts)
        c, m = ("lo", "o") if orange else ("ln", "a")
        self.parts.append(f'<path class="{c}" d="{d}" marker-end="url(#{m})"/>')
        if label:
            if lx is None:
                (x1, y1), (x2, y2) = pts[0], pts[-1]
                lx, ly = (x1 + x2) / 2, (y1 + y2) / 2 - 7
            self.parts.append(f'<text class="lbl" x="{lx}" y="{ly}" text-anchor="middle">{label}</text>')

    def curve(self, d, label=None, lx=0, ly=0, orange=True):
        c, m = ("lo", "o") if orange else ("ln", "a")
        self.parts.append(f'<path class="{c}" d="{d}" marker-end="url(#{m})"/>')
        if label:
            self.parts.append(f'<text class="lbl {"acc" if orange else ""}" x="{lx}" y="{ly}" text-anchor="middle">{label}</text>')

    def text(self, x, y, t, cls="lbl", anchor="middle"):
        self.parts.append(f'<text class="{cls}" x="{x}" y="{y}" text-anchor="{anchor}">{t}</text>')

    def save(self, name):
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" '
               f'role="img" aria-label="{self.title}"><title>{self.title}</title>{STYLE}'
               + "".join(self.parts) + "</svg>\n")
        (OUT / f"{name}.svg").write_text(svg)


# right/left/top/bottom midpoints of a box
def R(b): return (b[0] + b[2], b[1] + b[3] / 2)
def L(b): return (b[0], b[1] + b[3] / 2)
def T(b): return (b[0] + b[2] / 2, b[1])
def B(b): return (b[0] + b[2] / 2, b[1] + b[3])


# ── 1. How an LLM generates text ────────────────────────────────
d = D(940, 330, "How a transformer LLM generates text")
inp = d.box(20, 130, 130, 56, "text in", '"The cat sat"')
tok = d.box(190, 130, 120, 56, "tokenizer", "→ token ids", "b")
emb = d.box(350, 130, 120, 56, "embeddings", "+ positions", "b")
d.group(505, 40, 200, 240, "× N layers")
att = d.box(525, 75, 160, 60, "attention", "tokens look at tokens", "hl")
ffn = d.box(525, 185, 160, 60, "feed-forward", "per-token MLP", "box")
lg = d.box(745, 130, 80, 56, "logits", None, "p")
smp = d.box(850, 130, 75, 56, "sample", None, "g")
d.line([R(inp), L(tok)]); d.line([R(tok), L(emb)])
d.line([R(emb), (505, 158)])
d.line([B(att), T(ffn)])
d.line([(705, 158), L(lg)]); d.line([R(lg), L(smp)])
d.curve("M887,186 C887,310 300,310 85,190", "next token appended → repeat", 480, 300)
d.text(605, 160, "residual stream", "lbl")
d.save("transformer")

# ── 2. RAG pipeline ─────────────────────────────────────────────
d = D(940, 360, "Retrieval-augmented generation pipeline")
d.group(15, 20, 910, 120, "indexing (offline)")
docs = d.box(35, 55, 120, 56, "documents", "pdf, html, md")
ch = d.box(200, 55, 120, 56, "chunk", "split + overlap", "b")
em1 = d.box(365, 55, 130, 56, "embed", "text → vector", "b")
vdb = d.box(540, 55, 150, 56, "vector DB", "+ keyword index", "p")
d.line([R(docs), L(ch)]); d.line([R(ch), L(em1)]); d.line([R(em1), L(vdb)])
d.group(15, 165, 910, 180, "query time")
q = d.box(35, 230, 120, 56, "question")
em2 = d.box(200, 230, 120, 56, "embed", None, "b")
srch = d.box(365, 230, 130, 56, "search", "top-k hybrid", "p")
rr = d.box(540, 230, 120, 56, "rerank", "keep best", "g")
llm = d.box(705, 205, 200, 106, "LLM", "question + chunks", "hl")
d.line([R(q), L(em2)]); d.line([R(em2), L(srch)]); d.line([R(srch), L(rr)]); d.line([R(rr), (705, 258)])
d.line([B(vdb), (615, 160), (430, 160), T(srch)])
d.curve("M95,286 C95,335 600,335 700,300", "original question goes in too", 380, 333, orange=False)
d.text(805, 340, "→ grounded answer + citations", "lbl acc")
d.save("rag")

# ── 3. Agent loop ───────────────────────────────────────────────
d = D(940, 360, "The agentic loop")
user = d.box(20, 150, 120, 56, "goal", "from user")
ctx = (190, 120, 170, 116)
d.parts.append('<rect class="b" x="190" y="120" width="170" height="116" rx="6"/>')
d.text(275, 148, "context", "t"); d.text(275, 176, "system prompt", "s"); d.text(275, 196, "history", "s"); d.text(275, 216, "tool results", "s")
mdl = d.box(420, 140, 140, 76, "model", "think → act", "hl")
tl = d.box(640, 40, 170, 56, "tool call", "search / code / API", "g")
env = d.box(640, 150, 170, 56, "environment", "MCP servers, shell", "p")
done = d.box(640, 265, 170, 56, "final answer", "stop condition", "box")
d.line([R(user), L(ctx)]); d.line([R(ctx), L(mdl)])
d.line([(560, 160), (600, 160), (600, 68), L(tl)])
d.line([B(tl), T(env)])
d.curve("M640,190 C560,300 300,300 280,240", "result appended", 560, 300)
d.line([(560, 200), (600, 200), (600, 293), L(done)])
d.text(870, 74, "loop", "lbl acc"); d.text(870, 92, "until done", "lbl")
d.save("agent-loop")

# ── 4. MCP architecture ─────────────────────────────────────────
d = D(940, 330, "Model Context Protocol architecture")
d.group(20, 20, 290, 290, "host app (Claude, IDE, CLI)")
m = d.box(40, 50, 90, 250, "LLM", None, "hl")
cs = [d.box(170, 50 + i * 95, 120, 60, "client", None, "b") for i in range(3)]
names = [("GitHub", "GitHub API"), ("Postgres", "database"), ("local files", "~/Documents")]
for i, c in enumerate(cs):
    y = 50 + i * 95
    d.line([(130, y + 30), L(c)])
    s_ = d.box(400, y, 190, 60, "MCP server", names[i][0], "g")
    d.line([R(c), L(s_)])
    t_ = d.box(720, y, 190, 60, names[i][1])
    d.line([R(s_), L(t_)])
d.text(345, 72, "JSON-RPC", "lbl")
d.text(345, 262, "stdio / HTTP", "lbl")
d.text(655, 72, "tools", "lbl acc"); d.text(655, 167, "resources", "lbl acc"); d.text(655, 262, "prompts", "lbl acc")
d.text(815, 318, "one server, any client", "lbl acc")
d.save("mcp")

# ── 5. Training pipeline ────────────────────────────────────────
d = D(940, 300, "From raw text to assistant")
data = d.box(20, 110, 130, 66, "web-scale", "text + code")
pt = d.box(190, 110, 150, 66, "pretraining", "next token", "b")
base = d.box(380, 110, 110, 66, "base", "model")
sft = d.box(530, 40, 130, 56, "SFT", "demonstrations", "p")
rl = d.box(530, 140, 130, 56, "RLHF / RLVR", "rewards", "p")
ast = d.box(710, 110, 210, 66, "assistant model", "ships to users", "hl")
d.line([R(data), L(pt)]); d.line([R(pt), L(base)])
d.line([(490, 133), L(sft)]); d.line([B(sft), T(rl)]); d.line([R(rl), (710, 160)])
lora = d.box(710, 225, 210, 56, "your fine-tune", "LoRA adapters", "g")
d.line([B(ast), T(lora)], orange=True)
d.text(265, 205, "months, $$$$", "lbl acc"); d.text(595, 225, "post-training", "lbl acc"); d.text(845, 205, "hours", "lbl acc")
d.save("training")

# ── 6. Inference serving ────────────────────────────────────────
d = D(940, 320, "Inside an inference request")
rq = d.box(20, 120, 120, 56, "requests", "many users")
bt = d.box(170, 120, 120, 56, "batcher", "continuous", "b")
pf = d.box(340, 50, 180, 66, "prefill", "whole prompt at once", "hl")
dc = d.box(340, 200, 180, 66, "decode", "one token / step", "hl")
kv = d.box(590, 115, 150, 66, "KV cache", "reused prefix", "p")
out = d.box(790, 200, 130, 66, "stream", "tokens out", "g")
d.line([R(rq), L(bt)])
d.line([R(bt), (315, 148), (315, 83), L(pf)])
d.line([B(pf), T(dc)])
d.line([R(pf), (665, 83), T(kv)], "write", lx=600, ly=76)
d.line([B(kv), (665, 218), (520, 218)], "read", lx=600, ly=211)
d.line([(520, 248), L(out)])
d.curve("M430,266 C430,312 300,312 300,266 C300,240 318,233 338,233", "loop", 272, 300)
d.text(430, 36, "prefill time = TTFT", "lbl acc")
d.text(855, 190, "tokens/sec", "lbl acc")
d.save("inference")


# ── 7. Fine-tuning ─────────────────────────────────────────────
d = D(940, 300, "How fine-tuning works")
base = d.box(20, 110, 150, 66, "base model", "pretrained weights", "b")
data = d.box(20, 210, 150, 56, "your examples", "100s–1000s")
tr = d.box(240, 110, 200, 66, "training loop", "predict, compare, nudge", "hl")
ft = d.box(500, 110, 190, 66, "tuned model", "same shape, new habits", "g")
d.line([R(base), L(tr)]); d.line([R(data), (210, 238), (210, 160), (250, 160)])
d.line([R(tr), L(ft)])
d.curve("M355,110 C355,50 320,50 320,108", "repeat for N epochs", 338, 42)
ev = d.box(760, 110, 160, 66, "evaluate", "held-out set", "p")
d.line([R(ft), L(ev)])
d.text(585, 210, "changes: style, format, narrow skills", "lbl acc")
d.text(585, 230, "doesn't reliably add facts → use RAG", "lbl")
d.save("fine-tuning")

# ── 8. LoRA ────────────────────────────────────────────────────
d = D(940, 300, "LoRA: train a small add-on, freeze the rest")
x = d.box(20, 120, 100, 56, "input x")
W = d.box(200, 40, 220, 90, "W (frozen)", "d × d, billions of params", "box")
A = d.box(200, 170, 100, 70, "A", "d × r", "hl")
Bm = d.box(320, 170, 100, 70, "B", "r × d", "hl")
plus = d.box(500, 120, 60, 56, "+", None, "p")
y = d.box(640, 120, 110, 56, "output", None, "g")
d.line([R(x), (160, 148), (160, 85), L(W)]); d.line([(160, 148), (160, 205), L(A)])
d.line([R(A), L(Bm)])
d.line([R(W), (460, 85), (460, 140), (500, 140)]); d.line([R(Bm), (460, 205), (460, 160), (500, 160)])
d.line([R(plus), L(y)])
d.text(310, 268, "only A and B train (rank r ≈ 8–64): ~0.1–1% of params", "lbl acc")
d.text(845, 140, "W + BA", "lbl acc"); d.text(845, 160, "adapter = small file", "lbl")
d.save("lora")

# ── 9. Diffusion ───────────────────────────────────────────────
d = D(940, 260, "How a diffusion model generates an image")
labels = [("pure noise", "t = T", "box"), ("denoise", "step", "b"), ("denoise", "step", "b"), ("denoise", "step", "b"), ("image", "t = 0", "g")]
bx = []
for i, (t, s_, c) in enumerate(labels):
    bx.append(d.box(20 + i * 185, 90, 150, 66, t, s_, c))
for i in range(4):
    d.line([R(bx[i]), L(bx[i + 1])])
d.box(300, 190, 340, 50, "prompt → text encoder", "guides every step", "hl")
for i in (1, 2, 3):
    d.line([(470, 190), (bx[i][0] + 75, 158)], orange=True)
d.text(470, 60, "each step predicts the noise and removes a bit of it (20–50 steps typical)", "lbl acc")
d.save("diffusion")

# ── 10. Attention ──────────────────────────────────────────────
d = D(940, 300, "Self-attention: tokens look at each other")
tk = d.box(20, 115, 130, 60, "token vectors", None, "b")
q = d.box(220, 30, 120, 50, "Q", "what I want", "hl")
k = d.box(220, 120, 120, 50, "K", "what I offer", "hl")
v = d.box(220, 210, 120, 50, "V", "what I carry", "hl")
for b in (q, k, v):
    d.line([R(tk), L(b)])
sc = d.box(420, 70, 170, 60, "scores", "Q·Kᵀ / √d → softmax", "p")
mx = d.box(660, 130, 130, 60, "mix", "weights × V", "g")
out = d.box(820, 130, 100, 60, "output", None, "box")
d.line([R(q), (380, 55), (380, 95), L(sc)]); d.line([R(k), (380, 145), (380, 105), (420, 105)])
d.line([R(sc), (625, 100), (625, 150), (660, 150)]); d.line([R(v), (625, 235), (625, 170), (660, 170)])
d.line([R(mx), L(out)])
d.text(505, 180, "cost grows with length²", "lbl acc")
d.text(505, 200, "→ KV cache, flash attention", "lbl")
d.save("attention")

# ── 11. Embeddings ─────────────────────────────────────────────
d = D(940, 300, "Embeddings: meaning as position")
txt = d.box(20, 120, 150, 60, "text", '"refund policy"')
em = d.box(220, 120, 140, 60, "embed model", None, "b")
vec = d.box(410, 120, 160, 60, "vector", "[0.12, -0.8, …]", "p")
d.line([R(txt), L(em)]); d.line([R(em), L(vec)])
d.parts.append('<rect class="grp" x="620" y="20" width="300" height="260" rx="10"/>')
d.text(632, 40, "vector space (2D sketch)", "lbl", "start")
pts = [(660, 80, "return an item", "g"), (690, 125, "refund policy", "hl"), (740, 160, "money back", "g"), (800, 230, "GPU pricing", "box"), (650, 215, "team offsite", "box")]
for x_, y_, t, c in pts:
    d.parts.append(f'<circle class="{c}" cx="{x_}" cy="{y_}" r="6"/>')
    d.text(x_ + 10, y_ + 4, t, "s", "start")
d.line([R(vec), (600, 150), (684, 128)], orange=True)
d.text(770, 270, "near = similar meaning", "lbl acc")
d.save("embedding")

# ── 12. MoE ────────────────────────────────────────────────────
d = D(940, 300, "Mixture of experts")
t_ = d.box(20, 120, 110, 60, "token", None, "b")
rt = d.box(190, 120, 120, 60, "router", "picks top-k", "hl")
d.line([R(t_), L(rt)])
ex = []
for i in range(6):
    on = i in (1, 4)
    ex.append(d.box(400, 12 + i * 46, 150, 38, f"expert {i+1}", None, "g" if on else "box"))
    d.line([R(rt), L(ex[-1])], orange=on)
cm = d.box(640, 120, 130, 60, "combine", "weighted sum", "p")
d.line([R(ex[1]), (600, 77), (600, 140), (640, 140)]); d.line([R(ex[4]), (600, 215), (600, 160), (640, 160)])
d.text(855, 140, "huge total size,", "lbl acc"); d.text(855, 160, "small compute/token", "lbl")
d.save("moe")

# ── 13. RLHF ───────────────────────────────────────────────────
d = D(940, 300, "RLHF in three steps")
s1 = d.box(20, 40, 200, 66, "1. SFT", "learn from demos", "b")
gen = d.box(20, 170, 200, 66, "2. sample answers", "humans rank A > B", "box")
rm = d.box(300, 170, 200, 66, "reward model", "learns the ranking", "p")
pol = d.box(300, 40, 200, 66, "3. RL (PPO)", "maximize reward", "hl")
d.line([B(s1), T(gen)]); d.line([R(gen), L(rm)]); d.line([T(rm), B(pol)], "scores", lx=430, ly=145)
d.line([L(pol), R(s1)], orange=True)
fin = d.box(600, 40, 180, 66, "aligned model", None, "g")
d.line([R(pol), L(fin)])
d.text(700, 180, "DPO: skip the reward model,", "lbl acc"); d.text(700, 200, "train on pairs directly", "lbl")
d.save("rlhf")

# ── 14. Quantization ───────────────────────────────────────────
d = D(940, 260, "Quantization: fewer bits per weight")
rows = [("FP16", "16 bits", "14 GB", "b", 320), ("INT8", "8 bits", "7 GB", "p", 160), ("4-bit", "4 bits", "~4 GB", "hl", 80)]
for i, (n, bits, size, c, w) in enumerate(rows):
    y_ = 40 + i * 65
    d.text(80, y_ + 30, n, "t", "end")
    d.parts.append(f'<rect class="{c}" x="100" y="{y_}" width="{w}" height="44" rx="4"/>')
    d.text(110 + w, y_ + 28, f"{bits} · 7B model ≈ {size}", "s", "start")
d.text(800, 70, "smaller, faster, cheaper", "lbl acc")
d.text(800, 92, "slight quality loss at 8-bit", "lbl")
d.text(800, 112, "more at 4-bit and below", "lbl")
d.text(800, 150, "formats: GGUF, AWQ, GPTQ, MLX", "lbl")
d.save("quantization")


# ── 15. Multi-agent ────────────────────────────────────────────
d = D(940, 320, "Multi-agent: orchestrator and workers")
goal = d.box(20, 130, 120, 60, "goal")
orc = d.box(190, 120, 170, 80, "orchestrator", "plans, splits, merges", "hl")
d.line([R(goal), L(orc)])
ws = [("researcher", "web + docs"), ("coder", "repo + shell"), ("reviewer", "tests + critique")]
wb = []
for i, (n, sub_) in enumerate(ws):
    wb.append(d.box(450, 20 + i * 100, 170, 70, n, sub_, "b"))
    d.line([R(orc), L(wb[-1])])
mg = d.box(720, 120, 190, 80, "merged result", "orchestrator checks", "g")
for b in wb:
    d.line([R(b), (690, b[1] + 35), (690, 160), L(mg)])
d.text(535, 312, "each worker has its own fresh context window", "lbl acc")
d.text(275, 240, "costs ~N× tokens", "lbl")
d.text(275, 258, "wins when work is parallel", "lbl")
d.save("multi-agent")

# ── 16. Context budget ─────────────────────────────────────────
d = D(940, 280, "What fills the context window in an agent session")
segs = [("system", 90, "p"), ("tools/MCP", 110, "p"), ("CLAUDE.md", 100, "b"), ("conversation history", 220, "box"), ("files read + tool results", 260, "hl"), ("free", 100, "g")]
x = 20
for n, w, c in segs:
    d.parts.append(f'<rect class="{c}" x="{x}" y="70" width="{w - 4}" height="70" rx="4"/>')
    d.text(x + (w - 4) / 2, 110, n, "s")
    x += w
d.text(20, 55, "0", "lbl", "start"); d.text(900, 55, "limit (e.g. 200K or 1M tokens)", "lbl", "end")
d.parts.append('<path class="lo" d="M370,150 L370,175 L860,175 L860,150" marker-end="url(#o)"/>')
d.text(615, 198, "grows every turn → compaction summarizes it when it gets near the limit", "lbl acc")
d.parts.append('<path class="ln" d="M20,150 L20,175 L310,175 L310,150"/>')
d.text(165, 198, "stable prefix → prompt cache hits", "lbl")
d.text(470, 250, "rule of thumb: quality drops as context fills; keep tool outputs compact, use subagents for noisy work", "lbl")
d.save("context-budget")

# ── 17. Evals ──────────────────────────────────────────────────
d = D(940, 300, "The eval loop")
ts = d.box(20, 115, 160, 66, "test set", "inputs + expected", "b")
ap = d.box(225, 115, 180, 66, "your app", "prompt, model, tools", "hl")
gr = d.box(450, 115, 190, 66, "graders", "code + LLM judge", "p")
sc = d.box(685, 115, 150, 66, "scores", "per case + total", "g")
d.line([R(ts), L(ap)]); d.line([R(ap), L(gr)]); d.line([R(gr), L(sc)])
d.curve("M760,181 C760,270 315,270 315,183", "change one thing → rerun → compare", 538, 268)
d.text(85, 220, "add every bug", "lbl acc"); d.text(85, 238, "as a new case", "lbl")
d.text(760, 92, "ship only if no regressions", "lbl acc", "middle")
d.save("evals")

# ── 18. Voice agents ───────────────────────────────────────────
d = D(940, 300, "Voice agents: cascade vs speech-to-speech")
d.group(15, 15, 910, 140, "cascade (most common)")
mic = d.box(35, 60, 100, 56, "speech in")
stt = d.box(175, 60, 150, 56, "STT", "Whisper, Scribe…", "b")
llm = d.box(365, 60, 150, 56, "LLM", "reasoning + tools", "hl")
tts = d.box(555, 60, 150, 56, "TTS", "ElevenLabs, Sonic…", "p")
spk = d.box(745, 60, 110, 56, "speech out", None, "g")
d.line([R(mic), L(stt)]); d.line([R(stt), L(llm)]); d.line([R(llm), L(tts)]); d.line([R(tts), L(spk)])
d.group(15, 175, 910, 110, "speech-to-speech (native audio models)")
m2 = d.box(35, 210, 100, 56, "speech in")
s2s = d.box(300, 210, 300, 56, "one audio model", "hears tone, interrupts naturally", "hl")
o2 = d.box(745, 210, 110, 56, "speech out", None, "g")
d.line([R(m2), L(s2s)]); d.line([R(s2s), L(o2)])
d.text(880, 40, "~1s budget", "lbl acc", "end")
d.save("voice")

# ── 19. Tokenization ───────────────────────────────────────────
d = D(940, 240, "Tokenization")
d.text(20, 50, 'text:  "Tokenization isn\'t magic"', "t", "start")
toks = ["Token", "ization", " isn", "'t", " magic"]
x = 20
cls = ["b", "p", "hl", "g", "box"]
for i, t in enumerate(toks):
    w = 30 + len(t) * 14
    d.parts.append(f'<rect class="{cls[i]}" x="{x}" y="80" width="{w}" height="46" rx="4"/>')
    d.text(x + w / 2, 109, t.replace(" ", "·"), "s")
    d.text(x + w / 2, 150, str([30642, 2065, 4536, 956, 11204][i]), "lbl")
    if i == 4: d.text(x + w + 14, 150, "← token ids (example values)", "lbl", "start")
    x += w + 8
d.text(20, 190, "→ the model only ever sees these integer ids (≈ 4 characters per token in English)", "lbl acc", "start")
d.text(20, 214, "why it can't easily count letters, and why prices and limits are quoted in tokens", "lbl", "start")
d.save("tokenizer")


# ── 20. State machine ──────────────────────────────────────────
d = D(940, 330, "An agent as a state machine")
st = d.box(20, 130, 110, 56, "start", "ticket in")
cl = d.box(180, 130, 150, 56, "classify", "LLM picks route", "hl")
ask = d.box(180, 20, 150, 56, "need info", "ask the user", "box")
act = d.box(400, 130, 150, 56, "act", "tools / API", "b")
rev = d.box(620, 130, 150, 56, "review", "checks pass?", "p")
ok = d.box(820, 130, 100, 56, "done", None, "g")
hum = d.box(620, 250, 150, 56, "human approval", "pause + resume", "box")
d.line([R(st), L(cl)])
d.line([T(cl), B(ask)], "missing info", lx=290, ly=105)
d.curve("M180,48 C120,48 120,140 178,150", None, orange=False)
d.line([R(cl), L(act)], "ok", lx=365, ly=150)
d.line([R(act), L(rev)])
d.line([R(rev), L(ok)], "pass", lx=795, ly=150)
d.curve("M695,130 C695,85 475,85 475,128", "fail → retry (max 2)", 585, 78)
d.line([B(rev), T(hum)], "risky", lx=720, ly=225)
d.line([L(hum), (475, 278), B(act)])
d.text(300, 300, "the LLM decides inside a state; your code owns the transitions", "lbl acc")
d.save("state-machine")

print("wrote", sorted(p.name for p in OUT.glob("*.svg")))
