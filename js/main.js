/* ==========================================================
   Shared behaviour for every page, including privacy.html.
   Page features live in services.js, forms.js and contact.js,
   which load after this file and use window.KGS.
   ========================================================== */
"use strict";

window.KGS = (() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* Build a DOM element safely: text only ever goes in as text. */
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (value === false || value === null || value === undefined) return;
      if (key === "text") node.textContent = value;
      else node.setAttribute(key, value === true ? "" : value);
    });
    children.flat().forEach((child) => {
      if (child !== null && child !== undefined) node.append(child);
    });
    return node;
  }

  function openModal(dialog) {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  return { $, $$, el, openModal };
})();

document.addEventListener("DOMContentLoaded", () => {
  const { $$, el } = window.KGS;

  $$("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });

  $$("dialog").forEach((dialog) => {
    $$("[data-close]", dialog).forEach((btn) => btn.addEventListener("click", () => dialog.close()));
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  });

  const top = el("button", { type: "button", class: "back-to-top", "aria-label": "Back to top", hidden: true, text: "↑" });
  document.body.append(top);
  top.addEventListener("click", () => window.scrollTo({ top: 0 }));
  window.addEventListener("scroll", () => { top.hidden = window.scrollY < 600; }, { passive: true });
});
