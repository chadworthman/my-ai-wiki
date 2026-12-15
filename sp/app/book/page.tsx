import { f } from "spacepress";
import { db } from "spacepress/server";
import { redirect } from "spacepress/app";
import type { PageProps } from "./$types";
import { BOOKS } from "../../components/Shelf";

// A spine on the bookshelf logo: the vendor's cheat sheet when it has one (same rule as /cheatsheets:
// MIN_ROWS+ rows across surfaces, features and essentials), otherwise the product or model page.
export const search = { n: f.text().optional() };

export default async function Book({ search: params }: PageProps<typeof search>) {
  const book = BOOKS.find((b) => b.name === (params.n || ""));
  if (!book) return redirect("/");
  const MIN_ROWS = 8;
  const surfaces = await db.surfaces.list({ limit: 500 });
  const features = await db.features.list({ limit: 2000 });
  const essentials = await db.essentials.list({ limit: 500 });
  const rows = surfaces.filter((s) => s.vendor === book.vendor).length + features.filter((x) => x.vendor === book.vendor).length + essentials.filter((e) => e.vendor === book.vendor).length;
  return redirect(rows >= MIN_ROWS ? "/cheatsheets?v=" + encodeURIComponent(book.vendor) : book.fallback);
}
