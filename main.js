// ========================================
// GLOBAL STATE MANAGEMENT
// ========================================

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let savedItems = JSON.parse(localStorage.getItem('savedItems')) || [];

// ========================================
// SEARCH FUNCTIONALITY
// ========================================

const searchInput = document.getElementById('searchInput');
const searchDropdown = document.getElementById('searchDropdown');

if (searchInput && searchDropdown) {
    searchInput.addEventListener('focus', () => {
        searchDropdown.classList.add('active');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.header-search-wrapper')) {
            searchDropdown.classList.remove('active');
        }
    });

    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase();
        const items = searchDropdown.querySelectorAll('.search-item');
        
        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(query) ? 'block' : 'none';
        });

        if (query.length > 0) {
            searchDropdown.classList.add('active');
        }
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

function selectSearchItem(text) {
    if (searchInput) {
        searchInput.value = text;
    }
    if (searchDropdown) {
        searchDropdown.classList.remove('active');
    }
    performSearch();
}

function performSearch() {
    const query = searchInput ? searchInput.value.trim() : '';
    const category = document.getElementById('searchCategory')?.value || 'all';
    
    if (query) {
        window.location.href = `product-listing.html?search=${encodeURIComponent(query)}&category=${category}`;
    }
}

// ========================================
// MOBILE MENU TOGGLE
// ========================================

function toggleMobileMenu() {
    const headerNav = document.querySelector('.header-nav');
    if (headerNav) {
        headerNav.classList.toggle('mobile-menu-open');
    }
}

// ========================================
// CART MANAGEMENT
// ========================================

function addToCart(product) {
    if (!product || !product.id) {
        console.error('Invalid product data');
        return;
    }
    
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += product.quantity || 1;
    } else {
        cart.push({
            id: product.id || Date.now(),
            name: product.name || 'Product',
            price: parseFloat(product.price) || 0,
            image: product.image || 'images/placeholder.jpg',
            quantity: product.quantity || 1,
            size: product.size || 'M',
            color: product.color || 'Default',
            material: product.material || 'Standard',
            seller: product.seller || 'Artel Market'
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showToast('Product added to cart!', 'success');
}

function removeFromCart(productId) {
    // Handle DOM element animation if on cart page
    const cartItem = document.querySelector(`.cart-item[data-product-id="${productId}"]`);
    if (cartItem) {
        cartItem.style.transition = 'opacity 0.3s, transform 0.3s';
        cartItem.style.opacity = '0';
        cartItem.style.transform = 'translateX(20px)';
        setTimeout(() => {
            cartItem.remove();
            // Re-render cart after animation
            if (typeof renderCart === 'function') {
                renderCart();
            }
        }, 300);
    }
    
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartTotals();
    showToast('Item removed from cart', 'success');
}

function removeAllItems() {
    // Handle DOM elements if on cart page
    const items = document.querySelectorAll('.cart-item');
    if (items.length > 0) {
        items.forEach((item, index) => {
            setTimeout(() => {
                item.style.transition = 'opacity 0.3s, transform 0.3s';
                item.style.opacity = '0';
                item.style.transform = 'translateX(20px)';
                setTimeout(() => item.remove(), 300);
            }, index * 50);
        });
    }
    
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartTotals();
    
    // Show empty cart message if on cart page
    setTimeout(() => {
        if (typeof renderCart === 'function') {
            renderCart();
        }
    }, 500);
    
    showToast('All items removed', 'success');
}

function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    
    cartCountElements.forEach(el => {
        if (totalItems > 0) {
            el.textContent = totalItems;
            el.style.display = 'inline-flex';
        } else {
            el.style.display = 'none';
        }
    });
    
    // Update cart page title if present
    const cartItemCount = document.getElementById('cartItemCount');
    if (cartItemCount) {
        cartItemCount.textContent = totalItems;
    }
}

function updateCartTotals() {
    const subtotalEl = document.getElementById('subtotal');
    if (!subtotalEl) return;
    
    const subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) * (item.quantity || 1)), 0);
    const discount = subtotal > 100 ? subtotal * 0.05 : 0;
    const tax = (subtotal - discount) * 0.1;
    const total = subtotal - discount + tax;
    
    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    
    const discountEl = document.getElementById('discount');
    if (discountEl) discountEl.textContent = `- $${discount.toFixed(2)}`;
    
    const taxEl = document.getElementById('tax');
    if (taxEl) taxEl.textContent = `+ $${tax.toFixed(2)}`;
    
    const totalEl = document.getElementById('total');
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

function updateQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = Math.max(1, parseInt(newQuantity) || 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        updateCartTotals();
    }
}

function saveForLater(productId) {
    const itemIndex = cart.findIndex(item => item.id === productId);
    if (itemIndex > -1) {
        const item = cart[itemIndex];
        savedItems.push({...item});
        cart.splice(itemIndex, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        localStorage.setItem('savedItems', JSON.stringify(savedItems));
        updateCartCount();
        
        // Re-render if on cart page
        if (typeof renderCart === 'function') {
            renderCart();
        }
        
        showToast('Item saved for later', 'success');
    }
}

function moveToCart(productId) {
    const itemIndex = savedItems.findIndex(item => item.id === productId);
    if (itemIndex > -1) {
        const item = savedItems[itemIndex];
        cart.push({...item});
        savedItems.splice(itemIndex, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        localStorage.setItem('savedItems', JSON.stringify(savedItems));
        updateCartCount();
        
        // Re-render if on cart page
        if (typeof renderCart === 'function') {
            renderCart();
        }
        
        showToast('Item moved to cart', 'success');
    }
}

function applyCoupon() {
    const couponInput = document.getElementById('couponInput');
    const couponMessage = document.getElementById('couponMessage');
    const couponCode = couponInput ? couponInput.value.trim().toUpperCase() : '';
    
    if (couponCode === 'SAVE10') {
        if (couponMessage) {
            couponMessage.textContent = '✓ Coupon applied! 10% off';
            couponMessage.style.display = 'block';
            couponMessage.style.color = '#00B517';
        }
        updateCartTotals();
        showToast('Coupon applied! 10% discount', 'success');
    } else if (couponCode === 'SAVE20') {
        if (couponMessage) {
            couponMessage.textContent = '✓ Coupon applied! 20% off';
            couponMessage.style.display = 'block';
            couponMessage.style.color = '#00B517';
        }
        updateCartTotals();
        showToast('Coupon applied! 20% discount', 'success');
    } else if (couponCode) {
        if (couponMessage) {
            couponMessage.textContent = '✗ Invalid coupon code';
            couponMessage.style.display = 'block';
            couponMessage.style.color = '#FA3434';
        }
        showToast('Invalid coupon code', 'error');
    }
}

function proceedToCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }
    window.location.href = 'checkout.html';
}

// ========================================
// WISHLIST MANAGEMENT
// ========================================

function toggleWishlist(productId) {
    const index = wishlist.indexOf(productId);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        showToast('Removed from wishlist', 'info');
    } else {
        wishlist.push(productId);
        showToast('Added to wishlist!', 'success');
    }
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistButtons();
}

function updateWishlistButtons() {
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const productId = parseInt(btn.dataset.productId || btn.getAttribute('data-product-id'));
        if (productId && wishlist.includes(productId)) {
            btn.innerHTML = '♥';
            btn.style.color = '#FA3434';
            btn.style.borderColor = '#FA3434';
        } else {
            btn.innerHTML = '♡';
            btn.style.color = '#8B96A5';
            btn.style.borderColor = '#DEE2E7';
        }
    });
}

// ========================================
// FILTER FUNCTIONALITY
// ========================================

function toggleFilter(header) {
    const content = header.nextElementSibling;
    const icon = header.querySelector('.toggle-icon');
    
    if (content && content.classList.contains('filter-content')) {
        if (content.style.display === 'none' || !content.style.display) {
            content.style.display = 'block';
            if (icon) icon.textContent = '▴';
        } else {
            content.style.display = 'none';
            if (icon) icon.textContent = '▾';
        }
    }
}

// Initialize filters on page load
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.filter-content').forEach(content => {
        content.style.display = 'block';
    });
});

function applyFilters() {
    const params = new URLSearchParams();
    
    // Collect checked filters
    const checkedFilters = [];
    document.querySelectorAll('.filter-content input[type="checkbox"]:checked').forEach(cb => {
        const label = cb.parentElement.textContent.trim();
        checkedFilters.push(label);
    });
    
    if (checkedFilters.length > 0) {
        params.set('filters', checkedFilters.join(','));
    }
    
    // Get price range
    const priceInputs = document.querySelectorAll('.price-inputs input[type="number"]');
    if (priceInputs.length >= 2) {
        const minPrice = priceInputs[0].value;
        const maxPrice = priceInputs[1].value;
        if (minPrice) params.set('min_price', minPrice);
        if (maxPrice) params.set('max_price', maxPrice);
    }
    
    window.location.href = `product-listing.html?${params.toString()}`;
}

function clearAllFilters() {
    // Remove filter tags
    document.querySelectorAll('.filter-tag').forEach(tag => tag.remove());
    
    // Uncheck all checkboxes
    document.querySelectorAll('.filter-content input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });
    
    // Reset price inputs
    const priceInputs = document.querySelectorAll('.price-inputs input[type="number"]');
    if (priceInputs.length >= 2) {
        priceInputs[0].value = 0;
        priceInputs[1].value = 999999;
    }
    
    // Reset range slider
    const rangeSlider = document.querySelector('.range-slider');
    if (rangeSlider) {
        rangeSlider.value = 500000;
    }
    
    window.location.href = 'product-listing.html';
}

// ========================================
// VIEW TOGGLE
// ========================================

function setView(view) {
    if (view === 'grid') {
        window.location.href = 'product-listing.html';
    } else {
        window.location.href = 'product-listing-list.html';
    }
}

// ========================================
// PRODUCT DETAIL FUNCTIONS
// ========================================

function changeImage(thumbElement) {
    const mainImage = document.getElementById('mainImage');
    if (!mainImage) return;
    
    const imgSrc = thumbElement.dataset.img || thumbElement.querySelector('img')?.src;
    
    if (imgSrc) {
        const mainImg = mainImage.querySelector('img');
        if (mainImg) {
            mainImg.src = imgSrc;
        } else {
            mainImage.innerHTML = `<img src="${imgSrc}" alt="Product" style="width:100%;height:100%;object-fit:contain;">`;
        }
    }
    
    // Update active thumbnail
    document.querySelectorAll('.product-gallery .thumb').forEach(t => {
        t.classList.remove('active');
    });
    thumbElement.classList.add('active');
}

function switchTab(tabElement, tabId) {
    // Update active tab
    document.querySelectorAll('.tab-link').forEach(tab => {
        tab.classList.remove('active');
    });
    tabElement.classList.add('active');
    
    // Show selected content, hide others
    document.querySelectorAll('.tab-content').forEach(content => {
        content.style.display = 'none';
    });
    
    const selectedContent = document.getElementById('tab-' + tabId);
    if (selectedContent) {
        selectedContent.style.display = 'block';
    }
}

// ========================================
// SUPPLIER INQUIRY
// ========================================

function sendSupplierInquiry() {
    const item = document.getElementById('itemNeeded')?.value;
    const details = document.getElementById('itemDetails')?.value;
    const quantity = document.getElementById('quantity')?.value;
    
    if (!item || !item.trim()) {
        showToast('Please specify what item you need', 'error');
        return;
    }
    
    showToast('Inquiry sent successfully!', 'success');
    
    // Clear form
    if (document.getElementById('itemNeeded')) document.getElementById('itemNeeded').value = '';
    if (document.getElementById('itemDetails')) document.getElementById('itemDetails').value = '';
    if (document.getElementById('quantity')) document.getElementById('quantity').value = '';
}

// ========================================
// NEWSLETTER
// ========================================

function subscribeNewsletter() {
    const emailInput = document.getElementById('newsletterEmail');
    if (emailInput && emailInput.value.trim()) {
        const email = emailInput.value.trim();
        if (isValidEmail(email)) {
            showToast('Successfully subscribed to newsletter!', 'success');
            emailInput.value = '';
        } else {
            showToast('Please enter a valid email address', 'error');
        }
    } else {
        showToast('Please enter your email address', 'error');
    }
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ========================================
// TOAST NOTIFICATIONS
// ========================================

function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    // Add icon based on type
    const icons = {
        success: '✓ ',
        error: '✗ ',
        info: 'ℹ '
    };
    toast.textContent = (icons[type] || '') + message;
    
    document.body.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ========================================
// COUNTDOWN TIMER
// ========================================

function startCountdown() {
    const daysEl = document.getElementById('timer-days');
    const hoursEl = document.getElementById('timer-hours');
    const minsEl = document.getElementById('timer-mins');
    const secsEl = document.getElementById('timer-secs');
    
    if (!secsEl) return;
    
    let totalSeconds = 4 * 86400 + 13 * 3600 + 34 * 60 + 56;
    
    const timer = setInterval(() => {
        if (totalSeconds <= 0) {
            clearInterval(timer);
            return;
        }
        
        totalSeconds--;
        
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;
        
        if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
        if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
        if (minsEl) minsEl.textContent = String(mins).padStart(2, '0');
        if (secsEl) secsEl.textContent = String(secs).padStart(2, '0');
    }, 1000);
}

// ========================================
// PRODUCT SORTING
// ========================================

function sortProducts(sortBy) {
    const productGrid = document.getElementById('productGrid');
    const productList = document.getElementById('productList');
    const container = productGrid || productList;
    
    if (!container) return;
    
    const products = Array.from(container.children);
    
    products.sort((a, b) => {
        const priceA = parseFloat(a.querySelector('.price')?.textContent.replace('$', '').replace(',', '') || 0);
        const priceB = parseFloat(b.querySelector('.price')?.textContent.replace('$', '').replace(',', '') || 0);
        
        switch(sortBy) {
            case 'price-low':
                return priceA - priceB;
            case 'price-high':
                return priceB - priceA;
            default:
                return 0;
        }
    });
    
    // Clear and re-append sorted products
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }
    products.forEach(product => container.appendChild(product));
}

// ========================================
// IMAGE ERROR HANDLING
// ========================================

function handleImageError(img) {
    if (img.dataset.errorHandled) return;
    img.dataset.errorHandled = 'true';
    
    img.style.display = 'none';
    
    const parent = img.parentElement;
    if (!parent || parent.querySelector('.fallback-text')) return;
    
    const fallback = document.createElement('div');
    fallback.className = 'fallback-text';
    
    const alt = img.alt?.toLowerCase() || '';
    let emoji = '📦';
    
    if (alt.includes('logo')) emoji = '🔒';
    else if (alt.includes('t-shirt') || alt.includes('shirt') || alt.includes('polo')) emoji = '👕';
    else if (alt.includes('phone') || alt.includes('smartphone') || alt.includes('xiaomi')) emoji = '📱';
    else if (alt.includes('laptop') || alt.includes('computer') || alt.includes('ultrabook')) emoji = '💻';
    else if (alt.includes('watch') || alt.includes('smartwatch')) emoji = '⌚';
    else if (alt.includes('camera') || alt.includes('canon') || alt.includes('gopro')) emoji = '📷';
    else if (alt.includes('headphone') || alt.includes('earbud') || alt.includes('headset')) emoji = '🎧';
    else if (alt.includes('bag') || alt.includes('backpack') || alt.includes('messenger')) emoji = '🎒';
    else if (alt.includes('shoe') || alt.includes('sneaker')) emoji = '👟';
    else if (alt.includes('jacket') || alt.includes('coat')) emoji = '🧥';
    else if (alt.includes('wallet') || alt.includes('purse')) emoji = '👛';
    else if (alt.includes('sofa') || alt.includes('chair')) emoji = '🪑';
    else if (alt.includes('jeans') || alt.includes('short') || alt.includes('pant')) emoji = '👖';
    else if (alt.includes('tablet') || alt.includes('ipad')) emoji = '📱';
    else if (alt.includes('sock')) emoji = '🧦';
    else if (alt.includes('blender')) emoji = '🫗';
    else if (alt.includes('mixer') || alt.includes('kitchen')) emoji = '🥄';
    else if (alt.includes('coffee') || alt.includes('kettle')) emoji = '☕';
    else if (alt.includes('dish')) emoji = '🍽️';
    else if (alt.includes('gaming') || alt.includes('game')) emoji = '🎮';
    
    fallback.textContent = emoji;
    fallback.style.cssText = `
        font-size: ${parent.offsetWidth > 100 ? '50px' : '30px'};
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        background: #f0f0f0;
        border-radius: inherit;
        position: absolute;
        top: 0;
        left: 0;
    `;
    
    parent.style.position = 'relative';
    parent.appendChild(fallback);
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Start countdown timer
    startCountdown();
    
    // Initialize cart count
    updateCartCount();
    
    // Initialize wishlist buttons
    updateWishlistButtons();
    
    // Initialize filter groups (show all by default)
    document.querySelectorAll('.filter-content').forEach(content => {
        content.style.display = 'block';
    });
    
    // Add event listeners to pagination buttons
    document.querySelectorAll('.pagination .page-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.pagination .page-btn').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
        });
    });
    
    // Add event listeners to wishlist buttons
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const productId = parseInt(this.dataset.productId || this.getAttribute('data-product-id'));
            if (productId) {
                toggleWishlist(productId);
            }
        });
    });
    
    // Initialize sort select
    const sortSelect = document.querySelector('.sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const value = this.value;
            if (value === 'price-low' || value === 'price-high') {
                sortProducts(value);
            }
        });
    }
    
    // Initialize coupon apply button
    const applyBtn = document.querySelector('.coupon-input .btn-apply');
    if (applyBtn) {
        applyBtn.addEventListener('click', applyCoupon);
    }
    
    // Initialize checkout button
    const checkoutBtn = document.querySelector('.btn-checkout');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', proceedToCheckout);
    }
    
    // Initialize newsletter subscribe
    const subscribeBtn = document.querySelector('.btn-subscribe');
    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', subscribeNewsletter);
    }
    
    // Set up global image error handling
    document.addEventListener('error', function(e) {
        if (e.target.tagName === 'IMG') {
            handleImageError(e.target);
        }
    }, true);
    
    // Handle inline onerror attributes
    document.querySelectorAll('img[onerror]').forEach(img => {
        const originalOnerror = img.onerror;
        img.onerror = function(e) {
            handleImageError(this);
            if (typeof originalOnerror === 'function') {
                originalOnerror.call(this, e);
            }
        };
    });
});     