import { redirect } from "spacepress/app";

// The wizard now lives on the models page.
export default function WhichModel() {
  return redirect("/models#pick");
}
