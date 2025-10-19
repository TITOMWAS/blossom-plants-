// Loading Animation with timeout fallback
document.addEventListener('DOMContentLoaded', function() {
    const loader = document.querySelector('.loader');
    
    // Hide loader when everything is loaded
    window.addEventListener('load', function() {
        setTimeout(() => {
            loader.classList.remove('active');
        }, 500); // Minimum show time for better UX
    });
    
    // Fallback in case load event doesn't fire
    setTimeout(() => {
        loader.classList.remove('active');
    }, 3000);
});

// Enhanced Shopping Cart with Local Storage
let cart = JSON.parse(localStorage.getItem('blossomCart')) || [];

function updateCart() {
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems ? 'flex' : 'none';
    localStorage.setItem('blossomCart', JSON.stringify(cart));
    
    // Update cart modal if open
    if (document.querySelector('.cart-modal.active')) {
        renderCartItems();
    }
}

// Cart Modal Functionality
function toggleCart() {
    document.querySelector('.cart-modal').classList.toggle('active');
    document.querySelector('.overlay').classList.toggle('active');
    document.body.classList.toggle('no-scroll');
    
    if (document.querySelector('.cart-modal.active')) {
        renderCartItems();
    }
}

function renderCartItems() {
    const cartBody = document.querySelector('.cart-modal-body');
    const cartTotal = document.querySelector('.cart-total span:last-child');
    
    if (cart.length === 0) {
        cartBody.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        cartTotal.textContent = 'KES 0';
        return;
    }
    
    let itemsHTML = '';
    let total = 0;
    
    cart.forEach((item, index) => {
        const price = parseInt(item.price.replace(/[^\d]/g, '')) || 0;
        const quantity = item.quantity || 1;
        total += price * quantity;
        
        itemsHTML += `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <p class="cart-item-price">${item.price}</p>
                    <div class="cart-item-quantity">
                        <button class="decrement">-</button>
                        <input type="number" value="${quantity}" min="1">
                        <button class="increment">+</button>
                    </div>
                </div>
                <button class="cart-item-remove">&times;</button>
            </div>
        `;
    });
    
    cartBody.innerHTML = itemsHTML;
    cartTotal.textContent = `KES ${total.toLocaleString('en-KE')}`;
}

// Add to Cart Functionality
document.addEventListener('click', function(e) {
    // Add to cart button
    if (e.target.classList.contains('order-btn')) {
        e.preventDefault();
        const productCard = e.target.closest('.product-card, .slide');
        const productId = productCard.dataset.id;
        const productName = productCard.querySelector('h3, h4').textContent;
        const productPrice = productCard.querySelector('.price, p:nth-of-type(2)').textContent;
        const productImage = productCard.querySelector('img').src;
        
        // Check if product already in cart
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity = (existingItem.quantity || 1) + 1;
        } else {
            cart.push({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage,
                quantity: 1
            });
        }
        
        updateCart();
        
        // Show cart feedback
        const feedback = document.createElement('div');
        feedback.className = 'cart-feedback';
        feedback.textContent = 'Added to cart!';
        document.body.appendChild(feedback);
        setTimeout(() => feedback.remove(), 2000);
        
        // Bounce cart icon
        document.querySelector('.cart-icon').classList.add('bounce');
        setTimeout(() => {
            document.querySelector('.cart-icon').classList.remove('bounce');
        }, 1000);
    }
    
    // Cart icon click
    if (e.target.closest('.cart-icon')) {
        toggleCart();
    }
    
    // Close cart
    if (e.target.classList.contains('close-cart') || e.target.classList.contains('overlay')) {
        document.querySelector('.cart-modal').classList.remove('active');
        document.querySelector('.overlay').classList.remove('active');
        document.body.classList.remove('no-scroll');
    }
});

// Cart item quantity management
document.addEventListener('click', function(e) {
    const cartItem = e.target.closest('.cart-item');
    if (!cartItem) return;
    
    const itemId = cartItem.dataset.id;
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    // Increment quantity
    if (e.target.classList.contains('increment')) {
        cart[itemIndex].quantity = (cart[itemIndex].quantity || 1) + 1;
        updateCart();
    }
    
    // Decrement quantity
    if (e.target.classList.contains('decrement')) {
        if (cart[itemIndex].quantity > 1) {
            cart[itemIndex].quantity -= 1;
            updateCart();
        }
    }
    
    // Remove item
    if (e.target.classList.contains('cart-item-remove')) {
        cart.splice(itemIndex, 1);
        updateCart();
    }
});

// Cart quantity input change
document.addEventListener('change', function(e) {
    if (e.target.matches('.cart-item-quantity input')) {
        const cartItem = e.target.closest('.cart-item');
        const itemId = cartItem.dataset.id;
        const itemIndex = cart.findIndex(item => item.id === itemId);
        const newQuantity = parseInt(e.target.value) || 1;
        
        cart[itemIndex].quantity = newQuantity;
        updateCart();
    }
});

// Clear Cart Button Functionality
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('clear-cart-btn')) {
        if (confirm('Are you sure you want to clear your cart?')) {
            cart = [];
            updateCart();
            renderCartItems();
        }
    }
});

// Robust WhatsApp Checkout for main cart modal
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('cart-checkout-btn')) {
        if (cart.length === 0) {
            alert('Your cart is empty. Please add some items before checkout.');
            return;
        }
        const itemsList = cart.map(item => 
            `➡️ ${item.name} (${item.quantity} × ${item.price})`
        ).join('%0A');
        const total = cart.reduce((sum, item) => {
            const price = parseInt(item.price.replace(/[^\d]/g, '')) || 0;
            return sum + price * (item.quantity || 1);
        }, 0);
        const message = `Hello! I would like to order:%0A${itemsList}%0A%0ATotal: KES ${total.toLocaleString('en-KE')}`;
        window.open(`https://wa.me/254720949699?text=${message}`, '_blank');
    }
});

function calculateCartTotal() {
    return cart.reduce((total, item) => {
        const price = parseInt(item.price.replace(/[^\d]/g, '')) || 0;
        return total + (price * (item.quantity || 1));
    }, 0);
}

// Initialize all sliders
function initializeSlider(sliderClass, trackClass, leftBtnClass, rightBtnClass) {
    const track = document.querySelector(`.${trackClass}`);
    const slides = Array.from(document.querySelectorAll(`.${sliderClass} .slide`));
    const nextBtn = document.querySelector(`.${rightBtnClass}`);
    const prevBtn = document.querySelector(`.${leftBtnClass}`);
    
    if (!track || !slides.length) return;
    
    const slideWidth = slides[0].getBoundingClientRect().width;
    
    // Arrange slides next to each other
    slides.forEach((slide, index) => {
        slide.style.left = slideWidth * index + 'px';
    });
    
    const moveToSlide = (currentSlide, targetSlide) => {
        track.style.transform = 'translateX(-' + targetSlide.style.left + ')';
        currentSlide.classList.remove('current-slide');
        targetSlide.classList.add('current-slide');
    }
    
    // Click right arrow, move to next slide
    nextBtn.addEventListener('click', e => {
        const currentSlide = track.querySelector('.current-slide') || slides[0];
        const nextSlide = currentSlide.nextElementSibling || slides[0];
        moveToSlide(currentSlide, nextSlide);
    });
    
    // Click left arrow, move to prev slide
    prevBtn.addEventListener('click', e => {
        const currentSlide = track.querySelector('.current-slide') || slides[0];
        const prevSlide = currentSlide.previousElementSibling || slides[slides.length - 1];
        moveToSlide(currentSlide, prevSlide);
    });
    
    // Set first slide as current on load
    slides[0].classList.add('current-slide');
    
    // Make slider responsive
    window.addEventListener('resize', () => {
        const newSlideWidth = slides[0].getBoundingClientRect().width;
        slides.forEach((slide, index) => {
            slide.style.left = newSlideWidth * index + 'px';
        });
        const currentSlide = track.querySelector('.current-slide');
        track.style.transform = 'translateX(-' + currentSlide.style.left + ')';
    });
}

// Product Filter System
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelector('.filter-btn.active').classList.remove('active');
        this.classList.add('active');
        
        const filter = this.dataset.filter;
        document.querySelectorAll('.product-card').forEach(card => {
            if (filter === 'all' || card.classList.contains(filter)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
});

// FAQ Accordion
document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', function() {
        this.classList.toggle('active');
        const answer = this.nextElementSibling;
        
        if (this.classList.contains('active')) {
            answer.style.maxHeight = answer.scrollHeight + 'px';
            answer.style.padding = '20px';
        } else {
            answer.style.maxHeight = '0';
            answer.style.padding = '0 20px';
        }
    });
});

// Product Quick View Modal
document.querySelectorAll('.product-card, .slide').forEach(item => {
    item.addEventListener('click', function(e) {
        if (e.target.classList.contains('order-btn')) return;
        
        const modal = document.querySelector('.product-modal');
        const productName = this.querySelector('h3, h4').textContent;
        const productDesc = this.querySelector('p').textContent;
        const productPrice = this.querySelector('.price, p:nth-of-type(2)').textContent;
        const productImg = this.querySelector('img').src;
        
        modal.querySelector('.modal-body').innerHTML = `
            <img src="${productImg}" alt="${productName}">
            <h3>${productName}</h3>
            <p>${productDesc}</p>
            <div class="modal-price">${productPrice}</div>
            <button class="order-btn">Add to Cart</button>
        `;
        modal.style.display = 'flex';
    });
});

// Close Modals
document.querySelector('.close-modal').addEventListener('click', function() {
    document.querySelector('.product-modal').style.display = 'none';
});

document.querySelector('.product-modal').addEventListener('click', function(e) {
    if (e.target === this) {
        this.style.display = 'none';
    }
});

// Live Chat Toggle
document.querySelector('.chat-header').addEventListener('click', function() {
    document.querySelector('.live-chat').classList.toggle('active');
});

// Simple Live Chat Functionality
document.getElementById('sendChat').addEventListener('click', function() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (message) {
        // Add user message
        const userMsg = document.createElement('div');
        userMsg.className = 'chat-message user';
        userMsg.innerHTML = `<p>${message}</p>`;
        document.querySelector('.chat-messages').appendChild(userMsg);
        
        // Clear input
        input.value = '';
        
        // Simulate bot response after delay
        setTimeout(() => {
            const botMsg = document.createElement('div');
            botMsg.className = 'chat-message bot';
            botMsg.innerHTML = `<p>Thank you for your message! Our team will respond shortly.</p>`;
            document.querySelector('.chat-messages').appendChild(botMsg);
            
            // Scroll to bottom
            document.querySelector('.chat-body').scrollTop = document.querySelector('.chat-body').scrollHeight;
        }, 1000);
    }
});

// Smooth Scrolling for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Form Submissions
document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Thank you for your message! We will contact you soon.');
    this.reset();
});

document.getElementById('newsletterForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = this.querySelector('input[type="email"]').value;
    alert(`Thank you for subscribing with ${email}!`);
    this.reset();
});

// WhatsApp button hover effect
const whatsappBtn = document.querySelector('.float-whatsapp');
if (whatsappBtn) {
    whatsappBtn.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.1)';
    });
    whatsappBtn.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
    });
}

// Initialize all components when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize sliders
    initializeSlider('ornamental-slider', 'ornamental-track', 'ornamental-left', 'ornamental-right');
    initializeSlider('claypots-slider', 'claypots-track', 'claypots-left', 'claypots-right');
    
    // Initialize cart
    updateCart();
    
    // Testimonial slider auto-scroll
    const testimonialSlider = document.querySelector('.testimonial-slider');
    if (testimonialSlider) {
        let scrollAmount = 0;
        setInterval(() => {
            scrollAmount += 300;
            if (scrollAmount >= testimonialSlider.scrollWidth) {
                scrollAmount = 0;
            }
            testimonialSlider.scrollTo({
                left: scrollAmount,
                behavior: 'smooth'
            });
        }, 5000);
    }

    // Mini Cart Preview Logic
    const cartIcon = document.querySelector('.cart-icon');
    const miniCart = document.querySelector('.mini-cart-preview');

    function renderMiniCart() {
        if (!miniCart) return;
        if (!cart.length) {
            miniCart.innerHTML = '<div class="mini-cart-empty">Your cart is empty</div>';
            return;
        }
        let itemsHTML = '<div class="mini-cart-items">';
        let total = 0;
        cart.forEach(item => {
            const price = parseInt(item.price.replace(/[^\d]/g, '')) || 0;
            const quantity = item.quantity || 1;
            total += price * quantity;
            itemsHTML += `
                <div class="mini-cart-item">
                    <img src="${item.image}" alt="${item.name}" class="mini-cart-item-img">
                    <div class="mini-cart-item-details">
                        <div class="mini-cart-item-title">${item.name}</div>
                        <div class="mini-cart-item-qty">Qty: ${quantity}</div>
                        <div class="mini-cart-item-price">${item.price}</div>
                    </div>
                </div>
            `;
        });
        itemsHTML += '</div>';
        itemsHTML += `
            <div class="mini-cart-footer">
                <span class="mini-cart-total">Total: KES ${total.toLocaleString('en-KE')}</span>
                <div class="mini-cart-actions">
                    <button class="button view-cart-btn">View Cart</button>
                    <button class="button checkout-btn">Checkout</button>
                </div>
            </div>
        `;
        miniCart.innerHTML = itemsHTML;
    }

    // Show/hide mini cart on hover/click
    let miniCartTimeout;
    cartIcon.addEventListener('mouseenter', () => {
        renderMiniCart();
        miniCart.classList.add('active');
        clearTimeout(miniCartTimeout);
    });
    cartIcon.addEventListener('mouseleave', () => {
        miniCartTimeout = setTimeout(() => miniCart.classList.remove('active'), 300);
    });
    miniCart.addEventListener('mouseenter', () => {
        clearTimeout(miniCartTimeout);
        miniCart.classList.add('active');
    });
    miniCart.addEventListener('mouseleave', () => {
        miniCartTimeout = setTimeout(() => miniCart.classList.remove('active'), 300);
    });
    // Also show on click (for mobile)
    cartIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        renderMiniCart();
        miniCart.classList.toggle('active');
    });
    // Hide mini cart when clicking outside
    document.addEventListener('click', (e) => {
        if (!miniCart.contains(e.target) && !cartIcon.contains(e.target)) {
            miniCart.classList.remove('active');
        }
    });
    // View Cart and Checkout buttons
    miniCart.addEventListener('click', (e) => {
        if (e.target.classList.contains('view-cart-btn')) {
            document.querySelector('.cart-modal').classList.add('active');
            document.querySelector('.overlay').classList.add('active');
            document.body.classList.add('no-scroll');
            miniCart.classList.remove('active');
        }
        if (e.target.classList.contains('checkout-btn')) {
            // WhatsApp checkout logic (same as cart modal)
            if (cart.length === 0) {
                alert('Your cart is empty. Please add some items before checkout.');
                return;
            }
            const itemsList = cart.map(item => 
                `➡️ ${item.name} (${item.quantity} × ${item.price})`
            ).join('%0A');
            const total = cart.reduce((sum, item) => {
                const price = parseInt(item.price.replace(/[^\d]/g, '')) || 0;
                return sum + price * (item.quantity || 1);
            }, 0);
            const message = `Hello! I would like to order:%0A${itemsList}%0A%0ATotal: KES ${total.toLocaleString('en-KE')}`;
            window.open(`https://wa.me/254720949699?text=${message}`, '_blank');
            miniCart.classList.remove('active');
        }
    });
});