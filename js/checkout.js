const layoutStyle = document.getElementById("layout-style");
const checkoutLayoutStyle = document.getElementById("checkout-style");
const desktopQuery = window.matchMedia("(min-width:500px)");

function applyLayoutStylesheet(e){
    if (!layoutStyle) return;
    layoutStyle.href = e.matches ? "../css/index_desktop.css" : "../css/index.css";
  if (!checkoutLayoutStyle) return;
  checkoutLayoutStyle.href = e.matches ? "../css/checkout_desktop.css" : "../css/checkout.css";

  if (e.matches) {
    // Desktop layout adjustments
    document.getElementById("navlinks").classList.remove("open");
    document.getElementById("overlay").classList.remove("panel");
  }
}

applyLayoutStylesheet(desktopQuery);
desktopQuery.addEventListener("change", applyLayoutStylesheet);

const CART_STORAGE_KEY = "kinAndTeesCart";
const STANDARD_DELIVERY_FEE = 2500;
const FREE_DELIVERY_THRESHOLD = 50000;

const stepPanels = Array.from(document.querySelectorAll(".checkout-step"));
const stepPills = Array.from(document.querySelectorAll(".step-pill"));
const itemsEl = document.getElementById("checkoutItems");
const reviewDetailsEl = document.getElementById("reviewDetails");
const subtotalEl = document.getElementById("checkoutSubtotal");
const deliveryEl = document.getElementById("checkoutDelivery");
const totalEl = document.getElementById("checkoutTotal");
const formEl = document.getElementById("checkoutForm");
const addressWrapEl = document.getElementById("deliveryAddressWrap");
const addressInputEl = document.getElementById("deliveryAddress");
const confirmationEl = document.getElementById("orderConfirmation");

let currentStep = 1;

function formatNaira(amount) {
  return "₦" + (Number(amount) || 0).toLocaleString();
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function clearCart() {
  localStorage.removeItem(CART_STORAGE_KEY);
  if (typeof window.updateCartBadge === "function") {
    window.updateCartBadge();
  }
}

function getDeliveryMethod() {
  return document.querySelector('input[name="deliveryMethod"]:checked')?.value || "standard";
}

function getPaymentMethod() {
  return document.querySelector('input[name="paymentMethod"]:checked')?.value || "transfer";
}

function computeTotals(cart) {
  const subtotal = cart.reduce((sum, item) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const price = Number(item.price) || 0;
    return sum + price * qty;
  }, 0);

  const isPickup = getDeliveryMethod() === "pickup";
  const deliveryFee =
    subtotal === 0 || isPickup || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;

  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}

function validateStep(stepNum) {
  if (stepNum === 1) {
    const nameInput = document.getElementById("customerName");
    const phoneInput = document.getElementById("customerPhone");
    const isPickup = getDeliveryMethod() === "pickup";

    if (nameInput && !nameInput.checkValidity()) {
      nameInput.reportValidity();
      return false;
    }
    if (phoneInput && !phoneInput.checkValidity()) {
      phoneInput.reportValidity();
      return false;
    }
    if (!isPickup && addressInputEl && !addressInputEl.checkValidity()) {
      addressInputEl.reportValidity();
      return false;
    }
  }
  return true;
}

function updateReviewDetails() {
  if (!reviewDetailsEl) return;
  const name = document.getElementById("customerName")?.value.trim() || "-";
  const phone = document.getElementById("customerPhone")?.value.trim() || "-";
  const isPickup = getDeliveryMethod() === "pickup";
  const address = isPickup
    ? "Store Pickup"
    : document.getElementById("deliveryAddress")?.value.trim() || "-";
  const payment =
    getPaymentMethod() === "pay_on_delivery"
      ? "Pay on Delivery"
      : "Bank Transfer / Confirmation";

  reviewDetailsEl.innerHTML = `
    <div><strong>Name:</strong> ${name} (${phone})</div>
    <div><strong>Delivery:</strong> ${isPickup ? "Store Pickup (Free)" : address}</div>
    <div><strong>Payment:</strong> ${payment}</div>
  `;
}

function renderCheckout() {
  const cart = getCart();

  if (!cart.length) {
    if (formEl) formEl.style.display = "none";
    if (itemsEl) {
      itemsEl.innerHTML = `<p>Your cart is empty. <a href="hair.html">Browse products</a></p>`;
    }
    return;
  }

  if (itemsEl) {
    itemsEl.innerHTML = cart
      .map((item) => {
        const qty = Math.max(1, Number(item.quantity) || 1);
        const lineTotal = (Number(item.price) || 0) * qty;
        const colorPart = item.color ? ` (${item.color})` : "";
        return `
          <div class="checkout-item-row">
            <span>${qty}x ${item.title}${colorPart}</span>
            <strong>${formatNaira(lineTotal)}</strong>
          </div>
        `;
      })
      .join("");
  }

  const { subtotal, deliveryFee, total } = computeTotals(cart);
  if (subtotalEl) subtotalEl.textContent = formatNaira(subtotal);
  if (deliveryEl) {
    deliveryEl.textContent =
      subtotal === 0 ? formatNaira(0) : deliveryFee === 0 ? "Free" : formatNaira(deliveryFee);
  }
  if (totalEl) totalEl.textContent = formatNaira(total);
  updateReviewDetails();
}

function goToStep(stepNum) {
  currentStep = Math.min(3, Math.max(1, stepNum));
  stepPanels.forEach((panel) => {
    panel.classList.toggle("active", Number(panel.dataset.step) === currentStep);
  });
  stepPills.forEach((pill) => {
    pill.classList.toggle("active", Number(pill.dataset.gotoStep) === currentStep);
  });
  renderCheckout();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-next-step]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetStep = Number(btn.dataset.nextStep);
    if (targetStep > currentStep && !validateStep(currentStep)) return;
    goToStep(targetStep);
  });
});

document.querySelectorAll("[data-prev-step]").forEach((btn) => {
  btn.addEventListener("click", () => {
    goToStep(Number(btn.dataset.prevStep));
  });
});

stepPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    const targetStep = Number(pill.dataset.gotoStep);
    if (targetStep > currentStep && !validateStep(currentStep)) return;
    goToStep(targetStep);
  });
});

document.querySelectorAll('input[name="deliveryMethod"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    const isPickup = getDeliveryMethod() === "pickup";
    if (addressWrapEl) addressWrapEl.style.display = isPickup ? "none" : "flex";
    if (addressInputEl) addressInputEl.required = !isPickup;
    renderCheckout();
  });
});

formEl?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validateStep(1)) {
    goToStep(1);
    return;
  }

  const cart = getCart();
  if (!cart.length) return;

  const { subtotal, deliveryFee, total } = computeTotals(cart);
  const customerName = document.getElementById("customerName")?.value.trim() || "";
  const customerPhone = document.getElementById("customerPhone")?.value.trim() || "";
  const orderRef = "KTG-" + Date.now().toString().slice(-6);

  clearCart();
  formEl.style.display = "none";

  if (confirmationEl) {
    confirmationEl.hidden = false;
    confirmationEl.style.display = "block";
    confirmationEl.innerHTML = `
      <h4>Order Recorded (${orderRef})</h4>
      <p>Thank you, <strong>${customerName}</strong> (${customerPhone}).</p>
      <p>Subtotal: ${formatNaira(subtotal)} &bull; Delivery: ${
        deliveryFee === 0 ? "Free" : formatNaira(deliveryFee)
      } &bull; <strong>Total: ${formatNaira(total)}</strong></p>
      <a href="index.html">Back to Home</a>
    `;
  }
});

renderCheckout();