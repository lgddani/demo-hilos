/* ============================================================
   Empresa XYZ — main.js (IIFE, no ES modules)
   ============================================================ */
(function () {
  "use strict";

  /* ── PRODUCT DATA ── */
  var PRODUCTS = {
    1: { name: "High Resistance Thread",     price: 16.99, img: "images/products/Sewing%20and%20Dressmaking/high-resistance.png",    cat: "Sewing · 500m",      tint: true,  rating: 4.8, reviews: 612,  badge: "bestseller" },
    2: { name: "Universal Sewing Thread",    price: 8.99,  img: "images/products/Sewing%20and%20Dressmaking/universal-thread.png",   cat: "Sewing · 300m",      tint: true,  rating: 4.6, reviews: 1204, badge: "" },
    3: { name: "Overlocker Yarn",            price: 12.99, img: "images/products/Sewing%20and%20Dressmaking/yarn-for-verlocker.png", cat: "Sewing · 1000m",     tint: true,  rating: 4.7, reviews: 389,  badge: "" },
    4: { name: "Mouliné Embroidery Thread",  price: 4.99,  img: "images/products/Embroidery%20and%20Crafts/mouline-thread.png",      cat: "Embroidery · 8m",    tint: true,  rating: 4.9, reviews: 2108, badge: "" },
    5: { name: "Perle Cotton Thread",        price: 6.99,  img: "images/products/Embroidery%20and%20Crafts/perle-thread.png",        cat: "Embroidery · 50m",   tint: true,  rating: 4.8, reviews: 876,  badge: "" },
    6: { name: "Metallic Embroidery Thread", price: 9.99,  img: "images/products/Embroidery%20and%20Crafts/metallic-threads.png",    cat: "Embroidery · 50m",   tint: false, rating: 4.3, reviews: 445,  badge: "new" },
    7: { name: "Summer Cotton Yarn",         price: 18.99, img: "images/products/Knitting%20and%20Crochet/summer-cotton.png",         cat: "Knitting · 100g",    tint: false, rating: 4.6, reviews: 721,  badge: "" },
    8: { name: "T-Shirt & Macramé Yarn",     price: 22.99, img: "images/products/Knitting%20and%20Crochet/trapillo-and-macrame.png", cat: "Knitting · 500g",    tint: false, rating: 4.5, reviews: 334,  badge: "" },
    9: { name: "Winter Merino Wool",         price: 28.99, img: "images/products/Knitting%20and%20Crochet/winter-wool.png",           cat: "Knitting · 100g",    tint: false, rating: 4.9, reviews: 1587, badge: "sale" },
  };

  /* ── CART STATE ── */
  var cart = {}; // { id: qty }
  var checkoutData = { shipping: 0, couponApplied: false, shippingMethod: "standard", email: "" };
  var CART_KEY = "xyz-cart";

  function getCurrentPage() {
    return document.body.getAttribute("data-page") || "home";
  }

  function loadCart() {
    try {
      var saved = localStorage.getItem(CART_KEY);
      if (saved) cart = JSON.parse(saved) || {};
    } catch (e) {
      cart = {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) { /* ignore */ }
  }

  function productCategory(id) {
    var cat = (PRODUCTS[id] || {}).cat || "";
    if (cat.indexOf("Sewing") >= 0) return "sewing";
    if (cat.indexOf("Embroidery") >= 0) return "embroidery";
    if (cat.indexOf("Knitting") >= 0) return "knitting";
    return "all";
  }

  function productMatchesQuery(id, query) {
    if (!query) return true;
    var p = PRODUCTS[id];
    if (!p) return false;
    return (p.name + " " + p.cat).toLowerCase().indexOf(query) >= 0;
  }

  /* ── SAFE WRAPPER ── */
  function safe(fn, name) {
    try { fn(); }
    catch (e) { console.warn("[XYZ:" + name + "]", e); }
  }

  /* ── HELPERS ── */
  function fmt(n) { return "$" + n.toFixed(2); }

  function cartTotal() {
    return Object.keys(cart).reduce(function (sum, id) {
      return sum + PRODUCTS[id].price * cart[id];
    }, 0);
  }

  function cartCount() {
    return Object.keys(cart).reduce(function (n, id) { return n + cart[id]; }, 0);
  }

  /* ── SPLASH ── */
  function initSplash() {
    var splash = document.querySelector("[data-splash]");
    if (!splash) return;

    var done = false;
    var hide = function () {
      if (done) return;
      done = true;
      splash.classList.add("is-out");
    };

    /* Quick branded flash — shell is already loaded when boot runs */
    setTimeout(hide, 550);
    setTimeout(hide, 950);
  }

  /* ── NAV ── */
  function initNav() {
    var nav = document.getElementById("nav");
    var hamburger = document.getElementById("hamburger");
    var navLinks = document.getElementById("nav-links");
    if (!nav) return;

    var page = getCurrentPage();
    document.querySelectorAll(".nav-link[data-nav]").forEach(function (link) {
      var isActive = link.getAttribute("data-nav") === page;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    // Solidify on scroll
    window.addEventListener("scroll", function () {
      nav.classList.toggle("scrolled", window.scrollY > 40);
    }, { passive: true });

    // Hamburger toggle
    if (hamburger && navLinks) {
      hamburger.addEventListener("click", function () {
        var open = navLinks.classList.toggle("mobile-open");
        hamburger.classList.toggle("open", open);
        hamburger.setAttribute("aria-expanded", String(open));
      });

      // Close on link click
      navLinks.querySelectorAll(".nav-link").forEach(function (a) {
        a.addEventListener("click", function () {
          navLinks.classList.remove("mobile-open");
          hamburger.classList.remove("open");
          hamburger.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Smooth anchor scroll
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - getScrollOffset(),
        behavior: reduced ? "auto" : "smooth",
      });
    });
  }

  /* ── REVEAL ON SCROLL ── */
  function initReveals() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -3% 0px" });

    els.forEach(function (el, i) {
      // Stagger delay for siblings
      el.style.transitionDelay = (i % 4) * 0.08 + "s";
      io.observe(el);
    });

    // 6s safety net
    setTimeout(function () {
      els.forEach(function (el) {
        if (!el.classList.contains("is-visible")) {
          if (el.getBoundingClientRect().top < window.innerHeight + 100) {
            el.classList.add("is-visible");
          }
        }
      });
    }, 6000);
  }

  /* ── COUNT-UP ── */
  function initCountUp() {
    var counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;

    function animateCount(el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      var suffix = target >= 1 && el.closest(".about-stat") && target === 1 ? "" : (target === 500 || target === 38 ? "+" : (target === 30 ? "+" : "+"));
      var duration = 1400;
      var start = performance.now();
      function tick(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var value = Math.round(eased * target);
        el.textContent = value + (progress >= 1 ? suffix : "");
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          animateCount(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { io.observe(el); });
  }

  /* ── PRODUCT FILTERS & SEARCH ── */
  var activeCategoryFilter = "all";
  var activeSearchQuery = "";
  var activeMaxPrice = 35;
  var activeMinRating = 0;
  var activeSort = "featured";
  var activeHighlights = { sale: false, new: false, bestseller: false };
  var SHOP_PRICE_MAX = 35;

  function getScrollOffset() {
    var banner = document.getElementById("demo-banner");
    var extra = 0;
    if (banner && banner.classList.contains("is-visible")) {
      extra = banner.offsetHeight;
    }
    return 80 + extra;
  }

  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - getScrollOffset(),
      behavior: reduced ? "auto" : "smooth",
    });
  }

  function cardMatchesSearch(card, query) {
    if (!query) return true;
    var name = (card.querySelector(".product-name") || {}).textContent || "";
    var category = (card.querySelector(".product-category") || {}).textContent || "";
    var haystack = (name + " " + category).toLowerCase();
    return haystack.indexOf(query) >= 0;
  }

  function cardMatchesHighlights(id) {
    var anyActive = activeHighlights.sale || activeHighlights.new || activeHighlights.bestseller;
    if (!anyActive) return true;
    var badge = (PRODUCTS[id] || {}).badge || "";
    if (activeHighlights.sale && badge === "sale") return true;
    if (activeHighlights.new && badge === "new") return true;
    if (activeHighlights.bestseller && badge === "bestseller") return true;
    return false;
  }

  function cardMatchesShopFilters(card) {
    var id = card.getAttribute("data-id");
    var p = PRODUCTS[id];
    if (!p) return false;

    var cat = card.getAttribute("data-category");
    var catMatch = activeCategoryFilter === "all" || cat === activeCategoryFilter;
    var searchMatch = cardMatchesSearch(card, activeSearchQuery.trim().toLowerCase());
    var priceMatch = p.price <= activeMaxPrice;
    var ratingMatch = !activeMinRating || p.rating >= activeMinRating;
    var highlightMatch = cardMatchesHighlights(id);

    return catMatch && searchMatch && priceMatch && ratingMatch && highlightMatch;
  }

  function sortProductCards(cards) {
    var grid = document.getElementById("products-grid");
    if (!grid || !cards.length) return;

    cards.sort(function (a, b) {
      var idA = a.getAttribute("data-id");
      var idB = b.getAttribute("data-id");
      var pA = PRODUCTS[idA];
      var pB = PRODUCTS[idB];
      if (!pA || !pB) return 0;

      switch (activeSort) {
        case "price-asc":
          return pA.price - pB.price;
        case "price-desc":
          return pB.price - pA.price;
        case "rating":
          return pB.rating - pA.rating || pB.reviews - pA.reviews;
        case "reviews":
          return pB.reviews - pA.reviews;
        case "bestsellers":
          var bestA = pA.badge === "bestseller" ? 1 : 0;
          var bestB = pB.badge === "bestseller" ? 1 : 0;
          if (bestB !== bestA) return bestB - bestA;
          return pB.reviews - pA.reviews;
        default:
          return parseInt(idA, 10) - parseInt(idB, 10);
      }
    });

    cards.forEach(function (card) { grid.appendChild(card); });
  }

  function updateShopResultsMeta(visibleCount, totalCount) {
    var meta = document.getElementById("shop-results-meta");
    if (!meta) return;
    var label = visibleCount + " product" + (visibleCount !== 1 ? "s" : "");
    if (visibleCount !== totalCount) label += " of " + totalCount;
    meta.textContent = "Showing " + label;
  }

  function syncShopFilterControls() {
    var priceInput = document.getElementById("filter-price-max");
    var priceLabel = document.getElementById("price-max-label");
    var sortSelect = document.getElementById("filter-sort");

    if (priceInput) priceInput.value = String(activeMaxPrice);
    if (priceLabel) {
      priceLabel.textContent = activeMaxPrice >= SHOP_PRICE_MAX
        ? "Up to $" + SHOP_PRICE_MAX + "+"
        : "Up to $" + activeMaxPrice.toFixed(0);
    }
    if (sortSelect) sortSelect.value = activeSort;

    document.querySelectorAll('input[name="filter-rating"]').forEach(function (input) {
      input.checked = parseFloat(input.value || "0") === activeMinRating;
    });

    var saleEl = document.getElementById("filter-sale");
    var newEl = document.getElementById("filter-new");
    var bestEl = document.getElementById("filter-bestseller");
    if (saleEl) saleEl.checked = activeHighlights.sale;
    if (newEl) newEl.checked = activeHighlights.new;
    if (bestEl) bestEl.checked = activeHighlights.bestseller;
  }

  function applyProductFilters() {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".product-card"));
    var visibleCount = 0;

    cards.forEach(function (card) {
      var show = cardMatchesShopFilters(card);
      card.classList.toggle("hidden-filter", !show);
      if (show) visibleCount++;
    });

    sortProductCards(cards.filter(function (card) { return !card.classList.contains("hidden-filter"); }));

    var emptyEl = document.getElementById("products-empty");
    if (emptyEl) emptyEl.hidden = visibleCount > 0;

    updateShopResultsMeta(visibleCount, cards.length);
    animateProductGrid();

    return visibleCount;
  }

  function animateProductGrid() {
    var grid = document.getElementById("products-grid");
    if (!grid) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    grid.classList.remove("is-filtering");
    void grid.offsetWidth;
    grid.classList.add("is-filtering");

    var visible = grid.querySelectorAll(".product-card:not(.hidden-filter)");
    visible.forEach(function (card, i) {
      card.style.animationDelay = i * 0.05 + "s";
    });

    setTimeout(function () {
      grid.classList.remove("is-filtering");
      visible.forEach(function (card) { card.style.animationDelay = ""; });
    }, 700);
  }

  function setCategoryFilter(filter, scrollToProducts) {
    activeCategoryFilter = filter || "all";
    document.querySelectorAll(".filter-tab").forEach(function (tab) {
      var isActive = tab.getAttribute("data-filter") === activeCategoryFilter;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });
    var count = applyProductFilters();
    renderSearchResults(activeSearchQuery, count);
    if (scrollToProducts && document.getElementById("products")) scrollToSection("products");
  }

  function initUrlParams() {
    var params = new URLSearchParams(window.location.search);
    var filter = params.get("filter");
    var q = params.get("q");
    var product = params.get("product");
    var focus = params.get("focus");

    if (filter && ["all", "sewing", "embroidery", "knitting"].indexOf(filter) >= 0) {
      setCategoryFilter(filter, false);
    }
    if (q) {
      activeSearchQuery = q;
      var input = document.getElementById("search-input");
      if (input) input.value = q;
      applyProductFilters();
    }
    if (product && PRODUCTS[product]) {
      setTimeout(function () { openProductModal(product); }, 350);
    }
    if (focus === "search") {
      setTimeout(openSearch, 450);
    }
  }

  function clearAllFilters() {
    activeSearchQuery = "";
    activeCategoryFilter = "all";
    activeMaxPrice = SHOP_PRICE_MAX;
    activeMinRating = 0;
    activeSort = "featured";
    activeHighlights = { sale: false, new: false, bestseller: false };
    var input = document.getElementById("search-input");
    if (input) input.value = "";
    syncShopFilterControls();
    setCategoryFilter("all", false);
  }

  function initFilters() {
    syncShopFilterControls();
    applyProductFilters();

    document.querySelectorAll(".filter-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        setCategoryFilter(tab.getAttribute("data-filter"), false);
      });
    });

    document.querySelectorAll(".category-card[data-filter]").forEach(function (card) {
      card.addEventListener("click", function (e) {
        e.preventDefault();
        setCategoryFilter(card.getAttribute("data-filter"), true);
      });
    });

    var sortSelect = document.getElementById("filter-sort");
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        activeSort = sortSelect.value || "featured";
        applyProductFilters();
      });
    }

    var priceInput = document.getElementById("filter-price-max");
    if (priceInput) {
      priceInput.addEventListener("input", function () {
        activeMaxPrice = parseFloat(priceInput.value) || SHOP_PRICE_MAX;
        var priceLabel = document.getElementById("price-max-label");
        if (priceLabel) {
          priceLabel.textContent = activeMaxPrice >= SHOP_PRICE_MAX
            ? "Up to $" + SHOP_PRICE_MAX + "+"
            : "Up to $" + activeMaxPrice.toFixed(0);
        }
        applyProductFilters();
      });
    }

    document.querySelectorAll('input[name="filter-rating"]').forEach(function (input) {
      input.addEventListener("change", function () {
        if (!input.checked) return;
        activeMinRating = parseFloat(input.value) || 0;
        applyProductFilters();
      });
    });

    ["filter-sale", "filter-new", "filter-bestseller"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", function () {
        activeHighlights.sale = !!document.getElementById("filter-sale").checked;
        activeHighlights.new = !!document.getElementById("filter-new").checked;
        activeHighlights.bestseller = !!document.getElementById("filter-bestseller").checked;
        applyProductFilters();
      });
    });

    var clearSidebar = document.getElementById("clear-sidebar-filters");
    if (clearSidebar) clearSidebar.addEventListener("click", clearAllFilters);

    var filtersToggle = document.getElementById("shop-filters-toggle");
    var filtersPanel = document.getElementById("shop-filters");
    if (filtersToggle && filtersPanel) {
      filtersToggle.addEventListener("click", function () {
        var open = filtersPanel.classList.toggle("is-open");
        filtersToggle.setAttribute("aria-expanded", String(open));
      });
    }

    var clearBtn = document.getElementById("clear-filters");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        clearAllFilters();
      });
    }
  }

  function renderSearchResults(query, visibleCount) {
    var resultsEl = document.getElementById("search-results");
    var metaEl = document.getElementById("search-meta");
    var viewAllBtn = document.getElementById("search-view-all");
    if (!resultsEl || !metaEl) return;

    var q = (query || "").trim().toLowerCase();

    if (!q) {
      metaEl.textContent = "Search our collection of premium yarn and thread";
      resultsEl.innerHTML = "";
      if (viewAllBtn) viewAllBtn.classList.add("hidden");
      return;
    }

    var matches = [];
    var cards = document.querySelectorAll(".product-card");

    if (cards.length) {
      matches = Array.prototype.slice.call(cards).filter(function (card) {
        var cat = card.getAttribute("data-category");
        var catMatch = activeCategoryFilter === "all" || cat === activeCategoryFilter;
        return catMatch && cardMatchesSearch(card, q);
      });
    } else {
      matches = Object.keys(PRODUCTS).filter(function (id) {
        var catMatch = activeCategoryFilter === "all" || productCategory(id) === activeCategoryFilter;
        return catMatch && productMatchesQuery(id, q);
      });
    }

    if (matches.length === 0) {
      metaEl.textContent = 'No results for "' + query.trim() + '"';
      resultsEl.innerHTML = '<li class="search-empty">Try a different keyword — e.g. wool, embroidery, cotton.</li>';
      if (viewAllBtn) viewAllBtn.classList.add("hidden");
      return;
    }

    metaEl.textContent = matches.length + " product" + (matches.length !== 1 ? "s" : "") + ' found for "' + query.trim() + '"';

    resultsEl.innerHTML = matches.map(function (item) {
      var id = typeof item === "string" ? item : item.getAttribute("data-id");
      var p = PRODUCTS[id];
      if (!p) return "";
      var name = typeof item === "string" ? p.name : item.querySelector(".product-name").textContent;
      var cat = typeof item === "string" ? p.cat : item.querySelector(".product-category").textContent;
      return '<li><button type="button" class="search-result-item" data-id="' + id + '">'
        + '<img src="' + p.img + '" alt="" class="search-result-img" />'
        + '<span class="search-result-info"><strong>' + name + '</strong><small>' + cat + '</small></span>'
        + '<span class="search-result-price">' + fmt(p.price) + '</span>'
        + '</button></li>';
    }).join("");

    resultsEl.querySelectorAll(".search-result-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        closeSearch();
        if (getCurrentPage() === "shop") {
          if (id) openProductModal(id);
        } else {
          window.location.href = "shop.html?product=" + encodeURIComponent(id);
        }
      });
    });

    if (viewAllBtn) {
      viewAllBtn.classList.toggle("hidden", !q);
      viewAllBtn.textContent = "View " + (visibleCount != null ? visibleCount : matches.length) + " result" + ((visibleCount != null ? visibleCount : matches.length) !== 1 ? "s" : "") + " in Shop & Collections";
    }
  }

  function goToShopResults() {
    closeSearch();
    var q = activeSearchQuery.trim();
    if (getCurrentPage() === "shop") {
      scrollToSection("products");
      return;
    }
    window.location.href = q ? "shop.html?q=" + encodeURIComponent(q) : "shop.html";
  }

  function openSearch() {
    var panel = document.getElementById("search-panel");
    var overlay = document.getElementById("search-overlay");
    var input = document.getElementById("search-input");
    if (!panel || !overlay) return;
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    lockBody();
    renderSearchResults(activeSearchQuery);
    if (input) {
      input.value = activeSearchQuery;
      setTimeout(function () { input.focus(); }, 50);
    }
  }

  function closeSearch() {
    var panel = document.getElementById("search-panel");
    var overlay = document.getElementById("search-overlay");
    if (!panel || !overlay) return;
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    unlockBody();
  }

  function initSearch() {
    var searchBtn = document.getElementById("search-btn");
    var closeBtn = document.getElementById("search-close");
    var overlay = document.getElementById("search-overlay");
    var input = document.getElementById("search-input");
    var viewAllBtn = document.getElementById("search-view-all");

    if (searchBtn) searchBtn.addEventListener("click", openSearch);

    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    if (overlay) overlay.addEventListener("click", closeSearch);

    if (viewAllBtn) {
      viewAllBtn.addEventListener("click", goToShopResults);
    }

    if (input) {
      input.addEventListener("input", function () {
        activeSearchQuery = input.value;
        var count = applyProductFilters();
        renderSearchResults(activeSearchQuery, count);
      });
    }

    document.addEventListener("keydown", function (e) {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "Escape") {
        var searchPanel = document.getElementById("search-panel");
        if (searchPanel && searchPanel.classList.contains("open")) {
          closeSearch();
        }
      }
    });
  }

  /* ── TOAST ── */
  function showToast(productName, qty) {
    var container = document.getElementById("toast-container");
    if (!container || !productName) return;

    var toast = document.createElement("div");
    toast.className = "toast";
    var qtyNote = qty > 1 ? " · Qty " + qty : "";
    toast.innerHTML =
      '<span class="toast-icon" aria-hidden="true">✓</span>'
      + '<div class="toast-body">'
      + '<strong>Added to cart</strong>'
      + '<span class="toast-product">' + productName + qtyNote + '</span>'
      + '<button type="button" class="toast-action">View cart</button>'
      + '</div>';

    container.appendChild(toast);

    toast.querySelector(".toast-action").addEventListener("click", function () {
      closeSearch();
      openCart();
      toast.classList.remove("is-visible");
      setTimeout(function () { toast.remove(); }, 350);
    });

    requestAnimationFrame(function () {
      requestAnimationFrame(function () { toast.classList.add("is-visible"); });
    });

    setTimeout(function () {
      toast.classList.remove("is-visible");
      setTimeout(function () { toast.remove(); }, 450);
    }, 3800);
  }

  /* ── CART LOGIC ── */
  function updateCartBadge() {
    var count = cartCount();
    var badge = document.getElementById("cart-badge");
    if (!badge) return;
    badge.textContent = count;
    badge.setAttribute("data-count", count);
    badge.classList.add("bump");
    setTimeout(function () { badge.classList.remove("bump"); }, 300);
  }

  function resetShippingProgress() {
    var progressWrap = document.getElementById("cart-shipping-progress");
    var progressFill = document.getElementById("shipping-progress-fill");
    var progressLabel = document.getElementById("shipping-progress-label");
    var progressAmount = document.getElementById("shipping-progress-amount");
    var noteWrap = document.getElementById("cart-shipping-note-wrap");
    var subtotalEl = document.getElementById("cart-subtotal");
    var diffEl = document.getElementById("free-shipping-diff");
    var shippingNote = document.getElementById("shipping-note");

    if (progressFill) progressFill.style.width = "0%";
    if (progressAmount) progressAmount.textContent = "$0 / $75";
    if (progressLabel) progressLabel.textContent = "Add $75.00 for free shipping";
    if (progressWrap) progressWrap.classList.remove("is-complete");
    if (noteWrap) {
      noteWrap.hidden = true;
      noteWrap.classList.remove("is-success");
    }
    if (subtotalEl) subtotalEl.textContent = fmt(0);
    if (shippingNote) {
      shippingNote.innerHTML = 'Add $<span id="free-shipping-diff">75.00</span> more for free shipping';
    } else if (diffEl) {
      diffEl.textContent = "75.00";
    }
  }

  function renderCartItems() {
    var body = document.getElementById("cart-body");
    var itemsList = document.getElementById("cart-items");
    var emptyEl = document.getElementById("cart-empty");
    var footerEl = document.getElementById("cart-footer");
    var labelEl = document.getElementById("cart-count-label");
    var subtotalEl = document.getElementById("cart-subtotal");
    var shippingNote = document.getElementById("shipping-note");
    var diffEl = document.getElementById("free-shipping-diff");
    var progressWrap = document.getElementById("cart-shipping-progress");
    var progressFill = document.getElementById("shipping-progress-fill");
    var progressLabel = document.getElementById("shipping-progress-label");
    var progressAmount = document.getElementById("shipping-progress-amount");
    var noteWrap = document.getElementById("cart-shipping-note-wrap");

    if (!itemsList) return;
    var count = cartCount();

    if (labelEl) labelEl.textContent = "(" + count + " item" + (count !== 1 ? "s" : "") + ")";

    if (count === 0) {
      emptyEl && (emptyEl.hidden = false);
      itemsList.innerHTML = "";
      if (footerEl) footerEl.hidden = true;
      resetShippingProgress();
      return;
    }

    emptyEl && (emptyEl.hidden = true);
    if (footerEl) footerEl.hidden = false;

    itemsList.innerHTML = Object.keys(cart).map(function (id) {
      var p = PRODUCTS[id];
      if (!p) return "";
      var qty = cart[id];
      var linePrice = p.price * qty;
      return '<li class="cart-item" data-id="' + id + '">'
        + '<img src="' + p.img + '" alt="' + p.name + '" class="cart-item-img" />'
        + '<div class="cart-item-info">'
        + '<p class="cart-item-name">' + p.name + '</p>'
        + '<p class="cart-item-meta">' + p.cat + '</p>'
        + '<div class="cart-item-qty">'
        + '<button class="qty-btn" data-action="dec" data-id="' + id + '" aria-label="Decrease quantity">&minus;</button>'
        + '<span class="qty-num">' + qty + '</span>'
        + '<button class="qty-btn" data-action="inc" data-id="' + id + '" aria-label="Increase quantity">+</button>'
        + '</div>'
        + '<button class="cart-item-remove" data-remove="' + id + '">Remove</button>'
        + '</div>'
        + '<span class="cart-item-price">' + fmt(linePrice) + '</span>'
        + '</li>';
    }).join("");

    var total = cartTotal();
    if (subtotalEl) subtotalEl.textContent = fmt(total);

    var FREE_THRESHOLD = 75;
    var pct = Math.min(100, (total / FREE_THRESHOLD) * 100);
    if (progressFill) progressFill.style.width = pct + "%";
    if (progressAmount) progressAmount.textContent = fmt(Math.min(total, FREE_THRESHOLD)) + " / $" + FREE_THRESHOLD;

    if (total >= FREE_THRESHOLD) {
      if (progressWrap) progressWrap.classList.add("is-complete");
      if (progressLabel) progressLabel.textContent = "You unlocked free shipping!";
      if (noteWrap) {
        noteWrap.hidden = false;
        noteWrap.classList.add("is-success");
      }
      if (shippingNote) shippingNote.innerHTML = "You qualify for <strong>free shipping</strong> on this order!";
    } else {
      var diff = (FREE_THRESHOLD - total).toFixed(2);
      if (progressWrap) progressWrap.classList.remove("is-complete");
      if (progressLabel) progressLabel.textContent = "Add $" + diff + " for free shipping";
      if (diffEl) diffEl.textContent = diff;
      if (noteWrap) {
        noteWrap.hidden = true;
        noteWrap.classList.remove("is-success");
      }
    }

    // Bind qty buttons
    itemsList.querySelectorAll(".qty-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var action = btn.getAttribute("data-action");
        if (action === "inc") {
          cart[id] = (cart[id] || 0) + 1;
        } else {
          cart[id] = (cart[id] || 1) - 1;
          if (cart[id] <= 0) delete cart[id];
        }
        updateCartBadge();
        saveCart();
        renderCartItems();
      });
    });

    itemsList.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-remove");
        delete cart[id];
        updateCartBadge();
        saveCart();
        renderCartItems();
      });
    });
  }

  function openCart() {
    renderCartItems();
    document.getElementById("cart-sidebar").classList.add("open");
    document.getElementById("cart-sidebar").setAttribute("aria-hidden", "false");
    document.getElementById("cart-overlay").classList.add("open");
    document.getElementById("cart-overlay").setAttribute("aria-hidden", "false");
    lockBody();
  }

  function closeCart() {
    document.getElementById("cart-sidebar").classList.remove("open");
    document.getElementById("cart-sidebar").setAttribute("aria-hidden", "true");
    document.getElementById("cart-overlay").classList.remove("open");
    document.getElementById("cart-overlay").setAttribute("aria-hidden", "true");
    unlockBody();
  }

  function addToCart(id, qty) {
    if (!PRODUCTS[id]) return;
    var amount = qty || 1;
    cart[id] = (cart[id] || 0) + amount;
    updateCartBadge();
    saveCart();
    showToast(PRODUCTS[id].name, amount);

    // Flash the button
    var btns = document.querySelectorAll('[data-id="' + id + '"].btn-add-cart');
    btns.forEach(function (btn) {
      btn.classList.add("adding");
      var prev = btn.innerHTML;
      btn.textContent = "✓ Added!";
      setTimeout(function () {
        btn.classList.remove("adding");
        btn.innerHTML = prev;
      }, 1200);
    });
  }

  function initCart() {
    // Cart open
    var cartBtn = document.getElementById("cart-btn");
    if (cartBtn) cartBtn.addEventListener("click", openCart);

    // Cart close
    var closeBtn = document.getElementById("cart-close");
    if (closeBtn) closeBtn.addEventListener("click", closeCart);

    // Overlay close
    var overlay = document.getElementById("cart-overlay");
    if (overlay) overlay.addEventListener("click", closeCart);

    // Continue shopping
    var cont = document.getElementById("btn-continue");
    if (cont) cont.addEventListener("click", closeCart);

    // Shop link in empty cart
    var shopLink = document.getElementById("cart-shop-link");
    if (shopLink) shopLink.addEventListener("click", closeCart);

    // Add to cart buttons
    document.addEventListener("click", function (e) {
      var btn = e.target.closest(".btn-add-cart");
      if (!btn) return;
      var id = btn.getAttribute("data-id");
      if (id) addToCart(id);
    });

    // Checkout button
    var checkoutBtn = document.getElementById("btn-checkout");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", function () {
        closeCart();
        openCheckout();
      });
    }
  }

  /* ── CHECKOUT ── */
  var currentStep = 1;

  function setStep(n) {
    currentStep = n;
    [1, 2, 3, 4].forEach(function (i) {
      var panel = document.getElementById("step-" + i);
      if (panel) {
        var show = i === n;
        panel.classList.toggle("hidden", !show);
        if (show) {
          panel.style.animation = "none";
          void panel.offsetWidth;
          panel.style.animation = "";
        }
      }
      var stepEl = document.querySelector(".checkout-step[data-step='" + i + "']");
      if (stepEl) {
        stepEl.classList.toggle("active", i === n);
        stepEl.classList.toggle("done", i < n);
      }
      // Step lines
      var lines = document.querySelectorAll(".checkout-step-line");
      lines.forEach(function (line, idx) {
        line.classList.toggle("done", idx + 1 < n);
      });
    });
  }

  function openCheckout() {
    setStep(1);
    renderCheckoutCart();
    var modal = document.getElementById("checkout-modal");
    modal.scrollTop = 0;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("modal-overlay").classList.add("open");
    document.getElementById("modal-overlay").setAttribute("aria-hidden", "false");
    lockBody();
  }

  function closeCheckout() {
    document.getElementById("checkout-modal").classList.remove("open");
    document.getElementById("checkout-modal").setAttribute("aria-hidden", "true");
    document.getElementById("modal-overlay").classList.remove("open");
    document.getElementById("modal-overlay").setAttribute("aria-hidden", "true");
    unlockBody();
  }

  function renderCheckoutCart() {
    var list = document.getElementById("checkout-cart-list");
    if (!list) return;
    var ids = Object.keys(cart);
    list.innerHTML = ids.map(function (id) {
      var p = PRODUCTS[id]; if (!p) return "";
      var qty = cart[id];
      return '<li class="co-item">'
        + '<img src="' + p.img + '" alt="' + p.name + '" class="co-item-img" />'
        + '<div><p class="co-item-name">' + p.name + '</p><p class="co-item-meta">Qty: ' + qty + ' · ' + p.cat + '</p></div>'
        + '<span class="co-item-price">' + fmt(p.price * qty) + '</span>'
        + '</li>';
    }).join("");

    var sub = cartTotal();
    var ship = checkoutData.shipping;
    updatePaymentSummary(sub, ship);

    var coSub = document.getElementById("co-subtotal");
    var coShip = document.getElementById("co-shipping");
    var coTotal = document.getElementById("co-total");
    if (coSub)  coSub.textContent  = fmt(sub);
    if (coShip) coShip.textContent = ship > 0 ? fmt(ship) : "Free";
    if (coTotal) coTotal.textContent = fmt(sub + ship);
  }

  function updatePaymentSummary(sub, ship) {
    var discount = checkoutData.couponApplied ? sub * 0.1 : 0;
    var total = sub + ship - discount;
    var pSub  = document.getElementById("pay-subtotal");
    var pShip = document.getElementById("pay-shipping");
    var pDisc = document.getElementById("pay-discount");
    var pTot  = document.getElementById("pay-total");
    var pTotInline = document.getElementById("pay-total-inline");
    var discRow = document.getElementById("discount-row");
    if (pSub)  pSub.textContent  = fmt(sub);
    if (pShip) pShip.textContent = ship > 0 ? fmt(ship) : "Free";
    if (pDisc) pDisc.textContent = "-" + fmt(discount);
    if (pTot)  pTot.textContent  = fmt(total);
    if (pTotInline) pTotInline.textContent = fmt(total);
    if (discRow) discRow.classList.toggle("hidden", !checkoutData.couponApplied);
  }

  function initCheckout() {
    // Modal close
    var modalClose = document.getElementById("modal-close");
    if (modalClose) modalClose.addEventListener("click", closeCheckout);
    var modalOverlay = document.getElementById("modal-overlay");
    if (modalOverlay) modalOverlay.addEventListener("click", closeCheckout);

    // Step 1 → 2
    var step1Next = document.getElementById("step1-next");
    if (step1Next) {
      step1Next.addEventListener("click", function () {
        if (cartCount() === 0) return;
        setStep(2);
      });
    }

    // Step 2 → 3 (shipping form)
    var shippingForm = document.getElementById("shipping-form");
    if (shippingForm) {
      // Shipping method change
      shippingForm.querySelectorAll('input[name="shipping"]').forEach(function (radio) {
        radio.addEventListener("change", function () {
          var method = radio.value;
          checkoutData.shippingMethod = method;
          var costs = { standard: cartTotal() >= 75 ? 0 : 6.99, express: 9.99, overnight: 24.99 };
          checkoutData.shipping = costs[method] || 0;
          var stdPrice = document.getElementById("ship-standard-price");
          if (stdPrice) stdPrice.textContent = cartTotal() >= 75 ? "Free" : "$6.99";
          renderCheckoutCart();
        });
      });

      shippingForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var valid = true;
        shippingForm.querySelectorAll("[required]").forEach(function (field) {
          if (!field.value.trim()) {
            field.classList.add("error");
            valid = false;
          } else {
            field.classList.remove("error");
          }
        });
        if (!valid) return;
        var emailField = document.getElementById("s-email");
        if (emailField) checkoutData.email = emailField.value;
        // Compute shipping
        var sub = cartTotal();
        var method = shippingForm.querySelector('input[name="shipping"]:checked');
        var methodVal = method ? method.value : "standard";
        var costs = { standard: sub >= 75 ? 0 : 6.99, express: 9.99, overnight: 24.99 };
        checkoutData.shipping = costs[methodVal] || 0;
        updatePaymentSummary(sub, checkoutData.shipping);
        setStep(3);
      });

      var back2 = document.getElementById("step2-back");
      if (back2) back2.addEventListener("click", function () { setStep(1); renderCheckoutCart(); });
    }

    // Step 3 → 4 (payment form)
    var paymentForm = document.getElementById("payment-form");
    if (paymentForm) {
      // Card number formatting
      var cardNum = document.getElementById("p-number");
      if (cardNum) {
        cardNum.addEventListener("input", function () {
          var v = cardNum.value.replace(/\D/g, "").substring(0, 16);
          cardNum.value = v.replace(/(.{4})/g, "$1 ").trim();
        });
      }
      // Expiry formatting
      var expiry = document.getElementById("p-expiry");
      if (expiry) {
        expiry.addEventListener("input", function () {
          var v = expiry.value.replace(/\D/g, "").substring(0, 4);
          if (v.length >= 2) v = v.substring(0, 2) + " / " + v.substring(2);
          expiry.value = v;
        });
      }
      // CVV — digits only
      var cvv = document.getElementById("p-cvv");
      if (cvv) {
        cvv.addEventListener("input", function () {
          cvv.value = cvv.value.replace(/\D/g, "").substring(0, 4);
        });
      }
      // Coupon
      var couponApply = document.getElementById("coupon-apply");
      var couponInput = document.getElementById("p-coupon");
      var couponHint  = document.getElementById("coupon-hint");
      if (couponApply && couponInput) {
        couponApply.addEventListener("click", function () {
          var code = couponInput.value.trim().toUpperCase();
          if (code === "WELCOME10" || code === "XYZ10" || code === "CRAFT10") {
            checkoutData.couponApplied = true;
            if (couponHint) { couponHint.textContent = "✓ Coupon applied — 10% off!"; couponHint.className = "coupon-hint ok"; }
            updatePaymentSummary(cartTotal(), checkoutData.shipping);
          } else {
            checkoutData.couponApplied = false;
            if (couponHint) { couponHint.textContent = "Invalid coupon code. Try WELCOME10"; couponHint.className = "coupon-hint err"; }
          }
        });
      }

      paymentForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var valid = true;
        paymentForm.querySelectorAll("[required]").forEach(function (field) {
          if (!field.value.trim()) { field.classList.add("error"); valid = false; }
          else field.classList.remove("error");
        });
        if (!valid) return;

        var payBtn = document.getElementById("btn-pay");
        if (payBtn) {
          payBtn.classList.add("is-paying");
          payBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation:spin 0.8s linear infinite"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Processing…';
        }

        setTimeout(function () {
          var orderNum  = "#XYZ-" + Math.floor(10000 + Math.random() * 90000);
          var cardField = document.getElementById("p-number");
          var last4     = cardField ? cardField.value.replace(/\s/g, "").slice(-4) : "****";
          var delivery  = new Date();
          delivery.setDate(delivery.getDate() + (checkoutData.shippingMethod === "overnight" ? 1 : checkoutData.shippingMethod === "express" ? 3 : 7));
          var deliveryStr = delivery.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

          var confOrder  = document.getElementById("conf-order-num");
          var confEmail  = document.getElementById("conf-email");
          var confDel    = document.getElementById("conf-delivery");
          var confCard   = document.getElementById("conf-card");
          if (confOrder) confOrder.textContent = orderNum;
          if (confEmail) confEmail.textContent = checkoutData.email || "your email";
          if (confDel)   confDel.textContent   = deliveryStr;
          if (confCard)  confCard.textContent  = "Card ending in " + last4;

          // Clear cart
          cart = {};
          saveCart();
          updateCartBadge();

          setStep(4);
        }, 2000);
      });

      var back3 = document.getElementById("step3-back");
      if (back3) back3.addEventListener("click", function () { setStep(2); });
    }

    // Confirmation done
    var confDone = document.getElementById("conf-done");
    if (confDone) {
      confDone.addEventListener("click", function () {
        closeCheckout();
        window.location.href = "shop.html";
      });
    }
  }

  /* ── NEWSLETTER ── */
  function initNewsletter() {
    var form = document.getElementById("newsletter-form");
    var successEl = document.getElementById("newsletter-success");
    if (!form || !successEl) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = document.getElementById("newsletter-email");
      if (!email || !email.value.trim()) return;
      form.hidden = true;
      successEl.hidden = false;
    });
  }

  /* ── HERO PARALLAX (subtle) ── */
  function initHeroParallax() {
    var heroImg = document.querySelector(".hero-img");
    if (!heroImg) return;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (y > window.innerHeight) return;
      heroImg.style.transform = "translateY(" + (y * 0.12) + "px)";
    }, { passive: true });
  }

  /* ── SPIN KEYFRAME (for pay button) ── */
  function injectSpinStyle() {
    var style = document.createElement("style");
    style.textContent = "@keyframes spin { to { transform: rotate(360deg); } }";
    document.head.appendChild(style);
  }

  /* ── PRODUCT DETAIL DATA ── */
  var TINT_COLORS     = ["#1d4ed8","#7c3aed","#dc2626","#16a34a","#ca8a04","#0891b2","#f97316","#e5e7eb"];
  var TINT_COLOR_NAMES = ["Ocean Blue","Lavender","Crimson","Forest","Honey","Teal","Tangerine","Natural"];

  // Base del hilo: #22c55e → matiz 142°. Rotación = matiz_objetivo - 142°
  var BASE_FILTERS = {
    "#1d4ed8": "hue-rotate(82deg)   saturate(1.6) brightness(0.85)",
    "#7c3aed": "hue-rotate(120deg)  saturate(1.7) brightness(0.88)",
    "#dc2626": "hue-rotate(218deg)  saturate(1.9) brightness(0.90)",
    "#16a34a": "hue-rotate(0deg)    saturate(1.1) brightness(0.95)",
    "#ca8a04": "hue-rotate(-101deg) saturate(1.7) brightness(0.88)",
    "#0891b2": "hue-rotate(50deg)   saturate(1.6) brightness(0.88)",
    "#f97316": "hue-rotate(-117deg) saturate(1.8) brightness(1.00)",
    "#e5e7eb": "saturate(0.05)      brightness(1.20)",
  };

  var PRODUCT_DETAIL = {
    1: {
      description: "Extra-strong polyester thread engineered for demanding applications — denim, leather, upholstery, and canvas. Withstands tension up to 12kg without breaking. UV-treated to resist fading in outdoor applications. Wound on precision cones for tangle-free feeding.",
      specs: [["Fiber","100% High-Tenacity Polyester"],["Type","Tex 70 (Bonded)"],["Length","500m / cone"],["Needle","Industrial 16/100–18/110"],["Tensile Strength","12kg break load"],["UV Resistance","Yes — outdoor rated"],["Finish","Bonded & waxed"]],
      care: ["Compatible with industrial sewing machines","Store in a cool, dry place away from sunlight","Clean needle and machine after extended use","Match color across batches using lot numbers"],
      colors: TINT_COLORS, colorNames: TINT_COLOR_NAMES,
      weights: ["500m cone","1,000m cone","5,000m cone"],
      sku: "XYZ-HR-001", rating: "4.8", reviews: "612"
    },
    2: {
      description: "An all-purpose poly/cotton core-spun thread that glides smoothly through any home or semi-industrial machine. Balanced twist prevents tangling and puckering on lightweight fabrics. Available in 500+ color codes for perfect matching.",
      specs: [["Fiber","Poly/Cotton Core-Spun"],["Type","General Purpose"],["Length","300m / spool"],["Needle","Home 70/10–90/14"],["Finish","Mercerized & silicone-coated"],["Twist","S-twist balanced"],["Ply","2-ply"]],
      care: ["Works on all home sewing machines","Use needle size 70–90","Pre-wind bobbin at medium tension","Machine wash safe on completed garments"],
      colors: TINT_COLORS, colorNames: TINT_COLOR_NAMES,
      weights: ["300m","500m","1,000m"],
      sku: "XYZ-US-002", rating: "4.6", reviews: "1,204"
    },
    3: {
      description: "Specially designed for overlock and serger machines, this high-yardage polyester cone runs smoothly at high speeds without heat damage or breakage. Low lint output keeps your machine clean longer. Compatible with 3-, 4-, and 5-thread serger setups.",
      specs: [["Fiber","100% Textured Polyester"],["Type","Tex 27"],["Length","1,000m / cone"],["Compatibility","All overlock / serger models"],["Lint Level","Ultra-low"],["Twist","Z-twist"],["Ply","2-ply"]],
      care: ["Position cone vertically on serger stand","Thread at low tension first","Clean cutting blade regularly","Do not use in standard sewing machines"],
      colors: TINT_COLORS, colorNames: TINT_COLOR_NAMES,
      weights: ["1,000m cone","2,500m cone","5,000m cone"],
      sku: "XYZ-OL-003", rating: "4.7", reviews: "389"
    },
    4: {
      description: "The definitive 6-strand divisible cotton thread for counted cross-stitch, needlepoint, and surface embroidery. Rich color saturation achieved with OEKO-TEX certified dyes. Each strand splits cleanly for precise stitch coverage from single-strand delicacy to bold 6-strand fills.",
      specs: [["Fiber","100% Long-Staple Cotton"],["Strands","6 (divisible 1–6)"],["Length","8m / skein"],["Colorfastness","OEKO-TEX 100"],["Finish","Silky mercerized"],["Dye Lot","Tracked per batch"],["Standard","DMC-compatible numbering"]],
      care: ["Wash completed pieces on cold gentle cycle","Iron reverse side only","Keep skeins labeled for future matching","Store away from direct light to prevent fading"],
      colors: TINT_COLORS, colorNames: TINT_COLOR_NAMES,
      weights: ["8m skein","Pack of 6","Pack of 12"],
      sku: "XYZ-ME-004", rating: "4.9", reviews: "2,108"
    },
    5: {
      description: "A tightly twisted, non-divisible cotton thread with a signature pearl sheen that catches light beautifully. Ideal for pulled-thread work, hardanger, Brazilian embroidery, and knotted stitches where a uniform round thread is essential.",
      specs: [["Fiber","100% Egyptian Cotton"],["Twist","Non-divisible Z-twist"],["Sheen","High pearl luster"],["Length","50m / ball"],["Sizes Available","#3 / #5 / #8"],["Finish","Double mercerized"],["Wash Resistance","Colorfast to 60°C"]],
      care: ["Hand wash or machine cold, gentle","Do not twist thread while stitching","Iron embroidery face-down on a towel","Avoid bleach — may weaken fibers"],
      colors: TINT_COLORS, colorNames: TINT_COLOR_NAMES,
      weights: ["Size #3 · 50m","Size #5 · 50m","Size #8 · 50m"],
      sku: "XYZ-PC-005", rating: "4.8", reviews: "876"
    },
    6: {
      description: "High-gloss metallic thread in authentic gold, silver, copper, and specialty finishes. Engineered with a polyester core wrapped in metallic film for maximum sparkle without fraying. Runs reliably through machine and hand embroidery with a metallic needle.",
      specs: [["Fiber","Polyester core / Metallic film wrap"],["Finish","Mirror-polished metallic"],["Length","50m / spool"],["Needle","Metallic 80/12–90/14"],["Tension","Use lighter than standard"],["Ply","1-ply twisted"],["Machine Compatible","Yes — low speed"]],
      care: ["Use a metallic needle to prevent shredding","Lower machine tension 20–30% from standard","Sew at reduced speed","Store in sealed bag to prevent tarnishing"],
      colors: [], colorNames: [],
      weights: ["50m spool","150m spool"],
      sku: "XYZ-MT-006", rating: "4.3", reviews: "445"
    },
    7: {
      description: "Lightweight, breathable Pima cotton yarn with a soft matte finish — perfect for summer tops, beach cover-ups, baby garments, and market bags. The mercerized finish enhances color vibrancy and gives finished pieces a subtle sheen that washes beautifully.",
      specs: [["Fiber","100% Pima Cotton"],["Weight Class","DK (3)"],["Length","200m / 100g"],["Needle Size","US 4–6 (3.5–4mm)"],["Gauge","22 sts / 4″"],["Ply","4-ply mercerized"],["Wash","Machine washable cold"]],
      care: ["Machine wash cold, gentle cycle","Tumble dry low or lay flat","Do not bleach","Color-safe iron on low"],
      colors: [], colorNames: [],
      weights: ["100g","200g","500g"],
      sku: "XYZ-SC-007", rating: "4.6", reviews: "721"
    },
    8: {
      description: "A super-chunky recycled cotton ribbon yarn that's as versatile as it is sustainable. Knit or crochet baskets, tote bags, pouffes, and plant hangers — or use it as macramé cord for wall hangings. Zero-waste production from fabric mill offcuts.",
      specs: [["Fiber","95% Recycled Cotton / 5% Other"],["Weight Class","Super Bulky (6)"],["Format","15mm flat ribbon"],["Length","120m / 500g"],["Needle/Hook","US 13–17 (9–12mm)"],["Certification","GOTS Recycled"],["Origin","USA mill offcuts"]],
      care: ["Machine wash cold","Air dry flat — do not tumble dry","Do not iron ribbon yarn","Reshape while damp for best results"],
      colors: [], colorNames: [],
      weights: ["500g cone","1kg cone"],
      sku: "XYZ-TM-008", rating: "4.5", reviews: "334"
    },
    9: {
      description: "Ultra-fine 17.5-micron Merino from New Zealand high-country farms — the softest wool we carry. Superwash treated so it machine washes without felting. Ideal for cozy sweaters, hats, socks, and scarves with outstanding stitch definition for cables and colorwork.",
      specs: [["Fiber","100% Superwash Merino (17.5 micron)"],["Weight Class","Worsted (4)"],["Length","200m / 100g"],["Needle Size","US 7–9 (4.5–5.5mm)"],["Gauge","18–20 sts / 4″"],["Ply","4-ply"],["Origin","New Zealand / USA spun"]],
      care: ["Machine wash cold, wool cycle","Lay flat to dry — never tumble dry","Use wool detergent","Block after washing for best drape"],
      colors: [], colorNames: [],
      weights: ["100g","200g","400g"],
      sku: "XYZ-WM-009", rating: "4.9", reviews: "1,587"
    }
  };

  /* ── BODY LOCK (scroll fix) ── */
  var savedScrollY = 0;

  function lockBody() {
    // Measure scrollbar width to prevent layout shift
    var scrollbarW = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty("--scrollbar-w", scrollbarW + "px");
    savedScrollY = window.scrollY;
    document.body.classList.add("modal-open");
  }

  function unlockBody() {
    document.body.classList.remove("modal-open");
    document.documentElement.style.removeProperty("--scrollbar-w");
    window.scrollTo(0, savedScrollY);
  }

  /* ── PRODUCT DETAIL MODAL ── */
  var currentProductId = null;
  var pmQty = 1;
  var selectedColor = 0;

  function setProductModalTab(tab) {
    document.querySelectorAll(".pm-tab-btn").forEach(function (btn) {
      var active = btn.getAttribute("data-tab") === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".pm-tab-panel").forEach(function (panel) {
      var active = panel.id === "pm-tab-" + tab;
      panel.classList.toggle("hidden", !active);
      panel.setAttribute("aria-hidden", String(!active));
    });
  }

  function resetProductModalZoom() {
    var imgWrap = document.querySelector(".pm-img-main-wrap");
    var imgEl = document.getElementById("pm-img-main");
    if (imgWrap) imgWrap.classList.remove("zoomed");
    if (imgEl) imgEl.style.transformOrigin = "center center";
  }

  function openProductModal(id) {
    var p  = PRODUCTS[id];
    var pd = PRODUCT_DETAIL[id];
    if (!p || !pd) return;
    currentProductId = id;
    pmQty = 1;
    selectedColor = 0;

    // Fill basic info
    document.getElementById("pm-eyebrow").textContent = p.cat;
    document.getElementById("pm-name").textContent    = p.name;
    document.getElementById("pm-price").textContent   = fmt(p.price);
    document.getElementById("pm-sku").textContent     = "SKU: " + pd.sku;
    document.getElementById("pm-desc").textContent    = pd.description;
    document.getElementById("pm-rating").innerHTML    =
      '<span class="stars">★★★★★</span><span class="rating-count">(' + pd.reviews + ' reviews · ' + pd.rating + '/5)</span>';
    document.getElementById("pm-qty").textContent = "1";

    // Main image
    var mainImg = document.getElementById("pm-img-main");
    mainImg.src = p.img;
    mainImg.alt = p.name;
    mainImg.style.filter = "";

    // Color picker — solo para productos con hilo base verde (tint: true)
    var colorsSection = document.querySelector(".pm-colors");
    var swatchesEl    = document.getElementById("pm-swatches");
    var colorNameEl   = document.getElementById("pm-color-name");

    if (p.tint && pd.colors.length) {
      colorsSection.hidden = false;
      swatchesEl.innerHTML = pd.colors.map(function (hex, i) {
        return '<button class="pm-swatch" style="background:' + hex + '" aria-label="' + pd.colorNames[i] + '" data-color-idx="' + i + '"></button>';
      }).join("");
      if (colorNameEl) colorNameEl.textContent = "";

      swatchesEl.querySelectorAll(".pm-swatch").forEach(function (sw) {
        sw.addEventListener("click", function () {
          swatchesEl.querySelectorAll(".pm-swatch").forEach(function (s) { s.classList.remove("active"); });
          sw.classList.add("active");
          selectedColor = parseInt(sw.getAttribute("data-color-idx"), 10);
          if (colorNameEl) colorNameEl.textContent = pd.colorNames[selectedColor];
          mainImg.style.filter = BASE_FILTERS[pd.colors[selectedColor]] || "";
        });
      });
    } else {
      colorsSection.hidden = true;
    }

    // Weight options
    var weightsEl = document.getElementById("pm-weights");
    weightsEl.innerHTML = pd.weights.map(function (w, i) {
      return '<button class="pm-option-btn' + (i === 0 ? " active" : "") + '" data-weight="' + w + '">' + w + '</button>';
    }).join("");
    weightsEl.querySelectorAll(".pm-option-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        weightsEl.querySelectorAll(".pm-option-btn").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
      });
    });

    // Specs table
    var specsTable = document.getElementById("pm-specs-table");
    specsTable.innerHTML = pd.specs.map(function (row) {
      return "<tr><td>" + row[0] + "</td><td>" + row[1] + "</td></tr>";
    }).join("");

    // Care list
    var careList = document.getElementById("pm-care-list");
    careList.innerHTML = pd.care.map(function (c) { return "<li>" + c + "</li>"; }).join("");

    // Reset tabs
    setProductModalTab("specs");
    resetProductModalZoom();

    // Reset filtro al abrir cada producto
    var mainImgEl = document.getElementById("pm-img-main");
    if (mainImgEl) mainImgEl.style.filter = "";

    // Open
    var modal = document.getElementById("product-modal");
    var overlay = document.getElementById("product-modal-overlay");
    modal.scrollTop = 0;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    lockBody();
  }

  function closeProductModal() {
    var modal   = document.getElementById("product-modal");
    var overlay = document.getElementById("product-modal-overlay");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    resetProductModalZoom();
    setProductModalTab("specs");
    modal.scrollTop = 0;
    unlockBody();
  }

  function initProductModal() {
    var pmAdd = document.getElementById("pm-add-cart");
    if (!pmAdd) return;

    document.getElementById("pm-qty-dec").addEventListener("click", function () {
      if (pmQty > 1) { pmQty--; document.getElementById("pm-qty").textContent = pmQty; }
    });
    document.getElementById("pm-qty-inc").addEventListener("click", function () {
      pmQty++;
      document.getElementById("pm-qty").textContent = pmQty;
    });

    // Add to cart from modal
    pmAdd.addEventListener("click", function () {
      if (!currentProductId) return;
      addToCart(currentProductId, pmQty);
      var btn = this;
      btn.textContent = "✓ Added to Cart!";
      btn.style.background = "#10b981";
      setTimeout(function () {
        btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg> Add to Cart';
        btn.style.background = "";
      }, 1500);
    });

    // Zoom de lupa — sigue el cursor dentro de la imagen del modal
    var imgWrap = document.querySelector(".pm-img-main-wrap");
    var imgEl   = document.getElementById("pm-img-main");
    imgWrap.addEventListener("mousemove", function (e) {
      var r = imgWrap.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width)  * 100;
      var y = ((e.clientY - r.top)  / r.height) * 100;
      imgEl.style.transformOrigin = x + "% " + y + "%";
      imgWrap.classList.add("zoomed");
    });
    imgWrap.addEventListener("mouseleave", function () {
      imgWrap.classList.remove("zoomed");
      imgEl.style.transformOrigin = "center center";
    });

    // Wishlist toggle
    document.querySelector(".pm-wishlist").addEventListener("click", function () {
      this.classList.toggle("wishlisted");
    });

    // Tab switching
    document.querySelectorAll(".pm-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tab = btn.getAttribute("data-tab");
        setProductModalTab(tab);
        resetProductModalZoom();
      });
    });

    // Close button
    document.getElementById("product-modal-close").addEventListener("click", closeProductModal);
    document.getElementById("product-modal-overlay").addEventListener("click", closeProductModal);

    // Open on product card click (but not on the add-to-cart buttons)
    document.addEventListener("click", function (e) {
      if (e.target.closest(".btn-add-cart")) return;
      var card = e.target.closest(".product-card");
      if (!card) return;
      var id = card.getAttribute("data-id");
      if (id) openProductModal(id);
    });

    // Escape key closes
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (document.getElementById("product-modal").classList.contains("open")) closeProductModal();
      }
    });
  }

  /* ── DEMO BANNER ── */
  function initDemoBanner() {
    var banner = document.getElementById("demo-banner");
    var closeBtn = document.getElementById("demo-banner-close");
    if (!banner) return;

    if (sessionStorage.getItem("xyz-demo-banner-dismissed") === "1") {
      banner.classList.add("is-dismissed");
      banner.hidden = true;
      return;
    }

    banner.hidden = false;
    setTimeout(function () {
      document.body.classList.add("has-demo-banner");
      requestAnimationFrame(function () {
        banner.classList.add("is-visible");
      });
    }, 1200);

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        banner.classList.remove("is-visible");
        document.body.classList.remove("has-demo-banner");
        sessionStorage.setItem("xyz-demo-banner-dismissed", "1");
        setTimeout(function () {
          banner.classList.add("is-dismissed");
          banner.hidden = true;
        }, 400);
      });
    }
  }

  /* ── ABOUT TIMELINE ── */
  function initAboutTimeline() {
    var items = document.querySelectorAll(".timeline-item");
    if (!items.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });

    items.forEach(function (item, i) {
      item.style.transitionDelay = i * 0.12 + "s";
      io.observe(item);
    });
  }

  /* ── TESTIMONIALS CAROUSEL ── */
  function initTestimonialsCarousel() {
    var carousel = document.getElementById("testimonials-carousel");
    var track = document.getElementById("testimonials-track");
    var dotsEl = document.getElementById("testimonials-dots");
    var prevBtn = document.getElementById("testimonials-prev");
    var nextBtn = document.getElementById("testimonials-next");
    if (!carousel || !track || !dotsEl) return;

    var slides = track.querySelectorAll(".testimonial-slide");
    var total = slides.length;
    if (total < 2) return;

    var index = 0;
    var timer = null;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var autoplayMs = 5500;

    function goTo(i) {
      index = (i + total) % total;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dotsEl.querySelectorAll(".testimonials-dot").forEach(function (dot, di) {
        dot.classList.toggle("active", di === index);
        dot.setAttribute("aria-selected", String(di === index));
      });
    }

    slides.forEach(function (_, si) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "testimonials-dot" + (si === 0 ? " active" : "");
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Review " + (si + 1));
      dot.setAttribute("aria-selected", String(si === 0));
      dot.addEventListener("click", function () {
        goTo(si);
        restartAutoplay();
      });
      dotsEl.appendChild(dot);
    });

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); restartAutoplay(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { next(); restartAutoplay(); });

    function startAutoplay() {
      if (reduced) return;
      stopAutoplay();
      carousel.classList.remove("is-paused");
      timer = setInterval(next, autoplayMs);
    }

    function stopAutoplay() {
      if (timer) clearInterval(timer);
      timer = null;
      carousel.classList.add("is-paused");
    }

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", startAutoplay);

    var touchStartX = 0;
    carousel.addEventListener("touchstart", function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    carousel.addEventListener("touchend", function (e) {
      var diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) < 40) return;
      if (diff < 0) next(); else prev();
      restartAutoplay();
    }, { passive: true });

    startAutoplay();
  }

  /* ── HASH SCROLL (home anchors) ── */
  function initHashScroll() {
    var hash = window.location.hash;
    if (!hash || hash === "#") return;
    var id = hash.slice(1);
    setTimeout(function () { scrollToSection(id); }, 600);
  }

  /* ── BOOT ── */
  function boot() {
    safe(loadCart, "loadCart");
    safe(initDemoBanner, "demoBanner");

    var page = getCurrentPage();
    safe(initSplash, "splash");

    safe(injectSpinStyle, "spin");
    safe(initNav, "nav");
    safe(initReveals, "reveals");
    safe(updateCartBadge, "cartBadge");
    safe(initCart, "cart");
    safe(initCheckout, "checkout");
    safe(initSearch, "search");

    if (page === "shop") {
      safe(initFilters, "filters");
      safe(initProductModal, "productModal");
      safe(initUrlParams, "urlParams");
    }
    if (page === "about") {
      safe(initCountUp, "countup");
      safe(initAboutTimeline, "aboutTimeline");
    }
    if (page === "home") {
      safe(initCountUp, "countup");
      safe(initHeroParallax, "parallax");
      safe(initTestimonialsCarousel, "testimonials");
      safe(initNewsletter, "newsletter");
      safe(initHashScroll, "hashScroll");
    }
  }

  function startApp() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }

  if (document.getElementById("shell-top")) {
    document.addEventListener("shell-ready", startApp, { once: true });
  } else {
    startApp();
  }

})();
