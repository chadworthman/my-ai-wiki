import { Shell } from "../components/ui";
import { MapView, loadLayers } from "../components/MapView";

export const metadata = { title: "my-ai-wiki · the 10,000 foot view of AI", description: "A personal AI quick reference: the landscape on one page, plus glossary, concepts, models, tools, news and timeline." };

export default async function Home() {
  const layers = await loadLayers();
  return (
    <Shell tab="map" q="">
      <MapView layers={layers} />
    </Shell>
  );
}
