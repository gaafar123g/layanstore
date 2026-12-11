/* =====================================================================
   js/app.js — منطق كل صفحة (الرئيسية، المنتجات، التفاصيل، السلة، الدفع، المفضلة، التواصل)
   ===================================================================== */
(function () {
  const { $, $$, esc, fmt } = UI;
  const byDateDesc = (a, b) => b.date.localeCompare(a.date);
  const params = new URLSearchParams(location.search);

  /* ---------- أدوات مشتركة ---------- */
  const arabicDigits = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  function normalizePhone(v) {
    let d = arabicDigits(v).replace(/[\s\-()]/g, '');
    d = d.replace(/^(\+?20|0020)(?=1[0125]\d{8}$)/, '0');
    return d;
  }
  const validPhone = v => /^01[0125]\d{8}$/.test(normalizePhone(v));
  const colorDot = c => `<i class="dot" style="background:${COLORS[c].hex}"></i>`;
  const emptyState = (icon, title, text, btnHref, btnLabel) => `
    <div class="empty-state">
      <div class="empty-icon"><i class="bi ${icon}"></i></div>
      <h2>${title}</h2><p>${text}</p>
      ${btnHref ? `<a class="btn btn-brand" href="${btnHref}">${btnLabel}</a>` : ''}
    </div>`;

  function orderRef() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return `LS-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  /* =====================================================================
     الصفحة الرئيسية
     ===================================================================== */
  function home() {
    UI.renderProducts('#newGrid', PRODUCTS.filter(p => p.isNew).sort(byDateDesc).slice(0, 8));
    UI.renderProducts('#bestTrack', PRODUCTS.filter(p => p.bestSeller).sort(byDateDesc));
    $$('#bestTrack > .p-card').forEach(card => {                 // لف كل كرت داخل عنصر سلايدر
      const wrap = document.createElement('div');
      wrap.className = 'snap-item';
      card.replaceWith(wrap); wrap.appendChild(card);
    });
    const md = $('#maxDisc');
    if (md) md.textContent = Math.max(0, ...PRODUCTS.map(Catalog.discount));
    UI.slider($('#bestSlider'));
    UI.slider($('#reviewSlider'));

    const form = $('#newsletterForm');
    if (form) form.addEventListener('submit', async e => {
      e.preventDefault();
      const input = $('input[type="email"]', form);
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { input.classList.add('is-invalid'); UI.toast('من فضلك اكتبي بريدًا إلكترونيًا صحيحًا', 'warn'); return; }
      input.classList.remove('is-invalid');
      try {
        const list = JSON.parse(localStorage.getItem('layan_newsletter') || '[]');
        if (!list.includes(email)) { list.push(email); localStorage.setItem('layan_newsletter', JSON.stringify(list)); }
      } catch (err) { /* ignore */ }
      if (SITE_CONFIG.newsletterEndpoint) {
        try { await fetch(SITE_CONFIG.newsletterEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email }) }); } catch (err) { /* ignore */ }
      }
      form.reset();
      UI.toast('شكرًا لاشتراكك في نشرة ليان ستور 💗');
    });
  }

  /* =====================================================================
     صفحة المنتجات (حريمي / أطفال / أحدث / عروض / بحث)
     ===================================================================== */
  function products() {
    const cat = params.get('cat');
    const state = {
      cat: cat === 'women' || cat === 'kids' ? cat : 'all',
      offers: cat === 'offers', isNew: cat === 'new',
      q: (params.get('q') || '').trim(), min: '', max: '',
      sizes: new Set(), colors: new Set(),
      sort: ['new', 'price-asc', 'price-desc', 'best'].includes(params.get('sort')) ? params.get('sort') : 'new'
    };
    const grid = $('#productGrid'), filterBody = $('#filterBody'), sortSel = $('#sortSelect');

    /* ----- بناء الفلاتر ----- */
    filterBody.innerHTML = `
      <div class="f-group"><h3>القسم</h3>
        ${[['all', 'كل الأقسام'], ['women', 'ملابس حريمي'], ['kids', 'ملابس أطفال']].map(([v, l]) =>
          `<label class="f-check"><input type="radio" name="fcat" value="${v}" ${state.cat === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}
      </div>
      <div class="f-group"><h3>عروض</h3>
        <label class="f-check"><input type="checkbox" id="fOffers" ${state.offers ? 'checked' : ''}><span>المنتجات المخفّضة فقط</span></label>
        <label class="f-check"><input type="checkbox" id="fNew" ${state.isNew ? 'checked' : ''}><span>وصل حديثًا فقط</span></label>
      </div>
      <div class="f-group"><h3>السعر (${SITE_CONFIG.currency})</h3>
        <div class="f-price"><input type="number" id="fMin" min="0" inputmode="numeric" class="form-control" placeholder="من" aria-label="أقل سعر"><span>—</span><input type="number" id="fMax" min="0" inputmode="numeric" class="form-control" placeholder="إلى" aria-label="أعلى سعر"></div>
      </div>
      <div class="f-group"><h3>المقاس</h3><div id="fSizes" class="f-chips"></div></div>
      <div class="f-group"><h3>اللون</h3><div id="fColors" class="f-swatches"></div></div>
      <button type="button" class="btn btn-soft w-100" id="fReset"><i class="bi bi-x-circle"></i> مسح كل الفلاتر</button>`;

    function drawFacets() {
      const pool = PRODUCTS.filter(p => state.cat === 'all' || p.cat === state.cat);
      const sizes = [...new Set(pool.flatMap(p => p.sizes))];
      const colors = [...new Set(pool.flatMap(p => p.colors))];
      [...state.sizes].forEach(s => { if (!sizes.includes(s)) state.sizes.delete(s); });
      [...state.colors].forEach(c => { if (!colors.includes(c)) state.colors.delete(c); });
      $('#fSizes').innerHTML = sizes.map(s => `<button type="button" class="chip ${state.sizes.has(s) ? 'active' : ''}" data-size="${esc(s)}">${esc(s)}</button>`).join('');
      $('#fColors').innerHTML = colors.map(c => `<button type="button" class="swatch ${state.colors.has(c) ? 'active' : ''}" data-color="${c}" style="--sw:${COLORS[c].hex}" title="${COLORS[c].name}" aria-label="${COLORS[c].name}"></button>`).join('');
    }

    sortSel.value = state.sort;
    if (state.q) { /* يظهر في الشرائح النشطة */ }

    /* ----- تطبيق الفلاتر ----- */
    let qSet = null;
    function matches(p) {
      if (state.cat !== 'all' && p.cat !== state.cat) return false;
      if (state.offers && !Catalog.discount(p)) return false;
      if (state.isNew && !p.isNew) return false;
      if (qSet && !qSet.has(p)) return false;
      if (state.min !== '' && p.price < +state.min) return false;
      if (state.max !== '' && p.price > +state.max) return false;
      if (state.sizes.size && !p.sizes.some(s => state.sizes.has(s))) return false;
      if (state.colors.size && !p.colors.some(c => state.colors.has(c))) return false;
      return true;
    }
    function titleInfo() {
      if (state.q) return { t: `نتائج البحث عن «${state.q}»`, d: 'المنتجات المطابقة لبحثك في ليان ستور.' };
      if (state.offers) return { t: 'العروض والخصومات', d: 'أفضل العروض على الملابس الحريمي وملابس الأطفال بأسعار مخفّضة.' };
      if (state.isNew) return { t: 'أحدث المنتجات', d: 'وصل حديثًا: أحدث تصميمات الملابس الحريمي وملابس الأطفال.' };
      if (state.cat === 'women') return { t: 'ملابس حريمي', d: 'فساتين وبلوزات وعبايات وجاكيتات وإيشاربات بتصميمات عصرية وأسعار مناسبة.' };
      if (state.cat === 'kids') return { t: 'ملابس أطفال', d: 'ملابس مواليد وأطفال مريحة بتصميمات مميزة: بدي، فساتين بناتي، تيشيرتات وأطقم.' };
      return { t: 'كل المنتجات', d: 'تصفحي كل منتجات ليان ستور من الملابس الحريمي وملابس الأطفال.' };
    }
    function render() {
      qSet = state.q ? new Set(UI.searchProducts(state.q)) : null;
      let list = PRODUCTS.filter(matches);
      if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
      else if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
      else if (state.sort === 'best') list.sort((a, b) => (b.bestSeller - a.bestSeller) || byDateDesc(a, b));
      else list.sort(byDateDesc);

      UI.renderProducts(grid, list, emptyState('bi-search-heart', 'لا توجد منتجات مطابقة', 'جرّبي تغيير الفلاتر أو البحث بكلمة أخرى.', null));
      $('#resultCount').textContent = `${list.length} منتج`;
      const info = titleInfo();
      $('#pageTitle').textContent = info.t; $('#pageDesc').textContent = info.d; $('#crumbCurrent').textContent = info.t;
      UI.setMeta({ title: `${info.t} | ليان ستور`, description: info.d });
      UI.jsonLd({
        '@context': 'https://schema.org', '@type': 'ItemList', name: info.t,
        itemListElement: list.slice(0, 20).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: UI.abs('product-details.html?id=' + p.id), name: p.name }))
      }, 'ld-list');
      drawChips();
      const q = new URLSearchParams();
      if (state.q) q.set('q', state.q);
      if (state.offers) q.set('cat', 'offers'); else if (state.isNew) q.set('cat', 'new'); else if (state.cat !== 'all') q.set('cat', state.cat);
      if (state.sort !== 'new') q.set('sort', state.sort);
      try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '')); } catch (e) { /* file:// */ }
      highlightNav();
    }
    function highlightNav() {
      const key = state.offers ? 'offers' : state.isNew ? 'new' : state.cat !== 'all' ? state.cat : '';
      $$('.nav-link-x, .m-link').forEach(a => a.classList.toggle('active', !!key && a.getAttribute('href') === `products.html?cat=${key}`));
    }
    function drawChips() {
      const chips = [];
      if (state.q) chips.push(['q', `بحث: ${state.q}`]);
      if (state.offers) chips.push(['offers', 'عروض']);
      if (state.isNew) chips.push(['isNew', 'جديد']);
      if (state.min !== '' || state.max !== '') chips.push(['price', `السعر ${state.min || 0} – ${state.max || '∞'}`]);
      state.sizes.forEach(s => chips.push(['size:' + s, `مقاس ${s}`]));
      state.colors.forEach(c => chips.push(['color:' + c, COLORS[c].name]));
      $('#activeFilters').innerHTML = chips.map(([k, l]) => `<button type="button" class="f-tag" data-k="${esc(k)}">${esc(l)} <i class="bi bi-x"></i></button>`).join('');
    }

    /* ----- أحداث ----- */
    filterBody.addEventListener('change', e => {
      if (e.target.name === 'fcat') { state.cat = e.target.value; drawFacets(); }
      else if (e.target.id === 'fOffers') state.offers = e.target.checked;
      else if (e.target.id === 'fNew') state.isNew = e.target.checked;
      render();
    });
    let t;
    filterBody.addEventListener('input', e => {
      if (e.target.id === 'fMin' || e.target.id === 'fMax') {
        clearTimeout(t);
        t = setTimeout(() => { state.min = $('#fMin').value; state.max = $('#fMax').value; render(); }, 250);
      }
    });
    filterBody.addEventListener('click', e => {
      const chip = e.target.closest('.chip'), sw = e.target.closest('.swatch');
      if (chip) { const s = chip.dataset.size; state.sizes.has(s) ? state.sizes.delete(s) : state.sizes.add(s); chip.classList.toggle('active'); render(); }
      else if (sw) { const c = sw.dataset.color; state.colors.has(c) ? state.colors.delete(c) : state.colors.add(c); sw.classList.toggle('active'); render(); }
      else if (e.target.closest('#fReset')) resetAll();
    });
    $('#activeFilters').addEventListener('click', e => {
      const b = e.target.closest('.f-tag'); if (!b) return;
      const k = b.dataset.k;
      if (k === 'q') state.q = '';
      else if (k === 'offers') { state.offers = false; $('#fOffers').checked = false; }
      else if (k === 'isNew') { state.isNew = false; $('#fNew').checked = false; }
      else if (k === 'price') { state.min = state.max = ''; $('#fMin').value = $('#fMax').value = ''; }
      else if (k.startsWith('size:')) state.sizes.delete(k.slice(5));
      else if (k.startsWith('color:')) state.colors.delete(k.slice(6));
      drawFacets(); render();
    });
    sortSel.addEventListener('change', () => { state.sort = sortSel.value; render(); });
    function resetAll() {
      Object.assign(state, { cat: 'all', offers: false, isNew: false, q: '', min: '', max: '' });
      state.sizes.clear(); state.colors.clear();
      $('input[name="fcat"][value="all"]').checked = true;
      $('#fOffers').checked = false; $('#fNew').checked = false; $('#fMin').value = ''; $('#fMax').value = '';
      drawFacets(); render();
    }

    drawFacets();
    render();
  }

  /* =====================================================================
     صفحة تفاصيل المنتج
     ===================================================================== */
  function details() {
    const root = $('#productRoot');
    const p = Catalog.get(params.get('id'));
    if (!p) {
      root.innerHTML = emptyState('bi-emoji-frown', 'لم نجد هذا المنتج', 'ربما تم حذفه أو الرابط غير صحيح.', 'products.html', 'تصفّحي كل المنتجات');
      $('#similarSection').hidden = true;
      return;
    }
    const st = { color: p.colors[0], size: null, qty: 1, img: 0 };
    const disc = Catalog.discount(p);

    root.innerHTML = `
    <div class="row g-4 g-xl-5">
      <div class="col-lg-6">
        <div class="gallery">
          <div class="g-main" id="gMain">
            <img id="gImg" src="" alt="" width="800" height="1000" fetchpriority="high">
            <div class="p-badges">${disc ? `<span class="badge-sale">خصم ${disc}%</span>` : ''}${p.isNew ? '<span class="badge-new">جديد</span>' : ''}</div>
            <button class="g-zoom" id="gZoom" type="button" aria-label="تكبير الصورة"><i class="bi bi-arrows-fullscreen"></i></button>
          </div>
          <div class="g-thumbs" id="gThumbs"></div>
        </div>
      </div>
      <div class="col-lg-6">
        <div class="d-info">
          <div class="p-sub">${esc(CATEGORY_LABELS[p.cat])} · ${esc(p.sub)}</div>
          <h1 class="d-title">${esc(p.name)}</h1>
          <div class="d-price"><span class="now">${fmt(p.price)}</span>${p.oldPrice ? `<del>${fmt(p.oldPrice)}</del><span class="badge-sale">وفّري ${fmt(p.oldPrice - p.price)}</span>` : ''}</div>
          <p class="d-desc">${esc(p.description)}</p>
          <ul class="d-features">${p.features.map(f => `<li><i class="bi bi-check2-circle"></i>${esc(f)}</li>`).join('')}</ul>

          <div class="opt-block"><div class="opt-title">اللون: <b id="colorName"></b></div><div class="d-colors" id="dColors"></div></div>
          <div class="opt-block"><div class="opt-title">المقاس: <b id="sizeName">اختاري المقاس</b></div><div class="d-sizes" id="dSizes"></div></div>
          <div class="opt-block"><div class="opt-title">الكمية</div>
            <div class="qty" id="dQty"><button type="button" data-act="dec" aria-label="تقليل الكمية"><i class="bi bi-dash"></i></button><input id="qtyVal" value="1" readonly aria-label="الكمية"><button type="button" data-act="inc" aria-label="زيادة الكمية"><i class="bi bi-plus"></i></button></div>
          </div>

          <div class="d-total">الإجمالي: <b id="dTotal"></b></div>
          <div class="d-actions">
            <button class="btn btn-brand btn-lg" id="dAdd" type="button"><i class="bi bi-bag-plus"></i> أضف إلى السلة</button>
            <button class="btn btn-wa btn-lg" id="dWa" type="button"><i class="bi bi-whatsapp"></i> اطلب عبر واتساب</button>
            <button class="btn btn-soft btn-lg js-wish" data-id="${p.id}" type="button" aria-label="المفضلة"><i class="bi bi-heart"></i></button>
          </div>

          <div class="accordion d-accordion" id="dAcc">
            <div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#acc1">الشحن والتوصيل</button></h2>
              <div id="acc1" class="accordion-collapse collapse" data-bs-parent="#dAcc"><div class="accordion-body">نشحن لجميع محافظات مصر، والتوصيل خلال 2–5 أيام عمل بعد تأكيد الطلب. شحن مجاني للطلبات فوق ${SITE_CONFIG.shipping.freeFrom.toLocaleString('en-US')} ${SITE_CONFIG.currency}.</div></div></div>
            <div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#acc2">الاستبدال والاسترجاع</button></h2>
              <div id="acc2" class="accordion-collapse collapse" data-bs-parent="#dAcc"><div class="accordion-body">يمكنك استبدال المنتج أو استرجاعه وفق <a href="policies.html#exchange">سياسة الاستبدال والاسترجاع</a> بشرط أن يكون بحالته الأصلية.</div></div></div>
          </div>
        </div>
      </div>
    </div>`;

    const gImg = $('#gImg'), gMain = $('#gMain');
    const imgs = () => Catalog.images(p, st.color);
    function drawGallery() {
      const list = imgs();
      st.img = Math.min(st.img, list.length - 1);
      gImg.src = list[st.img]; gImg.alt = `${p.name} - ${COLORS[st.color].name} - صورة ${st.img + 1}`;
      $('#gThumbs').innerHTML = list.map((src, i) => `<button type="button" class="g-thumb ${i === st.img ? 'active' : ''}" data-i="${i}" aria-label="عرض الصورة ${i + 1}"><img src="${src}" alt="" loading="lazy" width="100" height="125"></button>`).join('');
    }
    function drawOptions() {
      $('#colorName').textContent = COLORS[st.color].name;
      $('#dColors').innerHTML = p.colors.map(c => `<button type="button" class="swatch lg ${c === st.color ? 'active' : ''}" data-color="${c}" style="--sw:${COLORS[c].hex}" title="${COLORS[c].name}" aria-label="${COLORS[c].name}"></button>`).join('');
      $('#dSizes').innerHTML = p.sizes.map(s => `<button type="button" class="chip lg ${s === st.size ? 'active' : ''}" data-size="${esc(s)}">${esc(s)}</button>`).join('');
      $('#sizeName').textContent = st.size || 'اختاري المقاس';
      $('#qtyVal').value = st.qty;
      $('#dTotal').textContent = fmt(p.price * st.qty);
    }
    drawGallery(); drawOptions();

    $('#gThumbs').addEventListener('click', e => { const b = e.target.closest('.g-thumb'); if (b) { st.img = +b.dataset.i; drawGallery(); } });
    $('#dColors').addEventListener('click', e => { const b = e.target.closest('.swatch'); if (b) { st.color = b.dataset.color; drawGallery(); drawOptions(); } });
    $('#dSizes').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { st.size = st.size === b.dataset.size ? null : b.dataset.size; drawOptions(); $('#dSizes').classList.remove('shake'); } });
    $('#dQty').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      st.qty = Math.max(1, Math.min(Store.MAX_QTY, st.qty + (b.dataset.act === 'inc' ? 1 : -1)));
      drawOptions();
    });

    // تكبير عند المرور بالماوس + نافذة تكبير
    gMain.addEventListener('mousemove', e => {
      if (!matchMedia('(hover:hover)').matches) return;
      const r = gMain.getBoundingClientRect();
      gImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      gMain.classList.add('zooming');
    });
    gMain.addEventListener('mouseleave', () => gMain.classList.remove('zooming'));
    const openLightbox = () => {
      $('#lightImg').src = imgs()[st.img]; $('#lightImg').alt = gImg.alt;
      bootstrap.Modal.getOrCreateInstance($('#imgModal')).show();
    };
    $('#gZoom').addEventListener('click', openLightbox);
    gImg.addEventListener('click', openLightbox);

    const needSize = () => {
      if (st.size) return false;
      const box = $('#dSizes'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      UI.toast('من فضلك اختاري المقاس أولًا', 'warn');
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return true;
    };
    $('#dAdd').addEventListener('click', () => {
      if (needSize()) return;
      Store.add(p.id, st.color, st.size, st.qty);
      UI.toast(`تمت إضافة «${p.name}» إلى السلة`, 'success', { href: 'cart.html', label: 'عرض السلة' });
    });
    $('#dWa').addEventListener('click', () => {
      if (needSize()) return;
      const msg = [
        'مرحبًا ليان ستور 👋', 'أود طلب المنتج التالي:', '',
        `🛍️ المنتج: ${p.name}`, `🎨 اللون: ${COLORS[st.color].name}`, `📏 المقاس: ${st.size}`, `🔢 الكمية: ${st.qty}`,
        `💰 السعر: ${fmt(p.price)} للقطعة (الإجمالي: ${fmt(p.price * st.qty)})`, `🔗 الرابط: ${location.href}`
      ].join('\n');
      UI.openWA(msg);
    });

    // SEO
    const desc = `${p.name} من ليان ستور — ${p.description}`;
    UI.setMeta({ title: `${p.name} | ليان ستور`, description: desc, image: Catalog.images(p)[0] });
    $('#crumbCat').textContent = CATEGORY_LABELS[p.cat]; $('#crumbCat').href = `products.html?cat=${p.cat}`;
    $('#crumbCurrent').textContent = p.name;
    UI.jsonLd({
      '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, sku: p.id,
      image: p.colors.map(c => UI.abs(Catalog.images(p, c)[0])), category: `${CATEGORY_LABELS[p.cat]} > ${p.sub}`,
      color: p.colors.map(c => COLORS[c].name).join(', '), brand: { '@type': 'Brand', name: SITE_CONFIG.storeNameEn },
      offers: { '@type': 'Offer', priceCurrency: 'EGP', price: p.price, availability: 'https://schema.org/InStock', url: location.href, itemCondition: 'https://schema.org/NewCondition' }
    }, 'ld-product');

    UI.renderProducts('#similarGrid', Catalog.similar(p, 4));
  }

  /* =====================================================================
     السلة
     ===================================================================== */
  function cart() {
    const root = $('#cartRoot');
    function draw() {
      const lines = Store.lines();
      if (!lines.length) {
        root.innerHTML = emptyState('bi-bag-heart', 'سلة التسوق فارغة', 'ابدئي بإضافة منتجاتك المفضلة وستظهر هنا.', 'products.html', 'ابدئي التسوق');
        return;
      }
      const sub = Store.subtotal(), free = SITE_CONFIG.shipping.freeFrom;
      const left = Math.max(0, free - sub), pct = Math.min(100, Math.round(sub / free * 100));
      root.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="free-ship ${left ? '' : 'done'}">
            <div>${left ? `أضيفي منتجات بقيمة <b>${fmt(left)}</b> للحصول على <b>شحن مجاني</b> 🚚` : '🎉 مبروك! طلبك مؤهل <b>للشحن المجاني</b>'}</div>
            <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="width:${pct}%"></div></div>
          </div>
          <div class="cart-lines">${lines.map(l => `
            <article class="cart-line">
              <a class="cl-img" href="product-details.html?id=${l.id}"><img src="${Catalog.images(l.product, l.color)[0]}" alt="${esc(l.product.name)}" width="96" height="120" loading="lazy"></a>
              <div class="cl-info">
                <a class="cl-name" href="product-details.html?id=${l.id}">${esc(l.product.name)}</a>
                <div class="cl-meta"><span>${colorDot(l.color)} ${COLORS[l.color].name}</span><span>المقاس: ${esc(l.size)}</span></div>
                <div class="cl-unit">${fmt(l.unit)}</div>
              </div>
              <div class="qty" data-key="${esc(l.key)}">
                <button type="button" data-act="dec" aria-label="تقليل الكمية"><i class="bi bi-dash"></i></button>
                <input value="${l.qty}" readonly aria-label="الكمية">
                <button type="button" data-act="inc" aria-label="زيادة الكمية"><i class="bi bi-plus"></i></button>
              </div>
              <div class="cl-total">${fmt(l.total)}</div>
              <button type="button" class="cl-remove" data-act="remove" data-key="${esc(l.key)}" aria-label="حذف ${esc(l.product.name)} من السلة"><i class="bi bi-trash3"></i></button>
            </article>`).join('')}
          </div>
          <div class="d-flex flex-wrap gap-2 mt-3">
            <a class="btn btn-soft" href="products.html"><i class="bi bi-arrow-right"></i> متابعة التسوق</a>
            <button class="btn btn-link text-danger" type="button" id="clearCart"><i class="bi bi-trash3"></i> تفريغ السلة</button>
          </div>
        </div>
        <div class="col-lg-4">
          <aside class="summary-card">
            <h2>ملخص الطلب</h2>
            <div class="sum-row"><span>المجموع الفرعي (${Store.count()} قطعة)</span><b>${fmt(sub)}</b></div>
            <div class="sum-row"><span>الشحن</span><b>${sub >= free ? '<span class="text-success">مجاني</span>' : 'يُحسب حسب المحافظة'}</b></div>
            <div class="sum-row total"><span>الإجمالي المبدئي</span><b>${fmt(sub)}</b></div>
            <a class="btn btn-brand btn-lg w-100" href="checkout.html"><i class="bi bi-bag-check"></i> إتمام الطلب</a>
            <button class="btn btn-wa w-100 mt-2" type="button" id="cartWa"><i class="bi bi-whatsapp"></i> اطلبي مباشرة عبر واتساب</button>
            <p class="sum-note"><i class="bi bi-shield-check"></i> الدفع عند الاستلام · تأكيد الطلب عبر واتساب</p>
          </aside>
        </div>
      </div>`;
    }
    root.addEventListener('click', e => {
      const btn = e.target.closest('[data-act]');
      if (btn) {
        const holder = btn.closest('[data-key]'); const key = holder?.dataset.key;
        if (btn.dataset.act === 'remove') { Store.remove(key); UI.toast('تم حذف المنتج من السلة', 'info'); return; }
        const line = Store.lines().find(l => l.key === key);
        if (line) Store.setQty(key, line.qty + (btn.dataset.act === 'inc' ? 1 : -1));
        return;
      }
      if (e.target.closest('#clearCart')) { if (confirm('هل تريدين تفريغ السلة بالكامل؟')) Store.clear(); return; }
      if (e.target.closest('#cartWa')) UI.openWA(buildOrderMessage(null));
    });
    document.addEventListener('layan:update', ev => { if (ev.detail.type === 'cart') draw(); });
    draw();
  }

  /* رسالة الطلب (تستخدم في السلة والدفع) */
  function buildOrderMessage(customer, ref) {
    const lines = Store.lines();
    const sub = Store.subtotal();
    const ship = customer ? Catalog.shippingFor(customer.gov, sub) : null;
    const out = [];
    out.push(customer ? '🛍️ *طلب جديد — ليان ستور*' : 'مرحبًا ليان ستور 👋 أود طلب المنتجات التالية:');
    if (ref) out.push(`رقم الطلب المبدئي: ${ref}`);
    if (customer) {
      out.push('━━━━━━━━━━━━', '👤 *بيانات العميل*',
        `الاسم: ${customer.name}`, `الهاتف: ${customer.phone}`,
        `المحافظة: ${customer.gov} — المدينة: ${customer.city}`, `العنوان: ${customer.address}`);
      if (customer.notes) out.push(`ملاحظات: ${customer.notes}`);
    }
    out.push('━━━━━━━━━━━━', '🧾 *المنتجات*');
    lines.forEach((l, i) => {
      out.push(`${i + 1}) ${l.product.name}`, `   اللون: ${COLORS[l.color].name} | المقاس: ${l.size} | الكمية: ${l.qty}`,
        `   السعر: ${l.unit.toLocaleString('en-US')} × ${l.qty} = ${fmt(l.total)}`);
    });
    out.push('━━━━━━━━━━━━', `المجموع الفرعي: ${fmt(sub)}`);
    if (customer) out.push(`الشحن: ${ship === 0 ? 'مجاني' : fmt(ship)}`, `💰 *الإجمالي المطلوب: ${fmt(sub + ship)}*`, 'طريقة الدفع: عند الاستلام');
    else out.push('(الشحن يُحسب حسب المحافظة)');
    return out.join('\n');
  }

  /* =====================================================================
     إتمام الطلب
     ===================================================================== */
  function checkout() {
    const root = $('#checkoutRoot');
    const last = (() => { try { return JSON.parse(sessionStorage.getItem('layan_last_order') || 'null'); } catch (e) { return null; } })();

    function showSuccess(order) {
      root.innerHTML = `
      <div class="success-card">
        <div class="empty-icon ok"><i class="bi bi-check2-circle"></i></div>
        <h2>تم تجهيز طلبك بنجاح 🎉</h2>
        <p>تم فتح واتساب برسالة الطلب جاهزة — فقط اضغطي <b>إرسال</b> ليصلنا طلبك ونؤكده معكِ.</p>
        <div class="order-ref">رقم الطلب المبدئي: <b dir="ltr">${esc(order.ref)}</b></div>
        <div class="d-flex flex-wrap justify-content-center gap-2 mt-3">
          <button class="btn btn-wa btn-lg" type="button" id="reopenWa"><i class="bi bi-whatsapp"></i> لم يفتح واتساب؟ افتحيه مجددًا</button>
          <a class="btn btn-soft btn-lg" href="index.html">العودة للرئيسية</a>
        </div>
        <p class="small text-muted mt-3">ملاحظة: لا يُعتبر الطلب مستلمًا إلا بعد إرسال الرسالة من واتساب.</p>
      </div>`;
      $('#reopenWa').addEventListener('click', () => UI.openWA(order.msg));
    }

    function draw() {
      const lines = Store.lines();
      if (!lines.length) {
        if (last) { showSuccess(last); return; }
        root.innerHTML = emptyState('bi-bag', 'لا توجد منتجات في السلة', 'أضيفي منتجات أولًا لإتمام الطلب.', 'products.html', 'ابدئي التسوق');
        return;
      }
      root.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-7">
          <form id="orderForm" class="form-card needs-validation" novalidate>
            <h2>بيانات التوصيل</h2>
            <div class="row g-3">
              <div class="col-12"><label class="form-label" for="cName">الاسم بالكامل *</label>
                <input id="cName" class="form-control" required minlength="6" autocomplete="name" placeholder="الاسم الثلاثي">
                <div class="invalid-feedback">من فضلك اكتبي الاسم بالكامل (3 مقاطع على الأقل).</div></div>
              <div class="col-md-6"><label class="form-label" for="cPhone">رقم الهاتف *</label>
                <input id="cPhone" class="form-control" required type="tel" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX">
                <div class="invalid-feedback">اكتبي رقم موبايل مصري صحيح (مثال: 01012345678).</div></div>
              <div class="col-md-6"><label class="form-label" for="cGov">المحافظة *</label>
                <select id="cGov" class="form-select" required><option value="" selected disabled>اختاري المحافظة</option>${GOVERNORATES.map(g => `<option>${g}</option>`).join('')}</select>
                <div class="invalid-feedback">من فضلك اختاري المحافظة.</div></div>
              <div class="col-md-6"><label class="form-label" for="cCity">المدينة / المنطقة *</label>
                <input id="cCity" class="form-control" required autocomplete="address-level2" placeholder="مثال: مدينة نصر">
                <div class="invalid-feedback">من فضلك اكتبي المدينة أو المنطقة.</div></div>
              <div class="col-md-6"><label class="form-label" for="cPay">طريقة الدفع</label>
                <input id="cPay" class="form-control" value="الدفع عند الاستلام" readonly></div>
              <div class="col-12"><label class="form-label" for="cAddr">العنوان بالتفصيل *</label>
                <textarea id="cAddr" class="form-control" rows="2" required minlength="8" autocomplete="street-address" placeholder="الشارع، رقم العقار، الدور، علامة مميزة"></textarea>
                <div class="invalid-feedback">من فضلك اكتبي العنوان بالتفصيل.</div></div>
              <div class="col-12"><label class="form-label" for="cNotes">ملاحظات الطلب (اختياري)</label>
                <textarea id="cNotes" class="form-control" rows="2" placeholder="أي ملاحظات للتوصيل أو المنتج"></textarea></div>
            </div>
            <button class="btn btn-wa btn-lg w-100 mt-4" type="submit"><i class="bi bi-whatsapp"></i> تأكيد الطلب وإرساله عبر واتساب</button>
            <p class="sum-note mt-2"><i class="bi bi-lock"></i> بياناتك تُستخدم فقط لتجهيز رسالة الطلب ولا تُحفظ على أي خادم.</p>
          </form>
        </div>
        <div class="col-lg-5">
          <aside class="summary-card sticky">
            <h2>طلبك (${Store.count()} قطعة)</h2>
            <div class="mini-lines">${lines.map(l => `
              <div class="mini-line"><img src="${Catalog.images(l.product, l.color)[0]}" alt="" width="52" height="65" loading="lazy">
                <div><b>${esc(l.product.name)}</b><small>${COLORS[l.color].name} · ${esc(l.size)} · × ${l.qty}</small></div><span>${fmt(l.total)}</span></div>`).join('')}</div>
            <div class="sum-row"><span>المجموع الفرعي</span><b id="sSub">${fmt(Store.subtotal())}</b></div>
            <div class="sum-row"><span>الشحن</span><b id="sShip">اختاري المحافظة</b></div>
            <div class="sum-row total"><span>الإجمالي</span><b id="sTotal">${fmt(Store.subtotal())}</b></div>
            <a class="small" href="cart.html"><i class="bi bi-pencil"></i> تعديل السلة</a>
          </aside>
        </div>
      </div>`;

      const form = $('#orderForm'), gov = $('#cGov');
      gov.addEventListener('change', () => {
        const sub = Store.subtotal(), ship = Catalog.shippingFor(gov.value, sub);
        $('#sShip').innerHTML = ship === 0 ? '<span class="text-success">مجاني</span>' : fmt(ship);
        $('#sTotal').textContent = fmt(sub + ship);
      });
      form.addEventListener('submit', e => {
        e.preventDefault();
        const phoneOk = validPhone($('#cPhone').value);
        $('#cPhone').setCustomValidity(phoneOk ? '' : 'invalid');
        const nameOk = $('#cName').value.trim().split(/\s+/).length >= 3;
        $('#cName').setCustomValidity(nameOk ? '' : 'invalid');
        form.classList.add('was-validated');
        if (!form.checkValidity()) {
          form.querySelector(':invalid')?.focus();
          UI.toast('راجعي البيانات المطلوبة بالأحمر', 'warn');
          return;
        }
        const customer = {
          name: $('#cName').value.trim(), phone: normalizePhone($('#cPhone').value), gov: gov.value,
          city: $('#cCity').value.trim(), address: $('#cAddr').value.trim(), notes: $('#cNotes').value.trim()
        };
        const ref = orderRef();
        const msg = buildOrderMessage(customer, ref);
        const order = { ref, msg };
        try { sessionStorage.setItem('layan_last_order', JSON.stringify(order)); } catch (err) { /* ignore */ }
        UI.openWA(msg);
        Store.clear();                       // يفرّغ السلة → يعيد رسم الصفحة بشاشة النجاح
        showSuccess(order);
      });
    }
    document.addEventListener('layan:update', ev => { if (ev.detail.type === 'cart' && !$('#orderForm') && !$('.success-card')) draw(); });
    draw();
  }

  /* =====================================================================
     المفضلة
     ===================================================================== */
  function wishlist() {
    const root = $('#wishGrid');
    function draw() {
      const list = Store.wishIds().map(Catalog.get).filter(Boolean);
      $('#wishCount').textContent = list.length ? `${list.length} منتج` : '';
      if (!list.length) {
        root.className = '';
        root.innerHTML = emptyState('bi-heart', 'قائمة المفضلة فارغة', 'اضغطي على القلب في أي منتج لحفظه هنا والرجوع إليه لاحقًا.', 'products.html', 'استكشفي المنتجات');
        return;
      }
      root.className = 'product-grid';
      UI.renderProducts(root, list);
    }
    document.addEventListener('layan:update', ev => { if (ev.detail.type === 'wish') draw(); });
    draw();
  }

  /* =====================================================================
     تواصل معنا (يرسل عبر واتساب)
     ===================================================================== */
  function contact() {
    const form = $('#contactForm');
    $('#callCard').href = 'tel:+' + SITE_CONFIG.phoneNumber; $('#phoneText').textContent = SITE_CONFIG.phoneDisplay;
    $('#mailCard').href = 'mailto:' + SITE_CONFIG.email; $('#mailText').textContent = SITE_CONFIG.email;
    $('#hoursText').textContent = SITE_CONFIG.workingHours;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const phone = $('#ctPhone').value.trim();
      $('#ctPhone').setCustomValidity(!phone || validPhone(phone) ? '' : 'invalid');
      form.classList.add('was-validated');
      if (!form.checkValidity()) { UI.toast('راجعي الحقول المطلوبة', 'warn'); return; }
      const msg = ['مرحبًا ليان ستور 👋', `الاسم: ${$('#ctName').value.trim()}`, phone ? `الهاتف: ${normalizePhone(phone)}` : null,
        `الموضوع: ${$('#ctSubject').value}`, '', $('#ctMessage').value.trim()].filter(v => v !== null).join('\n');
      UI.openWA(msg);
      form.reset(); form.classList.remove('was-validated');
    });
  }

  /* =====================================================================
     تشغيل الصفحة
     ===================================================================== */
  const PAGES = { home, products, details, cart, checkout, wishlist, contact };
  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    let nav = document.body.dataset.nav || page;
    if (page === 'products') {
      const c = params.get('cat');
      nav = ['women', 'kids', 'new', 'offers'].includes(c) ? c : 'products';
    }
    UI.init(nav);
    if (PAGES[page]) PAGES[page]();
    // حركات الظهور تبدأ بعد انتهاء شاشة التحميل
    if (window.__layanReady) UI.startReveal();
    else document.addEventListener('layan:ready', () => { window.__layanReady = true; UI.startReveal(); }, { once: true });
  });
})();
