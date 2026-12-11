/* =====================================================================
   js/main.js — مكوّنات الواجهة المشتركة: الهيدر، الفوتر، الإشعارات، البحث، واتساب، كروت المنتجات
   ===================================================================== */
const UI = (function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n).toLocaleString('en-US') + ' ' + SITE_CONFIG.currency;
  const abs = path => { try { return new URL(path, location.href).href; } catch (e) { return path; } };

  /* ---------------------------------------------------------------- واتساب */
  function waLink(text) {
    return 'https://wa.me/' + SITE_CONFIG.whatsappNumber + '?text=' + encodeURIComponent(text || '');
  }
  function openWA(text) {
    if (/X/i.test(SITE_CONFIG.whatsappNumber)) {
      toast('رقم واتساب لم يُضبط بعد — عدّله من ملف js/products.js', 'warn');
    }
    window.open(waLink(text), '_blank', 'noopener');
  }

  /* ---------------------------------------------------------------- الإشعارات */
  function toast(message, type = 'success', action) {
    let stack = $('#toastStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'toastStack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const icon = { success: 'bi-check-circle-fill', warn: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' }[type] || 'bi-check-circle-fill';
    const el = document.createElement('div');
    el.className = 'toast-msg ' + type;
    el.innerHTML = `<i class="bi ${icon}"></i><span>${esc(message)}</span>` +
      (action ? `<a href="${esc(action.href)}">${esc(action.label)}</a>` : '');
    stack.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 350); }, action ? 4200 : 3000);
  }

  /* ---------------------------------------------------------------- SEO مساعد */
  function setMeta({ title, description, image }) {
    if (title) {
      document.title = title;
      setTag('meta[property="og:title"]', title);
    }
    if (description) {
      setTag('meta[name="description"]', description);
      setTag('meta[property="og:description"]', description);
    }
    if (image) setTag('meta[property="og:image"]', abs(image));
    setTag('meta[property="og:url"]', location.href);
  }
  function setTag(selector, value) {
    const el = $(selector);
    if (el) el.setAttribute('content', value);
  }
  function jsonLd(obj, id) {
    let s = id && document.getElementById(id);
    if (!s) {
      s = document.createElement('script');
      s.type = 'application/ld+json';
      if (id) s.id = id;
      document.head.appendChild(s);
    }
    s.textContent = JSON.stringify(obj);
  }

  /* ---------------------------------------------------------------- الهيدر */
  const NAV = [
    { key: 'home', label: 'الرئيسية', href: 'index.html' },
    { key: 'women', label: 'ملابس حريمي', href: 'products.html?cat=women' },
    { key: 'kids', label: 'ملابس أطفال', href: 'products.html?cat=kids' },
    { key: 'new', label: 'أحدث المنتجات', href: 'products.html?cat=new' },
    { key: 'offers', label: 'العروض', href: 'products.html?cat=offers' },
    { key: 'about', label: 'من نحن', href: 'about.html' },
    { key: 'contact', label: 'تواصل معنا', href: 'contact.html' }
  ];

  function brandHTML(extra = '') {
    return `<a class="brand ${extra}" href="index.html" aria-label="${SITE_CONFIG.storeNameAr} - الصفحة الرئيسية">
      <img src="images/logo-mark.png" alt="شعار ليان ستور - حرف L" width="40" height="52">
      <span class="brand-text"><b>${SITE_CONFIG.storeNameAr}</b><small>LAYAN STORE</small></span>
    </a>`;
  }

  function headerHTML(active) {
    const links = NAV.map(n => `<a class="nav-link-x ${n.key === active ? 'active' : ''}" href="${n.href}">${n.label}</a>`).join('');
    const mLinks = NAV.map(n => `<a class="m-link ${n.key === active ? 'active' : ''}" href="${n.href}">${n.label}<i class="bi bi-chevron-left"></i></a>`).join('');
    const s = SITE_CONFIG.shipping;
    return `
    <div class="topbar"><div class="container"><i class="bi bi-truck"></i> <span class="d-none d-sm-inline">شحن لجميع محافظات مصر · </span>شحن مجاني للطلبات فوق ${s.freeFrom.toLocaleString('en-US')} ${SITE_CONFIG.currency}</div></div>
    <header class="site-header" id="siteHeader">
      <div class="container header-inner">
        <button class="icon-btn menu-btn d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileNav" aria-controls="mobileNav" aria-label="فتح القائمة"><i class="bi bi-list"></i></button>
        ${brandHTML()}
        <nav class="main-nav d-none d-lg-flex" aria-label="القائمة الرئيسية">${links}</nav>
        <div class="header-actions">
          <button class="icon-btn" type="button" data-bs-toggle="modal" data-bs-target="#searchModal" aria-label="بحث"><i class="bi bi-search"></i></button>
          <button class="icon-btn d-none d-sm-grid" type="button" data-bs-toggle="modal" data-bs-target="#accountModal" aria-label="حسابي"><i class="bi bi-person"></i></button>
          <a class="icon-btn" href="wishlist.html" aria-label="المفضلة"><i class="bi bi-heart"></i><span class="count-badge wish-count" hidden>0</span></a>
          <a class="icon-btn" href="cart.html" aria-label="سلة التسوق"><i class="bi bi-bag"></i><span class="count-badge cart-count" hidden>0</span></a>
        </div>
      </div>
    </header>

    <div class="offcanvas offcanvas-start mobile-nav" tabindex="-1" id="mobileNav" aria-labelledby="mobileNavLabel">
      <div class="offcanvas-header">
        <span id="mobileNavLabel" class="visually-hidden">القائمة</span>
        ${brandHTML()}
        <button type="button" class="icon-btn" data-bs-dismiss="offcanvas" aria-label="إغلاق"><i class="bi bi-x-lg"></i></button>
      </div>
      <div class="offcanvas-body">
        <nav class="m-links" aria-label="قائمة الموبايل">${mLinks}</nav>
        <div class="m-extra">
          <a class="btn btn-soft w-100" href="#" data-bs-toggle="modal" data-bs-target="#accountModal" data-bs-dismiss="offcanvas"><i class="bi bi-person"></i> حسابي</a>
          <a class="btn btn-wa w-100" href="#" data-wa-text="مرحبًا ليان ستور 👋 أود الاستفسار عن منتجاتكم."><i class="bi bi-whatsapp"></i> تواصل عبر واتساب</a>
        </div>
        <div class="m-social">${socialHTML()}</div>
      </div>
    </div>

    <div class="modal fade search-modal" id="searchModal" tabindex="-1" aria-labelledby="searchTitle" aria-hidden="true">
      <div class="modal-dialog modal-dialog-scrollable modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title h5" id="searchTitle">ابحثي عن منتج</h2>
            <button type="button" class="btn-close ms-0 me-auto" data-bs-dismiss="modal" aria-label="إغلاق"></button>
          </div>
          <div class="modal-body">
            <form id="searchForm" class="search-box" role="search" autocomplete="off">
              <i class="bi bi-search"></i>
              <input id="searchInput" type="search" class="form-control" placeholder="اكتبي اسم المنتج… مثال: فستان، عباية، بدي" aria-label="بحث بالاسم">
              <button class="btn btn-brand" type="submit">بحث</button>
            </form>
            <div id="searchResults" class="search-results" aria-live="polite"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="accountModal" tabindex="-1" aria-labelledby="accountTitle" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content account-card">
          <div class="modal-header border-0">
            <h2 class="modal-title h5" id="accountTitle">حسابي</h2>
            <button type="button" class="btn-close ms-0 me-auto" data-bs-dismiss="modal" aria-label="إغلاق"></button>
          </div>
          <div class="modal-body pt-0">
            <p class="text-muted small mb-3">المتجر يعمل حاليًا بنظام الطلب عبر واتساب، لذلك لا يلزم إنشاء حساب لإتمام الشراء. ومن هنا تصلين لكل ما يخصك:</p>
            <div class="account-links">
              <a href="wishlist.html"><i class="bi bi-heart"></i> المفضلة <span class="badge-count wish-count-inline"></span></a>
              <a href="cart.html"><i class="bi bi-bag"></i> سلة التسوق <span class="badge-count cart-count-inline"></span></a>
              <a href="#" data-wa-text="مرحبًا ليان ستور 👋 أود متابعة حالة طلبي."><i class="bi bi-box-seam"></i> متابعة طلبي عبر واتساب</a>
              <a href="policies.html"><i class="bi bi-arrow-repeat"></i> سياسة الاستبدال والاسترجاع</a>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function socialHTML() {
    const s = SITE_CONFIG.social;
    return `
      <a href="${esc(s.facebook)}" target="_blank" rel="noopener" aria-label="فيسبوك"><i class="bi bi-facebook"></i></a>
      <a href="${esc(s.instagram)}" target="_blank" rel="noopener" aria-label="إنستجرام"><i class="bi bi-instagram"></i></a>
      <a href="${esc(s.tiktok)}" target="_blank" rel="noopener" aria-label="تيك توك"><i class="bi bi-tiktok"></i></a>
      <a href="#" data-wa-text="مرحبًا ليان ستور 👋" aria-label="واتساب"><i class="bi bi-whatsapp"></i></a>`;
  }

  /* ---------------------------------------------------------------- الفوتر */
  function footerHTML() {
    return `
    <footer class="site-footer">
      <div class="container">
        <div class="row g-4 g-lg-5">
          <div class="col-lg-4">
            ${brandHTML('brand-light')}
            <p class="foot-text mt-3">متجر إلكتروني متخصص في الملابس الحريمي وملابس الأطفال، نوصّل أجمل التصميمات لجميع محافظات جمهورية مصر العربية بجودة وأسعار تناسبك.</p>
            <div class="social-row">${socialHTML()}</div>
          </div>
          <div class="col-6 col-lg-2 offset-lg-1">
            <h3 class="foot-title">الأقسام</h3>
            <ul class="foot-links">
              <li><a href="products.html?cat=women">ملابس حريمي</a></li>
              <li><a href="products.html?cat=kids">ملابس أطفال</a></li>
              <li><a href="products.html?cat=new">أحدث المنتجات</a></li>
              <li><a href="products.html?cat=offers">العروض</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-2">
            <h3 class="foot-title">السياسات</h3>
            <ul class="foot-links">
              <li><a href="policies.html#exchange">الاستبدال والاسترجاع</a></li>
              <li><a href="policies.html#shipping">الشحن والتوصيل</a></li>
              <li><a href="policies.html#privacy">الخصوصية</a></li>
              <li><a href="about.html">من نحن</a></li>
            </ul>
          </div>
          <div class="col-lg-3">
            <h3 class="foot-title">تواصل معنا</h3>
            <ul class="foot-contact">
              <li><i class="bi bi-whatsapp"></i><a href="#" data-wa-text="مرحبًا ليان ستور 👋">واتساب</a></li>
              <li><i class="bi bi-telephone"></i><a href="tel:+${SITE_CONFIG.phoneNumber}" dir="ltr">${SITE_CONFIG.phoneDisplay}</a></li>
              <li><i class="bi bi-envelope"></i><a href="mailto:${SITE_CONFIG.email}" dir="ltr">${SITE_CONFIG.email}</a></li>
              <li><i class="bi bi-clock"></i>${SITE_CONFIG.workingHours}</li>
            </ul>
          </div>
        </div>
        <div class="foot-bottom">
          <span>© <span id="yearNow">${new Date().getFullYear()}</span> ${SITE_CONFIG.storeNameAr} | ${SITE_CONFIG.storeNameEn}. جميع الحقوق محفوظة.</span>
          <span class="foot-note">متجر أونلاين فقط · الشحن لجميع محافظات مصر</span>
        </div>
      </div>
    </footer>

    <a class="fab fab-wa" href="#" data-wa-text="مرحبًا ليان ستور 👋 أود الاستفسار عن منتجاتكم." aria-label="تواصل عبر واتساب"><i class="bi bi-whatsapp"></i></a>
    <a class="fab fab-call" href="tel:+${SITE_CONFIG.phoneNumber}" aria-label="اتصال هاتفي"><i class="bi bi-telephone-fill"></i></a>
    <button class="fab fab-top" id="backToTop" type="button" aria-label="العودة إلى أعلى الصفحة"><i class="bi bi-arrow-up"></i></button>`;
  }

  /* ---------------------------------------------------------------- كرت المنتج */
  function productCard(p) {
    const disc = Catalog.discount(p);
    const c0 = p.colors[0];
    const imgs = Catalog.images(p, c0);
    const wished = Store.isWished(p.id);
    const url = 'product-details.html?id=' + encodeURIComponent(p.id);
    const swatches = p.colors.map((c, i) =>
      `<button type="button" class="swatch ${i === 0 ? 'active' : ''}" data-color="${c}" style="--sw:${COLORS[c].hex}" title="${COLORS[c].name}" aria-label="اللون ${COLORS[c].name}"></button>`).join('');
    const chips = p.sizes.map(s => `<button type="button" class="chip" data-size="${esc(s)}">${esc(s)}</button>`).join('');
    return `
    <article class="p-card" data-id="${p.id}" data-color="${c0}">
      <div class="p-media">
        <a href="${url}" class="p-img-link" tabindex="-1" aria-hidden="true">
          <img class="p-img p-img-1" src="${imgs[0]}" alt="${esc(p.name)} - ${COLORS[c0].name}" loading="lazy" width="400" height="500">
          <img class="p-img p-img-2" src="${imgs[1] || imgs[0]}" alt="" loading="lazy" width="400" height="500">
        </a>
        <div class="p-badges">${disc ? `<span class="badge-sale">خصم ${disc}%</span>` : ''}${p.isNew ? '<span class="badge-new">جديد</span>' : ''}</div>
        <button type="button" class="p-wish js-wish ${wished ? 'active' : ''}" data-id="${p.id}" aria-label="إضافة ${esc(p.name)} إلى المفضلة" aria-pressed="${wished}"><i class="bi ${wished ? 'bi-heart-fill' : 'bi-heart'}"></i></button>
      </div>
      <div class="p-body">
        <div class="p-sub">${esc(p.sub)}</div>
        <h3 class="p-title"><a href="${url}">${esc(p.name)}</a></h3>
        <div class="p-price"><span class="now">${fmt(p.price)}</span>${p.oldPrice ? `<del>${fmt(p.oldPrice)}</del>` : ''}</div>
        <div class="p-opt"><span class="p-opt-label">اللون</span><div class="p-colors" role="group" aria-label="اختيار اللون">${swatches}</div></div>
        <div class="p-opt"><span class="p-opt-label">المقاس</span><div class="p-sizes" role="group" aria-label="اختيار المقاس">${chips}</div></div>
        <button type="button" class="btn btn-brand w-100 js-add"><i class="bi bi-bag-plus"></i> أضف إلى السلة</button>
      </div>
    </article>`;
  }

  function renderProducts(container, list, emptyHTML) {
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    el.innerHTML = list.length ? list.map(productCard).join('') : (emptyHTML || '');
    if (window.__layanReady) reveal(el);
  }

  /* ---------------------------------------------------------------- أحداث عامة */
  function bindGlobal() {
    document.addEventListener('click', e => {
      // 1) واتساب
      const wa = e.target.closest('[data-wa-text]');
      if (wa) { e.preventDefault(); openWA(wa.dataset.waText); return; }

      // 2) المفضلة
      const wish = e.target.closest('.js-wish');
      if (wish) {
        e.preventDefault(); e.stopPropagation();
        const p = Catalog.get(wish.dataset.id);
        const on = Store.toggleWish(wish.dataset.id);
        toast(on ? `تمت إضافة «${p.name}» إلى المفضلة` : 'تمت الإزالة من المفضلة', on ? 'success' : 'info', on ? { href: 'wishlist.html', label: 'المفضلة' } : null);
        return;
      }

      // 3) كروت المنتجات: اللون / المقاس / الإضافة
      const card = e.target.closest('.p-card');
      if (!card) return;
      const sw = e.target.closest('.swatch');
      if (sw) {
        $$('.swatch', card).forEach(b => b.classList.toggle('active', b === sw));
        card.dataset.color = sw.dataset.color;
        const p = Catalog.get(card.dataset.id);
        const imgs = Catalog.images(p, sw.dataset.color);
        const i1 = $('.p-img-1', card), i2 = $('.p-img-2', card);
        i1.src = imgs[0]; i1.alt = `${p.name} - ${COLORS[sw.dataset.color].name}`; i2.src = imgs[1] || imgs[0];
        return;
      }
      const chip = e.target.closest('.chip');
      if (chip) {
        const was = chip.classList.contains('active');
        $$('.chip', card).forEach(b => b.classList.remove('active'));
        chip.classList.toggle('active', !was);
        $('.p-sizes', card).classList.remove('shake');
        return;
      }
      if (e.target.closest('.js-add')) {
        const p = Catalog.get(card.dataset.id);
        const size = $('.chip.active', card);
        if (!size) {
          const box = $('.p-sizes', card);
          box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
          toast('من فضلك اختاري المقاس أولًا', 'warn');
          return;
        }
        Store.add(p.id, card.dataset.color, size.dataset.size, 1);
        toast(`تمت إضافة «${p.name}» إلى السلة`, 'success', { href: 'cart.html', label: 'عرض السلة' });
      }
    });

    document.addEventListener('layan:update', syncCounters);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const top = $('#backToTop');
    if (top) top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  function syncCounters(ev) {
    const type = ev && ev.detail && ev.detail.type;
    const c = Store.count(), w = Store.wishCount();
    const bump = b => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); };
    $$('.cart-count').forEach(b => { b.textContent = c > 99 ? '99+' : c; b.hidden = c === 0; if (type === 'cart') bump(b); });
    $$('.wish-count').forEach(b => { b.textContent = w; b.hidden = w === 0; if (type === 'wish') bump(b); });
    $$('.cart-count-inline').forEach(b => b.textContent = c ? c : '');
    $$('.wish-count-inline').forEach(b => b.textContent = w ? w : '');
    // قلوب المفضلة في الكروت
    $$('.js-wish').forEach(b => {
      const on = Store.isWished(b.dataset.id);
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on);
      const i = $('i', b);
      if (i) i.className = 'bi ' + (on ? 'bi-heart-fill' : 'bi-heart');
    });
  }

  function onScroll() {
    const h = $('#siteHeader');
    if (h) h.classList.toggle('scrolled', window.scrollY > 10);
    const t = $('#backToTop');
    if (t) t.classList.toggle('show', window.scrollY > 600);
  }

  /* ---------------------------------------------------------------- البحث */
  function bindSearch() {
    const modal = $('#searchModal'), input = $('#searchInput'), form = $('#searchForm'), out = $('#searchResults');
    if (!modal) return;
    const label = p => `${p.cat === 'women' ? 'حريمي' : 'أطفال'} · ${p.sub}`;
    const draw = () => {
      const q = input.value.trim();
      if (!q) { out.innerHTML = '<p class="search-hint">ابدئي بكتابة اسم المنتج لتظهر لك النتائج فورًا.</p>'; return; }
      const list = UI.searchProducts(q);
      if (!list.length) { out.innerHTML = `<p class="search-hint">لا توجد نتائج لـ «${esc(q)}». جرّبي كلمة أخرى مثل: فستان، بلوزة، عباية.</p>`; return; }
      out.innerHTML = list.slice(0, 6).map(p => `
        <a class="s-item" href="product-details.html?id=${p.id}">
          <img src="${Catalog.images(p)[0]}" alt="" width="56" height="70" loading="lazy">
          <span class="s-info"><b>${esc(p.name)}</b><small>${label(p)}</small></span>
          <span class="s-price">${fmt(p.price)}</span>
        </a>`).join('') +
        `<a class="s-all" href="products.html?q=${encodeURIComponent(q)}">عرض كل النتائج (${list.length}) <i class="bi bi-arrow-left"></i></a>`;
    };
    let t;
    input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, 120); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = input.value.trim();
      location.href = 'products.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });
    modal.addEventListener('shown.bs.modal', () => { input.focus(); draw(); });
  }

  function normalizeAr(s) {
    return String(s).toLowerCase()
      .replace(/[ً-ْـ]/g, '')
      .replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  }
  function searchProducts(q) {
    const terms = normalizeAr(q).split(/\s+/).filter(Boolean);
    return PRODUCTS.filter(p => {
      const hay = normalizeAr(`${p.name} ${p.sub} ${CATEGORY_LABELS[p.cat]}`);
      return terms.every(t => hay.includes(t));
    });
  }

  /* ---------------------------------------------------------------- سلايدر أفقي (Carousel بدون مكتبات) */
  function slider(root) {
    if (!root) return;
    const track = $('.snap-track', root);
    const step = dir => {
      const rtl = getComputedStyle(track).direction === 'rtl';
      const item = track.firstElementChild;
      const w = item ? item.getBoundingClientRect().width + 16 : track.clientWidth * 0.8;
      const max = track.scrollWidth - track.clientWidth;
      const pos = Math.abs(track.scrollLeft);
      if (dir > 0 && pos >= max - 4) { track.scrollTo({ left: 0, behavior: 'smooth' }); return; }
      if (dir < 0 && pos <= 4) { track.scrollTo({ left: rtl ? -max : max, behavior: 'smooth' }); return; }
      track.scrollBy({ left: dir * w * (rtl ? -1 : 1), behavior: 'smooth' });
    };
    $('[data-dir="next"]', root)?.addEventListener('click', () => step(1));
    $('[data-dir="prev"]', root)?.addEventListener('click', () => step(-1));
    if (root.dataset.autoplay) {
      let timer = setInterval(() => step(1), +root.dataset.autoplay);
      const stop = () => clearInterval(timer);
      const start = () => { stop(); timer = setInterval(() => step(1), +root.dataset.autoplay); };
      root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', start);
      root.addEventListener('touchstart', stop, { passive: true }); root.addEventListener('touchend', start, { passive: true });
    }
  }

  /* ---------------------------------------------------------------- حركة الظهور عند التمرير */
  // r = من اليمين، l = من اليسار، u = من الأسفل، z = تكبير ناعم، alt = يتبادل يمين/يسار
  const REVEAL_RULES = [
    ['.page-hero .container', 'u'], ['.section-head', 'u'], ['.slider-head', 'u'], ['.snap-slider .snap-track', 'u'],
    ['.cat-tile', 'alt'], ['.brand-band-inner', 'z'], ['.p-card', 'alt'], ['.offer', 'z'], ['.feature', 'alt'], ['.newsletter', 'z'],
    ['.value', 'alt'], ['.about-card', 'l'], ['.contact-card', 'alt'], ['.form-card', 'r'], ['.faq', 'l'], ['.policy-nav', 'r'], ['.policy-section', 'alt'],
    ['.gallery', 'r'], ['.d-info', 'l'], ['.free-ship', 'u'], ['.cart-line', 'alt'], ['.summary-card', 'l'], ['.toolbar', 'u'], ['.filters', 'r'],
    ['.site-footer .row > div', 'alt'], ['.foot-bottom', 'u']
  ];
  let revealIO = null;
  function reveal(root) {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!revealIO) {
      revealIO = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        revealIO.unobserve(el);
        requestAnimationFrame(() => el.classList.add('in'));
        const clean = () => { el.classList.remove('rv', 'rv-r', 'rv-l', 'rv-u', 'rv-z', 'in'); el.style.removeProperty('--rd'); };
        el.addEventListener('transitionend', function te(e) { if (e.target === el && e.propertyName === 'transform') { el.removeEventListener('transitionend', te); clean(); } });
        setTimeout(clean, 2200);
      }), { threshold: 0.08, rootMargin: '0px 0px -2% 0px' });
    }
    const scope = root || document;
    REVEAL_RULES.forEach(([sel, dir]) => {
      const list = Array.from(scope.querySelectorAll(sel)).filter(el => !el.dataset.rv && !el.closest('.snap-track') || (sel === '.snap-slider .snap-track' && !el.dataset.rv));
      list.forEach((el, i) => {
        el.dataset.rv = '1';
        const d = dir === 'alt' ? (i % 2 === 0 ? 'r' : 'l') : dir;
        el.classList.add('rv', 'rv-' + d);
        if (dir === 'alt') el.style.setProperty('--rd', ((i % 4) * 90) + 'ms');
        revealIO.observe(el);
      });
    });
  }
  function startReveal() { reveal(document); }

  /* ---------------------------------------------------------------- تشغيل */
  function init(activeNav) {
    const h = $('#site-header'), f = $('#site-footer');
    if (h) h.innerHTML = headerHTML(activeNav);
    if (f) f.innerHTML = footerHTML();
    bindGlobal();
    bindSearch();
    syncCounters();
    // بيانات منظّمة للمتجر (SEO)
    jsonLd({
      '@context': 'https://schema.org', '@type': 'OnlineStore',
      name: `${SITE_CONFIG.storeNameEn} | ${SITE_CONFIG.storeNameAr}`,
      description: 'متجر إلكتروني للملابس الحريمي وملابس الأطفال في مصر.',
      logo: abs('images/logo-mark.png'), image: abs('images/og-image.jpg'),
      areaServed: { '@type': 'Country', name: 'مصر' }, currenciesAccepted: 'EGP',
      email: SITE_CONFIG.email, telephone: '+' + SITE_CONFIG.phoneNumber
    }, 'ld-store');
  }

  return { $, $$, esc, fmt, abs, init, toast, waLink, openWA, setMeta, jsonLd, productCard, renderProducts, slider, searchProducts, syncCounters, reveal, startReveal };
})();
