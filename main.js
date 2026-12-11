// Fill these in when the team has real channels. Leave a value empty to keep the honest "not provided" state.
// line:  full URL, e.g. "https://line.me/R/ti/p/@yourid"
// ig:    full URL, e.g. "https://www.instagram.com/yourhandle/"
// email: address only, e.g. "hello@example.com"
const CONTACT = { line: "", ig: "", email: "" };

(function () {
  const hrefFor = (key, value) => (key === "email" ? "mailto:" + value : value);
  const labelFor = (key, value) =>
    key === "email" ? value : value.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  let primary = null;
  document.querySelectorAll("[data-contact]").forEach((el) => {
    const key = el.dataset.contact;
    const value = (CONTACT[key] || "").trim();
    if (!value) return;
    const a = document.createElement("a");
    a.href = hrefFor(key, value);
    a.textContent = labelFor(key, value);
    if (key !== "email") { a.target = "_blank"; a.rel = "noopener"; }
    el.textContent = "";
    el.removeAttribute("data-empty");
    el.appendChild(a);
    primary = primary || a.href;
  });

  // When a channel exists, the primary buttons open it and the footer note gives way to the footer button;
  // otherwise the buttons scroll to the contact block, where the note says channels are being set up.
  if (primary) {
    const cta = document.querySelector("[data-contact-cta]");
    const note = document.querySelector("[data-contact-note]");
    if (cta) cta.hidden = false;
    if (note) note.hidden = true;
    document.querySelectorAll('a.btn[href="#contact"]').forEach((b) => {
      b.href = primary;
      if (!primary.startsWith("mailto:")) { b.target = "_blank"; b.rel = "noopener"; }
    });
  }
})();
