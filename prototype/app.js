/* ─────────  DATA  ───────── */
const PRODUCTS = {
  bracelet: { title: 'دستبند کارتیه لویی ویتون زنانه', price: 350000, img: 'assets/bracelet.jpg' },
  doll:     { title: 'عروسک بافتنی فرنگیس',            price: 0,      img: 'assets/doll.jpg' },
  faucet:   { title: 'شیر روشویی زیتونی مدل آواتار',    price: 10000000, img: 'assets/faucet.jpg' },
  lamp:     { title: 'سگ‌های پشمالوی شب‌تاب',           price: 0,      img: 'assets/lamp.jpg' }
};
const SHIPPING_FREE_AT = 2000000;
const fa = n => Number(n).toLocaleString('fa-IR');

const cart = new Map();
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ─────────  CART  ───────── */
const badge     = $('#cartBadge');
const dialBadge = $('#dialBadge');
const cartItems = $('#cartItems');
const cartTotal = $('#cartTotal');
const cartCount = $('#cartCount');

function cartQty() {
  let n = 0;
  cart.forEach(v => n += v);
  return n;
}

function renderCart() {
  const total = [...cart].reduce((s, [id, q]) => s + PRODUCTS[id].price * q, 0);
  const count = cartQty();

  badge.textContent = fa(count);
  dialBadge.textContent = fa(count);
  const hdrTotal = $('#hdrTotal');
  if (hdrTotal) hdrTotal.textContent = fa(total);
  cartCount.textContent = fa(count);
  cartTotal.innerHTML = `${fa(total)} <small>تومان</small>`;

  const pct = Math.min(100, Math.round((total / SHIPPING_FREE_AT) * 100));
  $('#shipFill').style.width = pct + '%';
  $('#shipText').textContent = total >= SHIPPING_FREE_AT
    ? 'ارسال این سفارش رایگان است 🎉'
    : `تا ارسال رایگان ${fa(SHIPPING_FREE_AT - total)} تومان باقی مانده`;

  if (!cart.size) {
    cartItems.innerHTML = '<p class="drawer__empty">سبد خرید خالی است — از گالری یک کالا اضافه کنید.</p>';
    return;
  }

  cartItems.innerHTML = [...cart].map(([id, q]) => {
    const p = PRODUCTS[id];
    return `
      <div class="ci" data-id="${id}">
        <img src="${p.img}" alt="${p.title}">
        <div>
          <p class="ci__title">${p.title}</p>
          <p class="ci__price">${p.price ? fa(p.price) + ' تومان' : 'تماس بگیرید'}</p>
          <div class="ci__qty">
            <button data-step="-1" aria-label="کاهش">−</button>
            <span>${fa(q)}</span>
            <button data-step="1" aria-label="افزایش">+</button>
          </div>
        </div>
        <button class="ci__rm" data-remove>حذف</button>
      </div>`;
  }).join('');
}

function addToCart(id, qty = 1) {
  if (!PRODUCTS[id]) return;
  cart.set(id, (cart.get(id) || 0) + qty);
  renderCart();
  toast('به سبد خرید اضافه شد');
}

cartItems.addEventListener('click', e => {
  const row = e.target.closest('.ci');
  if (!row) return;
  const id = row.dataset.id;
  const step = e.target.closest('[data-step]');
  if (step) {
    const next = (cart.get(id) || 0) + Number(step.dataset.step);
    next <= 0 ? cart.delete(id) : cart.set(id, next);
    renderCart();
  }
  if (e.target.closest('[data-remove]')) {
    cart.delete(id);
    renderCart();
  }
});

document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) addToCart(add.dataset.add);
});

/* ─────────  DRAWER  ───────── */
const drawer = $('#cartDrawer');
const scrim = $('#scrim');

function openCart() {
  scrim.hidden = false;
  requestAnimationFrame(() => scrim.classList.add('is-on'));
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  scrim.classList.remove('is-on');
  setTimeout(() => { scrim.hidden = true; }, 300);
  document.body.style.overflow = '';
}

$$('[data-cart-open]').forEach(b => b.addEventListener('click', openCart));
$$('[data-cart-close]').forEach(b => b.addEventListener('click', closeCart));
scrim.addEventListener('click', closeCart);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeCart(); closeSearch(); }
});

/* ─────────  VIEWS  ───────── */
function go(view) {
  $$('.view').forEach(v => v.classList.toggle('is-active', v.id === 'view-' + view));
  document.body.dataset.view = view;
  $$('.dial__item').forEach(b => b.classList.toggle('is-active', b.dataset.go === view));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$$('[data-go]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault();
  go(b.dataset.go);
}));
$$('[data-open-product]').forEach(b => b.addEventListener('click', () => go('product')));

$$('[data-scroll]').forEach(b => b.addEventListener('click', () => {
  $$('.dial__item').forEach(x => x.classList.remove('is-active'));
  b.classList.add('is-active');
  const target = document.getElementById(b.dataset.scroll);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

/* ─────────  CATEGORY FILTER  ───────── */
$$('.rail__item').forEach(btn => btn.addEventListener('click', () => {
  const cat = btn.dataset.cat;
  $$('.rail__item').forEach(b => b.classList.toggle('is-active', b === btn));
  $$('#galleryGrid .card').forEach(card => {
    card.classList.toggle('is-hidden', cat !== 'همه' && card.dataset.cat !== cat);
  });
  const tile = $('#galleryGrid .tile');
  if (tile) tile.style.display = cat === 'همه' ? '' : 'none';
}));

$$('[data-cat-link]').forEach(a => a.addEventListener('click', () => {
  const match = $$('.rail__item').find(b => b.dataset.cat === a.dataset.catLink);
  if (match) match.click();
}));

/* ─────────  PDP THUMBS / OPTIONS  ───────── */
$$('.pdp__thumb').forEach(t => t.addEventListener('click', () => {
  $$('.pdp__thumb').forEach(x => x.classList.toggle('is-active', x === t));
  const img = $('#pdpMain');
  img.className = t.querySelector('img').className;
}));
$$('.swatch, .size').forEach(b => b.addEventListener('click', () => {
  [...b.parentElement.children].forEach(x => x.classList.remove('is-active'));
  b.classList.add('is-active');
}));
$$('[data-qty]').forEach(b => b.addEventListener('click', () => {
  const el = $('#pdpQty');
  const next = Math.min(9, Math.max(1, Number(el.textContent) + Number(b.dataset.qty)));
  el.textContent = fa(next);
}));

/* ─────────  SEARCH  ───────── */
const search = $('#search');
const searchInput = $('#searchInput');

function openSearch() {
  search.classList.add('is-open');
  search.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => searchInput.focus(), 120);
}
function closeSearch() {
  search.classList.remove('is-open');
  search.setAttribute('aria-hidden', 'true');
  if (!drawer.classList.contains('is-open')) document.body.style.overflow = '';
}
$('#openSearch').addEventListener('click', openSearch);
$('#dialSearch').addEventListener('click', openSearch);
$$('[data-search-close]').forEach(b => b.addEventListener('click', closeSearch));
search.addEventListener('click', e => { if (e.target === search) closeSearch(); });
$$('.search__chips .chip').forEach(c => c.addEventListener('click', () => { searchInput.value = c.textContent; }));

/* ─────────  COUPON COPY  ───────── */
$$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
  const code = btn.dataset.copy;
  try {
    await navigator.clipboard.writeText(code);
    btn.querySelector('.coupon__hint').textContent = 'کپی شد';
  } catch {
    btn.querySelector('.coupon__hint').textContent = code;
  }
  toast('کد تخفیف کپی شد');
}));

/* ─────────  TOAST  ───────── */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

/* ─────────  REVEAL ON SCROLL  ───────── */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  });
}, { threshold: 0.12 });
$$('.card, .tile, .story, .trust').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = (i % 4) * 60 + 'ms';
  io.observe(el);
});

/* ─────────  CHESHE CURSOR  ───────── */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const ring = document.createElement('div');
  ring.className = 'cursor';
  document.body.appendChild(ring);
  let x = 0, y = 0, cx = 0, cy = 0;
  document.addEventListener('mousemove', e => {
    x = e.clientX; y = e.clientY;
    ring.classList.toggle('is-focus', !!e.target.closest('.card__media, .tile, .pdp__hero'));
  });
  (function loop() {
    cx += (x - cx) * 0.16;
    cy += (y - cy) * 0.16;
    ring.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
}

/* ─────────  SITE HEADER (مطابق سایت اصلی)  ───────── */
const megaBtn = $('#megaBtn');
const megaMenu = $('#megaMenu');
if (megaBtn && megaMenu) {
  megaBtn.addEventListener('click', e => {
    e.stopPropagation();
    megaBtn.setAttribute('aria-expanded', String(megaMenu.classList.toggle('is-open')));
  });
  document.addEventListener('click', e => {
    if (!megaMenu.contains(e.target)) {
      megaMenu.classList.remove('is-open');
      megaBtn.setAttribute('aria-expanded', 'false');
    }
  });
  megaMenu.addEventListener('click', e => {
    if (e.target.closest('.cbmega__item')) {
      megaMenu.classList.remove('is-open');
      megaBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

const hdrSearch = $('#hdrSearch');
if (hdrSearch) hdrSearch.addEventListener('submit', e => {
  e.preventDefault();
  const q = hdrSearch.querySelector('input').value.trim();
  if (q) searchInput.value = q;
  openSearch();
});

renderCart();
document.body.dataset.view = 'home';
