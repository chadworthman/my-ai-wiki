// The site logo: a photo of a bookshelf, one book per AI product, with an engraved name plate.
// Each spine is a link to /book?n=<name>, which goes to the vendor's cheat sheet when one exists,
// otherwise to the product or model page (sp/app/book/page.tsx).
// Geometry is in pixels of public/img/shelf.webp (1664 × 610): x0..x1 is the spine, top is where the book starts.

export type Book = { name: string; vendor: string; fallback: string; x0: number; x1: number; top: number; lean: number };

export const BOOKS: Book[] = [
  { name: "Claude", vendor: "Anthropic", fallback: "/p/claude-app", x0: 97, x1: 181, top: 60, lean: 0 },
  { name: "ChatGPT", vendor: "OpenAI", fallback: "/p/chatgpt", x0: 182, x1: 268, top: 40, lean: 0 },
  { name: "Gemini", vendor: "Google", fallback: "/p/gemini-app", x0: 270, x1: 377, top: 30, lean: 0 },
  { name: "Meta AI", vendor: "Meta", fallback: "/p/meta-ai-app", x0: 379, x1: 455, top: 65, lean: 0 },
  { name: "Vibe", vendor: "Mistral", fallback: "/p/mistral-vibe", x0: 457, x1: 540, top: 30, lean: 0 },
  { name: "DeepSeek V4", vendor: "DeepSeek", fallback: "/p/deepseek-app", x0: 543, x1: 613, top: 85, lean: 0 },
  { name: "Grok", vendor: "xAI", fallback: "/p/grok-app", x0: 615, x1: 692, top: 57, lean: 0 },
  { name: "Qwen", vendor: "Alibaba", fallback: "/m/qwen4-max", x0: 694, x1: 790, top: 78, lean: 0 },
  { name: "Nemotron", vendor: "NVIDIA", fallback: "/m/nemotron-3-ultra", x0: 792, x1: 866, top: 83, lean: 0 },
  { name: "Copilot", vendor: "Microsoft", fallback: "/p/microsoft-copilot", x0: 868, x1: 951, top: 22, lean: 0 },
  { name: "Command", vendor: "Cohere", fallback: "/m/command-a", x0: 953, x1: 1034, top: 43, lean: 0 },
  { name: "Comet", vendor: "Perplexity", fallback: "/p/perplexity-comet", x0: 1036, x1: 1126, top: 50, lean: 0 },
  { name: "Kimi", vendor: "Moonshot AI", fallback: "/m/kimi-k3-1-pro", x0: 1128, x1: 1210, top: 85, lean: 0 },
  { name: "Hailuo", vendor: "MiniMax", fallback: "/p/minimax-hailuo", x0: 1212, x1: 1288, top: 53, lean: 0 },
  { name: "Ergo", vendor: "Amazon", fallback: "/m/amazon-ergo", x0: 1290, x1: 1365, top: 60, lean: 0 },
  { name: "Doubao", vendor: "ByteDance", fallback: "/models", x0: 1367, x1: 1450, top: 81, lean: 0 },
  { name: "GLM", vendor: "Z.ai", fallback: "/m/glm-5-3", x0: 1452, x1: 1586, top: 50, lean: 1 },
];

export function Shelf() {
  const IW = 1664;
  const IH = 610;
  const BOTTOM = 509;
  const pc = (v: number, of: number) => (v / of * 100).toFixed(3) + "%";
  const srcset = "/img/shelf-840.webp 840w, /img/shelf.webp 1664w";
  const sizes = "(max-width: 700px) 100vw, 640px";
  return (
    <div class="brand bk">
      <div class="bkframe">
        <img class="bkbg" src="/img/shelf.webp" srcset={srcset} sizes={sizes} width="1664" height="610" alt={"A bookshelf of AI products: " + BOOKS.map((b) => b.name).join(", ")} fetchpriority="high" />
        {BOOKS.map((b) => {
          const w = b.x1 - b.x0;
          const h = BOTTOM - b.top;
          const left = pc(b.x0, IW);
          const top = pc(b.top, IH);
          const width = pc(w, IW);
          const height = pc(h, IH);
          return (
            <span key={b.name}>
              <i class="bkgap" style={{ left: left, top: top, width: width, height: height }}></i>
              <a class={b.lean === 1 ? "bkspine lean" : "bkspine"} href={"/book?n=" + encodeURIComponent(b.name)} title={b.name} aria-label={b.name} style={{ left: left, top: top, width: width, height: height }}>
                <img src="/img/shelf.webp" srcset={srcset} sizes={sizes} alt="" style={{ width: pc(IW, w), left: "-" + pc(b.x0, w), top: "-" + pc(b.top, h) }} loading="lazy" />
              </a>
            </span>
          );
        })}
        <a class="bkplate" href="/" aria-label="my-ai-wiki home">my-ai-<i>wiki</i></a>
      </div>
    </div>
  );
}
