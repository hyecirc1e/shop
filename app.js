import { filterProducts } from "./search.js";

const productList = document.querySelector("#products");
const productCount = document.querySelector("#product-count");
const statusMessage = document.querySelector("#message");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const priceFormatter = new Intl.NumberFormat("ko-KR");

function showProducts(products) {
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

    info.append(id, name, price, addButton);
    card.append(art, info);
    productList.append(card);
  });

  productCount.textContent = `총 ${products.length}개`;
  statusMessage.textContent =
    products.length === 0 ? "등록된 상품이 없습니다." : "";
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
  showProducts(originalProducts);

  searchInput.addEventListener("input", () => {
    const filteredProducts = filterProducts(originalProducts, searchInput.value);
    showProducts(filteredProducts);

    if (filteredProducts.length === 0) {
      statusMessage.textContent =
        "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.";
    }
  });

  resetButton.addEventListener("click", () => {
    searchInput.value = "";
    showProducts(originalProducts);
    statusMessage.textContent = "";
  });
}

loadProducts();
