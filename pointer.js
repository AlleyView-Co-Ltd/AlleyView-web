// Lamp and shadow, from the team's photography site (mori-photo):
// a warm amber light sits on the pointer. Display type, the vertical labels, and the
// slip figures cast a shadow away from it. Gallery photographs tilt and offer 放大;
// the page photographs tilt with their caption, without that tag. Buttons still lean.
// The system cursor stays, so text remains selectable. Fine pointers only, and not
// when motion is reduced.
(function () {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const enabled = () => fine.matches && !reduced.matches;
  if (!enabled()) return;

  const shotSelector = ".shot";
  const printSelector = ".pic";
  const magnetSelector = ".btn:not(.side-tab)";
  const litSelector = [
    ".wordmark",
    ".tate--hero",
    ".tate--note",
    ".tate--label",
    ".intro h2",
    ".section-head h2",
    ".service h3",
    ".slip-title",
    ".slip dd",
    ".work h3",
    ".wall > h3",
    ".shot-item figcaption",
    ".articles h3",
    ".site-footer h2",
    ".article-body h1",
    ".article-body h2"
  ].join(", ");

  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const lightRadius = 380;
  const activeVars = ["--tilt-x", "--tilt-y", "--magnet-x", "--magnet-y"];
  const litVars = ["--shade-x", "--shade-y", "--glow-x", "--glow-y", "--lit"];

  const lightEl = document.createElement("div");
  lightEl.className = "light-cursor";
  lightEl.setAttribute("aria-hidden", "true");
  lightEl.innerHTML = "<i></i><b></b>";
  document.body.append(lightEl);

  const tag = document.createElement("div");
  tag.className = "photo-cursor";
  tag.setAttribute("aria-hidden", "true");
  tag.innerHTML = "<span>放大</span>";
  document.body.append(tag);

  const litNodes = Array.from(document.querySelectorAll(litSelector));
  litNodes.forEach((node) => node.classList.add("lit-type"));

  let pointer = null;
  let active = null;
  let kind = "";
  let bounds = null;
  let frame = null;

  const modalOpen = () => document.querySelector("dialog[open]") !== null;

  function clearLit() {
    litNodes.forEach((node) => {
      litVars.forEach((property) => node.style.removeProperty(property));
    });
  }

  function clearActive() {
    if (active) {
      active.classList.remove("is-pointer-active");
      activeVars.forEach((property) => active.style.removeProperty(property));
    }
    active = bounds = null;
    kind = "";
    tag.classList.remove("is-visible");
  }

  function hideLight() {
    lightEl.classList.remove("is-visible");
    clearLit();
  }

  function reset() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    pointer = null;
    clearActive();
    hideLight();
  }

  function paintLit() {
    const radiusSq = lightRadius * lightRadius;
    for (const node of litNodes) {
      if (!node.isConnected) continue;
      const rect = node.getBoundingClientRect();
      if (rect.bottom < -40 || rect.top > innerHeight + 40 || rect.right < -40 || rect.left > innerWidth + 40) {
        litVars.forEach((property) => node.style.removeProperty(property));
        continue;
      }
      const dx = pointer.x - (rect.left + rect.width * 0.5);
      const dy = pointer.y - (rect.top + rect.height * 0.5);
      const distSq = dx * dx + dy * dy;
      const intensity = clamp(radiusSq / (radiusSq + distSq), 0, 1);
      if (intensity < 0.02) {
        litVars.forEach((property) => node.style.removeProperty(property));
        continue;
      }
      const dist = Math.sqrt(distSq) || 1;
      const nx = dx / dist;
      const ny = dy / dist;
      const shadeReach = 6 + intensity * 14;
      const glowReach = 3 + intensity * 8;
      node.style.setProperty("--shade-x", (-nx * shadeReach).toFixed(2));
      node.style.setProperty("--shade-y", (-ny * shadeReach).toFixed(2));
      node.style.setProperty("--glow-x", (nx * glowReach).toFixed(2));
      node.style.setProperty("--glow-y", (ny * glowReach).toFixed(2));
      node.style.setProperty("--lit", intensity.toFixed(3));
    }
  }

  function paintActive() {
    if (!active || !active.isConnected || !bounds) return;
    const x = clamp((pointer.x - bounds.left) / bounds.width, 0, 1);
    const y = clamp((pointer.y - bounds.top) / bounds.height, 0, 1);
    active.classList.add("is-pointer-active");
    if (kind === "photo" || kind === "print") {
      active.style.setProperty("--tilt-x", ((0.5 - y) * 5).toFixed(2) + "deg");
      active.style.setProperty("--tilt-y", ((x - 0.5) * 5).toFixed(2) + "deg");
      if (kind === "photo") {
        const cx = clamp(pointer.x + 20, 8, Math.max(8, innerWidth - 88));
        const cy = clamp(pointer.y + 20, 8, Math.max(8, innerHeight - 88));
        tag.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
        tag.classList.add("is-visible");
      }
    } else {
      active.style.setProperty("--magnet-x", ((x - 0.5) * 8).toFixed(2) + "px");
      active.style.setProperty("--magnet-y", ((y - 0.5) * 6).toFixed(2) + "px");
    }
  }

  function paint() {
    frame = null;
    if (!enabled() || modalOpen() || !pointer) { reset(); return; }
    lightEl.style.transform = "translate3d(" + pointer.x + "px," + pointer.y + "px,0)";
    lightEl.classList.add("is-visible");
    paintLit();
    paintActive();
  }

  const schedule = () => { if (frame === null) frame = requestAnimationFrame(paint); };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !enabled() || modalOpen()) { reset(); return; }
    pointer = { x: event.clientX, y: event.clientY };
    const el = event.target instanceof Element ? event.target : null;
    const shot = el && el.closest(shotSelector);
    const print = !shot && el && el.closest(printSelector);
    const magnet = el && el.closest(magnetSelector);
    const target = shot || print || magnet;
    if (!target || target.disabled) {
      clearActive();
    } else if (target !== active) {
      clearActive();
      const rect = target.getBoundingClientRect();
      if (rect.width && rect.height) {
        active = target;
        bounds = rect;
        kind = shot ? "photo" : print ? "print" : "magnet";
      }
    }
    schedule();
  }, { passive: true });

  document.addEventListener("pointerout", (event) => { if (!event.relatedTarget) reset(); }, { passive: true });
  document.addEventListener("pointerdown", clearActive, { passive: true });
  document.addEventListener("keydown", reset);
  document.addEventListener("visibilitychange", reset);
  window.addEventListener("blur", reset);
  window.addEventListener("resize", () => { clearActive(); schedule(); }, { passive: true });
  window.addEventListener("scroll", () => { clearActive(); if (pointer) schedule(); }, { passive: true, capture: true });
  fine.addEventListener("change", reset);
  reduced.addEventListener("change", reset);
})();
