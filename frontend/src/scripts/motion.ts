const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function countListings(metric: HTMLElement) {
  const layer = metric.querySelector<HTMLElement>(".count")!;
  const final = layer.previousElementSibling!.textContent!;
  const amount = Number(final.replace(/\D/g, ""));
  const separator = final.match(/[.,]/)?.[0] ?? ",";
  const start = document.documentElement.classList.contains("opening")
    ? Math.max(performance.now(), 450)
    : performance.now();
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
  const observer = new IntersectionObserver(
    (entries) => {
      let stagger = 0;
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (
          !isIntersecting ||
          (intersectionRatio <
            (target.hasAttribute("data-motion") ? 0.45 : 0.12) &&
            target.clientHeight <= innerHeight) ||
          !(target instanceof HTMLElement)
        )
          continue;
        observer.unobserve(target);
        target.classList.remove("waiting");
        if (target.matches(".capability"))
          target.style.setProperty("--delay", stagger++ * 60 + "ms");
        if (target.matches(".evidence a:first-child")) countListings(target);
        target.classList.add("seen");
      }
    },
    { threshold: [0.12, 0.45] },
  );
  document
    .querySelectorAll(
      "[data-graphic],[data-motion],.evidence a,.step h3,.capability,.about blockquote,#contacto h2,.brief",
    )
    .forEach((el) => {
      observer.observe(el);
      if (el.matches("[data-motion],.capability,blockquote"))
        el.classList.add("waiting");
    });
  reduced.addEventListener(
    "change",
    () => {
      observer.disconnect();
      document
        .querySelectorAll(".waiting")
        .forEach((el) => el.classList.remove("waiting"));
    },
    {
      once: true,
    },
  );
}
