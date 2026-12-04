/* ==========================================================================
   SOLIS Storefront — Lightweight Vanilla JS (Zero Build Step for GitHub Pages)
   ========================================================================== */

(() => {
  const FREE_SHIPPING_THRESHOLD = 75;
  const STORAGE_KEY = "solis_cart_v1";

  let cart = loadCart();
  let activeCategory = "all";
  let searchQuery = "";

  // DOM Elements
  const productsGrid = document.getElementById("productsGrid");
  const productCards = Array.from(document.querySelectorAll(".product-card"));
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const collectionLinks = Array.from(document.querySelectorAll("[data-jump-category]"));

  const searchToggle = document.getElementById("searchToggle");
  const searchPanel = document.getElementById("searchPanel");
  const searchInput = document.getElementById("searchInput");

  const mobileMenuToggle = document.getElementById("mobileMenuToggle");
  const mainNav = document.getElementById("mainNav");

  const cartToggle = document.getElementById("cartToggle");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartDrawer = document.getElementById("cartDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const cartCountEl = document.getElementById("cartCount");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const shippingMessageEl = document.getElementById("shippingMessage");
  const shippingFillEl = document.getElementById("shippingFill");
  const checkoutBtn = document.getElementById("checkoutBtn");

  const newsletterForm = document.getElementById("newsletterForm");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  /* --------------------------------------------------------------------------
     Cart Persistence & Rendering
     -------------------------------------------------------------------------- */
  function loadCart() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function openCart() {
    cartDrawer.classList.add("is-open");
    drawerBackdrop.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    cartDrawer.classList.remove("is-open");
    drawerBackdrop.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function addToCart(item) {
    const existing = cart.find(
      (entry) => entry.id === item.id && entry.color === item.color
    );
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    saveCart();
    renderCart();
    showToast(`Added ${item.name} (${item.color}) to bag`);
  }

  function updateItemQty(index, delta) {
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
    renderCart();
  }

  function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.textContent = String(totalCount);
    cartSubtotalEl.textContent = `$${subtotal.toLocaleString()}`;

    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
    shippingFillEl.style.width = `${progressPct}%`;

    if (subtotal === 0) {
      shippingMessageEl.innerHTML = `Add <strong>$${FREE_SHIPPING_THRESHOLD}</strong> for complimentary express shipping.`;
    } else if (remaining > 0) {
      shippingMessageEl.innerHTML = `You are <strong>$${remaining}</strong> away from free express shipping.`;
    } else {
      shippingMessageEl.innerHTML = `<strong>Unlocked!</strong> Complimentary carbon-neutral express shipping.`;
    }

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <p>Your bag is currently empty.</p>
          <p style="margin-top: 8px; font-size: 0.85rem;">Explore our signature lamps, keyboards, and ceramics to get started.</p>
        </div>
      `;
      return;
    }

    cartItemsContainer.innerHTML = cart
      .map(
        (item, index) => `
        <div class="cart-item">
          <img class="cart-item-img" src="${item.img}" alt="${item.name}">
          <div>
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-meta">${item.color} · $${item.price}</div>
            <div class="cart-item-actions">
              <div class="qty-control">
                <button class="qty-btn" type="button" data-action="dec" data-index="${index}" aria-label="Decrease quantity">−</button>
                <span class="qty-val">${item.qty}</span>
                <button class="qty-btn" type="button" data-action="inc" data-index="${index}" aria-label="Increase quantity">+</button>
              </div>
              <button class="remove-btn" type="button" data-action="remove" data-index="${index}">Remove</button>
            </div>
          </div>
        </div>
      `
      )
      .join("");
  }

  /* --------------------------------------------------------------------------
     Filtering & Search
     -------------------------------------------------------------------------- */
  function applyFilters() {
    const query = searchQuery.trim().toLowerCase();
    let visibleCount = 0;

    productCards.forEach((card) => {
      const category = card.dataset.category || "";
      const name = (card.dataset.name || "").toLowerCase();
      const desc = (card.querySelector(".product-desc")?.textContent || "").toLowerCase();

      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const matchesQuery = !query || name.includes(query) || desc.includes(query) || category.includes(query);

      const isVisible = matchesCategory && matchesQuery;
      card.classList.toggle("is-hidden", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    // Show friendly empty search notice if needed
    let emptyNotice = document.getElementById("emptySearchNotice");
    if (visibleCount === 0) {
      if (!emptyNotice) {
        emptyNotice = document.createElement("p");
        emptyNotice.id = "emptySearchNotice";
        emptyNotice.style.gridColumn = "1 / -1";
        emptyNotice.style.padding = "32px";
        emptyNotice.style.textAlign = "center";
        emptyNotice.style.color = "var(--ink-secondary)";
        productsGrid.appendChild(emptyNotice);
      }
      emptyNotice.textContent = `No objects found matching "${searchQuery}". Try another keyword or clear filters.`;
    } else if (emptyNotice) {
      emptyNotice.remove();
    }
  }

  function setCategory(category) {
    activeCategory = category;
    filterPills.forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.filter === category);
    });
    applyFilters();
  }

  /* --------------------------------------------------------------------------
     Event Listeners
     -------------------------------------------------------------------------- */
  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      setCategory(pill.dataset.filter || "all");
    });
  });

  collectionLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetCat = link.dataset.jumpCategory;
      if (targetCat) setCategory(targetCat);
    });
  });

  // Product Card Swatches & Quick Add
  productCards.forEach((card) => {
    const swatches = Array.from(card.querySelectorAll(".swatch-btn"));
    swatches.forEach((swatch) => {
      swatch.addEventListener("click", () => {
        swatches.forEach((s) => s.classList.remove("is-selected"));
        swatch.classList.add("is-selected");
      });
    });

    const quickAddBtn = card.querySelector(".product-quick-add");
    if (quickAddBtn) {
      quickAddBtn.addEventListener("click", () => {
        const selectedSwatch = card.querySelector(".swatch-btn.is-selected");
        addToCart({
          id: card.dataset.id,
          name: card.dataset.name,
          price: Number(card.dataset.price),
          img: card.dataset.img,
          color: selectedSwatch ? selectedSwatch.dataset.color : "Standard",
        });
        openCart();
      });
    }
  });

  // Cart Drawer Events
  cartToggle.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  drawerBackdrop.addEventListener("click", closeCart);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) {
      closeCart();
    }
  });

  cartItemsContainer.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const index = Number(target.dataset.index);
    const action = target.dataset.action;

    if (action === "inc") updateItemQty(index, 1);
    if (action === "dec") updateItemQty(index, -1);
    if (action === "remove") removeItem(index);
  });

  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("Your bag is empty — add an item first.");
      return;
    }
    cart = [];
    saveCart();
    renderCart();
    closeCart();
    showToast("Demo order placed! Thank you for shopping with SOLIS.");
  });

  // Search Toggle
  searchToggle.addEventListener("click", () => {
    const isOpen = searchPanel.classList.toggle("is-open");
    searchToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      searchInput.focus();
    } else {
      searchInput.value = "";
      searchQuery = "";
      applyFilters();
    }
  });

  searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    applyFilters();
  });

  // Mobile Menu
  mobileMenuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      mobileMenuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Newsletter
  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = document.getElementById("newsletterEmail");
    if (emailInput && emailInput.value) {
      showToast(`Subscribed ${emailInput.value} — welcome to SOLIS!`);
      emailInput.value = "";
    }
  });

  // Initialize
  renderCart();
})();
