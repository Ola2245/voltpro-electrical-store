/* =====================================================
   VOLTPRO main.js  |  Steps 1 to 5
   Products and services are READ from index.html
   ===================================================== */

// ================= STEP 1: MOBILE MENU =================
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.textContent = isOpen ? "✕" : "☰";
});

// Close the menu when a link is clicked
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});

// ================= STEP 2: ACTIVE MENU LINK =================
const navLinks = document.querySelectorAll(".main-nav a");
const trackedSections = document.querySelectorAll("[data-nav]");

function setActiveLink(name) {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === "#" + name;
    link.classList.toggle("active", isActive);
  });
}

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setActiveLink(entry.target.dataset.nav);
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);

trackedSections.forEach((section) => sectionObserver.observe(section));
setActiveLink("home");

// ================= SHARED HELPERS =================
const toast = document.getElementById("toast");
let toastTimer;

function formatPrice(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// ================= STEP 3: SHOP (reads the HTML cards) =================
const categoryNames = {
  "hand-tools": "Hand Tools",
  "power-tools": "Power Tools",
  "cables-wires": "Cables & Wires",
  "switches-sockets": "Switches & Sockets",
  "lighting": "Lighting",
  "circuit-protection": "Circuit Protection",
  "testing-tools": "Testing & Measuring",
  "safety-gear": "Safety Gear"
};

// ---------- Grab page elements ----------
const productGrid = document.getElementById("productGrid");
const resultCount = document.getElementById("resultCount");
const noResults = document.getElementById("noResults");
const searchInput = document.getElementById("searchInput");
const searchForm = document.getElementById("shopSearchForm");
const filterButtons = document.querySelectorAll(".filter-btn");
const categoryCards = document.querySelectorAll(".category-card");
const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");

// ---------- Build the product list from your HTML ----------
const products = Array.from(productGrid.querySelectorAll(".product-item")).map((item) => ({
  id: Number(item.dataset.id),
  name: item.querySelector("h3").textContent.trim(),
  category: item.dataset.category,
  price: Number(item.dataset.price),
  image: item.querySelector("img").getAttribute("src"),
  desc: item.querySelector(".product-desc").textContent.trim(),
  element: item
}));

// ---------- State ----------
let currentFilter = "all";
let searchTerm = "";
let cart = loadCart();

// ---------- Cart data ----------
function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("voltproCart")) || [];
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("voltproCart", JSON.stringify(cart));
  } catch (error) {
    // Storage unavailable: the cart still works until the page is refreshed
  }
}

function getCartItemCount() {
  return cart.reduce((total, item) => total + item.qty, 0);
}

function updateCartCount() {
  cartCount.textContent = getCartItemCount();
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth;
  cartCount.classList.add("bump");
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  saveCart();
  updateCartCount();
  renderCart();
  showToast(product.name + " added to cart");
}

// ---------- Filter and search (shows or hides your HTML cards) ----------
function filterProducts() {
  const term = searchTerm.trim().toLowerCase();
  let visibleCount = 0;

  products.forEach((product) => {
    const matchesCategory = currentFilter === "all" || product.category === currentFilter;
    const matchesSearch =
      product.name.toLowerCase().includes(term) ||
      product.desc.toLowerCase().includes(term);
    const show = matchesCategory && matchesSearch;

    product.element.hidden = !show;
    if (show) visibleCount++;
  });

  const label = currentFilter === "all" ? "all categories" : categoryNames[currentFilter];
  resultCount.textContent = "Showing " + visibleCount + " product(s) in " + label;
  noResults.hidden = visibleCount > 0;
}

function setFilter(filter) {
  currentFilter = filter;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  });

  filterProducts();
}

// ---------- Shop events ----------
// 1. Filter buttons
filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

// 2. Category cards from the top of the page
categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    searchInput.value = "";
    searchTerm = "";
    setFilter(card.dataset.category);
  });
});

// 3. Search box (updates while typing)
searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  filterProducts();
});

// 4. Stop the search form from reloading the page
searchForm.addEventListener("submit", (event) => event.preventDefault());

// 5. Add to Cart buttons (one listener for all products)
productGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-btn");
  if (!button) return;

  addToCart(Number(button.dataset.id));

  button.textContent = "Added ✓";
  button.classList.add("added");
  setTimeout(() => {
    button.textContent = "Add to Cart";
    button.classList.remove("added");
  }, 1200);
});

// ---------- Shop start ----------
cartCount.textContent = getCartItemCount();
setFilter("all");

// ================= STEP 4: CART DRAWER =================
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const cartClose = document.getElementById("cartClose");
const cartItemsList = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const cartTotal = document.getElementById("cartTotal");
const drawerCount = document.getElementById("drawerCount");
const checkoutBtn = document.getElementById("checkoutBtn");
const clearCartBtn = document.getElementById("clearCartBtn");
const drawerShopLinks = cartDrawer.querySelectorAll('a[href="#shop"]');

function getProduct(id) {
  return products.find((product) => product.id === id);
}

function getCartTotal() {
  return cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return product ? sum + product.price * item.qty : sum;
  }, 0);
}

function syncCart() {
  saveCart();
  cartCount.textContent = getCartItemCount();
  renderCart();
}

// ---------- Open and close ----------
// The parts of the page that should be unreachable while the cart is open
const pageParts = [
  document.querySelector(".site-header"),
  document.querySelector("main"),
  document.querySelector(".site-footer"),
  document.getElementById("backToTop")
];

function setPageInert(isInert) {
  pageParts.forEach((part) => {
    if (part) part.inert = isInert;
  });
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  setPageInert(true);
  cartClose.focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  setPageInert(false);
  cartBtn.focus({ preventScroll: true });
}

// ---------- Show the cart ----------
function renderCart() {
  const lines = cart
    .map((item) => ({ product: getProduct(item.id), qty: item.qty }))
    .filter((line) => line.product);

  const isEmpty = lines.length === 0;

  drawerCount.textContent = "(" + getCartItemCount() + ")";
  cartTotal.textContent = formatPrice(getCartTotal());
  cartEmpty.hidden = !isEmpty;
  cartItemsList.hidden = isEmpty;
  cartFooter.hidden = isEmpty;

  cartItemsList.innerHTML = lines
    .map(
      ({ product, qty }) => `
      <li class="cart-item">
        <img class="cart-item-img" src="${escapeHtml(product.image)}" alt="" width="56" height="56">
        <article class="cart-item-info">
          <h3>${escapeHtml(product.name)}</h3>
          <p class="cart-item-price">${formatPrice(product.price)} each</p>
          <p class="qty-controls">
            <button type="button" data-action="decrease" data-id="${product.id}" aria-label="Decrease quantity of ${escapeHtml(product.name)}" ${qty === 1 ? "disabled" : ""}>−</button>
            <output aria-label="Quantity">${qty}</output>
            <button type="button" data-action="increase" data-id="${product.id}" aria-label="Increase quantity of ${escapeHtml(product.name)}">+</button>
          </p>
        </article>
        <footer class="cart-item-side">
          <strong>${formatPrice(product.price * qty)}</strong>
          <button type="button" class="remove-btn" data-action="remove" data-id="${product.id}" aria-label="Remove ${escapeHtml(product.name)} from cart">Remove</button>
        </footer>
      </li>`
    )
    .join("");
}

// ---------- Change the cart ----------
function changeQty(id, change) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;

  item.qty += change;
  if (item.qty < 1) {
    cart = cart.filter((entry) => entry.id !== id);
  }
  syncCart();
}

function removeItem(id) {
  const product = getProduct(id);
  cart = cart.filter((entry) => entry.id !== id);
  syncCart();
  if (product) showToast(product.name + " removed");
}

function clearCart() {
  cart = [];
  syncCart();
  showToast("Cart cleared");
}

// ---------- Cart events ----------
cartBtn.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) {
    closeCart();
  }
});

drawerShopLinks.forEach((link) => link.addEventListener("click", closeCart));

cartItemsList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "increase") changeQty(id, 1);
  if (action === "decrease") changeQty(id, -1);
  if (action === "remove") removeItem(id);

  // Keep keyboard focus on the same kind of button after the list redraws
  const sameButton = cartItemsList.querySelector(
    'button[data-action="' + action + '"][data-id="' + id + '"]'
  );
  const fallback = cartItemsList.querySelector(
    'button[data-action="increase"][data-id="' + id + '"]'
  );
  const target = sameButton && !sameButton.disabled ? sameButton : fallback;
  if (target) target.focus();
});

clearCartBtn.addEventListener("click", () => {
  if (confirm("Remove all items from your cart?")) {
    clearCart();
  }
});

// Temporary message until Step 7
checkoutBtn.addEventListener("click", () => {
  closeCart();
  startOrderCheckout();
});

// ---------- Cart start ----------
cart = cart.filter((item) => getProduct(item.id));
cartCount.textContent = getCartItemCount();
renderCart();

// ================= STEP 5: SERVICES & TECHNICIANS =================
const roleLabels = {
  technician: "Technician",
  apprentice: "Apprentice"
};

// ---------- Grab elements ----------
const serviceGrid = document.getElementById("serviceGrid");
const techGrid = document.getElementById("techGrid");
const techCount = document.getElementById("techCount");
const techFilterButtons = document.querySelectorAll(".tech-filter-btn");
const selectionSummary = document.getElementById("selectionSummary");
const clearSelectionBtn = document.getElementById("clearSelection");

// ---------- Build the service list from your HTML ----------
const services = Array.from(serviceGrid.querySelectorAll(".service-item")).map((item) => {
  const pillTexts = Array.from(item.querySelectorAll(".mode-list li")).map((pill) =>
    pill.textContent.toLowerCase()
  );
  const modes = [];
  if (pillTexts.some((text) => text.includes("pick-up"))) modes.push("pickup");
  if (pillTexts.some((text) => text.includes("home"))) modes.push("home");

  return {
    id: Number(item.dataset.serviceId),
    name: item.querySelector("h3").textContent.trim(),
    price: Number(item.querySelector(".service-price strong").textContent.replace(/[^\d]/g, "")),
    modes: modes
  };
});

// ---------- Technicians (still generated here) ----------
// To add a technician or apprentice, copy one line, give it a new unique id,
// and list the service ids they can handle.
const technicians = [
  { id: 1, name: "Chinedu Okafor", role: "technician", experience: 9, services: [1, 2], available: true },
  { id: 2, name: "Aisha Bello", role: "technician", experience: 6, services: [3, 7], available: true },
  { id: 3, name: "Tunde Adeyemi", role: "technician", experience: 12, services: [6, 8], available: true },
  { id: 4, name: "Grace Eze", role: "technician", experience: 5, services: [4], available: true },
  { id: 5, name: "Ibrahim Musa", role: "technician", experience: 4, services: [5, 7], available: false },
  { id: 6, name: "Emeka Nwosu", role: "apprentice", experience: 1, services: [1, 2], available: true },
  { id: 7, name: "Funke Alade", role: "apprentice", experience: 1, services: [3], available: true },
  { id: 8, name: "Samuel Johnson", role: "apprentice", experience: 2, services: [8], available: true },
  { id: 9, name: "Blessing Udo", role: "apprentice", experience: 1, services: [4], available: false },
  { id: 10, name: "Yusuf Garba", role: "apprentice", experience: 2, services: [6], available: true }
];

// ---------- State ----------
let currentRole = "all";
let bookingDraft = loadDraft();

// ---------- Helpers ----------
function getService(id) {
  return services.find((service) => service.id === id);
}

function getTechnician(id) {
  return technicians.find((tech) => tech.id === id);
}

function loadDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem("voltproBooking"));
    if (saved && typeof saved === "object") {
      return { serviceId: saved.serviceId || null, technicianId: saved.technicianId || null };
    }
  } catch (error) {
    // Ignore broken or blocked storage and start fresh
  }
  return { serviceId: null, technicianId: null };
}

function saveDraft() {
  try {
    localStorage.setItem("voltproBooking", JSON.stringify(bookingDraft));
  } catch (error) {
    // Storage unavailable: the choice still works until the page is refreshed
  }
}

// ---------- Show technicians ----------
function renderTechnicians() {
  const visible = technicians.filter(
    (tech) => currentRole === "all" || tech.role === currentRole
  );

  techGrid.innerHTML = visible
    .map((tech) => {
      const initials = tech.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2);
      const firstName = tech.name.split(" ")[0];
      const specialties = tech.services
        .map((id) => getService(id))
        .filter(Boolean)
        .map((service) => `<li>${escapeHtml(service.name)}</li>`)
        .join("");
      const years = tech.experience + " yr" + (tech.experience === 1 ? "" : "s") + " experience";

      const action = tech.available
        ? `<a href="#book" class="btn btn-primary btn-small book-tech-btn" data-tech-id="${tech.id}">Book ${firstName}</a>`
        : `<button type="button" class="btn btn-small btn-disabled" disabled>Fully booked</button>`;

      return `
      <li>
        <article class="tech-card">
          <header class="tech-header">
            <span class="avatar" aria-hidden="true">${initials}</span>
            <hgroup>
              <h3>${tech.name}</h3>
              <p class="tech-role">${roleLabels[tech.role]}</p>
            </hgroup>
            <p class="status ${tech.available ? "available" : "busy"}">${tech.available ? "Available" : "Fully booked"}</p>
          </header>
          <p class="tech-meta">${years}</p>
          <ul class="mode-list" aria-label="Specialties">${specialties}</ul>
          ${tech.role === "apprentice" ? `<p class="supervised">Works under a senior technician's supervision.</p>` : ""}
          <footer class="tech-footer">${action}</footer>
        </article>
      </li>`;
    })
    .join("");

  const label = currentRole === "all" ? "technicians and apprentices" : roleLabels[currentRole].toLowerCase() + "s";
  techCount.textContent = "Showing " + visible.length + " " + label;
}

function setRole(role) {
  currentRole = role;

  techFilterButtons.forEach((button) => {
    const isActive = button.dataset.role === role;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  });

  renderTechnicians();
}

// ---------- Booking selection ----------
function renderSelection() {
  const service = getService(bookingDraft.serviceId);
  const tech = getTechnician(bookingDraft.technicianId);

  clearSelectionBtn.hidden = !(service || tech);

  if (!service && !tech) {
    selectionSummary.textContent = "Nothing selected yet. Choose a service or technician above, or pick them in the form below.";
  } else {
    selectionSummary.textContent =
      "Service: " + (service ? service.name : "not chosen yet") +
      "  |  Technician: " + (tech ? tech.name : "any available technician");
  }

  // Tell the booking form (Step 6) that the choice changed
  document.dispatchEvent(new CustomEvent("draftchange"));
}

function selectService(id) {
  const service = getService(id);
  if (!service) return;

  bookingDraft.serviceId = id;

  const tech = getTechnician(bookingDraft.technicianId);
  if (tech && !tech.services.includes(id)) {
    bookingDraft.technicianId = null;
    showToast(service.name + " selected. Previous technician cleared, as they don't handle this service.");
  } else {
    showToast(service.name + " selected");
  }

  saveDraft();
  renderSelection();
}

function selectTechnician(id) {
  const tech = getTechnician(id);
  if (!tech) return;

  bookingDraft.technicianId = id;

  if (bookingDraft.serviceId && !tech.services.includes(bookingDraft.serviceId)) {
    bookingDraft.serviceId = null;
    showToast(tech.name + " selected. Previous service cleared, as they don't handle it.");
  } else {
    showToast(tech.name + " selected");
  }

  saveDraft();
  renderSelection();
}

function clearSelection() {
  bookingDraft = { serviceId: null, technicianId: null };
  saveDraft();
  renderSelection();
  showToast("Selection cleared");
}

// ---------- Services and technicians events ----------
// 1. Book Now buttons on service cards (these are in your HTML)
serviceGrid.addEventListener("click", (event) => {
  const link = event.target.closest(".book-service-btn");
  if (!link) return;
  selectService(Number(link.dataset.serviceId));
});

// 2. Book buttons on technician cards
techGrid.addEventListener("click", (event) => {
  const link = event.target.closest(".book-tech-btn");
  if (!link) return;
  selectTechnician(Number(link.dataset.techId));
});

// 3. Technician filter buttons
techFilterButtons.forEach((button) => {
  button.addEventListener("click", () => setRole(button.dataset.role));
});

// 4. Clear selection
clearSelectionBtn.addEventListener("click", clearSelection);

// ---------- Services and technicians start ----------
if (!getService(bookingDraft.serviceId)) bookingDraft.serviceId = null;
if (!getTechnician(bookingDraft.technicianId)) bookingDraft.technicianId = null;

setRole("all");
renderSelection();

// ================= IMAGE SAFETY NET =================
// If an image file is missing or misnamed, show a neutral placeholder
// instead of a broken-image icon.
const fallbackImage =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">' +
      '<rect width="600" height="450" fill="#e8efff"/>' +
      '<text x="300" y="235" font-family="Arial, sans-serif" font-size="28" text-anchor="middle" fill="#0b3d91">Image coming soon</text>' +
    "</svg>"
  );

function useFallback(img) {
  if (img.dataset.fallbackApplied === "true") return;
  img.dataset.fallbackApplied = "true";
  img.dataset.originalSrc = img.getAttribute("src") || "";
  img.src = fallbackImage;
}

// Catches images that fail AFTER this script has loaded
document.addEventListener(
  "error",
  (event) => {
    if (event.target instanceof HTMLImageElement) {
      useFallback(event.target);
    }
  },
  true
);

// Catches images that had ALREADY failed before this script ran
document.querySelectorAll("img").forEach((img) => {
  if (img.complete && img.naturalWidth === 0) {
    useFallback(img);
  }
});

// ================= STEP 6: BOOKING FORM =================

// ---------- Grab elements ----------
const bookingForm = document.getElementById("bookingForm");
const bookService = document.getElementById("bookService");
const bookTech = document.getElementById("bookTech");
const serviceHint = document.getElementById("serviceHint");
const modeInputs = bookingForm.querySelectorAll('input[name="mode"]');
const addressSet = document.getElementById("addressSet");
const addressLegend = document.getElementById("addressLegend");
const addressHelp = document.getElementById("addressHelp");
const bookDate = document.getElementById("bookDate");
const resetFormBtn = document.getElementById("resetFormBtn");
const bookingSuccess = document.getElementById("bookingSuccess");
const successTitle = document.getElementById("successTitle");
const successRef = document.getElementById("successRef");
const successDetails = document.getElementById("successDetails");
const payBookingBtn = document.getElementById("payBookingBtn");
const newBookingBtn = document.getElementById("newBookingBtn");

// ---------- Labels and rules ----------
const modeLabels = {
  pickup: "Pick-up & repair",
  home: "Home service"
};

const slotLabels = {
  morning: "Morning (8am – 12pm)",
  afternoon: "Afternoon (12pm – 4pm)",
  evening: "Evening (4pm – 7pm)"
};

const slotEndHour = { morning: 12, afternoon: 16, evening: 19 };

// Order matters: the first invalid field in this list gets the focus
const fieldNames = [
  "service", "mode", "appliance", "problem", "date", "slot",
  "street", "area", "fullName", "phone", "email", "agree"
];
const addressFields = ["street", "area"];
const noBlurCheck = ["radio", "checkbox"];

let lastBooking = null;

// ---------- Small helpers ----------
function todayString() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function getFieldValue(name) {
  const control = bookingForm.elements[name];
  if (!control) return "";
  if (control.type === "checkbox") return control.checked ? "yes" : "";
  return (control.value || "").trim();
}

function getSelectedMode() {
  const checked = bookingForm.querySelector('input[name="mode"]:checked');
  return checked ? checked.value : "";
}

// ---------- Build the dropdowns from your real data ----------
function buildServiceOptions() {
  const tech = getTechnician(bookingDraft.technicianId);

  bookService.innerHTML = "";
  bookService.add(new Option("Select a service", ""));

  services.forEach((service) => {
    const option = new Option(
      service.name + " (from " + formatPrice(service.price) + ")",
      String(service.id)
    );
    // Grey out services the chosen technician does not handle
    if (tech && !tech.services.includes(service.id)) option.disabled = true;
    bookService.add(option);
  });
}

function buildTechOptions() {
  bookTech.innerHTML = "";
  bookTech.add(new Option("Any available technician", ""));

  technicians
    .filter(
      (tech) =>
        tech.available &&
        (!bookingDraft.serviceId || tech.services.includes(bookingDraft.serviceId))
    )
    .forEach((tech) => {
      bookTech.add(new Option(tech.name + " (" + roleLabels[tech.role] + ")", String(tech.id)));
    });
}

// ---------- Pick-up / home options and address ----------
function updateModes() {
  const service = getService(bookingDraft.serviceId);

  modeInputs.forEach((input) => {
    const allowed = !service || service.modes.includes(input.value);
    input.disabled = !allowed;
    if (!allowed) input.checked = false;
  });

  // A service with only one option: choose it automatically
  if (service && service.modes.length === 1) {
    const only = bookingForm.querySelector('input[name="mode"][value="' + service.modes[0] + '"]');
    if (only) only.checked = true;
  }

  updateAddress();
}

function updateAddress() {
  const mode = getSelectedMode();
  addressSet.hidden = !mode;

  if (mode === "pickup") {
    addressLegend.textContent = "Pick-up address";
    addressHelp.textContent = "We will collect the appliance from this address and bring it back after the repair.";
  } else if (mode === "home") {
    addressLegend.textContent = "Home visit address";
    addressHelp.textContent = "The technician will come to this address to fix the appliance.";
  }
}

function updateServiceHint() {
  const service = getService(bookingDraft.serviceId);

  if (!service) {
    serviceHint.textContent = "Choose a service to see its starting price.";
    return;
  }

  const options = service.modes.map((mode) => modeLabels[mode]).join(" or ");
  serviceHint.textContent =
    "Starting from " + formatPrice(service.price) + ". Available as: " + options + ".";
}

// ---------- Keep the form in step with the saved choice ----------
function syncBookingForm() {
  buildServiceOptions();
  buildTechOptions();

  bookService.value = bookingDraft.serviceId ? String(bookingDraft.serviceId) : "";
  bookTech.value = bookingDraft.technicianId ? String(bookingDraft.technicianId) : "";

  updateModes();
  updateServiceHint();

  if (bookService.value) setFieldError("service", "");
  if (getSelectedMode()) setFieldError("mode", "");
}

// ---------- Validation ----------
function setFieldError(name, message) {
  const errorEl = document.getElementById("error-" + name);
  if (errorEl) errorEl.textContent = message;

  bookingForm.querySelectorAll('[name="' + name + '"]').forEach((control) => {
    control.setAttribute("aria-invalid", message ? "true" : "false");
  });
}

function getError(name) {
  const value = getFieldValue(name);

  switch (name) {
    case "service":
      return value ? "" : "Please choose a service.";

    case "mode": {
      if (!value) return "Please choose pick-up or home service.";
      const service = getService(Number(getFieldValue("service")));
      if (service && !service.modes.includes(value)) {
        return "This service is not offered that way. Please choose another option.";
      }
      return "";
    }

    case "appliance":
      return value.length >= 2 ? "" : "Enter the appliance brand or model, e.g. LG 8kg washing machine.";

    case "problem":
      return value.length >= 10 ? "" : "Please describe the problem (at least 10 characters).";

    case "date":
      if (!value) return "Please choose a date.";
      if (value < todayString()) return "Please choose today or a later date.";
      return "";

    case "slot":
      if (!value) return "Please choose a time slot.";
      if (getFieldValue("date") === todayString() && new Date().getHours() >= slotEndHour[value]) {
        return "That time slot has already passed today. Choose a later slot or another date.";
      }
      return "";

    case "street":
      return value.length >= 5 ? "" : "Enter your street address.";

    case "area":
      return value.length >= 2 ? "" : "Enter your area or city.";

    case "fullName":
      return value.length >= 3 ? "" : "Enter your full name.";

    case "phone": {
      const digits = value.replace(/[\s\-().]/g, "");
      return /^(\+234|234|0)[789][01]\d{8}$/.test(digits)
        ? ""
        : "Enter a valid Nigerian phone number, e.g. 0803 123 4567.";
    }

    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address.";

    case "agree":
      return value ? "" : "Please tick the box to continue.";

    default:
      return "";
  }
}

function validateBooking() {
  let firstInvalid = "";

  fieldNames.forEach((name) => {
    const skip = addressSet.hidden && addressFields.includes(name);
    const message = skip ? "" : getError(name);

    setFieldError(name, message);
    if (message && !firstInvalid) firstInvalid = name;
  });

  return firstInvalid;
}

// ---------- Create, save and show a booking ----------
function createBooking() {
  const service = getService(Number(getFieldValue("service")));
  const tech = getTechnician(Number(getFieldValue("tech")));
  const mode = getFieldValue("mode");
  const slot = getFieldValue("slot");

  return {
    reference:
      "VP-" +
      Date.now().toString(36).slice(-4).toUpperCase() +
      Math.random().toString(36).slice(2, 4).toUpperCase(),
    createdAt: new Date().toISOString(),
    status: "Awaiting payment",
    serviceId: service.id,
    serviceName: service.name,
    startingPrice: service.price,
    technicianId: tech ? tech.id : null,
    technicianName: tech ? tech.name : "Any available technician",
    mode: mode,
    modeLabel: modeLabels[mode],
    appliance: getFieldValue("appliance"),
    problem: getFieldValue("problem"),
    date: getFieldValue("date"),
    slot: slot,
    slotLabel: slotLabels[slot],
    address: {
      street: getFieldValue("street"),
      area: getFieldValue("area"),
      landmark: getFieldValue("landmark")
    },
    customer: {
      name: getFieldValue("fullName"),
      phone: getFieldValue("phone"),
      email: getFieldValue("email")
    }
  };
}

function saveBooking(booking) {
  try {
    const stored = JSON.parse(localStorage.getItem("voltproBookings"));
    const all = Array.isArray(stored) ? stored : [];
    all.push(booking);
    localStorage.setItem("voltproBookings", JSON.stringify(all));
    localStorage.setItem("voltproLastBooking", JSON.stringify(booking));
  } catch (error) {
    // Storage unavailable: the booking still shows on screen
  }
}

function showSuccess(booking) {
  payBookingBtn.hidden = false;
  successNote.textContent = "Complete your payment to secure your slot. A technician will contact you to confirm the visit.";

  const addressText = booking.address.street + ", " + booking.address.area +
    (booking.address.landmark ? " (near " + booking.address.landmark + ")" : "");

  const rows = [
    ["Service", booking.serviceName],
    ["Option", booking.modeLabel],
    ["Technician", booking.technicianName],
    ["Appliance", booking.appliance],
    ["Problem", booking.problem],
    ["Date", formatDate(booking.date)],
    ["Time", booking.slotLabel],
    [booking.mode === "pickup" ? "Pick-up address" : "Home visit address", addressText],
    ["Name", booking.customer.name],
    ["Phone", booking.customer.phone],
    ["Email", booking.customer.email],
    ["Starting price", formatPrice(booking.startingPrice)]
  ];

  successRef.textContent = booking.reference;
  successDetails.innerHTML = rows
    .map(([label, value]) => "<dt>" + escapeHtml(label) + "</dt><dd>" + escapeHtml(value) + "</dd>")
    .join("");

  bookingForm.hidden = true;
  bookingSuccess.hidden = false;
  successTitle.focus({ preventScroll: true });
  bookingSuccess.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetBookingForm() {
  bookingForm.reset();
  bookingDraft = { serviceId: null, technicianId: null };
  saveDraft();
  renderSelection(); // also refreshes the dropdowns, options and address
  fieldNames.forEach((name) => setFieldError(name, ""));
  bookDate.min = todayString();
}

// ---------- Events ----------
// 1. Service dropdown
bookService.addEventListener("change", () => {
  const id = Number(bookService.value);

  if (id) {
    selectService(id);
  } else {
    bookingDraft.serviceId = null;
    saveDraft();
    renderSelection();
  }
});

// 2. Technician dropdown
bookTech.addEventListener("change", () => {
  const id = Number(bookTech.value);

  if (id) {
    selectTechnician(id);
  } else {
    bookingDraft.technicianId = null;
    saveDraft();
    renderSelection();
  }
});

// 3. Pick-up / home radio buttons
modeInputs.forEach((input) => input.addEventListener("change", updateAddress));

// 4. Choices made elsewhere (Book Now, Book [name], Clear selection)
document.addEventListener("draftchange", syncBookingForm);

// 5. Check a field when the user leaves it
bookingForm.addEventListener("focusout", (event) => {
  const field = event.target;
  if (!fieldNames.includes(field.name)) return;
  if (noBlurCheck.includes(field.type) || field.disabled) return;

  setFieldError(field.name, getError(field.name));
});

// 6. Clear a message as soon as the user fixes the field
function revalidateIfInvalid(event) {
  const field = event.target;
  if (!fieldNames.includes(field.name)) return;

  if (field.getAttribute("aria-invalid") === "true") {
    setFieldError(field.name, getError(field.name));
  }
  if (field.name === "date" && getFieldValue("slot")) {
    setFieldError("slot", getError("slot"));
  }
}

bookingForm.addEventListener("input", revalidateIfInvalid);
bookingForm.addEventListener("change", revalidateIfInvalid);

// 7. Submit
bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const firstInvalid = validateBooking();
  if (firstInvalid) {
    const target = bookingForm.querySelector('[name="' + firstInvalid + '"]:not(:disabled)');
    if (target) target.focus();
    showToast("Please fix the highlighted fields.");
    return;
  }

  const booking = createBooking();
  lastBooking = booking;
  saveBooking(booking);
  showSuccess(booking);
  resetBookingForm();
  showToast("Booking " + booking.reference + " received");
});

// 8. Reset form button
resetFormBtn.addEventListener("click", () => {
  resetBookingForm();
  showToast("Form cleared");
});

// 9. Confirmation buttons
payBookingBtn.addEventListener("click", () => {
  const ref = lastBooking ? lastBooking.reference : "";
  showToast("The payment portal is built in Step 7. Your reference: " + ref);
});

newBookingBtn.addEventListener("click", () => {
  bookingSuccess.hidden = true;
  bookingForm.hidden = false;
  bookingForm.scrollIntoView({ behavior: "smooth", block: "start" });
  bookService.focus({ preventScroll: true });
});

// ---------- Step 6 start ----------
bookDate.min = todayString();

// If a saved technician is no longer available, drop them from the saved choice
const savedTech = getTechnician(bookingDraft.technicianId);
if (savedTech && !savedTech.available) {
  bookingDraft.technicianId = null;
  saveDraft();
}

renderSelection(); // fills the dropdowns and applies any saved choice

// ================= STEP 7: CHECKOUT & PAYMENT =================

// ---------- Settings you can edit ----------
const DELIVERY_FEE = 2500;            // delivery charge in naira
const FREE_DELIVERY_OVER = 100000;    // orders at or above this amount get free delivery
const PAYMENT_DEMO_MODE = true;       // true = card payments are simulated (no real money)

// Replace these with your real bank details
const BANK_DETAILS = {
  bank: "Your Bank Name",
  accountName: "Your Business Account Name",
  accountNumber: "0000000000"
};

// ---------- Grab elements ----------
const checkoutDialog = document.getElementById("checkoutDialog");
const checkoutTitle = document.getElementById("checkoutTitle");
const checkoutClose = document.getElementById("checkoutClose");
const checkoutBody = document.getElementById("checkoutBody");
const checkoutForm = document.getElementById("checkoutForm");
const contactSet = document.getElementById("contactSet");
const deliverySet = document.getElementById("deliverySet");
const laterTitle = document.getElementById("laterTitle");
const laterText = document.getElementById("laterText");
const infoCard = document.getElementById("infoCard");
const infoTransfer = document.getElementById("infoTransfer");
const infoLater = document.getElementById("infoLater");
const bankName = document.getElementById("bankName");
const bankAccName = document.getElementById("bankAccName");
const bankAccNo = document.getElementById("bankAccNo");
const bankAmount = document.getElementById("bankAmount");
const bankRef = document.getElementById("bankRef");
const checkoutAlert = document.getElementById("checkoutAlert");
const checkoutSubmit = document.getElementById("checkoutSubmit");
const checkoutCancel = document.getElementById("checkoutCancel");
const summaryItems = document.getElementById("summaryItems");
const summaryTotals = document.getElementById("summaryTotals");
const summaryNote = document.getElementById("summaryNote");
const receipt = document.getElementById("receipt");
const receiptTitle = document.getElementById("receiptTitle");
const receiptMessage = document.getElementById("receiptMessage");
const receiptRef = document.getElementById("receiptRef");
const receiptDetails = document.getElementById("receiptDetails");
const receiptDone = document.getElementById("receiptDone");
const receiptShop = document.getElementById("receiptShop");
const payLookup = document.getElementById("payLookup");
const payLookupForm = document.getElementById("payLookupForm");
const lookupRef = document.getElementById("lookupRef");
const lookupError = document.getElementById("lookup-error");
const successNote = document.getElementById("successNote");

// ---------- State ----------
const checkoutFields = ["fullName", "phone", "email", "street", "area", "method"];
let checkoutState = null;
let checkoutBusy = false;
let checkoutDoneMessage = "";

// ---------- Storage helpers ----------
function readStored(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage unavailable: everything still works on screen
  }
}

function getStoredList(key) {
  const value = readStored(key, []);
  return Array.isArray(value) ? value : [];
}

function findStoredBooking(reference) {
  return getStoredList("voltproBookings").find((item) => item.reference === reference) || null;
}

function updateStoredBooking(reference, changes) {
  const all = getStoredList("voltproBookings");
  const index = all.findIndex((item) => item.reference === reference);
  if (index !== -1) {
    all[index] = Object.assign({}, all[index], changes);
    writeStored("voltproBookings", all);
  }

  const last = readStored("voltproLastBooking", null);
  if (last && last.reference === reference) {
    writeStored("voltproLastBooking", Object.assign({}, last, changes));
  }
}

function saveOrder(order) {
  const all = getStoredList("voltproOrders");
  all.push(order);
  writeStored("voltproOrders", all);
}

// ---------- Small helpers ----------
function makeReference(prefix) {
  return (
    prefix + "-" +
    Date.now().toString(36).slice(-4).toUpperCase() +
    Math.random().toString(36).slice(2, 4).toUpperCase()
  );
}

function isValidNgPhone(value) {
  const digits = value.replace(/[\s\-().]/g, "");
  return /^(\+234|234|0)[789][01]\d{8}$/.test(digits);
}

function getDeliveryFee(subtotal) {
  return subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
}

function getMethodLabel(method, type) {
  if (method === "card") return "Card";
  if (method === "transfer") return "Bank transfer";
  return type === "order" ? "Pay on delivery" : "Pay after service";
}

function getCheckoutMethod() {
  const checked = checkoutForm.querySelector('input[name="method"]:checked');
  return checked ? checked.value : "";
}

function getCheckoutValue(name) {
  const control = checkoutForm.elements[name];
  return control ? (control.value || "").trim() : "";
}

function rowsToHtml(rows) {
  return rows
    .map(([label, value]) => {
      const text = Array.isArray(value)
        ? value.map(escapeHtml).join("<br>")
        : escapeHtml(value);
      return "<dt>" + escapeHtml(label) + "</dt><dd>" + text + "</dd>";
    })
    .join("");
}

// ---------- The payment gateway hook ----------
// DEMO: pretends a secure gateway approved the payment. No money moves.
// When you open a Paystack or Flutterwave account, ONLY this function changes:
// open their payment pop-up here and resolve { ok: true } after they confirm
// the payment on your server.
function startCardPayment(payment) {
  return new Promise((resolve) => {
    if (PAYMENT_DEMO_MODE) {
      setTimeout(() => resolve({ ok: true }), 1800);
      return;
    }
    resolve({
      ok: false,
      message: "Card payments are not connected yet. Please choose another method."
    });
  });
}

// ---------- Build what is being paid for ----------
function buildOrderState() {
  const items = cart
    .map((entry) => {
      const product = getProduct(entry.id);
      return product
        ? { id: product.id, name: product.name, price: product.price, qty: entry.qty, image: product.image }
        : null;
    })
    .filter(Boolean);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const fee = getDeliveryFee(subtotal);

  return {
    type: "order",
    reference: makeReference("VO"),
    items: items,
    subtotal: subtotal,
    fee: fee,
    total: subtotal + fee,
    booking: null
  };
}

function buildBookingState(booking) {
  return {
    type: "booking",
    reference: booking.reference,
    items: [],
    subtotal: booking.startingPrice,
    fee: 0,
    total: booking.startingPrice,
    booking: booking
  };
}

// ---------- Show the summary ----------
function renderCheckoutSummary() {
  const state = checkoutState;

  if (state.type === "order") {
    summaryItems.innerHTML = state.items
      .map(
        (item) => `
      <li>
        <img src="${escapeHtml(item.image)}" alt="" width="48" height="48">
        <p>${escapeHtml(item.name)}<br><small>Qty ${item.qty} × ${formatPrice(item.price)}</small></p>
        <strong>${formatPrice(item.price * item.qty)}</strong>
      </li>`
      )
      .join("");

    summaryTotals.innerHTML =
      "<dt>Subtotal</dt><dd>" + formatPrice(state.subtotal) + "</dd>" +
      "<dt>Delivery</dt><dd>" + (state.fee === 0 ? "Free" : formatPrice(state.fee)) + "</dd>" +
      '<dt class="total">Total</dt><dd class="total">' + formatPrice(state.total) + "</dd>";

    summaryNote.textContent =
      state.fee === 0
        ? "You qualify for free delivery."
        : "Free delivery on orders of " + formatPrice(FREE_DELIVERY_OVER) + " and above.";
  } else {
    const booking = state.booking;

    summaryItems.innerHTML = `
      <li class="plain">
        <p>${escapeHtml(booking.serviceName)}<br><small>${escapeHtml(booking.modeLabel)} · ${escapeHtml(formatDate(booking.date))}, ${escapeHtml(booking.slotLabel)}</small></p>
        <strong>${formatPrice(booking.startingPrice)}</strong>
      </li>`;

    summaryTotals.innerHTML =
      "<dt>Starting price</dt><dd>" + formatPrice(booking.startingPrice) + "</dd>" +
      '<dt class="total">Amount due</dt><dd class="total">' + formatPrice(state.total) + "</dd>";

    summaryNote.textContent =
      "The final price is confirmed after the technician inspects the appliance. Any difference is settled after the service.";
  }
}

// ---------- Payment method information ----------
function getSubmitLabel(method) {
  const amount = formatPrice(checkoutState.total);

  if (method === "card") return "Pay " + amount + " Now";
  if (method === "transfer") return "I Have Made the Transfer";
  if (method === "later") {
    return checkoutState.type === "order" ? "Place Order (Pay on Delivery)" : "Confirm (Pay After Service)";
  }
  return "Continue";
}

function updateMethodInfo() {
  const method = getCheckoutMethod();

  infoCard.hidden = method !== "card";
  infoTransfer.hidden = method !== "transfer";
  infoLater.hidden = method !== "later";

  if (method === "later") {
    infoLater.textContent =
      checkoutState.type === "order"
        ? "You will pay in cash or by transfer when your order is delivered. Please keep your phone on so our rider can reach you."
        : "You will pay the technician after the repair is done. Your slot is held for you.";
  }

  if (!checkoutBusy) {
    checkoutSubmit.textContent = getSubmitLabel(method);
  }
}

// ---------- Errors and alerts ----------
function setCheckoutError(name, message) {
  const errorEl = document.getElementById("co-error-" + name);
  if (errorEl) errorEl.textContent = message;

  checkoutForm.querySelectorAll('[name="' + name + '"]').forEach((control) => {
    control.setAttribute("aria-invalid", message ? "true" : "false");
  });
}

function clearCheckoutErrors() {
  checkoutFields.forEach((name) => setCheckoutError(name, ""));
}

function showCheckoutAlert(message) {
  checkoutAlert.textContent = message;
  checkoutAlert.hidden = false;
}

function hideCheckoutAlert() {
  checkoutAlert.textContent = "";
  checkoutAlert.hidden = true;
}

function getCheckoutError(name) {
  const value = getCheckoutValue(name);

  switch (name) {
    case "fullName":
      return value.length >= 3 ? "" : "Enter your full name.";
    case "phone":
      return isValidNgPhone(value) ? "" : "Enter a valid Nigerian phone number, e.g. 0803 123 4567.";
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address.";
    case "street":
      return value.length >= 5 ? "" : "Enter your delivery street address.";
    case "area":
      return value.length >= 2 ? "" : "Enter your area or city.";
    case "method":
      return getCheckoutMethod() ? "" : "Please choose a payment method.";
    default:
      return "";
  }
}

function validateCheckout() {
  const isOrder = checkoutState.type === "order";
  let firstInvalid = "";

  checkoutFields.forEach((name) => {
    // In booking mode only the payment method needs checking
    const skip = !isOrder && name !== "method";
    const message = skip ? "" : getCheckoutError(name);

    setCheckoutError(name, message);
    if (message && !firstInvalid) firstInvalid = name;
  });

  return firstInvalid;
}

function setCheckoutBusy(isBusy) {
  checkoutBusy = isBusy;
  checkoutSubmit.disabled = isBusy;
  checkoutCancel.disabled = isBusy;
  checkoutClose.disabled = isBusy;
  checkoutSubmit.textContent = isBusy ? "Processing payment…" : getSubmitLabel(getCheckoutMethod());
}

// ---------- Open and close the window ----------
function prefillCustomer() {
  const saved = readStored("voltproCustomer", {}) || {};

  checkoutForm.elements.fullName.value = saved.name || "";
  checkoutForm.elements.phone.value = saved.phone || "";
  checkoutForm.elements.email.value = saved.email || "";
  checkoutForm.elements.street.value = saved.street || "";
  checkoutForm.elements.area.value = saved.area || "";
  checkoutForm.elements.landmark.value = saved.landmark || "";
}

function openCheckout(state) {
  checkoutState = state;
  const isOrder = state.type === "order";

  checkoutForm.reset();
  if (isOrder) prefillCustomer();
  clearCheckoutErrors();
  hideCheckoutAlert();

  // Mode-specific wording
  checkoutTitle.textContent = isOrder ? "Checkout" : "Pay for your booking";
  contactSet.hidden = !isOrder;
  deliverySet.hidden = !isOrder;
  laterTitle.textContent = isOrder ? "Pay on delivery" : "Pay after the service";
  laterText.textContent = isOrder
    ? "Pay in cash or by transfer when your order arrives."
    : "Pay the technician once the repair is done.";

  infoCard.textContent = PAYMENT_DEMO_MODE
    ? "Demo mode: this simulates a secure card payment. No real money is taken and no card details are asked for."
    : "You will pay on our secure payment partner's page. We never see or store your card number.";

  bankName.textContent = BANK_DETAILS.bank;
  bankAccName.textContent = BANK_DETAILS.accountName;
  bankAccNo.textContent = BANK_DETAILS.accountNumber;
  bankAmount.textContent = formatPrice(state.total);
  bankRef.textContent = state.reference;

  receiptShop.textContent = isOrder ? "Continue Shopping" : "Back to Home";
  receiptShop.setAttribute("href", isOrder ? "#shop" : "#home");

  renderCheckoutSummary();

  receipt.hidden = true;
  checkoutBody.hidden = false;
  setCheckoutBusy(false);
  updateMethodInfo();

  if (!checkoutDialog.open) checkoutDialog.showModal();
  document.body.classList.add("no-scroll");
  checkoutDialog.scrollTop = 0;

  const firstField = isOrder
    ? checkoutForm.elements.fullName
    : checkoutForm.querySelector('input[name="method"]');
  if (firstField) firstField.focus({ preventScroll: true });
}

function closeCheckout() {
  if (checkoutBusy) return;
  if (checkoutDialog.open) checkoutDialog.close();
}

// ---------- Ways into the checkout ----------
function startOrderCheckout() {
  const state = buildOrderState();

  if (state.items.length === 0) {
    showToast("Your cart is empty.");
    return;
  }
  openCheckout(state);
}

function startBookingCheckout(booking) {
  const latest = findStoredBooking(booking.reference) || booking;

  if (latest.status === "Paid") {
    showToast("This booking is already paid.");
    return;
  }
  openCheckout(buildBookingState(latest));
}

// ---------- Update the booking confirmation panel ----------
function refreshBookingPanel(reference, status) {
  if (!lastBooking || lastBooking.reference !== reference) return;

  lastBooking.status = status;

  if (status === "Paid") {
    payBookingBtn.hidden = true;
    successNote.textContent = "Payment received. A technician will contact you to confirm the visit.";
  } else if (status === "Awaiting transfer confirmation") {
    successNote.textContent = "We will confirm your slot as soon as your transfer is received.";
  } else {
    successNote.textContent = "You will pay after the service. A technician will contact you to confirm the visit.";
  }
}

// ---------- Finish: save, receipt ----------
function completeCheckout(method, status) {
  const state = checkoutState;
  const isOrder = state.type === "order";
  const methodLabel = getMethodLabel(method, state.type);
  let rows;

  if (isOrder) {
    const customer = {
      name: getCheckoutValue("fullName"),
      phone: getCheckoutValue("phone"),
      email: getCheckoutValue("email")
    };
    const address = {
      street: getCheckoutValue("street"),
      area: getCheckoutValue("area"),
      landmark: getCheckoutValue("landmark")
    };

    saveOrder({
      reference: state.reference,
      type: "order",
      createdAt: new Date().toISOString(),
      status: status,
      method: method,
      items: state.items.map((item) => ({ id: item.id, name: item.name, price: item.price, qty: item.qty })),
      subtotal: state.subtotal,
      deliveryFee: state.fee,
      total: state.total,
      customer: customer,
      address: address
    });

    writeStored("voltproCustomer", Object.assign({}, customer, address));

    // The order is placed, so empty the cart
    cart = [];
    syncCart();

    rows = [
      ["Reference", state.reference],
      ["Items", state.items.map((item) => item.qty + " × " + item.name)],
      ["Subtotal", formatPrice(state.subtotal)],
      ["Delivery", state.fee === 0 ? "Free" : formatPrice(state.fee)],
      ["Total", formatPrice(state.total)],
      ["Payment method", methodLabel],
      ["Payment status", status],
      ["Name", customer.name],
      ["Phone", customer.phone],
      ["Email", customer.email],
      [
        "Delivery address",
        address.street + ", " + address.area + (address.landmark ? " (near " + address.landmark + ")" : "")
      ]
    ];
  } else {
    const booking = state.booking;

    updateStoredBooking(booking.reference, { status: status, paymentMethod: method });
    refreshBookingPanel(booking.reference, status);

    rows = [
      ["Reference", booking.reference],
      ["Service", booking.serviceName],
      ["Option", booking.modeLabel],
      ["Technician", booking.technicianName],
      ["Date", formatDate(booking.date)],
      ["Time", booking.slotLabel],
      ["Amount", formatPrice(state.total)],
      ["Payment method", methodLabel],
      ["Payment status", status],
      ["Name", booking.customer.name],
      ["Phone", booking.customer.phone]
    ];
  }

  // Receipt wording
  let title;
  let message;

  if (method === "card") {
    title = "Payment successful";
    message = isOrder
      ? "Thank you! We will prepare your order for delivery."
      : "Thank you! Your slot is secured and a technician will contact you.";
    if (PAYMENT_DEMO_MODE) message += " (Demo mode: no real payment was taken.)";
  } else if (method === "transfer") {
    title = isOrder ? "Order received" : "Booking received";
    message =
      "We will confirm as soon as your transfer arrives. Please use " + state.reference + " as the narration.";
  } else {
    title = isOrder ? "Order placed" : "Booking confirmed";
    message = isOrder
      ? "Pay when your order is delivered. We will contact you to arrange delivery."
      : "Pay the technician after the service. We will contact you to confirm the visit.";
  }

  receiptTitle.textContent = title;
  receiptMessage.textContent = message;
  receiptRef.textContent = state.reference;
  receiptDetails.innerHTML = rowsToHtml(rows);

  checkoutTitle.textContent = "Receipt";
  checkoutBody.hidden = true;
  receipt.hidden = false;
  checkoutDialog.scrollTop = 0;
  receiptTitle.focus({ preventScroll: true });

  checkoutDoneMessage = (isOrder ? "Order " : "Booking ") + state.reference + " saved";
}

// ---------- Events ----------
// 1. Show the right info when a payment method is chosen
checkoutForm.addEventListener("change", (event) => {
  if (event.target.name === "method") updateMethodInfo();
});

// 2. Check a field when the customer leaves it
checkoutForm.addEventListener("focusout", (event) => {
  const field = event.target;
  if (!checkoutFields.includes(field.name)) return;
  if (field.type === "radio" || field.disabled) return;

  setCheckoutError(field.name, getCheckoutError(field.name));
});

// 3. Clear a message as soon as the field is fixed
function revalidateCheckoutField(event) {
  const field = event.target;
  if (!checkoutFields.includes(field.name)) return;

  if (field.getAttribute("aria-invalid") === "true") {
    setCheckoutError(field.name, getCheckoutError(field.name));
  }
}

checkoutForm.addEventListener("input", revalidateCheckoutField);
checkoutForm.addEventListener("change", revalidateCheckoutField);

// 4. Submit: validate, pay, finish
checkoutForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (checkoutBusy) return;

  hideCheckoutAlert();

  const firstInvalid = validateCheckout();
  if (firstInvalid) {
    const target = checkoutForm.querySelector('[name="' + firstInvalid + '"]');
    if (target) target.focus();
    showCheckoutAlert("Please fix the highlighted fields.");
    return;
  }

  const method = getCheckoutMethod();
  let status;

  setCheckoutBusy(true);

  if (method === "card") {
    try {
      const result = await startCardPayment({
        reference: checkoutState.reference,
        amount: checkoutState.total
      });

      if (!result.ok) {
        setCheckoutBusy(false);
        showCheckoutAlert(result.message || "The payment was not completed. Please try again or choose another method.");
        return;
      }
      status = "Paid";
    } catch (error) {
      setCheckoutBusy(false);
      showCheckoutAlert("Something went wrong with the payment. You have not been charged. Please try again.");
      return;
    }
  } else if (method === "transfer") {
    status = "Awaiting transfer confirmation";
  } else {
    status = checkoutState.type === "order" ? "Pay on delivery" : "Pay after service";
  }

  setCheckoutBusy(false);
  completeCheckout(method, status);
});

// 5. Close buttons, Esc and the dark backdrop
checkoutClose.addEventListener("click", closeCheckout);
checkoutCancel.addEventListener("click", closeCheckout);
receiptDone.addEventListener("click", closeCheckout);
receiptShop.addEventListener("click", closeCheckout);

checkoutDialog.addEventListener("cancel", (event) => {
  if (checkoutBusy) event.preventDefault();
});

checkoutDialog.addEventListener("click", (event) => {
  if (event.target === checkoutDialog) closeCheckout();
});

checkoutDialog.addEventListener("close", () => {
  document.body.classList.remove("no-scroll");

  if (checkoutDoneMessage) {
    showToast(checkoutDoneMessage);
    checkoutDoneMessage = "";
  }
});

// 6. "Already booked? Pay for your booking"
payLookupForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const reference = lookupRef.value.trim().toUpperCase();
  lookupError.textContent = "";
  lookupRef.setAttribute("aria-invalid", "false");

  let message = "";
  const booking = reference ? findStoredBooking(reference) : null;

  if (!reference) {
    message = "Enter your booking reference.";
  } else if (!booking) {
    message = "No booking with that reference was found on this device.";
  } else if (booking.status === "Paid") {
    message = "This booking has already been paid for.";
  }

  if (message) {
    lookupError.textContent = message;
    lookupRef.setAttribute("aria-invalid", "true");
    lookupRef.focus();
    return;
  }

  lookupRef.value = "";
  payLookup.open = false;
  startBookingCheckout(booking);
});

// ================= STEP 8: CONTACT & FOOTER =================

// ---------- Grab elements ----------
const contactForm = document.getElementById("contactForm");
const contactSuccess = document.getElementById("contactSuccess");
const contactSuccessTitle = document.getElementById("contactSuccessTitle");
const contactRef = document.getElementById("contactRef");
const contactDetails = document.getElementById("contactDetails");
const contactMailBtn = document.getElementById("contactMailBtn");
const contactAgainBtn = document.getElementById("contactAgainBtn");
const contactEmailLink = document.getElementById("contactEmailLink");
const cfSubject = document.getElementById("cfSubject");

const siteFooter = document.getElementById("footer");
const footerCategories = document.getElementById("footerCategories");
const footerServices = document.getElementById("footerServices");
const footerYear = document.getElementById("footerYear");
const backToTop = document.getElementById("backToTop");
const heroSection = document.getElementById("hero");

// ---------- Settings ----------
const contactFields = ["fullName", "email", "phone", "subject", "message"];

const subjectLabels = {
  general: "General enquiry",
  product: "Product question",
  repair: "Repair or booking question",
  order: "Order or payment issue",
  join: "Join as a technician or apprentice"
};

// ---------- Helpers ----------
function getContactValue(name) {
  const control = contactForm.elements[name];
  return control ? (control.value || "").trim() : "";
}

function setContactError(name, message) {
  const errorEl = document.getElementById("cf-error-" + name);
  if (errorEl) errorEl.textContent = message;

  const control = contactForm.elements[name];
  if (control) control.setAttribute("aria-invalid", message ? "true" : "false");
}

function getContactError(name) {
  const value = getContactValue(name);

  switch (name) {
    case "fullName":
      return value.length >= 3 ? "" : "Enter your full name.";

    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address.";

    case "phone":
      // Optional: only checked when something is typed
      return !value || isValidNgPhone(value) ? "" : "Enter a valid Nigerian phone number, e.g. 0803 123 4567.";

    case "subject":
      return value ? "" : "Please choose a subject.";

    case "message":
      return value.length >= 10 ? "" : "Please write a message (at least 10 characters).";

    default:
      return "";
  }
}

function validateContact() {
  let firstInvalid = "";

  contactFields.forEach((name) => {
    const message = getContactError(name);
    setContactError(name, message);
    if (message && !firstInvalid) firstInvalid = name;
  });

  return firstInvalid;
}

function prefillContact() {
  const saved = readStored("voltproCustomer", {}) || {};

  contactForm.elements.fullName.value = saved.name || "";
  contactForm.elements.email.value = saved.email || "";
  contactForm.elements.phone.value = saved.phone || "";
}

function resetContactForm() {
  contactForm.reset();
  prefillContact();
  contactFields.forEach((name) => setContactError(name, ""));
}

function showContactForm() {
  contactSuccess.hidden = true;
  contactForm.hidden = false;
}

// ---------- Create, save and show a message ----------
function createContactMessage() {
  const subject = getContactValue("subject");

  return {
    reference: makeReference("VM"),
    createdAt: new Date().toISOString(),
    subject: subject,
    subjectLabel: subjectLabels[subject],
    name: getContactValue("fullName"),
    email: getContactValue("email"),
    phone: getContactValue("phone"),
    message: getContactValue("message")
  };
}

function saveContactMessage(message) {
  const all = getStoredList("voltproMessages");
  all.push(message);
  writeStored("voltproMessages", all);
}

function showContactSuccess(message) {
  const to = contactEmailLink.getAttribute("href").replace(/^mailto:/i, "");

  const body = [
    "Reference: " + message.reference,
    "Name: " + message.name,
    "Email: " + message.email,
    "Phone: " + (message.phone || "Not provided"),
    "",
    message.message
  ].join("\n");

  contactMailBtn.setAttribute(
    "href",
    "mailto:" + to +
      "?subject=" + encodeURIComponent(message.subjectLabel + " (" + message.reference + ")") +
      "&body=" + encodeURIComponent(body)
  );

  contactRef.textContent = message.reference;
  contactDetails.innerHTML = rowsToHtml([
    ["Subject", message.subjectLabel],
    ["Name", message.name],
    ["Email", message.email],
    ["Phone", message.phone || "Not provided"],
    ["Message", message.message]
  ]);

  contactForm.hidden = true;
  contactSuccess.hidden = false;
  contactSuccessTitle.focus({ preventScroll: true });
  contactSuccess.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------- Contact form events ----------
// 1. Check a field when the visitor leaves it
contactForm.addEventListener("focusout", (event) => {
  const field = event.target;
  if (!contactFields.includes(field.name)) return;

  setContactError(field.name, getContactError(field.name));
});

// 2. Clear a message as soon as the field is fixed
function revalidateContactField(event) {
  const field = event.target;
  if (!contactFields.includes(field.name)) return;

  if (field.getAttribute("aria-invalid") === "true") {
    setContactError(field.name, getContactError(field.name));
  }
}

contactForm.addEventListener("input", revalidateContactField);
contactForm.addEventListener("change", revalidateContactField);

// 3. Submit
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const firstInvalid = validateContact();
  if (firstInvalid) {
    contactForm.elements[firstInvalid].focus();
    showToast("Please fix the highlighted fields.");
    return;
  }

  const message = createContactMessage();
  saveContactMessage(message);
  showContactSuccess(message);
  resetContactForm();
  showToast("Message " + message.reference + " recorded");
});

// 4. "Send Another Message"
contactAgainBtn.addEventListener("click", () => {
  showContactForm();
  contactForm.elements.fullName.focus();
});

// ---------- Footer: build the lists from your real data ----------
footerCategories.innerHTML = Object.entries(categoryNames)
  .map(
    ([key, label]) =>
      `<li><a href="#shop" data-footer-category="${key}">${escapeHtml(label)}</a></li>`
  )
  .join("");

footerServices.innerHTML = services
  .map(
    (service) =>
      `<li><a href="#book" data-footer-service="${service.id}">${escapeHtml(service.name)}</a></li>`
  )
  .join("");

footerYear.textContent = new Date().getFullYear();

// ---------- Footer events (one listener for the whole footer) ----------
siteFooter.addEventListener("click", (event) => {
  // Category link: open the shop already filtered
  const categoryLink = event.target.closest("[data-footer-category]");
  if (categoryLink) {
    searchInput.value = "";
    searchTerm = "";
    setFilter(categoryLink.dataset.footerCategory);
    return;
  }

  // Service link: pre-fill the booking form
  const serviceLink = event.target.closest("[data-footer-service]");
  if (serviceLink) {
    selectService(Number(serviceLink.dataset.footerService));
    return;
  }

  // "Join our team": pre-select that subject in the contact form
  const subjectLink = event.target.closest("[data-subject]");
  if (subjectLink) {
    showContactForm();
    cfSubject.value = subjectLink.dataset.subject;
    setContactError("subject", "");
    return;
  }

  // "Pay for a booking": open the lookup box in the Book section
  if (event.target.closest("#footerPayLink")) {
    payLookup.open = true;
    setTimeout(() => lookupRef.focus({ preventScroll: true }), 600);
    return;
  }

  // "View my cart"
  if (event.target.closest("#footerCartBtn")) {
    openCart();
  }
});

// ---------- Back-to-top: appear once the hero is out of view ----------
const heroObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      backToTop.classList.toggle("show", !entry.isIntersecting);
    });
  },
  { threshold: 0 }
);

heroObserver.observe(heroSection);

// ---------- Step 8 start ----------
prefillContact();

// ================= STEP 9: FINAL POLISH =================

// 1. Let the browser decode images in the background (smoother scrolling)
document.querySelectorAll("img").forEach((img) => {
  img.decoding = "async";
});

// 2. Press Esc to close the mobile menu
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mainNav.classList.contains("open")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
    menuToggle.focus();
  }
});

// 3. If the window is widened to desktop size, reset the mobile menu
window.matchMedia("(min-width: 900px)").addEventListener("change", (event) => {
  if (event.matches) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }
});