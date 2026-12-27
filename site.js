/* Search, the home page filter, Back, back-to-top and picture zoom. Every link also works without this. */
(function () {
  var root = window.ROOT, apps = window.APPS;
  function $(s) { return document.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  var box = $(".search input"), list = $(".search ul"), at = -1;
  function found() {
    var q = box.value.trim().toLowerCase();
    return apps.filter(function (a) { return (a.n + " " + a.t + " " + a.g).toLowerCase().indexOf(q) >= 0; });
  }
  function show() {
    at = -1;
    var hits = found();
    list.innerHTML = hits.length ? hits.map(function (a) {
      return '<li><a href="' + root + a.u + '"><img src="' + root + a.i + '" alt=""><span>' + a.n +
        "<small>" + a.g + "</small></span></a></li>";
    }).join("") : "<li><a>No app matches</a></li>";
    list.hidden = false;
  }
  box.addEventListener("input", show);
  box.addEventListener("focus", show);
  box.addEventListener("keydown", function (e) {
    var items = all(".search li a[href]");
    if (e.key === "Escape") { list.hidden = true; return; }
    if (!items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      at = (at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
      if (at < 0) at = 0;
      items.forEach(function (a, i) { a.classList.toggle("on", i === at); });
      items[at].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      location.href = items[Math.max(at, 0)].href;
    }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) list.hidden = true; });

  $("[data-back]").addEventListener("click", function () {
    var inside = document.referrer && (location.protocol === "file:" || document.referrer.indexOf(location.origin) === 0);
    if (history.length > 1 && (inside || location.protocol === "file:")) history.back();
    else location.href = root + "index.html";
  });

  var tabs = all("[data-show]");
  function filter(group) {
    if (!tabs.length) return;
    tabs.forEach(function (b) { b.classList.toggle("on", b.dataset.show === group); });
    all(".grid [data-group]").forEach(function (li) { li.hidden = group !== "all" && li.dataset.group.split(" ").indexOf(group) < 0; });
    all(".topbar nav a").forEach(function (a) { a.classList.toggle("on", a.hash === "#" + group); });
  }
  function fromAddress() {
    var group = location.hash.slice(1);
    filter(["windows", "android", "web"].indexOf(group) >= 0 ? group : "all");
  }
  tabs.forEach(function (b) {
    b.addEventListener("click", function () {
      var group = b.dataset.show;
      history.replaceState(null, "", group === "all" ? location.pathname : "#" + group);
      filter(group);
    });
  });
  window.addEventListener("hashchange", fromAddress);
  fromAddress();

  var top = $(".top");
  window.addEventListener("scroll", function () { top.hidden = window.scrollY < 500; });
  top.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo(0, 0); });

  all("[data-zoom]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var shade = document.createElement("div");
      shade.className = "zoom";
      shade.innerHTML = '<img src="' + a.getAttribute("href") + '" alt="">';
      function close() { shade.remove(); document.removeEventListener("keydown", key); }
      function key(k) { if (k.key === "Escape") close(); }
      shade.addEventListener("click", close);
      document.addEventListener("keydown", key);
      document.body.appendChild(shade);
    });
  });
})();
