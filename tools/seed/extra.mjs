// Comparisons, alternatives, extra terms and products.

export const EXTRA_TERMS = [
  { term: "Autoregressive", slug: "autoregressive", category: "models", level: "low", short: "Generates output one piece at a time, each conditioned on everything before it. How LLMs write text.", seeAlso: "transformer,diffusion-model" },
  { term: "Long context", slug: "long-context", category: "retrieval", level: "high", short: "Skipping retrieval and putting the whole corpus straight into a large context window.", seeAlso: "context-window,rag,prompt-caching" },
  { term: "CAG", slug: "cag", category: "retrieval", level: "high", short: "Cache-augmented generation. Load a fixed knowledge base into context once, cache it, and reuse it for every question.", seeAlso: "prompt-caching,rag,long-context" },
  { term: "Agentic search", slug: "agentic-search", category: "retrieval", level: "high", short: "An agent searches iteratively (grep, web search, APIs) instead of one-shot vector retrieval. How coding agents find code.", seeAlso: "agent,rag,tool-use" },
  { term: "Knowledge graph", slug: "knowledge-graph", category: "retrieval", level: "low", short: "Facts stored as entities and relationships. GraphRAG retrieves over it for multi-hop questions.", seeAlso: "rag" },
  { term: "Full fine-tuning", slug: "full-fine-tuning", category: "training", level: "low", short: "Updating every weight of the model. Most flexible, most expensive, needs the most memory.", seeAlso: "lora,fine-tuning" },
  { term: "Dense model", slug: "dense-model", category: "models", level: "low", short: "Every parameter is used for every token. The opposite of MoE.", seeAlso: "moe,parameters" },
  { term: "GAN", slug: "gan", category: "models", level: "low", short: "Generative adversarial network. A generator and a discriminator train against each other. Pre-diffusion image king.", seeAlso: "diffusion-model" },
  { term: "Flow matching", slug: "flow-matching", category: "models", level: "low", short: "A newer cousin of diffusion that learns a straight-ish path from noise to data. Fewer steps, used in many current image and video models.", seeAlso: "diffusion-model" },
  { term: "Workflow", slug: "workflow", category: "agents", level: "high", short: "LLM calls chained along a fixed, code-defined path. Predictable; the model doesn't choose the next step.", seeAlso: "agent,agentic-loop" },
  { term: "Prompt tuning", slug: "prompt-tuning", category: "training", level: "low", short: "Learning a few soft prompt vectors instead of changing model weights.", seeAlso: "peft,lora" },
  { term: "Always-on agent", slug: "always-on-agent", category: "agents", level: "high", short: "An agent that keeps running after you close the chat: watches your inbox, calendar or dashboards and acts on a schedule or trigger.", seeAlso: "agent,computer-use" },
];

// slug -> "alt | when" lines
export const ALTERNATIVES = {
  "rag": `long-context | Corpus fits in the context window (a few hundred pages). Simplest; no index to maintain.
cag | Fixed, small knowledge base asked about over and over. Cache it once, pay for prefill once.
fine-tuning | You need a style, format or narrow skill baked in. Bad for facts that change.
agentic-search | Code or structured data the model can grep or query. Coding agents mostly do this.
knowledge-graph | Multi-hop questions over entities and relationships (who reports to whom, what depends on what).
tool-use | The answer lives in a live system (database, API). Query it directly instead of indexing copies.`,
  "fine-tuning": `prompt-engineering | Always try first. Cheapest, instant to change.
rag | The goal is knowledge, especially changing knowledge.
few-shot | A handful of examples in the prompt often gets you most of the way.
distillation | You want a smaller, cheaper model that copies a big one.`,
  "pretraining": `fine-tuning | Almost always. Nobody but labs should pretrain from scratch.
rag | You want the model to know your documents.`,
  "lora": `full-fine-tuning | Max quality, big compute budget, and you'll ship a whole new model.
qlora | GPU memory is tight; fine-tune a 4-bit base instead.
prompt-tuning | Tiny footprint, many tasks on one frozen model.`,
  "diffusion-model": `autoregressive | Text, code and anything sequential. Also some newer image models generate token by token.
flow-matching | Same idea with fewer steps; many current image and video models.
gan | Real-time or very small image models; mostly historical now.`,
  "agent": `workflow | The steps are known up front. Cheaper, faster, easier to debug.
tool-use | One model call with one tool is enough; no loop needed.`,
  "rlhf": `dpo | Simpler and more stable: no separate reward model.
rlvr | The task has checkable answers (tests, math).
sft | You have good demonstrations and just need the format.`,
  "mcp": `tool-use | One app, a few tools: define them inline as plain function calling.
agentic-search | The agent can just use a shell or HTTP.`,
  "quantization": `distillation | You can afford training and want a genuinely smaller model.
moe | You're choosing an architecture, not compressing an existing one.`,
  "vector-database": `hybrid-search | Add keyword (BM25) search; exact names and codes beat embeddings.
long-context | Small corpus: skip the database entirely.`,
  "reasoning-model": `llm | Simple tasks, chat, low latency or cost-sensitive volume.
chain-of-thought | Ask a standard model to think step by step for a cheaper middle ground.`,
  "closed-model": `open-weights | Privacy, on-prem, cost control at scale, or you need to fine-tune deeply.`,
  "open-weights": `closed-model | Best quality with no infrastructure to run.`,
  "chunking": `long-context | Skip chunking and put whole documents in context.
knowledge-graph | Extract entities instead of slicing text.`,
};

export const COMPARES = [
  { slug: "fine-tuning-vs-pretraining", sort: 10, a: "Fine-tuning", aSlug: "fine-tuning", b: "Pretraining", bSlug: "pretraining",
    summary: "Pretraining builds a model from nothing; fine-tuning nudges an existing one.",
    rows: `starts from | an already-trained model | random weights
data | hundreds to thousands of examples | trillions of tokens
cost | dollars to a few thousand | tens of millions+
time | minutes to hours | months
teaches | style, format, narrow skills | language, knowledge, reasoning
who does it | anyone with a GPU or an API | frontier labs`,
    verdict: "You fine-tune. Pretraining is the lab's job." },
  { slug: "fine-tuning-vs-rag", sort: 20, a: "Fine-tuning", aSlug: "fine-tuning", b: "RAG", bSlug: "rag",
    summary: "Fine-tuning changes how the model behaves; RAG changes what it can see.",
    rows: `changes | the weights | the prompt
best for | tone, format, narrow skills | facts, documents, fresh info
updating | retrain | re-index, instantly
citations | no | yes
hallucination | unchanged | reduced (grounded in sources)
cost | training upfront | retrieval per query`,
    verdict: "Knowledge → RAG. Behavior → fine-tuning. Plenty of systems use both." },
  { slug: "rag-vs-long-context", sort: 25, a: "RAG", aSlug: "rag", b: "Long context", bSlug: "long-context",
    summary: "Retrieve the relevant bits, or just paste in everything?",
    rows: `corpus size | unlimited | must fit the window
setup | chunking, embeddings, index | none
per-query cost | low | high (unless cached)
miss risk | retrieval can miss the passage | model can overlook details in huge prompts
freshness | re-index changed docs | always current`,
    verdict: "Small or fixed corpus → long context with prompt caching. Big or changing corpus → RAG." },
  { slug: "lora-vs-full-fine-tuning", sort: 30, a: "LoRA", aSlug: "lora", b: "Full fine-tuning", bSlug: "full-fine-tuning",
    summary: "Train a small add-on, or retrain the whole thing.",
    rows: `weights trained | ~0.1–1% (adapters) | 100%
GPU memory | low (one GPU often fine) | high (many GPUs)
output | small adapter file, swappable | a full new model
quality | close to full for most tasks | best ceiling
risk of forgetting | low | higher`,
    verdict: "LoRA by default. Full fine-tuning only when LoRA measurably falls short." },
  { slug: "diffusion-vs-autoregressive", sort: 40, a: "Diffusion", aSlug: "diffusion-model", b: "Autoregressive", bSlug: "autoregressive",
    summary: "Refine a whole noisy canvas at once, or write one token after another.",
    rows: `generates | everything at once, over many denoising steps | one token at a time, left to right
strong at | images, video, audio | text, code, anything sequential
speed knob | number of steps | number of tokens
editing | natural (inpainting) | rewrite from the change onward
examples | Stable Diffusion, video models | GPT, Claude, Llama`,
    verdict: "Pixels → diffusion (or flow matching). Words → autoregressive. Lines blur: there are diffusion LLMs and autoregressive image models." },
  { slug: "rlhf-vs-dpo", sort: 50, a: "RLHF", aSlug: "rlhf", b: "DPO", bSlug: "dpo",
    summary: "Two ways to train on human preferences.",
    rows: `needs | reward model + RL loop | just preference pairs
complexity | high, finicky | simple, stable
compute | more | less
flexibility | reward can be reused and inspected | baked straight into the policy`,
    verdict: "DPO for most fine-tunes. RLHF-style RL when you need a reusable reward or online exploration." },
  { slug: "agent-vs-workflow", sort: 60, a: "Agent", aSlug: "agent", b: "Workflow", bSlug: "workflow",
    summary: "Does the model decide the next step, or does your code?",
    rows: `control | model picks the next step | code defines the path
predictability | lower | high
handles surprises | yes | only what you planned for
cost and latency | higher, variable | lower, fixed
debugging | harder (read traces) | easy`,
    verdict: "Start with a workflow. Reach for an agent when the steps genuinely can't be known ahead of time." },
  { slug: "mcp-vs-tool-use", sort: 70, a: "MCP", aSlug: "mcp", b: "Function calling", bSlug: "tool-use",
    summary: "MCP is a standard way to package and share the tools that function calling uses.",
    rows: `what it is | protocol between apps and tool servers | model capability: emit a structured call
scope | many apps share one server | defined inside one app
transport | stdio or HTTP, JSON-RPC | whatever your code does
discovery | servers advertise tools at runtime | hard-coded in the request`,
    verdict: "Not either/or: MCP tools are delivered to the model via function calling. Use MCP when the tool should work across apps." },
  { slug: "open-weights-vs-closed", sort: 80, a: "Open weights", aSlug: "open-weights", b: "Closed model", bSlug: "closed-model",
    summary: "Run it yourself, or rent it through an API.",
    rows: `access | download the weights | API or app only
privacy | data stays with you | sent to the vendor
cost | hardware + ops; cheap at scale | per token; zero setup
quality | a few months behind the frontier | usually the frontier
customization | anything, incl. deep fine-tuning | what the vendor allows`,
    verdict: "Prototype on closed. Move to open weights for privacy, offline, or high-volume cost." },
  { slug: "moe-vs-dense", sort: 90, a: "MoE", aSlug: "moe", b: "Dense", bSlug: "dense-model",
    summary: "Activate a few experts per token, or the whole network.",
    rows: `params used per token | a fraction (e.g. 37B of 671B) | all
compute per token | low for its size | proportional to size
memory | must hold every expert | just the model
fine-tuning | trickier | straightforward`,
    verdict: "MoE is how big models stay fast. Dense is simpler to run and tune at small sizes." },
  { slug: "quantization-vs-distillation", sort: 100, a: "Quantization", aSlug: "quantization", b: "Distillation", bSlug: "distillation",
    summary: "Two ways to get a cheaper model.",
    rows: `how | fewer bits per weight | train a smaller student
needs training | no (mostly) | yes
size reduction | 2–4× | 10×+
quality loss | small at 8-bit, more at 4-bit and below | depends on student size and data`,
    verdict: "Quantize first, it's free. Distill when you need a much smaller model and can train." },
  { slug: "prompt-vs-context-engineering", sort: 110, a: "Prompt engineering", aSlug: "prompt-engineering", b: "Context engineering", bSlug: "context-engineering",
    summary: "Wording one request vs managing everything the model sees across a long task.",
    rows: `unit | a single prompt | the whole context, every step
concerns | instructions, examples, format | retrieval, tool results, memory, compaction
typical use | chat, one-shot tasks | agents, long sessions`,
    verdict: "Prompt engineering is a subset. Agents live or die by context engineering." },
  { slug: "temperature-vs-top-p", sort: 120, a: "Temperature", aSlug: "temperature", b: "Top-p", bSlug: "sampling",
    summary: "Two sampling knobs that both trade predictability for variety.",
    rows: `does | flattens or sharpens all probabilities | drops the unlikely tail
low value | near-deterministic | only the top few tokens
high value | more random, eventually incoherent | more of the tail allowed`,
    verdict: "Adjust one, not both. Temperature 0 to 0.3 for facts and code; higher for brainstorming." },
  { slug: "latency-vs-throughput", sort: 130, a: "Latency", aSlug: "latency", b: "Throughput", bSlug: "throughput",
    summary: "What one user feels vs how much the hardware serves.",
    rows: `measures | time to first token, time per token | tokens per second, all users
improved by | smaller models, speculative decoding, caching | batching, bigger GPUs
tension | bigger batches hurt it | bigger batches help it`,
    verdict: "Interactive apps → optimize latency. Batch jobs → optimize throughput." },
];

const TODAY = "2026-12-14";

export const PRODUCTS = [
  { slug: "claude-duet", sort: 10, name: "Claude Duet", maker: "Anthropic", kind: "always-on agent", url: "https://claude.com/resources/articles/claude-duet", updatedOn: TODAY,
    access: "Pro, Max, Ultra, Team · 150+ countries (not EEA/UK/CH yet) · out of preview Dec 10, 2026",
    what: "A proactive Claude that watches your connected email, calendar and chats, messages you first, and starts tasks on its own. Runs on Claude Opus 5.5 by default.",
    workflows: `Morning triage: let it read overnight email and chats and hand you a short list of what actually needs you.
Meeting prep: it pulls the thread, docs and last notes for each calendar event and briefs you beforehand.
Follow-ups: after meetings or threads go quiet, it drafts the nudge for you to approve.
Scheduled jobs: give it recurring tasks (weekly report, Friday cleanup) and it runs them on time.
Delegate a goal, not steps: describe the outcome and let it plan across your connected tools.`,
    tips: `Connect only the services you want it watching; scope is the main safety lever.

Scheduled tasks run without asking first, so phrase them precisely. Early on it can misjudge urgency, so correct it and it calibrates.

Usage is shared with your normal Claude limits.` },
  { slug: "openai-dots", sort: 20, name: "Dots", maker: "OpenAI", kind: "always-on agent", url: "https://openai.com/", updatedOn: TODAY,
    access: "ChatGPT Pro and Business Premium at launch (Sep 29, 2026); reportedly expanding to Plus",
    what: "Always-on agents in ChatGPT, each with its own cloud computer and browser, that keep working after you close the chat. Runs on GPT-6 Astra and connects to thousands of apps.",
    workflows: `Create a dot per job (research, inbox, reporting) in ChatGPT desktop or web, then talk to it from mobile.
Assign long-running tasks: monitor a site, compile a weekly digest, chase down data across apps.
Message dots from Slack or Teams so they sit inside team workflows.
Use read-only mode for anything touching your own computer when you're away.`,
    tips: `Give each dot a narrow role; several focused dots beat one do-everything dot.

Review what each dot is connected to. 4,000+ app integrations is a lot of surface area.` },
  { slug: "grok-bot", sort: 30, name: "Grok Bot", maker: "xAI", kind: "always-on agent", url: "https://grok-bots.com/", updatedOn: TODAY,
    access: "SuperGrok Heavy at launch (Aug 2026); later SuperGrok tiers. Enterprise via waitlist",
    what: "xAI's team of always-on agents (also written \"Grokbot\"), each with its own cloud computer, built for repetitive multi-step, multi-tool work. Not the @grok reply bot on X.",
    workflows: `Recurring data pulls: log into dashboards, extract numbers, compile a report.
Multi-tool chores: anything that's the same 10 clicks across 3 apps every week.
Overnight runs: queue jobs that take hours and review results in the morning.`,
    tips: `Reports conflict on naming and details. Check xAI's own pages before relying on specifics.` },
  { slug: "meta-muse", sort: 40, name: "Muse", maker: "Meta", kind: "always-on agent", url: "https://ai.meta.com/", updatedOn: TODAY,
    access: "Consumer app; topped the App Store and Play Store charts",
    what: "Meta's personal AI agent app, the hit that Dots and Claude Duet were launched to compete with.",
    workflows: `Details pending: the daily check will fill in verified workflows.`,
    tips: `` },
  { slug: "claude-code", sort: 50, name: "Claude Code", maker: "Anthropic", kind: "coding agent", url: "https://www.claude.com/product/claude-code", updatedOn: TODAY,
    access: "CLI, desktop app, web, VS Code and JetBrains",
    what: "Anthropic's agentic coding tool. Reads your codebase, runs commands, edits files and ships changes from the terminal, IDE, desktop or web.",
    workflows: `Explore → plan → code → verify: ask it to read the relevant code and propose a plan before editing.
Give it a way to check its work (tests, a build, a screenshot). It iterates until green.
CLAUDE.md for standing rules (style, commands, gotchas) so every session starts informed.
Skills and slash commands for repeatable jobs (deploy, review, release notes).
MCP servers to reach your tools (GitHub, databases, Spacefast, Slack).
Subagents for parallel or noisy research, so the main context stays clean.
Headless mode (claude -p) in cron jobs or CI for scheduled work, like this wiki's daily update.`,
    tips: `Short, specific asks beat long specs. Iterate in small building blocks.

Use plan mode for big changes, and /code-review before shipping.` },
  { slug: "chatgpt", sort: 60, name: "ChatGPT", maker: "OpenAI", kind: "assistant", url: "https://chatgpt.com/", updatedOn: TODAY,
    access: "Free, Plus, Pro, Business, Enterprise",
    what: "OpenAI's assistant app: chat, search, voice, image generation, file analysis, and now home to Dots.",
    workflows: `Projects to keep files and instructions together per topic.
Deep research for multi-source reports with citations.
Voice mode for hands-free thinking out loud.
Custom GPTs for repeatable prompts you share.`,
    tips: `Check which model the router picked when quality matters.` },
  { slug: "claude-app", sort: 70, name: "Claude (app)", maker: "Anthropic", kind: "assistant", url: "https://claude.ai/", updatedOn: TODAY,
    access: "Free, Pro, Max, Ultra, Team, Enterprise · web, desktop, mobile",
    what: "Anthropic's assistant: chat, Projects, artifacts (live pages and apps), research, connectors to your tools, and the home of Claude Duet.",
    workflows: `Projects with uploaded docs and custom instructions for ongoing work.
Artifacts to turn an answer into a shareable page, dashboard or mini-app.
Connectors (Gmail, Calendar, Drive, Slack, MCP) so it works with your real data.
Research mode for multi-step web research with sources.
Memory so it remembers preferences across chats.`,
    tips: `Ask for a page or artifact when the answer is something you'd reuse or share.` },
  { slug: "notebooklm", sort: 80, name: "NotebookLM", maker: "Google", kind: "research", url: "https://notebooklm.google.com/", updatedOn: TODAY,
    access: "Free with a Google account; Plus tiers",
    what: "Grounded research notebook: answers only from the sources you upload, with citations. Famous for audio overviews.",
    workflows: `Drop in papers, docs or transcripts and ask questions answered only from them.
Audio overview to turn a pile of reading into a podcast for your commute.
Study guides, FAQs and timelines generated from your sources.`,
    tips: `Great example of RAG done right: every claim links to a source passage.` },
  { slug: "perplexity", sort: 90, name: "Perplexity", maker: "Perplexity", kind: "search", url: "https://www.perplexity.ai/", updatedOn: TODAY,
    access: "Free and Pro",
    what: "AI answer engine: searches the web live and answers with inline citations.",
    workflows: `Quick factual lookups with sources instead of ten blue links.
Spaces to keep research threads and files per topic.
Focus modes (academic, social, finance) to narrow sources.`,
    tips: `Click through citations on anything important; summaries can over-reach.` },
];
