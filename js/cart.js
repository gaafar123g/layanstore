/* =====================================================================
   js/cart.js — السلة والمفضلة (محفوظة في LocalStorage على جهاز العميل)
   ===================================================================== */
const Store = (function () {
  const KEY_CART = 'layan_cart_v1';
  const KEY_WISH = 'layan_wishlist_v1';
  const MAX_QTY = 10;
  const mem = {};                                   // احتياطي لو LocalStorage غير متاح

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : (mem[key] !== undefined ? mem[key] : fallback);
    } catch (e) { return mem[key] !== undefined ? mem[key] : fallback; }
  }
  function write(key, value) {
    mem[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  const lineKey = i => `${i.id}|${i.color}|${i.size}`;
  const sanitizeCart = arr => (Array.isArray(arr) ? arr : []).filter(i => i && Catalog.get(i.id) && i.qty > 0);
  const sanitizeWish = arr => (Array.isArray(arr) ? arr : []).filter(id => Catalog.get(id));

  let cart = sanitizeCart(read(KEY_CART, []));
  let wish = sanitizeWish(read(KEY_WISH, []));

  function emit(type) { document.dispatchEvent(new CustomEvent('layan:update', { detail: { type } })); }
  function saveCart() { write(KEY_CART, cart); emit('cart'); }
  function saveWish() { write(KEY_WISH, wish); emit('wish'); }

  // مزامنة بين التبويبات
  window.addEventListener('storage', e => {
    if (e.key === KEY_CART) { cart = sanitizeCart(read(KEY_CART, [])); emit('cart'); }
    if (e.key === KEY_WISH) { wish = sanitizeWish(read(KEY_WISH, [])); emit('wish'); }
  });

  return {
    MAX_QTY,
    lineKey,

    /* ---------- السلة ---------- */
    lines() {
      return cart.map(i => {
        const product = Catalog.get(i.id);
        return Object.assign({}, i, { key: lineKey(i), product, unit: product.price, total: product.price * i.qty });
      });
    },
    count() { return cart.reduce((n, i) => n + i.qty, 0); },
    subtotal() { return cart.reduce((s, i) => s + Catalog.get(i.id).price * i.qty, 0); },

    add(id, color, size, qty = 1) {
      const line = cart.find(i => lineKey(i) === `${id}|${color}|${size}`);
      if (line) line.qty = Math.min(MAX_QTY, line.qty + qty);
      else cart.push({ id, color, size, qty: Math.min(MAX_QTY, qty) });
      saveCart();
    },
    setQty(key, qty) {
      const line = cart.find(i => lineKey(i) === key);
      if (!line) return;
      line.qty = Math.max(1, Math.min(MAX_QTY, qty));
      saveCart();
    },
    remove(key) { cart = cart.filter(i => lineKey(i) !== key); saveCart(); },
    clear() { cart = []; saveCart(); },

    /* ---------- المفضلة ---------- */
    wishIds() { return wish.slice(); },
    wishCount() { return wish.length; },
    isWished(id) { return wish.includes(id); },
    toggleWish(id) {
      const on = !wish.includes(id);
      wish = on ? wish.concat(id) : wish.filter(x => x !== id);
      saveWish();
      return on;
    }
  };
})();
