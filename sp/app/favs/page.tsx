import { redirect } from "spacepress/app";

// Favourites were removed; keep old links working.
export default function Favs() {
  return redirect("/");
}
