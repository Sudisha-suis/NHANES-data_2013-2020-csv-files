import { render } from "preact";
import { App } from "./ui/App";
import { keepOffline, load } from "./platform";
import { clean, emptyState } from "./core/state";
import "./styles.css";

keepOffline();
const root = document.getElementById("app")!;
load().then((text) => {
  if (text === null) return render(<App initial={emptyState(navigator.language)} />, root);
  let state = null;
  try { state = clean(JSON.parse(text)); } catch { /* handled below */ }
  if (state) return render(<App initial={state} />, root);
  throw new Error("unreadable");
}).catch(() => {
  // Never overwrite a diary we could not read.
  root.textContent = "Your saved notes could not be read, so nothing was changed. Close the app and open it again. / No se pudieron leer sus notas. / आपके नोट पढ़े नहीं जा सके।";
});
