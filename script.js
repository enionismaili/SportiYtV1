/* ============================
   script.js — Homepage (final)
   ============================
   - API-backed product grid (with robust fallback)
   - Categories, sort, search
   - Quick View + Cart Drawer
   - Hero slider, theme, year, newsletter
   - Live updates via BroadcastChannel/localStorage
*/

/* ============= CONFIG ============= */
const API_BASE = (() => {
  if (typeof window !== 'undefined' && window.__API_BASE__ !== undefined) {
    return String(window.__API_BASE__ || '').replace(/\/+$/, '');
  }
  return 'http://localhost:4000';
})(); // change if deployed
const USE_CREDENTIALS = true; // set false if your API does not use cookies
const DEMO_MODE = true; // toggle to bypass API for demos
const SEED_PRODUCTS = [
  {
    id: 'seed-nike-zoom',
    slug: 'nike-air-zoom',
    title: 'Nike Air Zoom Pegasus 41',
    price: 129.99,
    rating: 4.7,
    img: 'https://images.pexels.com/photos/3599593/pexels-photo-3599593.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: 'New',
    desc: 'Breathable mesh + Cushioned ride',
    categories: ['Fitness', 'Men'],
    createdAt: '2025-07-15',
  },
  {
    id: 'seed-adidas-predator',
    slug: 'adidas-predator',
    title: 'Adidas Predator Elite',
    price: 89,
    rating: 4.5,
    img: 'https://images.pexels.com/photos/1478442/pexels-photo-1478442.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: '-20%',
    desc: 'Control + Firm ground',
    categories: ['Football', 'Men'],
    createdAt: '2025-06-25',
  },
  {
    id: 'seed-under-armour-duffle',
    slug: 'under-armour-duffle',
    title: 'Under Armour Duffle 40L',
    price: 49.9,
    rating: 4.2,
    img: 'https://images.pexels.com/photos/6311641/pexels-photo-6311641.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: 'Hot',
    desc: 'Water-resistant + 40L capacity',
    categories: ['Fitness', 'Men', 'Women'],
    createdAt: '2025-05-10',
  },
  {
    id: 'seed-wilson-us-open',
    slug: 'wilson-us-open',
    title: 'Wilson US Open 3-pack',
    price: 24.5,
    rating: 4.9,
    img: 'https://images.pexels.com/photos/1405355/pexels-photo-1405355.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: 'Top',
    desc: 'Official balls + 3-pack',
    categories: ['Tennis'],
    createdAt: '2025-08-01',
  },
  {
    id: 'seed-puma-training-tee',
    slug: 'puma-training-tee',
    title: 'Puma Ultrabreathe Tee',
    price: 22,
    rating: 4.3,
    img: 'https://images.pexels.com/photos/3764014/pexels-photo-3764014.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: 'New',
    desc: 'DryCELL tech + Lightweight',
    categories: ['Fitness', 'Men'],
    createdAt: '2025-07-28',
  },
  {
    id: 'seed-reebok-dumbbells',
    slug: 'reebok-dumbbells-2x5kg',
    title: 'Reebok Dumbbells 2�5kg',
    price: 39,
    rating: 4.6,
    img: 'https://images.pexels.com/photos/8332360/pexels-photo-8332360.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: 'Deal',
    desc: 'Rubber coated + Ergonomic',
    categories: ['Fitness', 'Men', 'Women'],
    createdAt: '2025-04-19',
  },
];
/* ============= THEME ============= */
(() => {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    root.classList.add('dark');
  }
  document.getElementById('themeToggle')?.addEventListener('click', () => {
    root.classList.toggle('dark');
    localStorage.setItem('theme', root.classList.contains('dark') ? 'dark' : 'light');
  });
})();

/* ============= YEAR ============= */
document.getElementById('year')?.append(new Date().getFullYear());

/* ============= HERO SLIDER ============= */
(() => {
  const hero = document.getElementById('hero');
  const heroDots = document.getElementById('heroDots');
  if (!hero || !heroDots) return;

  const slides = [
    { src: 'https://images.pexels.com/photos/114296/pexels-photo-114296.jpeg?auto=compress&cs=tinysrgb&w=2560', alt: 'Footballer striking the ball on a grass pitch', label: 'Match Day · Football' },
    { src: 'https://images.pexels.com/photos/1103829/pexels-photo-1103829.jpeg?auto=compress&cs=tinysrgb&w=2560', alt: 'Basketball hoop and backboard in an arena', label: 'Court Ready · Basketball' },
    { src: 'https://images.pexels.com/photos/3763871/pexels-photo-3763871.jpeg?auto=compress&cs=tinysrgb&w=2560', alt: 'Woman running on an urban track at dusk', label: 'Go Further · Running' },
  ];

  function createSlide(s, idx) {
    const wrap = document.createElement('div');
    wrap.className = 'hero-slide';
    wrap.role = 'group';
    wrap.setAttribute('aria-roledescription', 'slide');
    wrap.setAttribute('aria-label', `${idx + 1} of ${slides.length}`);

    const picture = document.createElement('picture');
    picture.innerHTML = `
      <source media="(min-width:1024px)" srcset="${s.src}">
      <img src="${s.src}" alt="${s.alt}" class="w-full h-full object-cover" loading="eager">
    `;
    const overlay = Object.assign(document.createElement('div'), { className: 'hero-overlay' });
    const caption = Object.assign(document.createElement('div'), { className: 'hero-cap' });
    caption.innerHTML = `<span class="hero-badge">${s.label}</span>`;
    wrap.append(picture, overlay, caption);
    return wrap;
  }

  function createDot(i) {
    const d = document.createElement('button');
    d.className = 'dot';
    d.ariaLabel = `Go to slide ${i + 1}`;
    d.addEventListener('click', () => go(i));
    return d;
  }

  slides.forEach((s, i) => {
    hero.appendChild(createSlide(s, i));
    heroDots.appendChild(createDot(i));
  });

  const slideEls = [...hero.children];
  const dotEls = [...heroDots.children];
  let idx = 0, timer;

  function renderSlide() {
    slideEls.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    dotEls.forEach((el, i) => el.classList.toggle('is-active', i === idx));
  }
  function go(i) { idx = (i + slideEls.length) % slideEls.length; renderSlide(); restart(); }
  function next() { go(idx + 1); }
  function start() { timer = setInterval(next, 5000); }
  function stop() { clearInterval(timer); }
  function restart() { stop(); start(); }

  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  renderSlide(); start();
})();

/* ============= STATE ============= */
const grid = document.getElementById('productGrid');
let products = [];                 // unified source of truth (API-backed)
let currentCategory = 'All';
let currentSort = 'featured';
let currentQuery = '';

/* ============= HELPERS ============= */
const toCurrency = (n) => `€${Number(n || 0).toFixed(2)}`;

function absoluteImage(src) {
  if (!src) return '';
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) return src;
  if (src.startsWith('//')) return `${location.protocol}${src}`;
  const path = src.startsWith('/') ? src : `/${src}`;
  return API_BASE ? `${API_BASE}${path}` : path;
}

function starHtml(rating) {
  const r = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return `${'★'.repeat(r)}${'☆'.repeat(5 - r)}`;
}

function normalizeProduct(p) {
  const cats = Array.isArray(p.categories)
    ? p.categories
    : (p.categories ? String(p.categories).split(',').map(s => s.trim()).filter(Boolean) : (p.category ? [p.category] : []));
  return {
    id: p.id ?? p.slug ?? crypto.randomUUID?.() ?? String(Date.now()),
    slug: p.slug || slugify(p.title || ''),
    title: p.title || 'Untitled',
    price: Number(p.price) || 0,
    rating: Number(p.rating) || 0,
    img: absoluteImage(p.img || p.image || ''),
    badge: p.badge || '',
    desc: p.desc || p.description || '',
    categories: cats,
    createdAt: p.createdAt || p.created_at || new Date().toISOString().slice(0, 10),
  };
}

function clientFilterSort(list) {
  let out = [...list];
  // filter by category
  if (currentCategory && currentCategory !== 'All') {
    out = out.filter(p => (p.categories || []).includes(currentCategory));
  }
  // filter by search query
  if (currentQuery) {
    const q = currentQuery.toLowerCase();
    out = out.filter(p =>
      p.title?.toLowerCase().includes(q) ||
      p.desc?.toLowerCase().includes(q) ||
      (p.categories || []).some(c => c.toLowerCase().includes(q))
    );
  }
  // sort
  switch (currentSort) {
    case 'priceAsc': out.sort((a, b) => a.price - b.price); break;
    case 'priceDesc': out.sort((a, b) => b.price - a.price); break;
    case 'ratingDesc': out.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
    case 'newest':
    case 'featured':
    default:
      out.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  return out;
}

function mapSortToApi(s) {
  switch (s) {
    case 'priceAsc': return 'priceAsc';
    case 'priceDesc': return 'priceDesc';
    case 'ratingDesc': return 'rating';
    case 'newest': return 'newest';
    case 'featured':
    default: return 'newest';
  }
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/* ============= FETCH ============= */
function getSeedProducts() {
  if (Array.isArray(window?.PRODUCTS) && window.PRODUCTS.length) return window.PRODUCTS;
  return SEED_PRODUCTS;
}

function useSeedProducts(reason) {
  const seed = getSeedProducts();
  if (!seed.length) console.warn('Seed fallback has no items', reason);
  products = seed.slice(0, 6).map(normalizeProduct);
  return products;
}

async function fetchProducts() {
  if (DEMO_MODE) return useSeedProducts('demo mode enabled');
  const params = new URLSearchParams();
  params.set('sort', mapSortToApi(currentSort));
  params.set('limit', '24');
  if (currentQuery) params.set('q', currentQuery);
  if (currentCategory && currentCategory !== 'All') params.set('category', currentCategory);

  const fetchOpts = {
    headers: { 'Accept': 'application/json' },
    credentials: USE_CREDENTIALS ? 'include' : 'same-origin',
  };

  try {
    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`, fetchOpts);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const items = Array.isArray(json) ? json : (json.items || []);
    if (items.length) {
      products = items.map(normalizeProduct);
      return products;
    }
    console.warn('API returned 0 products, using fallback seed data.');
    return useSeedProducts('empty API response');
  } catch (e) {
    console.warn('Falling back to seed/window.PRODUCTS due to fetch error:', e);
    return useSeedProducts(e?.message || 'fetch error');
  }
}

/* ============= RENDER ============= */
function productCard(p) {
  const el = document.createElement('article');
  el.className = 'card bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-subtle focus-within:ring-2 focus-within:ring-indigo-500';
  el.dataset.slug = p.slug || '';
  el.innerHTML = `
    <div class="relative">
      <a class="block" href="product.html?id=${encodeURIComponent(p.slug)}" aria-label="${p.title}">
        <img src="${p.img}" alt="${p.title}" class="w-full h-56 sm:h-64 md:h-72 lg:h-80 object-cover rounded-md" loading="lazy">
      </a>
      ${p.badge ? `<span class="absolute left-3 top-3 bg-gray-900/90 dark:bg-gray-800 text-white text-xs rounded-full px-3 py-1">${p.badge}</span>` : ''}
    </div>
    <div class="p-3 md:p-4">
      <h4 class="font-semibold text-sm md:text-base line-clamp-1">
        <a class="hover:underline" href="product.html?id=${encodeURIComponent(p.slug)}">${p.title}</a>
      </h4>
      <div class="flex items-center gap-1 mt-1 text-xs md:text-sm" aria-label="Rating ${p.rating ?? 0} out of 5">
        ${starHtml(p.rating)}
        <span class="ml-1 text-gray-500">${(p.rating ?? 0).toFixed(1)}</span>
      </div>
      <p class="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">${p.desc || ''}</p>
      <div class="flex items-center justify-between mt-3 md:mt-4">
        <span class="font-semibold text-indigo-600 dark:text-indigo-400">${toCurrency(p.price)}</span>
        <div class="flex gap-2">
          <button class="text-sm border border-gray-300 dark:border-gray-700 rounded-md px-2.5 py-1.5" data-qv="${p.id}">Quick view</button>
          <button class="text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-2.5 py-1.5" data-add="${p.id}">Add</button>
        </div>
      </div>
    </div>`;
  return el;
}

async function renderProducts() {
  if (!grid) return;
  grid.innerHTML = '';
  await fetchProducts();
  const view = clientFilterSort(products);
  view.forEach(p => grid.appendChild(productCard(p)));
}

/* ============= SORT / FILTER / SEARCH ============= */
// Sort
(() => {
  const sortSelect = document.getElementById('sortSelect');
  if (!sortSelect) return;
  sortSelect.value = currentSort;
  sortSelect.addEventListener('change', async (e) => {
    currentSort = e.target.value || 'featured';
    await renderProducts();
  });
})();

// Categories
(() => {
  const categoryButtons = document.querySelectorAll('[data-category]');
  if (!categoryButtons.length) return;

  function setActiveCategoryButton(activeBtn) {
    categoryButtons.forEach(btn => {
      btn.classList.remove('text-indigo-700', 'bg-indigo-50', 'dark:text-indigo-200', 'dark:bg-indigo-900/30');
      btn.classList.add('bg-white', 'dark:bg-gray-900');
    });
    activeBtn.classList.remove('bg-white', 'dark:bg-gray-900');
    activeBtn.classList.add('text-indigo-700', 'bg-indigo-50', 'dark:text-indigo-200', 'dark:bg-indigo-900/30');
  }

  categoryButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      currentCategory = btn.getAttribute('data-category') || 'All';
      setActiveCategoryButton(btn);
      await renderProducts();
    });
  });

  const defaultBtn = document.querySelector('[data-category="All"]');
  if (defaultBtn) setActiveCategoryButton(defaultBtn);
})();

// Search
(() => {
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  if (!searchBtn || !searchInput) return;

  const trigger = async () => { currentQuery = searchInput.value.trim(); await renderProducts(); };
  searchBtn.addEventListener('click', trigger);
  searchInput.addEventListener('keydown', async (e) => { if (e.key === 'Enter') await trigger(); });
})();

/* ============= QUICK VIEW ============= */
const quickView = document.getElementById('quickView');
const qvImg = document.getElementById('qvImg');
const qvBadge = document.getElementById('qvBadge');
const qvTitle = document.getElementById('qvTitle');
const qvPrice = document.getElementById('qvPrice');
const qvDesc = document.getElementById('qvDesc');
const qvClose = document.getElementById('qvClose');
const qvRating = document.getElementById('qvRating');
const qvAdd = document.getElementById('qvAdd');
const qvBuy = document.getElementById('qvBuy');

function openQV(p) {
  if (!quickView) return;
  if (qvImg) { qvImg.src = p.img; qvImg.alt = p.title; }
  if (qvBadge) { qvBadge.textContent = p.badge || ''; qvBadge.classList.toggle('hidden', !p.badge); }
  if (qvTitle) qvTitle.textContent = p.title;
  if (qvPrice) qvPrice.textContent = toCurrency(p.price);
  if (qvDesc) qvDesc.textContent = p.desc || '';
  if (qvRating) {
    const stars = starHtml(p.rating);
    qvRating.innerHTML = `<span class="sr-only">Rating ${(p.rating ?? 0).toFixed(1)} out of 5</span><span>${stars}</span><span class="ml-1 text-gray-500">${(p.rating ?? 0).toFixed(1)}</span>`;
  }

  qvAdd?.setAttribute('data-add', p.id);
  qvBuy?.setAttribute('data-add', p.id);

  quickView.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  quickView.focus();
}
function closeQV() {
  if (!quickView) return;
  quickView.classList.add('hidden');
  document.body.style.overflow = '';
}

document.addEventListener('click', (e) => {
  const qvId = e.target.closest?.('[data-qv]')?.getAttribute('data-qv');
  if (qvId) {
    const p = products.find(x => String(x.id) === String(qvId));
    if (p) openQV(p);
  }
  if (e.target === quickView) closeQV();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !quickView?.classList.contains('hidden')) closeQV(); });
qvClose?.addEventListener('click', closeQV);

/* ============= CART ============= */
const CART_KEY = 'sportiyt_cart';

const cartBtn = document.getElementById('cartBtn');
const cartDrawer = document.getElementById('cartDrawer');
const cartClose = document.getElementById('cartClose');
const cartItems = document.getElementById('cartItems');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartCount = document.getElementById('cartCount');
const cartCheckoutBtn = document.getElementById('cartCheckoutBtn');

const getCart = () => {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
};
const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));

function updateCartBadge() {
  const count = getCart().reduce((n, i) => n + (Number(i.qty) || 0), 0);
  if (!cartCount) return;
  cartCount.textContent = String(count);
  cartCount.classList.toggle('hidden', count === 0);
}

function renderCart() {
  if (!cartItems || !cartSubtotal) { updateCartBadge(); return; }
  const cart = getCart();
  cartItems.innerHTML = '';
  let subtotal = 0;

  cart.forEach(item => {
    const price = Number(item.price) || 0;
    const qty = Number(item.qty) || 0;
    subtotal += price * qty;

    const row = document.createElement('div');
    row.className = 'flex items-center gap-3';
    row.innerHTML = `
      <img src="${item.img || ''}" alt="${item.title || ''}" class="w-16 h-16 object-cover rounded">
      <div class="flex-1 min-w-0">
        <p class="text-sm font-medium truncate">${item.title || ''}</p>
        <p class="text-xs text-gray-500">${toCurrency(price)} each</p>
      </div>
      <div class="flex items-center gap-1">
        <button class="p-1.5 border border-gray-300 dark:border-gray-700 rounded hover:bg-gray-100 dark:hover:bg-gray-800" data-dec="${item.id}" aria-label="Decrease quantity">
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor" aria-hidden="true"><path d="M5 11h14v2H5z"/></svg>
        </button>
        <span class="w-8 text-center text-sm select-none">${qty}</span>
        <button class="p-1.5 border border-gray-300 dark:border-gray-700 rounded hover:bg-gray-100 dark:hover:bg-gray-800" data-inc="${item.id}" aria-label="Increase quantity">
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor" aria-hidden="true"><path d="M11 5h2v14h-2zM5 11h14v2H5z"/></svg>
        </button>
      </div>
      <button class="p-1.5 ml-1 rounded border border-transparent hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-500" data-remove="${item.id}" aria-label="Remove item">
        <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 6h18"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      </button>
    `;
    cartItems.appendChild(row);
  });

  cartSubtotal.textContent = toCurrency(subtotal);
  updateCartBadge();
}

function openCart() {
  if (!cartDrawer) return;
  cartDrawer.style.transform = 'translateX(0)';
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  if (!cartDrawer) return;
  cartDrawer.style.transform = '';
  document.body.style.overflow = '';
}

cartBtn?.addEventListener('click', openCart);
cartClose?.addEventListener('click', closeCart);
cartDrawer?.addEventListener('click', (e) => { if (e.target === cartDrawer) closeCart(); });
cartCheckoutBtn?.addEventListener('click', () => {
  closeCart();
  window.location.href = 'checkout.html';
});

document.addEventListener('click', (e) => {
  const addId = e.target.closest?.('[data-add]')?.getAttribute('data-add');
  if (addId) {
    const p = products.find(x => String(x.id) === String(addId));
    if (!p) return;
    const cart = getCart();
    const ex = cart.find(i => String(i.id) === String(p.id));
    if (ex) ex.qty = (Number(ex.qty) || 0) + 1;
    else cart.push({ id: p.id, title: p.title, price: p.price, img: p.img, qty: 1 });
    saveCart(cart);
    renderCart();
    openCart();
  }
});

// quantity/edit handlers inside the drawer
cartItems?.addEventListener('click', (e) => {
  const incId = e.target.closest?.('[data-inc]')?.getAttribute('data-inc');
  const decId = e.target.closest?.('[data-dec]')?.getAttribute('data-dec');
  const removeId = e.target.closest?.('[data-remove]')?.getAttribute('data-remove');

  const cart = getCart();
  if (incId) {
    const it = cart.find(x => String(x.id) === String(incId));
    if (it) { it.qty = (Number(it.qty) || 0) + 1; saveCart(cart); renderCart(); }
  } else if (decId) {
    const it = cart.find(x => String(x.id) === String(decId));
    if (it) { it.qty = Math.max(1, (Number(it.qty) || 0) - 1); saveCart(cart); renderCart(); }
  } else if (removeId) {
    const idx = cart.findIndex(x => String(x.id) === String(removeId));
    if (idx > -1) { cart.splice(idx, 1); saveCart(cart); renderCart(); }
  }
});

// also wire Quick View "Add" & "Buy"
qvAdd?.addEventListener('click', (e) => {
  const addId = qvAdd.getAttribute('data-add');
  if (!addId) return;
  const p = products.find(x => String(x.id) === String(addId));
  if (!p) return;
  const cart = getCart();
  const ex = cart.find(i => String(i.id) === String(p.id));
  if (ex) ex.qty = (Number(ex.qty) || 0) + 1;
  else cart.push({ id: p.id, title: p.title, price: p.price, img: p.img, qty: 1 });
  saveCart(cart);
  renderCart();
  openCart();
});
qvBuy?.addEventListener('click', (e) => {
  qvAdd?.click();
  // location.href = 'checkout.html'; // wire later if you have a checkout page
});

/* ============= NEWSLETTER ============= */
document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('nlEmail').value.trim();
  if (!email) { alert('Please enter your email'); return; }
  alert('Thanks for subscribing!');
  e.target.reset();
});

/* ============= LIVE UPDATE BRIDGE ============= */
function upsertFromAdmin(raw) {
  if (!raw) return;
  const norm = normalizeProduct(raw);
  const i = products.findIndex(p => p.slug === norm.slug || String(p.id) === String(norm.id));
  if (i >= 0) products[i] = { ...products[i], ...norm };
  else products.unshift(norm);
  // Re-apply client filters so the new product shows if it matches current filters
  if (grid) {
    grid.innerHTML = '';
    clientFilterSort(products).forEach(p => grid.appendChild(productCard(p)));
  }
}

try {
  const bc = new BroadcastChannel('products');
  bc.addEventListener('message', ev => {
    if (ev.data?.type === 'product.created' && ev.data.product) upsertFromAdmin(ev.data.product);
  });
} catch { /* Safari < 16 or restricted contexts */ }

window.addEventListener('storage', ev => {
  if (ev.key === 'products:lastCreated' && ev.newValue) {
    try { const { product } = JSON.parse(ev.newValue); if (product) upsertFromAdmin(product); } catch { }
  }
});

/* ============= BOOT ============= */
(async function boot() {
  renderCart();
  updateCartBadge();
  await renderProducts();
})();


