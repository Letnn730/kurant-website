/* Private launch calendar: marks each stage and task as done, now, late or upcoming from today's date
   (Montreal time), and fills the counters at the top. The dates live in index.html, not here. */
(function () {
  "use strict";

  function dayOf(iso) { var p = iso.split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5; }
  function todayMontreal() {
    var s = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    return s.slice(0, 10);
  }
  var todayIso = todayMontreal();
  var today = dayOf(todayIso);

  function status(el) {
    if (el.hasAttribute("data-done")) return "done";
    var from = el.getAttribute("data-from"), to = el.getAttribute("data-to");
    if (!from || !to) return "";
    if (today < dayOf(from)) return "next";
    if (today <= dayOf(to)) return "now";
    return "late";
  }
  var LABEL = { done: "Done", now: "Now", late: "Late", next: "Upcoming" };

  var doneCount = 0, total = 0;
  Array.prototype.forEach.call(document.querySelectorAll(".tasks li"), function (li) {
    var s = status(li);
    total++;
    if (s === "done") doneCount++;
    if (s) li.classList.add("is-" + s);
  });

  var current = "–";
  Array.prototype.forEach.call(document.querySelectorAll(".stage[data-from]"), function (st) {
    var s = status(st);
    var items = st.querySelectorAll(".tasks li");
    var allDone = items.length > 0 && Array.prototype.every.call(items, function (li) { return li.hasAttribute("data-done"); });
    if (allDone) s = "done";
    else if (s === "late") s = "late";
    if (s === "now" && current === "–") current = st.querySelector("h2").textContent.split("·")[0].trim();
    st.classList.add("is-" + s);
    var pill = st.querySelector(".pill-s");
    if (pill) pill.textContent = LABEL[s] || "";
  });

  var plan = document.querySelector(".plan");
  var launch = dayOf(plan.getAttribute("data-launch"));
  var start = dayOf(plan.getAttribute("data-start"));
  var end = dayOf(plan.getAttribute("data-end"));
  function set(k, v) { var el = document.querySelector('[data-k="' + k + '"]'); if (el) el.textContent = v; }

  var d = new Date(todayIso + "T12:00:00Z");
  set("today", d.toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" }));
  set("stage", current);
  var left = launch - today;
  set("launch", left > 0 ? String(left) : left === 0 ? "Today" : "Live");
  set("tasks", doneCount + " / " + total);
  var bar = document.querySelector('[data-k="bar"]');
  if (bar) bar.style.width = Math.max(0, Math.min(100, (today - start) / (end - start) * 100)).toFixed(1) + "%";
})();
