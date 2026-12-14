// Starter content. Loaded once by the editor-only seed actions.

export type SeedTerm = {
  term: string;
  slug: string;
  category: string;
  level: string;
  short: string;
  seeAlso: string;
};

export const SEED_TERMS: SeedTerm[] = [
  // ── high level ──────────────────────────────────────────────
  { term: "LLM", slug: "llm", category: "models", level: "high", short: "Large language model. A neural net trained to predict the next token over huge text corpora; the engine behind chat assistants.", seeAlso: "transformer,token,foundation-model" },
  { term: "Foundation model", slug: "foundation-model", category: "models", level: "high", short: "A large general-purpose model trained once and adapted to many tasks via prompting or fine-tuning.", seeAlso: "llm,fine-tuning" },
  { term: "Frontier model", slug: "frontier-model", category: "models", level: "high", short: "The most capable models available at a given moment, usually closed and from a handful of labs.", seeAlso: "closed-model,open-weights" },
  { term: "Open weights", slug: "open-weights", category: "models", level: "high", short: "Model parameters are downloadable so you can run and fine-tune it yourself. Not always open source (data and code may stay private).", seeAlso: "closed-model,quantization" },
  { term: "Closed model", slug: "closed-model", category: "models", level: "high", short: "Weights stay with the vendor; you use it through an API or app.", seeAlso: "open-weights,frontier-model" },
  { term: "Multimodal", slug: "multimodal", category: "models", level: "high", short: "Handles more than text: images, audio, video, sometimes producing them as well as reading them.", seeAlso: "vlm" },
  { term: "VLM", slug: "vlm", category: "models", level: "high", short: "Vision-language model. Reads images alongside text.", seeAlso: "multimodal" },
  { term: "Reasoning model", slug: "reasoning-model", category: "models", level: "high", short: "A model trained to think step by step before answering, trading latency and tokens for accuracy on hard problems.", seeAlso: "chain-of-thought,test-time-compute" },
  { term: "SLM", slug: "slm", category: "models", level: "high", short: "Small language model. Cheap and fast enough for phones, laptops or high-volume jobs.", seeAlso: "distillation,quantization" },
  { term: "Diffusion model", slug: "diffusion-model", category: "models", level: "high", short: "Generates images, audio or video by learning to remove noise step by step.", seeAlso: "multimodal" },
  { term: "Prompt", slug: "prompt", category: "prompting", level: "high", short: "The input you give a model: instructions, context and examples.", seeAlso: "system-prompt,context-window" },
  { term: "System prompt", slug: "system-prompt", category: "prompting", level: "high", short: "Standing instructions that set a model's role, rules and tone for a whole conversation.", seeAlso: "prompt" },
  { term: "Prompt engineering", slug: "prompt-engineering", category: "prompting", level: "high", short: "Shaping inputs (structure, examples, constraints) to get better outputs without retraining.", seeAlso: "few-shot,chain-of-thought" },
  { term: "Context engineering", slug: "context-engineering", category: "prompting", level: "high", short: "Choosing what goes into the context window at each step: docs, tool results, memory, history. Prompt engineering for agents.", seeAlso: "context-window,rag,memory" },
  { term: "Few-shot", slug: "few-shot", category: "prompting", level: "high", short: "Giving a handful of worked examples in the prompt. Zero-shot gives none.", seeAlso: "prompt-engineering,in-context-learning" },
  { term: "Chain of thought", slug: "chain-of-thought", category: "prompting", level: "high", short: "Having the model write out intermediate reasoning before its answer.", seeAlso: "reasoning-model" },
  { term: "Hallucination", slug: "hallucination", category: "eval", level: "high", short: "Confident output that is false or unsupported by the sources.", seeAlso: "grounding,rag" },
  { term: "Grounding", slug: "grounding", category: "retrieval", level: "high", short: "Tying answers to supplied sources (docs, search results) and citing them.", seeAlso: "rag,hallucination" },
  { term: "RAG", slug: "rag", category: "retrieval", level: "high", short: "Retrieval-augmented generation. Fetch relevant documents at query time and put them in the prompt so the model answers from them.", seeAlso: "embedding,vector-database,chunking,reranking" },
  { term: "Agent", slug: "agent", category: "agents", level: "high", short: "A model running in a loop: plan, call tools, read results, repeat until the goal is done.", seeAlso: "tool-use,agentic-loop,mcp" },
  { term: "Tool use", slug: "tool-use", category: "agents", level: "high", short: "The model emits a structured call (search, run code, query an API); your code runs it and returns the result. Also called function calling.", seeAlso: "agent,mcp,structured-output" },
  { term: "MCP", slug: "mcp", category: "agents", level: "high", short: "Model Context Protocol. An open standard for plugging tools, data and prompts into AI apps: write a server once, use it from any MCP client.", seeAlso: "tool-use,agent" },
  { term: "Skill", slug: "skill", category: "agents", level: "high", short: "A packaged set of instructions (and sometimes scripts) an agent loads on demand for a specific kind of task.", seeAlso: "agent,context-engineering" },
  { term: "Multi-agent", slug: "multi-agent", category: "agents", level: "high", short: "Several agents splitting a task: an orchestrator hands sub-tasks to workers and merges results.", seeAlso: "agent,subagent" },
  { term: "Subagent", slug: "subagent", category: "agents", level: "high", short: "A child agent with its own fresh context, spawned for a narrow task so the parent's context stays clean.", seeAlso: "multi-agent" },
  { term: "Memory", slug: "memory", category: "agents", level: "high", short: "Facts an assistant keeps between sessions, usually as stored notes it reads back into context.", seeAlso: "context-engineering,rag" },
  { term: "Computer use", slug: "computer-use", category: "agents", level: "high", short: "An agent operating a GUI via screenshots, mouse and keyboard.", seeAlso: "agent,vlm" },
  { term: "Fine-tuning", slug: "fine-tuning", category: "training", level: "high", short: "Further training a pretrained model on your own examples to specialize its behavior or style.", seeAlso: "lora,sft" },
  { term: "Pretraining", slug: "pretraining", category: "training", level: "high", short: "The expensive first phase: next-token prediction over trillions of tokens. Gives the model its knowledge.", seeAlso: "post-training,scaling-laws" },
  { term: "Post-training", slug: "post-training", category: "training", level: "high", short: "Everything after pretraining (SFT, RLHF, RL on tasks) that turns a raw text predictor into a helpful assistant.", seeAlso: "sft,rlhf" },
  { term: "Alignment", slug: "alignment", category: "eval", level: "high", short: "Making models do what people intend and avoid harm.", seeAlso: "rlhf,constitutional-ai" },
  { term: "Guardrails", slug: "guardrails", category: "eval", level: "high", short: "Checks around a model (input filters, output classifiers, policies) that block unsafe or off-policy behavior.", seeAlso: "prompt-injection,jailbreak" },
  { term: "Prompt injection", slug: "prompt-injection", category: "eval", level: "high", short: "Malicious instructions hidden in content the model reads (web pages, files, email) that try to hijack it.", seeAlso: "jailbreak,guardrails" },
  { term: "Jailbreak", slug: "jailbreak", category: "eval", level: "high", short: "A prompt crafted to get a model to ignore its safety rules.", seeAlso: "prompt-injection" },
  { term: "Benchmark", slug: "benchmark", category: "eval", level: "high", short: "A fixed test set used to compare models (e.g. SWE-bench, GPQA, ARC-AGI). Useful, gameable, saturates fast.", seeAlso: "evals,contamination" },
  { term: "Evals", slug: "evals", category: "eval", level: "high", short: "Your own tests for your own task. The only benchmark that really matters for your app.", seeAlso: "benchmark,llm-as-judge" },
  { term: "Context window", slug: "context-window", category: "infra", level: "high", short: "How many tokens a model can see at once (prompt + output). Ranges from ~8K to 1M+.", seeAlso: "token,kv-cache" },
  { term: "Token", slug: "token", category: "infra", level: "high", short: "The unit a model reads and writes: a word piece of roughly ¾ of a word. Pricing and limits are counted in tokens.", seeAlso: "tokenizer,context-window" },
  { term: "Inference", slug: "inference", category: "infra", level: "high", short: "Running a trained model to get outputs, as opposed to training it.", seeAlso: "latency,throughput" },
  { term: "Open source AI", slug: "open-source-ai", category: "models", level: "high", short: "Weights plus training code and (ideally) data under an open licence. Stricter than open weights.", seeAlso: "open-weights" },

  // ── low level ───────────────────────────────────────────────
  { term: "Transformer", slug: "transformer", category: "models", level: "low", short: "The architecture behind modern LLMs: stacks of attention and feed-forward layers processing tokens in parallel.", seeAlso: "attention,llm" },
  { term: "Attention", slug: "attention", category: "models", level: "low", short: "Each token computes weighted links to the other tokens (query × key → weights over values), letting the model mix in relevant context.", seeAlso: "transformer,kv-cache,flash-attention" },
  { term: "Embedding", slug: "embedding", category: "retrieval", level: "low", short: "A vector of numbers representing meaning. Similar text lands near each other in vector space.", seeAlso: "vector-database,rag" },
  { term: "Vector database", slug: "vector-database", category: "retrieval", level: "low", short: "Stores embeddings and finds the nearest ones to a query fast (ANN search, e.g. HNSW).", seeAlso: "embedding,rag" },
  { term: "Chunking", slug: "chunking", category: "retrieval", level: "low", short: "Splitting documents into passages before embedding them. Chunk size and overlap make or break RAG quality.", seeAlso: "rag,embedding" },
  { term: "Reranking", slug: "reranking", category: "retrieval", level: "low", short: "A second, more precise model reorders retrieved chunks before they go into the prompt.", seeAlso: "rag,hybrid-search" },
  { term: "Hybrid search", slug: "hybrid-search", category: "retrieval", level: "low", short: "Combining keyword (BM25) and vector search, then fusing the rankings.", seeAlso: "rag,reranking" },
  { term: "Tokenizer", slug: "tokenizer", category: "infra", level: "low", short: "Splits text into tokens (usually byte-pair encoding). Explains odd failures like counting letters in a word.", seeAlso: "token" },
  { term: "Logits", slug: "logits", category: "models", level: "low", short: "Raw scores for every possible next token, turned into probabilities with softmax.", seeAlso: "temperature,sampling" },
  { term: "Temperature", slug: "temperature", category: "infra", level: "low", short: "Sampling knob. Low = predictable, high = varied. Divides the logits before softmax.", seeAlso: "sampling,logits" },
  { term: "Sampling", slug: "sampling", category: "infra", level: "low", short: "How the next token is picked from the probabilities: greedy, top-k, top-p (nucleus), min-p.", seeAlso: "temperature" },
  { term: "LoRA", slug: "lora", category: "training", level: "low", short: "Low-rank adaptation. Freeze the model and train small add-on matrices instead. Cheap fine-tuning, swappable adapters.", seeAlso: "qlora,fine-tuning,peft" },
  { term: "QLoRA", slug: "qlora", category: "training", level: "low", short: "LoRA on top of a 4-bit quantized base model, so big models fine-tune on one GPU.", seeAlso: "lora,quantization" },
  { term: "PEFT", slug: "peft", category: "training", level: "low", short: "Parameter-efficient fine-tuning: any method that trains a small fraction of weights (LoRA, adapters, prefix tuning).", seeAlso: "lora" },
  { term: "SFT", slug: "sft", category: "training", level: "low", short: "Supervised fine-tuning on prompt → ideal-response pairs. Usually the first post-training step.", seeAlso: "post-training,rlhf" },
  { term: "RLHF", slug: "rlhf", category: "training", level: "low", short: "Reinforcement learning from human feedback. Humans rank outputs, a reward model learns their taste, the LLM is optimized against it.", seeAlso: "dpo,reward-model,rlvr" },
  { term: "DPO", slug: "dpo", category: "training", level: "low", short: "Direct preference optimization. Learns from preferred vs rejected pairs without a separate reward model.", seeAlso: "rlhf" },
  { term: "RLVR", slug: "rlvr", category: "training", level: "low", short: "RL with verifiable rewards: train on tasks with checkable answers (tests pass, math is right). Key to reasoning models.", seeAlso: "reasoning-model,rlhf" },
  { term: "Reward model", slug: "reward-model", category: "training", level: "low", short: "A model that scores outputs, used as the training signal in RL.", seeAlso: "rlhf" },
  { term: "Constitutional AI", slug: "constitutional-ai", category: "training", level: "low", short: "Training with a written set of principles; the model critiques and revises its own outputs against them.", seeAlso: "alignment,rlhf" },
  { term: "Distillation", slug: "distillation", category: "training", level: "low", short: "Training a small student model to imitate a big teacher model's outputs.", seeAlso: "slm" },
  { term: "Synthetic data", slug: "synthetic-data", category: "training", level: "low", short: "Training examples generated by models rather than people.", seeAlso: "distillation" },
  { term: "Scaling laws", slug: "scaling-laws", category: "training", level: "low", short: "Loss falls predictably as you scale parameters, data and compute together.", seeAlso: "pretraining" },
  { term: "MoE", slug: "moe", category: "models", level: "low", short: "Mixture of experts. Many expert sub-networks, a router activates a few per token: huge total size, modest compute per token.", seeAlso: "transformer" },
  { term: "Parameters", slug: "parameters", category: "models", level: "low", short: "The learned weights. \"70B\" = 70 billion numbers. For MoE, quote total and active separately.", seeAlso: "moe,quantization" },
  { term: "Quantization", slug: "quantization", category: "infra", level: "low", short: "Storing weights in fewer bits (8, 4, even 2) to cut memory and speed up inference, at some quality cost.", seeAlso: "gguf,qlora" },
  { term: "GGUF", slug: "gguf", category: "infra", level: "low", short: "File format for quantized models used by llama.cpp, Ollama and LM Studio.", seeAlso: "quantization" },
  { term: "KV cache", slug: "kv-cache", category: "infra", level: "low", short: "Stored attention keys/values for tokens already processed, so each new token doesn't recompute the whole prefix.", seeAlso: "attention,prompt-caching" },
  { term: "Prompt caching", slug: "prompt-caching", category: "infra", level: "low", short: "Reusing the processed state of a repeated prompt prefix across requests. Big latency and cost savings.", seeAlso: "kv-cache" },
  { term: "Flash attention", slug: "flash-attention", category: "infra", level: "low", short: "An attention kernel that minimizes GPU memory traffic. Same math, much faster.", seeAlso: "attention" },
  { term: "Speculative decoding", slug: "speculative-decoding", category: "infra", level: "low", short: "A small draft model guesses several tokens; the big model verifies them in one pass.", seeAlso: "inference,latency" },
  { term: "Latency", slug: "latency", category: "infra", level: "low", short: "Time to first token (TTFT) and time per output token. What users feel.", seeAlso: "throughput" },
  { term: "Throughput", slug: "throughput", category: "infra", level: "low", short: "Tokens per second across all requests. What your GPU bill feels.", seeAlso: "latency,batching" },
  { term: "Batching", slug: "batching", category: "infra", level: "low", short: "Running many requests through the GPU together. Continuous batching swaps requests in and out mid-generation.", seeAlso: "throughput" },
  { term: "Test-time compute", slug: "test-time-compute", category: "models", level: "low", short: "Spending more compute at inference (longer thinking, multiple samples) to get better answers.", seeAlso: "reasoning-model" },
  { term: "Structured output", slug: "structured-output", category: "prompting", level: "low", short: "Constraining output to a JSON schema or grammar so code can parse it reliably.", seeAlso: "tool-use" },
  { term: "In-context learning", slug: "in-context-learning", category: "prompting", level: "low", short: "A model picking up a task from examples in the prompt, with no weight updates.", seeAlso: "few-shot" },
  { term: "Agentic loop", slug: "agentic-loop", category: "agents", level: "low", short: "The control loop: model → tool call → result appended → model again, until a stop condition.", seeAlso: "agent,tool-use" },
  { term: "Context compaction", slug: "context-compaction", category: "agents", level: "low", short: "Summarizing older turns when a long session nears the context limit so work can continue.", seeAlso: "context-window,context-engineering" },
  { term: "LLM-as-judge", slug: "llm-as-judge", category: "eval", level: "low", short: "Using a model to grade another model's outputs against a rubric.", seeAlso: "evals" },
  { term: "Contamination", slug: "contamination", category: "eval", level: "low", short: "Benchmark answers leaked into training data, inflating scores.", seeAlso: "benchmark" },
  { term: "Perplexity", slug: "perplexity", category: "eval", level: "low", short: "How surprised a model is by text. Lower = better fit. A pretraining metric, not a usefulness one.", seeAlso: "pretraining" },
  { term: "Interpretability", slug: "interpretability", category: "eval", level: "low", short: "Figuring out what is happening inside the network: features, circuits, why it said what it said.", seeAlso: "alignment" },
];

export type SeedModel = {
  name: string;
  maker: string;
  kind: string;
  released: string;
  context: string;
  strengths: string;
  weaknesses: string;
  bestFor: string;
  status: string;
};

// Snapshot from training knowledge; the daily check corrects and extends it.
export const SEED_MODELS: SeedModel[] = [
  { name: "Claude Opus 5.5", maker: "Anthropic", kind: "closed", released: "2026", context: "1M", strengths: "Top-tier coding and long agentic work; careful instruction following; strong writing.", weaknesses: "Priciest Claude tier; slower than Sonnet.", bestFor: "Hard coding, agents, deep analysis", status: "current" },
  { name: "Claude Sonnet 5.5", maker: "Anthropic", kind: "closed", released: "2026", context: "1M", strengths: "Near-Opus quality at lower cost and latency; excellent tool use.", weaknesses: "Trails Opus on the hardest multi-step problems.", bestFor: "Default workhorse, coding, agents", status: "current" },
  { name: "Claude Haiku 5.5", maker: "Anthropic", kind: "closed", released: "2026", context: "200K", strengths: "Fast and cheap; good tool use for its size.", weaknesses: "Shallower reasoning on complex tasks.", bestFor: "High-volume, sub-agents, classification", status: "current" },
  { name: "GPT-5", maker: "OpenAI", kind: "closed", released: "2025", context: "400K", strengths: "Strong reasoning and math; routing between fast and thinking modes; broad ecosystem.", weaknesses: "Behavior shifts with router choice; verbose by default.", bestFor: "General assistant, reasoning", status: "current" },
  { name: "Gemini 2.5 Pro", maker: "Google", kind: "closed", released: "2025", context: "1M", strengths: "Huge context; strong multimodal (video, audio); good price/perf.", weaknesses: "Tool use less consistent than Claude; can over-format.", bestFor: "Long docs, video understanding", status: "current" },
  { name: "Grok 4", maker: "xAI", kind: "closed", released: "2025", context: "256K", strengths: "Strong reasoning benchmarks; live X/web data.", weaknesses: "Fewer enterprise controls; safety tuning less mature.", bestFor: "Current events, reasoning", status: "current" },
  { name: "gpt-oss-120b", maker: "OpenAI", kind: "open", released: "2025", context: "128K", strengths: "Apache 2.0; good reasoning; runs on a single 80GB GPU (MoE).", weaknesses: "Weaker world knowledge and multilingual than frontier closed models.", bestFor: "Self-hosted reasoning", status: "current" },
  { name: "DeepSeek V3 / R1", maker: "DeepSeek", kind: "open", released: "2025", context: "128K", strengths: "Frontier-ish reasoning at very low cost; MIT licence.", weaknesses: "Huge to self-host (671B MoE); content filtering on some topics.", bestFor: "Cheap reasoning, math, code", status: "current" },
  { name: "Qwen3", maker: "Alibaba", kind: "open", released: "2025", context: "128K–1M", strengths: "Wide size range (0.6B–235B); strong coding variants; Apache 2.0.", weaknesses: "English prose a step behind; quality varies by size.", bestFor: "Local models at any size, coding", status: "current" },
  { name: "Llama 4", maker: "Meta", kind: "open", released: "2025", context: "1M–10M", strengths: "Very long context (Scout); multimodal; big ecosystem.", weaknesses: "Underwhelmed vs benchmarks; custom licence with use limits.", bestFor: "Long-context self-hosting", status: "current" },
  { name: "Kimi K2", maker: "Moonshot AI", kind: "open", released: "2025", context: "128K–256K", strengths: "Strong agentic coding and tool use for an open model.", weaknesses: "1T-param MoE is heavy to host.", bestFor: "Open agentic coding", status: "current" },
  { name: "Mistral Medium / Small", maker: "Mistral", kind: "open", released: "2025", context: "128K", strengths: "Efficient, EU-based, good function calling; Small is Apache 2.0.", weaknesses: "Behind frontier on hard reasoning; Medium is not open weights.", bestFor: "EU hosting, efficient deployments", status: "current" },
  { name: "Gemma 3", maker: "Google", kind: "open", released: "2025", context: "128K", strengths: "Small and capable (1B–27B); multimodal; runs on laptops and phones.", weaknesses: "Limited agentic ability; Gemma licence terms.", bestFor: "On-device, local experiments", status: "current" },
];
