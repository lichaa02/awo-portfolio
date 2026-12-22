import { observeMotion } from "./motion";
const byId = (id: string) => document.getElementById(id)!;
const toggle = byId("toggle");
const nav = byId("mainnav");
const locale = byId("locale") as HTMLAnchorElement;
const root = document.documentElement;
const progress = byId("reading");
const navLine = byId("nav-line");
const header = document.querySelector("header")!;
const labSection = byId("lab");
const blocks = Array.from(
  document.querySelectorAll<HTMLElement>("[data-main],.step"),
);
const links = Array.from(nav.querySelectorAll("a"));
const menuSections = new Set(links.map((link) => link.hash.slice(1)));
const guides = Array.from(document.querySelectorAll<HTMLElement>(".guide"));
const mobile = matchMedia("(max-width: 800px)");
// A fragment link should leave keyboard focus on its destination when
// the mobile menu disappears, without adding sections to the tab order.
for (const id of menuSections) byId(id).tabIndex = -1;
root.classList.add("enhanced");
function menu(open: boolean) {
  toggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
toggle.onclick = () => {
  const open = !nav.classList.contains("open");
  menu(open);
  (open ? links[0] : toggle).focus({ preventScroll: true });
};
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target as Node)) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    menu(false);
    toggle.focus({ preventScroll: true });
  }
});
document.addEventListener("focusin", (e) => {
  if (!nav.contains(e.target as Node) && !toggle.contains(e.target as Node))
    menu(false);
});
function mark(list: HTMLAnchorElement[], id: string) {
  for (const a of list) {
    if (a.hash === "#" + id) {
      if (!a.hasAttribute("aria-current"))
        a.setAttribute("aria-current", "location");
    } else a.removeAttribute("aria-current");
  }
}
const journeys = guides.map((el) => ({
  el,
  links: Array.from(el.querySelectorAll("a")),
  steps: Array.from(el.parentElement!.querySelectorAll<HTMLElement>(".step")),
}));
let active = "inicio",
  pending = false;
function readingLine(top: number, block?: HTMLElement) {
  // A short, one-line project heading can sit above the first case. Keep
  // its own link active until the case approaches the sticky header.
  if (block?.classList.contains("brief")) return top + 48;
  return (
    top +
    Math.max(
      mobile.matches ? 126 : 55,
      Math.min(185, (innerHeight - top) * 0.24),
    )
  );
}
function update() {
  pending = false;
  const top = header.offsetHeight;
  const line = readingLine(top);
  const bottom = scrollY + innerHeight >= root.scrollHeight - 2;
  let section = "inicio";
  active = "inicio";
  for (const block of blocks) {
    if (block.getBoundingClientRect().top > readingLine(top, block)) break;
    active = block.id;
    // Keep the parent menu entry active for its cases and deep links.
    if (menuSections.has(active)) section = active;
  }
  const lab = labSection.getBoundingClientRect();
  if (lab.top <= top + 12 && lab.bottom > top + 24) section = active = "lab";
  if (bottom) section = active = "contacto";
  mark(links, section);
  const selected = links.find((a) => a.hasAttribute("aria-current"));
  if (!mobile.matches) {
    navLine.style.transform = selected?.offsetWidth
      ? `translateX(${selected.offsetLeft}px) scaleX(${selected.offsetWidth})`
      : "scaleX(0)";
    navLine.style.opacity = selected?.offsetWidth ? "1" : "0";
  }
  for (const track of journeys) {
    const tops = track.steps.map((s) => s.getBoundingClientRect().top);
    const index = Math.max(0, tops.filter((y) => y <= line).length - 1);
    mark(track.links, track.steps[index].id);
    if (!mobile.matches) {
      const last = tops.length - 1;
      const fraction =
        index === last
          ? 0
          : Math.max(0, (line - tops[index]) / (tops[index + 1] - tops[index]));
      track.el.style.setProperty(
        "--progress",
        String((index + fraction) / last),
      );
    }
  }
  const fragment = location.hash.slice(1);
  const alias = byId(fragment);
  const target =
    alias?.classList.contains("alias") && alias.parentElement?.id === active
      ? fragment
      : active;
  const languageHash =
    active === "lab" && labSection.dataset.demo
      ? labSection.dataset.demo
      : "#" + target;
  if (locale.hash !== languageHash) locale.hash = languageHash;
  progress.style.transform =
    "scaleX(" + scrollY / Math.max(1, root.scrollHeight - innerHeight) + ")";
}
function queue() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(update);
  }
}
window.addEventListener("scroll", queue, { passive: true });
window.addEventListener("resize", queue);
window.addEventListener("pageshow", queue);
window.addEventListener("hashchange", queue);
labSection.addEventListener("labchange", update);
observeMotion();
document.fonts.ready.then(queue);
// Restore by section (or pricing phase), not by a page-wide paragraph index.
// The next block can be a nested phase or article, so use its activation
// point rather than the full height of the current section.
function readingRange(block: HTMLElement) {
  const next = blocks[blocks.indexOf(block) + 1];
  const start =
    block.getBoundingClientRect().top +
    scrollY -
    parseFloat(getComputedStyle(block).scrollMarginTop);
  const end = next
    ? next.getBoundingClientRect().top +
      scrollY -
      readingLine(header.offsetHeight, next) -
      2
    : root.scrollHeight - innerHeight;
  return { start, distance: Math.max(0, end - start) };
}
const key = "reading-point";
locale.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  update();
  try {
    sessionStorage.removeItem(key);
    // The Lab handles its own demo, disclosure state and editable inquiry.
    if (active === "lab") return;
    const { start, distance } = readingRange(byId(active));
    const offset = distance
      ? Math.min(1, Math.max(0, (scrollY - start) / distance))
      : 0;
    sessionStorage.setItem(
      key,
      JSON.stringify({
        url: locale.href,
        id: active,
        offset,
        time: Date.now(),
      }),
    );
  } catch {
    // Native fragment navigation still works without session storage.
  }
});

function restore() {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return;
    sessionStorage.removeItem(key);
    const state = JSON.parse(raw);
    const target = byId(location.hash.slice(1));
    const block = target?.closest<HTMLElement>("[data-main], .step");
    if (
      !block ||
      block === labSection ||
      state?.id !== block.id ||
      state.url !== location.href ||
      !Number.isFinite(state.time) ||
      state.time > Date.now() ||
      Date.now() - state.time > 15000 ||
      !Number.isFinite(state.offset) ||
      state.offset < 0 ||
      state.offset > 1
    )
      return;
    const { start, distance } = readingRange(block);
    window.scrollTo({
      top: start + state.offset * distance,
      behavior: "instant",
    });
  } catch {
    // A missing or stale checkpoint must never override the URL fragment.
  }
}
window.addEventListener("load", async () => {
  await document.fonts.ready;
  // WebKit can finish native fragment positioning on the first paint.
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  restore();
  update();
});
function enableScrolling() {
  root.classList.add("ready");
}
window.addEventListener("pointerdown", enableScrolling, { once: true });
window.addEventListener("keydown", enableScrolling, { once: true });
update();
