/* ==========================================================
   Service figures, service cards (search / filter / sort) and
   the gallery lightbox. Data comes from services-data.js.
   ========================================================== */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const { $, $$, el, openModal } = window.KGS;
  const data = window.KGS_SERVICES || [];

  /* Keep the headline figures in step with the service list */
  if (data.length) {
    const figures = {
      services: data.length,
      categories: new Set(data.map((s) => s.category)).size,
      fastest: Math.min(...data.map((s) => s.leadDays))
    };
    $$("[data-figure]").forEach((node) => { node.textContent = figures[node.dataset.figure]; });
  }

  /* Photos that genuinely show a service. Others stay text-only. */
  const PHOTOS = {
    "general-construction": ["concrete-slab-pour-workers", "Workers pouring a concrete slab", "Concrete slab pour", 1200, 554],
    "civil-construction": ["gabion-retaining-wall-slope", "Gabion stone baskets forming a retaining wall", "Gabion retaining structure", 1200, 900],
    "material-haulage": ["road-asphalt-surfacing-tipper", "Tipper truck delivering asphalt to a road", "Asphalt delivery by tipper", 900, 1200]
  };

  function buildCard(service) {
    const photo = PHOTOS[service.id];
    let figure = null;
    if (photo) {
      const [name, alt, caption, width, height] = photo;
      const base = `images/photos/${name}`;
      figure = el("figure", {},
        el("img", {
          src: `${base}-800.jpg`,
          srcset: `${base}-480.jpg 480w, ${base}-800.jpg 800w, ${base}.jpg ${width}w`,
          sizes: "(max-width: 48rem) 100vw, 380px",
          width, height, alt, loading: "lazy"
        }),
        el("figcaption", { text: caption }));
    }
    const days = service.leadDays === 1 ? "1 working day" : `${service.leadDays} working days`;
    return el("article", { class: photo ? "card" : "card card-plain", id: service.id },
      figure,
      el("div", { class: "card-body" },
        el("h3", { text: service.title }),
        el("p", { text: service.summary }),
        el("p", { class: "card-meta", text: `${service.category}. Indicative lead time ${days}.` }),
        el("a", { href: `enquiry.html?service=${encodeURIComponent(service.id)}#enquiry-form`, text: `Enquire about ${service.title.toLowerCase()}` })));
  }

  const list = $("#service-list");
  const search = $("#service-search");
  if (list && search && data.length) {
    $("#service-toolbar").hidden = false;
    const category = $("#service-category");
    const sort = $("#service-sort");
    const services = data.map((service, order) => ({ ...service, order }));
    [...new Set(services.map((s) => s.category))].sort()
      .forEach((name) => category.append(el("option", { value: name, text: name })));

    const sorters = {
      featured: (a, b) => a.order - b.order,
      "name-asc": (a, b) => a.title.localeCompare(b.title),
      "name-desc": (a, b) => b.title.localeCompare(a.title),
      fastest: (a, b) => a.leadDays - b.leadDays || a.order - b.order
    };

    const render = () => {
      const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const results = services
        .filter((s) => category.value === "all" || s.category === category.value)
        .filter((s) => {
          const text = [s.title, s.summary, s.category, ...s.tags].join(" ").toLowerCase();
          return words.every((word) => text.includes(word));
        })
        .sort(sorters[sort.value]);
      list.replaceChildren(...results.map(buildCard));
      $("#service-count").textContent = results.length === services.length
        ? `Showing all ${results.length} services`
        : `Showing ${results.length} of ${services.length} services`;
      $("#service-empty").hidden = results.length > 0;
    };

    let timer;
    search.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(render, 150); });
    category.addEventListener("change", render);
    sort.addEventListener("change", render);
    $("#service-reset").addEventListener("click", () => {
      search.value = ""; category.value = "all"; sort.value = "featured"; render(); search.focus();
    });
    render();

    /* Cards are built after load, so honour links such as services.html#plumbing-services */
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }

  const items = $$(".gallery-item");
  const dialog = $("#lightbox");
  if (!items.length || !dialog) return;
  const image = $("img", dialog);
  const caption = $("figcaption", dialog);
  let index = 0;
  const show = (next) => {
    index = (next + items.length) % items.length;
    const item = items[index];
    image.src = item.dataset.full;
    image.alt = $("img", item).alt;
    caption.textContent = `${$("span", item).textContent} (${index + 1} of ${items.length})`;
  };
  items.forEach((item, i) => item.addEventListener("click", () => { show(i); openModal(dialog); }));
  $("[data-prev]", dialog).addEventListener("click", () => show(index - 1));
  $("[data-next]", dialog).addEventListener("click", () => show(index + 1));
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
});
