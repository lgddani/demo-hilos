/* ============================================================
   Empresa XYZ — main.js (IIFE, no ES modules)
   ============================================================ */
(function () {
  "use strict";

  /* ── PRODUCT DATA ── */
  var PRODUCTS = {
    1: { name: "High Resistance Thread",     price: 16.99, img: "images/products/Sewing%20and%20Dressmaking/high-resistance.png",    cat: "Sewing · 500m",      tint: true  },
    2: { name: "Universal Sewing Thread",    price: 8.99,  img: "images/products/Sewing%20and%20Dressmaking/universal-thread.png",   cat: "Sewing · 300m",      tint: true  },
    3: { name: "Overlocker Yarn",            price: 12.99, img: "images/products/Sewing%20and%20Dressmaking/yarn-for-verlocker.png", cat: "Sewing · 1000m",     tint: true  },
    4: { name: "Mouliné Embroidery Thread",  price: 4.99,  img: "images/products/Embroidery%20and%20Crafts/mouline-thread.png",      cat: "Embroidery · 8m",    tint: true  },
    5: { name: "Perle Cotton Thread",        price: 6.99,  img: "images/products/Embroidery%20and%20Crafts/perle-thread.png",        cat: "Embroidery · 50m",   tint: true  },
    6: { name: "Metallic Embroidery Thread", price: 9.99,  img: "images/products/Embroidery%20and%20Crafts/metallic-threads.png",    cat: "Embroidery · 50m",   tint: false },
    7: { name: "Summer Cotton Yarn",         price: 18.99, img: "images/products/Knitting%20and%20Crochet/summer-cotton.png",         cat: "Knitting · 100g",    tint: false },
    8: { name: "T-Shirt & Macramé Yarn",     price: 22.99, img: "images/products/Knitting%20and%20Crochet/trapillo-and-macrame.png", cat: "Knitting · 500g",    tint: false },
    9: { name: "Winter Merino Wool",         price: 28.99, img: "images/products/Knitting%20and%20Crochet/winter-wool.png",           cat: "Knitting · 100g",    tint: false },
  };

  /* ── CART STATE ── */
  var cart = {}; // { id: qty }
  var checkoutData = { shipping: 0, couponApplied: false, shippingMethod: "standard", email: "" };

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
    var hide = function () { splash.classList.add("is-out"); };
    if (document.readyState === "complete") {
      setTimeout(hide, 600);
    } else {
      window.addEventListener("load", function () { setTimeout(hide, 400); });
    }
    setTimeout(hide, 3800);
  }

  /* ── NAV ── */
  function initNav() {
    var nav = document.getElementById("nav");
    var hamburger = document.getElementById("hamburger");
    var navLinks = document.getElementById("nav-links");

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
        top: el.getBoundingClientRect().top + window.scrollY - 80,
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

  /* ── PRODUCT FILTERS ── */
  function initFilters() {
    var tabs = document.querySelectorAll(".filter-tab");
    var cards = document.querySelectorAll(".product-card");

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        var filter = tab.getAttribute("data-filter");
        cards.forEach(function (card) {
          var cat = card.getAttribute("data-category");
          var show = filter === "all" || cat === filter;
          card.classList.toggle("hidden-filter", !show);
        });
      });
    });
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

  function renderCartItems() {
    var body = document.getElementById("cart-body");
    var itemsList = document.getElementById("cart-items");
    var emptyEl = document.getElementById("cart-empty");
    var footerEl = document.getElementById("cart-footer");
    var labelEl = document.getElementById("cart-count-label");
    var subtotalEl = document.getElementById("cart-subtotal");
    var shippingNote = document.getElementById("shipping-note");
    var diffEl = document.getElementById("free-shipping-diff");

    if (!itemsList) return;
    var count = cartCount();

    if (labelEl) labelEl.textContent = "(" + count + " item" + (count !== 1 ? "s" : "") + ")";

    if (count === 0) {
      emptyEl && (emptyEl.hidden = false);
      itemsList.innerHTML = "";
      if (footerEl) footerEl.hidden = true;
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
        + '<button class="qty-btn" data-action="dec" data-id="' + id + '" aria-label="Decrease quantity">−</button>'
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
    if (total >= FREE_THRESHOLD) {
      if (shippingNote) shippingNote.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M5 12a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2M5 12a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2"/></svg> <span>🎉 You qualify for <strong>free shipping</strong>!</span>';
    } else {
      var diff = (FREE_THRESHOLD - total).toFixed(2);
      if (diffEl) diffEl.textContent = diff;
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
        renderCartItems();
      });
    });

    itemsList.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-remove");
        delete cart[id];
        updateCartBadge();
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

  function addToCart(id) {
    if (!PRODUCTS[id]) return;
    cart[id] = (cart[id] || 0) + 1;
    updateCartBadge();
    // Flash the button
    var btns = document.querySelectorAll('[data-id="' + id + '"].btn-add-cart, [data-id="' + id + '"].quick-add');
    btns.forEach(function (btn) {
      btn.classList.add("adding");
      var prev = btn.textContent;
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
      var btn = e.target.closest(".btn-add-cart, .quick-add");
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
    [1,2,3,4].forEach(function (i) {
      var panel = document.getElementById("step-" + i);
      if (panel) panel.classList.toggle("hidden", i !== n);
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
    if (pDisc) pDisc.textContent = "−" + fmt(discount);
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
        renderCartItems();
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
    document.querySelectorAll(".pm-tab-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === "specs");
      btn.setAttribute("aria-selected", String(btn.getAttribute("data-tab") === "specs"));
    });
    document.querySelectorAll(".pm-tab-panel").forEach(function (panel) {
      panel.classList.toggle("hidden", panel.id !== "pm-tab-specs");
    });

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
    unlockBody();
  }

  function initProductModal() {
    // Qty controls
    document.getElementById("pm-qty-dec").addEventListener("click", function () {
      if (pmQty > 1) { pmQty--; document.getElementById("pm-qty").textContent = pmQty; }
    });
    document.getElementById("pm-qty-inc").addEventListener("click", function () {
      pmQty++;
      document.getElementById("pm-qty").textContent = pmQty;
    });

    // Add to cart from modal
    document.getElementById("pm-add-cart").addEventListener("click", function () {
      if (!currentProductId) return;
      for (var i = 0; i < pmQty; i++) addToCart(currentProductId);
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
        document.querySelectorAll(".pm-tab-btn").forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        document.querySelectorAll(".pm-tab-panel").forEach(function (panel) {
          panel.classList.toggle("hidden", panel.id !== "pm-tab-" + tab);
        });
      });
    });

    // Close button
    document.getElementById("product-modal-close").addEventListener("click", closeProductModal);
    document.getElementById("product-modal-overlay").addEventListener("click", closeProductModal);

    // Open on product card click (but not on the add-to-cart buttons)
    document.addEventListener("click", function (e) {
      if (e.target.closest(".btn-add-cart") || e.target.closest(".quick-add")) return;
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

  /* ── BOOT ── */
  function boot() {
    safe(initSplash, "splash");
    safe(injectSpinStyle, "spin");
    safe(initNav, "nav");
    safe(initReveals, "reveals");
    safe(initCountUp, "countup");
    safe(initFilters, "filters");
    safe(initCart, "cart");
    safe(initCheckout, "checkout");
    safe(initNewsletter, "newsletter");
    safe(initHeroParallax, "parallax");
    safe(initProductModal, "productModal");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

})();
