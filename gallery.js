// Photo wall: category filter + lightbox. Plain script (works from file://, no build step).
(function () {
  const wall = document.querySelector(".wall");
  const dialog = document.getElementById("lightbox");
  if (!wall || !dialog || typeof dialog.showModal !== "function") return;

  const items = Array.from(wall.querySelectorAll(".shot-item"));
  const filters = Array.from(wall.querySelectorAll("[data-filter]"));
  const img = dialog.querySelector("img");
  const caption = dialog.querySelector("figcaption");
  let current = -1;
  caption.setAttribute("aria-live", "polite");

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.filter;
      filters.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      items.forEach((item) => { item.hidden = key !== "all" && item.dataset.group !== key; });
    });
  });

  const visible = () => items.filter((item) => !item.hidden);

  function show(item) {
    const shot = item.querySelector(".shot");
    const thumb = shot.querySelector("img");
    img.src = shot.dataset.full;
    img.alt = thumb.alt;
    const list = visible();
    caption.textContent = shot.dataset.title + "｜" + shot.dataset.tag + "（" + (list.indexOf(item) + 1) + " / " + list.length + "）";
    current = item;
  }

  function step(delta) {
    const list = visible();
    const i = list.indexOf(current);
    if (i < 0) return;
    show(list[(i + delta + list.length) % list.length]);
  }

  wall.addEventListener("click", (event) => {
    const shot = event.target.closest(".shot");
    if (!shot) return;
    show(shot.closest(".shot-item"));
    dialog.showModal();
  });

  dialog.querySelector(".lb-prev").addEventListener("click", () => step(-1));
  dialog.querySelector(".lb-next").addEventListener("click", () => step(1));

  // Click on the dark backdrop closes.
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
  });

  // Touch swipe between photos.
  let startX = null;
  dialog.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  dialog.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
