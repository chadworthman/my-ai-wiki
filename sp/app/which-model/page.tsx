import { redirect } from "spacepress/app";

// The model picker was removed; keep old links working.
export default function WhichModel() {
  return redirect("/models");
}
