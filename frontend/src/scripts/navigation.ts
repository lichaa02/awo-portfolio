const byId = (id: string) => document.getElementById(id)!;
const toggle = byId("toggle");
const nav = byId("mainnav");
const locale = byId("locale") as HTMLAnchorElement;
const root = document.documentElement;
const progress = byId("reading");
const header = document.querySelector("header")!;
const labSection = byId("lab");
const readingElements = "p,h1,h2,h3,blockquote,figure,.closing,.actions";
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
    top + Math.max(mobile.matches ? 126 : 55, (innerHeight - top) * 0.24);
  const bottom = scrollY + innerHeight >= root.scrollHeight - 2;
  let section = "inicio";
  active = "inicio";
  for (const block of blocks) {
    if (block.getBoundingClientRect().top > line) break;
    active = block.id;
    if (block.hasAttribute("data-main")) section = active;
  }
  const lab = labSection.getBoundingClientRect();
  if (lab.top <= top + 12 && lab.bottom > top + 24) section = active = "lab";
  if (bottom) section = active = "contacto";
  mark(
    links,
    ["pricing", "facturas", "devoluciones"].includes(section)
      ? "proyectos"
      : section,
  );
  for (const track of journeys) {
    const current =
      track.steps.filter((s) => s.getBoundingClientRect().top <= line).pop() ??
      track.steps[0];
    mark(track.links, current.id);
  }
  if (locale.hash !== "#" + active) locale.hash = active;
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
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add("seen");
          observer.unobserve(e.target);
        }
    },
    { threshold: 0.12 },
  );
  document
    .querySelectorAll("[data-graphic]")
    .forEach((el) => observer.observe(el));
}
// Preserve the reading point within a paragraph as well as the phase anchor.
const key = "reading-point";
locale.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  update();
  const anchor = byId(active);
  const line = header.offsetHeight + (mobile.matches ? 108 : 30);
  const elements = [...anchor.querySelectorAll(readingElements)];
  let index = -1;
  elements.forEach((x, i) => {
    if (x.getBoundingClientRect().top <= line) index = i;
  });
  const r = elements[index]?.getBoundingClientRect();
  if (active === "contacto" || (r && line > r.bottom + 50)) index = -1;
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        url: locale.href,
        index,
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
    const el = byId(location.hash.slice(1))?.querySelectorAll(readingElements)[
      state.index
    ];
    if (!el) return;
    const r = el.getBoundingClientRect();
    window.scrollBy({
      top:
        r.top +
        state.offset * r.height -
        header.offsetHeight -
        (mobile.matches ? 108 : 30),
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
