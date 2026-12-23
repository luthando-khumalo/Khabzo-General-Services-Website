/* Contact page: work out which office is closest to the visitor. */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const { $, $$ } = window.KGS;
  const cards = $$(".contact-card[data-lat]");
  const button = $("#find-nearest");
  const output = $("#nearest-result");
  if (!cards.length || !button || !output) return;

  const toRad = (deg) => (deg * Math.PI) / 180;
  function distanceKm(lat1, lng1, lat2, lng2) { /* haversine formula */
    const a = Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lng2 - lng1) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  button.addEventListener("click", () => {
    if (!navigator.geolocation) { output.textContent = "Your browser does not support location services."; return; }
    output.textContent = "Finding your location…";
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const [nearest] = cards
        .map((card) => ({ card, km: distanceKm(latitude, longitude, Number(card.dataset.lat), Number(card.dataset.lng)) }))
        .sort((a, b) => a.km - b.km);
      cards.forEach((card) => card.classList.remove("is-nearest"));
      nearest.card.classList.add("is-nearest");
      output.textContent = `Your nearest office is ${nearest.card.dataset.name}, about ${Math.round(nearest.km)} km away.`;
      nearest.card.scrollIntoView({ block: "center" });
    }, () => {
      output.textContent = "We could not get your location. You can still look at both offices below.";
    }, { timeout: 8000 });
  });
});
