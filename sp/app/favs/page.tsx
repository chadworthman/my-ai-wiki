import { Shell } from "../../components/ui";
import { FavList } from "../../components/FavList";

export const metadata = { title: "my-ai-wiki · favourites" };

export default function Favs() {
  return (
    <Shell tab="favs" q="">
      <main>
        <FavList />
      </main>
    </Shell>
  );
}
