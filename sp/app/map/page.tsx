import { Shell } from "../../components/ui";
import { MapView, loadLayers } from "../../components/MapView";

export const metadata = { title: "my-ai-wiki · the AI landscape on one page", description: "One graphic of the AI landscape: what you use, what you build with, the models, and how you run them." };

export default async function Map() {
  const layers = await loadLayers();
  return (
    <Shell tab="map" q="">
      <MapView layers={layers} />
    </Shell>
  );
}
