import { createRoot } from "react-dom/client";
import Builder from "./Builder";
import "./builder.css";
import type { Lang } from "./types";

const dialogs = new Map<string, HTMLDialogElement>();
let active: HTMLDialogElement | undefined;
let trigger: HTMLButtonElement;
let y = 0;
function close() {
  if (!active) return;
  const dialog = active;
  active = undefined;
  dialog
    .querySelectorAll<HTMLDialogElement>("dialog[open]")
    .forEach((el) => el.close());
  dialog.close();
  requestAnimationFrame(() => {
    if (active) return;
    trigger.focus({ preventScroll: true });
    window.scrollTo({ top: y, behavior: "instant" });
  });
}
function back() {
  if (history.state?.workspace) history.back();
  else close();
}
function display(el: HTMLButtonElement) {
  const mode = el.dataset.start!;
  let dialog = dialogs.get(mode);
  trigger = el;
  y = scrollY;
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.className = "builder";
    dialog.setAttribute("aria-label", "AI Workspace Builder");
    document.body.appendChild(dialog);
    dialogs.set(mode, dialog);
    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      back();
    });
    createRoot(dialog).render(
      <Builder
        initialLang={document.documentElement.lang as Lang}
        example={mode === "example"}
        close={back}
      />,
    );
  }
  active = dialog;
  active.showModal();
}
export function openLab(el: HTMLButtonElement) {
  if (active) return;
  history.pushState({ workspace: el.dataset.start }, "", location.href);
  display(el);
}
addEventListener("popstate", (event) => {
  if (!event.state?.workspace) close();
  else if (!active) {
    const el = document.querySelector<HTMLButtonElement>(
      event.state.workspace === "example"
        ? "[data-start=example]"
        : "[data-start=custom]",
    );
    if (el) display(el);
  }
});
