// ===================== SimpleCart Class =====================
class SimpleCart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('beautyStoreCart')) || [];
        this.updateCartCount();
        this.renderCart();
        this.initCheckout();
        this.initAddToCartButtons();
    }

    // ----------- Cart Operations -----------

    getItems() {
        return this.cart;
    }

    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
    }

    getItemCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    }

    addToCart(name, price, image) {
        const existingItem = this.cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                name: name,
                price: parseFloat(price),
                image: image,
                quantity: 1
            });
        }
        this.saveCart();
        this.updateCartCount();
        this.renderCart();

        // Show notification
        const notification = document.getElementById('cartNotification');
        if (notification) {
            notification.style.display = 'block';
            setTimeout(() => { notification.style.display = 'none'; }, 1500);
        }
    }

    updateQuantity(name, quantity) {
        const item = this.cart.find(item => item.name === name);
        if (item) {
            item.quantity = parseInt(quantity);
            if (item.quantity <= 0) {
                this.removeItem(name);
            } else {
                this.saveCart();
            }
        }
        this.updateCartCount();
        this.renderCart();
    }

    removeItem(name) {
        this.cart = this.cart.filter(item => item.name !== name);
        this.saveCart();
        this.updateCartCount();
        this.renderCart();
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartCount();
        this.renderCart();
    }

    saveCart() {
        localStorage.setItem('beautyStoreCart', JSON.stringify(this.cart));
    }

    updateCartCount() {
        const count = this.getItemCount();
        const cartCountElement = document.getElementById('cartCount');
        if (cartCountElement) cartCountElement.textContent = count;
    }

    // ----------- Render Cart -----------

    renderCart() {
        const cartItemsContainer = document.getElementById('cartItems');
        const subtotalElement = document.getElementById('subtotal');
        const totalElement = document.getElementById('total');
        const checkoutBtn = document.getElementById('checkoutBtn');
        const checkoutForm = document.getElementById('checkoutForm');

        if (!cartItemsContainer) return;

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart text-center py-5">
                    <i class="fas fa-shopping-cart fa-3x mb-3"></i>
                    <h3>Your cart is empty</h3>
                    <p class="text-muted">Looks like you haven't added any items yet.</p>
                    <a href="index.html" class="btn btn-dark mt-3">
                        <i class="fas fa-shopping-bag me-2"></i>Start Shopping
                    </a>
                </div>
            `;
            if (subtotalElement) subtotalElement.textContent = '$0.00';
            if (totalElement) totalElement.textContent = '$0.00';
            if (checkoutBtn) checkoutBtn.disabled = true;
            if (checkoutForm) checkoutForm.style.display = 'none';
            return;
        }

        let cartHTML = '';
        this.cart.forEach(item => {
            const itemTotal = (item.price * item.quantity).toFixed(2);
            cartHTML += `
                <div class="cart-item py-3 border-bottom">
                    <div class="row align-items-center">
                        <div class="col-3 col-md-2">
                            <img src="${item.image}" alt="${item.name}" class="cart-item-image img-fluid rounded">
                        </div>
                        <div class="col-6 col-md-5">
                            <h6 class="mb-1">${item.name}</h6>
                            <p class="text-muted mb-0">$${item.price.toFixed(2)}</p>
                        </div>
                        <div class="col-3 col-md-3">
                            <div class="input-group">
                                <button class="btn btn-outline-secondary" type="button" onclick="cart.updateQuantity('${item.name}', ${item.quantity - 1})">-</button>
                                <input type="number" class="form-control quantity-input" value="${item.quantity}" min="1" 
                                       onchange="cart.updateQuantity('${item.name}', this.value)">
                                <button class="btn btn-outline-secondary" type="button" onclick="cart.updateQuantity('${item.name}', ${item.quantity + 1})">+</button>
                            </div>
                        </div>
                        <div class="col-2 col-md-2 text-end">
                            <strong>$${itemTotal}</strong>
                            <br>
                            <button class="remove-btn mt-1 btn btn-link text-danger p-0" onclick="cart.removeItem('${item.name}')">
                                <i class="fas fa-trash"></i> Remove
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });

        cartItemsContainer.innerHTML = cartHTML;
        if (subtotalElement) subtotalElement.textContent = `$${this.getTotal()}`;
        if (totalElement) totalElement.textContent = `$${this.getTotal()}`;
        if (checkoutBtn) checkoutBtn.disabled = false;
    }

    // ----------- Checkout -----------

    initCheckout() {
        const checkoutBtn = document.getElementById('checkoutBtn');
        const checkoutForm = document.getElementById('checkoutForm');
        const shippingForm = document.getElementById('shippingForm');
        const backToCartBtn = document.getElementById('backToCart');

        if (checkoutBtn && checkoutForm) {
            checkoutBtn.addEventListener('click', () => {
                checkoutForm.style.display = 'block';
                checkoutForm.scrollIntoView({ behavior: 'smooth' });
            });
        }

        if (backToCartBtn && checkoutForm) {
            backToCartBtn.addEventListener('click', () => {
                checkoutForm.style.display = 'none';
            });
        }

        if (shippingForm) {
            this.setupCheckoutValidation();
            shippingForm.addEventListener('submit', (e) => this.handleCheckoutSubmit(e));

            document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
                radio.addEventListener('change', (e) => this.togglePaymentMethod(e.target.value));
            });
        }
    }

    setupCheckoutValidation() {
        const form = document.getElementById('shippingForm');
        const inputs = form.querySelectorAll('input');
        inputs.forEach(input => {
            if (input.type !== 'radio') {
                input.addEventListener('blur', () => this.validateCheckoutField(input));
                input.addEventListener('input', () => this.clearCheckoutError(input));
            }
        });
    }

    validateCheckoutField(field) {
        const value = field.value.trim();
        const fieldId = field.id;
        let isValid = true;
        let errorMessage = '';

        switch(fieldId) {
            case 'shippingFirstName':
            case 'shippingLastName':
            case 'shippingCity':
                if (value.length < 2) { isValid = false; errorMessage = 'Minimum 2 characters required'; }
                break;
            case 'shippingAddress':
                if (value.length < 5) { isValid = false; errorMessage = 'Address is too short'; }
                break;
            case 'shippingEmail':
                if (!this.isValidEmail(value)) { isValid = false; errorMessage = 'Invalid email address'; }
                break;
            case 'shippingPhone':
                if (!this.isValidPhone(value)) { isValid = false; errorMessage = 'Invalid phone number (8-9 digits)'; }
                break;
        }

        if (!isValid) this.showCheckoutError(field, errorMessage);
        else this.showCheckoutSuccess(field);
        return isValid;
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    isValidPhone(phone) {
        return /^[0-9]{8,9}$/.test(phone);
    }

    showCheckoutError(field, message) {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
        const errorElement = document.getElementById(field.id + 'Error');
        if (errorElement) { errorElement.textContent = message; errorElement.style.display = 'block'; }
    }

    showCheckoutSuccess(field) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
        const errorElement = document.getElementById(field.id + 'Error');
        if (errorElement) errorElement.style.display = 'none';
    }

    clearCheckoutError(field) {
        field.classList.remove('is-invalid', 'is-valid');
        const errorElement = document.getElementById(field.id + 'Error');
        if (errorElement) errorElement.style.display = 'none';
    }

    togglePaymentMethod(method) {
        const localPaymentInfo = document.getElementById('localPaymentInfo');
        const paymentInstructions = document.getElementById('paymentInstructions');
        if (!localPaymentInfo || !paymentInstructions) return;

        localPaymentInfo.style.display = 'block';
        if (method === 'cashOnDelivery') {
            paymentInstructions.innerHTML = `<strong>Cash on Delivery:</strong><br>Pay when you receive your order.`;
        } else if (method === 'abaPay') {
            paymentInstructions.innerHTML = `<strong>ABA Pay:</strong><br>Transfer to ABA Bank account.`;
        } else if (method === 'wing') {
            paymentInstructions.innerHTML = `<strong>Wing:</strong><br>Send payment to Wing account.`;
        }
    }

    validateCheckoutForm() {
        const requiredFields = ['shippingFirstName','shippingLastName','shippingAddress','shippingCity','shippingPhone','shippingEmail'];
        let isValid = true;
        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field && !this.validateCheckoutField(field)) isValid = false;
        });
        return isValid;
    }

    handleCheckoutSubmit(e) {
        e.preventDefault();
        if (this.validateCheckoutForm()) {
            const shippingForm = document.getElementById('shippingForm');
            const checkoutForm = document.getElementById('checkoutForm');
            const orderSuccessMessage = document.getElementById('orderSuccessMessage');
            if (orderSuccessMessage) orderSuccessMessage.style.display = 'block';

            let orderDetails = 'ORDER CONFIRMATION\n\n';
            orderDetails += `Shipping: ${document.getElementById('shippingFirstName').value} ${document.getElementById('shippingLastName').value}\n`;
            orderDetails += `Address: ${document.getElementById('shippingAddress').value}, ${document.getElementById('shippingCity').value}\n`;
            orderDetails += `Phone: ${document.getElementById('shippingPhone').value}\n`;
            orderDetails += `Email: ${document.getElementById('shippingEmail').value}\n\n`;

            orderDetails += 'Items:\n';
            this.cart.forEach((item, index) => {
                orderDetails += `${index + 1}. ${item.name} - Qty: ${item.quantity} - $${(item.price*item.quantity).toFixed(2)}\n`;
            });

            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
            orderDetails += `Payment Method: ${this.getPaymentMethodName(paymentMethod)}\n`;
            orderDetails += `Total: $${this.getTotal()}\n\nThank you!`;

            alert(orderDetails);

            // Clear cart & form
            setTimeout(() => {
                this.clearCart();
                shippingForm.reset();
                document.getElementById('shippingCountry').value = 'Cambodia';
                if (orderSuccessMessage) orderSuccessMessage.style.display = 'none';
                if (checkoutForm) checkoutForm.style.display = 'none';
            }, 2000);
        } else {
            const firstError = document.querySelector('.is-invalid');
            if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    getPaymentMethodName(method) {
        switch(method) {
            case 'cashOnDelivery': return 'Cash on Delivery';
            case 'abaPay': return 'ABA Pay';
            case 'wing': return 'Wing';
            default: return method;
        }
    }

    // ----------- Add to Cart Buttons -----------

    initAddToCartButtons() {
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', () => {
                const name = button.dataset.name;
                const price = button.dataset.price;
                const image = button.dataset.image;
                this.addToCart(name, price, image);
            });
        });
    }
}

// ===================== Initialize Cart =====================
const cart = new SimpleCart();
