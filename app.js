const productList = document.querySelector("#product-list");
const productCount = document.querySelector("#product-count");
const statusMessage = document.querySelector("#products-status");
const priceFormatter = new Intl.NumberFormat("ko-KR");

function showProducts(products) {
  productList.replaceChildren();

  products.forEach((product) => {
    const card = document.createElement("article");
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

    info.append(id, name, price);
    card.append(art, info);
    productList.append(card);
  });

  productCount.textContent = `총 ${products.length}개`;
  statusMessage.textContent = "";
}

async function loadProducts() {
  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error(`상품 목록을 불러오지 못했습니다. (${response.status})`);
    }

    const products = await response.json();

    if (!Array.isArray(products)) {
      throw new Error("상품 목록 형식이 올바르지 않습니다.");
    }

    showProducts(products);
  } catch (error) {
    console.error("상품 목록을 불러오는 중 오류가 발생했습니다.", error);
    statusMessage.textContent =
      "상품 정보를 새로 불러오지 못했어요. 기본 상품을 표시하고 있어요.";
  }
}

loadProducts();
