/* =====================================================================
   Layan Store | ليان ستور
   js/products.js  —  إعدادات الموقع + بيانات المنتجات (هذا هو الملف الذي تعدّل فيه)
   ---------------------------------------------------------------------
   1) غيّر رقم واتساب والهاتف في SITE_CONFIG (الصيغة الدولية بدون + أو أصفار، مثال: 201012345678)
   2) أضف/عدّل/احذف المنتجات من مصفوفة PRODUCTS
   3) صور المنتج:
        - الطريقة السريعة: ضع الصور في images/products/ بالاسم:
              {id}-{اللون}-1.jpg  ثم -2 ثم -3     (غيّر .svg إلى .jpg عبر الحقل imageExt)
        - أو حدّد الصور يدويًا لكل لون عبر الحقل images (انظر المثال في آخر الملف)
   ===================================================================== */

const SITE_CONFIG = {
  storeNameAr: 'ليان ستور',
  storeNameEn: 'Layan Store',
  tagline: 'أزياء حريمي وأطفال بلمسة ناعمة',

  // أرقام المتجر (صيغة دولية بدون + ؛ مصر = 20 ثم الرقم بدون الصفر الأول). phoneDisplay هو الشكل الذي يظهر للعميل
  whatsappNumber: '201118636056',
  phoneNumber: '201118636056',
  phoneDisplay: '01118636056',
  email: 'info@layanstore.com',
  newsletterEndpoint: '',     // (اختياري) رابط استقبال إيميلات النشرة مثل Formspree؛ لو تُرك فارغًا يُحفظ البريد على جهاز العميل فقط
  workingHours: 'يوميًا من 10 صباحًا حتى 10 مساءً',

  currency: 'ج.م',
  imageExt: 'svg',            // غيّرها إلى 'jpg' أو 'webp' عند استخدام صور حقيقية بنفس نظام التسمية

  shipping: {
    freeFrom: 1500,           // شحن مجاني للطلبات من هذا المبلغ فأكثر
    defaultFee: 70,           // سعر الشحن الافتراضي لباقي المحافظات
    byGovernorate: { 'القاهرة': 45, 'الجيزة': 45, 'القليوبية': 50, 'الإسكندرية': 55 }
  },

  social: {                   // ضع روابط صفحاتك الحقيقية هنا
    facebook: 'https://www.facebook.com/',
    instagram: 'https://www.instagram.com/',
    tiktok: 'https://www.tiktok.com/'
  }
};

const COLORS = {
  rose:    { name: 'وردي',    hex: '#D9A4A0' },
  beige:   { name: 'بيج',     hex: '#E3CDB8' },
  plum:    { name: 'عنابي',   hex: '#8B4057' },
  sage:    { name: 'أخضر هادئ', hex: '#A9C3A5' },
  sky:     { name: 'سماوي',   hex: '#A9CBE3' },
  mustard: { name: 'خردلي',   hex: '#E5B94E' },
  black:   { name: 'أسود',    hex: '#3A3338' },
  coral:   { name: 'مرجاني',  hex: '#EE8E7A' },
  navy:    { name: 'كحلي',    hex: '#34456B' }
};

const GOVERNORATES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'الغربية', 'المنوفية', 'البحيرة',
  'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا',
  'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء'];

const CATEGORY_LABELS = { women: 'ملابس حريمي', kids: 'ملابس أطفال' };

/* ---------------------------------------------------------------------
   المنتجات (بيانات تجريبية وأسعار تجريبية بالجنيه المصري — قابلة للتعديل)
   id: معرّف فريد بالإنجليزية بدون مسافات | cat: women أو kids | oldPrice: السعر قبل الخصم أو null
   colors: مفاتيح من COLORS | isNew / bestSeller: لعرض المنتج في "أحدث المنتجات" و"الأكثر مبيعًا"
   --------------------------------------------------------------------- */
const PRODUCTS = [
  {
    id: "w-midi-dress", name: "فستان ميدي كلاسيك", cat: "women", sub: "فساتين",
    price: 890, oldPrice: 1190,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["rose", "plum", "sage"],
    date: "2026-11-26", isNew: true, bestSeller: true,
    description: "فستان ميدي بقصة أنثوية رشيقة وخامة ناعمة تناسب الخروجات والمناسبات اليومية، مع حزام عند الخصر يبرز الأناقة.",
    features: ["خامة ناعمة ومريحة", "قصة ميدي مناسبة لجميع الأعمار", "مناسب للخروجات والمناسبات"]
  },
  {
    id: "w-polka-dress", name: "فستان منقّط أنيق", cat: "women", sub: "فساتين",
    price: 950, oldPrice: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["black", "sky", "coral"],
    date: "2026-11-24", isNew: true, bestSeller: false,
    description: "فستان بطبعة منقّطة كلاسيكية لا تخرج من الموضة، يمنحك إطلالة راقية بأقل مجهود.",
    features: ["طبعة نقاط عصرية", "قصة مريحة عند الحركة", "يسهل تنسيقه مع الإكسسوارات"]
  },
  {
    id: "w-floral-dress", name: "فستان مورّد بقصة واسعة", cat: "women", sub: "فساتين",
    price: 1050, oldPrice: 1350,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["rose", "sky", "mustard"],
    date: "2026-11-20", isNew: true, bestSeller: true,
    description: "فستان بطبعة ورود ناعمة وقصة واسعة تعطيكِ راحة مع إطلالة ربيعية مميزة.",
    features: ["طبعة ورود مميزة", "قصة واسعة ومريحة", "خامة خفيفة"]
  },
  {
    id: "w-cotton-blouse", name: "بلوزة قطن بأزرار", cat: "women", sub: "بلوزات",
    price: 420, oldPrice: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["beige", "sky", "sage"],
    date: "2026-11-22", isNew: true, bestSeller: false,
    description: "بلوزة قطنية بأزرار أمامية وياقة أنيقة، قطعة أساسية تناسب الدوام والخروجات.",
    features: ["قطن مريح", "ياقة وأزرار أمامية", "تناسب جميع المناسبات اليومية"]
  },
  {
    id: "w-chiffon-blouse", name: "بلوزة شيفون مورّدة", cat: "women", sub: "بلوزات",
    price: 480, oldPrice: 620,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["coral", "sage", "rose"],
    date: "2026-11-18", isNew: false, bestSeller: true,
    description: "بلوزة شيفون بطبعة ورود ناعمة، خفيفة الوزن وتمنحك مظهرًا أنثويًا ناعمًا.",
    features: ["شيفون خفيف", "طبعة ورود", "أكمام مريحة"]
  },
  {
    id: "w-stripe-blouse", name: "بلوزة مخططة كاجوال", cat: "women", sub: "بلوزات",
    price: 390, oldPrice: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["sky", "black", "rose"],
    date: "2026-11-10", isNew: false, bestSeller: false,
    description: "بلوزة مخططة بتصميم كاجوال بسيط، سهلة التنسيق مع الجينز والبناطيل القماش.",
    features: ["خطوط عصرية", "قصة كاجوال", "سهلة التنسيق"]
  },
  {
    id: "w-casual-abaya", name: "عباية كاجوال مفتوحة", cat: "women", sub: "عبايات",
    price: 1190, oldPrice: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["black", "plum", "beige"],
    date: "2026-11-25", isNew: true, bestSeller: true,
    description: "عباية مفتوحة بقصة عملية وخامة منسدلة، مناسبة للاستخدام اليومي وتعطيكِ أناقة محتشمة.",
    features: ["خامة منسدلة", "حزام عند الخصر", "أكمام بكبسون أنيق"]
  },
  {
    id: "w-embroidered-abaya", name: "عباية بتفاصيل أنيقة", cat: "women", sub: "عبايات",
    price: 1390, oldPrice: 1690,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["sage", "navy", "black"],
    date: "2026-11-12", isNew: false, bestSeller: false,
    description: "عباية بتفاصيل راقية على الأكمام وقصة مستقيمة تمنحك إطلالة فخمة للمناسبات.",
    features: ["تفاصيل راقية", "قصة مستقيمة", "مناسبة للمناسبات"]
  },
  {
    id: "w-spring-jacket", name: "جاكيت خفيف للمواسم", cat: "women", sub: "جاكيتات",
    price: 780, oldPrice: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["beige", "sage", "plum"],
    date: "2026-11-15", isNew: false, bestSeller: false,
    description: "جاكيت خفيف بياقة عريضة وجيوب أمامية، يكمل إطلالتك في الأجواء المعتدلة.",
    features: ["خامة خفيفة", "جيوب أمامية", "أزرار أنيقة"]
  },
  {
    id: "w-wide-pants", name: "بنطلون واسع مريح", cat: "women", sub: "بناطيل",
    price: 560, oldPrice: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["beige", "black", "navy"],
    date: "2026-11-08", isNew: false, bestSeller: true,
    description: "بنطلون واسع بخصر مريح وقصة منسدلة، مناسب للدوام والخروجات.",
    features: ["قصة واسعة", "خصر مريح", "خامة قماش ناعمة"]
  },
  {
    id: "w-silk-scarf", name: "إيشارب حرير مطبوع", cat: "women", sub: "إيشارب",
    price: 220, oldPrice: 290,
    sizes: ["فري سايز"],
    colors: ["rose", "sky", "mustard"],
    date: "2026-11-19", isNew: false, bestSeller: false,
    description: "إيشارب بملمس حريري وطبعة ورود، يضيف لمسة أنيقة لأي إطلالة.",
    features: ["ملمس حريري", "طبعة ورود", "مقاس واسع للتنسيق"]
  },
  {
    id: "w-check-jacket", name: "جاكيت كاروهات", cat: "women", sub: "جاكيتات",
    price: 850, oldPrice: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["plum", "beige", "navy"],
    date: "2026-11-05", isNew: false, bestSeller: false,
    description: "جاكيت كاروهات بقصة عملية ودافئة، يمنحك إطلالة عصرية وسهلة التنسيق.",
    features: ["نقشة كاروهات", "جيوب عملية", "قصة مريحة"]
  },
  {
    id: "k-cotton-onesie", name: "بدي قطن للمواليد", cat: "kids", sub: "مواليد",
    price: 210, oldPrice: null,
    sizes: ["0-3 شهور", "3-6 شهور", "6-12 شهر", "1-2 سنة"],
    colors: ["rose", "sky", "sage"],
    date: "2026-11-27", isNew: true, bestSeller: true,
    description: "بدي قطني ناعم على بشرة الصغار، بأزرار كبسون سهلة تسهّل تغيير الحفاض.",
    features: ["قطن ناعم", "كبسون سهل", "مناسب للمواليد"]
  },
  {
    id: "k-plain-onesie", name: "بدي أساسي ناعم", cat: "kids", sub: "مواليد",
    price: 180, oldPrice: null,
    sizes: ["0-3 شهور", "3-6 شهور", "6-12 شهر", "1-2 سنة"],
    colors: ["beige", "mustard", "sky"],
    date: "2026-11-21", isNew: true, bestSeller: false,
    description: "بدي أساسي بألوان هادئة، قطعة لا غنى عنها في دولاب كل مولود جديد.",
    features: ["ألوان هادئة", "خامة قطنية", "قصة مريحة"]
  },
  {
    id: "k-tutu-dress", name: "فستان بنات منفوش", cat: "kids", sub: "فساتين بناتي",
    price: 480, oldPrice: 620,
    sizes: ["2-3 سنوات", "4-5 سنوات", "6-7 سنوات", "8-9 سنوات"],
    colors: ["rose", "sky", "coral"],
    date: "2026-11-23", isNew: true, bestSeller: true,
    description: "فستان منفوش بفيونكة عند الخصر وطبعة نقاط ناعمة، يناسب الخروجات والمناسبات الصغيرة.",
    features: ["قصة منفوشة", "فيونكة أنيقة", "مريح للحركة واللعب"]
  },
  {
    id: "k-party-dress", name: "فستان بنات للمناسبات", cat: "kids", sub: "فساتين بناتي",
    price: 560, oldPrice: null,
    sizes: ["2-3 سنوات", "4-5 سنوات", "6-7 سنوات", "8-9 سنوات"],
    colors: ["plum", "mustard", "rose"],
    date: "2026-11-14", isNew: false, bestSeller: false,
    description: "فستان أنيق للمناسبات بتفاصيل ناعمة وقصة تناسب الصغيرات.",
    features: ["تصميم أنيق", "تفاصيل ناعمة", "خامة مريحة"]
  },
  {
    id: "k-stripe-dress", name: "فستان بناتي مخطط", cat: "kids", sub: "فساتين بناتي",
    price: 390, oldPrice: null,
    sizes: ["2-3 سنوات", "4-5 سنوات", "6-7 سنوات", "8-9 سنوات"],
    colors: ["coral", "sky", "sage"],
    date: "2026-11-06", isNew: false, bestSeller: false,
    description: "فستان مخطط بتصميم كاجوال مريح للاستخدام اليومي.",
    features: ["خطوط عصرية", "قصة كاجوال", "قطن مريح"]
  },
  {
    id: "k-boy-tee", name: "تيشيرت ولادي بطبعة نجمة", cat: "kids", sub: "تيشيرتات",
    price: 190, oldPrice: null,
    sizes: ["2-3 سنوات", "4-5 سنوات", "6-7 سنوات", "8-9 سنوات"],
    colors: ["sky", "mustard", "sage"],
    date: "2026-11-17", isNew: false, bestSeller: true,
    description: "تيشيرت قطني بطبعة نجوم مرحة، مناسب للعب والمدرسة.",
    features: ["قطن 100%", "طبعة نجوم", "رقبة مريحة"]
  },
  {
    id: "k-girl-tee", name: "تيشيرت بناتي بقلوب", cat: "kids", sub: "تيشيرتات",
    price: 190, oldPrice: null,
    sizes: ["2-3 سنوات", "4-5 سنوات", "6-7 سنوات", "8-9 سنوات"],
    colors: ["rose", "beige", "coral"],
    date: "2026-11-09", isNew: false, bestSeller: false,
    description: "تيشيرت بناتي بطبعة قلوب ناعمة، قطعة أساسية تنسّق مع الجينز والتنانير.",
    features: ["قطن ناعم", "طبعة قلوب", "قصة مريحة"]
  },
  {
    id: "k-track-set", name: "طقم رياضي للأطفال", cat: "kids", sub: "أطقم",
    price: 520, oldPrice: 680,
    sizes: ["2-3 سنوات", "4-5 سنوات", "6-7 سنوات", "8-9 سنوات"],
    colors: ["navy", "sage", "rose"],
    date: "2026-11-13", isNew: false, bestSeller: true,
    description: "طقم رياضي من هودي وبنطلون بخامة مريحة، يناسب الشتاء واللعب والمدرسة.",
    features: ["هودي بجيب أمامي", "بنطلون بخصر مطاطي", "خامة مريحة وعملية"]
  },
  {
    id: "k-star-pajama", name: "بيجامة نجوم قطن", cat: "kids", sub: "بيجامات",
    price: 340, oldPrice: null,
    sizes: ["2-3 سنوات", "4-5 سنوات", "6-7 سنوات", "8-9 سنوات"],
    colors: ["sky", "rose", "mustard"],
    date: "2026-11-16", isNew: false, bestSeller: false,
    description: "بيجامة قطنية بطبعة نجوم تمنح طفلك نومًا مريحًا ومظهرًا مرحًا.",
    features: ["قطن ناعم", "طبعة نجوم", "مريحة للنوم"]
  },
  {
    id: "k-hoodie-set", name: "طقم هودي دافئ", cat: "kids", sub: "أطقم",
    price: 590, oldPrice: null,
    sizes: ["2-3 سنوات", "4-5 سنوات", "6-7 سنوات", "8-9 سنوات"],
    colors: ["plum", "beige", "mustard"],
    date: "2026-11-11", isNew: false, bestSeller: false,
    description: "طقم هودي دافئ بتصميم عملي، يحمي طفلك من البرد ويمنحه راحة طوال اليوم.",
    features: ["خامة دافئة", "هودي بحبل", "مقاسات متعددة"]
  }
];

/* مثال على استخدام صور حقيقية لمنتج معيّن (أضف الحقل images داخل المنتج):
   images: {
     rose:  ['images/products/my-dress-1.jpg', 'images/products/my-dress-2.jpg'],
     black: ['images/products/my-dress-black-1.jpg']
   }
*/

/* ---------------------------------------------------------------------
   دوال مساعدة للكتالوج (لا تحتاج تعديلها)
   --------------------------------------------------------------------- */
const Catalog = {
  get(id) { return PRODUCTS.find(p => p.id === id) || null; },

  images(p, color) {
    const c = color && p.colors.includes(color) ? color : p.colors[0];
    if (p.images && p.images[c] && p.images[c].length) return p.images[c];
    if (p.images && p.images.all && p.images.all.length) return p.images.all;
    return [1, 2, 3].map(n => `images/products/${p.id}-${c}-${n}.${SITE_CONFIG.imageExt}`);
  },

  discount(p) {
    return p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  },

  shippingFor(governorate, subtotal) {
    const s = SITE_CONFIG.shipping;
    if (subtotal >= s.freeFrom) return 0;
    return (governorate && s.byGovernorate[governorate] !== undefined) ? s.byGovernorate[governorate] : s.defaultFee;
  },

  similar(p, n = 4) {
    const same = PRODUCTS.filter(x => x.id !== p.id && x.cat === p.cat);
    same.sort((a, b) => (b.sub === p.sub) - (a.sub === p.sub));
    return same.slice(0, n);
  }
};
