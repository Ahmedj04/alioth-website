(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hero = document.querySelector(".home-hero");
  if (hero) {
    let glowFrame;
    let pointerX;
    let pointerY;

    function moveGlow() {
      glowFrame = undefined;
      const { left, top, width, height } = hero.getBoundingClientRect();
      hero.style.setProperty("--hero-glow-x", `${pointerX - left - width / 2}px`);
      hero.style.setProperty("--hero-glow-y", `${pointerY - top - height / 2}px`);
      hero.toggleAttribute("data-pointer-glow", true);
    }

    function hideGlow() {
      if (glowFrame !== undefined) cancelAnimationFrame(glowFrame);
      glowFrame = undefined;
      hero.removeAttribute("data-pointer-glow");
    }

    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (glowFrame === undefined) glowFrame = requestAnimationFrame(moveGlow);
    }, { passive: true });
    hero.addEventListener("pointerleave", hideGlow);
    hero.addEventListener("pointercancel", hideGlow);
    reducedMotion.addEventListener("change", hideGlow);
  }

  const stack = document.querySelector(".capability-stack");
  if (!stack) return;

  const cards = Array.from(stack.children);
  const earlierCards = cards.slice(0, -1);
  let frame;

  function scrollProgress(value) {
    return Math.min(1, Math.max(0, value));
  }

  function updateMotion() {
    frame = undefined;
    const viewportHeight = window.innerHeight;
    const motionAllowed = !reducedMotion.matches;
    const stackBounds = stack.getBoundingClientRect();
    const inView = motionAllowed && stackBounds.bottom > 0 && stackBounds.top < viewportHeight;
    const bounds = inView ? cards.map((card) => card.getBoundingClientRect()) : [];
    const artworkRestLine = viewportHeight * .25;
    let totalProgress = 0;

    cards.forEach((card, index) => {
      const box = bounds[index];
      const approach = box && box.bottom > 0 && box.top < viewportHeight
        ? scrollProgress((box.top - artworkRestLine) / (viewportHeight - artworkRestLine))
        : 0;
      card.style.setProperty("--art-approach", approach.toFixed(3));
    });

    const incomingProgress = bounds.slice(1).map((next) => (
      next && next.bottom > 0
        ? scrollProgress((viewportHeight - next.top) / (viewportHeight * .72))
        : 0
    ));

    earlierCards.forEach((card, index) => {
      const progress = incomingProgress[index] || 0;
      let depth = 0;
      for (let i = index; i < incomingProgress.length; i++) depth += incomingProgress[i];

      if (progress > 0) card.style.setProperty("--card-recede", progress.toFixed(3));
      else card.style.removeProperty("--card-recede");
      if (depth > 0) card.style.setProperty("--card-depth", depth.toFixed(3));
      else card.style.removeProperty("--card-depth");
      card.toggleAttribute("data-receding", depth > 0);
      totalProgress += progress;
    });
    stack.style.setProperty("--stack-settle", (totalProgress / (earlierCards.length || 1)).toFixed(3));
  }

  function scheduleUpdate() {
    if (frame === undefined) frame = requestAnimationFrame(updateMotion);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("pageshow", scheduleUpdate);
  reducedMotion.addEventListener("change", scheduleUpdate);
  scheduleUpdate();
})();

(() => {
  const grid = document.querySelector(".home-results dl");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!grid || motion.matches || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (motion.matches) return;
    const values = Array.from(grid.querySelectorAll("dd"), node => {
      const label = node.textContent;
      return { node, label, value: parseFloat(label), digits: label.includes(".") ? 1 : 0 };
    });
    const start = performance.now();
    function tick(now) {
      const progress = motion.matches ? 1 : Math.min(1, Math.max(0, now - start) / 950);
      const eased = 1 - (1 - progress) ** 3;
      for (const { node, label, value, digits } of values) {
        node.textContent = progress === 1 ? label :
          (label.startsWith("+") ? "+" : "") + (value * eased).toFixed(digits) + "%";
      }
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, { threshold: 0.15 });
  observer.observe(grid);
})();
