import {
  addItem,
  MAX_QTY,
  MIN_QTY,
  removeItem,
  summarize,
  setQuantity,
} from "./cart.js";
import { filterProducts } from "./search.js";
import { loadCart, saveCart } from "./storage.js";

const productList = document.querySelector("#products");
const productCount = document.querySelector("#product-count");
const statusMessage = document.querySelector("#message");
const count = document.querySelector("#count");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const cartMainSubtotal = document.querySelector("#cart-main-subtotal");
const cartMainShipping = document.querySelector("#cart-main-shipping");
const cartMainPayable = document.querySelector("#cart-main-payable");
const cartPopupToggle = document.querySelector("#cart-popup-toggle");
const cartPopup = document.querySelector("#cart-popup");
const cartPopupClose = document.querySelector("#cart-popup-close");
const cartPopupItems = document.querySelector("#cart-popup-items");
const cartPopupMessage = document.querySelector("#cart-popup-message");
const cartItemCount = document.querySelector("#cart-item-count");
const cartPopupSubtotal = document.querySelector("#cart-popup-subtotal");
const cartPopupShipping = document.querySelector("#cart-popup-shipping");
const cartPopupPayable = document.querySelector("#cart-popup-payable");
const cartPopupOrder = document.querySelector("#cart-popup-order");
const cartMainOrder = document.querySelector("#cart-main-order");
const checkoutDialog = document.querySelector("#checkout-dialog");
const checkoutClose = document.querySelector("#checkout-close");
const paymentMethodOptions = document.querySelectorAll(".payment-method-option");
const discountDialog = document.querySelector("#discount-dialog");
const discountClose = document.querySelector("#discount-close");
const discountProductImage = document.querySelector("#discount-product-image");
const discountRate = document.querySelector("#discount-rate");
const discountProductName = document.querySelector("#discount-product-name");
const discountOriginalPrice = document.querySelector(
  "#discount-original-price",
);
const discountSalePrice = document.querySelector("#discount-sale-price");
const priceFormatter = new Intl.NumberFormat("ko-KR");
const state = { cart: [] };

cartPopupToggle.addEventListener("click", () => {
  if (cartPopup.open) {
    cartPopup.close();
    return;
  }

  cartPopup.showModal();
  cartPopupToggle.setAttribute("aria-expanded", "true");
});

cartPopupClose.addEventListener("click", () => cartPopup.close());
cartPopup.addEventListener("close", () => {
  cartPopupToggle.setAttribute("aria-expanded", "false");
});

cartPopupOrder.addEventListener("click", () => checkoutDialog.showModal());
cartMainOrder.addEventListener("click", () => checkoutDialog.showModal());
checkoutClose.addEventListener("click", () => checkoutDialog.close());
discountClose.addEventListener("click", () => discountDialog.close());
paymentMethodOptions.forEach((option) => {
  option.addEventListener("click", () => {
    paymentMethodOptions.forEach((paymentOption) => {
      paymentOption.setAttribute(
        "aria-pressed",
        String(paymentOption === option),
      );
    });
  });
});

function showProducts(products, addToCart) {
  productList.replaceChildren();

  products.forEach((product) => {
    const card = document.createElement("li");
    card.className = "product-card";

    const art = document.createElement("img");
    art.className = "product-art";
    art.src = product.image;
    art.alt = `${product.name} 상품 사진`;
    art.loading = "lazy";
    art.decoding = "async";

    const info = document.createElement("div");
    info.className = "product-info";

    const id = document.createElement("p");
    id.className = "product-id";
    id.textContent = product.id;

    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "product-price";
    const currentPrice = document.createElement("strong");
    currentPrice.textContent = `${priceFormatter.format(product.price)}원`;
    if (
      Number.isInteger(product.originalPrice) &&
      Number.isInteger(product.discountRate) &&
      product.originalPrice > product.price
    ) {
      price.classList.add("product-price-discount");
      const badge = document.createElement("span");
      badge.className = "discount-badge";
      badge.textContent = `${product.discountRate}% 할인`;
      const originalPrice = document.createElement("del");
      originalPrice.textContent =
        `${priceFormatter.format(product.originalPrice)}원`;
      price.append(badge, originalPrice, currentPrice);
    } else {
      price.append(currentPrice);
    }

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = `${product.name} 담기`;
    addButton.addEventListener("click", () => addToCart(product.id));

    info.append(id, name, price, addButton);
    card.append(art, info);
    productList.append(card);
  });

  productCount.textContent = `총 ${products.length}개`;
  count.textContent = `상품 ${products.length}개`;
  statusMessage.textContent =
    products.length === 0 ? "등록된 상품이 없습니다." : "";
}

function createCartItem(item, product, update, idPrefix) {
  const cartItem = document.createElement("li");
  cartItem.className = `${idPrefix}-item cart-item`;

  const image = document.createElement("img");
  image.className = "cart-item-image";
  image.src = product.image;
  image.alt = "";
  image.decoding = "async";

  const content = document.createElement("div");
  content.className = "cart-item-content";

  const header = document.createElement("div");
  header.className = "cart-item-header";
  const details = document.createElement("div");
  details.className = "cart-item-details";
  const name = document.createElement("strong");
  name.className = "cart-item-name";
  name.textContent = product.name;
  const price = document.createElement("span");
  price.className = "cart-item-price";
  price.textContent = `${priceFormatter.format(product.price)}원`;
  details.append(name, price);

  const removeButton = document.createElement("button");
  removeButton.id = `${idPrefix}-delete-${item.productId}`;
  removeButton.className = "cart-item-remove";
  removeButton.type = "button";
  removeButton.textContent = "×";
  removeButton.setAttribute(
    "aria-label",
    `${product.name} 장바구니에서 삭제`,
  );
  removeButton.addEventListener("click", () => {
    update(() => removeItem(state.cart, item.productId));
  });
  header.append(details, removeButton);

  const quantityControls = document.createElement("div");
  quantityControls.className = "cart-item-quantity-controls";
  const quantityLabel = document.createElement("label");
  const quantityId = `${idPrefix}-quantity-${item.productId}`;
  quantityLabel.htmlFor = quantityId;
  quantityLabel.textContent = `${product.name} 수량`;

  const quantityInput = document.createElement("input");
  quantityInput.id = quantityId;
  quantityInput.type = "number";
  quantityInput.min = String(MIN_QTY);
  quantityInput.max = String(MAX_QTY);
  quantityInput.step = "1";
  quantityInput.value = String(item.quantity);
  quantityInput.addEventListener("change", () => {
    update(() =>
      setQuantity(state.cart, item.productId, Number(quantityInput.value)),
    );
  });

  const incrementButtons = document.createElement("div");
  incrementButtons.className = "cart-item-increment-buttons";
  for (const increment of [1, 5, 10]) {
    const button = document.createElement("button");
    button.id = `${idPrefix}-add-${item.productId}-${increment}`;
    button.type = "button";
    button.textContent = `+${increment}`;
    button.setAttribute(
      "aria-label",
      `${product.name} 수량 ${increment}개 추가`,
    );
    button.addEventListener("click", () => {
      update(() =>
        setQuantity(state.cart, item.productId, item.quantity + increment),
      );
    });
    incrementButtons.append(button);
  }

  const decrementButtons = document.createElement("div");
  decrementButtons.className = "cart-item-decrement-buttons";
  for (const decrement of [1, 5, 10]) {
    const button = document.createElement("button");
    button.id = `${idPrefix}-remove-${item.productId}-${decrement}`;
    button.type = "button";
    button.textContent = `-${decrement}`;
    button.disabled = item.quantity - decrement < MIN_QTY;
    button.setAttribute(
      "aria-label",
      `${product.name} 수량 ${decrement}개 빼기`,
    );
    button.addEventListener("click", () => {
      update(() =>
        setQuantity(state.cart, item.productId, item.quantity - decrement),
      );
    });
    decrementButtons.append(button);
  }

  quantityControls.append(
    quantityLabel,
    quantityInput,
    incrementButtons,
    decrementButtons,
  );
  content.append(header, quantityControls);
  cartItem.append(image, content);
  return cartItem;
}

function restoreCartFocus(controlId, container, fallback) {
  if (!controlId) {
    return;
  }

  const control = document.getElementById(controlId);
  if (control && !(control instanceof HTMLButtonElement && control.disabled)) {
    control.focus();
    return;
  }

  (container.querySelector(".cart-item-remove") ?? fallback).focus();
}

function showDiscountPopup(products) {
  const sessionKey = "baram-discount-popup-shown";
  if (sessionStorage.getItem(sessionKey) === "true") {
    return;
  }

  const product = products.find((candidate) => candidate.id === "P04");
  if (
    !product ||
    !Number.isInteger(product.originalPrice) ||
    !Number.isInteger(product.discountRate)
  ) {
    statusMessage.textContent = "할인 상품 정보를 불러오지 못했습니다.";
    return;
  }

  discountProductImage.src = product.image;
  discountProductImage.alt = `${product.name} 상품 사진`;
  discountRate.textContent = `${product.discountRate}% 할인`;
  discountProductName.textContent = product.name;
  discountOriginalPrice.textContent =
    `${priceFormatter.format(product.originalPrice)}원`;
  discountSalePrice.textContent = `${priceFormatter.format(product.price)}원`;
  sessionStorage.setItem(sessionKey, "true");
  discountDialog.showModal();
}

function showCart(products, update) {
  const focusedPopupControlId =
    cartPopup.open && cartPopup.contains(document.activeElement)
      ? document.activeElement.id
      : "";
  const focusedMainControlId = cartList.contains(document.activeElement)
    ? document.activeElement.id
    : "";
  cartList.replaceChildren();
  cartPopupItems.replaceChildren();
  cartPopupMessage.textContent = "";
  const { subtotal, shipping, payable } = summarize(state.cart, products);
  cartMainSubtotal.textContent = `${priceFormatter.format(subtotal)}원`;
  cartMainShipping.textContent = `${priceFormatter.format(shipping)}원`;
  cartMainPayable.textContent = `${priceFormatter.format(payable)}원`;
  cartPopupSubtotal.textContent = `${priceFormatter.format(subtotal)}원`;
  cartPopupShipping.textContent = `${priceFormatter.format(shipping)}원`;
  cartPopupPayable.textContent = `${priceFormatter.format(payable)}원`;
  cartPopupOrder.disabled = payable <= 0;
  cartMainOrder.disabled = payable <= 0;
  cartItemCount.textContent = String(
    state.cart.reduce((total, item) => total + item.quantity, 0),
  );

  if (state.cart.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "cart-empty-message";
    emptyMessage.textContent = "장바구니가 비어 있습니다.";
    cartList.append(emptyMessage);
    const popupEmptyMessage = document.createElement("li");
    popupEmptyMessage.className = "cart-empty-message";
    popupEmptyMessage.textContent = "장바구니가 비어 있습니다.";
    cartPopupItems.append(popupEmptyMessage);
    restoreCartFocus(
      focusedMainControlId,
      cartList,
      cartMainOrder.disabled ? cartPopupToggle : cartMainOrder,
    );
    restoreCartFocus(
      focusedPopupControlId,
      cartPopupItems,
      cartPopupClose,
    );
    return;
  }

  state.cart.forEach((item) => {
    const product = products.find(
      (candidate) => candidate.id === item.productId,
    );
    cartList.append(createCartItem(item, product, update, "cart-main"));
    cartPopupItems.append(createCartItem(item, product, update, "cart-popup"));
  });

  restoreCartFocus(focusedMainControlId, cartList, cartMainOrder);
  restoreCartFocus(focusedPopupControlId, cartPopupItems, cartPopupClose);
}

async function loadProducts() {
  let response;

  try {
    response = await fetch("./products.json");
  } catch (error) {
    console.error("상품 데이터를 불러오는 중 오류가 발생했습니다.", error);
    statusMessage.textContent = "상품 데이터를 불러오지 못했습니다.";
    productCount.textContent = "총 0개";
    return;
  }

  if (!response.ok) {
    statusMessage.textContent =
      `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
    productCount.textContent = "총 0개";
    return;
  }

  let products;
  try {
    products = await response.json();
  } catch (error) {
    console.error("상품 데이터를 읽는 중 오류가 발생했습니다.", error);
    statusMessage.textContent = "상품 데이터를 불러오지 못했습니다.";
    productCount.textContent = "총 0개";
    return;
  }

  if (!Array.isArray(products)) {
    statusMessage.textContent = "상품 데이터 형식이 올바르지 않습니다.";
    productCount.textContent = "총 0개";
    return;
  }

  const originalProducts = products.filter(
    (product) =>
      product !== null &&
      Number.isInteger(product.price) &&
      product.price >= 0,
  );
  const { cart, warning } = loadCart(localStorage, originalProducts);
  state.cart = cart;

  function update(change) {
    try {
      state.cart = change();
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }

      const message =
        `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
      statusMessage.textContent = message;
      cartPopupMessage.textContent = message;
      return;
    }

    saveCart(localStorage, state.cart);
    statusMessage.textContent = "";
    showCart(originalProducts, update);
  }

  const addToCart = (productId) => {
    update(() => addItem(state.cart, productId, 1));
  };

  showCart(originalProducts, update);
  showProducts(originalProducts, addToCart);
  if (warning) {
    statusMessage.textContent = warning;
  }
  showDiscountPopup(originalProducts);

  searchInput.addEventListener("input", () => {
    const filteredProducts = filterProducts(originalProducts, searchInput.value);
    showProducts(filteredProducts, addToCart);

    if (filteredProducts.length === 0) {
      statusMessage.textContent =
        "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.";
    }
  });

  resetButton.addEventListener("click", () => {
    searchInput.value = "";
    showProducts(originalProducts, addToCart);
    statusMessage.textContent = "";
  });
}

loadProducts();
