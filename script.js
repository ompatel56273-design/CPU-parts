/* global document, window, localStorage */
document.addEventListener("DOMContentLoaded", () => {

  /* ==================
     THEME (dark / light)
     ================== */

  // Support both #theme-toggle (id) and .theme-toggle (class) buttons
  const themeButtons = Array.from(document.querySelectorAll('#theme-toggle, .theme-toggle'));

  // Read saved theme (default: dark)
  const savedTheme = localStorage.getItem('theme') || 'dark';

  // Normalise: we will toggle both body.classList 'dark' and 'dark-mode' to be compatible
  function applyTheme(theme) {
    if (theme === 'dark') {
      document.body.classList.add('dark');
      document.body.classList.add('dark-mode');
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.remove('dark');
      document.body.classList.remove('dark-mode');
      document.body.classList.add('light-mode');
    }
    // update all toggle buttons' icon
    themeButtons.forEach(btn => {
      if (theme === 'dark') btn.textContent = '☀️'; // show sun when dark
      else btn.textContent = '🌙';
    });
  }

  applyTheme(savedTheme);

  // Attach click handlers
  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const isCurrentlyDark = document.body.classList.contains('dark') || document.body.classList.contains('dark-mode');
      const newTheme = isCurrentlyDark ? 'light' : 'dark';
      applyTheme(newTheme);
      localStorage.setItem('theme', newTheme);
    });
  });

  /* ==================
     CATEGORY FILTER
     ================== */
  try {
    const categoryLinks = document.querySelectorAll('.category-na a');
    const productCards = document.querySelectorAll('.product-card');

    categoryLinks.forEach(link => {
      link.addEventListener('click', (ev) => {
        ev.preventDefault();
        const category = link.dataset.category;
        productCards.forEach(card => {
          if (!card) return;
          card.style.display = (category === 'all' || card.dataset.category === category) ? 'block' : 'none';
        });
      });
    });
  } catch (e) {
    // no categories on this page
  }

  /* ==================
     CART SYSTEM (localStorage)
     ================== */
  let cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');

  // Helper selectors (support multiple variants)
  const cartSidebar = document.getElementById('cart-sidebar') || document.querySelector('.cart-sidebar');
  const cartItemsContainer = document.getElementById('cart-items') || document.querySelector('.cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  const cartToggleBtn = document.getElementById('cart-toggle') || document.querySelector('.cart-toggle');
  const closeCartBtn = document.getElementById('close-cart');

  function saveCart() {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }

  function formatINR(n) {
    return '₹' + Number(n).toLocaleString('en-IN');
  }

  function updateCartUI() {
    // If no container, do nothing
    if (!cartItemsContainer) return;

    // Clear
    cartItemsContainer.innerHTML = '';

    if (!cartItems.length) {
      // friendly empty message (match your styles)
      const empty = document.createElement('div');
      empty.style.color = 'var(--muted)';
      empty.style.padding = '14px';
      empty.innerHTML = `Your cart is empty. <a href="index.html" style="color:var(--accent);">Shop now</a>`;
      cartItemsContainer.appendChild(empty);
      if (cartTotalEl) cartTotalEl.textContent = '0';
      return;
    }

    let total = 0;
    // cartItems might be used both as "cart-items" array and by other pages
    cartItems.forEach((item, idx) => {
      total += item.price * item.qty;

      // create item element
      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      itemEl.innerHTML = `
        <img src="${item.img || ''}" alt="${item.name}" />
        <div class="cart-item-details">
          <strong>${item.name}</strong>
          <div class="price">₹${Number(item.price).toLocaleString()}</div>
          <div class="qty-buttons">
            <button class="decrease" data-idx="${idx}">−</button>
            <span style="margin:0 8px">${item.qty}</span>
            <button class="increase" data-idx="${idx}">+</button>
          </div>
        </div>
        <button class="remove-item" data-idx="${idx}">✖</button>
      `;

      // Attach handlers
      itemEl.querySelector('.increase').addEventListener('click', (e) => {
        const i = Number(e.currentTarget.dataset.idx);
        cartItems[i].qty++;
        saveCart();
        updateCartUI();
      });
      itemEl.querySelector('.decrease').addEventListener('click', (e) => {
        const i = Number(e.currentTarget.dataset.idx);
        cartItems[i].qty--;
        if (cartItems[i].qty <= 0) cartItems.splice(i, 1);
        saveCart();
        updateCartUI();
      });
      itemEl.querySelector('.remove-item').addEventListener('click', (e) => {
        const i = Number(e.currentTarget.dataset.idx);
        cartItems.splice(i, 1);
        saveCart();
        updateCartUI();
      });

      cartItemsContainer.appendChild(itemEl);
    });

    if (cartTotalEl) cartTotalEl.textContent = total.toLocaleString('en-IN');
  }

  // init cart UI
  updateCartUI();

  // Cart toggle open/close
  if (cartToggleBtn && cartSidebar) {
    cartToggleBtn.addEventListener('click', () => cartSidebar.classList.add('show'));
  }
  if (closeCartBtn && cartSidebar) {
    closeCartBtn.addEventListener('click', () => cartSidebar.classList.remove('show'));
  }

  /* Attach add-to-cart buttons (both .add-cart and .add-to-cart) */
  const addButtons = Array.from(document.querySelectorAll('.add-to-cart, .add-cart'));
  addButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // find product card
      const card = e.target.closest('.product-card');
      if (!card) return;
      const nameEl = card.querySelector('h3') || card.querySelector('.product-title');
      const priceEl = card.querySelector('.price');
      const imgEl = card.querySelector('img');

      const name = nameEl ? nameEl.textContent.trim() : 'Product';
      const price = priceEl ? parseFloat(priceEl.textContent.replace(/[₹,\s]/g, '')) || 0 : 0;
      const img = imgEl ? imgEl.src : '';

      const existing = cartItems.find(i => i.name === name);
      if (existing) existing.qty++;
      else cartItems.push({ name, price, img, qty: 1 });

      saveCart();
      updateCartUI();

      // open sidebar if present
      if (cartSidebar) cartSidebar.classList.add('show');
    });
  });

  // Buy now buttons (replace cart and go to checkout)
  Array.from(document.querySelectorAll('.buy-now')).forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      if (!card) return;
      const nameEl = card.querySelector('h3') || card.querySelector('.product-title');
      const priceEl = card.querySelector('.price');
      const imgEl = card.querySelector('img');

      const name = nameEl ? nameEl.textContent.trim() : 'Product';
      const price = priceEl ? parseFloat(priceEl.textContent.replace(/[₹,\s]/g, '')) || 0 : 0;
      const img = imgEl ? imgEl.src : '';

      cartItems = [{ name, price, img, qty: 1 }];
      saveCart();
      // go to checkout page
      window.location.href = 'checkout.html';
    });
  });

  // Checkout button(s) - support #checkout-btn and .checkout-btn
  const checkoutButtons = Array.from(document.querySelectorAll('#checkout-btn, .checkout-btn, #checkoutBtn'));
  checkoutButtons.forEach(b => {
    b.addEventListener('click', () => {
      if (!cartItems || !cartItems.length) {
        alert('Your cart is empty!');
        return;
      }
      window.location.href = 'checkout.html';
    });
  });

  /* ==================
     CHECKOUT PAGE LOGIC
     (if on checkout.html)
     ================== */
  if (window.location.pathname.includes('checkout.html') || window.location.href.includes('checkout.html')) {
    const checkoutList = document.getElementById('checkout-items') || document.getElementById('items-list');
    const subtotalEl = document.getElementById('subtotal') || document.getElementById('items-total');
    const shippingEl = document.getElementById('shipping') || document.getElementById('delivery-fee');
    const totalEl = document.getElementById('total') || document.getElementById('order-total');
    const placeOrderBtn = document.getElementById('place-order') || document.getElementById('place-order-btn');

    if (checkoutList) {
      // Re-read cart (in case changed)
      cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');

      if (!cartItems.length) {
        checkoutList.innerHTML = `<div style="color:var(--muted)">Your cart is empty. <a href="index.html" style="color:var(--accent)">Shop now</a></div>`;
      } else {
        checkoutList.innerHTML = '';
        let subtotal = 0;
        cartItems.forEach(item => {
          subtotal += item.price * item.qty;
          const el = document.createElement('div');
          el.className = 'item-row';
          el.innerHTML = `
            <img src="${item.img || ''}" alt="${item.name}">
            <div class="meta">
              <h4>${item.name}</h4>
              <p>Qty: ${item.qty} • ₹${Number(item.price).toLocaleString()}</p>
            </div>
            <div style="font-weight:700">₹${Number(item.price * item.qty).toLocaleString()}</div>
          `;
          checkoutList.appendChild(el);
        });
        const shipping = subtotal > 5000 ? 0 : 199;
        if (subtotalEl) subtotalEl.textContent = formatINR(subtotal);
        if (shippingEl) shippingEl.textContent = formatINR(shipping);
        if (totalEl) totalEl.textContent = formatINR(subtotal + shipping);
      }

      // Place order handler
      if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          // Basic validation: if form fields exist, check them; otherwise proceed
          const nameInput = document.getElementById('input-name') || document.getElementById('fullname') || document.getElementById('name');
          const addressInput = document.getElementById('addr-line1') || document.getElementById('address') || null;
          const phoneInput = document.getElementById('input-phone') || document.getElementById('phone') || null;

          if (nameInput && addressInput && phoneInput) {
            if (!nameInput.value.trim() || !addressInput.value.trim() || !phoneInput.value.trim()) {
              alert('Please complete your shipping details.');
              return;
            }
          }

          // Build order
          cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
          if (!cartItems.length) {
            alert('Cart is empty.');
            return;
          }
          const subtotal = cartItems.reduce((s,i) => s + i.price * i.qty, 0);
          const shipping = subtotal > 5000 ? 0 : 199;
          const order = {
            id: 'ORD' + Date.now().toString(36),
            customer: {
              name: nameInput ? nameInput.value.trim() : '',
              phone: phoneInput ? phoneInput.value.trim() : '',
              address: addressInput ? addressInput.value.trim() : ''
            },
            items: cartItems,
            total: subtotal + shipping,
            createdAt: new Date().toISOString()
          };

          // Save orders list and lastOrder snapshot
          const orders = JSON.parse(localStorage.getItem('orders') || '[]');
          orders.push(order);
          localStorage.setItem('orders', JSON.stringify(orders));
          localStorage.setItem('lastOrder', JSON.stringify(order));

          // Clear cart and redirect
          localStorage.removeItem('cartItems');
          window.location.href = 'order-success.html?id=' + encodeURIComponent(order.id);
        });
      }
    }
  }

  /* ==================
     ORDER SUCCESS PAGE
     ================== */
  if (window.location.pathname.includes('order-success.html') || window.location.href.includes('order-success.html')) {
    const orderBox = document.querySelector('.success-box') || document.getElementById('order-summary') || null;
    const orderData = JSON.parse(localStorage.getItem('lastOrder') || 'null');
    if (orderBox && orderData) {
      const html = `
        <div style="text-align:left">
          <p><strong>Order ID:</strong> ${orderData.id}</p>
          <p><strong>Name:</strong> ${orderData.customer.name || ''}</p>
          <p><strong>Total Paid:</strong> ${formatINR(orderData.total)}</p>
          <p><strong>Date:</strong> ${new Date(orderData.createdAt).toLocaleString()}</p>
          <hr style="margin:10px 0; border-color:rgba(255,255,255,0.04)">
          <strong>Items</strong>
          <div style="margin-top:8px">
            ${orderData.items.map(it => `<div style="display:flex;justify-content:space-between;padding:6px 0"><span>${it.name} × ${it.qty}</span><span>${formatINR(it.price * it.qty)}</span></div>`).join('')}
          </div>
        </div>
      `;
      orderBox.insertAdjacentHTML('beforeend', html);
    }
  }

  // Expose cart for debug
  window.__CART = {
    get: () => JSON.parse(localStorage.getItem('cartItems') || '[]'),
    set: (c) => { localStorage.setItem('cartItems', JSON.stringify(c)); cartItems = c; updateCartUI(); }
  };

}); // DOMContentLoaded




