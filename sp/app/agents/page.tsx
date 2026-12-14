import { f } from "spacepress";
import { redirect } from "spacepress/app";
import type { PageProps } from "./$types";

// Renamed to /cheatsheets; keep old links working.
export const search = { v: f.text().optional() };

export default function Agents({ search: params }: PageProps<typeof search>) {
  return redirect(params.v ? "/cheatsheets?v=" + encodeURIComponent(params.v) : "/cheatsheets");
}
