import { db } from "spacepress/server";
import { Shell, live, SHELF } from "../../components/ui";
import { ModelWizard } from "../../components/ModelWizard";
import type { WizModel } from "../../components/ModelWizard";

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
  return (
    <Shell tab="models" q="">
      <main>
        <h1>Which model should I use?</h1>
        <p class="lede">Answer four questions; the picks update as you go. Based on today's models, prices and quadrant scores.</p>
        <ModelWizard models={models} />
      </main>
    </Shell>
  );
}
