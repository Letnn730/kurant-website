/* Advertising cookies (Quebec Law 25): nothing that tracks is loaded until the visitor says yes.

   Off until META_PIXEL_ID is set. With no ID, this file does nothing: no banner, no link, no request.
   With an ID:
   - first visit: a banner asks, with "Refuse" and "Accept" side by side and the same weight;
   - the answer is kept on this device (localStorage key `kurant-consent`), never sent to our servers;
   - "Accept" loads Meta's pixel (connect.facebook.net) and counts a PageView; "Refuse" loads nothing;
   - a "Cookies" link in the footer of every page with this script reopens the banner. Withdrawing
     consent deletes Meta's first-party cookies (_fbp, _fbc) and reloads the page so the pixel is gone.
   Events: window.KurantAds.lead() after a sign-up is sent (site.js), and the thank-you pages count a
   CompleteRegistration once the email is confirmed (thanks.js calls window.KurantAds.registered()).

   To preview the banner on a non-production URL before an ID exists: add ?cookies=preview. Nothing is
   loaded in preview, whatever the answer. */
(function () {
  "use strict";

  // Meta Events Manager → Data sources → your pixel → "Pixel ID" (digits only). Empty = all of this is off.
  var META_PIXEL_ID = "";

  var KEY = "kurant-consent";
  var VERSION = 1;   // bump when the banner's text or the list of tools changes: everyone is asked again
  var host = location.hostname;
  var preview = /[?&]cookies=preview\b/.test(location.search) && host !== "kurant.ca" && host !== "www.kurant.ca";
  var on = /^\d{6,20}$/.test(META_PIXEL_ID);
  var en = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;

  var T = en ? {
    title: "Advertising cookies",
    body: "With your consent, this site uses Meta's pixel (Facebook, Instagram) to measure the sign-ups that come from our ads and to show our ads to people likely to be interested. Without it, nothing is loaded.",
    refuse: "Refuse",
    accept: "Accept",
    more: "Privacy policy",
    moreHref: "/en/privacy/#cookies",
    link: "Cookies",
    region: "Cookie consent"
  } : {
    title: "Témoins publicitaires",
    body: "Avec votre accord, le site utilise le pixel de Meta (Facebook, Instagram) pour mesurer les inscriptions venues de nos publicités et montrer nos annonces aux personnes susceptibles d'être intéressées. Sans votre accord, rien n'est chargé.",
    refuse: "Refuser",
    accept: "Accepter",
    more: "Politique de confidentialité",
    moreHref: "/confidentialite/#temoins",
    link: "Témoins",
    region: "Consentement aux témoins"
  };

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      return v && v.v === VERSION && (v.choice === "granted" || v.choice === "denied") ? v.choice : "";
    } catch (e) { return ""; }
  }
  function write(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, choice: choice, at: new Date().toISOString().slice(0, 10) })); } catch (e) {}
  }

  var loaded = false;
  function loadPixel() {
    if (loaded || !on || preview) return;
    loaded = true;
    /* Meta's standard loader, written out so it can live in this file (the CSP allows no inline script). */
    var f = window;
    if (f.fbq) return;
    var n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    f.fbq("init", META_PIXEL_ID);
    f.fbq("track", "PageView");
  }
  function event(name) {
    if (!loaded && on && !preview && read() === "granted") loadPixel();
    if (loaded && window.fbq) window.fbq("track", name);
  }

  function clearMetaCookies() {
    var parts = host.split(".");
    var domains = ["", host];
    if (parts.length > 1) domains.push("." + parts.slice(-2).join("."));
    ["_fbp", "_fbc"].forEach(function (c) {
      domains.forEach(function (d) {
        document.cookie = c + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  var bar = null;
  function closeBar() { if (bar) { bar.remove(); bar = null; } }
  function choose(choice) {
    var before = read();
    write(choice);
    closeBar();
    if (choice === "granted") loadPixel();
    else if (before === "granted") { clearMetaCookies(); location.reload(); }
  }
  function openBar() {
    if (bar) return;
    bar = document.createElement("section");
    bar.className = "cookiebar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", T.region);
    bar.innerHTML =
      '<div class="cookiebar-text"><p class="cookiebar-title"></p><p class="cookiebar-body"></p>' +
      '<a class="cookiebar-more"></a></div>' +
      '<div class="cookiebar-actions"><button type="button" class="btn btn-ghost btn-sm" data-c="denied"></button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-c="granted"></button></div>';
    bar.querySelector(".cookiebar-title").textContent = T.title;
    bar.querySelector(".cookiebar-body").textContent = T.body;
    var more = bar.querySelector(".cookiebar-more");
    more.textContent = T.more;
    more.href = T.moreHref;
    bar.querySelector('[data-c="denied"]').textContent = T.refuse;
    bar.querySelector('[data-c="granted"]').textContent = T.accept;
    bar.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-c]") : null;
      if (b) choose(b.getAttribute("data-c"));
    });
    document.body.appendChild(bar);
  }
  function addFooterLink() {
    var foot = document.querySelector(".foot-links") || document.querySelector(".foot .wrap");
    if (!foot || foot.querySelector("[data-consent-link]")) return;
    var a = document.createElement("a");
    a.href = "#";
    a.setAttribute("data-consent-link", "");
    a.textContent = T.link;
    a.addEventListener("click", function (e) { e.preventDefault(); openBar(); });
    foot.appendChild(a);
  }

  window.KurantAds = {
    lead: function () { event("Lead"); },
    registered: function () { event("CompleteRegistration"); }
  };

  if (!on && !preview) return;
  function start() {
    addFooterLink();
    var choice = preview ? "" : read();
    if (choice === "granted") loadPixel();
    else if (!choice) openBar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
