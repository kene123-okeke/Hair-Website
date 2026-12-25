const layout = document.getElementById("layout-style");
const cartLayoutStyle = document.getElementById("cart-layout");
// const desktopQuery = window.matchMedia("(min-width:756px)");

function applyLayoutStylesheet(e){
    if (!layout) return;
    layout.href = e.matches ? "../css/index_desktop.css" : "../css/index.css";
  if (!cartLayoutStyle) return;
  cartLayoutStyle.href = e.matches ? "../css/cart_desktop.css" : "../css/cart.css";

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
const FREE_DELIVERY_THRESHOLD = 150000;

const cartItemsContainer = document.querySelector(".cart-addition");
const cartCountEl = document.getElementById("cartNumber");
const subtotalEl =
  document.getElementById("subtotal") ||
  document.querySelector("[data-cart-subtotal]");
const deliveryEl =
  document.getElementById("deliveryFee") ||
  document.querySelector("[data-cart-delivery]");
const totalEl =
  document.getElementById("cartTotal") ||
  document.querySelector("[data-cart-total]");
const deliveryNoteEl = document.querySelector(".delivery-note");


function formatNaira(amount) {
  return "₦" + (Number(amount) || 0).toLocaleString();
}

function readCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to read cart from localStorage:", err);
    return [];
  }
}

function writeCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error("Failed to write cart to localStorage:", err);
  }

  if (typeof window.updateCartBadge === "function") {
    window.updateCartBadge();
  }
}

function calculateSummary(cart) {
  const itemCount = cart.reduce(
    (sum, item) => sum + Math.max(1, Number(item.quantity) || 1),
    0
  );

  const subtotal = cart.reduce((sum, item) => {
    const unitPrice = Number(item.price) || 0;
    const qty = Math.max(1, Number(item.quantity) || 1);
    return sum + unitPrice * qty;
  }, 0);

  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;

  const total = subtotal + deliveryFee;

  return { itemCount, subtotal, deliveryFee, total };
}

function updateSummaryUI(cart) {
  const { itemCount, subtotal, deliveryFee, total } = calculateSummary(cart);

  if (cartCountEl) {
    cartCountEl.textContent = `(${itemCount})`;
  }

  if (subtotalEl) {
    subtotalEl.textContent = formatNaira(subtotal);
  }

  if (deliveryEl) {
    deliveryEl.textContent =
      subtotal === 0
        ? formatNaira(0)
        : deliveryFee === 0
          ? "Free"
          : formatNaira(deliveryFee);
  }

  if (totalEl) {
    totalEl.textContent = formatNaira(total);
  }

  if (deliveryNoteEl) {
    if (subtotal === 0) {
      deliveryNoteEl.textContent = `Free delivery on orders of ${formatNaira(FREE_DELIVERY_THRESHOLD)} and above.`;
    } else if (deliveryFee === 0) {
      deliveryNoteEl.textContent = "You unlocked free standard delivery!";
    } else {
      const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
      deliveryNoteEl.textContent = `Add ${formatNaira(remaining)} more to qualify for free delivery.`;
    }
  }
}

const checkoutBtn = document.getElementById("checkoutBtn");

function syncCheckoutButton(cart) {
    if (!checkoutBtn) return;
    const isEmpty = !Array.isArray(cart) || cart.length === 0;
    checkoutBtn.disabled = isEmpty;
    checkoutBtn.setAttribute("aria-disabled", String(isEmpty));
}

function renderCart() {
  const cart = readCart();
  updateSummaryUI(cart);
  syncCheckoutButton(cart);
  

  if (!cartItemsContainer) return;

  if (!cart.length) {
    cartItemsContainer.innerHTML = `
      <div class="empty-cart">
        <p>Your cart is currently empty.</p>
      </div>
    `;
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map((item, index) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unitPrice = Number(item.price) || 0;
      const lineTotal = unitPrice * qty;
      const colorText = item.color ? `Color: ${item.color}` : "Standard option";

      return `
        <div class="cart-items" data-index="${index}">
          <div class="starter">
            <span class="cart-img">
              <img src="${item.image}" alt="${item.title}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:5px;">
            </span>
            <div class="cart-info">
              <h2 class="product-name">${item.title}</h2>
              <p class="product-options">${colorText} &bull; Quantity: ${qty}</p>
              <span class="price">${formatNaira(lineTotal)}</span>
            </div>
          </div>
          <button type="button" class="removebtn" data-remove-index="${index}">Remove</button>
        </div>
      `;
    })
    .join("");
}

cartItemsContainer?.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".removebtn");
  if (!removeBtn) return;

  const index = Number(removeBtn.dataset.removeIndex);
  if (!Number.isInteger(index) || index < 0) return;

  const cart = readCart();
  cart.splice(index, 1);
  writeCart(cart);
  renderCart();
});

// Keep cart synced if updated in another tab
window.addEventListener("storage", (e) => {
    if (e.key === CART_STORAGE_KEY) {
    renderCart();
    }
});

renderCart();




// Call inside renderCart() right after updateSummaryUI(cart):
// syncCheckoutButton(cart);

checkoutBtn?.addEventListener("click", () => {
    const cart = readCart();
    if (!cart.length) return;

    const summary = calculateSummary(cart);
  // Option A: Save summary & go to a dedicated checkout page
    sessionStorage.setItem("kinAndTeesCheckout", JSON.stringify({ items: cart, ...summary }));
    window.location.href = "checkout.html";
});