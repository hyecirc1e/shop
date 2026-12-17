import {
  addItem,
  MAX_QTY,
  MIN_QTY,
  removeItem,
  summarize,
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
const summary = document.querySelector("#summary");
const priceFormatter = new Intl.NumberFormat("ko-KR");
const state = { cart: [] };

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
    price.textContent = `${priceFormatter.format(product.price)}원`;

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

function showCart(products, update) {
  cartList.replaceChildren();
  const { subtotal, shipping, payable } = summarize(state.cart, products);
  summary.textContent =
    `소계 ${priceFormatter.format(subtotal)}원 · 배송비 ${priceFormatter.format(shipping)}원 · 합계 ${priceFormatter.format(payable)}원`;

  if (state.cart.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.textContent = "장바구니가 비어 있습니다.";
    cartList.append(emptyMessage);
    return;
  }

  state.cart.forEach((item) => {
    const product = products.find(
      (candidate) => candidate.id === item.productId,
    );
    const cartItem = document.createElement("li");

    const description = document.createElement("span");
    description.textContent =
      `${product.name} ${priceFormatter.format(product.price)}원`;

    const quantityId = `cart-quantity-${item.productId}`;
    const quantityLabel = document.createElement("label");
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
      update(() => {
        const cartProduct = state.cart.find(
          (cartItem) => cartItem.productId === item.productId,
        );
        cartProduct.quantity = parseInt(quantityInput.value, 10);
        return state.cart;
      });
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = `${product.name} 삭제`;
    removeButton.addEventListener("click", () => {
      update(() => removeItem(state.cart, item.productId));
    });

    cartItem.append(description, quantityLabel, quantityInput, removeButton);
    cartList.append(cartItem);
  });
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

      statusMessage.textContent =
        `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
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
