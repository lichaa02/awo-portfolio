const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function countMetric(metric: HTMLElement) {
  const layer = metric.querySelector<HTMLElement>(".count")!;
  const final = layer.previousElementSibling!.textContent!;
  const amount = Number(final.replace(/\D/g, ""));
  const separator = final.match(/[.,]/)?.[0] ?? ",";
  const start = performance.now();
  function frame(now: number) {
    const t = Math.max(0, (now - start) / 770);
    if (reduced.matches || t >= 1) {
      layer.textContent = "";
      return;
    }
    const value = Math.floor(amount * (1 - (1 - t) ** 3));
    layer.textContent =
      String(value).replace(/(\d)(?=\d{3}$)/, "$1" + separator) + "+";
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}

export function observeMotion() {
  // Derive the groups from the natural line breaks, including the emphasized lines.
  if (document.documentElement.classList.contains("opening")) {
    const words = [...document.querySelectorAll<HTMLElement>("h1 .word")];
    function measure() {
      const lines = words.map((el) => el.offsetTop);
      const rows = [...new Set(lines)];
      words.forEach((el, i) =>
        el.style.setProperty("--row", String(rows.indexOf(lines[i]))),
      );
    }
    measure();
    document.fonts.ready.then(measure);
  }
  if (reduced.matches || !("IntersectionObserver" in window)) return;
  const pending = new Map<HTMLElement, number>();
  function reveal(target: HTMLElement) {
    observer.unobserve(target);
    pending.delete(target);
    target.classList.remove("waiting");
    target.classList.add("seen");
  }
  const observer = new IntersectionObserver(
    (entries) => {
      let stagger = 0;
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!(target instanceof HTMLElement)) continue;
        const scene = target.hasAttribute("data-motion");
        const visible =
          isIntersecting &&
          (intersectionRatio >= (scene ? 0.45 : 0.12) ||
            target.clientHeight > innerHeight);
        if (!visible) {
          window.clearTimeout(pending.get(target));
          pending.delete(target);
          continue;
        }
        // A quick pass should not consume the scene's single playback.
        if (scene || target.matches(".pricing-art")) {
          if (!pending.has(target)) {
            const sceneDelay = target.closest("#facturas, #devoluciones")
              ? 200
              : 1200;
            pending.set(
              target,
              window.setTimeout(() => reveal(target), sceneDelay),
            );
          }
          continue;
        }
        if (target.matches(".capability"))
          target.style.setProperty("--delay", stagger++ * 60 + "ms");
        if (target.matches(".evidence a") && target.querySelector(".count"))
          countMetric(target);
        reveal(target);
      }
    },
    { threshold: [0.12, 0.45] },
  );
  document
    .querySelectorAll(
      "[data-graphic],[data-motion],.evidence a,.step h3,.capability,.about blockquote,#contacto h2,.brief,.service-row,.tags",
    )
    .forEach((el) => {
      observer.observe(el);
      if (el.matches(".tags"))
        el.querySelectorAll("li").forEach((tag, index) => {
          tag.style.setProperty("--pill-delay", index * 50 + "ms");
        });
      if (el.matches("[data-motion],.pricing-art,.tags,.capability,blockquote"))
        el.classList.add("waiting");
    });
  // Keep the change listener independent of the counter's per-frame media reads.
  matchMedia(reduced.media).addEventListener(
    "change",
    () => {
      observer.disconnect();
      for (const timer of pending.values()) window.clearTimeout(timer);
      pending.clear();
      document
        .querySelectorAll(".waiting")
        .forEach((el) => el.classList.remove("waiting"));
    },
    {
      once: true,
    },
  );
}
