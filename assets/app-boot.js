// Option B (8 Dec 2026, Lewis: search visitors landed on the plain match page, not the app's): a static match page loads
// the app on the same address. The page's own HTML stays for search engines and for anyone without JavaScript; here the
// app (index.html, usually cached) is fetched, its styles and markup replace the page's body, its scripts run, and it
// opens on this match (#sport/game/<id>). The address keeps its path while the match is shown; moving elsewhere in the
// app switches it to "/#…". Title, description, canonical and structured data stay the page's own. The page's preview,
// Q&A and links stay visible under the app's match page ("About this match"), so search engines still read them.
(function () {
  var me = document.currentScript, target = me && me.getAttribute("data-app");
  var home = me && me.getAttribute("data-home"), label = (me && me.getAttribute("data-label")) || "About this match";
  var noKeep = me && me.getAttribute("data-keep") === "0";          // hubs, ratings, teams …: the app's page, nothing of the plain one
  var reveal = function () { document.documentElement.className = document.documentElement.className.replace(" booting", ""); };
  if (!target || !window.fetch || !window.DOMParser) { reveal(); return; }
  var KEEP = /^(preview|our preview|questions and answers|how accurate|more )/i;
  fetch("/index.html", { credentials: "same-origin" }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.text();
  }).then(function (html) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    var main = document.querySelector("main"), keep = document.createElement("section");
    keep.className = "boot-keep wrap";
    var take = false, nodes = main ? Array.prototype.slice.call(main.children) : [];
    nodes.forEach(function (n) {
      if (n.tagName === "H2") take = KEEP.test(n.textContent.trim());
      if (take && !n.querySelector(".cta")) keep.appendChild(n);
    });
    var crumbs = document.querySelector(".crumbs"), foot = document.querySelector("footer nav");
    if (noKeep) { while (keep.firstChild) keep.removeChild(keep.firstChild); }
    else {
      if (crumbs) keep.insertBefore(crumbs, keep.firstChild);
      if (foot) keep.appendChild(foot);
      if (keep.children.length) keep.insertAdjacentHTML("afterbegin", "<h2 class='boot-h'>" + label + "</h2>");
    }

    Array.prototype.forEach.call(document.querySelectorAll('link[href^="/assets/seo.css"]'), function (l) { l.remove(); });
    Array.prototype.forEach.call(doc.head.querySelectorAll("style, link[rel=stylesheet], link[rel=manifest]"), function (n) {
      document.head.appendChild(document.importNode(n, true));
    });
    var st = document.createElement("style");
    st.textContent = ".boot-keep{padding-top:8px;padding-bottom:40px;color:var(--text);line-height:1.6}.boot-keep h2{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-size:22px;margin:22px 0 8px}"
      + ".boot-keep .boot-h{font-size:26px;border-top:1px solid rgba(255,255,255,.1);padding-top:18px}.boot-keep a{color:#c9a6ff}.boot-keep ul{padding-left:18px}"
      + ".boot-keep .crumbs{font-size:13px;color:var(--muted)}.boot-keep nav{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:20px;font-size:13px}"
      + ".boot-keep table{border-collapse:collapse;width:100%;font-size:14px}.boot-keep td,.boot-keep th{padding:5px 6px;border-bottom:1px solid rgba(255,255,255,.07);text-align:left}";
    document.head.appendChild(st);

    if (!location.hash) history.replaceState(history.state, "", location.pathname + location.search + target);
    var norm = function (h) { try { return decodeURIComponent(h); } catch (e) { return h; } };
    var gameHash = norm(location.hash);
    var body = document.createElement("body"), scripts = [];
    Array.prototype.forEach.call(doc.body.childNodes, function (n) {
      if (n.nodeName === "SCRIPT" && (!n.type || n.type === "text/javascript" || n.type === "module")) scripts.push(n);
      else body.appendChild(document.importNode(n, true));
    });
    body.appendChild(keep);
    document.body.replaceWith(body);
    reveal();
    window.scrollTo(0, 0);
    var appTitle = doc.title, pageTitle = document.title;
    var pagePath = location.pathname + location.search;
    var sync = function () {                                     // on the match: the page's address, title and extras
      var on = norm(location.hash) === gameHash || (home && norm(location.hash) === home);
      keep.hidden = !on;
      document.title = on ? pageTitle : appTitle;
    };
    ["replaceState", "pushState"].forEach(function (k) {         // the app moves between views with these ("#…" urls)
      var orig = history[k].bind(history);
      history[k] = function (st, t, url) {
        if (typeof url === "string" && url.charAt(0) === "#") url = (norm(url) === gameHash || (home && norm(url) === home) ? pagePath : "/") + url;
        orig(st, t, url);
        sync();
      };
    });
    window.addEventListener("hashchange", function () {
      if (norm(location.hash) !== gameHash && !(home && norm(location.hash) === home) && location.pathname !== "/") history.replaceState(history.state, "", location.hash);
      sync();
    });
    window.addEventListener("popstate", sync);
    if (norm(location.hash) !== gameHash && !(home && norm(location.hash) === home) && location.pathname !== "/") history.replaceState(history.state, "", location.hash);
    sync();
    window.PICKLAB_BOOTED = true;                               // the app's first view count is this page's own
    (function run(i) {                                           // the app's scripts, in order (inserted ones don't run)
      if (i >= scripts.length) return;
      var s = document.createElement("script"), o = scripts[i];
      Array.prototype.forEach.call(o.attributes, function (a) { s.setAttribute(a.name, a.value); });
      if (o.src) { s.onload = s.onerror = function () { run(i + 1); }; document.body.appendChild(s); }
      else { s.textContent = o.textContent; document.body.appendChild(s); run(i + 1); }
    })(0);
  }).catch(function () { reveal(); /* the app couldn't load: the static page stays as it is */ });
})();
