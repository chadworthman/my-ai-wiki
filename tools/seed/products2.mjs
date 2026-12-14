// More products + why/skip for all. Seeded 2026-12-14; the daily job keeps them current.
const TODAY = "2026-12-14";

export const NEW_PRODUCTS = [
  { slug: "n8n", sort: 200, name: "n8n", maker: "n8n GmbH", kind: "automation", url: "https://n8n.io/", updatedOn: TODAY,
    access: "Self-host free (fair-code licence) or n8n Cloud",
    what: "Visual workflow automation: drag nodes together to connect hundreds of apps, with AI agent and LLM nodes built in. Self-hostable.",
    why: `It runs on a schedule or webhook forever, without you or a chat window: the always-on glue Claude Code isn't.
Hundreds of prebuilt integrations with auth handled (Gmail, Slack, Sheets, CRMs), so no API plumbing.
AI Agent node: give a model tools (other nodes) and memory inside a deterministic workflow.
Self-host on a $5 VPS or a droplet: your data, your keys, no per-task pricing.
Visual: non-coders (or future you) can see and tweak the flow.`,
    skip: `It's a one-off task: just ask Claude Code.
The logic is complex enough that code is clearer than 40 nodes. Write a script and cron it.
You need it to live inside an app; use an SDK instead.`,
    workflows: `Triggered AI pipelines: new email → classify with an LLM → route to Slack, CRM or a draft reply.
Scheduled digests: every morning fetch sources → summarize → post or email.
RAG chatbots: vector store nodes + AI Agent node + a chat trigger or webhook.
Glue for your own projects: webhook in → transform → call APIs → write to a DB.
Human-in-the-loop: pause a workflow for approval in Slack or email, then continue.`,
    tips: `Nate Herk's channel is largely n8n builds; a good place to steal patterns.

Build with Claude Code, run with n8n: have Claude write the code nodes or the whole workflow JSON, then import it.` },
  { slug: "zapier", sort: 210, name: "Zapier", maker: "Zapier", kind: "automation", url: "https://zapier.com/", updatedOn: TODAY,
    access: "Hosted, per-task pricing; free tier",
    what: "The largest no-code automation catalog (thousands of apps), with AI steps, agents and an MCP server for exposing actions to AI clients.",
    why: `Biggest app catalog: if a SaaS exists, Zapier probably connects to it.
Zero hosting, zero maintenance.
Zapier MCP turns thousands of app actions into tools for Claude or other MCP clients.`,
    skip: `You'd rather self-host or pay per server, not per task (use n8n).
Workflows get branchy and complex; it gets expensive and awkward.`,
    workflows: `Simple trigger → action automations between SaaS apps.
Expose app actions to Claude through Zapier MCP instead of writing integrations.
AI steps to summarize, classify or extract inside a zap.`,
    tips: `` },
  { slug: "make", sort: 220, name: "Make", maker: "Make (Celonis)", kind: "automation", url: "https://www.make.com/", updatedOn: TODAY,
    access: "Hosted; operation-based pricing",
    what: "Visual automation with a canvas-style scenario builder, strong at branching, iterators and data mapping. Cheaper per operation than Zapier.",
    why: `Visual branching and data transforms are better than Zapier's linear zaps.
Cheaper at volume than Zapier.`,
    skip: `You want self-hosting (n8n) or the biggest catalog (Zapier).`,
    workflows: `Multi-branch scenarios with routers and filters.
Bulk data processing with iterators and aggregators.`,
    tips: `` },
  { slug: "ollama", sort: 300, name: "Ollama", maker: "Ollama", kind: "local models", url: "https://ollama.com/", updatedOn: TODAY,
    access: "Free; macOS, Linux, Windows",
    what: "Run open-weights models locally with one command, with an OpenAI-compatible local API. Uses quantized GGUF models under the hood.",
    why: `Private: nothing leaves your machine. Good for sensitive docs.
Free per token: great for bulk jobs (classify 50K items) where quality needs are modest.
Offline and low-latency for small models.
Drop-in local endpoint for tools that speak the OpenAI API.`,
    skip: `You need frontier quality; local models trail closed ones.
Your machine lacks RAM/VRAM for a useful model (aim for 16 GB+ unified memory).`,
    workflows: `ollama run <model> to chat; ollama serve exposes localhost:11434 for scripts.
Local embeddings for a private RAG index.
Point n8n, Open WebUI or your own scripts at it as a free LLM backend.`,
    tips: `On Apple Silicon, unified memory is your VRAM. A 4-bit quantized model needs roughly half its parameter count in GB.` },
  { slug: "lm-studio", sort: 310, name: "LM Studio", maker: "LM Studio", kind: "local models", url: "https://lmstudio.ai/", updatedOn: TODAY,
    access: "Free desktop app; macOS, Windows, Linux",
    what: "Desktop GUI for finding, downloading and chatting with local models, with a built-in OpenAI-compatible server. Supports MLX on Mac.",
    why: `Easiest way to browse and try open models with a GUI.
MLX models run fast on Apple Silicon.`,
    skip: `You want headless/scripted use; Ollama is lighter.`,
    workflows: `Compare several open models side by side on your own prompts.
Run a local server for scripts or apps.`,
    tips: `` },
  { slug: "openrouter", sort: 400, name: "OpenRouter", maker: "OpenRouter", kind: "model gateway", url: "https://openrouter.ai/", updatedOn: TODAY,
    access: "Pay-as-you-go credits",
    what: "One API and one bill for hundreds of models across providers, with routing, fallbacks and usage rankings.",
    why: `Try any model (closed or open) without separate accounts and keys.
Automatic fallbacks when a provider is down or rate limited.
Its rankings show what people actually use.`,
    skip: `You're all-in on one provider; go direct for full features and support.`,
    workflows: `A/B test models on your own task by changing one string.
Cheap open-model inference via hosted providers without running GPUs.`,
    tips: `` },
  { slug: "langgraph", sort: 500, name: "LangGraph", maker: "LangChain", kind: "agent framework", url: "https://www.langchain.com/langgraph", updatedOn: TODAY,
    access: "Open source (Python, JS); hosted platform optional",
    what: "Framework for building agents as explicit state graphs: nodes, edges, persistence, human-in-the-loop and streaming.",
    why: `You're building an agent into a product and need control over every step.
Durable state, retries and human approval are built in.`,
    skip: `A plain loop with the Claude API or Agent SDK does the job; frameworks add weight.
It's personal automation; n8n or Claude Code is quicker.`,
    workflows: `Multi-step agents with branching and checkpoints.
Agents that pause for human approval and resume later.`,
    tips: `` },
  { slug: "claude-agent-sdk", sort: 510, name: "Claude Agent SDK", maker: "Anthropic", kind: "agent framework", url: "https://docs.claude.com/", updatedOn: TODAY,
    access: "Open source SDK (Python, TypeScript)",
    what: "The harness behind Claude Code as a library: the agent loop, tools, MCP, subagents, hooks and context management for your own agents.",
    why: `Build a custom agent with Claude Code's proven loop instead of writing your own.
Same concepts you already know: tools, MCP, skills, hooks, subagents.`,
    skip: `You need a visual builder (n8n) or a provider-agnostic graph framework (LangGraph).`,
    workflows: `Domain agents (ops, research, support) on Claude Code's foundation.
Headless automation in CI or servers.`,
    tips: `` },
  { slug: "codex-cli", sort: 600, name: "Codex", maker: "OpenAI", kind: "coding agent", url: "https://openai.com/codex/", updatedOn: TODAY,
    access: "CLI, IDE extension and cloud; ChatGPT plans or API",
    what: "OpenAI's coding agent: a local CLI similar to Claude Code, plus cloud tasks that work on your repo in parallel and open PRs.",
    why: `Second opinion from a different model family on a tricky bug or design.
Fire off cloud tasks in parallel from ChatGPT.`,
    skip: `Claude Code already covers your workflow; switching costs context and muscle memory.`,
    workflows: `Run alongside Claude Code for cross-checking reviews.
Delegate well-scoped tickets to cloud tasks.`,
    tips: `` },
  { slug: "gemini-cli", sort: 610, name: "Gemini CLI", maker: "Google", kind: "coding agent", url: "https://github.com/google-gemini/gemini-cli", updatedOn: TODAY,
    access: "Open source; generous free tier with a Google account",
    what: "Google's open-source terminal agent on Gemini models, with a very large context window.",
    why: `Huge context for reading entire large repos or long logs in one go.
Free tier is generous for experiments.`,
    skip: `You need Claude Code's ecosystem (skills, plugins, hooks) and tool-use reliability.`,
    workflows: `Whole-repo questions that blow past other context windows.
Video/image understanding from the terminal.`,
    tips: `` },
];

// why / skip for the products already seeded
export const WHY = {
  "claude-duet": { why: `Proactive: it brings you what matters instead of waiting to be asked.
Lives on your email, calendar and chats, which Claude Code never sees.
Same Claude account and usage you already pay for.`,
    skip: `You want strict control over every action; it acts on its own for scheduled tasks.
You're in the EEA, UK or Switzerland (not available yet).` },
  "openai-dots": { why: `Long-running, always-on tasks with their own cloud computer and browser.
Huge app ecosystem and Slack/Teams presence for team workflows.`,
    skip: `You're on Claude already and Duet covers it.
You can't give an agent broad access to your apps.` },
  "grok-bot": { why: `Repetitive multi-app chores handed to an agent with its own computer.
Bundled if you already pay for SuperGrok.`,
    skip: `Details are still shifting; wait for it to settle if you need reliability.` },
  "meta-muse": { why: `Consumer-friendly, very popular personal agent.`, skip: `Details pending.` },
  "claude-code": { why: `You already know it: the reference point for everything else here.`, skip: `` },
  "chatgpt": { why: `Different model family for second opinions; strong voice mode and image generation.
Deep research and Dots live here.`,
    skip: `Claude covers your chat needs and you don't need GPT-specific features.` },
  "claude-app": { why: `Artifacts, Projects, connectors and Duet, without a terminal.
Better than Claude Code for writing, research and documents with non-code context.`,
    skip: `` },
  "notebooklm": { why: `Answers only from your sources, with citations; little hallucination risk.
Audio overviews turn reading into listening.`,
    skip: `You need web-wide research (use Perplexity or deep research).` },
  "perplexity": { why: `Fastest cited answer to a factual web question.`,
    skip: `You need reasoning over your own files (NotebookLM, Claude Projects).` },
};
