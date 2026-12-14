import { db } from "spacepress/server";
import { Shell, live, SHELF } from "../../components/ui";
import { ModelWizard } from "../../components/ModelWizard";
import type { WizModel, WizProduct } from "../../components/ModelWizard";

export const metadata = { title: "my-ai-wiki · which model should I use?" };

export default async function WhichModel() {
  const all = await db.models.list({ orderBy: { name: "asc" }, limit: 500 });
  const models: WizModel[] = [];
  for (const m of all) {
    if (m.status === "legacy" || !live(m.verifiedOn || "", m.createdAt || "", SHELF.models)) continue;
    models.push({
      name: m.name, maker: m.maker, kind: m.kind, fit: m.fit || "", qx: m.qx || 0, qy: m.qy || 0,
      apiIn: m.apiIn || "", apiOut: m.apiOut || "", context: m.context || "", country: m.country || "",
      frontier: m.frontier, bestFor: m.bestFor, icon: m.icon || "", ollama: m.ollama || "",
    });
  }
  const prods: WizProduct[] = [];
  for (const p of await db.products.list({ orderBy: { sort: "asc" }, limit: 500 })) {
    if (!p.roles) continue;
    const price = p.priceUsage || "";
    prods.push({ slug: p.slug, name: p.name, what: p.what.length > 90 ? p.what.slice(0, 88) + "…" : p.what, icon: p.icon || "", price: price.length > 90 ? price.slice(0, 88) + "…" : price, roles: p.roles || "", free: p.priceModel === "free" || (p.freeTier || "").toLowerCase().indexOf("open") >= 0 ? 1 : 0 });
  }
  return (
    <Shell tab="models" q="">
      <main>
        <h1>Which model should I use?</h1>
        <p class="lede">Pick what your project needs, or start from a common project; the picks update as you go. Based on today's models, prices and quadrant scores.</p>
        <ModelWizard models={models} products={prods} />
      </main>
    </Shell>
  );
}
