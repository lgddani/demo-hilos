(function () {
  "use strict";

  var SPLASH_HTML =
    '<div class="splash" data-splash aria-hidden="true">'
    + '<div class="splash-inner">'
    + '<div class="splash-logo">'
    + '<span class="splash-x">XYZ</span>'
    + '<span class="splash-tagline">Premium Threads</span>'
    + '</div>'
    + '<div class="splash-bar"><div class="splash-fill"></div></div>'
    + '</div>'
    + '</div>';

  function ensureSplash() {
    if (document.querySelector("[data-splash]")) return;
    var tpl = document.createElement("template");
    tpl.innerHTML = SPLASH_HTML;
    document.body.insertBefore(tpl.content.firstChild, document.body.firstChild);
  }

  function injectShell() {
    var topEl = document.getElementById("shell-top");
    var bottomEl = document.getElementById("shell-bottom");
    if (!topEl || !bottomEl) {
      document.dispatchEvent(new Event("shell-ready"));
      return;
    }

    Promise.all([
      fetch("partials/top.html").then(function (r) { return r.text(); }),
      fetch("partials/bottom.html").then(function (r) { return r.text(); }),
    ]).then(function (parts) {
      topEl.innerHTML = parts[0];
      bottomEl.innerHTML = parts[1];
      document.dispatchEvent(new Event("shell-ready"));
    }).catch(function (err) {
      console.warn("[XYZ:layout]", err);
      document.dispatchEvent(new Event("shell-ready"));
    });
  }

  ensureSplash();
  injectShell();
})();
