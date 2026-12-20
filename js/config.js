/* ==========================================================
   Khabzo General Services - config.js

   Settings you may need to change when you deploy the site.
   ========================================================== */
window.KGS_CONFIG = {
  /* Address of the API (the server that saves enquiries).
     - Leave it empty when the website and API run together (npm start).
     - When the website is on GitHub Pages and the API is hosted
       elsewhere, enter the API address with no slash at the end, e.g.
       "https://khabzo-api.onrender.com"
       Then add the same address to connect-src in the Content-Security-Policy
       line of every HTML page. */
  apiBase: ""
};
