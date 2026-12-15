import { f, table } from "spacepress";

// Read-only on the site. Content is written through the Spacefast database API (Claude via chat).
const READ_ONLY = { read: "anyone", create: "admin", update: "admin", delete: "admin" } as const;

export const terms = table(
  {
    term: f.text().max(120),
    slug: f.text().max(120).unique(),
    category: f.text().max(40),
    short: f.text().max(400),
    // plain-language "explain like I'm five", shown always open under the title
    eli5: f.text().max(400).optional(),
    body: f.text().optional(),
    seeAlso: f.text().max(500).optional(),
    // What gets used instead. One "slug-or-name | when you'd pick it" per line.
    alternatives: f.text().optional(),
    // buzzword rank over the last ~2 months (1 = most used; 0 = not a current buzzword), refreshed by the daily job
    buzz: f.integer().default(0),
    diagram: f.text().max(200).optional(),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
  },
  { access: READ_ONLY },
);

export const concepts = table(
  {
    slug: f.text().max(120).unique(),
    title: f.text().max(160),
    summary: f.text().max(400),
    // plain-language "explain like I'm five", shown always open under the title
    eli5: f.text().max(400).optional(),
    diagram: f.text().max(200).optional(),
    body: f.text(),
    terms: f.text().max(500).optional(),
    sort: f.integer().default(100),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
  },
  { access: READ_ONLY },
);

export const models = table(
  {
    name: f.text().max(120).unique(),
    maker: f.text().max(80),
    // API list price, USD per 1M tokens (standard tier, shortest context band)
    apiIn: f.text().max(12).optional(),
    apiOut: f.text().max(12).optional(),
    // magic-quadrant placement (0–100, split at 50): qx = capability, qy = value (price-performance, speed, access)
    qx: f.integer().optional(),
    qy: f.integer().optional(),
    // 1 = one of the current frontier models (most capable available right now)
    frontier: f.integer().default(0),
    // country of origin of the maker, e.g. "🇺🇸 US"
    country: f.text().max(40).optional(),
    kind: f.text().max(10),
    released: f.text().max(20),
    context: f.text().max(40),
    strengths: f.text().max(600),
    weaknesses: f.text().max(600),
    bestFor: f.text().max(200),
    // task tags for the "which model" wizard: coding, agents, chat, volume, research, multimodal, local, restricted
    fit: f.text().max(120).optional(),
    // closed: official page. open: weights download page (Hugging Face), plus optional Ollama page.
    url: f.text().max(191).optional(),
    ollama: f.text().max(191).optional(),
    status: f.text().max(10),
    updatedOn: f.text().max(10),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
    icon: f.text().max(191).optional(),
  },
  { access: READ_ONLY },
);

export const checks = table(
  {
    checkedOn: f.text().max(10),
    summary: f.text().max(1000),
  },
  { access: READ_ONLY },
);

export const links = table(
  {
    title: f.text().max(160),
    url: f.text().max(191).unique(),
    grp: f.text().max(40),
    note: f.text().max(300).optional(),
    star: f.integer().default(0),
    sort: f.integer().default(100),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
    icon: f.text().max(191).optional(),
  },
  { access: READ_ONLY },
);

// Maintained by the daily job: it adds stories, scores them 1-10 and moves
// them day → week → month → archive as they age.
export const stories = table(
  {
    title: f.text().max(200),
    url: f.text().max(191).unique(),
    source: f.text().max(80),
    summary: f.text().max(600),
    storyDate: f.text().max(10),
    bucket: f.text().max(10),
    score: f.integer().default(5),
    icon: f.text().max(191).optional(),
    image: f.text().max(191).optional(),
  },
  { access: READ_ONLY },
);

// "X vs Y" quick comparisons. rows: one "aspect | x | y" per line.
export const compares = table(
  {
    slug: f.text().max(120).unique(),
    a: f.text().max(80),
    b: f.text().max(80),
    aSlug: f.text().max(120).optional(),
    bSlug: f.text().max(120).optional(),
    summary: f.text().max(400),
    // plain-language "explain like I'm five", shown always open under the title
    eli5: f.text().max(400).optional(),
    rows: f.text(),
    verdict: f.text().max(600),
    sort: f.integer().default(100),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
  },
  { access: READ_ONLY },
);

// AI products and the workflows that get the most out of them.
export const products = table(
  {
    slug: f.text().max(120).unique(),
    name: f.text().max(120),
    maker: f.text().max(80),
    kind: f.text().max(40),
    url: f.text().max(191).optional(),
    what: f.text().max(500),
    // pricing, normalized for comparison (individual plans, USD per month, monthly billing)
    // priceModel: free | freemium | subscription | usage | subscription + usage | enterprise
    priceModel: f.text().max(30).optional(),
    freeTier: f.text().max(160).optional(),
    priceEntry: f.integer().optional(),
    priceEntryName: f.text().max(60).optional(),
    priceTop: f.integer().optional(),
    priceTopName: f.text().max(60).optional(),
    priceUsage: f.text().max(200).optional(),
    // normalized usage/API price for apples-to-apples comparison
    // usageUnit: "1M tokens" | "1M characters" | "minute" | "image" | "second"
    usageIn: f.text().max(12).optional(),
    usageOut: f.text().max(12).optional(),
    usageUnit: f.text().max(20).optional(),
    // second normalized price for voice products that also sell TTS: USD per 1M characters
    ttsPrice: f.text().max(12).optional(),
    pricingUrl: f.text().max(191).optional(),
    priceCheckedOn: f.text().max(10).optional(),
    // wizard pairing roles: realtime, tts, stt, imagegen, videogen (comma-separated)
    roles: f.text().max(80).optional(),
    why: f.text().optional(),
    skip: f.text().optional(),
    workflows: f.text(),
    tips: f.text().optional(),
    access: f.text().max(300).optional(),
    updatedOn: f.text().max(10),
    sort: f.integer().default(100),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
    icon: f.text().max(191).optional(),
    image: f.text().max(191).optional(),
  },
  { access: READ_ONLY },
);

// Agent cheat sheets: where each surface runs and how they differ…
export const surfaces = table(
  {
    vendor: f.text().max(80),
    name: f.text().max(120),
    slug: f.text().max(120).unique(),
    runs: f.text().max(300),
    access: f.text().max(300),
    persists: f.text().max(300),
    bestFor: f.text().max(300),
    handoff: f.text().max(300).optional(),
    url: f.text().max(191).optional(),
    sort: f.integer().default(100),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
    icon: f.text().max(191).optional(),
  },
  { access: READ_ONLY },
);

// …and the commands / features worth knowing per product.
export const features = table(
  {
    vendor: f.text().max(80),
    product: f.text().max(120),
    name: f.text().max(120),
    kind: f.text().max(20),
    what: f.text().max(400),
    when: f.text().max(400).optional(),
    how: f.text().max(300).optional(),
    url: f.text().max(191).optional(),
    sort: f.integer().default(100),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
  },
  { access: READ_ONLY },
);

// AI timeline from ChatGPT's launch onward. importance: 1 notable, 2 major, 3 era-defining.
export const events = table(
  {
    date: f.text().max(10),
    title: f.text().max(160),
    summary: f.text().max(500),
    kind: f.text().max(20),
    // whose model/product this is: Anthropic, OpenAI, Google, xAI, Meta, DeepSeek, Alibaba, Mistral, or other
    lab: f.text().max(40).optional(),
    importance: f.integer().default(1),
    url: f.text().max(191).optional(),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
  },
  { access: READ_ONLY },
);

// Magic-quadrant placement of AI labs. x = frontier capability, y = reach & execution (0–100, split at 50).
export const quadrant = table(
  {
    name: f.text().max(80).unique(),
    x: f.integer(),
    y: f.integer(),
    kind: f.text().max(10),
    note: f.text().max(300),
    icon: f.text().max(191).optional(),
    asOf: f.text().max(10),
  },
  { access: READ_ONLY },
);

// Cross-company equivalents: which product each company offers per category.
export const equivalents = table(
  {
    category: f.text().max(80),
    catSort: f.integer().default(100),
    vendor: f.text().max(40),
    name: f.text().max(120),
    href: f.text().max(191).optional(),
    note: f.text().max(120).optional(),
    icon: f.text().max(200).optional(),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
  },
  { access: READ_ONLY },
);

// "Must check out": the configs, MCP servers, plugins and settings most users of a vendor's tools should try.
export const essentials = table(
  {
    vendor: f.text().max(40),
    product: f.text().max(60),
    name: f.text().max(80),
    kind: f.text().max(20),
    what: f.text().max(300),
    why: f.text().max(300),
    how: f.text().max(300).optional(),
    note: f.text().max(200).optional(),
    url: f.text().max(191).optional(),
    stars: f.integer().optional(),
    icon: f.text().max(200).optional(),
    sort: f.integer().default(100),
    verifiedOn: f.text().max(10).optional(),
    changedOn: f.text().max(10).optional(),
    fresh: f.integer().default(0),
  },
  { access: READ_ONLY },
);
