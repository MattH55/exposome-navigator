/* Exposome Navigator — shared page behaviour, modelled on Vaccine Data Navigator's shared-nav / site-chrome:
   dropdown menus, mobile drawer, site search, "On this page" outline, cite / share / high-contrast tools,
   back-to-top, inline glossary terms, and the analytics consent banner. Reader preferences and the consent
   choice are kept in localStorage. Google Tag Manager is loaded only after the visitor accepts. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---- high contrast (applied early) ---- */
  if (store("en-hc") === "1") document.documentElement.classList.add("vdn-hc");

  /* ---- analytics consent: nothing from Google Tag Manager loads until the visitor accepts ---- */
  var me = document.querySelector("script[data-gtm]"), GTM = me ? me.getAttribute("data-gtm") : "", gtmOn = false;
  function loadGtm() {
    if (gtmOn || !GTM) return; gtmOn = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var j = document.createElement("script"); j.async = true;
    j.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(GTM);
    document.head.appendChild(j);
  }
  function consentText(v) {
    return v === "yes" ? "You have accepted analytics on this browser." :
      v === "no" ? "You have declined analytics on this browser. If a tag was already running, it stops when you load the next page." :
      "You have not made a choice on this browser, so analytics is off.";
  }
  function showChoice(v) {
    $$(".choice button").forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-consent") === v ? "true" : "false"); });
    var st = $("#consent-state"); if (st) st.textContent = consentText(v);
  }
  function setConsent(v) {
    store("en-consent", v);
    var b = $(".consent"); if (b) b.hidden = true;
    if (v === "yes") loadGtm();
    showChoice(v);
  }
  var consent = store("en-consent");
  if (consent === "yes") loadGtm();
  else if (consent !== "no" && GTM && location.pathname.indexOf("/privacy/") !== 0) {
    var bar = document.createElement("div");
    bar.className = "consent"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Analytics consent");
    bar.innerHTML = '<div class="in"><p>May we count visits to this site with Google Tag Manager? Nothing is loaded from it unless you accept. <a href="/privacy.html">Privacy details</a></p>' +
      '<div class="btns"><button type="button" data-consent="no">Decline</button><button type="button" data-consent="yes">Accept</button></div></div>';
    document.body.appendChild(bar);
  }
  document.addEventListener("click", function (ev) {
    var v = ev.target.getAttribute && ev.target.getAttribute("data-consent");
    if (v) setConsent(v);
  });
  showChoice(consent);

  /* ---- corrections page: fill in the page the reader came from ---- */
  (function () {
    var box = $("#report-details"); if (!box) return;
    var from = new URLSearchParams(location.search).get("page") || "";
    if (!/^\/[A-Za-z0-9_\-\/.]*$/.test(from)) from = "";
    box.value = "Page: " + (from ? location.origin + from : "(paste the page address)") + "\nData release: " + (box.getAttribute("data-release") || "") +
      "\nWhat is wrong: \nWhat the source says (with a link if you can): ";
    var btn = $("#report-copy");
    if (btn) btn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(box.value).then(function () { btn.textContent = "Copied"; });
      else { box.select(); }
    });
  })();

  /* ---- dropdown menus ---- */
  $$(".nav-dropdown").forEach(function (dd) {
    var btn = $(".nav-dropdown-toggle", dd);
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var open = dd.classList.contains("open");
      $$(".nav-dropdown.open").forEach(function (o) { o.classList.remove("open"); $(".nav-dropdown-toggle", o).setAttribute("aria-expanded", "false"); });
      if (!open) { dd.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
    dd.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { dd.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); } });
  });
  document.addEventListener("click", function () { $$(".nav-dropdown.open").forEach(function (o) { o.classList.remove("open"); }); });

  /* ---- mobile drawer ---- */
  var burger = $(".nav-burger"), drawer = $(".mobile-nav-drawer"), backdrop = $(".mobile-nav-backdrop");
  function drawerSet(open) {
    if (!drawer) return;
    drawer.hidden = !open; backdrop.hidden = !open;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) { var f = $("a,button,input", drawer); if (f) f.focus(); } else burger.focus();
  }
  if (burger) {
    burger.addEventListener("click", function () { drawerSet(drawer.hidden); });
    backdrop.addEventListener("click", function () { drawerSet(false); });
    $(".drawer-close", drawer).addEventListener("click", function () { drawerSet(false); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !drawer.hidden) drawerSet(false); });
  }

  /* ---- site search (index loaded on first use) ---- */
  var INDEX = null, loading = null;
  function loadIndex() {
    if (INDEX) return Promise.resolve(INDEX);
    if (!loading) loading = fetch("/search-index.json").then(function (r) { return r.json(); }).then(function (d) { INDEX = d; return d; }).catch(function () { INDEX = []; return INDEX; });
    return loading;
  }
  function norm(s) { return String(s).toLowerCase().replace(/[\s\-]+/g, ""); }
  function find(q, max) {
    var n = norm(q), out = [];
    if (n.length < 2) return out;
    INDEX.forEach(function (it) {
      var t = norm(it.t), k = norm(it.k || "");
      var score = t === n ? 0 : t.indexOf(n) === 0 ? 1 : t.indexOf(n) > 0 ? 2 : k.indexOf(n) >= 0 ? 3 : -1;
      if (score >= 0) out.push([score, it]);
    });
    out.sort(function (a, b) { return a[0] - b[0] || a[1].t.length - b[1].t.length; });
    return out.slice(0, max).map(function (x) { return x[1]; });
  }
  function render(items) {
    return items.map(function (it) { return '<a href="' + esc(it.u) + '"><b>' + esc(it.t) + '</b><span>' + esc(it.c) + '</span></a>'; }).join("");
  }
  $$("form[data-search]").forEach(function (form) {
    var input = $("input[type=search]", form), box = $(".nav-search-results", form);
    if (!input || !box) return;
    input.addEventListener("input", function () {
      loadIndex().then(function () {
        var items = find(input.value, 8);
        box.innerHTML = items.length ? render(items) + '<a class="all" href="/search.html?q=' + encodeURIComponent(input.value) + '">All results</a>' : "";
        box.hidden = !items.length;
      });
    });
    input.addEventListener("keydown", function (ev) { if (ev.key === "Escape") box.hidden = true; });
    document.addEventListener("click", function (ev) { if (!form.contains(ev.target)) box.hidden = true; });
  });
  var results = $("#search-results");
  if (results) {
    var q = new URLSearchParams(location.search).get("q") || "";
    var field = $("#search-q"); if (field) field.value = q;
    loadIndex().then(function () {
      var items = find(q, 200);
      $("#search-count").textContent = q ? items.length + ' result' + (items.length === 1 ? '' : 's') + ' for "' + q + '"' : "Type a chemical, E-number, CAS number, family or jurisdiction.";
      results.innerHTML = render(items);
    });
  }

  /* ---- reader tools: outline, cite, share, contrast ---- */
  var main = $("#main"), tools = $(".vdn-tools");
  if (main && tools) {
    var heads = $$("h2", main).filter(function (h) { return !h.classList.contains("sr-only") && !h.closest(".vdn-task") && !h.closest(".vdn-toc"); });
    if (heads.length >= 3) {
      var links = heads.map(function (h, i) {
        if (!h.id) h.id = "s-" + (h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || i);
        return '<li><a href="#' + h.id + '">' + esc(h.textContent.replace(/\s*\(\d+\)\s*$/, "")) + '</a></li>';
      }).join("");
      var toc = document.createElement("nav");
      toc.className = "vdn-toc"; toc.setAttribute("aria-label", "On this page");
      toc.innerHTML = '<details' + (window.innerWidth > 760 ? " open" : "") + '><summary>On this page</summary><ol>' + links + '</ol></details>';
      var wrap = $(".wrap", main) || main;
      wrap.insertBefore(toc, wrap.firstChild);
    }
    var title = document.title.split(" | ")[0];
    var url = location.origin + location.pathname;
    var rel = tools.getAttribute("data-release") || "";
    var cite = 'Open Source Medicine Foundation. "' + title + '." Exposome Navigator, data release ' + rel + ". " + url + " (accessed " + new Date().toISOString().slice(0, 10) + ").";
    tools.innerHTML = '<span class="vdn-tools-label">Page tools</span>' +
      '<button type="button" data-t="cite">Cite this page</button><button type="button" data-t="share">Copy link</button>' +
      '<button type="button" data-t="print">Print brief</button><button type="button" data-t="hc" aria-pressed="' + (document.documentElement.classList.contains("vdn-hc") ? "true" : "false") + '">High contrast</button>' +
      '<a href="/corrections/?page=' + encodeURIComponent(location.pathname) + '">Report an error</a>' +
      '<div class="vdn-pop" hidden><p></p><button type="button" data-t="copy">Copy citation</button></div>';
    var pop = $(".vdn-pop", tools);
    function copy(text, btn, label) {
      var done = function () { var o = btn.textContent; btn.textContent = label; setTimeout(function () { btn.textContent = o; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    }
    tools.addEventListener("click", function (ev) {
      var t = ev.target.getAttribute && ev.target.getAttribute("data-t");
      if (t === "cite") { $("p", pop).textContent = cite; pop.hidden = !pop.hidden; }
      if (t === "copy") copy(cite, ev.target, "Copied");
      if (t === "share") copy(url, ev.target, "Link copied");
      if (t === "print") window.print();
      if (t === "hc") {
        var on = document.documentElement.classList.toggle("vdn-hc");
        ev.target.setAttribute("aria-pressed", on ? "true" : "false"); store("en-hc", on ? "1" : "0");
      }
    });
  }

  /* ---- back to top ---- */
  var top = document.createElement("a");
  top.className = "vdn-top"; top.href = "#main"; top.textContent = "↑ Top"; top.hidden = true;
  document.body.appendChild(top);
  window.addEventListener("scroll", function () { top.hidden = window.scrollY < 900; }, { passive: true });

  /* ---- glossary: mark the first mention of each term in running text ---- */
  if (main && !$(".glossary", main)) {
    fetch("/glossary.json").then(function (r) { return r.json(); }).then(function (terms) {
      var seen = {};
      var nodes = $$("p, li, .note", main).filter(function (n) { return !n.closest(".vdn-toc") && !n.closest(".reviews") && !n.closest(".vdn-tools"); });
      terms.forEach(function (g) {
        var re = new RegExp("(^|[^A-Za-z0-9])(" + g.m.map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")(?![A-Za-z0-9])");
        for (var i = 0; i < nodes.length && !seen[g.id]; i++) {
          var walker = document.createTreeWalker(nodes[i], NodeFilter.SHOW_TEXT, null), tn;
          while ((tn = walker.nextNode())) {
            if (tn.parentNode.closest("a, abbr, button, summary, .vdn-gloss, h1, h2, h3, th")) continue;
            var m = re.exec(tn.nodeValue);
            if (!m) continue;
            var start = m.index + m[1].length;
            var after = tn.splitText(start); after.nodeValue = after.nodeValue.slice(m[2].length);
            var a = document.createElement("a");
            a.className = "vdn-gloss"; a.href = "/glossary/#" + g.id; a.title = g.d; a.textContent = m[2];
            tn.parentNode.insertBefore(a, after);
            seen[g.id] = true; break;
          }
        }
      });
    }).catch(function () {});
  }
})();
