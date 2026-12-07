const products = [
  { id: 1, name: "Arc Desk Lamp", price: 1890, category: "Lighting", icon: "💡", description: "A warm, adjustable light for focused moments.", bg: "#cbd3c3" },
  { id: 2, name: "Dune Ceramic Mug", price: 650, category: "Table", icon: "☕", description: "Hand-finished stoneware for slow mornings.", bg: "#ddd1bc" },
  { id: 3, name: "Linen Notebook", price: 480, category: "Paper", icon: "📓", description: "A linen-bound notebook for ideas and lists.", bg: "#c9d1d4" },
  { id: 4, name: "Oak Catchall", price: 920, category: "Living", icon: "◫", description: "Solid oak tray for the things you reach for.", bg: "#d8bd9e" },
  { id: 5, name: "Canvas Tote", price: 760, category: "Accessories", icon: "🛍️", description: "A durable everyday carry with a relaxed fit.", bg: "#d4d0b9" },
  { id: 6, name: "Cloud Cushion", price: 1250, category: "Living", icon: "🛋️", description: "Soft woven texture for sofa and reading chair.", bg: "#bdc9c4" },
  { id: 7, name: "Stone Incense Dish", price: 540, category: "Living", icon: "◉", description: "A quiet ritual piece in natural mineral tones.", bg: "#cbbdb2" },
  { id: 8, name: "Brass Desk Clock", price: 1450, category: "Accessories", icon: "◷", description: "A compact timepiece with a satisfying weight.", bg: "#cfbf91" },
  { id: 9, name: "Sage Glass Vase", price: 1100, category: "Table", icon: "🏺", description: "Muted green glass for stems or empty display.", bg: "#bfc9ba" }
];

let cart = {};
try {
  cart = JSON.parse(localStorage.getItem("cartelier-cart")) || {};
} catch (error) {
  cart = {};
}

let activeCategory = "All";
const formatMoney = (amount) =>
  amount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const productGrid = document.getElementById("productGrid");
const categoryFilters = document.getElementById("categoryFilters");
const cartPanel = document.getElementById("cartPanel");
const cartItems = document.getElementById("cartItems");
const toast = document.getElementById("toast");

function getCategories() {
  return ["All", ...new Set(products.map((product) => product.category))];
}

function renderFilters() {
  categoryFilters.innerHTML = getCategories().map((category) => `
    <button class="filter-button ${category === activeCategory ? "active" : ""}" type="button" data-category="${category}">
      ${category}
    </button>
  `).join("");
}

function renderProducts() {
  const visibleProducts = activeCategory === "All"
    ? products
    : products.filter((product) => product.category === activeCategory);

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image" style="--image-bg:${product.bg}">
        <span class="product-category">${product.category}</span>
        <span class="product-visual" aria-hidden="true">${product.icon}</span>
      </div>
      <div class="product-info">
        <div class="product-name-row">
          <h3 class="product-name">${product.name}</h3>
          <span class="product-price">${formatMoney(product.price)}</span>
        </div>
        <p class="product-description">${product.description}</p>
        <button class="add-button" type="button" data-add="${product.id}">Add to cart</button>
      </div>
    </article>
  `).join("");
}

function totals() {
  const subtotal = Object.keys(cart).reduce((sum, id) => {
    const product = products.find((item) => item.id === Number(id));
    return product ? sum + product.price * cart[id] : sum;
  }, 0);
  const delivery = subtotal > 0 && subtotal < 3000 ? 149 : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}

function saveCart() {
  localStorage.setItem("cartelier-cart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  showToast("Added to your cart");
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  showToast("Item removed");
}

function renderCart() {
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  document.getElementById("cartCount").textContent = itemCount;

  if (entries.length === 0) {
    cartItems.innerHTML = `<div class="empty-cart"><div><span>○</span><strong>Your cart is empty</strong><br><small>Explore the collection above.</small></div></div>`;
  } else {
    cartItems.innerHTML = entries.map(([id, quantity]) => {
      const product = products.find((item) => item.id === Number(id));
      if (!product) return "";
      return `
        <article class="cart-item">
          <div class="cart-item-image" style="--item-bg:${product.bg}" aria-hidden="true">${product.icon}</div>
          <div>
            <h3>${product.name}</h3>
            <span class="cart-item-price">${formatMoney(product.price * quantity)}</span>
            <div class="quantity" aria-label="Quantity for ${product.name}">
              <button type="button" data-quantity="${product.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
              <span>${quantity}</span>
              <button type="button" data-quantity="${product.id}" data-delta="1" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="remove-button" type="button" data-remove="${product.id}" aria-label="Remove ${product.name}">×</button>
        </article>
      `;
    }).join("");
  }

  const totalsNow = totals();
  document.getElementById("subtotal").textContent = formatMoney(totalsNow.subtotal);
  document.getElementById("delivery").textContent = totalsNow.delivery === 0 && totalsNow.subtotal > 0 ? "Free" : formatMoney(totalsNow.delivery);
  document.getElementById("grandTotal").textContent = formatMoney(totalsNow.total);
  document.getElementById("checkoutButton").disabled = entries.length === 0;
}

function openCart() {
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("closeCart").focus();
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  document.getElementById("cartTrigger").focus();
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function openCheckout() {
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  if (entries.length === 0) return;

  document.getElementById("checkoutList").innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === Number(id));
    return product ? `
      <div class="checkout-line">
        <span>${product.name} × ${quantity}</span>
        <span>${formatMoney(product.price * quantity)}</span>
      </div>
    ` : "";
  }).join("");

  const totalsNow = totals();
  document.getElementById("checkoutTotal").textContent = formatMoney(totalsNow.total);
  closeCart();
  document.getElementById("checkoutModal").showModal();
}

categoryFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderFilters();
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) changeQuantity(Number(quantityButton.dataset.quantity), Number(quantityButton.dataset.delta));
  if (removeButton) removeItem(Number(removeButton.dataset.remove));
});

document.getElementById("cartTrigger").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("cartBackdrop").addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", openCheckout);
document.getElementById("closeModal").addEventListener("click", () => document.getElementById("checkoutModal").close());
document.getElementById("finishButton").addEventListener("click", () => document.getElementById("checkoutModal").close());

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartPanel.classList.contains("open")) closeCart();
});

renderFilters();
renderProducts();
renderCart();
