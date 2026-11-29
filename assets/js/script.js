
// ============================================
// NEXORAX - MAIN JAVASCRIPT
// ============================================

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    // ============================================
    // 1. SELECT HTML ELEMENTS
    // ============================================

    const productContainer = document.querySelector(".product-container");

    const searchForm = document.querySelector(".header-search form");

    const searchInput = document.querySelector("#search");

    const categoryCards = document.querySelectorAll(".category-card");

    const cartLink = document.querySelector(
        '.header-actions a[href="#cart"]'
    );

    const newsletterForm = document.querySelector("#newsletter form");


    // Check that the product container exists.

    if (!productContainer) {
        console.error("Product container was not found.");
        return;
    }


    // ============================================
    // 2. GET PRODUCT INFORMATION FROM HTML
    // ============================================

    const productCards = Array.from(
        productContainer.querySelectorAll(".product-card")
    );


    // Convert product names into unique IDs.

    function createProductId(name, index) {

        const slug = name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        return slug || `product-${index + 1}`;
    }


    // Read the product details from each product card.

    const products = productCards.map(function (card, index) {

        const name = card.querySelector("h3")?.textContent.trim()
            || `Product ${index + 1}`;

        const category = card.querySelector(".product-category")
            ?.textContent.trim() || "Other";

        const priceText = card.querySelector(".product-price")
            ?.textContent.trim() || "0";

        const price = Number(
            priceText.replace(/[^\d.]/g, "")
        ) || 0;

        const image = card.querySelector("img")?.getAttribute("src") || "";

        const id = createProductId(name, index);

        // Store the ID on the original product card.

        card.dataset.productId = id;

        return {
            id: id,
            name: name,
            category: category,
            price: price,
            image: image
        };

    });


    // Make products easy to find using their IDs.

    const productById = new Map();

    products.forEach(function (product) {
        productById.set(product.id, product);
    });


    // ============================================
    // 3. SHOPPING CART DATA
    // ============================================

    const CART_STORAGE_KEY = "nexorax-cart";


    // Load saved cart information from the browser.

    function loadCart() {

        try {

            const savedCart = JSON.parse(
                localStorage.getItem(CART_STORAGE_KEY) || "[]"
            );

            if (!Array.isArray(savedCart)) {
                return {};
            }

            const loadedCart = {};

            savedCart.forEach(function (savedItem) {

                if (!savedItem || typeof savedItem.id !== "string") {
                    return;
                }

                // Only use products that still exist in our store.

                const product = productById.get(savedItem.id);

                const quantity = Number.parseInt(
                    savedItem.quantity,
                    10
                );

                if (!product || !Number.isInteger(quantity) || quantity < 1) {
                    return;
                }

                loadedCart[product.id] = {
                    ...product,
                    quantity: quantity
                };

            });

            return loadedCart;

        } catch (error) {

            console.warn("Could not load the saved cart:", error);

            return {};

        }

    }


    // Our cart stores products and their quantities.

    let cart = loadCart();


    // Save the current cart in the browser.

    function saveCart() {

        try {

            localStorage.setItem(
                CART_STORAGE_KEY,
                JSON.stringify(Object.values(cart))
            );

        } catch (error) {

            console.warn("Could not save the cart:", error);

        }

    }


    // Format prices in Pakistani Rupees.

    function formatPrice(amount) {

        return "Rs. " + amount.toLocaleString("en-PK");

    }


    // Count all products in the cart.

    function getCartQuantity() {

        return Object.values(cart).reduce(
            function (total, item) {
                return total + item.quantity;
            },
            0
        );

    }


    // Calculate the complete cart total.

    function getCartTotal() {

        return Object.values(cart).reduce(
            function (total, item) {
                return total + item.price * item.quantity;
            },
            0
        );

    }


    // ============================================
    // 4. CREATE THE SHOPPING CART WINDOW
    // ============================================

    const cartStyles = document.createElement("style");

    cartStyles.textContent = `

        #nexorax-cart-dialog {
            width: min(560px, calc(100% - 24px));
            max-height: 85vh;
            margin: auto;
            padding: 25px;
            border: none;
            border-radius: 16px;
            color: #24243a;
            background: #ffffff;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
        }

        #nexorax-cart-dialog::backdrop {
            background: rgba(20, 20, 40, 0.6);
        }

        .nexorax-cart-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            padding-bottom: 18px;
            border-bottom: 1px solid #e8e8ef;
        }

        .nexorax-cart-header h2 {
            font-size: 23px;
        }

        .nexorax-cart-close {
            width: 36px;
            height: 36px;
            border: none;
            border-radius: 50%;
            background: #f1f0fa;
            color: #24243a;
            font-size: 22px;
            cursor: pointer;
        }

        .nexorax-cart-items {
            display: flex;
            flex-direction: column;
            gap: 15px;
            max-height: 45vh;
            overflow-y: auto;
            padding: 20px 0;
        }

        .nexorax-cart-item {
            display: grid;
            grid-template-columns: 70px 1fr;
            gap: 13px;
            padding-bottom: 15px;
            border-bottom: 1px solid #eeeeF4;
        }

        .nexorax-cart-item img {
            width: 70px;
            height: 70px;
            object-fit: cover;
            border-radius: 8px;
        }

        .nexorax-cart-item h3 {
            font-size: 15px;
            margin-bottom: 4px;
        }

        .nexorax-cart-item p {
            font-size: 13px;
            color: #71718a;
        }

        .nexorax-cart-controls {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 9px;
            margin-top: 9px;
        }

        .nexorax-cart-controls button {
            min-width: 30px;
            min-height: 29px;
            padding: 4px 9px;
            border: 1px solid #e8e8ef;
            border-radius: 5px;
            background: #ffffff;
            cursor: pointer;
        }

        .nexorax-cart-controls .nexorax-remove {
            color: #c0392b;
        }

        .nexorax-cart-empty {
            padding: 30px 5px;
            text-align: center;
            color: #71718a;
        }

        .nexorax-cart-summary {
            border-top: 1px solid #e8e8ef;
            padding-top: 18px;
        }

        .nexorax-cart-total {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 17px;
            font-size: 18px;
            font-weight: 700;
        }

        .nexorax-checkout,
        .nexorax-continue {
            width: 100%;
            padding: 12px;
            margin-top: 9px;
            border: none;
            border-radius: 7px;
            font-weight: 700;
            cursor: pointer;
        }

        .nexorax-checkout {
            background: #5b4bdb;
            color: #ffffff;
        }

        .nexorax-continue {
            background: #f1f0fa;
            color: #24243a;
        }

        .nexorax-cart-message {
            margin-top: 12px;
            color: #71718a;
            font-size: 12px;
            text-align: center;
        }

        .nexorax-filter-message {
            margin-top: 12px;
            color: #71718a;
            font-size: 14px;
        }

        .nexorax-no-results {
            grid-column: 1 / -1;
            padding: 30px 15px;
            color: #71718a;
            text-align: center;
        }

        @media (max-width: 600px) {

            #nexorax-cart-dialog {
                padding: 18px;
            }

            .nexorax-cart-header h2 {
                font-size: 20px;
            }

        }

    `;

    document.head.appendChild(cartStyles);


    // Create the cart dialog.

    const cartDialog = document.createElement("dialog");

    cartDialog.id = "nexorax-cart-dialog";

    cartDialog.setAttribute(
        "aria-labelledby",
        "nexorax-cart-title"
    );

    cartDialog.innerHTML = `

        <div class="nexorax-cart-header">

            <h2 id="nexorax-cart-title">Your Shopping Cart</h2>

            <button
                type="button"
                class="nexorax-cart-close"
                aria-label="Close shopping cart"
            >
                &times;
            </button>

        </div>

        <div class="nexorax-cart-items"></div>

        <p class="nexorax-cart-empty">
            Your cart is currently empty.
        </p>

        <div class="nexorax-cart-summary">

            <div class="nexorax-cart-total">

                <span>Total:</span>

                <span class="nexorax-total-amount">Rs. 0</span>

            </div>

            <button type="button" class="nexorax-checkout">
                Continue to Checkout
            </button>

            <button type="button" class="nexorax-continue">
                Continue Shopping
            </button>

            <p class="nexorax-cart-message">
                Delivery charges are not included.
            </p>

        </div>

    `;

    document.body.appendChild(cartDialog);


    // Select elements inside the cart dialog.

    const cartItemsContainer = cartDialog.querySelector(
        ".nexorax-cart-items"
    );

    const emptyCartMessage = cartDialog.querySelector(
        ".nexorax-cart-empty"
    );

    const totalAmountElement = cartDialog.querySelector(
        ".nexorax-total-amount"
    );

    const closeCartButton = cartDialog.querySelector(
        ".nexorax-cart-close"
    );

    const continueShoppingButton = cartDialog.querySelector(
        ".nexorax-continue"
    );

    const checkoutButton = cartDialog.querySelector(
        ".nexorax-checkout"
    );


    // ============================================
    // 5. UPDATE THE CART COUNT
    // ============================================

    function updateCartCount() {

        if (!cartLink) {
            return;
        }

        const quantity = getCartQuantity();

        cartLink.textContent = quantity > 0
            ? `Shopping Cart (${quantity})`
            : "Shopping Cart";

        cartLink.setAttribute(
            "aria-label",
            `Shopping cart, ${quantity} items`
        );

    }


    // ============================================
    // 6. DISPLAY CART PRODUCTS
    // ============================================

    function renderCart() {

        const cartProducts = Object.values(cart);

        cartItemsContainer.replaceChildren();

        // Show the empty-cart message when necessary.

        emptyCartMessage.hidden = cartProducts.length > 0;

        // Display every product in the cart.

        cartProducts.forEach(function (item) {

            const cartItem = document.createElement("article");

            cartItem.className = "nexorax-cart-item";


            // Product Image

            const image = document.createElement("img");

            image.src = item.image;

            image.alt = item.name;


            // Product Information

            const information = document.createElement("div");

            const name = document.createElement("h3");

            name.textContent = item.name;

            const price = document.createElement("p");

            price.textContent = formatPrice(item.price);


            // Quantity Controls

            const controls = document.createElement("div");

            controls.className = "nexorax-cart-controls";


            const decreaseButton = document.createElement("button");

            decreaseButton.type = "button";

            decreaseButton.textContent = "−";

            decreaseButton.setAttribute(
                "aria-label",
                `Decrease quantity of ${item.name}`
            );

            decreaseButton.dataset.action = "decrease";

            decreaseButton.dataset.productId = item.id;


            const quantityText = document.createElement("span");

            quantityText.textContent = item.quantity;


            const increaseButton = document.createElement("button");

            increaseButton.type = "button";

            increaseButton.textContent = "+";

            increaseButton.setAttribute(
                "aria-label",
                `Increase quantity of ${item.name}`
            );

            increaseButton.dataset.action = "increase";

            increaseButton.dataset.productId = item.id;


            const removeButton = document.createElement("button");

            removeButton.type = "button";

            removeButton.textContent = "Remove";

            removeButton.className = "nexorax-remove";

            removeButton.dataset.action = "remove";

            removeButton.dataset.productId = item.id;


            // Add controls to the product information.

            controls.append(
                decreaseButton,
                quantityText,
                increaseButton,
                removeButton
            );


            information.append(
                name,
                price,
                controls
            );


            cartItem.append(
                image,
                information
            );


            cartItemsContainer.appendChild(cartItem);

        });


        // Update the final amount.

        totalAmountElement.textContent = formatPrice(
            getCartTotal()
        );


        // Update the number shown in the header.

        updateCartCount();

    }


    // ============================================
    // 7. ADD PRODUCTS TO CART
    // ============================================

    productContainer.addEventListener("click", function (event) {

        const button = event.target.closest(
            ".product-card button"
        );

        if (!button) {
            return;
        }


        const productCard = button.closest(".product-card");

        if (!productCard) {
            return;
        }


        const productId = productCard.dataset.productId;

        const product = productById.get(productId);

        if (!product) {
            return;
        }


        // Check whether the product is already in the cart.

        if (cart[productId]) {

            cart[productId].quantity++;

        } else {

            cart[productId] = {
                ...product,
                quantity: 1
            };

        }


        // Save and display the updated cart.

        saveCart();

        renderCart();


        // Give visual feedback on the button.

        const originalText = button.textContent;

        button.textContent = "Added to Cart";

        setTimeout(function () {

            if (button.isConnected) {
                button.textContent = originalText;
            }

        }, 1200);

    });


    // ============================================
    // 8. INCREASE, DECREASE AND REMOVE PRODUCTS
    // ============================================

    cartDialog.addEventListener("click", function (event) {

        const button = event.target.closest(
            "button[data-action]"
        );

        if (!button) {
            return;
        }


        const action = button.dataset.action;

        const productId = button.dataset.productId;

        const item = cart[productId];

        if (!item) {
            return;
        }


        if (action === "increase") {

            item.quantity++;

        }


        else if (action === "decrease") {

            item.quantity--;

            // Remove an item when its quantity reaches zero.

            if (item.quantity <= 0) {

                delete cart[productId];

            }

        }


        else if (action === "remove") {

            delete cart[productId];

        }


        // Save changes and refresh the cart.

        saveCart();

        renderCart();

    });


    // ============================================
    // 9. OPEN AND CLOSE SHOPPING CART
    // ============================================

    if (cartLink) {

        cartLink.addEventListener("click", function (event) {

            event.preventDefault();

            renderCart();

            cartDialog.showModal();

        });

    }


    closeCartButton.addEventListener("click", function () {

        cartDialog.close();

    });


    continueShoppingButton.addEventListener("click", function () {

        cartDialog.close();

    });


    // Close the cart when the user clicks outside its box.

    cartDialog.addEventListener("click", function (event) {

        if (event.target === cartDialog) {

            cartDialog.close();

        }

    });


    // ============================================
    // 10. PRODUCT SEARCH AND FILTERING
    // ============================================

    let selectedCategory = "";


    // Create a message for filter results.

    const productSection = document.querySelector("#products");

    const sectionHeading = productSection?.querySelector(
        ".section-heading"
    );


    const filterMessage = document.createElement("p");

    filterMessage.className = "nexorax-filter-message";

    filterMessage.setAttribute("aria-live", "polite");

    if (sectionHeading) {

        sectionHeading.appendChild(filterMessage);

    }


    // Message shown when no product matches.

    const noResultsMessage = document.createElement("p");

    noResultsMessage.className = "nexorax-no-results";

    noResultsMessage.textContent =
        "No products found. Try another search.";

    noResultsMessage.hidden = true;

    productContainer.appendChild(noResultsMessage);


    // Filter products based on search and category.

    function filterProducts() {

        const searchText = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        let visibleProducts = 0;


        productCards.forEach(function (card) {

            const productName = card.querySelector("h3")
                ?.textContent.toLowerCase() || "";

            const productCategory = card.querySelector(
                ".product-category"
            )?.textContent.toLowerCase() || "";


            const matchesSearch =
                productName.includes(searchText) ||
                productCategory.includes(searchText);


            const matchesCategory =
                selectedCategory === "" ||
                productCategory === selectedCategory.toLowerCase();


            const shouldShow =
                matchesSearch && matchesCategory;


            card.hidden = !shouldShow;


            if (shouldShow) {
                visibleProducts++;
            }

        });


        // Update the results message.

        if (visibleProducts === 0) {

            noResultsMessage.hidden = false;

        } else {

            noResultsMessage.hidden = true;

        }


        if (searchText && selectedCategory) {

            filterMessage.textContent =
                `Showing ${visibleProducts} result(s) for "${searchText}" in ${selectedCategory}.`;

        }

        else if (searchText) {

            filterMessage.textContent =
                `Showing ${visibleProducts} result(s) for "${searchText}".`;

        }

        else if (selectedCategory) {

            filterMessage.textContent =
                `Showing ${visibleProducts} product(s) in ${selectedCategory}.`;

        }

        else {

            filterMessage.textContent =
                `Showing all ${visibleProducts} products.`;

        }

    }


    // Search when the user types.

    if (searchInput) {

        searchInput.addEventListener("input", filterProducts);

    }


    // Handle the search form submission.

    if (searchForm) {

        searchForm.addEventListener("submit", function (event) {

            event.preventDefault();

            filterProducts();

            productSection.scrollIntoView({
                behavior: "smooth"
            });

        });

    }


    // ============================================
    // 11. CATEGORY FILTERING
    // ============================================

    categoryCards.forEach(function (categoryCard) {

        const categoryHeading = categoryCard.querySelector("h3");

        const categoryLink = categoryCard.querySelector("a");


        if (!categoryHeading || !categoryLink) {
            return;
        }


        categoryLink.addEventListener("click", function (event) {

            event.preventDefault();


            selectedCategory = categoryHeading.textContent.trim();


            // Update the product list.

            filterProducts();


            // Move the user to the products section.

            productSection.scrollIntoView({
                behavior: "smooth"
            });

        });

    });


    // Clicking the Products navigation link shows all products.

    const productsNavigationLink = document.querySelector(
        '#header nav a[href="#products"]'
    );

    if (productsNavigationLink) {

        productsNavigationLink.addEventListener("click", function () {

            selectedCategory = "";

            if (searchInput) {
                searchInput.value = "";
            }

            filterProducts();

        });

    }


    // ============================================
    // 12. NEWSLETTER FORM VALIDATION
    // ============================================

    if (newsletterForm) {

        const emailInput = newsletterForm.querySelector(
            'input[type="email"]'
        );


        // Create a status message for the newsletter.

        const newsletterStatus = document.createElement("p");

        newsletterStatus.className = "nexorax-newsletter-status";

        newsletterStatus.setAttribute("role", "status");

        newsletterStatus.setAttribute("aria-live", "polite");

        newsletterStatus.style.marginTop = "12px";

        newsletterStatus.style.fontSize = "13px";

        newsletterForm.insertAdjacentElement(
            "afterend",
            newsletterStatus
        );


        newsletterForm.addEventListener("submit", function (event) {

            event.preventDefault();


            if (!emailInput) {
                return;
            }


            // Check if the email field is empty.

            if (!emailInput.value.trim()) {

                emailInput.setCustomValidity(
                    "Please enter your email address."
                );

                emailInput.reportValidity();

                emailInput.setCustomValidity("");

                return;

            }


            // Check whether the email format is valid.

            if (!emailInput.checkValidity()) {

                emailInput.reportValidity();

                return;

            }


            // This is only frontend validation.
            // No email is sent to a server yet.

            newsletterStatus.textContent =
                "Your email is valid. Newsletter sign-ups will be connected to the backend later.";


            newsletterForm.reset();

        });

    }


    // ============================================
    // 13. INITIAL PAGE SETUP
    // ============================================

    // Display the initial product count.

    filterProducts();


    // Display the saved cart count.

    updateCartCount();


    // Prepare the cart contents.

    renderCart();


    console.log("NexoraX JavaScript loaded successfully.");

});
