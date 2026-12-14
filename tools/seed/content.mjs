// Starter concepts and links. Terms + models live in seed.ts.

export const CONCEPTS = [
  {
    slug: "how-llms-generate-text", sort: 10, diagram: "/diagrams/transformer.svg",
    title: "How an LLM generates text",
    summary: "One token at a time: tokenize, embed, run through stacked transformer layers, score every possible next token, sample one, repeat.",
    terms: "token,tokenizer,embedding,transformer,attention,logits,sampling,temperature,kv-cache",
    body: `Text is first split by a tokenizer into tokens, each mapped to an embedding vector plus position information.

Those vectors flow through N identical layers. In each layer, attention lets every token pull in information from earlier tokens, and a feed-forward block transforms each token on its own. The running vector for each token is called the residual stream.

The final layer produces logits: one score for every token in the vocabulary. Sampling (shaped by temperature, top-p and friends) picks one. That token is appended to the input and the whole thing runs again.

That loop is why output streams word by word, why long answers cost more, and why a KV cache matters: without it the model would recompute the entire prefix on every step.`,
  },
  {
    slug: "rag-pipeline", sort: 20, diagram: "/diagrams/rag.svg",
    title: "RAG pipeline",
    summary: "Give a model knowledge it was never trained on by retrieving relevant passages at question time and putting them in the prompt.",
    terms: "rag,chunking,embedding,vector-database,hybrid-search,reranking,grounding,hallucination",
    body: `Indexing happens ahead of time: documents are split by chunking, each chunk becomes an embedding, and the vectors go into a vector database (often alongside a keyword index for hybrid search).

At query time the question is embedded the same way, the nearest chunks are found, and a reranking model keeps only the best few. Those chunks plus the original question go to the LLM, which answers from them and can cite them.

Most RAG failures are retrieval failures, not model failures: chunks too small to carry meaning, too large to be specific, or the right passage never ranked high enough. Measure retrieval separately with evals before tuning prompts.

With 1M-token context windows, small corpora can skip retrieval and go straight into the prompt. RAG still wins on cost, freshness and huge collections.`,
  },
  {
    slug: "agentic-loop", sort: 30, diagram: "/diagrams/agent-loop.svg",
    title: "The agentic loop",
    summary: "An agent is a model in a loop: read context, pick an action, call a tool, append the result, repeat until done.",
    terms: "agent,tool-use,agentic-loop,context-engineering,context-compaction,subagent,mcp,memory",
    body: `The model sees a context made of the system prompt, the conversation so far and every tool result. It either answers or emits a tool call.

Your code (the harness) executes the tool call (a web search, a shell command, an API request, an MCP server) and appends the result to the context. The model runs again with that new information.

The loop ends when the model produces a final answer or hits a limit. Everything interesting about agents is in managing that context: what to include (context engineering), what to drop or summarize (context compaction), and when to hand a sub-task to a subagent with a clean slate.

Good tools have clear names, tight descriptions and compact outputs. A tool that dumps 50K tokens of JSON is a tool that makes the agent worse.`,
  },
  {
    slug: "mcp-architecture", sort: 40, diagram: "/diagrams/mcp.svg",
    title: "MCP architecture",
    summary: "The Model Context Protocol separates AI apps (hosts) from integrations (servers) so one integration works everywhere.",
    terms: "mcp,tool-use,agent,structured-output",
    body: `A host is the AI app: Claude desktop, an IDE, a CLI agent. Inside it, one client connects to each MCP server.

A server exposes three kinds of things: tools (actions the model can call), resources (data the app can read into context) and prompts (reusable templates). Messages are JSON-RPC over stdio for local servers or HTTP for remote ones.

The point is the N×M problem: instead of every app writing its own GitHub, Postgres and Slack integration, each service ships one MCP server and every MCP-capable app can use it.

Security lives at the edges: the host decides which servers to trust and which tool calls need approval, and servers should be treated like any other code with access to your data. Prompt injection through tool results is the main risk.`,
  },
  {
    slug: "training-pipeline", sort: 50, diagram: "/diagrams/training.svg",
    title: "From raw text to assistant",
    summary: "Pretraining gives knowledge, post-training gives behavior, fine-tuning gives specialization.",
    terms: "pretraining,post-training,sft,rlhf,rlvr,dpo,lora,fine-tuning,scaling-laws,constitutional-ai",
    body: `Pretraining is next-token prediction over trillions of tokens of text and code. It is where nearly all the compute goes and where the model learns facts, language and reasoning patterns. The output is a base model: brilliant at continuing text, bad at following instructions.

Post-training turns it into an assistant. SFT teaches the format from curated demonstrations. RLHF (or DPO) tunes toward responses people prefer. RLVR rewards verifiably correct answers on math and code, which is what produces reasoning models.

Fine-tuning is the optional last mile you can do yourself. LoRA trains small adapter matrices on top of frozen weights, so a 7B to 70B open model can be specialized on one GPU in hours.

Rule of thumb: try prompting and RAG first. Fine-tune for style, format or narrow skills, not for adding knowledge.`,
  },
  {
    slug: "inference-serving", sort: 60, diagram: "/diagrams/inference.svg",
    title: "Inside an inference request",
    summary: "Why the first token is slow, the rest stream fast, and long prompts are cheaper the second time.",
    terms: "inference,latency,throughput,batching,kv-cache,prompt-caching,speculative-decoding,quantization,flash-attention",
    body: `Requests from many users are combined by a batcher. Continuous batching swaps finished requests out and new ones in at every step, keeping the GPU busy.

Prefill processes the entire prompt in one parallel pass and fills the KV cache. Its cost sets time to first token. Decode then generates one token per step, reading the cache instead of recomputing the prefix. Its speed sets tokens per second.

Prompt caching keeps that KV cache around between requests, so a repeated long prefix (a system prompt, a big document) skips most of prefill. Quantization shrinks weights so more fits in memory; speculative decoding has a small model draft tokens for the big one to verify in bulk.

Latency is what users feel; throughput is what the bill feels. Most serving tricks trade one against the other.`,
  },
];

export const LINKS = [
  // youtube
  { grp: "youtube", sort: 1, star: 1, title: "Nate Herk", url: "https://www.youtube.com/@nateherk", note: "AI automation and agents, practical builds, no fluff." },
  { grp: "youtube", sort: 2, star: 0, title: "Andrej Karpathy", url: "https://www.youtube.com/@AndrejKarpathy", note: "Deep, from-scratch explainers on how LLMs actually work." },
  { grp: "youtube", sort: 3, star: 0, title: "3Blue1Brown", url: "https://www.youtube.com/@3blue1brown", note: "The neural networks and transformers series: best visual intuition anywhere." },
  { grp: "youtube", sort: 4, star: 0, title: "AI Explained", url: "https://www.youtube.com/@aiexplained-official", note: "Careful, paper-backed analysis of new models and claims." },
  { grp: "youtube", sort: 5, star: 0, title: "Dwarkesh Patel", url: "https://www.youtube.com/@DwarkeshPatel", note: "Long-form interviews with researchers and lab leaders." },
  { grp: "youtube", sort: 6, star: 0, title: "Two Minute Papers", url: "https://www.youtube.com/@TwoMinutePapers", note: "Quick tours of new research results." },
  { grp: "youtube", sort: 7, star: 0, title: "Yannic Kilcher", url: "https://www.youtube.com/@YannicKilcher", note: "Paper walkthroughs for the technically curious." },
  { grp: "youtube", sort: 8, star: 0, title: "IndyDevDan", url: "https://www.youtube.com/@indydevdan", note: "Agentic coding workflows, Claude Code in practice." },
  { grp: "youtube", sort: 9, star: 0, title: "Cole Medin", url: "https://www.youtube.com/@ColeMedin", note: "Hands-on agent builds, RAG and local AI." },
  // news
  { grp: "news", sort: 1, star: 1, title: "Simon Willison's Weblog", url: "https://simonwillison.net/", note: "Daily, hands-on, skeptical. The best single AI blog." },
  { grp: "news", sort: 2, star: 0, title: "Latent Space", url: "https://www.latent.space/", note: "Podcast and newsletter for AI engineers." },
  { grp: "news", sort: 3, star: 0, title: "AI News (smol.ai)", url: "https://news.smol.ai/", note: "Daily digest of what Twitter, Discord and Reddit are saying." },
  { grp: "news", sort: 4, star: 0, title: "Import AI", url: "https://importai.substack.com/", note: "Jack Clark's weekly research roundup." },
  { grp: "news", sort: 5, star: 0, title: "Interconnects", url: "https://www.interconnects.ai/", note: "Nathan Lambert on post-training, open models and RL." },
  { grp: "news", sort: 6, star: 0, title: "The Batch", url: "https://www.deeplearning.ai/the-batch/", note: "Andrew Ng's weekly newsletter." },
  { grp: "news", sort: 7, star: 0, title: "Hacker News", url: "https://news.ycombinator.com/", note: "Launches and the comments that pick them apart." },
  { grp: "news", sort: 8, star: 0, title: "r/LocalLLaMA", url: "https://www.reddit.com/r/LocalLLaMA/", note: "Open-weights news and running models at home." },
  { grp: "news", sort: 9, star: 0, title: "Ars Technica AI", url: "https://arstechnica.com/ai/", note: "Mainstream coverage with technical depth." },
  // reviews
  { grp: "reviews", sort: 1, star: 1, title: "Artificial Analysis", url: "https://artificialanalysis.ai/", note: "Independent quality, speed and price comparisons." },
  { grp: "reviews", sort: 2, star: 0, title: "LMArena", url: "https://lmarena.ai/", note: "Blind head-to-head human preference rankings." },
  { grp: "reviews", sort: 3, star: 0, title: "OpenRouter rankings", url: "https://openrouter.ai/rankings", note: "What developers are actually spending tokens on." },
  { grp: "reviews", sort: 4, star: 0, title: "SWE-bench", url: "https://www.swebench.com/", note: "Real GitHub issues: the coding-agent benchmark." },
  { grp: "reviews", sort: 5, star: 0, title: "ARC Prize", url: "https://arcprize.org/leaderboard", note: "Novel reasoning puzzles that resist memorization." },
  { grp: "reviews", sort: 6, star: 0, title: "LiveBench", url: "https://livebench.ai/", note: "Contamination-resistant, regularly refreshed questions." },
  { grp: "reviews", sort: 7, star: 0, title: "Aider leaderboards", url: "https://aider.chat/docs/leaderboards/", note: "Code-editing accuracy across models." },
  { grp: "reviews", sort: 8, star: 0, title: "Epoch AI", url: "https://epoch.ai/", note: "Data on compute, scaling and benchmark trends." },
  // companies
  { grp: "companies", sort: 1, star: 0, title: "Anthropic", url: "https://www.anthropic.com/", note: "Claude." },
  { grp: "companies", sort: 2, star: 0, title: "OpenAI", url: "https://openai.com/", note: "GPT, ChatGPT, gpt-oss." },
  { grp: "companies", sort: 3, star: 0, title: "Google DeepMind", url: "https://deepmind.google/", note: "Gemini, Gemma." },
  { grp: "companies", sort: 4, star: 0, title: "Meta AI", url: "https://ai.meta.com/", note: "Llama." },
  { grp: "companies", sort: 5, star: 0, title: "xAI", url: "https://x.ai/", note: "Grok." },
  { grp: "companies", sort: 6, star: 0, title: "Mistral AI", url: "https://mistral.ai/", note: "European open and closed models." },
  { grp: "companies", sort: 7, star: 0, title: "DeepSeek", url: "https://www.deepseek.com/", note: "Low-cost open reasoning models." },
  { grp: "companies", sort: 8, star: 0, title: "Qwen", url: "https://qwen.ai/", note: "Alibaba's open model family." },
  { grp: "companies", sort: 9, star: 0, title: "Hugging Face", url: "https://huggingface.co/", note: "Where open models, datasets and demos live." },
  // learn
  { grp: "learn", sort: 1, star: 1, title: "Model Context Protocol", url: "https://modelcontextprotocol.io/", note: "Spec, SDKs and server examples." },
  { grp: "learn", sort: 2, star: 0, title: "Claude docs", url: "https://docs.claude.com/", note: "Prompting, tool use, agents and prompt caching guides." },
  { grp: "learn", sort: 3, star: 0, title: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/", note: "The classic visual walkthrough." },
  { grp: "learn", sort: 4, star: 0, title: "Lil'Log", url: "https://lilianweng.github.io/", note: "Lilian Weng's thorough survey posts on agents, RLHF and more." },
  { grp: "learn", sort: 5, star: 0, title: "Hugging Face Learn", url: "https://huggingface.co/learn", note: "Free courses: LLMs, agents, fine-tuning." },
  { grp: "learn", sort: 6, star: 0, title: "fast.ai", url: "https://course.fast.ai/", note: "Practical deep learning, top-down." },
];
