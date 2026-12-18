
const products = [
    {id:1,name:"Classic Analog Watch",brand:"TIMEZONE",category:"Accessories",price:1299,mrp:2499,rating:4.4,image:"images/categories/img1.webp"},
    {id:2,name:"Premium Casual Sneakers",brand:"PUMA",category:"Footwear",price:1899,mrp:3499,rating:4.5,image:"images/categories/img2.webp"},
    {id:3,name:"Elegant Women's Handbag",brand:"ACCESSORIZE",category:"Accessories",price:1599,mrp:2799,rating:4.3,image:"images/categories/img3.webp"},
    {id:4,name:"Stylish Fashion Sunglasses",brand:"ROADSTER",category:"Accessories",price:799,mrp:1499,rating:4.2,image:"images/categories/img4.webp"},
    {id:5,name:"Luxury Fragrance Perfume",brand:"FOGG",category:"Beauty",price:999,mrp:1799,rating:4.5,image:"images/categories/img5.webp"},
    {id:6,name:"Wireless Bluetooth Headphones",brand:"BOAT",category:"Electronics",price:1499,mrp:2999,rating:4.4,image:"images/categories/img6.webp"},
    {id:7,name:"Elegant Fashion Jewellery Set",brand:"ZAVERI PEARLS",category:"Accessories",price:699,mrp:1299,rating:4.3,image:"images/categories/img7.webp"},
    {id:8,name:"Men's Casual Wear Collection",brand:"ROADSTER",category:"Men",price:1199,mrp:2299,rating:4.4,image:"images/categories/img8.webp"},
    {id:9,name:"Women's Ethnic Wear",brand:"BIBA",category:"Women",price:1799,mrp:3499,rating:4.6,image:"images/categories/img9.webp"},
    {id:10,name:"Premium Beauty Essentials Kit",brand:"MAYBELLINE",category:"Beauty",price:899,mrp:1599,rating:4.5,image:"images/categories/img10.webp"}
];

const formatPrice = price => "₹" + price.toLocaleString("en-IN");

function getSavedData(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch {
        return fallback;
    }
}

let bag = getSavedData("myntraBag", []);
let wishlist = getSavedData("myntraWishlist", []);
let selectedCategory = "All";
let searchText = "";

bag = bag.map(item => {
    if (typeof item === "number") {
        return {id:item,quantity:1};
    }

    return {
        id:item.id,
        quantity:item.quantity || 1
    };
});

wishlist = wishlist.filter(id => products.some(product => product.id === id));

const header = document.querySelector("header");
const footer = document.querySelector("footer");
const searchInput = document.querySelector(".search_input");
const actionItems = document.querySelectorAll(".action_container");

const productsSection = document.createElement("section");
productsSection.className = "category_section";
productsSection.id = "products-section";

productsSection.innerHTML = `
    <h2 class="category_heading" id="products-heading">SHOP THE COLLECTION</h2>

    <div class="shop-controls">
        <p id="product-count"></p>

        <select id="sort-products">
            <option value="default">Recommended</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Best Discount</option>
        </select>

        <button id="clear-filter">Show All</button>
    </div>

    <div class="product-grid" id="product-grid"></div>

    <p id="no-products" hidden>No products found.</p>
`;

footer.parentNode.insertBefore(productsSection, footer);

const extraStyle = document.createElement("style");

extraStyle.textContent = `
.shop-controls {
    display:flex;
    align-items:center;
    justify-content:space-between;
    flex-wrap:wrap;
    gap:12px;
    padding:15px 30px;
    color:white;
}

.shop-controls select,
.shop-controls button {
    padding:10px 14px;
    border:1px solid var(--gold,#D8B76A);
    border-radius:5px;
    cursor:pointer;
}

.shop-controls select {
    background:#fff;
    color:#333;
}

.shop-controls button {
    background:var(--red,#A83D48);
    color:white;
}

.product-grid {
    display:grid;
    grid-template-columns:repeat(5,minmax(0,1fr));
    gap:20px;
    padding:20px 30px 40px;
}

.product-card {
    background:#fff;
    color:#292929;
    border:1px solid var(--gold,#D8B76A);
    border-radius:9px;
    overflow:hidden;
    transition:transform .25s,box-shadow .25s;
}

.product-card:hover {
    transform:translateY(-5px);
    box-shadow:0 8px 20px #0003;
}

.product-image-wrap {
    position:relative;
    overflow:hidden;
}

.product-card img {
    width:100%;
    aspect-ratio:4/5;
    object-fit:cover;
    display:block;
    transition:transform .4s;
}

.product-card:hover img {
    transform:scale(1.04);
}

.discount-tag {
    position:absolute;
    top:10px;
    left:10px;
    padding:5px 8px;
    background:var(--red,#A83D48);
    color:white;
    border-radius:3px;
    font-size:11px;
}

.product-info {
    padding:13px;
}

.product-info h3 {
    margin-bottom:7px;
    font-size:15px;
}

.product-info p {
    font-size:13px;
    margin-bottom:8px;
}

.product-rating {
    color:#16865a;
    font-size:12px;
    margin-bottom:9px;
}

.product-price {
    display:flex;
    flex-wrap:wrap;
    gap:7px;
    align-items:center;
    font-size:13px;
}

.product-price del {
    color:#888;
}

.product-price span {
    color:#158e5a;
}

.product-card button,
.shop-modal button,
.shop-panel button {
    padding:10px;
    border:1px solid var(--gold,#D8B76A);
    border-radius:4px;
    background:var(--red,#A83D48);
    color:white;
    cursor:pointer;
}

.product-card button {
    width:100%;
    margin-top:10px;
}

.product-card button:hover,
.shop-modal button:hover,
.shop-panel button:hover {
    background:var(--dark-green,#158e5a);
}

.product-card .wishlist-product {
    background:#fff;
    color:var(--red,#A83D48);
}

.shop-panel {
    position:fixed;
    z-index:1001;
    top:0;
    right:0;
    width:min(420px,100%);
    height:100vh;
    overflow-y:auto;
    padding:20px;
    background:#fff;
    color:#292929;
    box-shadow:0 0 25px #0004;
    transform:translateX(110%);
    transition:transform .3s;
}

.shop-panel.open {
    transform:translateX(0);
}

.shop-panel h2 {
    margin-bottom:20px;
}

.shop-panel .close-shop {
    float:right;
    border:0;
    background:transparent;
    color:#333;
    font-size:25px;
    cursor:pointer;
}

.shop-item {
    display:flex;
    gap:12px;
    padding:14px 0;
    border-bottom:1px solid #ddd;
}

.shop-item img {
    width:85px;
    height:100px;
    object-fit:cover;
}

.shop-item-info {
    flex:1;
    font-size:13px;
}

.shop-item-info button {
    margin:8px 4px 0 0;
    padding:6px 10px;
}

.shop-overlay {
    position:fixed;
    inset:0;
    z-index:1000;
    background:#0008;
    display:none;
}

.shop-overlay.open {
    display:block;
}

.shop-modal {
    position:fixed;
    z-index:1002;
    top:50%;
    left:50%;
    width:min(420px,90%);
    max-height:85vh;
    overflow:auto;
    padding:22px;
    border:1px solid var(--gold,#D8B76A);
    border-radius:10px;
    background:#fff;
    color:#292929;
    transform:translate(-50%,-50%);
    display:none;
}

.shop-modal.open {
    display:block;
}

.shop-modal input,
.shop-modal textarea {
    display:block;
    width:100%;
    margin:10px 0;
    padding:11px;
    border:1px solid #ccc;
    border-radius:5px;
}

.shop-modal button {
    width:100%;
    margin-top:10px;
}

.shop-toast {
    position:fixed;
    z-index:1100;
    bottom:25px;
    left:50%;
    transform:translateX(-50%);
    padding:12px 20px;
    border:1px solid var(--gold,#D8B76A);
    border-radius:5px;
    background:#263238;
    color:white;
    opacity:0;
    transition:opacity .25s;
    pointer-events:none;
}

.shop-toast.show {
    opacity:1;
}

#no-products {
    text-align:center;
    padding:30px;
    color:white;
}

@media(max-width:1100px) {
    .product-grid {
        grid-template-columns:repeat(4,minmax(0,1fr));
    }
}

@media(max-width:800px) {
    .product-grid {
        grid-template-columns:repeat(3,minmax(0,1fr));
    }
}

@media(max-width:550px) {
    .product-grid {
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;
        padding:15px 10px;
    }

    .product-info {
        padding:9px;
    }

    .shop-controls {
        padding:12px;
    }
}
`;

document.head.appendChild(extraStyle);

document.body.insertAdjacentHTML("beforeend", `
    <div class="shop-overlay" id="shop-overlay"></div>

    <aside class="shop-panel" id="bag-panel">
        <button class="close-shop" data-close>&times;</button>
        <h2>My Shopping Bag</h2>
        <div id="bag-content"></div>
        <div id="bag-total"></div>
    </aside>

    <aside class="shop-panel" id="wishlist-panel">
        <button class="close-shop" data-close>&times;</button>
        <h2>My Wishlist</h2>
        <div id="wishlist-content"></div>
    </aside>

    <section class="shop-modal" id="profile-modal">
        <button class="close-shop" data-close>&times;</button>
        <h2>My Profile</h2>
        <form id="profile-form">
            <input id="profile-name" placeholder="Your Name" required>
            <input id="profile-email" type="email" placeholder="Your Email" required>
            <button type="submit">Save Profile</button>
        </form>
        <p id="profile-message"></p>
    </section>

    <section class="shop-modal" id="checkout-modal">
        <button class="close-shop" data-close>&times;</button>
        <h2>Delivery Details</h2>
        <form id="checkout-form">
            <input id="customer-name" placeholder="Full Name" required>
            <input id="customer-phone" type="tel" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="Mobile Number" required>
            <textarea id="customer-address" placeholder="Delivery Address" required></textarea>
            <p id="checkout-total"></p>
            <button type="submit">Place Demo Order</button>
        </form>
        <p>Demo checkout only. No payment will be collected.</p>
    </section>

    <div class="shop-toast" id="shop-toast"></div>
`);

const overlay = document.getElementById("shop-overlay");

function saveData() {
    localStorage.setItem("myntraBag", JSON.stringify(bag));
    localStorage.setItem("myntraWishlist", JSON.stringify(wishlist));
    updateActionLabels();
}

function notify(message) {
    const toast = document.getElementById("shop-toast");
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(notify.timer);

    notify.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

function updateActionLabels() {
    if (actionItems.length >= 3) {
        actionItems[1].querySelector(".action_name").textContent =
            `Wishlist (${wishlist.length})`;

        actionItems[2].querySelector(".action_name").textContent =
            `Bag (${bag.reduce((sum,item) => sum + item.quantity,0)})`;
    }
}

function displayProducts() {
    let filtered = products.filter(product => {
        const categoryMatch =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        const searchMatch =
            `${product.name} ${product.brand} ${product.category}`
            .toLowerCase()
            .includes(searchText);

        return categoryMatch && searchMatch;
    });

    const sortValue = document.getElementById("sort-products").value;

    if (sortValue === "low") {
        filtered.sort((a,b) => a.price - b.price);
    } else if (sortValue === "high") {
        filtered.sort((a,b) => b.price - a.price);
    } else if (sortValue === "rating") {
        filtered.sort((a,b) => b.rating - a.rating);
    } else if (sortValue === "discount") {
        filtered.sort((a,b) =>
            (b.mrp - b.price) / b.mrp -
            (a.mrp - a.price) / a.mrp
        );
    }

    document.getElementById("product-count").textContent =
        `${filtered.length} Products`;

    document.getElementById("products-heading").textContent =
        selectedCategory === "All"
            ? "SHOP THE COLLECTION"
            : `SHOP ${selectedCategory.toUpperCase()}`;

    document.getElementById("no-products").hidden =
        filtered.length > 0;

    document.getElementById("product-grid").innerHTML =
        filtered.map(product => {
            const discount = Math.round(
                (1 - product.price / product.mrp) * 100
            );

            return `
                <article class="product-card">
                    <div class="product-image-wrap">
                        <img src="${product.image}" alt="${product.name}" loading="lazy"
                            onerror="this.onerror=null;this.src='https://placehold.co/500x600/f1e8df/263238?text=Product+Image'">
                        <span class="discount-tag">${discount}% OFF</span>
                    </div>

                    <div class="product-info">
                        <h3>${product.brand}</h3>
                        <p>${product.name}</p>
                        <div class="product-rating">★ ${product.rating} | Customer Rating</div>

                        <div class="product-price">
                            <strong>${formatPrice(product.price)}</strong>
                            <del>${formatPrice(product.mrp)}</del>
                            <span>${discount}% OFF</span>
                        </div>

                        <button data-add="${product.id}">ADD TO BAG</button>
                        <button class="wishlist-product" data-wishlist="${product.id}">
                            ${wishlist.includes(product.id) ? "♥ WISHLISTED" : "♡ WISHLIST"}
                        </button>
                    </div>
                </article>
            `;
        }).join("");
}

function openPanel(id) {
    closeAll();
    document.getElementById(id).classList.add("open");
    overlay.classList.add("open");
}

function openModal(id) {
    closeAll();
    document.getElementById(id).classList.add("open");
    overlay.classList.add("open");
}

function closeAll() {
    document.querySelectorAll(".shop-panel,.shop-modal").forEach(element => {
        element.classList.remove("open");
    });

    overlay.classList.remove("open");
}

function addToBag(id) {
    const item = bag.find(item => item.id === id);

    if (item) {
        item.quantity++;
    } else {
        bag.push({id,quantity:1});
    }

    saveData();
    displayBag();
    displayProducts();
    notify("Product added to bag!");
}

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
        notify("Removed from wishlist");
    } else {
        wishlist.push(id);
        notify("Added to wishlist");
    }

    saveData();
    displayWishlist();
    displayProducts();
}

function displayBag() {
    const container = document.getElementById("bag-content");

    if (bag.length === 0) {
        container.innerHTML = "<p>Your shopping bag is empty.</p>";
        document.getElementById("bag-total").innerHTML = "";
        return;
    }

    container.innerHTML = bag.map(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return "";

        return `
            <div class="shop-item">
                <img src="${product.image}" alt="${product.name}">
                <div class="shop-item-info">
                    <strong>${product.brand}</strong>
                    <p>${product.name}</p>
                    <strong>${formatPrice(product.price)}</strong>
                    <p>Quantity: ${item.quantity}</p>
                    <button data-quantity="${product.id}" data-change="-1">−</button>
                    <button data-quantity="${product.id}" data-change="1">+</button>
                    <button data-remove="${product.id}">Remove</button>
                </div>
            </div>
        `;
    }).join("");

    const subtotal = bag.reduce((sum,item) => {
        const product = products.find(p => p.id === item.id);
        return sum + (product ? product.price * item.quantity : 0);
    },0);

    const delivery = subtotal >= 999 ? 0 : 49;
    const total = subtotal + delivery;

    document.getElementById("bag-total").innerHTML = `
        <hr>
        <p>Subtotal: <strong>${formatPrice(subtotal)}</strong></p>
        <p>Delivery: <strong>${delivery === 0 ? "FREE" : formatPrice(delivery)}</strong></p>
        <h3>Total: ${formatPrice(total)}</h3>
        <button id="checkout-button">CHECKOUT</button>
        <p>${delivery === 0 ? "Free delivery unlocked!" : `Add ${formatPrice(999-subtotal)} more for free delivery.`}</p>
    `;
}

function displayWishlist() {
    const container = document.getElementById("wishlist-content");

    const items = products.filter(product =>
        wishlist.includes(product.id)
    );

    if (!items.length) {
        container.innerHTML = "<p>Your wishlist is empty.</p>";
        return;
    }

    container.innerHTML = items.map(product => `
        <div class="shop-item">
            <img src="${product.image}" alt="${product.name}">
            <div class="shop-item-info">
                <strong>${product.brand}</strong>
                <p>${product.name}</p>
                <strong>${formatPrice(product.price)}</strong>
                <button data-add="${product.id}">ADD TO BAG</button>
                <button data-remove-wishlist="${product.id}">Remove</button>
            </div>
        </div>
    `).join("");
}

header.addEventListener("click", event => {
    const navLink = event.target.closest(".nav_bar a");

    if (navLink) {
        event.preventDefault();

        const category = navLink.textContent.trim().replace("NEW","");

        selectedCategory = ["Men","Women","Beauty"].includes(category)
            ? category
            : "All";

        searchText = "";
        searchInput.value = "";

        displayProducts();
        productsSection.scrollIntoView({behavior:"smooth"});
    }

    const action = event.target.closest(".action_container");

    if (action) {
        const index = [...actionItems].indexOf(action);

        if (index === 0) {
            openModal("profile-modal");
        } else if (index === 1) {
            displayWishlist();
            openPanel("wishlist-panel");
        } else if (index === 2) {
            displayBag();
            openPanel("bag-panel");
        }
    }
});

searchInput.addEventListener("input", () => {
    searchText = searchInput.value.trim().toLowerCase();
    selectedCategory = "All";
    displayProducts();
});

document.getElementById("sort-products").addEventListener("change",displayProducts);

document.getElementById("clear-filter").addEventListener("click",() => {
    selectedCategory = "All";
    searchText = "";
    searchInput.value = "";
    document.getElementById("sort-products").value = "default";
    displayProducts();
});

document.addEventListener("click",event => {
    const addButton = event.target.closest("[data-add]");
    const wishlistButton = event.target.closest("[data-wishlist]");
    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");
    const removeWishlistButton = event.target.closest("[data-remove-wishlist]");

    if (addButton) {
        addToBag(Number(addButton.dataset.add));
    }

    if (wishlistButton) {
        toggleWishlist(Number(wishlistButton.dataset.wishlist));
    }

    if (quantityButton) {
        const item = bag.find(item =>
            item.id === Number(quantityButton.dataset.quantity)
        );

        if (item) {
            item.quantity += Number(quantityButton.dataset.change);
        }

        bag = bag.filter(item => item.quantity > 0);

        saveData();
        displayBag();
    }

    if (removeButton) {
        bag = bag.filter(item =>
            item.id !== Number(removeButton.dataset.remove)
        );

        saveData();
        displayBag();
        notify("Product removed from bag");
    }

    if (removeWishlistButton) {
        wishlist = wishlist.filter(id =>
            id !== Number(removeWishlistButton.dataset.removeWishlist)
        );

        saveData();
        displayWishlist();
        displayProducts();
        notify("Removed from wishlist");
    }

    if (event.target.closest("[data-close]")) {
        closeAll();
    }

    if (event.target.id === "checkout-button") {
        const subtotal = bag.reduce((sum,item) => {
            const product = products.find(p => p.id === item.id);
            return sum + (product ? product.price * item.quantity : 0);
        },0);

        const total = subtotal + (subtotal >= 999 ? 0 : 49);

        document.getElementById("checkout-total").textContent =
            `Your total amount is ${formatPrice(total)}`;

        openModal("checkout-modal");
    }
});

overlay.addEventListener("click",closeAll);

document.addEventListener("keydown",event => {
    if (event.key === "Escape") closeAll();
});

document.querySelector(".shop_btn").addEventListener("click",event => {
    event.preventDefault();
    productsSection.scrollIntoView({behavior:"smooth"});
});

document.querySelectorAll(".offer_items a,.category_grid a").forEach(link => {
    link.addEventListener("click",event => {
        event.preventDefault();
        selectedCategory = "All";
        searchText = "";
        searchInput.value = "";
        displayProducts();
        productsSection.scrollIntoView({behavior:"smooth"});
    });
});

document.getElementById("profile-form").addEventListener("submit",event => {
    event.preventDefault();

    const profile = {
        name:document.getElementById("profile-name").value.trim(),
        email:document.getElementById("profile-email").value.trim()
    };

    localStorage.setItem("myntraProfile",JSON.stringify(profile));

    document.getElementById("profile-message").textContent =
        `Welcome, ${profile.name}! Your profile has been saved.`;

    notify("Profile saved successfully");
});

const savedProfile = getSavedData("myntraProfile", {});

if (savedProfile.name) {
    document.getElementById("profile-name").value = savedProfile.name;
    document.getElementById("profile-email").value = savedProfile.email || "";
}

document.getElementById("checkout-form").addEventListener("submit",event => {
    event.preventDefault();

    if (!bag.length) return;

    const order = {
        orderId:"MYN" + Date.now(),
        name:document.getElementById("customer-name").value.trim(),
        phone:document.getElementById("customer-phone").value.trim(),
        address:document.getElementById("customer-address").value.trim(),
        products:bag,
        date:new Date().toISOString()
    };

    const orders = getSavedData("myntraOrders", []);
    orders.push(order);

    localStorage.setItem("myntraOrders",JSON.stringify(orders));

    bag = [];

    saveData();
    displayBag();
    closeAll();

    document.getElementById("checkout-form").reset();

    notify("Your demo order has been placed!");

    alert(`Thank you ${order.name}! Your demo order ID is ${order.orderId}. No payment was collected.`);
});

displayProducts();
displayBag();
displayWishlist();
updateActionLabels();
