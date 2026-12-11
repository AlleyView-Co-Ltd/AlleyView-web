// Scroll arrival. Below-the-fold blocks fade in like ink settling on paper.
// Headings and the vertical labels use the same downward write as the hero strips.
// Each photograph uncovers on its own, so a picture is not just cargo inside a fading block.
// Already-visible content is left alone, and nothing is hidden if this script does not run.
(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches || !("IntersectionObserver" in window)) return;

  const blockSelector = [
    ".notice",
    ".intro-text",
    ".service-text",
    ".section-head",
    ".slip",
    ".work",
    ".wall > h3",
    ".voices .wrap",
    ".articles li",
    ".site-footer .wrap",
    ".article-body h2",
    ".article-body .callout"
  ].join(", ");
  const pieceSelector = "figure.pic, figure.shot-item";

  const blocks = Array.from(document.querySelectorAll(blockSelector))
    .filter((node, _, all) => !all.some((other) => other !== node && other.contains(node)));
  const pieces = Array.from(document.querySelectorAll(pieceSelector));
  const nodes = blocks.concat(pieces);
  const pending = nodes.filter((node) => node.getBoundingClientRect().top >= innerHeight);
  if (!pending.length) return;

  document.documentElement.classList.add("motion");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });

  pending.forEach((node) => {
    node.classList.add("reveal");
    observer.observe(node);
  });

  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    document.documentElement.classList.remove("motion");
    pending.forEach((node) => node.classList.add("is-in"));
    observer.disconnect();
  });
})();
