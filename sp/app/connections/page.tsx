import { Shell, SubNav, SUB_MAP } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · relationship diagram", description: "Every term, concept, product, model and company on the wiki, and the links between them, in one radial graph." };

// The graph itself is a static canvas app in public/graph/, fed by /graph-data.json.
export default async function Connections() {
  return (
    <Shell tab="map" q="">
      <main class="gpage">
        <SubNav items={SUB_MAP} on="relationship diagram" />
        <iframe class="graphframe" src="/graph/index.html" title="Relationship diagram of every term, concept, product, model and company on the wiki"></iframe>
      </main>
    </Shell>
  );
}
