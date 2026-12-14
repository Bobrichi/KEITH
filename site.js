document.querySelectorAll(".home-header").forEach((header) => {
  const toggle = header.querySelector(".home-menu-toggle");
  const navigation = header.querySelector(".home-nav");

  if (!toggle || !navigation) {
    return;
  }

  const closeMenu = () => {
    header.classList.remove("is-menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
      return;
    }

    header.classList.add("is-menu-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close navigation menu");
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("is-menu-open")) {
      closeMenu();
      toggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 850) {
      closeMenu();
    }
  });
});

const shopPage = document.querySelector(".shop-page");

if (shopPage) {
  const productCards = Array.from(shopPage.querySelectorAll("[data-shop-product]"));
  const products = new Map(productCards.map((card) => [
    card.dataset.productId,
    {
      name: card.dataset.productName,
      category: card.dataset.productCategory,
    },
  ]));
  const cart = new Map();
  const cartDialog = shopPage.querySelector("[data-cart-dialog]");
  const cartItems = shopPage.querySelector("[data-cart-items]");
  const cartCount = shopPage.querySelector("[data-cart-count]");
  const cartOpen = shopPage.querySelector("[data-cart-open]");
  const cartCheckout = shopPage.querySelector("[data-cart-checkout]");
  const shopStatus = shopPage.querySelector("[data-shop-status]");
  const whatsappNumber = "256704696419";

  const updateCart = () => {
    const itemCount = Array.from(cart.values()).reduce((total, quantity) => total + quantity, 0);
    cartCount.textContent = String(itemCount);
    cartOpen.setAttribute("aria-label", `Your bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`);
    cartItems.replaceChildren();

    if (cart.size === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "shop-cart-empty";
      emptyMessage.textContent = "Your bag is empty. Add a few beauty favourites to get started.";
      cartItems.append(emptyMessage);
      cartCheckout.setAttribute("aria-disabled", "true");
      cartCheckout.setAttribute("tabindex", "-1");
      cartCheckout.href = `https://wa.me/${whatsappNumber}`;
      return;
    }

    cartCheckout.removeAttribute("aria-disabled");
    cartCheckout.removeAttribute("tabindex");
    const orderLines = ["Hello Rich Glam Studio, I’d like to order:"];

    cart.forEach((quantity, productId) => {
      const product = products.get(productId);
      const row = document.createElement("div");
      row.className = "shop-cart-item";

      const detail = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = product.name;
      const category = document.createElement("span");
      category.textContent = `${product.category} · Price to confirm`;
      detail.append(name, category);

      const controls = document.createElement("div");
      controls.className = "shop-cart-quantity";
      const decrease = document.createElement("button");
      decrease.type = "button";
      decrease.dataset.cartAction = "decrease";
      decrease.dataset.productId = productId;
      decrease.setAttribute("aria-label", `Remove one ${product.name}`);
      decrease.textContent = "−";
      const quantityLabel = document.createElement("span");
      quantityLabel.textContent = String(quantity);
      const increase = document.createElement("button");
      increase.type = "button";
      increase.dataset.cartAction = "increase";
      increase.dataset.productId = productId;
      increase.setAttribute("aria-label", `Add one ${product.name}`);
      increase.textContent = "+";
      controls.append(decrease, quantityLabel, increase);
      row.append(detail, controls);
      cartItems.append(row);
      orderLines.push(`- ${product.name} x ${quantity}`);
    });

    orderLines.push("", "Please confirm availability and total price.");
    cartCheckout.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderLines.join("\n"))}`;
  };

  shopPage.querySelectorAll("[data-shop-filter]").forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
      const selectedCategory = filterButton.dataset.shopFilter;
      shopPage.querySelectorAll("[data-shop-filter]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button === filterButton));
      });
      productCards.forEach((card) => {
        card.hidden = selectedCategory !== "all" && card.dataset.productCategory !== selectedCategory;
      });
    });
  });

  shopPage.querySelectorAll("[data-add-to-bag]").forEach((button) => {
    button.addEventListener("click", () => {
      const productId = button.dataset.addToBag;
      cart.set(productId, (cart.get(productId) || 0) + 1);
      updateCart();
      shopStatus.textContent = `${products.get(productId).name} added to your bag.`;
    });
  });

  cartItems.addEventListener("click", (event) => {
    if (!(event.target instanceof HTMLButtonElement)) {
      return;
    }

    const { cartAction, productId } = event.target.dataset;
    const quantity = cart.get(productId);
    if (!quantity) {
      return;
    }

    if (cartAction === "increase") {
      cart.set(productId, quantity + 1);
    } else if (cartAction === "decrease") {
      if (quantity === 1) {
        cart.delete(productId);
      } else {
        cart.set(productId, quantity - 1);
      }
    } else {
      return;
    }

    updateCart();
  });

  cartOpen.addEventListener("click", () => cartDialog.showModal());
  shopPage.querySelector("[data-cart-close]").addEventListener("click", () => cartDialog.close());
  cartCheckout.addEventListener("click", (event) => {
    if (cart.size === 0) {
      event.preventDefault();
    }
  });

  updateCart();
}
