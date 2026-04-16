/* ===========================================
   ZestyZing Kitchen & Co. — App Logic
   Premium Restaurant Website JavaScript
   =========================================== */

// ── Loading Screen ──
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loadingScreen').classList.add('hidden');
  }, 1500);
});

// ── DOM Elements ──
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
const themeToggle = document.getElementById('themeToggle');
const navLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');
const menuTabs = document.querySelectorAll('.menu-tab');
const menuCategories = document.querySelectorAll('.menu-category');
const reservationForm = document.getElementById('reservationForm');
const chatbotToggle = document.getElementById('chatbotToggle');
const chatbotWindow = document.getElementById('chatbotWindow');
const chatbotClose = document.getElementById('chatbotClose');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const chatMessages = document.getElementById('chatMessages');
const quickReplies = document.querySelectorAll('.quick-reply');
const reviewsCarousel = document.getElementById('reviewsCarousel');

// ── Cart State ──
let cart = [];

// ═══════════════════════════════════════════
// 1. STICKY NAVBAR + SCROLL SPY
// ═══════════════════════════════════════════
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Sticky navbar background
  if (scrollY > 80) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active section highlighting
  const sections = document.querySelectorAll('section[id]');
  sections.forEach(section => {
    const top = section.offsetTop - 100;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');

    if (scrollY >= top && scrollY < top + height) {
      document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${id}`) {
          link.classList.add('active');
        }
      });
    }
  });

  lastScroll = scrollY;
});

// ═══════════════════════════════════════════
// 2. MOBILE MENU
// ═══════════════════════════════════════════
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileNav.classList.toggle('active');
  hamburger.setAttribute('aria-expanded', hamburger.classList.contains('active'));
  document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
});

// Close mobile nav on link click
document.querySelectorAll('.mobile-nav a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileNav.classList.remove('active');
    document.body.style.overflow = '';
  });
});

// ═══════════════════════════════════════════
// 3. DARK MODE TOGGLE
// ═══════════════════════════════════════════
const savedTheme = localStorage.getItem('zestyzing-theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('zestyzing-theme', next);
  themeToggle.textContent = next === 'dark' ? '☀️' : '🌙';
});

// ═══════════════════════════════════════════
// 4. SCROLL REVEAL ANIMATIONS
// ═══════════════════════════════════════════
const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
    }
  });
}, {
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

// ═══════════════════════════════════════════
// 5. MENU TABS
// ═══════════════════════════════════════════
menuTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // Update active tab
    menuTabs.forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');

    // Show corresponding category
    const category = tab.dataset.category;
    menuCategories.forEach(cat => cat.classList.remove('active'));
    document.getElementById(`cat-${category}`).classList.add('active');
  });
});

// ═══════════════════════════════════════════
// 6. ADD TO CART
// ═══════════════════════════════════════════
document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    const price = parseInt(btn.dataset.price);

    // Animation
    btn.classList.add('added');
    btn.textContent = '✓';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.textContent = '+';
    }, 1200);

    // Add to cart
    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name, price, qty: 1 });
    }

    updateCart();
    showToast(`${name} added to cart! 🛒`);
  });
});

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCount').textContent = count;

  // Update order summary in payment section
  const orderItems = document.getElementById('orderItems');
  const orderTotals = document.getElementById('orderTotals');
  const payBtn = document.getElementById('payBtn');

  if (cart.length === 0) {
    orderItems.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <p>Your cart is empty. Browse the menu and add items!</p>
      </div>`;
    orderTotals.style.display = 'none';
    payBtn.style.display = 'none';
  } else {
    orderItems.innerHTML = cart.map(item => `
      <div class="order-item">
        <div class="order-item-info">
          <div class="order-item-name">${item.name}</div>
          <div class="order-item-qty">Qty: ${item.qty}</div>
        </div>
        <div class="order-item-price">₹${item.price * item.qty}</div>
      </div>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + 49 + tax;

    document.getElementById('subtotalAmount').textContent = `₹${subtotal}`;
    document.getElementById('taxAmount').textContent = `₹${tax}`;
    document.getElementById('totalAmount').textContent = `₹${total}`;

    orderTotals.style.display = 'block';
    payBtn.style.display = 'block';
  }

  // Update popup cart
  updatePopupCart();
}

function updatePopupCart() {
  const body = document.getElementById('orderPopupBody');
  const footer = document.getElementById('orderPopupFooter');

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <p>Your cart is empty.</p>
      </div>`;
    footer.style.display = 'none';
  } else {
    body.innerHTML = cart.map((item, i) => `
      <div class="order-item" style="display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid var(--border-color);">
        <div>
          <div class="order-item-name">${item.name}</div>
          <div style="display: flex; align-items: center; gap: 10px; margin-top: 6px;">
            <button onclick="changeQty(${i}, -1)" style="width:28px; height:28px; border-radius:50%; border:1px solid var(--border-color); background:var(--bg-secondary); cursor:pointer; font-size:1rem; display:flex; align-items:center; justify-content:center; color: var(--text-primary);">−</button>
            <span style="font-weight:600;">${item.qty}</span>
            <button onclick="changeQty(${i}, 1)" style="width:28px; height:28px; border-radius:50%; border:1px solid var(--border-color); background:var(--bg-secondary); cursor:pointer; font-size:1rem; display:flex; align-items:center; justify-content:center; color: var(--text-primary);">+</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div class="order-item-price">₹${item.price * item.qty}</div>
          <button onclick="removeItem(${i})" style="background:none; border:none; color:#F44336; font-size:0.8rem; cursor:pointer; margin-top:4px;">Remove</button>
        </div>
      </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    document.getElementById('popupTotal').textContent = `₹${total}`;
    footer.style.display = 'block';
  }
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  updateCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  updateCart();
}

// ═══════════════════════════════════════════
// 7. ORDER POPUP
// ═══════════════════════════════════════════
const floatingOrderBtn = document.getElementById('floatingOrderBtn');
const orderPopup = document.getElementById('orderPopup');
const orderPopupOverlay = document.getElementById('orderPopupOverlay');
const orderPopupClose = document.getElementById('orderPopupClose');

floatingOrderBtn.addEventListener('click', () => {
  orderPopup.classList.add('open');
  orderPopupOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
});

function closeOrderPopup() {
  orderPopup.classList.remove('open');
  orderPopupOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

orderPopupClose.addEventListener('click', closeOrderPopup);
orderPopupOverlay.addEventListener('click', closeOrderPopup);

// ═══════════════════════════════════════════
// 8. RESERVATION FORM VALIDATION
// ═══════════════════════════════════════════
// Set min date to today
const dateInput = document.getElementById('resDate');
const today = new Date().toISOString().split('T')[0];
dateInput.setAttribute('min', today);

reservationForm.addEventListener('submit', (e) => {
  e.preventDefault();
  let isValid = true;

  // Name
  const name = document.getElementById('resName');
  if (!name.value.trim() || name.value.trim().length < 2) {
    showFieldError('resName', 'resNameError');
    isValid = false;
  } else {
    clearFieldError('resName', 'resNameError');
  }

  // Phone
  const phone = document.getElementById('resPhone');
  const phoneRegex = /^[\+]?[\d\s\-]{10,15}$/;
  if (!phoneRegex.test(phone.value.replace(/\s/g, ''))) {
    showFieldError('resPhone', 'resPhoneError');
    isValid = false;
  } else {
    clearFieldError('resPhone', 'resPhoneError');
  }

  // Guests
  const guests = document.getElementById('resGuests');
  if (!guests.value || guests.value < 1 || guests.value > 20) {
    showFieldError('resGuests', 'resGuestsError');
    isValid = false;
  } else {
    clearFieldError('resGuests', 'resGuestsError');
  }

  // Date
  const date = document.getElementById('resDate');
  if (!date.value) {
    showFieldError('resDate', 'resDateError');
    isValid = false;
  } else {
    clearFieldError('resDate', 'resDateError');
  }

  // Time
  const time = document.getElementById('resTime');
  if (!time.value) {
    showFieldError('resTime', 'resTimeError');
    isValid = false;
  } else {
    clearFieldError('resTime', 'resTimeError');
  }

  if (isValid) {
    document.getElementById('confirmationModal').classList.add('active');
    reservationForm.reset();
  }
});

function showFieldError(fieldId, errorId) {
  document.getElementById(fieldId).classList.add('error');
  document.getElementById(errorId).classList.add('show');
}

function clearFieldError(fieldId, errorId) {
  document.getElementById(fieldId).classList.remove('error');
  document.getElementById(errorId).classList.remove('show');
}

// Real-time validation
document.querySelectorAll('.form-input').forEach(input => {
  input.addEventListener('input', () => {
    if (input.classList.contains('error')) {
      input.classList.remove('error');
      const errorEl = input.parentElement.querySelector('.form-error');
      if (errorEl) errorEl.classList.remove('show');
    }
  });
});

// Modal close
document.getElementById('modalClose').addEventListener('click', () => {
  document.getElementById('confirmationModal').classList.remove('active');
});

document.getElementById('confirmationModal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    document.getElementById('confirmationModal').classList.remove('active');
  }
});

// ═══════════════════════════════════════════
// 9. PAYMENT SECTION
// ═══════════════════════════════════════════
document.querySelectorAll('.payment-option').forEach(option => {
  option.addEventListener('click', () => {
    document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
    option.classList.add('selected');

    const method = option.dataset.method;
    const cardForm = document.getElementById('cardForm');
    cardForm.style.display = method === 'card' ? 'block' : 'none';
  });
});

// Pay button
document.getElementById('payBtn').addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('Your cart is empty! Add items first. 🛒');
    return;
  }
  document.getElementById('paymentModal').classList.add('active');
  cart = [];
  updateCart();
});

document.getElementById('paymentModalClose').addEventListener('click', () => {
  document.getElementById('paymentModal').classList.remove('active');
});

document.getElementById('paymentModal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    document.getElementById('paymentModal').classList.remove('active');
  }
});

// ═══════════════════════════════════════════
// 10. REVIEWS CAROUSEL
// ═══════════════════════════════════════════
const prevBtn = document.getElementById('prevReview');
const nextBtn = document.getElementById('nextReview');
const cardWidth = 404; // card + gap

prevBtn.addEventListener('click', () => {
  reviewsCarousel.scrollBy({ left: -cardWidth, behavior: 'smooth' });
});

nextBtn.addEventListener('click', () => {
  reviewsCarousel.scrollBy({ left: cardWidth, behavior: 'smooth' });
});

// ═══════════════════════════════════════════
// 11. CHATBOT
// ═══════════════════════════════════════════
chatbotToggle.addEventListener('click', () => {
  chatbotWindow.classList.toggle('open');
  chatbotToggle.textContent = chatbotWindow.classList.contains('open') ? '✕' : '💬';
});

chatbotClose.addEventListener('click', () => {
  chatbotWindow.classList.remove('open');
  chatbotToggle.textContent = '💬';
});

// Chatbot responses
const botResponses = {
  'show menu': `Here's our menu categories! 📋\n\n🍕 Pizzas (₹299 – ₹499)\n🍔 Burgers (₹149 – ₹299)\n🍝 Pasta (₹229 – ₹299)\n🍗 Starters (₹179 – ₹299)\n🍰 Desserts (₹149 – ₹199)\n☕ Drinks (₹99 – ₹149)\n\nScroll to the Menu section to see full details! 😊`,
  'book table': `I'd love to help you book a table! 🪑\n\nPlease scroll to our "Reserve a Table" section and fill in your details. We guarantee:\n✅ Instant confirmation\n✅ Best seating\n✅ Live music on weekends\n\nOr call us at +91 98765 43210! 📞`,
  "today's offers": `🎉 Today's HOT Deals:\n\n🔥 Buy 1 Get 1 Free on weekends (Code: BOGO2024)\n💥 Flat 20% OFF first order (Code: FIRST20)\n🍰 Free Dessert on orders ₹999+ (Code: SWEET999)\n\nDon't miss out! These are limited-time offers! ⏰`,
  'contact info': `📍 We're at:\n42 Culinary Avenue, Food Street\nMumbai, Maharashtra 400001\n\n📞 Call: +91 98765 43210\n✉️ Email: hello@zestyzing.com\n\n🕐 Hours:\nMon–Fri: 11 AM – 11 PM\nSat–Sun: 10 AM – 12 AM\n\nWe'd love to see you! 🧡`,
  'hi': 'Hey! 👋 Welcome to ZestyZing! What can I help you with? Try asking about our menu, offers, or booking a table!',
  'hello': 'Hello there! 🙌 Great to have you here! I can help with menu info, table reservations, or today\'s offers. Just ask!',
  'thanks': 'You\'re welcome! 😊 If you need anything else, I\'m just a message away. Enjoy your ZestyZing experience! 🔥',
  'thank you': 'My pleasure! 🧡 Hope you have an amazing food experience with us! See you soon! 🍕',
};

function addChatMessage(text, sender) {
  const msg = document.createElement('div');
  msg.className = `chat-message ${sender}`;
  msg.textContent = text;
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleChatInput(text) {
  if (!text.trim()) return;

  addChatMessage(text, 'user');

  setTimeout(() => {
    const lowerText = text.toLowerCase().trim();
    let response = botResponses[lowerText];

    if (!response) {
      // Fuzzy matching
      for (const [key, value] of Object.entries(botResponses)) {
        if (lowerText.includes(key) || key.includes(lowerText)) {
          response = value;
          break;
        }
      }
    }

    if (!response) {
      response = "I appreciate your message! 😊 I can help you with:\n\n📋 Show Menu\n🪑 Book Table\n🎁 Today's Offers\n📍 Contact Info\n\nJust click one of the quick replies or type your question!";
    }

    addChatMessage(response, 'bot');
  }, 800);
}

chatSend.addEventListener('click', () => {
  handleChatInput(chatInput.value);
  chatInput.value = '';
});

chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    handleChatInput(chatInput.value);
    chatInput.value = '';
  }
});

quickReplies.forEach(btn => {
  btn.addEventListener('click', () => {
    handleChatInput(btn.dataset.reply);
  });
});

// ═══════════════════════════════════════════
// 12. COUNTDOWN TIMERS
// ═══════════════════════════════════════════
function startCountdowns() {
  const countdowns = [
    { h: 'cd1-h', m: 'cd1-m', s: 'cd1-s', hours: 48 },
    { h: 'cd2-h', m: 'cd2-m', s: 'cd2-s', hours: 72 },
    { h: 'cd3-h', m: 'cd3-m', s: 'cd3-s', hours: 96 },
  ];

  countdowns.forEach(cd => {
    let totalSeconds = cd.hours * 3600;

    setInterval(() => {
      if (totalSeconds <= 0) return;
      totalSeconds--;

      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;

      document.getElementById(cd.h).textContent = String(h).padStart(2, '0');
      document.getElementById(cd.m).textContent = String(m).padStart(2, '0');
      document.getElementById(cd.s).textContent = String(s).padStart(2, '0');
    }, 1000);
  });
}

startCountdowns();

// ═══════════════════════════════════════════
// 13. NEWSLETTER
// ═══════════════════════════════════════════
document.getElementById('newsletterForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('newsletterEmail').value;
  if (email) {
    showToast('🎉 Subscribed! You\'ll receive our latest updates.');
    document.getElementById('newsletterEmail').value = '';
  }
});

// ═══════════════════════════════════════════
// 14. TOAST NOTIFICATION
// ═══════════════════════════════════════════
function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast-notification');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 100px;
    left: 50%;
    transform: translateX(-50%) translateY(20px);
    background: var(--text-primary);
    color: var(--bg-primary);
    padding: 14px 28px;
    border-radius: 12px;
    font-size: 0.9rem;
    font-weight: 500;
    box-shadow: 0 8px 30px rgba(0,0,0,0.2);
    z-index: 3000;
    opacity: 0;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
    font-family: var(--font-body);
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ═══════════════════════════════════════════
// 15. SMOOTH SCROLL FOR NAV LINKS
// ═══════════════════════════════════════════
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// ═══════════════════════════════════════════
// 16. PARALLAX EFFECT ON HERO
// ═══════════════════════════════════════════
window.addEventListener('scroll', () => {
  const hero = document.querySelector('.hero-bg img');
  if (hero) {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      hero.style.transform = `scale(${1.05 + scrolled * 0.0003}) translateY(${scrolled * 0.3}px)`;
    }
  }
});

// ═══════════════════════════════════════════
// 17. LAZY LOAD IMAGES (Intersection Observer)
// ═══════════════════════════════════════════
const lazyImages = document.querySelectorAll('img[loading="lazy"]');
const imageObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      }
      img.style.opacity = '1';
      imageObserver.unobserve(img);
    }
  });
}, { rootMargin: '100px' });

lazyImages.forEach(img => {
  img.style.opacity = '0';
  img.style.transition = 'opacity 0.5s ease';
  imageObserver.observe(img);

  // Set opacity when loaded
  img.addEventListener('load', () => {
    img.style.opacity = '1';
  });
});

// ═══════════════════════════════════════════
// 18. CARD NUMBER FORMATTING
// ═══════════════════════════════════════════
const cardNumberInput = document.getElementById('cardNumber');
if (cardNumberInput) {
  cardNumberInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
    value = value.match(/.{1,4}/g)?.join(' ') || value;
    e.target.value = value;
  });
}

const cardExpiryInput = document.getElementById('cardExpiry');
if (cardExpiryInput) {
  cardExpiryInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    e.target.value = value;
  });
}

// ═══════════════════════════════════════════
// 19. HERO COUNTER ANIMATION
// ═══════════════════════════════════════════
function animateCounter(element, target, suffix = '') {
  let current = 0;
  const increment = target / 60;
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    element.textContent = Math.floor(current) + suffix;
  }, 30);
}

// Animate hero stats on page load
setTimeout(() => {
  const stats = document.querySelectorAll('.hero-stat-number');
  if (stats[0]) animateCounter(stats[0], 50, '+');
  if (stats[1]) animateCounter(stats[1], 10, 'K+');
  if (stats[2]) {
    let cur = 0;
    const timer = setInterval(() => {
      cur += 0.1;
      if (cur >= 4.9) {
        cur = 4.9;
        clearInterval(timer);
      }
      stats[2].textContent = cur.toFixed(1);
    }, 40);
  }
}, 2000);

// ═══════════════════════════════════════════
// 20. KEYBOARD ACCESSIBILITY
// ═══════════════════════════════════════════
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    // Close modals
    document.getElementById('confirmationModal').classList.remove('active');
    document.getElementById('paymentModal').classList.remove('active');

    // Close chatbot
    chatbotWindow.classList.remove('open');
    chatbotToggle.textContent = '💬';

    // Close order popup
    closeOrderPopup();

    // Close mobile nav
    hamburger.classList.remove('active');
    mobileNav.classList.remove('active');
    document.body.style.overflow = '';
  }
});

console.log('%c🔥 ZestyZing Kitchen & Co.', 'font-size: 24px; font-weight: bold; color: #FF7A00;');
console.log('%cCrafted with love — Making food experiences unforgettable!', 'font-size: 12px; color: #6B6B6B;');
