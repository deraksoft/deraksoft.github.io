/* Search, the home page filter, Back, back-to-top and picture zoom. Every link also works without this. */
(function () {
  var root = window.ROOT, apps = window.APPS;
  function $(s) { return document.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  var box = $(".search input"), list = $(".search ul"), at = -1;
  function found() {
    var q = box.value.trim().toLowerCase();
    return apps.filter(function (a) { return (a.n + " " + a.k + " " + a.g).toLowerCase().indexOf(q) >= 0; });
  }
  function show() {
    at = -1;
    var hits = found();
    list.innerHTML = hits.length ? hits.map(function (a) {
      return '<li><a href="' + root + a.u + '"><img src="' + window.ASSETS + a.i + '" alt=""><span>' + a.n +
        "<small>" + a.g + "</small></span></a></li>";
    }).join("") : "<li><a>" + window.NONE + "</a></li>";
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

  var old = location.hash.slice(1);
  if (["windows", "android", "web"].indexOf(old) >= 0) location.replace(root + old + "/index.html");

  var top = $(".top");
  window.addEventListener("scroll", function () { top.hidden = window.scrollY < 500; });
  top.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo(0, 0); });

  function full(b, name) { return new URL(b.getAttribute(name), location.href).href; }
  function copied(b) {
    b.children[0].hidden = true; b.children[1].hidden = false;
    setTimeout(function () { b.children[0].hidden = false; b.children[1].hidden = true; }, 2000);
  }
  function oldCopy(text) {
    var box = document.createElement("textarea");
    box.value = text; box.style.position = "fixed"; box.style.opacity = "0";
    document.body.appendChild(box); box.select();
    var ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
  all("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var link = b.dataset.copy; link = link.indexOf("@") > 0 ? link : full(b, "data-copy");
      function other() { if (oldCopy(link)) copied(b); else window.prompt("", link); }
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { copied(b); }, other); else other();
    });
  });
  all("[data-send]").forEach(function (b) {
    if (!navigator.share) return;
    b.hidden = false;
    b.addEventListener("click", function () { navigator.share({title: document.title, url: full(b, "data-send")}).catch(function () {}); });
  });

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
