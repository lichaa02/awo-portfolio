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
// Both languages render the same blocks in the same order. The visible
// paragraph can belong to a different section than the highlighted anchor.
const readingElements = document.querySelectorAll<HTMLElement>(
  "main :is(p,h1,h2,h3,blockquote,figure,.actions,.evidence a,.insight,.tags,.eyebrow,.tools,.capability a)",
);
const blocks = Array.from(
  document.querySelectorAll<HTMLElement>("[data-main],.step"),
);
const links = Array.from(nav.querySelectorAll("a"));
const guides = Array.from(document.querySelectorAll<HTMLElement>(".guide"));
const mobile = matchMedia("(max-width: 800px)");
root.classList.add("enhanced");
function menu(open: boolean) {
  toggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
toggle.onclick = () => {
  const open = !nav.classList.contains("open");
  menu(open);
  if (open) links[0].focus({ preventScroll: true });
};
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target as Node)) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    menu(false);
    toggle.focus();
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
function update() {
  pending = false;
  const top = header.offsetHeight;
  const line =
    top +
    Math.max(
      mobile.matches ? 126 : 55,
      Math.min(185, (innerHeight - top) * 0.24),
    );
  const bottom = scrollY + innerHeight >= root.scrollHeight - 2;
  let section = "inicio";
  active = "inicio";
  for (const block of blocks) {
    if (block.getBoundingClientRect().top > line) break;
    active = block.id;
    if (block.hasAttribute("data-main"))
      section = active === "servicios" ? "inicio" : active;
  }
  const lab = labSection.getBoundingClientRect();
  if (lab.top <= top + 12 && lab.bottom > top + 24) section = active = "lab";
  if (bottom) section = active = "contacto";
  mark(
    links,
    ["facturas", "devoluciones"].includes(section)
      ? "proyectos"
      : section === "tecnologia"
        ? "sobre-mi"
        : section,
  );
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
  if (locale.hash !== "#" + target) locale.hash = target;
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
observeMotion();
document.fonts.ready.then(queue);
// Preserve the reading point within a paragraph as well as the phase anchor.
const key = "reading-point";
locale.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  update();
  const anchor = byId(active);
  const atStart =
    Math.abs(
      anchor.getBoundingClientRect().top -
        parseFloat(getComputedStyle(anchor).scrollMarginTop),
    ) <= 2;
  const guide = guides[0].getBoundingClientRect();
  const line =
    (guide.top <= header.offsetHeight + 2 && mobile.matches
      ? Math.max(header.offsetHeight, guide.bottom)
      : header.offsetHeight) + 20;
  let index = -1,
    nearest = Infinity;
  // The Lab restores its selected example separately. Its static selector is hidden.
  const inExample =
    active === "lab" && labSection.querySelector(".lab-choices[hidden]");
  if (!atStart && !inExample && scrollY > 2 && active !== "contacto") {
    readingElements.forEach((el, i) => {
      // The sticky column stays in view while the reader moves down the text.
      if (!mobile.matches && el.closest(".about > div:first-child")) return;
      const r = el.getBoundingClientRect();
      const distance = Math.max(r.top - line, line - r.bottom, 0);
      if (r.height && distance < nearest) {
        index = i;
        nearest = distance;
      }
    });
  }
  const r = readingElements[index]?.getBoundingClientRect();
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        url: locale.href,
        index,
        line,
        offset: r ? (line - r.top) / r.height : 0,
        time: Date.now(),
      }),
    );
  } catch {}
});
async function restore() {
  try {
    const state = JSON.parse(sessionStorage.getItem(key) ?? "null");
    sessionStorage.removeItem(key);
    if (
      !state ||
      state.url !== location.href ||
      Date.now() - state.time > 15000 ||
      state.index < 0
    )
      return;
    await document.fonts.ready;
    const el = readingElements[state.index];
    if (!el || !Number.isFinite(state.line)) return;
    const r = el.getBoundingClientRect();
    window.scrollBy({
      top: r.top + state.offset * r.height - state.line,
      behavior: "instant",
    });
  } catch {}
}
// Deep links and history restoration must not animate through the entire article.
window.addEventListener("load", async () => {
  await document.fonts.ready;
  await new Promise(requestAnimationFrame);
  await restore();
  queue();
});
function enableScrolling() {
  root.classList.add("ready");
}
window.addEventListener("pointerdown", enableScrolling, { once: true });
window.addEventListener("keydown", enableScrolling, { once: true });
update();
