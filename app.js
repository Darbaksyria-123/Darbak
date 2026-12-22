(function () {
  /* ===== إعداد الخادم: بيتعدّل من ملف config.js. إذا فاضي، التطبيق بيشتغل بوضع تجريبي على الجهاز فقط ===== */
  var CFG = window.DARBAK_CONFIG || { url: '', key: '' };
  var remote = !!(CFG.url && CFG.key && /^https:\/\//.test(CFG.url));

  /* ===== اللغة: عربي (افتراضي) / English. الترجمة بتتطبّق على الشاشة تلقائياً من ملف lang-en.js ===== */
  var LANG = 'ar', DICT = window.DARBAK_EN || null;
  try { if (localStorage.getItem('darbak.lang') === 'en' && DICT) LANG = 'en'; } catch (e) {}
  var AR_RE = /[\u0600-\u06FF]/;
  var RXT = [
    [/^منذ (\d+) (?:دقايق|دقيقة)$/, '$1 min ago'], [/^منذ (\d+) (?:ساعات|ساعة)$/, '$1 h ago'], [/^منذ ساعة$/, '1 h ago'], [/^منذ ساعتين$/, '2 h ago'],
    [/^منذ يوم$/, '1 day ago'], [/^منذ يومين$/, '2 days ago'], [/^منذ (\d+) أيام$/, '$1 days ago'],
    [/^ينتهي بعد (\d+) دقيقة$/, 'Ends in $1 min'], [/^ينتهي بعد (\d+) ساعة$/, 'Ends in $1 h'], [/^ينتهي بعد (\d+) أيام$/, 'Ends in $1 days']
  ];
  var FRAGK = DICT ? Object.keys(DICT.frag).sort(function (a, b) { return b.length - a.length; }) : [];
  function trText(v) {
    if (LANG !== 'en' || !v || !AR_RE.test(v)) return v;
    var k = v.trim(); if (!k) return v;
    var e = DICT.exact[k]; if (e != null) return v.replace(k, e);
    for (var i = 0; i < RXT.length; i++) if (RXT[i][0].test(k)) return v.replace(k, k.replace(RXT[i][0], RXT[i][1]));
    var o = v.replace(/(\d) كم\/س/g, '$1 km/h').replace(/(\d) مم\)/g, '$1 mm)').replace(/(\d) م\)/g, '$1 m)').replace(/(\d) كم(?![\u0600-\u06FF])/g, '$1 km').replace(/(\d) متر(?![\u0600-\u06FF])/g, '$1 m').replace(/(\d) م(?![\u0600-\u06FF])/g, '$1 m').replace(/(\d) د(?![\u0600-\u06FF])/g, '$1 min');
    for (var j = 0; j < FRAGK.length; j++) { if (o.indexOf(FRAGK[j]) > -1) o = o.split(FRAGK[j]).join(DICT.frag[FRAGK[j]]); if (!AR_RE.test(o)) break; }
    return o;
  }
  var TR_ATTR = ['placeholder', 'aria-label', 'title', 'alt'];
  function trNode(n) {
    if (n.nodeType === 3) { if (n.parentNode && n.parentNode.closest && n.parentNode.closest('[data-nt]')) return; var v = n.nodeValue, t = trText(v); if (t !== v) n.nodeValue = t; }
    else if (n.nodeType === 1) { TR_ATTR.forEach(function (a) { var v = n.getAttribute && n.getAttribute(a); if (v && AR_RE.test(v)) { var t = trText(v); if (t !== v) n.setAttribute(a, t); } }); }
  }
  function trTree(root) {
    trNode(root);
    var w = document.createTreeWalker(root, 1 | 4, null), n;
    while ((n = w.nextNode())) trNode(n);
  }
  function setLang(l) { try { localStorage.setItem('darbak.lang', l); } catch (e) {} location.reload(); }
  var FLAG_SY = (function () {
    function star(cx, cy, r) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.4 : r; p.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2)); } return '<polygon points="' + p.join(' ') + '" fill="#ce1126"/>'; }
    return '<svg viewBox="0 0 30 20" width="30" height="20" aria-hidden="true"><rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#007a3d"/><rect y="13.33" width="30" height="6.67" fill="#000"/>' + star(8, 10, 2.4) + star(15, 10, 2.4) + star(22, 10, 2.4) + '<rect width="30" height="20" fill="none" stroke="rgba(0,0,0,.25)" stroke-width=".6"/></svg>';
  })();
  var FLAG_EN = '<svg viewBox="0 0 60 30" width="30" height="20" preserveAspectRatio="none" aria-hidden="true"><rect width="60" height="30" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#c8102e" stroke-width="2.5"/><path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10"/><path d="M30,0 V30 M0,15 H60" stroke="#c8102e" stroke-width="6"/></svg>';

  var $ = function (id) { return document.getElementById(id); };
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ===== التعريفات ===== */
  var IC = {
    accident: '<path d="M4 16l1.6-5.5A2 2 0 017.5 9h9a2 2 0 011.9 1.5L20 16v3h-2.5v-1.5h-11V19H4z"/><circle cx="8" cy="14.5" r="1" fill="currentColor"/><circle cx="16" cy="14.5" r="1" fill="currentColor"/>',
    blocked: '<path d="M3 7h18v5H3z"/><path d="M6 12v7M18 12v7M8 7l3 5M13 7l3 5"/>',
    danger: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.2v.1"/>',
    ice: '<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/>',
    rain: '<path d="M7 15a4 4 0 01.5-7.9A5 5 0 0117 9a3.2 3.2 0 01-.5 6z"/><path d="M9 18l-1 2M13 18l-1 2M17 18l-1 2"/>',
    fog: '<path d="M4 8h13M7 12h13M4 16h13M7 20h10"/>',
    checkpoint: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
    radar: '<path d="M4 17a8 8 0 0116 0"/><path d="M12 17l4-6"/>',
    pothole: '<path d="M3 14c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5z"/><path d="M8 14h8"/>',
    hospital: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
    clinic: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    fuel: '<path d="M6 20V6a1 1 0 011-1h7a1 1 0 011 1v14"/><path d="M5 20h11M6 11h9M15 9h2l2 2v6a1.5 1.5 0 01-3 0v-3h-1"/>',
    pharmacy: '<path d="M8 4h8l1 4H7z"/><path d="M7 8v11a1 1 0 001 1h8a1 1 0 001-1V8"/><path d="M12 11v5M9.5 13.5h5"/>',
    restaurant: '<path d="M7 3v8M4 3v5a3 3 0 006 0V3M7 11v10"/><path d="M17 21V3c-2.5 1.5-3.5 4-3.5 7 0 2 1 3 3.5 3"/>',
    market: '<path d="M3 4h2.5l2.2 10.5h9.6L19.5 8H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
    shop: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 005.3 0 2.7 2.7 0 005.4 0A2.7 2.7 0 0020 9"/><path d="M5.5 12v8h13v-8M10 20v-4h4v4"/>',
    bakery: '<path d="M4 10a4 4 0 014-4h8a4 4 0 014 4v1a2 2 0 01-2 2v5a1 1 0 01-1 1H7a1 1 0 01-1-1v-5a2 2 0 01-2-2z"/><path d="M9 10v2M12 10v2M15 10v2"/>',
    exchange: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    rest: '<path d="M4 10h13v5a4 4 0 01-4 4H8a4 4 0 01-4-4z"/><path d="M17 11h2a2 2 0 010 5h-2M8 3c0 2 1.5 2 1.5 4M12 3c0 2 1.5 2 1.5 4"/>',
    hotel: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
    municipality: '<path d="M3 20h18M5 20V10l7-5 7 5v10"/><path d="M9 20v-6h6v6"/>',
    registry: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    police: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M12 8.5l1.2 2.5 2.7.3-2 1.9.6 2.7L12 14.5l-2.5 1.4.6-2.7-2-1.9 2.7-.3z"/>',
    traffic: '<rect x="8" y="3" width="8" height="18" rx="3"/><circle cx="12" cy="8" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="16" r="1.3" fill="currentColor"/>',
    fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
    ambulance: '<rect x="3" y="8" width="13" height="9" rx="1"/><path d="M16 11h3l2 3v3h-5M9.5 10v5M7 12.5h5"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/>',
    airport: '<path d="M21 15l-8-3V6a1.5 1.5 0 00-3 0v6l-8 3v2l8-1.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-3.5l8 1.5z"/>',
    crossing: '<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>',
    home: '<path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1z"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    svc: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    more: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
    mine: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/>',
    bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
    wx: '<path d="M7 15a4 4 0 01.5-7.9A5 5 0 0117 9a3.2 3.2 0 01-.5 6z"/>',
    drive: '<path d="M12 3l7 17-7-4-7 4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>',
    share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
  };
  var R = {   /* بلاغات المستخدمين. alert=1 تدخل بنظام التنبيه الصوتي العام */
    accident:   { n: 'حادث سير',      say: 'حادث سير',      ttl: 180,   c: '#c62828', alert: 1 },
    blocked:    { n: 'إغلاق طريق',    say: 'طريق مقطوع',    ttl: 1440,  c: '#e65100', alert: 1 },
    danger:     { n: 'خطر على الطريق', say: 'خطر على الطريق', ttl: 720,   c: '#ad1457', alert: 1 },
    ice:        { n: 'تشكّل جليد',    say: 'تشكّل جليد',    ttl: 720,   c: '#0277bd', alert: 1 },
    rain:       { n: 'أمطار غزيرة',   say: 'أمطار غزيرة',   ttl: 360,   c: '#37474f', alert: 1 },
    fog:        { n: 'ضباب كثيف',     say: 'ضباب كثيف',     ttl: 360,   c: '#546e7a', alert: 1 },
    checkpoint: { n: 'حاجز / دورية رادار', say: 'حاجز',      ttl: 360,   c: '#2a62b0' },
    traffic:    { n: 'ازدحام',        say: 'ازدحام',        ttl: 120,   c: '#c2410c' },
    radar:      { n: 'حاجز / دورية رادار', say: 'دورية رادار', ttl: 120, c: '#6a32a8' },
    pothole:    { n: 'حفرة',          say: 'حفرة',          ttl: 10080, c: '#a8730f' }
  };
  var F = {   /* مرافق. add=1 يقدر المستخدم يضيفها. الباقي من OSM فقط. الألوان غامقة وواضحة */
    fuel:         { n: 'محروقات',           c: '#e4500a', add: 1 },
    hospital:     { n: 'مشفى / مركز طبي',  c: '#007f73', add: 1 },
    pharmacy:     { n: 'صيدلية',          c: '#1f5fe0', add: 1 },
    restaurant:   { n: 'مطعم / مقهى',      c: '#d62839', add: 1 },
    rest:         { n: 'استراحة طريق',     c: '#8a5a00', add: 1 },
    bakery:       { n: 'مخبز / فرن',       c: '#7c4a1e', add: 1 },
    market:       { n: 'ماركت / خضار وفواكه', c: '#e8590c', add: 1 },
    shop:         { n: 'محل آخر',          c: '#7e57c2', add: 1 },
    exchange:     { n: 'مكتب صرافة',      c: '#0e7490', add: 1 },
    hotel:        { n: 'فندق / مكان إقامة', c: '#6d28d9', add: 1 },
    police:       { n: 'مخفر شرطة / أمن طرق', c: '#1740b8', add: 1 },
    ambulance:    { n: 'إسعاف / إطفاء',   c: '#c2185b', add: 1 },
    fire:         { n: 'إطفاء',           c: '#c93c00' },
    municipality: { n: 'بلدية',           c: '#2f5d3a', add: 1 },
    registry:     { n: 'دائرة نفوس',      c: '#4a3ab8', add: 1 },
    airport:      { n: 'مطار',            c: '#0a58a8', add: 1 },
    crossing:     { n: 'معبر حدودي',      c: '#a31515', add: 1 }
  };
  var ROOT = document.documentElement.style;
  Object.keys(R).forEach(function (k) { ROOT.setProperty('--c-' + k, R[k].c); });
  Object.keys(F).forEach(function (k) { ROOT.setProperty('--c-' + k, F[k].c); });
  function svg(k, color, size) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }
  function tint(c) { return c; }
  function circ(k, c) { var d = h('span', 'ci'), i3 = window.ic3d && ic3d(k, 56); if (i3) { d.className = 'ci ci3'; d.innerHTML = i3; return d; } d.style.background = tint(c); d.innerHTML = svg(k, '#fff', 24); return d; }

  var GOV = [
    { n: 'دمشق', lat: 33.513, lon: 36.292 }, { n: 'ريف دمشق', lat: 33.60, lon: 36.55 }, { n: 'حلب', lat: 36.202, lon: 37.134 },
    { n: 'حمص', lat: 34.730, lon: 36.709 }, { n: 'حماة', lat: 35.132, lon: 36.757 }, { n: 'اللاذقية', lat: 35.519, lon: 35.790 },
    { n: 'طرطوس', lat: 34.889, lon: 35.887 }, { n: 'إدلب', lat: 35.930, lon: 36.633 }, { n: 'درعا', lat: 32.625, lon: 36.106 },
    { n: 'السويداء', lat: 32.709, lon: 36.567 }, { n: 'القنيطرة', lat: 33.126, lon: 35.824 }, { n: 'الرقة', lat: 35.953, lon: 39.007 },
    { n: 'دير الزور', lat: 35.336, lon: 40.141 }, { n: 'الحسكة', lat: 36.502, lon: 40.748 }
  ];
  function govBy(n) { for (var i = 0; i < GOV.length; i++) if (GOV[i].n === n) return GOV[i]; return GOV[0]; }
  function govOf(p) {
    if (dist(p, GOV[0]) < 10000) return GOV[0].n;
    var best = GOV[1], bd = Infinity;
    GOV.forEach(function (g) { var d = dist(p, g); if (d < bd) { bd = d; best = g; } });
    return best.n;
  }

  /* ===== أدوات ===== */
  function dist(a, b) {
    var r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 6371000 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  function bearing(a, b) {
    var r = Math.PI / 180, y = Math.sin((b.lon - a.lon) * r) * Math.cos(b.lat * r);
    var x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r);
    return (Math.atan2(y, x) / r + 360) % 360;
  }
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function uid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'i' + Date.now() + Math.random().toString(36).slice(2, 9); }
  function uuid() {   /* UUID صحيح دايماً (الخادم بيطلبه) */
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var x = [].map.call(b, function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
    return x.slice(0, 8) + '-' + x.slice(8, 12) + '-' + x.slice(12, 16) + '-' + x.slice(16, 20) + '-' + x.slice(20);
  }
  var PHOTO_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
  function safePhoto(p) { return typeof p === 'string' && p.length < 150000 && PHOTO_RE.test(p) ? p : null; }   /* ما منعرض إلا صور JPEG مولّدة من التطبيق، حتى لو الخادم رجّع شي تاني */
  function ago(t) {
    var m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (LANG === 'en') { if (m < 60) return m + ' min ago'; var hE = Math.round(m / 60); if (hE < 24) return hE + (hE === 1 ? ' hour ago' : ' hours ago'); var dE = Math.round(hE / 24); return dE + (dE === 1 ? ' day ago' : ' days ago'); }
    if (m < 60) return 'منذ ' + m + (m <= 10 ? ' دقايق' : ' دقيقة');
    var hr = Math.round(m / 60);
    if (hr < 24) return hr === 1 ? 'منذ ساعة' : hr === 2 ? 'منذ ساعتين' : 'منذ ' + hr + (hr <= 10 ? ' ساعات' : ' ساعة');
    var d = Math.round(hr / 24); return d === 1 ? 'منذ يوم' : d === 2 ? 'منذ يومين' : 'منذ ' + d + ' أيام';
  }
  function left(r) {
    var m = Math.round(R[r.type].ttl - (Date.now() - r.at) / 60000);
    if (m < 60) return 'ينتهي بعد ' + Math.max(m, 1) + ' دقيقة';
    var hr = Math.round(m / 60); return hr < 48 ? 'ينتهي بعد ' + hr + ' ساعة' : 'ينتهي بعد ' + Math.round(hr / 24) + ' أيام';
  }
  var tt;
  function toast(m, ms) { var t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, ms || 2800); }

  /* ===== الخادم (Supabase: REST + Auth) أو التخزين المحلي ===== */
  var RK = 'darbak.v3.reports', FK = 'darbak.v3.facs', VK = 'darbak.v2.votes', OK = 'darbak.v2.owner';
  var SK = 'darbak.session.v2', PK = 'darbak.profile.v1', STK = 'darbak.settings.v1', MK = 'darbak.mine.v1';
  var deviceOwner = load(OK, null); if (!deviceOwner) { deviceOwner = uid(); save(OK, deviceOwner); }
  var session = remote ? load(SK, null) : null;          /* {access, refresh, exp, uid, email, name} */
  var owner = session ? session.uid : deviceOwner;
  var mineIds = remote ? {} : load(MK, {});              /* بالخادم: بتنجلب من my_ids بعد الدخول */
  var profile = load(PK, null) || { name: '', since: Date.now() }; save(PK, profile);
  var settings = Object.assign({ voice: true, vib: true, old: false }, load(STK, {}));
  /* خدمات OSM اللي آخر تعديل عليها قبل 2024 بتنخفي افتراضياً (بتظهر من حسابي). المطارات والمعابر المؤكَّدة ما بتتأثر */
  var OLD_TS = Date.UTC(2024, 0, 1);
  function oldO(p) { return !settings.old && !p.cur && p.ts > 0 && p.ts < OLD_TS; }
  function oldCount() { var n = 0; Object.keys(osm).forEach(function (k) { if (oldO(osm[k])) n++; }); return n; }
  var votes = remote ? {} : load(VK, {});
  var reports = [], facs = [], photoCache = {};
  var online = navigator.onLine !== false;
  function isMine(it) { return remote ? !!mineIds[it.id] : (it.owner === owner || !!mineIds[it.id]); }
  function markMine(id) { mineIds[id] = 1; if (!remote) save(MK, mineIds); }
  var KM = { clinic: 'hospital', traffic: 'police' };      /* دمج الفئات القديمة */
  function normFacs() { facs.forEach(function (f) { if (KM[f.kind]) { f.sub = f.sub || (f.kind === 'clinic' ? 'مركز طبي / عيادة' : 'شرطة مرور / أمن طرق'); f.kind = KM[f.kind]; } }); }

  /* --- أخطاء الخادم بالعربي --- */
  function errMsg(e) {
    var m = String((e && (e.code || e.message)) || e || '');
    if (/login_required|jwt|not authenticated/i.test(m)) return 'سجّل دخولك أول';
    if (/confirm_email/.test(m)) return 'أكّد إيميلك أول (شيّك رسالة التأكيد بإيميلك)';
    if (/photo_too_big/.test(m)) return 'الصورة كبيرة، جرّب صورة أصغر';
    if (/rate_limit/.test(m)) return 'وصلت للحد المسموح حالياً، جرّب بعد شوي';
    if (/duplicate/.test(m)) return 'في إضافة مشابهة قريبة منك. أكّدها بدل ما تكرّرها';
    if (/own_item/.test(m)) return 'ما بتقدر تصوّت على إضافتك';
    if (/too_far/.test(m)) return 'لازم تكون قريب من المكان (أقل من 1.5 كم) لتحدّث حالته';
    if (/bad_hours/.test(m)) return 'صيغة أوقات الدوام غير صالحة';
    if (/outside_syria/.test(m)) return 'الموقع خارج سوريا';
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'ما في اتصال بالإنترنت';
    return 'ما نجحت العملية، جرّب مرة تانية';
  }

  /* --- جلسة الحساب --- */
  function clearSession() { session = null; owner = deviceOwner; mineIds = remote ? {} : load(MK, {}); votes = remote ? {} : load(VK, {}); try { localStorage.removeItem(SK); } catch (e) {} }
  function setTokens(j) {
    var u = j.user || session || {};
    session = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: (j.user ? j.user.id : session.uid), email: (j.user ? j.user.email : session.email), name: ((j.user && j.user.user_metadata) || {}).name || (session && session.name) || '' };
    if (!j.user && session) { /* تجديد توكن بدون كائن المستخدم */ }
    owner = session.uid; save(SK, session);
    if (session.name && !profile.name) { profile.name = session.name; save(PK, profile); }
  }
  function authReq(method, path, body, tok) {
    var hd = { apikey: CFG.key, 'Content-Type': 'application/json' };
    if (tok) hd.Authorization = 'Bearer ' + tok;
    return fetch(CFG.url + '/auth/v1/' + path, { method: method, headers: hd, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.text().then(function (t) { var j = {}; try { j = t ? JSON.parse(t) : {}; } catch (e) {} if (!r.ok) { var er = new Error(j.msg || j.error_description || j.message || j.error_code || 'error'); er.status = r.status; er.code = j.error_code || j.code || ''; throw er; } return j; }); });
  }
  var refreshP = null;
  function adoptStored(rt) {
    /* لو تبويب تاني (أو التطبيق المثبّت) جدّد التوكن قبلنا، منستعمل الجديد بدل ما نطلّع المستخدم */
    var st = load(SK, null);
    if (st && st.refresh && st.refresh !== rt && st.uid) { session = st; owner = st.uid; return true; }
    return false;
  }
  function refreshSession() {
    if (!session) return Promise.resolve();
    if (refreshP) return refreshP;
    if (adoptStored(session.refresh) && session.exp - Date.now() > 60000) return Promise.resolve();
    var rt = session.refresh;
    refreshP = authReq('POST', 'token?grant_type=refresh_token', { refresh_token: rt }).then(function (j) {
      setTokens({ access_token: j.access_token, refresh_token: j.refresh_token, expires_in: j.expires_in, user: j.user });
    }).catch(function (e) {
      /* بنطلّع المستخدم بس لما السيرفر يرفض التوكن نهائياً (400/401/403). الشبكة والضغط (429/5xx) ما بيطلّعوه */
      if (e && (e.status === 400 || e.status === 401 || e.status === 403)) {
        if (adoptStored(rt)) return;
        clearSession(); renderAll(); toast('انتهت جلستك، سجّل دخول مرة تانية'); e.handled = true;
      }
      throw e;
    }).then(function (r) { refreshP = null; return r; }, function (e) { refreshP = null; throw e; });
    return refreshP;
  }
  function tokenReady() { return (!session || session.exp - Date.now() > 60000) ? Promise.resolve() : refreshSession(); }

  /* fetch بمهلة: ما منخلّي طلب يعلّق للأبد */
  function ftimeout(url, opts, ms) {
    opts = opts || {}; var ctl = window.AbortController ? new AbortController() : null, to = ctl ? setTimeout(function () { ctl.abort(); }, ms || 15000) : 0;
    if (ctl) opts = Object.assign({}, opts, { signal: ctl.signal });
    return fetch(url, opts).then(function (r) { clearTimeout(to); return r; }, function (e) { clearTimeout(to); throw e; });
  }
  function sleep(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  /* القراءات (GET) بتعيد المحاولة مرتين بتأخير عشوائي لو الخادم مضغوط (429/5xx) أو النت متقطّع */
  function api(path, opts) {
    var n = 0, isGet = !(opts && opts.method && opts.method !== 'GET') || !!(opts && opts._r);
    function go() {
      return api1(path, opts).catch(function (e) {
        if (isGet && n < 2 && online && (!e.status || e.status === 429 || e.status >= 500)) { n++; return sleep(700 * n + Math.random() * 900).then(go); }
        throw e;
      });
    }
    return go();
  }
  function api1(path, opts) {
    opts = opts || {};
    return tokenReady().then(function () {
      var hd = { apikey: CFG.key, 'Content-Type': 'application/json' };
      var tok = session ? session.access : (/^eyJ/.test(CFG.key) ? CFG.key : null);   /* المفتاح الجديد (sb_publishable_…) مو JWT، فبيروح بـ apikey بس */
      if (tok) hd.Authorization = 'Bearer ' + tok;
      return ftimeout(CFG.url + '/rest/v1/' + path, Object.assign({}, opts, { headers: Object.assign(hd, opts.headers || {}) }), 20000);
    }).then(function (r) {
      if (r.status === 401 && session && !opts._retry) { return refreshSession().then(function () { return api(path, Object.assign({}, opts, { _retry: 1 })); }); }
      return r.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) { var er = new Error((j && (j.message || j.hint)) || ('http ' + r.status)); er.code = (j && j.message) || ''; er.status = r.status; throw er; }
        return j;
      });
    });
  }
  function rpc(name, body) { return api('rpc/' + name, { method: 'POST', body: JSON.stringify(body || {}) }); }

  /* --- شروط الكتابة: نت + حساب (بالوضع المربوط بالخادم) --- */
  var authTab = 'in';
  /* --- CAPTCHA (Cloudflare Turnstile) اختياري: بيشتغل إذا حطيت captcha بـ config.js --- */
  var capLoad = null;
  function capScript() {
    if (capLoad) return capLoad;
    capLoad = new Promise(function (ok, no) {
      var sc = document.createElement('script'); sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.async = true;
      sc.onload = function () { ok(window.turnstile); }; sc.onerror = function () { capLoad = null; no(new Error('captcha')); }; document.head.appendChild(sc);
    });
    return capLoad;
  }
  function capBox(form) {   /* بيرجّع {token(), reset()} وبيضيف الودجت للفورم */
    var st = { t: '', w: null };
    if (!CFG.captcha) return { token: function () { return ''; }, reset: function () {}, need: false };
    var d = h('div', 'cap'); form.appendChild(d);
    capScript().then(function (ts) { st.w = ts.render(d, { sitekey: CFG.captcha, language: 'ar', callback: function (t) { st.t = t; }, 'expired-callback': function () { st.t = ''; }, 'error-callback': function () { st.t = ''; } }); })
      .catch(function () { d.textContent = 'تعذّر تحميل التحقق. تأكد من الاتصال وحدّث الصفحة.'; });
    return { need: true, token: function () { return st.t; }, reset: function () { st.t = ''; try { if (st.w != null && window.turnstile) window.turnstile.reset(st.w); } catch (e) {} } };
  }
  function withCap(body, cap) { if (cap.need) body.gotrue_meta_security = { captcha_token: cap.token() }; return body; }
  function capOk(cap) { if (cap.need && !cap.token()) { toast('أكّد إنك مو روبوت أول'); return false; } return true; }
  function canWrite() {
    if (!online) { toast('ما في نت. دربك بيشتغل بالنت بس'); return false; }
    if (remote && !session) { authTab = 'in'; toast('سجّل دخولك أول عشان تضيف أو تأكّد'); go('acct'); return false; }
    return true;
  }

  function seedR() {
    var now = Date.now(), m = 60000;
    function s(i, type, g, dla, dlo, road, note, min, yes) { var c = govBy(g); return { id: 'sr' + i, seed: 1, type: type, lat: c.lat + dla, lon: c.lon + dlo, road: road, note: note, at: now - min * m, yes: yes, no: 0, owner: 'seed' }; }
    return [
      s(1, 'accident', 'دمشق', 0.020, -0.004, 'طريق المطار', 'تصادم بين سيارتين، المسار الأيمن مسدود', 15, 7),
      s(2, 'accident', 'دمشق', -0.025, 0.020, 'أوتوستراد المزة', 'حادث بسيط، السير بطيء', 45, 4),
      s(3, 'blocked', 'دمشق', -0.012, -0.014, 'جسر الرئيس', 'أعمال صيانة والطريق مقطوع', 30, 3),
      s(4, 'blocked', 'حماة', 0.010, 0.020, 'طريق السلمية', 'الطريق مقطوع، استخدموا الطريق البديل', 90, 3),
      s(5, 'traffic', 'دمشق', 0.012, 0.010, 'شارع الثورة', 'ازدحام كثيف عند الحاجز', 20, 6),
      s(6, 'traffic', 'دمشق', -0.020, 0.030, 'أوتوستراد المزة', 'ازدحام متوسط', 40, 2),
      s(7, 'fog', 'دمشق', 0.060, 0.050, 'طريق دمشق حمص', 'ضباب كثيف والرؤية أقل من 50 متر', 30, 5),
      s(8, 'rain', 'اللاذقية', 0.010, -0.010, 'الطريق الساحلي', 'أمطار غزيرة وتجمّع مياه', 45, 4),
      s(9, 'ice', 'السويداء', 0.020, 0.030, 'طريق السويداء درعا', 'جليد على المنعطفات', 120, 3),
      s(10, 'pothole', 'حمص', -0.010, 0.012, 'طريق حماة', 'حفرة عميقة بالمسار الأيمن', 60 * 30, 5)
    ];
  }
  function persist() { if (!remote) { save(RK, reports); save(FK, facs); } }
  function initLocal() { reports = load(RK, null) || seedR(); facs = load(FK, null) || []; normFacs(); persist(); }

  var noFeedRpc = false, lastAct = Date.now(), refreshing = false, FEEDK = 'darbak.feed.v1', lastFull = 0, lastInc = 0, lastRAt = 0, lastFAt = 0, failN = 0, nextOk = 0;
  function maxAt(a) { var m = 0; a.forEach(function (x) { if (x.at > m) m = x.at; }); return m; }
  function feedSave() { save(FEEDK, { t: lastFull, r: reports.slice(0, 500), f: facs.slice(0, 1000) }); }
  function feedCache() {   /* آخر نسخة محفوظة بالجهاز: بتظهر فوراً حتى لو الخادم مضغوط */
    var c = load(FEEDK, null);
    if (c && Array.isArray(c.r) && Array.isArray(c.f)) { reports = c.r; facs = c.f; normFacs(); lastFull = c.t || 0; lastRAt = maxAt(reports); lastFAt = maxAt(facs); return c.t || 0; }
    return 0;
  }
  function mergeRows(base, add) {
    if (!add.length) return base;
    var m = {}, have = {}; add.forEach(function (x) { m[x.id] = x; });
    var out = base.map(function (x) { have[x.id] = 1; return m[x.id] || x; });
    add.forEach(function (x) { if (!have[x.id]) out.unshift(x); });
    return out;
  }
  function refresh(force) {
    if (!remote) { renderAll(); return Promise.resolve(); }
    if (!online || refreshing) return Promise.resolve();
    var now = Date.now();
    if (!force && (now < nextOk || now - lastInc < 60000)) return Promise.resolve();
    var full = !!force || !lastFull || now - lastFull > 600000;   /* كل 10 دقايق نسخة كاملة (للأصوات والحذف)، وبين هيك بس الجديد */
    refreshing = true; lastInc = now;
    var since = now - 7 * 86400000, rq, fq, fq2, req;
    if (full) {
      rq = 'reports?select=id,type,lat,lon,road,note,has_photo,at,yes,no&at=gte.' + since + '&order=at.desc&limit=500';
      fq = 'facilities?select=id,kind,name,lat,lon,note,fuel,hours,at,yes,no&order=at.desc&limit=1000';
      fq2 = 'facilities?select=id,kind,name,lat,lon,note,fuel,at,yes,no&order=at.desc&limit=1000';
    } else {
      rq = 'reports?select=id,type,lat,lon,road,note,has_photo,at,yes,no&at=gt.' + lastRAt + '&order=at.desc&limit=200';
      fq = 'facilities?select=id,kind,name,lat,lon,note,fuel,hours,at,yes,no&at=gt.' + lastFAt + '&order=at.desc&limit=200';
      fq2 = 'facilities?select=id,kind,name,lat,lon,note,fuel,at,yes,no&at=gt.' + lastFAt + '&order=at.desc&limit=200';
    }
    /* طلب واحد (دالة feed) بدل طلبين؛ لو الدالة مو موجودة بالقاعدة بنرجع للطريقة القديمة تلقائياً */
    function twoCalls() { return Promise.all([api(rq), api(fq).catch(function (e) { if (e && e.status && e.status < 500 && e.status !== 429) return api(fq2); throw e; })]); }
    if (noFeedRpc) req = twoCalls();
    else req = api('rpc/feed', { method: 'POST', _r: 1, body: JSON.stringify({ p_rat: lastRAt, p_fat: lastFAt, p_full: full }) }).then(function (j) {
      if (!j || !Array.isArray(j.r) || !Array.isArray(j.f)) throw { status: 400 };
      return [j.r, j.f];
    }).catch(function (e) { if (e && e.status && e.status >= 400 && e.status < 500 && e.status !== 429) { noFeedRpc = true; return twoCalls(); } throw e; });
    return req.then(function (x) {
      var r = Array.isArray(x[0]) ? x[0] : [], f = Array.isArray(x[1]) ? x[1] : [];
      if (full) { reports = r; facs = f; lastFull = Date.now(); } else { reports = mergeRows(reports, r); facs = mergeRows(facs, f); }
      lastRAt = maxAt(reports); lastFAt = maxAt(facs); failN = 0; nextOk = 0; normFacs(); feedSave(); renderAll();
    }).catch(function (e) {
      failN++; nextOk = Date.now() + Math.min(300000, 15000 * Math.pow(2, failN));   /* تراجع تدريجي: ما منكبس على خادم تعبان */
      if (online && !(e && e.handled) && failN === 1 && !reports.length && !facs.length) toast('ما في اتصال بالخادم');
    }).then(function () { refreshing = false; });
  }
  function syncMine() {
    if (!remote || !session) return;
    rpc('my_ids').then(function (rows) { (rows || []).forEach(function (r) { mineIds[r.id] = 1; }); renderAll(); }).catch(function () {});
    rpc('my_votes').then(function (rows) { (rows || []).forEach(function (r) { votes[r.item] = r.yes ? 'y' : 'n'; }); renderAll(); }).catch(function () {});
  }
  /* مقارنة الأسماء لمنع التكرار (نفس منطق SQL: بدون تشكيل/همزات/ال/كلمات عامة) */
  var GEN = /^(صيدليه|مطعم|مخبز|فرن|كازيه|محطه|مقهي|كافيه|فندق|مشفي|مستشفي|مركز|مكتب|صرافه|شركه|نزل)$/;
  function nn(s) {
    return String(s || '').toLowerCase().replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[^a-z0-9\u0621-\u064A]+/g, ' ').split(' ').filter(Boolean).map(function (w) { return w.replace(/^ال/, ''); }).filter(function (w) { return w && !GEN.test(w); }).join('');
  }
  function simName(a, b) {
    var x = nn(a), y = nn(b); if (!x || !y) return false;
    return x === y || (x.length >= 3 && y.length >= 3 && (x.indexOf(y) > -1 || y.indexOf(x) > -1));
  }
  function nearSimilar(kind, name, lat, lon) {
    var best = null, X = nn(name);
    var pool = facs.concat(Object.keys(osm).map(function (k) { return osm[k]; }));
    pool.forEach(function (p) {
      if (p.kind !== kind || p.hidden || p.fallback) return;
      var d = dist(p, { lat: lat, lon: lon }); if (d >= 60) return;
      var same = X ? simName(name, p.name) : (!nn(p.name) && d < 15);
      if (same && (!best || d < best.d)) best = { p: p, d: d };
    });
    return best;
  }
  function addItem(table, obj) {
    var arr = table === 'reports' ? reports : facs;
    if (!remote) { markMine(obj.id); arr.push(obj); renderAll(); persist(); return Promise.resolve(); }
    var p = table === 'reports'
      ? rpc('add_report', { p_id: obj.id, p_type: obj.type, p_lat: obj.lat, p_lon: obj.lon, p_road: obj.road || '', p_note: obj.note || '', p_photo: obj.photo || null })
      : rpc('add_facility', Object.assign({ p_id: obj.id, p_kind: obj.kind, p_name: obj.name, p_lat: obj.lat, p_lon: obj.lon, p_note: obj.note || '', p_fuel: obj.fuel || '' }, obj.hours ? { p_hours: obj.hours } : {}, obj.force ? { p_force: true } : {}));
    return p.then(function () {
      if (obj.photo) { photoCache[obj.id] = obj.photo; obj.has_photo = true; delete obj.photo; }
      markMine(obj.id); arr.push(obj); renderAll();
    });
  }
  function voteItem(table, item, yes) {
    var prev = votes[item.id];
    if (yes) item.yes++; else item.no++; votes[item.id] = yes ? 'y' : 'n'; if (!remote) save(VK, votes); renderAll();
    if (!remote) return persist();
    rpc('vote_item', { p_table: table, p_id: item.id, p_yes: yes }).catch(function (e) {
      if (yes) item.yes--; else item.no--; if (prev) votes[item.id] = prev; else delete votes[item.id]; renderAll(); toast(errMsg(e));
    });
  }
  function flagItem(table, item) {
    if (!remote) { toast('الإبلاغ عن المحتوى بيشتغل بعد ربط الخادم'); return; }
    rpc('flag_item', { p_table: table, p_id: item.id }).then(function () {
      var arr = table === 'reports' ? reports : facs, i = arr.indexOf(item); if (i > -1) arr.splice(i, 1); selected = null; renderAll(); toast('شكراً، وصلنا إبلاغك وبنراجعه');
    }).catch(function (e) { toast(errMsg(e)); });
  }
  function deleteItem(table, item) {
    var arr = table === 'reports' ? reports : facs, i = arr.indexOf(item); if (i > -1) arr.splice(i, 1); selected = null; renderAll();
    if (!remote) return persist();
    rpc('delete_mine', { p_table: table, p_id: item.id }).catch(function () { toast('ما انحذف من الخادم'); refresh(true); });
  }
  function editNote(table, item, note) {
    item.note = note; renderAll();
    if (!remote) return persist();
    rpc('edit_mine', { p_table: table, p_id: item.id, p_note: note }).catch(function () { toast('ما انحفظ التعديل على الخادم'); refresh(true); });
  }
  function editName(item, name) {
    item.name = name; renderAll();
    if (!remote) return persist();
    rpc('edit_facility_name', { p_id: item.id, p_name: name }).catch(function () { toast('ما انحفظ تعديل الاسم على الخادم'); refresh(true); });
  }
  function getPhoto(it) { return safePhoto(it.photo || photoCache[it.id]); }
  function loadPhoto(it, then) {
    if (!remote || !it.has_photo || photoCache[it.id] || photoCache[it.id] === false) return;
    photoCache[it.id] = false;
    api('reports?select=photo&id=eq.' + encodeURIComponent(it.id)).then(function (x) { var p = x && x[0] && safePhoto(x[0].photo); if (p) { photoCache[it.id] = p; then(); } }).catch(function () { delete photoCache[it.id]; });
  }

  /* --- تسجيل الدخول والتسجيل والروابط الراجعة من الإيميل --- */
  function authErr(m, code) {
    m = String(m || '') + ' ' + String(code || '');
    if (/email_not_confirmed|not confirmed/i.test(m)) return 'أكّد إيميلك أول من الرسالة اللي وصلتك';
    if (/invalid login|invalid_credentials/i.test(m)) return 'الإيميل أو كلمة السر غلط';
    if (/already registered|already been registered|user_already_exists/i.test(m)) return 'هالإيميل مسجّل من قبل، سجّل دخول';
    if (/weak_password|password/i.test(m)) return 'كلمة السر ضعيفة: 8 أحرف على الأقل ويفضّل أرقام وحروف';
    if (/over_email_send_rate_limit|rate/i.test(m)) return 'محاولات كتيرة، استنى شوي وجرّب';
    if (/email/i.test(m)) return 'تأكد من الإيميل';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'ما في اتصال بالإنترنت';
    return 'ما نجحت العملية، جرّب مرة تانية';
  }
  function afterLogin() { syncMine(); refresh(true); renderAll(); loadRates(); }
  function signOut() {
    var t = session && session.access; if (t) authReq('POST', 'logout', null, t).catch(function () {});
    clearSession(); profile.name = ''; save(PK, profile); renderAll(); toast('سجّلت خروج');
  }
  function deleteAccount() {
    rpc('delete_my_account').then(function () { clearSession(); refresh(true); renderAll(); toast('انحذف حسابك مع كل إضافاتك'); }).catch(function (e) { toast(errMsg(e)); });
  }
  var recoveryTok = null;
  function handleAuthHash() {
    if (!remote || !location.hash || location.hash.length < 3) return;
    var p = new URLSearchParams(location.hash.slice(1));
    if (p.get('error')) { toast('الرابط غلط أو انتهت صلاحيته، اطلب رابط جديد'); try { history.replaceState(null, '', location.pathname); } catch (e) {} return; }
    var at = p.get('access_token'); if (!at) return;
    var type = p.get('type'), rt = p.get('refresh_token'), ex = parseInt(p.get('expires_in') || '3600', 10);
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    authReq('GET', 'user', null, at).then(function (u) {
      setTokens({ access_token: at, refresh_token: rt, expires_in: ex, user: u });
      if (type === 'recovery') { recoveryTok = at; authTab = 'new'; go('acct'); toast('اكتب كلمة سر جديدة'); }
      else { toast('تم تأكيد إيميلك، أهلاً فيك'); afterLogin(); go('acct'); }
    }).catch(function () { toast('الرابط انتهت صلاحيته، اطلب رابط جديد'); });
  }

  /* ===== الحالة ===== */
  var gov = 'دمشق';
  var scope = 'gov';   /* gov = محافظة | me = ضمن 15 كم من موقعي | all = كل سوريا */
  var SC_ME = '__me__', SC_ALL = '__all__', NEAR_M = 15000;
  var vis = {}; Object.keys(R).concat(Object.keys(F)).concat(['wx']).forEach(function (k) { vis[k] = true; });
  var mode = 'all';
  var selected = null;        // {t:'reports'|'facilities'|'osm', id}
  var osm = {};
  function live(r) { return R[r.type] && (Date.now() - r.at) / 60000 < R[r.type].ttl && (r.no - r.yes) < 3; }
  function facOk(f) { return F[f.kind] && (f.no - f.yes) < 3; }
  function findSel() {
    if (!selected) return null;
    if (selected.t === 'osm') return osm[selected.id] || null;
    var arr = selected.t === 'reports' ? reports : facs;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === selected.id) return arr[i];
    return null;
  }

  /* ===== التنقل بين الشاشات ===== */
  var TITLES = { map: 'الخريطة الحية', wx: 'الطقس', svc: 'الخدمات', more: 'المزيد', mine: 'بلاغاتي', acct: 'حسابي', em: 'طوارئ', rt: 'طريقي', city: 'مدينتي' };
  var SCRS = ['home', 'map', 'feed', 'wx', 'svc', 'more', 'mine', 'acct', 'em', 'rt', 'city'];
  var NAVOF = { home: 'home', feed: 'home', wx: 'home', map: 'map', svc: 'svc', more: 'more', mine: 'more', acct: 'more', em: 'home', rt: 'home', city: 'home' };
  var cur = 'home', stack = [];
  var feedType = null, feedTab = 'all', feedGov = '', feedNear = false;
  function feedTitle() { return feedType === 'accident' ? 'الحوادث' : feedType === 'blocked' ? 'إغلاقات الطرق' : feedType === 'traffic' ? 'الازدحام' : feedType === 'checkpoint' ? 'الحواجز والرادار' : 'التنبيهات'; }

  function go(s, opt) {
    opt = opt || {};
    if (opt.root) stack = s === 'home' ? [] : ['home']; else if (!opt.back && s !== cur) stack.push(cur);
    cur = s;
    SCRS.forEach(function (n) { $('s-' + n).hidden = n !== s; });
    $('barHome').hidden = s !== 'home'; $('barSub').hidden = s === 'home';
    $('barTitle').textContent = s === 'feed' ? feedTitle() : (TITLES[s] || '');
    $('barGov').hidden = s !== 'map';
    var nv = NAVOF[s];
    document.querySelectorAll('#nav .tab').forEach(function (b) { if (b.dataset.go === nv) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (s === 'map') { setTimeout(function () { map.invalidateSize(); renderDetail(); loadCells(); }, 0); }
    else { $('s-' + s).scrollTop = 0; $('detail').hidden = true; }
    renderScreen(s);
    renderInst(); dkSyncUp();
  }
  function back() { var p = stack.pop() || 'home'; go(p, { back: true }); }
  function renderScreen(s) {
    if (s === 'home') { renderHome(); renderRates(); renderAlerts(); renderPushAsk(); } else if (s === 'feed') renderFeed(); else if (s === 'wx') renderWxScreen();
    else if (s === 'svc') renderSvc(); else if (s === 'more') renderMore(); else if (s === 'mine') renderMine(); else if (s === 'acct') renderAcct(); else if (s === 'em') renderEm(); else if (s === 'rt') renderRt(); else if (s === 'city') renderCity();
  }
  function renderAll() {
    drawPins();
    var typing = cur === 'acct' && document.activeElement && document.activeElement.tagName === 'INPUT' && $('s-acct').contains(document.activeElement);
    if (!typing) renderScreen(cur);   /* ما نعيد رسم نموذج الدخول وانت عم تكتب */
    if (cur === 'map') renderDetail();
  }
  function scopeVal() { return scope === 'me' ? SC_ME : scope === 'all' ? SC_ALL : gov; }
  function syncScopeSel() {
    ['homeGov', 'svcGov'].forEach(function (id) { $(id).value = scopeVal(); });
    ['wxGov', 'barGov'].forEach(function (id) { $(id).value = gov; });
  }
  function setGov(g, sc) {
    gov = g; scope = sc || 'gov';
    syncScopeSel(); pushSyncMaybe();
    if (cur === 'map') { var o = govBy(g); map.flyTo([o.lat, o.lon], 12, { duration: .8 }); }
    renderScreen(cur);
  }
  function setScopeAll() { scope = 'all'; syncScopeSel(); renderScreen(cur); }
  function chooseMe() {
    if (me && geoState === 'ok') { setGov(govOf(me), 'me'); return; }
    toast('عم نحدد موقعك…'); askGeo(true, 'me');
  }
  function onScopeChange(v) { if (v === SC_ME) chooseMe(); else if (v === SC_ALL) setScopeAll(); else setGov(v); }
  function scopeName() { return scope === 'all' ? 'سوريا' : gov; }
  function scopeIn() { return scope === 'all' ? 'بسوريا' : scope === 'me' && me ? 'قريبة منك (ضمن 15 كم)' : 'بـ' + gov; }
  function feedScopeSet() { feedGov = (scope === 'gov' || (scope === 'me' && !me)) ? gov : ''; feedNear = scope === 'me' && !!me; }
  function openOnMap(lat, lon, t, id, zoom) { go('map'); map.setView([lat, lon], zoom || 15); selected = { t: t, id: id }; renderDetail(); }

  /* ===== الخريطة ===== */
  /* الخريطة محصورة بسوريا: ما بتقدر تسحبها لبرا الحدود ولا تبعّد أكتر من اللازم */
  var map = L.map('map', { zoomControl: false, preferCanvas: true, minZoom: 6, maxBounds: [[31.9, 35.3], [37.8, 42.9]], maxBoundsViscosity: 1.0 });
  map.fitBounds([[32.3, 35.7], [37.3, 42.4]]);

  var osmTiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' });
  var sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 17, attribution: 'Esri, Maxar, Earthstar Geographics' });
  var satLabels = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 17 });
  osmTiles.addTo(map);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  var layerR = L.layerGroup().addTo(map), layerF = L.layerGroup().addTo(map), layerW = L.layerGroup().addTo(map);
  var layerO = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 48, disableClusteringAtZoom: 16, chunkedLoading: true }).addTo(map);
  var routeLine = null, meMarker = null;

  $('bSat').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) { map.removeLayer(osmTiles); sat.addTo(map); satLabels.addTo(map); } else { map.removeLayer(sat); map.removeLayer(satLabels); osmTiles.addTo(map); }
  });

  /* دبابيس الخريطة: أيقونة واقعية صغيرة بدائرة بيضا وإطار بلون الفئة وذيل صغير. الذيل هو نقطة الموقع */
  function pin3(cls, sz, kind, ic) {
    var i3 = window.ic3d && ic3d(kind, ic);
    return L.divIcon({ className: '', iconSize: [sz, sz + 8], iconAnchor: [sz / 2, sz + 8], html: '<div class="' + cls + (i3 ? ' p3' : '') + '" style="--pc:var(--c-' + kind + ');' + (i3 ? 'width:' + sz + 'px;height:' + sz + 'px' : '') + '">' + (i3 || svg(kind, '#fff', 14)) + '</div>' });
  }
  function pinR(type) { return pin3('pin', 30, type, 22); }
  function pinF(kind) { return pin3('fpin', 26, kind, 19); }
  function pinO(kind) { return pin3('opin', 22, kind, 16); }

  function refreshO() {
    layerO.clearLayers(); var arr = [];
    Object.keys(osm).forEach(function (id) {
      var p = osm[id]; if (!vis[p.kind] || oldO(p)) return;
      if (!p.m) { p.m = L.marker([p.lat, p.lon], { icon: pinO(p.kind), title: p.name || F[p.kind].n }); p.m.on('click', function () { selected = { t: 'osm', id: id }; renderDetail(); }); }
      arr.push(p.m);
    });
    layerO.addLayers(arr);
  }
  function drawPins() {
    layerR.clearLayers(); layerF.clearLayers();
    reports.forEach(function (r) {
      if (!live(r) || !vis[r.type]) return;
      L.marker([r.lat, r.lon], { icon: pinR(r.type), title: R[r.type].n }).addTo(layerR).on('click', function () { selected = { t: 'reports', id: r.id }; renderDetail(); });
    });
    facs.forEach(function (f) {
      if (!facOk(f) || !vis[f.kind]) return;
      L.marker([f.lat, f.lon], { icon: pinF(f.kind), title: f.name }).addTo(layerF).on('click', function () { selected = { t: 'facilities', id: f.id }; renderDetail(); });
    });
    drawWx();
  }

  /* ===== بيانات OpenStreetMap الحيّة (Overpass) ===== */
  var OVP = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
  var osmBase = 0;
  function dkSyncUp() { var p = document.getElementById('dkSync'); if (!p) return; var show = /^(home|svc|feed|more)$/.test(cur); p.hidden = !show; if (!osmBase) return; var hrs = Math.max(0, Math.round((Date.now() - osmBase) / 36e5)), tx = hrs < 1 ? 'قبل أقل من ساعة' : hrs < 24 ? 'قبل ' + hrs + ' ساعة' : 'قبل ' + Math.round(hrs / 24) + ' يوم'; document.getElementById('dkSyncTx').textContent = 'آخر مزامنة للبيانات: ' + tx; }
  function stampOsm() { dkSyncUp(); var e = document.getElementById('osmStamp'); if (e && osmBase) e.textContent = 'بيانات OpenStreetMap محدّثة حتى: ' + fmtDate(osmBase) + '. ما نعدّل عليها، بنعرضها متل ما هي.'; }
  function ovp(q) {
    var i = 0;
    function next() {
      if (i >= OVP.length) return Promise.reject(new Error('overpass'));
      var u = OVP[i++], ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 50000);
      return fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl.signal })
        .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error('http'); return r.json(); })
        .then(function (j) { var tb = j && j.osm3s && Date.parse(j.osm3s.timestamp_osm_base); if (tb && tb > osmBase) { osmBase = tb; stampOsm(); } return j; })
        .catch(function () { clearTimeout(to); return next(); });
    }
    return next();
  }
  /* حدود سوريا التقريبية (خط,طول). تُستخدم كشبكة أمان: لإضافة المرافق، ولو استعلام حدود OSM ما اشتغل */
  var SYR_POLY = [[35.93,35.9],[35.96,36.06],[36.08,36.22],[36.22,36.52],[36.55,36.66],[36.64,36.98],[36.66,37.3],[36.76,37.6],[36.85,38.0],[36.95,38.3],[36.8,38.8],[36.72,39.25],[36.82,39.7],[36.86,40.1],[37.0,40.6],[37.063,41.1],[37.065,41.6],[37.25,42.0],[37.27,42.4],[36.82,42.18],[36.6,41.85],[36.33,41.35],[35.85,41.18],[35.3,41.0],[34.75,40.95],[34.4,41.0],[34.0,40.15],[33.7,39.5],[33.37,38.8],[32.32,37.2],[32.31,36.75],[32.4,36.4],[32.585,36.02],[32.65,35.85],[32.7,35.65],[32.75,35.72],[33.05,35.78],[33.25,35.8],[33.43,35.85],[33.65,35.95],[33.85,36.3],[34.0,36.45],[34.2,36.52],[34.35,36.55],[34.55,36.52],[34.62,36.3],[34.62,35.93],[34.9,35.82],[35.3,35.72],[35.62,35.74],[35.85,35.78]];
  /* الجولان المحتل (غرب خط وقف إطلاق النار) ما بنعرض فيه مواقع. القنيطرة وجبل الشيخ السوري بيضلوا */
  var GOLAN_EX = [[32.66, 35.55], [32.66, 35.79], [32.85, 35.80], [33.00, 35.80], [33.12, 35.805], [33.28, 35.82], [33.335, 35.84], [33.335, 35.55]];
  function inRing(lat, lon, P) {
    var ins = false;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      if (((P[i][1] > lon) !== (P[j][1] > lon)) && (lat < (P[j][0] - P[i][0]) * (lon - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) ins = !ins;
    }
    return ins;
  }
  function inPoly(lat, lon) { return inRing(lat, lon, SYR_POLY) && !inRing(lat, lon, GOLAN_EX); }
  /* فلتر الحدود: جوّا الحدود = مقبول. خارجها بأقل من 3 كم + اسم عربي = مقبول (الحدود مبسّطة وما بدنا نخسر خدمة سورية عالساحل أو الحدود) */
  function edgeKm(la, lo) {
    var m = 1e9, kx = 111.32 * Math.cos(la * Math.PI / 180), ky = 110.57;
    [SYR_POLY, GOLAN_EX].forEach(function (P) {
      for (var i = 0; i < P.length; i++) {
        var a = P[i], b = P[(i + 1) % P.length], px = (lo - a[1]) * kx, py = (la - a[0]) * ky, bx = (b[1] - a[1]) * kx, by = (b[0] - a[0]) * ky, L = bx * bx + by * by;
        var t = L ? Math.max(0, Math.min(1, (px * bx + py * by) / L)) : 0, d = Math.sqrt(Math.pow(px - t * bx, 2) + Math.pow(py - t * by, 2)); if (d < m) m = d;
      }
    });
    return m;
  }
  /* مناطق تركية جوّا حدود مبسّطة (ريحانلي): حدود دقيقة عندنا ما في، فمنستثنيها بمربّع ضيّق + مؤشرات تركية بالوسوم (عنوان تركي بالوسوم؛ رقم +90 ما منعتمده لأنو سوريين كتار عندهم خطوط تركية) */
  var TR_BOX = [[36.23, 36.52, 36.32, 36.62]], TR_ADDR = /(^|[^a-z])(turkey|t[uü]rkiye|hatay|kilis|gaziantep|antakya|reyhanl[ıi]|yayladağı|yayladagi|nusaybin|ak[cç]akale|ceylanp[ıi]nar|karkam[ıi]ş|karkamis|[sş]anl[ıi]urfa|mardin)([^a-z]|$)/i;
  function trTags(t) {
    if (String(t['addr:country'] || '').toUpperCase() === 'TR') return true;
    for (var k in t) if (k.indexOf('addr:') === 0 && k !== 'addr:street' && k !== 'addr:housenumber' && TR_ADDR.test(String(t[k]))) return true;
    return false;
  }
  function heTags(t) { var k = ['name', 'name:he', 'brand', 'operator', 'addr:street', 'addr:city'], i; for (i = 0; i < k.length; i++) if (t[k[i]] && /[\u0590-\u05FF]/.test(t[k[i]])) return true; return !!t['name:he'] && !t['name:ar']; }
  function okGeo(la, lo, t) {
    if (la == null || lo == null) return false;
    t = t || {};
    if (trTags(t)) return false;
    if (heTags(t)) return false;
    for (var i = 0; i < TR_BOX.length; i++) { var b = TR_BOX[i]; if (la >= b[0] && la <= b[2] && lo >= b[1] && lo <= b[3]) return false; }
    if (inPoly(la, lo)) return true;
    var nm = (t['name:ar'] || '') + (t.name || '');
    return /[\u0600-\u06FF]/.test(nm) && edgeKm(la, lo) <= 3;
  }
  function elPt(e) { return [e.lat != null ? e.lat : (e.center && e.center.lat), e.lon != null ? e.lon : (e.center && e.center.lon)]; }
  /* الاستعلام الأساسي بيستخدم حدود سوريا الرسمية من OSM. إذا رجع فاضي على مستوى البلد، بنرجع لمربع + فلتر الحدود */
  var useArea = true;
  function areaBody(bb, parts) { var b = '(' + bb.join(',') + ')'; return '[out:json][timeout:60];area["ISO3166-1"="SY"][admin_level=2]->.sy;(' + parts.map(function (p) { return 'nwr' + p + '(area.sy)' + b + ';'; }).join('') + ');out center tags meta;'; }
  function getPois(bb, parts) {
    function bboxMode() { return ovp(qBody(bb, parts)).then(function (j) { return { elements: (j.elements || []).filter(function (e) { var p = elPt(e); return p[0] != null && inPoly(p[0], p[1]); }) }; }); }
    if (!useArea) return bboxMode();
    return ovp(areaBody(bb, parts)).then(function (j) {
      if (j.elements && j.elements.length) return j;
      if (bb === SYR) { useArea = false; return bboxMode(); }
      return j;
    });
  }
  function qBody(bb, parts) { var b = '(' + bb.join(',') + ')'; return '[out:json][timeout:45];(' + parts.map(function (p) { return 'nwr' + p + b + ';'; }).join('') + ');out center tags meta;'; }
  var P_COUNTRY = ['["amenity"="hospital"]', '["amenity"="police"]', '["amenity"="fire_station"]', '["emergency"="ambulance_station"]', '["amenity"="townhall"]', '["aeroway"="aerodrome"]', '["barrier"="border_control"]'];
  var P_CELL = ['["amenity"="pharmacy"]', '["amenity"="fuel"]', '["amenity"="clinic"]', '["tourism"~"^(hotel|guest_house|hostel|motel|apartment)$"]', '["amenity"~"^(restaurant|cafe|fast_food)$"]', '["highway"~"^(rest_area|services)$"]', '["shop"="bakery"]', '["amenity"="bureau_de_change"]', '["amenity"="money_transfer"]', '["shop"="money_transfer"]', '["office"="government"]["name"~"نفوس"]'];
  var SYR = [32.2, 35.6, 37.4, 42.4];

  var STAY = { hotel: 'فندق', guest_house: 'بيت ضيافة', hostel: 'نزل', motel: 'موتيل', apartment: 'شقق مفروشة' };
  function classify(t) {   /* بيرجّع [الفئة، التسمية الفرعية] */
    if (t.aeroway === 'aerodrome') {   /* مطارات مدنية فقط: بدون عسكري ولا مهابط صغيرة بلا رمز */
      var an = (t.name || '') + ' ' + (t['name:ar'] || '') + ' ' + (t['name:en'] || '');
      if ((t.military && t.military !== 'no') || /عسكري|military|air ?base|قاعدة/i.test(an)) return null;
      if (!(t.iata || t.icao || /^(international|public|regional|civil)$/.test(t['aerodrome:type'] || t.aerodrome || ''))) return null;
      return ['airport', 'مطار'];
    }
    if (t.barrier === 'border_control') return ['crossing', 'معبر حدودي'];
    if (t.amenity === 'hospital') return ['hospital', 'مشفى'];
    if (t.amenity === 'clinic') return ['hospital', 'مركز طبي / عيادة'];
    if (t.amenity === 'pharmacy') return ['pharmacy', 'صيدلية'];
    if (t.amenity === 'fuel') return ['fuel', 'كازية'];
    if (t.amenity === 'fire_station') return ['fire', 'إطفاء'];
    if (t.emergency === 'ambulance_station') return ['ambulance', 'إسعاف'];
    if (t.amenity === 'townhall') return ['municipality', 'بلدية'];
    if (t.amenity === 'restaurant') return ['restaurant', 'مطعم'];
    if (t.amenity === 'cafe') return ['restaurant', 'مقهى'];
    if (t.amenity === 'fast_food') return ['restaurant', 'وجبات سريعة'];
    if (t.shop === 'bakery') return ['bakery', 'مخبز'];
    if (/^(supermarket|convenience|greengrocer|general|grocery|farm)$/.test(t.shop || '')) return ['market', t.shop === 'greengrocer' ? 'خضار وفواكه' : 'ماركت'];
    if (t.shop === 'butcher') return ['shop', 'ملحمة'];
    if (t.shop === 'confectionery') return ['shop', 'حلويات'];
    if (t.amenity === 'bureau_de_change') return ['exchange', 'مكتب صرافة'];
    if (t.amenity === 'money_transfer' || t.shop === 'money_transfer') return ['exchange', 'حوالات وصرافة'];
    if (t.highway === 'rest_area' || t.highway === 'services') return ['rest', 'استراحة طريق'];
    if (STAY[t.tourism]) return ['hotel', STAY[t.tourism]];
    if (t.amenity === 'police') return /مرور|أمن الطرق|شرطة الطرق|traffic|highway/i.test((t.name || '') + ' ' + (t['name:ar'] || '') + ' ' + (t['name:en'] || '')) ? ['police', 'شرطة مرور / أمن طرق'] : ['police', 'مخفر شرطة'];
    if (t.office === 'government' && /نفوس/.test((t.name || '') + (t['name:ar'] || ''))) return ['registry', 'دائرة نفوس'];
    return null;
  }
  function fuelOf(t) {
    var o = [];
    if (t['fuel:octane_95'] === 'yes') o.push('بنزين 95'); if (t['fuel:octane_91'] === 'yes') o.push('بنزين 91'); if (t['fuel:octane_92'] === 'yes') o.push('بنزين 92');
    if (t['fuel:diesel'] === 'yes') o.push('مازوت'); if (t['fuel:lpg'] === 'yes') o.push('غاز');
    return o.join('،');
  }
  function fmtDate(ts) { try { return new Date(ts).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ar', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return ''; } }
  function addrOf(t) { return t['addr:full'] || [t['addr:street'], t['addr:housenumber'], t['addr:suburb'] || t['addr:district'], t['addr:city']].filter(Boolean).join('، '); }
  function cleanPhone(p) { return String(p || '').split(/[;,]/)[0].replace(/[^\d+]/g, '').slice(0, 18); }
  function webOf(t) { var u = t.website || t['contact:website'] || ''; return /^https?:\/\/[^\s<>"']+$/i.test(u) ? u : ''; }
  var STALE_MS = 730 * 24 * 3600 * 1000;
  function toPoi(e) {
    var t = e.tags || {}, cl = classify(t); if (!cl) return null; var kind = cl[0];
    var lat = e.lat != null ? e.lat : (e.center && e.center.lat), lon = e.lon != null ? e.lon : (e.center && e.center.lon);
    if (lat == null || lon == null || !inPoly(lat, lon)) return null;
    var note = (t.iata || t.icao) ? ('رمز ' + (t.iata || t.icao)) : '';
    var em = t.emergency === 'yes' || t['healthcare:speciality'] === 'emergency' ? 1 : 0;
    var ts = e.timestamp ? Date.parse(e.timestamp) : 0;
    return { id: e.type[0] + e.id, kind: kind, sub: cl[1], lat: lat, lon: lon, name: (LANG === 'en' ? (t['name:en'] || t.name || t['name:ar']) : (t['name:ar'] || t.name || t['name:en'])) || '', note: note, fuel: kind === 'fuel' ? fuelOf(t) : '', ot: e.type, oid: e.id,
      addr: addrOf(t), ph: cleanPhone(t.phone || t['contact:phone'] || t['contact:mobile']), hrs: String(t.opening_hours || '').slice(0, 120), web: webOf(t), op: String(t.operator || '').slice(0, 80), em: em, ts: ts || 0 };
  }
  /* ===== مطارات ومعابر بحالة مؤكَّدة: بتحلّ مكان نسخ OSM القريبة منها =====
     الإحداثيات: ويكيبيديا. الحالة: المصدر والتاريخ مكتوبين على كل بند. عدّل الحالة هون بس تتغيّر. */
  var CST = { ok: ['يعمل', 'g'], part: ['يعمل جزئياً', 'y'], ped: ['مشاة فقط', 'y'], open: ['مفتوح', 'g'], closed: ['مغلق', 'r'] };
  var SRC_APP = 'إدارة دربك', SRC_LC = 'Logistics Cluster (تقرير معابر ومطارات سوريا)', SRC_SH = 'قائمة معابر سوريا (Syria is Home)';
  var CUR = [
    { id: 'cur-dam', kind: 'airport', ar: 'مطار دمشق الدولي', en: 'Damascus International Airport', code: 'DAM / OSDI', lat: 33.41056, lon: 36.51417, st: 'ok', d: '2026-11-05', src: SRC_APP, r: 6000 },
    { id: 'cur-alp', kind: 'airport', ar: 'مطار حلب الدولي', en: 'Aleppo International Airport', code: 'ALP / OSAP', lat: 36.18056, lon: 37.22417, st: 'ok', d: '2026-11-05', src: SRC_APP, r: 6000 },
    { id: 'cur-dez', kind: 'airport', ar: 'مطار دير الزور', en: 'Deir ez-Zor Airport', code: 'DEZ / OSDZ', lat: 35.28528, lon: 40.17583, st: 'part', d: '2026-11-05', src: SRC_APP, r: 6000 },
    { id: 'cur-kac', kind: 'airport', ar: 'مطار القامشلي الدولي', en: 'Qamishli International Airport', code: 'KAC / OSKL', lat: 37.02056, lon: 41.19139, st: 'closed', d: '2026-11-05', src: SRC_APP, r: 6000 },
    { id: 'cur-ltk', kind: 'airport', ar: 'مطار اللاذقية الدولي', en: 'Latakia International Airport', code: 'LTK / OSLK', lat: 35.40083, lon: 35.94861, st: 'closed', d: '2026-11-05', src: SRC_APP, r: 6000 },
    { id: 'cur-nas', kind: 'crossing', ar: 'معبر نصيب – جابر (الأردن)', en: 'Nasib – Jaber crossing (Jordan)', lat: 32.5286, lon: 36.2008, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, hrs: 'على مدار الساعة' },
    { id: 'cur-yab', kind: 'crossing', ar: 'معبر جديدة يابوس – المصنع (لبنان)', en: 'Jdeidet Yabous – Masnaa crossing (Lebanon)', lat: 33.65389, lon: 35.97167, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, ap: 1, hrs: 'على مدار الساعة' },
    { id: 'cur-jou', kind: 'crossing', ar: 'معبر جوسية – القاع (لبنان)', en: 'Jousieh – Qaa crossing (Lebanon)', lat: 34.42528, lon: 36.555, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, ap: 1, hrs: '6 ص – 12 منتصف الليل' },
    { id: 'cur-ari', kind: 'crossing', ar: 'معبر العريضة (لبنان)', en: 'Arida crossing (Lebanon)', lat: 34.63556, lon: 35.97611, st: 'closed', d: '2026-08-20', src: SRC_SH, r: 3000, hrs: 'مغلق مؤقتاً منذ 6 آب 2026 لأعمال الجسر' },
    { id: 'cur-jis', kind: 'crossing', ar: 'معبر جسر القمر – البقيعة (لبنان)', en: 'Jisr al-Qamar – Bqaiaa crossing (Lebanon)', lat: 34.63, lon: 36.4, st: 'ped', d: '2026-08-20', src: SRC_SH, r: 3000, ap: 1, hrs: 'مشاة فقط، 6 ص – 6 م' },
    { id: 'cur-qaa', kind: 'crossing', ar: 'معبر البوكمال – القائم (العراق)', en: 'Abu Kamal – Al-Qa\'im crossing (Iraq)', lat: 34.4, lon: 40.98, st: 'open', d: '2026-08-20', src: SRC_SH, r: 3000, ap: 1, hrs: '8 ص – 8 م' },
    { id: 'cur-yar', kind: 'crossing', ar: 'معبر اليعربية – ربيعة (العراق)', en: 'Al-Yarubiyah – Rabia crossing (Iraq)', lat: 36.81167, lon: 42.06639, st: 'open', d: '2026-08-20', src: SRC_SH, r: 3000, ap: 1, hrs: '8:30 ص – 8:30 م' },
    { id: 'cur-sem', kind: 'crossing', ar: 'معبر سيمالكا – فيشخابور (العراق)', en: 'Semalka – Faysh Khabur crossing (Iraq)', lat: 37.089323, lon: 42.34989, st: 'open', d: '2026-08-20', src: SRC_SH, r: 3000, hrs: '8:30 ص – 5 م' },
    { id: 'cur-bah', kind: 'crossing', ar: 'معبر باب الهوى – جيلفه غوزو (تركيا)', en: 'Bab al-Hawa – Cilvegözü crossing (Türkiye)', lat: 36.230639, lon: 36.692639, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, hrs: 'على مدار الساعة' },
    { id: 'cur-sal', kind: 'crossing', ar: 'معبر باب السلامة – أونجو بينار (تركيا)', en: 'Bab al-Salama – Öncüpınar crossing (Türkiye)', lat: 36.63439, lon: 37.08576, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, hrs: '9 ص – 5 م' },
    { id: 'cur-rai', kind: 'crossing', ar: 'معبر الراعي – تشوبان بي (تركيا)', en: 'Al-Rai – Çobanbey crossing (Türkiye)', lat: 36.63694, lon: 37.47556, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, hrs: '8 ص – 8 م' },
    { id: 'cur-jar', kind: 'crossing', ar: 'معبر جرابلس – قرقميش (تركيا)', en: 'Jarablus – Karkamış crossing (Türkiye)', lat: 36.8275, lon: 38.0, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, ap: 1, hrs: '8:30 ص – 8 م' },
    { id: 'cur-kas', kind: 'crossing', ar: 'معبر كسب (تركيا)', en: 'Kassab crossing (Türkiye)', lat: 35.93, lon: 35.997, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, ap: 1, hrs: '8 ص – 5 م' },
    { id: 'cur-tab', kind: 'crossing', ar: 'معبر تل أبيض – أقجه قلعة (تركيا)', en: 'Tell Abyad – Akçakale crossing (Türkiye)', lat: 36.703, lon: 38.951, st: 'ok', d: '2026-08-20', src: SRC_SH, r: 3000, ap: 1, hrs: '8:30 ص – 5 م' }
  ];
  function addCurated() {
    Object.keys(osm).forEach(function (k) { if (osm[k].fallback) delete osm[k]; });
    CUR.forEach(function (c) {
      Object.keys(osm).forEach(function (k) { var p = osm[k]; if (!p.cur && p.kind === c.kind && dist(p, c) < c.r) delete osm[k]; });
      osm[c.id] = { id: c.id, cur: 1, kind: c.kind, sub: c.kind === 'airport' ? 'مطار مدني' : 'معبر حدودي', lat: c.lat, lon: c.lon, name: LANG === 'en' ? c.en : c.ar, note: c.code ? 'رمز ' + c.code : (c.hrs ? 'الدوام: ' + c.hrs : ''), fuel: '', ot: 'node', oid: 0, st: c.st, sd: Date.parse(c.d), ssrc: c.src, ap: c.ap || 0, op: c.op || 0, ts: 0 };
    });
  }
  function curInfo(it) {
    var box = h('div', 'oinfo'), s = CST[it.st] || CST.open;
    var st = h('p', 'cst ' + s[1]); st.appendChild(document.createTextNode('الحالة: ' + s[0])); box.appendChild(st);
    var src = h('p', 'osmsrc'); src.appendChild(h('span', 'srcl', 'مصدر الحالة: ' + it.ssrc + ' · ' + fmtDate(it.sd)));
    src.appendChild(h('span', 'srcl', 'مصدر الموقع: ' + (it.op ? 'OpenStreetMap (موقع نقطة الحدود)' : 'مصادر مفتوحة (ويكيبيديا وغيرها)' + (it.ap ? ' · موقع تقريبي' : ''))));
    if (Date.now() - it.sd > 90 * 86400000) src.appendChild(h('span', 'stale', 'الحالة ممكن تكون تغيّرت من هداك التاريخ، تحقق قبل السفر'));
    box.appendChild(src); return box;
  }
  function addOsm(els) { var n = 0; els.forEach(function (e) { var pt = elPt(e); if (!okGeo(pt[0], pt[1], e.tags)) return; var p = toPoi(e); if (p && (!osm[p.id] || osm[p.id].base)) { osm[p.id] = p; n++; } }); if (n) addCurated(); return n; }

  var chain = Promise.resolve(), cellState = {}, osmErr = false, countryState = 'idle';
  function setOsmStat() {
    var n = Object.keys(osm).length, busy = countryState === 'loading' || Object.keys(cellState).some(function (k) { return cellState[k] === 'loading'; });
    var s = busy ? 'عم نحمّل بيانات OSM…' : (osmErr && !n ? 'تعذّر تحميل OSM، تأكد من النت وحرّك الخريطة' : 'مرافق OSM: ' + n);
    if (!busy && map.getZoom() < 10) s += ' · قرّب لتظهر الصيدليات والكازيات';
    $('mapStat').textContent = s;
  }
  /* ===== أسماء البلدات: أقرب مدينة/بلدة/قرية لأي نقطة (من OSM، مخزّنة على الجهاز) ===== */
  var PL = { grid: {}, n: 0 }, PLW = { c: 0.4, t: 0.6, v: 1, h: 1 };
  function plKey(la, lo) { return Math.floor(la * 10) + ',' + Math.floor(lo * 10); }
  function plAdd(a) { var k = plKey(a[0], a[1]); (PL.grid[k] = PL.grid[k] || []).push(a); PL.n++; }
  function plLoad() {
    var c = load('darbak.places.v1', null);
    if (c && c.items && Date.now() - c.ts < 30 * 86400000) { c.items.forEach(plAdd); return; }
    var PQ = '["place"~"^(city|town|village|hamlet)$"]["name"]';
    function take(j) {
      var items = [];
      (j.elements || []).forEach(function (e) {
        var t = e.tags || {}, nm = t['name:ar'] || t.name; if (e.lat == null || !nm || !inSyria({ lat: e.lat, lng: e.lon })) return;
        items.push([Math.round(e.lat * 1e4) / 1e4, Math.round(e.lon * 1e4) / 1e4, String(nm).slice(0, 40), (t.place || 'v')[0], String(t['name:en'] || '').slice(0, 40)]);
      });
      return items;
    }
    function viaOvp() {
    chain = chain.then(function () {
      return ovp('[out:json][timeout:90];area["ISO3166-1"="SY"][admin_level=2]->.a;node(area.a)' + PQ + ';out body;').then(function (j) {
        if (j.elements && j.elements.length) return j;
        return ovp('[out:json][timeout:90];node' + PQ + '(' + SYR.join(',') + ');out body;');
      }).then(function (j) {
        var items = take(j); if (!items.length) return;
        PL = { grid: {}, n: 0 }; items.forEach(plAdd); save('darbak.places.v1', { ts: Date.now(), items: items }); renderScreen(cur);
      }).catch(function () {});
    });
    }
    getStatic('places.json').then(function (j) {
      var items = j && j.items; if (!Array.isArray(items) || items.length < 100) throw new Error('places');
      PL = { grid: {}, n: 0 }; items.forEach(plAdd); save('darbak.places.v1', { ts: Date.now(), items: items }); renderScreen(cur);
    }).catch(viaOvp);
  }
  function plNear(p) {
    var ci = Math.floor(p.lat * 10), cj = Math.floor(p.lon * 10), best = null, bs = Infinity, bd = 0;
    for (var r = 1; r <= 3 && !best; r++) for (var di = -r; di <= r; di++) for (var dj = -r; dj <= r; dj++) {
      var arr = PL.grid[(ci + di) + ',' + (cj + dj)]; if (!arr) continue;
      for (var i = 0; i < arr.length; i++) { var a = arr[i], d = dist(p, { lat: a[0], lon: a[1] }), sc = d * (PLW[a[3]] || 1); if (sc < bs) { bs = sc; best = a; bd = d; } }
    }
    return best ? { a: best, d: bd } : null;
  }
  function placeLabel(p) {
    if (!PL.n) return govOf(p);
    var r = plNear(p); if (!r) return govOf(p);
    var nm = (LANG === 'en' && r.a[4]) ? r.a[4] : r.a[2], ty = { c: 'مدينة', t: 'بلدة', v: 'قرية', h: 'قرية' }[r.a[3]] || 'قرية';
    return (r.d <= 2500 ? ty + ' ' + nm : 'بالقرب من ' + nm) + ' · ' + govOf(p);
  }
  /* لقطة أساسية جاهزة (base.json): بتتحدّث لحالها كل يوم عبر GitHub Actions. بتظهر فوراً، وأي نسخة أحدث من Overpass بتحل مكانها */
  /* مواقع المعابر الدقيقة: الأكشن بيسحب نقاط barrier=border_control من OSM بملف crossings.json، والتطبيق بيلصق كل معبر على أقرب نقطة (أقل من 8 كم) */
  function loadCx() {
    fetch('crossings.json?v=' + Math.floor(Date.now() / 3600000), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.items || !j.items.length) return;
      var ch = 0;
      CUR.forEach(function (c) {
        if (c.kind !== 'crossing') return;
        var best = null, bd = 8;
        j.items.forEach(function (x) { if (!okGeo(x.la, x.lo, { name: x.n || 'ع' })) return; var d = dist({ lat: x.la, lon: x.lo }, c) / 1000; if (d < bd) { bd = d; best = x; } });
        if (best && (c.lat !== best.la || c.lon !== best.lo)) { c.lat = best.la; c.lon = best.lo; c.op = 1; c.ap = 0; ch++; }
      });
      if (ch) { addCurated(); refreshO(); }
    }).catch(function () {});
  }
  /* ملفات ثابتة على GitHub Pages (CDN): بدل ما كل مستخدم يسأل Overpass. المفتاح بيتغيّر كل 3 ساعات */
  function k3() { return Math.floor(Date.now() / 10800000); }
  var staticOk = false;
  function getStatic(path) { return ftimeout(path + '?d=' + k3(), null, 20000).then(function (r) { if (!r.ok) throw new Error('static'); return r.json(); }); }
  function loadBase() {
    return getStatic('base.json').then(function (b) {
      if (!b || !Array.isArray(b.elements)) return;
      b.elements.forEach(function (e) { var pt = elPt(e); if (!okGeo(pt[0], pt[1], e.tags)) return; var p = toPoi(e); if (p && !osm[p.id]) { p.base = 1; osm[p.id] = p; } });
      var tb = b.osm_base && Date.parse(b.osm_base); if (tb && tb > osmBase) { osmBase = tb; stampOsm(); }
      addCurated(); refreshO(); setOsmStat(); renderScreen(cur);
    }).catch(function () {});
  }
  function loadCountry() {
    var c = load('darbak.osm.country.v5', null);
    if (c && c.items && Date.now() - c.ts < 12 * 3600 * 1000) { c.items.forEach(function (p) { if (!p.cur && inPoly(p.lat, p.lon)) osm[p.id] = p; }); addCurated(); countryState = 'done'; refreshO(); setOsmStat(); return; }
    countryState = 'loading'; setOsmStat();
    getStatic('core.json').then(function (j) {
      if (!j || !Array.isArray(j.elements) || j.elements.length < 20) throw new Error('core');
      staticOk = true; addOsm(j.elements); countryState = 'done'; osmErr = false;
      save('darbak.osm.country.v5', { ts: Date.now(), items: Object.keys(osm).map(function (k) { return osm[k]; }).filter(function (p) { return !p.cur && !p.base; }) });
      refreshO(); setOsmStat(); renderScreen(cur);
    }).catch(viaOvp);
    function viaOvp() {
    chain = chain.then(function () {
      return getPois(SYR, P_COUNTRY).then(function (j) {
        addOsm(j.elements || []); countryState = 'done'; osmErr = false;
        save('darbak.osm.country.v5', { ts: Date.now(), items: Object.keys(osm).map(function (k) { return osm[k]; }).filter(function (p) { return !p.cur && !p.base; }) });
        refreshO(); setOsmStat(); renderScreen(cur);
      }).catch(function () {
        countryState = 'idle'; osmErr = true;
        if (!Object.keys(osm).length) {   /* احتياطي: مطارات رئيسية بمواقع تقريبية لما OSM ما يوصل */
          [['مطار دمشق الدولي', 33.4114, 36.5156], ['مطار حلب الدولي', 36.1807, 37.2244], ['مطار اللاذقية (باسل الأسد)', 35.4009, 35.9487], ['مطار القامشلي', 37.0206, 41.1914], ['مطار دير الزور', 35.2854, 40.1759]].forEach(function (a, i) {
            osm['fb' + i] = { id: 'fb' + i, kind: 'airport', lat: a[1], lon: a[2], name: a[0], note: 'موقع تقريبي (احتياطي). بيانات OSM ما انحمّلت.', fuel: '', ot: 'node', oid: 0, fallback: 1 };
          });
          addCurated(); refreshO(); renderScreen(cur);
        }
        setOsmStat();
      });
    });
    }
  }
  function cellsInView() {
    var b = map.getBounds(), la0 = Math.max(32.2, b.getSouth()), la1 = Math.min(37.4, b.getNorth()), lo0 = Math.max(35.6, b.getWest()), lo1 = Math.min(42.4, b.getEast());
    if (la0 >= la1 || lo0 >= lo1) return [];
    var out = []; for (var i = Math.floor(la0 / .5); i <= Math.floor(la1 / .5); i++) for (var j = Math.floor(lo0 / .5); j <= Math.floor(lo1 / .5); j++) out.push([i, j]);
    return out.slice(0, 9);
  }
  function loadCells() {
    if (cur !== 'map') return;
    if (map.getZoom() < 10) { setOsmStat(); return; }
    cellsInView().forEach(function (c) {
      var k = c[0] + ',' + c[1]; if (cellState[k]) return; cellState[k] = 'loading';
      var bb = [c[0] * .5, c[1] * .5, c[0] * .5 + .5, c[1] * .5 + .5];
      getStatic('cells/' + c[0] + '_' + c[1] + '.json').then(function (j) {
        if (!j || !Array.isArray(j.elements)) throw new Error('cell');
        staticOk = true; addOsm(j.elements); cellState[k] = 'done'; osmErr = false; refreshO(); setOsmStat();
      }).catch(function () {   /* الملف الثابت مو موجود: احتياطي Overpass (لما يكون الملف الثابت شغّال ما منوصل لهون) */
        chain = chain.then(function () {
          return getPois(bb, P_CELL).then(function (j) { addOsm(j.elements || []); cellState[k] = 'done'; osmErr = false; refreshO(); setOsmStat(); })
            .catch(function () { delete cellState[k]; osmErr = true; setOsmStat(); });
        });
      });
    });
    setOsmStat();
  }
  map.on('moveend', loadCells);

  /* ===== الطقس (Open-Meteo) ===== */
  var wx = [];
  function wcode(c) {
    if (c === 0) return 'صافٍ'; if (c <= 3) return 'غائم جزئياً'; if (c === 45 || c === 48) return 'ضباب';
    if (c >= 51 && c <= 55) return 'رذاذ'; if (c === 56 || c === 57) return 'رذاذ متجمّد'; if (c >= 61 && c <= 65) return 'مطر';
    if (c === 66 || c === 67) return 'مطر متجمّد'; if (c >= 71 && c <= 77) return 'ثلج'; if (c >= 80 && c <= 82) return 'زخات مطر';
    if (c === 85 || c === 86) return 'زخات ثلج'; if (c >= 95) return 'عاصفة رعدية'; return '—';
  }
  function wicon(c, size, col, night) {
    var sun = '<circle cx="12" cy="12" r="4.5" fill="#ffb300" stroke="none"/><g stroke="#ffb300" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g>';
    var cloud = '<path d="M7 18a4 4 0 01.5-7.9A5 5 0 0117 12a3 3 0 01-.5 6z" fill="' + (col || '#cfd8dc') + '" stroke="none"/>';
    var inner;
    var moon = '<path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7z" fill="#f4f1dc" stroke="none"/><circle cx="18.5" cy="5" r=".9" fill="#fff" stroke="none"/><circle cx="21" cy="9" r=".6" fill="#fff" stroke="none"/>';
    if (c === 0) inner = night ? moon : sun;
    else if (c <= 3) inner = '<g transform="translate(-3,-3) scale(.7)">' + (night ? moon : sun) + '</g>' + '<g transform="translate(2,2)">' + cloud + '</g>';
    else if (c === 45 || c === 48) inner = '<g stroke="#90a4ae" stroke-width="2" stroke-linecap="round"><path d="M4 8h13M7 12h13M4 16h13M7 20h10"/></g>';
    else if (c >= 71 && c <= 77 || c === 85 || c === 86) inner = cloud + '<g stroke="#4fc3f7" stroke-width="2" stroke-linecap="round"><path d="M9 20v.1M13 21v.1M17 20v.1"/></g>';
    else if (c >= 95) inner = cloud + '<path d="M12 14l-2 4h3l-1 4" stroke="#ffb300" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    else inner = cloud + '<g stroke="#1e88e5" stroke-width="2" stroke-linecap="round"><path d="M9 19l-1 2.5M13 19l-1 2.5M17 19l-1 2.5"/></g>';
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true">' + inner + '</svg>';
  }
  function visTxt(v) { return v == null ? '' : v >= 5000 ? 'الرؤية جيدة' : v >= 1000 ? 'الرؤية متوسطة' : 'الرؤية ضعيفة'; }
  var wxP = null, wxMeP = null, wxMeKey = '';
  function loadWx() { if (wxP) return wxP; wxP = loadWx_(); var done = function () { wxP = null; }; wxP.then(done, done); return wxP; }
  function loadWx_() {
    var u = 'https://api.open-meteo.com/v1/forecast?latitude=' + GOV.map(function (g) { return g.lat; }).join(',') + '&longitude=' + GOV.map(function (g) { return g.lon; }).join(',') +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&hourly=visibility&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto';
    var WK = 'darbak.wx.v2', c = load(WK, null);
    function apply(j) {
      var arr = Array.isArray(j) ? j : [j];
      wx = arr.map(function (d, i) { return mkWx(d, GOV[i].n, GOV[i].lat, GOV[i].lon); });
      wxFail = false; drawWx(); renderScreen(cur); updateBell();
    }
    if (c && c.j && Date.now() - c.t < 1800000) { try { apply(c.j); return Promise.resolve(); } catch (e) {} }   /* كاش 30 دقيقة: ما منطلب الطقس كل مرة */
    return ftimeout(u, null, 15000).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { apply(j); save(WK, { t: Date.now(), j: j }); })
      .catch(function () { if (c && c.j) { try { apply(c.j); return; } catch (e) {} } wxFail = true; renderScreen(cur); });   /* لو فشل: بنعرض آخر طقس محفوظ */
  }
  var wxFail = false, wxMe = null, geoState = '';
  function mkWx(d, gname, glat, glon) {
        var c = d.current || {}, code = c.weather_code, temp = c.temperature_2m, pr = c.precipitation || 0, vv = null;
        if (d.hourly && d.hourly.time && c.time) { var px = c.time.slice(0, 13); for (var k = 0; k < d.hourly.time.length; k++) if (d.hourly.time[k].slice(0, 13) === px) { vv = d.hourly.visibility[k]; break; } }
        var al = [];
        if (code === 45 || code === 48 || (vv != null && vv < 1000)) al.push({ k: 'fog', t: 'ضباب كثيف' + (vv != null ? ' (رؤية حوالي ' + Math.round(vv / 10) * 10 + ' م)' : '') });
        if (pr >= 4 || [65, 67, 82, 95, 96, 99].indexOf(code) > -1) al.push({ k: 'rain', t: 'أمطار غزيرة' + (pr ? ' (' + pr + ' مم)' : '') });
        if ([56, 57, 66, 67, 71, 73, 75, 77, 85, 86].indexOf(code) > -1 || (temp != null && temp <= 1.5 && (pr > 0 || (code >= 51 && code <= 67)))) al.push({ k: 'ice', t: 'خطر جليد' + (temp != null ? ' (حرارة ' + temp + '°)' : '') });
        var days = [];
        if (d.daily && d.daily.time) d.daily.time.forEach(function (t, n) { days.push({ d: t, max: d.daily.temperature_2m_max[n], min: d.daily.temperature_2m_min[n], code: d.daily.weather_code[n] }); });
        return { gov: gname, lat: glat, lon: glon, temp: temp, feels: c.apparent_temperature, hum: c.relative_humidity_2m, code: code, wind: c.wind_speed_10m, vis: vv, al: al, days: days };
  }
  var WXQ = '&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&hourly=visibility&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto';
  function loadMyWx(ll) { var k = ll.lat.toFixed(2) + ',' + ll.lon.toFixed(2); if (wxMeP && wxMeKey === k) return wxMeP; wxMeKey = k; var p = wxMeP = loadMyWx_(ll); var done = function () { if (wxMeP === p) wxMeP = null; }; p.then(done, done); return p; }
  function loadMyWx_(ll) {
    var MK = 'darbak.wxme.v2', c = load(MK, null), key = ll.lat.toFixed(2) + ',' + ll.lon.toFixed(2);
    function apply(j) { wxMe = mkWx(Array.isArray(j) ? j[0] : j, govOf(ll), ll.lat, ll.lon); wxMe.me = true; renderScreen(cur); updateBell(); }
    if (c && c.k === key && c.j && Date.now() - c.t < 1800000) { try { apply(c.j); return Promise.resolve(); } catch (e) {} }
    return ftimeout('https://api.open-meteo.com/v1/forecast?latitude=' + ll.lat.toFixed(3) + '&longitude=' + ll.lon.toFixed(3) + WXQ, null, 15000).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      apply(j); save(MK, { t: Date.now(), k: key, j: j });
    }).catch(function () { if (c && c.k === key && c.j) { try { apply(c.j); } catch (e) {} } });
  }
  function myPlace() { if (!me) return ''; var r = PL.n ? plNear(me) : null; if (!r || r.d > 2500) return ''; return (LANG === 'en' && r.a[4]) ? r.a[4] : r.a[2]; }
  function wxOf(g) { if (wxMe && wxMe.gov === g) return wxMe; for (var i = 0; i < wx.length; i++) if (wx[i].gov === g) return wx[i]; return null; }
  function drawWx() {
    layerW.clearLayers(); if (!vis.wx) return;
    wx.forEach(function (w) {
      w.al.forEach(function (a, i) {
        var mk = L.marker([w.lat + i * 0.05, w.lon + 0.05], { icon: pinR(a.k), title: a.t });
        mk.on('click', function () { toast(w.gov + ': ' + a.t + ' (توقعات Open-Meteo)'); }); mk.addTo(layerW);
      });
    });
  }

  /* ===== الشاشة الرئيسية ===== */
  /* ===== مؤثرات الطقس المتحركة حسب الحالة ===== */
  function wxFx(g, night) {
    var d = h('div', 'fx'), o = '', i;
    function drops(n, sp) { for (i = 0; i < n; i++) o += '<i class="drop" style="left:' + (i * 97 % 100) + '%;animation-duration:' + ((0.7 + ((i * 37) % 50) / 100) / sp).toFixed(2) + 's;animation-delay:-' + ((i * 53 % 100) / 100).toFixed(2) + 's"></i>'; }
    function flakes(n) { for (i = 0; i < n; i++) o += '<i class="flake" style="left:' + (i * 89 % 100) + '%;animation-duration:' + (3 + ((i * 31) % 30) / 10).toFixed(1) + 's;animation-delay:-' + ((i * 47 % 100) / 20).toFixed(1) + 's;width:' + (4 + i % 3 * 2) + 'px;height:' + (4 + i % 3 * 2) + 'px"></i>'; }
    function stars(n) { for (i = 0; i < n; i++) o += '<i class="star" style="left:' + ((i * 71 % 92) + 3) + '%;top:' + ((i * 29 % 55) + 6) + '%;animation-delay:-' + ((i % 6) * 0.4).toFixed(1) + 's"></i>'; }
    var clouds = '<i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i>';
    if (g === 'storm') { drops(24, 1.4); o += '<svg class="bolt" viewBox="0 0 40 70"><path d="M24 2L6 38h11l-5 30 22-42H21z" fill="#fff3a0" stroke="#ffd23d" stroke-width="1.5" stroke-linejoin="round"/></svg><div class="glow"></div><div class="dk">' + clouds + '</div>'; }
    else if (g === 'rain') { drops(18, 1); o += '<div class="dk">' + clouds + '</div>'; }
    else if (g === 'snow') { flakes(22); o += clouds; }
    else if (g === 'fog') { o += '<i class="band" style="top:30%"></i><i class="band" style="top:52%;animation-delay:-3s;animation-duration:12s"></i><i class="band" style="top:74%;animation-delay:-6s"></i>'; }
    else if (g === 'clear') { if (night) { stars(14); o += '<i class="moon"></i>'; } else o += '<div class="rays"></div><i class="sun"></i><i class="cloud c1 thin"></i>'; }
    else { if (night) { stars(8); o += '<div class="dk">' + clouds + '</div>'; } else o += clouds; }
    d.innerHTML = o; return d;
  }
  function wgroup(w) {   /* مجموعة الطقس لتلوين البطاقة */
    if (!w) return 'cloud'; var c = w.code, g = 'cloud';
    if (c === 0 || c === 1) g = 'clear'; else if (c === 2 || c === 3) g = 'cloud'; else if (c === 45 || c === 48) g = 'fog';
    else if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) g = 'rain'; else if ((c >= 71 && c <= 77) || c === 85 || c === 86) g = 'snow'; else if (c >= 95) g = 'storm';
    if (g !== 'storm' && g !== 'snow' && w.vis != null && w.vis < 1000) g = 'fog';
    return g;
  }
  function inScope(p) {
    if (scope === 'all') return true;
    if (scope === 'me' && me) return dist(me, p) <= NEAR_M;
    return govOf(p) === gov;
  }
  function inGov(r) { return inScope(r); }
  function liveIn(type) { return reports.filter(function (r) { return live(r) && inGov(r) && (!type || r.type === type); }); }
  function renderLoc() {
    var el = $('homeLoc'); el.textContent = ''; el.className = 'locpill'; el.hidden = true;
    if (geoState === 'ok' && me) {
      var my = govOf(me), pl = myPlace(); el.hidden = false;
      el.appendChild(h('span', 'dot'));
      var d = h('div'); d.appendChild(h('b', null, (LANG === 'en' ? 'You are here: ' : 'أنت هون: ') + (pl || my)));
      d.appendChild(h('small', null, (pl ? my + ' · ' : '') + (LANG === 'en' ? 'your location' : 'موقعك الحالي'))); el.appendChild(d);
      var c = h('button', 'chg', my !== gov ? 'ارجع لموقعي' : 'غيّر المحافظة ▾'); c.type = 'button';
      c.addEventListener('click', function () { if (my !== gov) { setGov(my); } else { $('homeGov').focus(); try { $('homeGov').showPicker(); } catch (e) {} } });
      el.appendChild(c);
    } else if (geoState === 'denied') {
      el.hidden = false; el.className = 'locpill off';
      el.appendChild(h('span', null, '📍'));
      var d2 = h('div'); d2.appendChild(h('b', null, 'الموقع مطفي')); d2.appendChild(h('small', null, 'فعّله لنعرض طقس مكانك وخدمات قريبة منك')); el.appendChild(d2);
      var c2 = h('button', 'chg', 'فعّل الموقع'); c2.type = 'button'; c2.addEventListener('click', function () { askGeo(true); }); el.appendChild(c2);
    }
    if (LANG === 'en') trTree(el);
  }
  function renderHome() {
    var hr = new Date().getHours();
    $('greet').textContent = (hr < 12 ? 'صباح الخير' : hr < 18 ? 'مساء الخير' : 'مساء النور') + (profile.name ? (LANG === 'en' ? ', ' : ' يا ') + profile.name : '') + '، ' + scopeName();
    renderLoc();
    var w = wxOf(gov), box = $('homeWx'); box.textContent = ''; box.setAttribute('data-w', wgroup(w)); box.setAttribute('data-n', (hr < 6 || hr >= 19) ? '1' : '0'); box.appendChild(wxFx(wgroup(w), hr < 6 || hr >= 19));
    if (!w) { box.appendChild(h('span', 'c', wxFail ? 'تعذّر تحميل الطقس' : 'عم نحمّل الطقس…')); box.appendChild(h('span', 's', wxFail ? 'تأكد من النت وجرّب مرة تانية' : '')); }
    else {
      var l = h('div'); l.appendChild(h('div', 't', (w.temp != null ? Math.round(w.temp) : '—') + '°')); l.appendChild(h('div', 'c', wcode(w.code))); box.appendChild(l);
      var r = h('div'); r.innerHTML = wicon(w.code, 64, null, hr < 6 || hr >= 19); box.appendChild(r);
      box.appendChild(h('span', 's', (w.me && myPlace() ? myPlace() + ' · ' : '') + gov + (visTxt(w.vis) ? ' · ' + visTxt(w.vis) : '') + ' · اضغط للتفاصيل'));
      if (w.al.length) { var al = h('div', 'al'); w.al.forEach(function (a) { al.appendChild(h('span', null, a.t)); }); box.appendChild(al); }
    }
    var nr = reports.filter(live).length, ns = Object.keys(osm).length - oldCount() + facs.filter(facOk).length;
    $('homeCounts').textContent = nr + ' بلاغ نشط · تتحدّث كل 15 ث';
    var tiles = $('tiles'); tiles.textContent = '';
    [['accident', 'الحوادث', 'accident', '#c62828'], ['blocked', 'الإغلاقات', 'blocked', '#e65100'], ['traffic', 'الازدحام', 'traffic', '#c2410c']].forEach(function (x) {
      var b = h('button', 'tile'); b.type = 'button'; kcol(b, x[3]); b.appendChild(circ(x[2], x[3])); b.appendChild(h('span', null, x[1]));
      b.appendChild(h('small', null, liveIn(x[0]).length + ' بلاغ'));
      b.addEventListener('click', function () { feedType = x[0]; feedTab = 'all'; feedScopeSet(); go('feed'); });
      tiles.appendChild(b);
    });
    var eb = h('button', 'tile em'); eb.type = 'button'; kcol(eb, '#d32f2f'); eb.appendChild(circ('ambulance', '#d62f2f')); eb.appendChild(h('span', null, 'طوارئ')); eb.appendChild(h('small', null, '110'));
    eb.addEventListener('click', function () { go('em'); }); tiles.appendChild(eb);
    var ul = $('homeLatest'); ul.textContent = '';
    var lt = liveIn().sort(function (a, b) { return b.at - a.at; }).slice(0, 2);
    if (!lt.length) ul.appendChild(h('li', 'empty', 'ما في بلاغات فعّالة ' + scopeIn() + ' هلأ. إذا شفت شي على الطريق، اضغط + وبلّغ.'));
    lt.forEach(function (r) { ul.appendChild(rcard(r)); });
    var q = $('homeQuick'); q.textContent = '';
    var QL = { fuel: 'محروقات', hospital: 'مشافي', pharmacy: 'صيدليات', restaurant: 'مطاعم', police: 'شرطة', rest: 'استراحات', hotel: 'فنادق', airport: 'مطارات' };
    ['fuel', 'hospital', 'pharmacy', 'restaurant', 'police', 'rest', 'hotel', 'airport'].forEach(function (k) {
      var b = h('button', 'qchip'), i3 = window.ic3d && ic3d(k, 66); b.type = 'button'; kcol(b, F[k].c);
      if (i3) { b.className = 'qchip q3'; b.innerHTML = i3; } else { b.innerHTML = svg(k, '#fff', 20); b.firstChild.style.background = F[k].c; }
      b.appendChild(document.createTextNode(QL[k]));
      b.addEventListener('click', function () { svcKind = k; go('svc'); }); q.appendChild(b);
    });
    renderToday(); updateBell();
  }
  /* ===== تحديثات الخدمات: changes.json بيولّده الأكشن كل يوم (جديد / تعدّل / انحذف) ===== */
  var chg = [], UPD_KEY = 'dk_upd_seen', UPD_TAG = { add: ['جديدة', 'new'], mod: ['تعدّلت', 'warn'], del: ['انحذفت', 'warn'] };
  function updSeen() { try { return +localStorage.getItem(UPD_KEY) || 0; } catch (e) { return 0; } }
  function updMark() { var m = 0; chg.forEach(function (x) { if (x.at > m) m = x.at; }); try { if (m) localStorage.setItem(UPD_KEY, String(m)); } catch (e) {} }
  function updUnread() { var s = updSeen(); return chg.filter(function (x) { return x.at > s && inScope(x); }).length; }
  var UPD_SHOW = 80;
  function loadChg() {
    function get(u) { return ftimeout(u + '?v=' + Math.floor(Date.now() / 900000), null, 15000).then(function (r) { if (!r.ok) throw new Error('chg'); return r.json(); }).catch(function () { return { items: [] }; }); }
    return Promise.all([get('changes.json'), get('changes-archive.json')]).then(function (ds) {
      var out = [], seen = {}, all = ((ds[0] && ds[0].items) || []).concat((ds[1] && ds[1].items) || []);
      all.forEach(function (x) {
        var kk = x && (x.t + x.i + x.c + x.at); if (!x || seen[kk]) return; seen[kk] = 1;
        if (!x || !x.tags || x.lat == null || x.lon == null || !UPD_TAG[x.c] || !okGeo(x.lat, x.lon, x.tags)) return;
        var p = toPoi({ type: x.t, id: x.i, tags: x.tags, lat: x.lat, lon: x.lon, timestamp: '' });
        if (!p || !F[p.kind]) return;
        p.c = x.c; p.at = Date.parse(x.at) || 0; if (p.at) out.push(p);
      });
      out.sort(function (a, b) { return b.at - a.at; }); chg = out.slice(0, 1500); updateBell();
      if (cur === 'feed') renderFeed();
    }).catch(function () {});
  }
  function updCard(p) {
    var b = h('button', 'rcard'); b.type = 'button'; b.appendChild(circ(p.kind, F[p.kind].c));
    var t = h('div'), nm = h('h3', null, p.name || p.sub); if (p.name) nm.setAttribute('data-nt', '1'); t.appendChild(nm);
    t.appendChild(h('p', 'meta pl', p.sub + ' · 📍 ' + placeLabel(p))); b.appendChild(t);
    var tg = h('div', 'tags'), g = UPD_TAG[p.c]; tg.appendChild(h('span', 'tag ' + g[1], g[0])); tg.appendChild(h('span', 'tag', ago(p.at))); b.appendChild(tg);
    b.addEventListener('click', function () { if (p.c === 'del') { toast('هاد المكان انحذف من الخريطة'); return; } var q = osm[p.id] || p; openOnMap(q.lat, q.lon, 'osm', p.id, 16); });
    var li = h('li'); li.appendChild(b); return li;
  }
  /* ===== أسعار الصرف (rates.json بتعدّلها إدارة دربك) + تنبيهات تلقائية (alerts.json بيولّدها الأكشن) ===== */
  var rates = null, alerts = [], isAdm = false;
  function numF(n) { return n == null ? '—' : Number(n).toLocaleString(LANG === 'en' ? 'en' : 'ar-EG').replace(/٬/g, ','); }
  function renderRates() {
    var b = $('homeRates'); if (!b) return; b.textContent = '';
    var r = rates, has = r && ([r.official, r.market, r.ref].some(function (o) { return o && (o.usd != null || o.eur != null); }) || remote);
    if (!has) { b.hidden = true; return; }
    b.hidden = false;
    var hd = h('div', 'rhd'); hd.appendChild(h('b', null, '💱 أسعار الصرف مقابل الليرة'));
    var ud = r.updated || (r.ref && r.refDate); if (ud) hd.appendChild(h('small', null, 'محدّث ' + (isNaN(Date.parse(ud)) ? ud : fmtDate(Date.parse(ud)))));
    b.appendChild(hd);
    var g = h('div', 'rgrid');
    [['official', 'الرسمي'], ['market', 'السوق'], ['ref', 'مرجعي']].forEach(function (k) {
      var o = r[k[0]]; if (!o || (o.usd == null && o.eur == null)) return; if (k[0] === 'ref' && ((r.official && r.official.usd != null) || (r.market && r.market.usd != null))) return;
      [['usd', 'دولار'], ['eur', 'يورو']].forEach(function (c) {
        var cell = h('div', 'rc ' + k[0]); cell.appendChild(h('span', null, c[1] + ' · ' + k[1])); cell.appendChild(h('b', null, numF(o[c[0]]))); g.appendChild(cell);
      });
    });
    b.appendChild(g);
    b.appendChild(h('p', 'meta', (r.note || 'الأسعار إرشادية وبتتغيّر، تأكّد قبل أي عملية.') + (r.marketAt ? ' سعر السوق محدّث ' + fmtDate(Date.parse(r.marketAt)) + '.' : '')));
    if (remote) {
      var rb = h('button', 'btn rrep', '✏️ حدّث سعر السوق'); rb.type = 'button';
      var fm = h('div', 'rform'); fm.hidden = true;
      var iu = h('input'), ie = h('input'); [iu, ie].forEach(function (i, k) { i.type = 'number'; i.inputMode = 'decimal'; i.step = 'any'; i.min = '0'; i.placeholder = k ? 'اليورو' : 'الدولار'; });
      if (r.market) { if (r.market.usd != null) iu.value = r.market.usd; if (r.market.eur != null) ie.value = r.market.eur; }
      var sb = h('button', 'btn', 'حفظ'); sb.type = 'button';
      rb.addEventListener('click', function () {
        if (!session) { toast('سجّل دخولك لتحدّث السعر'); return; }
        var left = r.marketAt && !isAdm ? Date.parse(r.marketAt) + 5 * 3600000 - Date.now() : 0;
        if (left > 0) { toast('انحدّث من شوي، فيك تحدّث بعد ' + Math.ceil(left / 3600000) + ' ساعة'); return; }
        fm.hidden = !fm.hidden;
      });
      sb.addEventListener('click', function () {
        var u = Number(iu.value), e = Number(ie.value); if (!(u > 0) && !(e > 0)) { toast('اكتب السعر'); return; }
        sb.disabled = true;
        rpc('set_market_rate', { p_usd: u > 0 ? u : null, p_eur: e > 0 ? e : null }).then(function () { toast('انحفظ سعر السوق'); fm.hidden = true; loadRates(); })
          .catch(function (e) { toast(/wait/.test(String(e && (e.message || e))) ? 'انحدّث من شوي، جرّب بعد شوي' : /range/.test(String(e && (e.message || e))) ? 'السعر بعيد كتير عن الحالي، تأكد منه' : 'ما انحفظ، تأكد إنك مسجّل دخول'); }).then(function () { sb.disabled = false; });
      });
      fm.appendChild(iu); fm.appendChild(ie); fm.appendChild(sb); b.appendChild(rb); b.appendChild(fm);
    }
  }
  function loadRates() {
    function get(u) { return ftimeout(u + '?v=' + Math.floor(Date.now() / 600000), null, 12000).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return null; }); }
    var mk = remote ? rpc('get_market_rate').catch(function () { return null; }) : Promise.resolve(null);
    var adm = (remote && session) ? rpc('am_i_admin').catch(function () { return false; }) : Promise.resolve(false);
    Promise.all([get('rates.json'), get('rates-ref.json'), mk, adm]).then(function (ds) {
      var d = ds[0] || {}, rf = ds[1], m = ds[2]; if (m && m.length) m = m[0];
      if (rf && rf.usd != null) { d.ref = { usd: rf.usd, eur: rf.eur }; d.refDate = rf.date; }
      if (m && (m.usd != null || m.eur != null) && !(d.market && (d.market.usd != null || d.market.eur != null))) { d.market = { usd: m.usd == null ? null : Number(m.usd), eur: m.eur == null ? null : Number(m.eur) }; d.marketAt = m.updated_at; }
      isAdm = ds[3] === true; rates = d; renderRates();
    });
  }
  function renderAlerts() {
    var b = $('homeAlerts'); if (!b) return; b.textContent = '';
    var list = alerts.filter(function (x) { return !x.until || Date.parse(x.until) > Date.now(); }).slice(0, 4);
    if (!list.length) { b.hidden = true; return; }
    b.hidden = false; b.appendChild(h('b', 'ahd', '⚠️ تنبيهات'));
    list.forEach(function (x) { var d = h('div', 'ai ' + (x.lvl || 'y')); d.appendChild(h('span', null, (x.ic || '') + ' ' + x.t)); if (x.d) d.appendChild(h('small', null, x.d)); b.appendChild(d); });
  }
  function loadAlerts() {
    ftimeout('alerts.json?v=' + Math.floor(Date.now() / 600000), null, 12000).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { alerts = (d && d.items) || []; renderAlerts(); updateBell(); }).catch(function () {});
  }
  function updateBell() { $('bellDot').hidden = !(reports.some(function (r) { return live(r) && R[r.type].alert; }) || updUnread() > 0 || alerts.some(function (x) { return x.lvl === 'r'; })); }

  /* ===== بطاقة بلاغ + شاشة البلاغات ===== */
  function rcard(r) {
    var b = h('button', 'rcard'); b.type = 'button';
    b.appendChild(circ(r.type, R[r.type].c));
    var t = h('div'); var rh = h('h3', null, r.road ? trText(R[r.type].n) + ' · ' + r.road : R[r.type].n); if (r.road) rh.setAttribute('data-nt', '1'); t.appendChild(rh); t.appendChild(h('p', 'meta pl', '📍 ' + (r.city || placeLabel(r)))); b.appendChild(t);
    var tg = h('div', 'tags'); tg.appendChild(h('span', 'tag', ago(r.at)));
    if (Date.now() - r.at < 3600000) tg.appendChild(h('span', 'tag new', 'جديد')); if (r.yes >= 3) tg.appendChild(h('span', 'tag ok', 'مؤكد')); if (r.seed) tg.appendChild(h('span', 'tag warn', 'مثال'));
    b.appendChild(tg);
    if (r.note) { var n = h('p', 'more meta', r.note); b.appendChild(n); }
    b.addEventListener('click', function () { openOnMap(r.lat, r.lon, 'reports', r.id, 15); });
    var li = h('li'); li.appendChild(b); return li;
  }
  function renderFeed() {
    var sel = $('feedGov'); sel.value = feedGov;
    var tabs = $('feedTabs'); tabs.textContent = '';
    var TB = [['all', 'الكل'], ['new', 'جديدة'], ['ok', 'مؤكدة']]; if (!feedType) TB.push(['upd', 'الخدمات']); else if (feedTab === 'upd') feedTab = 'all';
    tabs.style.gridTemplateColumns = 'repeat(' + TB.length + ',1fr)';
    TB.forEach(function (x) {
      var b = h('button', null, x[1]); if (x[0] === 'upd' && updUnread()) { var bd = h('i', 'ubadge', updUnread() + ''); b.appendChild(bd); } b.type = 'button'; b.setAttribute('aria-pressed', feedTab === x[0] ? 'true' : 'false');
      b.addEventListener('click', function () { feedTab = x[0]; renderFeed(); }); tabs.appendChild(b);
    });
    var ul = $('feedList'); ul.textContent = '';
    if (feedTab === 'upd') {
      var us = chg.filter(function (p) { return (!feedGov || govOf(p) === feedGov) && (!feedNear || !me || dist(me, p) <= NEAR_M); });
      ul.appendChild(h('li', 'empty', 'تحديثات الخدمات (جديدة، متعدّلة، محذوفة) بتتجمّع كل يوم من خريطة OpenStreetMap، وبتنحفظ كلها.'));
      if (!us.length) ul.appendChild(h('li', 'empty', 'ما في تحديثات ' + (feedGov ? 'بـ' + feedGov : 'بسوريا') + ' لسا.'));
      us.slice(0, UPD_SHOW).forEach(function (p) { ul.appendChild(updCard(p)); });
      if (us.length > UPD_SHOW) { var mo = h('li'), mb = h('button', 'btn', 'عرض الأقدم (' + (us.length - UPD_SHOW) + ')'); mb.type = 'button'; mb.addEventListener('click', function () { UPD_SHOW += 100; renderFeed(); }); mo.appendChild(mb); ul.appendChild(mo); }
      updMark(); updateBell(); return;
    }
    if (feedNear && me) ul.appendChild(h('li', 'empty', 'عم نعرض البلاغات ضمن 15 كم من موقعك.'));
    var rs = reports.filter(function (r) { return live(r) && (!feedType || r.type === feedType) && (!feedGov || govOf(r) === feedGov) && (!feedNear || !me || dist(me, r) <= NEAR_M) && (feedTab === 'all' || (feedTab === 'new' ? Date.now() - r.at < 3600000 : r.yes >= 3)); }).sort(function (a, b) { return b.at - a.at; });
    if (!rs.length) { ul.appendChild(h('li', 'empty', 'ما في بلاغات هون هلأ.')); return; }
    rs.forEach(function (r) { ul.appendChild(rcard(r)); });
  }

  /* ===== شاشة الطقس ===== */
  function renderWxScreen() {
    $('wxGov').value = gov;
    var wp = $('wxPlace'); if (wp) wp.textContent = myPlace() ? '📍 ' + myPlace() : (me ? '📍 موقعك (' + (govOf(me) || '') + ')' : '');
    var box = $('wxBody'); box.textContent = '';
    var w = wxOf(gov);
    if (!w) { box.appendChild(h('p', 'empty', wxFail ? 'تعذّر تحميل الطقس، تأكد من النت.' : 'عم نحمّل الطقس…')); return; }
    var big = h('div', 'wxbig'); big.setAttribute('data-w', wgroup(w)); var hr2 = new Date().getHours(); big.setAttribute('data-n', (hr2 < 6 || hr2 >= 19) ? '1' : '0'); big.appendChild(wxFx(wgroup(w), hr2 < 6 || hr2 >= 19)); var ic = h('div'); ic.innerHTML = wicon(w.code, 76); big.appendChild(ic);
    big.appendChild(h('div', 't', (w.temp != null ? Math.round(w.temp) : '—') + '°')); big.appendChild(h('b', null, wcode(w.code)));
    var st = h('div', 'wxstats');
    [[w.hum != null ? w.hum + '%' : '—', 'الرطوبة'], [w.wind != null ? Math.round(w.wind) + ' كم/س' : '—', 'الرياح'], [w.feels != null ? Math.round(w.feels) + '°' : '—', 'الشعور']].forEach(function (x) { var d = h('div'); d.appendChild(h('b', null, x[0])); d.appendChild(h('span', null, x[1])); st.appendChild(d); });
    big.appendChild(st);
    big.appendChild(h('p', 'meta', w.me ? (LANG === 'en' ? '📍 Weather at your location' : '📍 طقس موقعك') + (myPlace() ? ': ' + myPlace() : '') : (LANG === 'en' ? 'Governorate centre weather' : 'طقس مركز المحافظة')));
    if (visTxt(w.vis)) big.appendChild(h('p', 'meta', visTxt(w.vis)));
    if (w.al.length) { var tg = h('div', 'tags'); w.al.forEach(function (a) { tg.appendChild(h('span', 'tag warn', a.t)); }); big.appendChild(tg); }
    box.appendChild(big);
    box.appendChild(h('h2', null, 'توقعات الأيام القادمة')); box.lastChild.style.cssText = 'font-size:17px;margin:14px 0 8px';
    var ds = h('div', 'days');
    w.days.forEach(function (d, i) {
      var c = h('div', 'day'); var nm = i === 0 ? 'اليوم' : new Date(d.d + 'T12:00:00').toLocaleDateString(LANG === 'en' ? 'en' : 'ar', { weekday: 'long' });
      c.appendChild(h('span', null, nm)); var ic2 = h('div'); ic2.innerHTML = wicon(d.code, 30); c.appendChild(ic2);
      c.appendChild(h('b', null, Math.round(d.max) + '°')); c.appendChild(h('span', null, Math.round(d.min) + '°')); ds.appendChild(c);
    });
    box.appendChild(ds);
  }

  /* ===== بحث الخريطة: مرافق + محافظات + أي بلدة/قرية/شارع بسوريا (Nominatim) ===== */
  var mqT = null, mqSeq = 0;
  function searchLocal(q) {
    var out = [], ql = q.toLowerCase();
    GOV.forEach(function (g) { if (g.n.toLowerCase().indexOf(ql) > -1) out.push({ n: g.n, s: 'محافظة', lat: g.lat, lon: g.lon, z: 11 }); });
    facs.forEach(function (f) { if (facOk(f) && (f.name || '').toLowerCase().indexOf(ql) > -1) out.push({ n: f.name, s: F[f.kind].n + ' · ' + govOf(f), lat: f.lat, lon: f.lon, z: 17, t: 'facilities', id: f.id }); });
    Object.keys(osm).forEach(function (id) { var p = osm[id]; if (out.length < 12 && F[p.kind] && !oldO(p) && (p.name || '').toLowerCase().indexOf(ql) > -1) out.push({ n: p.name, s: F[p.kind].n + ' · ' + govOf(p), lat: p.lat, lon: p.lon, z: 17, t: 'osm', id: id }); });
    if (ql.length > 1 && PL.n) { var pc = 0; Object.keys(PL.grid).some(function (k) { return PL.grid[k].some(function (a) { var nm = (LANG === 'en' && a[4]) ? a[4] : a[2]; if (nm.toLowerCase().indexOf(ql) > -1) { out.unshift({ n: nm, s: ({ c: 'مدينة', t: 'بلدة', v: 'قرية', h: 'قرية' }[a[3]] || 'قرية') + ' · ' + govOf({ lat: a[0], lon: a[1] }), lat: a[0], lon: a[1], z: a[3] === 'c' ? 12 : 14 }); pc++; } return pc >= 5; }); }); }
    return out.slice(0, 8);
  }
  function showRes(list, loading) {
    var ul = $('mres'); ul.textContent = ''; ul.hidden = false;
    list.forEach(function (r) {
      var li = h('li'), b = h('button'); b.type = 'button'; b.appendChild(h('b', null, r.n)); b.appendChild(h('small', null, r.s));
      b.addEventListener('click', function () {
        ul.hidden = true; $('mq').blur(); go('map');
        if (r.t) openOnMap(r.lat, r.lon, r.t, r.id, r.z); else map.setView([r.lat, r.lon], r.z);
      });
      li.appendChild(b); ul.appendChild(li);
    });
    if (loading) ul.appendChild(h('li', 'sm', 'عم نبحث بسوريا…'));
    else if (!list.length) ul.appendChild(h('li', 'sm', 'ما لقينا نتيجة. جرّب اسم تاني.'));
  }
  var NOM = {};
  function searchRemote(q, seq, base) {
    if (!online) return;
    var u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=sy&accept-language=ar&bounded=1&viewbox=35.6,37.4,42.4,32.2&q=' + encodeURIComponent(q);
    (NOM[q] ? Promise.resolve(NOM[q]) : ftimeout(u, null, 10000).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) { NOM[q] = a; return a; })).then(function (a) {
      if (seq !== mqSeq) return;
      var extra = (a || []).filter(function (x) { return inSyria({ lat: +x.lat, lng: +x.lon }); }).map(function (x) {
        var parts = String(x.display_name || '').split('،'); var nm = (x.name || parts[0] || '').trim();
        return { n: nm, s: (parts.slice(1, 3).join('،').trim()) || 'موقع', lat: +x.lat, lon: +x.lon, z: /city|town|village|suburb|neighbourhood|hamlet/.test(x.addresstype || x.type || '') ? 13 : 16 };
      });
      var seen = {}; base.forEach(function (b) { seen[b.n] = 1; });
      showRes(base.concat(extra.filter(function (e) { return e.n && !seen[e.n]; })).slice(0, 12), false);
    }).catch(function () { if (seq === mqSeq) showRes(base, false); });
  }
  $('mq').addEventListener('input', function () {
    var q = this.value.trim(); clearTimeout(mqT); mqSeq++;
    if (q.length < 2) { $('mres').hidden = true; return; }
    var seq = mqSeq, base = searchLocal(q); showRes(base, true);
    mqT = setTimeout(function () { searchRemote(q, seq, base); }, 450);
  });
  $('mq').addEventListener('focus', function () { if (this.value.trim().length >= 2) $('mres').hidden = false; });
  document.addEventListener('click', function (e) { if (!e.target.closest('#msearch')) $('mres').hidden = true; });

  /* ===== شاشة الخدمات ===== */
  var svcKind = null, svcNear = false, svcSrc = 'all';
  var SG = [['fuel', 'محروقات', ['fuel']], ['market', 'ماركت وخضار', ['market']], ['hospital', 'مشافي ومراكز طبية', ['hospital']], ['pharmacy', 'صيدليات', ['pharmacy']], ['restaurant', 'مطاعم ومقاهي', ['restaurant']], ['rest', 'استراحات الطرق', ['rest']], ['hotel', 'فنادق وإقامة', ['hotel']], ['police', 'شرطة وأمن طرق', ['police']], ['airport', 'مطارات مدنية', ['airport']], ['bakery', 'مخابز', ['bakery']], ['exchange', 'مكاتب صرافة', ['exchange']], ['emg', 'إسعاف وإطفاء', ['ambulance', 'fire']], ['municipality', 'بلديات', ['municipality']], ['registry', 'دوائر نفوس', ['registry']], ['crossing', 'معابر حدودية', ['crossing']], ['shop', 'محلات أخرى', ['shop']]];
  function sgHas(kind) { for (var i = 0; i < SG.length; i++) if (SG[i][0] === svcKind) return SG[i][2].indexOf(kind) > -1; return true; }
  $('svcQ').addEventListener('input', function () { renderSvc(); });
  $('svcNear').addEventListener('click', function () {
    if (svcNear) { svcNear = false; renderSvc(); return; }
    function on() { svcNear = true; renderSvc(); }
    if (me) { on(); return; }
    if (!navigator.geolocation) { toast('المتصفح ما بيدعم تحديد الموقع'); return; }
    toast('عم نحدد موقعك…');
    navigator.geolocation.getCurrentPosition(function (p) { me = { lat: p.coords.latitude, lon: p.coords.longitude }; on(); }, function () { toast('فعّل صلاحية الموقع لترتيب الأقرب'); }, { enableHighAccuracy: true, timeout: 12000 });
  });
  function kcol(el, c) { var m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return; var n = parseInt(m[1], 16); el.style.setProperty('--c', c); el.style.setProperty('--cr', (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255)); }
  function renderSvc() {
    $('svcGov').value = scopeVal();
    var nearOn = (svcNear || scope === 'me') && !!me;
    var box = $('kinds'); box.textContent = '';
    var cur = null; SG.forEach(function (g) { if (g[0] === svcKind) cur = g; });
    box.className = 'kinds' + (cur ? ' col' : '');
    function tile(g, big) {
      var k0 = g[2][0], b = h('button', big ? 'kbar' : null); b.type = 'button'; kcol(b, F[k0].c);
      var ic = h('span', 'ki'), i3 = window.ic3d && ic3d(k0, big ? 34 : 44);
      if (i3) { ic.className = 'ki ki3'; ic.innerHTML = i3; } else { ic.style.background = F[k0].c; ic.innerHTML = svg(k0, '#fff', big ? 20 : 22); }
      b.appendChild(ic);
      b.appendChild(h('span', 'kl', big ? (LANG === 'en' ? 'Type: ' : 'النوع: ') + trText(g[1]) : g[1]));
      if (big) b.appendChild(h('span', 'kchg', 'تغيير ▾'));
      b.addEventListener('click', function () { svcKind = big ? null : g[0]; svcFA = ''; renderSvc(); });
      box.appendChild(b);
    }
    if (cur) tile(cur, true); else SG.forEach(function (g) { tile(g, false); });
    var sb = $('svcSrc'); sb.textContent = '';
    [['all', 'الكل'], ['user', 'أضافها المستخدمون'], ['osm', 'OSM']].forEach(function (x) { var b = h('button', null, x[1]); b.type = 'button'; b.setAttribute('aria-pressed', svcSrc === x[0] ? 'true' : 'false'); b.addEventListener('click', function () { svcSrc = x[0]; renderSvc(); }); sb.appendChild(b); });
    var ul = $('svcList'); ul.textContent = '';
    if ((svcKind === 'fuel' || svcKind === 'pharmacy') && remote) {
      var fr = h('li', 'fseg'), fs = h('div', 'seg'); fs.setAttribute('role', 'group'); fs.setAttribute('aria-label', svcKind === 'pharmacy' ? 'فلتر المناوبة' : 'فلتر المحروقات');
      (svcKind === 'pharmacy' ? [['', 'الكل'], ['duty', 'مناوبة اليوم']] : [['', 'الكل'], ['petrol', 'بنزين متوفر'], ['diesel', 'مازوت متوفر'], ['gas', 'غاز متوفر']]).forEach(function (x) {
        var b = h('button', null, x[1]); b.type = 'button'; b.setAttribute('aria-pressed', svcFA === x[0] ? 'true' : 'false');
        b.addEventListener('click', function () { svcFA = x[0]; renderSvc(); }); fs.appendChild(b);
      });
      fr.appendChild(fs); ul.appendChild(fr);
    }
    var rows = [], q = ($('svcQ').value || '').trim().toLowerCase();
    function qok(f) { return !q || ((f.name || '') + ' ' + (f.sub || '') + ' ' + F[f.kind].n + ' ' + placeLabel(f)).toLowerCase().indexOf(q) > -1; }
    if (svcSrc !== 'osm') facs.forEach(function (f) { if (facOk(f) && inScope(f) && (!svcKind || sgHas(f.kind)) && qok(f)) rows.push({ t: 'facilities', it: f, user: 1 }); });
    if (svcSrc !== 'user') Object.keys(osm).forEach(function (id) { var p = osm[id]; if (!oldO(p) && (!svcKind || sgHas(p.kind)) && inScope(p) && qok(p)) rows.push({ t: 'osm', it: p }); });
    $('svcNear').setAttribute('aria-pressed', svcNear && me ? 'true' : 'false');
    if (!rows.length) { ul.appendChild(h('li', 'empty', Object.keys(osm).length ? 'ما في خدمات بهاي المحافظة بالنوع المختار.' + (oldCount() ? ' (فيه ' + oldCount() + ' خدمة قديمة مخفية، بتقدر تظهرها من حسابي.)' : '') : (osmErr ? 'تعذّر تحميل بيانات OpenStreetMap، تأكد من النت.' : 'عم نحمّل البيانات من OpenStreetMap…'))); return; }
    if ((svcKind === 'fuel' || svcKind === 'pharmacy') && remote && svcFA) {
      if (!fuelSkip) { fuelLoad(rows.map(function (r) { return r.it.id; }), function () { fuelSkip = true; renderSvc(); fuelSkip = false; }); ul.appendChild(h('li', 'empty', 'عم نجيب حالة المحروقات…')); return; }
      rows = rows.filter(function (r) { var s = fcache[r.it.id]; return s && s.d[svcFA] && s.d[svcFA].a; });
      if (!rows.length) { ul.appendChild(h('li', 'empty', svcKind === 'pharmacy' ? 'ما في صيدليات مبلَّغ إنها مناوبة اليوم بهاي المحافظة.' : 'ما في كازيات مبلَّغ إنها متوفرة بهاد النوع هلأ.')); return; }
    }
    if (nearOn) rows.forEach(function (rw) { rw.d = dist(me, rw.it); });
    rows.sort(function (a, b) { return nearOn ? a.d - b.d : ((b.user || 0) - (a.user || 0) || (a.it.name || '').localeCompare(b.it.name || '', 'ar')); });
    var total = rows.length; rows = rows.slice(0, 120);
    var fslots = [], dslots = [];
    rows.forEach(function (rw) {
      var f = rw.it, c = h('div', 'rcard');
      c.appendChild(circ(f.kind, F[f.kind].c));
      var t = h('div'); var nh = h('h3', null, f.name || f.sub || F[f.kind].n); if (f.name) nh.setAttribute('data-nt', '1'); t.appendChild(nh); var tg = h('div', 'tags'); tg.appendChild(h('span', 'tag', f.sub || F[f.kind].n)); if (rw.d != null) tg.appendChild(h('span', 'tag', rw.d < 1000 ? Math.round(rw.d / 10) * 10 + ' م' : (rw.d / 1000).toFixed(1) + ' كم')); tg.appendChild(h('span', 'tag pl', '📍 ' + placeLabel(f))); if (rw.t === 'osm' && f.cur) tg.appendChild(h('span', 'tag cst ' + (CST[f.st] || CST.open)[1], (CST[f.st] || CST.open)[0])); else if (rw.t === 'osm') tg.appendChild(h('span', 'tag osm', 'OSM')); t.appendChild(tg); c.appendChild(t);
      if (f.fuel) c.appendChild(h('p', 'more', (rw.t === 'osm' ? 'بيبيع: ' : 'متوفر: ') + f.fuel.replace(/,/g, '،')));
      if (hasStat(f.kind) && remote) { var fsl = h('div', 'fstat more'); c.appendChild(fsl); fslots.push([f.id, fsl, f.kind]); }
      if (f.kind === 'pharmacy' && remote && !f.fallback && !f.cur) { var dsl = h('div', 'fstat more'); c.appendChild(dsl); dslots.push([f.id, dsl]); }
      var hsc2 = schedOf(f); if (hsc2 && rw.t !== 'osm') c.appendChild(hoursEl(hsc2, true));
      if (f.kind === 'exchange') c.appendChild(h('p', 'warnbox', EXW));
      if (rw.t === 'osm' && !f.fallback) c.appendChild(osmInfo(f, true));
      if (f.note) c.appendChild(h('p', 'more meta', f.note));
      var row = h('div', 'row more'), go1 = h('button', 'btn', 'أظهر على الخريطة'), rt = h('button', 'btn blue', 'رسم المسار'); go1.type = rt.type = 'button';
      go1.addEventListener('click', function () { openOnMap(f.lat, f.lon, rw.t, f.id, 16); });
      rt.addEventListener('click', function () { go('map'); routeTo(f.lat, f.lon); });
      row.appendChild(go1); row.appendChild(rt); c.appendChild(row);
      var li = h('li'); li.appendChild(c); ul.appendChild(li);
    });
    if (fslots.length) fuelLoad(fslots.map(function (x) { return x[0]; }), function () { fslots.forEach(function (x) { x[1].textContent = ''; x[1].appendChild(fuelChips(x[0], false, x[2])); }); });
    if (dslots.length) fuelLoad(dslots.map(function (x) { return x[0]; }), function () { dslots.forEach(function (x) { var s = fcache[x[0]] && fcache[x[0]].d.duty; if (s && s.a) x[1].appendChild(dutyChip(s)); }); });
    if (total > rows.length) ul.appendChild(h('li', 'empty', 'عم نعرض أول ' + rows.length + ' من ' + total + '. اختار نوع محدد لتضيّق النتائج.'));
  }

  /* ===== المزيد + بلاغاتي ===== */
  var installEv = null;
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream; }
  var instReady = false;
  function renderInst() {
    var el = $('instBan'); if (!el) return;
    var ios = !installEv && isIOS(), t = load('darbak.inst', 0);
    var show = instReady && cur === 'home' && !standalone() && (installEv || ios) && !(t && Date.now() - t < 7 * 86400000);
    if (show) {
      $('instSub').textContent = ios ? 'اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية»' : 'يفتح أسرع ومن غير متصفح';
      $('instGo').textContent = ios ? 'فهمت' : 'تثبيت';
      if (LANG === 'en') trTree(el);
    }
    el.hidden = !show;
  }
  function instDismiss() { save('darbak.inst', Date.now()); renderInst(); }
  $('instNo').addEventListener('click', instDismiss);
  $('instGo').addEventListener('click', function () {
    if (installEv) { var ev = installEv; ev.prompt(); ev.userChoice.then(function () { installEv = null; renderMore(); instDismiss(); }); }
    else instDismiss();
  });
  setTimeout(function () { instReady = true; renderInst(); }, 3000);
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEv = e; renderMore(); renderInst(); });
  window.addEventListener('appinstalled', function () { installEv = null; renderMore(); renderInst(); toast('تثبّت دربك'); });

  /* ===== شاشة الطوارئ: الـ110 مؤكد (وزارة الصحة/سانا). 112 و113 مصادر غير رسمية. ما منحط رقم غير مؤكد ===== */
  function renderEm() {
    var b = $('emBody'); b.textContent = ''; renderSos(b);
    var c = h('div', 'emcall'); c.appendChild(h('div', 't', 'الإسعاف · رقم وطني موحّد لكل المحافظات'));
    var n = h('div', 'n', '110'); n.setAttribute('data-nt', '1'); c.appendChild(n);
    var a = h('a', 'emdial', '📞 اتصل الآن'); a.href = 'tel:110'; c.appendChild(a); b.appendChild(c);
    var g = h('div', 'card emlist');
    function row(ic, col, title, tag, ok, num) {
      var r = h('a', 'emrow'); r.href = 'tel:' + num;
      r.appendChild(circ(ic, col));
      var d = h('div'); d.appendChild(h('b', null, title)); d.appendChild(h('span', 'emtag' + (ok ? ' ok' : ' un'), tag)); r.appendChild(d);
      var nn = h('span', 'num', num); nn.setAttribute('data-nt', '1'); r.appendChild(nn); g.appendChild(r);
    }
    row('police', '#2a62b0', 'الشرطة (النجدة)', 'مصدر غير رسمي', false, '112');
    row('fire', '#e65100', 'الإطفاء', 'مصدر غير رسمي', false, '113');
    b.appendChild(g);
    var g2 = h('div', 'card emlist'); var keep = g; g = g2;
    row('phone', '#0b6e99', 'حلب — رقم محلي', 'مؤكد', true, '021110');
    b.appendChild(g2); g = keep;
    var nt = h('div', 'card emnote'); var bb = h('b', null, 'ملاحظة: '); nt.appendChild(bb);
    nt.appendChild(document.createTextNode('الـ110 مجاني ومعتمد من وزارة الصحة ويشتغل بكل المحافظات. 112 و113 جايين من مصادر غير رسمية، فتأكد قبل ما تعتمد عليهم. الأرقام المحلية الثانية عم نتحقق منها وما منحط رقم غير مؤكد.'));
    nt.appendChild(h('p', 'emsrc', 'المصدر: سانا (وزارة الصحة السورية)، مايو 2026')); b.appendChild(nt);
    if (LANG === 'en') trTree(b);
  }
  function renderMore() {
    var m = $('moreMenu'); m.textContent = '';
    var mine = reports.filter(isMine).length + facs.filter(isMine).length;
    function row(icon, title, sub, fn, pressed) {
      var b = h('button', 'mrow'); b.type = 'button'; var i = h('span', 'mi'); i.innerHTML = icon.charAt(0) === '<' ? icon : svg(icon, 'currentColor', 21); b.appendChild(i);
      b.appendChild(h('b', null, title)); if (sub) b.appendChild(h('small', null, sub)); if (fn) { b.appendChild(h('span', 'ch', '‹')); b.addEventListener('click', fn); }
      if (pressed != null) b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); m.appendChild(b); return b;
    }
    /* زر تثبيت ثابت دائماً (بيتغيّر شرحه حسب الجهاز) */
    var inApp = /FBAN|FBAV|Instagram|WhatsApp|Telegram|Line\/|GSA\/|; wv\)/i.test(navigator.userAgent);
    row('home', standalone() ? 'التطبيق مثبّت ✓' : 'ثبّت دربك على هاتفك', standalone() ? 'عم تفتحه كتطبيق' : (installEv ? 'بيفتح مثل أي تطبيق' : isIOS() ? 'شاركة ثم أضف للشاشة الرئيسية' : 'اضغط لشرح التثبيت'), function () {
      if (standalone()) { toast('دربك مثبّت عندك وعم يشتغل كتطبيق'); return; }
      if (installEv) { installEv.prompt(); installEv.userChoice.then(function () { installEv = null; renderMore(); }); return; }
      if (inApp) toast('افتح الرابط بمتصفح كروم أو سفاري، بعدين ثبّته', 6000);
      else if (isIOS()) toast('بسفاري: اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية»', 6000);
      else toast('من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»', 6000);
    });
    row('share', 'شارك دربك مع أصحابك', 'رابط قصير للدعوة', function () {
      var u = new URL('j/', location.href).href, tx = 'دربك: بلاغات الطرق والخدمات بسوريا (مجاني)';
      if (navigator.share) { navigator.share({ title: 'دربك', text: tx, url: u }).catch(function () {}); return; }
      var done = function () { toast('انسخ الرابط: ' + u, 5000); };
      try { navigator.clipboard.writeText(u).then(function () { toast('انسخ الرابط: ' + u, 4000); }, done); } catch (e) { done(); }
    });
    row('user', 'حسابي', session ? session.email : (profile.name || 'الملف الشخصي'), function () { go('acct'); });
    row('home', 'مدينتي', 'أرقام مدينتك ومراسلوها', function () { go('city'); });
    row('drive', 'طريقي', 'حالة الطريق بين مدينتين', function () { go('rt'); });
    row('mine', 'بلاغاتي', mine ? mine + '' : '', function () { go('mine'); });
    row('bell', 'كل التنبيهات النشطة', reports.filter(live).length + '', function () { feedType = null; feedTab = 'all'; feedGov = ''; feedNear = false; go('feed'); });
    row('wx', 'الطقس', '', function () { go('wx'); });
    row('drive', 'وضع القيادة', watchId == null ? 'متوقّف' : 'شغّال', function () { if (watchId == null) startDrive(); else stopDrive(); renderMore(); }, watchId != null);
    row(LANG === 'en' ? FLAG_EN : FLAG_SY, 'اللغة', LANG === 'en' ? 'English ⇄ العربية' : 'العربية · English', function () { setLang(LANG === 'en' ? 'ar' : 'en'); });
    row('info', 'الدعم والمعلومات', 'من نحن، الشروط، الخصوصية، تواصل', openInfo);
    if (pushOk()) row('bell', 'إشعارات التحديثات', pushOn ? 'مفعّلة · اضغط للإيقاف' : 'اضغط لتفعيلها على هاتفك', pushToggle, pushOn);
    if (pushOk() && pushOn) row('wx', 'ملخص الصباح اليومي', dailyOn() ? 'مفعّل · طقس وسعر وتنبيهات ' + gov : 'متوقف · اضغط للتفعيل', function () { lsSet('dk_daily', dailyOn() ? '0' : '1'); lsSet('dk_pushsync', ''); pushSyncMaybe(); toast(dailyOn() ? 'تمام، رح يوصلك ملخص كل صباح' : 'انوقف الملخص اليومي'); renderMore(); }, dailyOn());
    row('info', 'إصدار دربك', 'الإصدار ' + APP_VER + (newVer ? ' · في تحديث جديد' : ''), function () { if (newVer) applyUpd(); else chkVer(true); }, !!newVer);
  }
  /* ===== شريط الترحيب: بيظهر مرة وحدة لأي مستخدم جديد ===== */
  function showWelcome() {
    try { if (localStorage.getItem('dk_welcome')) return; } catch (e) { return; }
    if ($('welcome')) return;
    var bd = h('div', 'wl-bd'); bd.id = 'welcome';
    var sh = h('div', 'wl-sh'); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    function done() { try { localStorage.setItem('dk_welcome', '1'); } catch (e) {} bd.remove(); }
    sh.appendChild(h('div', 'wl-grab'));
    sh.appendChild(h('h3', null, 'دربك بيكبر بمساعدتك'));
    sh.appendChild(h('p', null, 'ساعدنا وضيف أي خدمة قريبة منك (صيدلية، مخبز، كازية، معبر…) أو بلّغ عن أي حادث أو حاجز أو ازدحام بالطريق. دقيقة وحدة منك بتفيد كتير ناس.'));
    function mode(m) { var sb = document.querySelector('#seg button[data-m="' + m + '"]'); if (sb) sb.click(); openAdd(); }
    var a = h('button', 'btn wl-a', '＋ ضيف خدمة'); a.type = 'button'; a.onclick = function () { done(); mode('facility'); };
    var b = h('button', 'btn wl-b', 'بلّغ عن شي'); b.type = 'button'; b.onclick = function () { done(); mode('report'); };
    var c = h('button', 'wl-c', 'لاحقاً'); c.type = 'button'; c.onclick = done;
    sh.appendChild(a); sh.appendChild(b); sh.appendChild(c); bd.appendChild(sh);
    bd.addEventListener('click', function (e) { if (e.target === bd) done(); });
    document.body.appendChild(bd);
  }
  /* ===== رقم الإصدار وإشعار التحديث: APP_VER هون لازم يطابق v بملف version.json لما نكون محدّثين ===== */
  var APP_VER=17, newVer = 0, verNote = '';
  /* ===== إشعارات التحديث على الهاتف (Web Push) ===== */
  var VAPID_PUB = 'BIAUW167c1XjVG40-CbjnLmFPtachT4pCEQNff42rlbBkfn3qlCBDYmn9HNDnxBLx0_HKkd1Ns0O9D1Ilpj8nGs';
  function b64u(s) { s = (s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/'); var r = atob(s), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function pushOk() { return remote && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && (location.protocol === 'https:' || location.hostname === 'localhost'); }
  function pushGet() { return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription().then(function (s) { return { reg: reg, sub: s }; }); }); }
  function pushToggle() {
    if (!pushOk()) { toast('جهازك أو متصفحك ما بيدعم الإشعارات. على الآيفون ثبّت التطبيق على الشاشة الرئيسية أول'); return; }
    pushGet().then(function (st) {
      if (st.sub) {
        var ep = st.sub.endpoint; return st.sub.unsubscribe().then(function () { rpc('drop_push', { p_endpoint: ep }).catch(function () {}); toast('انوقفت إشعارات التحديث'); });
      }
      return Notification.requestPermission().then(function (p) {
        if (p !== 'granted') { toast('ما انسمح بالإشعارات من إعدادات المتصفح'); return; }
        return st.reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) }).then(function (sub) {
          var j = sub.toJSON(), k = j.keys || {};
          return pushSync(sub).then(function () { toast('تمام، رح توصلك إشعار لما يكون في تحديث'); });
        });
      });
    }).catch(function () { toast('ما انفعّلت الإشعارات، جرّب بعدين'); }).then(function () { pushCheck(); });
  }
  var pushOn = false, pushKnown = false;
  function pushCheck() { if (!pushOk()) return; pushGet().then(function (st) { pushOn = !!(st.sub && Notification.permission === 'granted'); pushKnown = true; pushSyncMaybe(); if (cur === 'more') renderMore(); renderPushAsk(); }).catch(function () {}); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  (function () { lsSet('dk_opens', String((parseInt(lsGet('dk_opens'), 10) || 0) + 1)); })();
  function renderPushAsk() {
    var b = $('pushAsk'); if (!b) return; b.textContent = '';
    var opens = parseInt(lsGet('dk_opens'), 10) || 0, dis = parseInt(lsGet('dk_pushx'), 10) || 0;
    var show = pushOk() && pushKnown && !pushOn && Notification.permission !== 'denied' && opens >= 3 && Date.now() - dis > 7 * 86400000;
    if (!show) { b.hidden = true; return; }
    b.hidden = false;
    var t = h('div', 'pt'); t.appendChild(h('b', null, '🔔 خلّيك أول من يعرف بالتحديثات')); t.appendChild(h('small', null, 'فعّل الإشعارات ورح تنبّهك لما ينزل تحديث جديد لدربك، وبتحدّث بضغطة وحدة.'));
    var go1 = h('button', 'btn', 'فعّل الإشعارات'); go1.type = 'button'; go1.addEventListener('click', function () { pushToggle(); });
    var no = h('button', 'btn lite', 'مو هلق'); no.type = 'button'; no.addEventListener('click', function () { lsSet('dk_pushx', String(Date.now())); b.hidden = true; });
    var row = h('div', 'pr'); row.appendChild(go1); row.appendChild(no);
    b.appendChild(t); b.appendChild(row);
  }
  (function upParam() {
    if (!/[?&]upd=1/.test(location.search)) return;
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    ftimeout('version.json?n=' + Date.now(), null, 15000).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && typeof j.v === 'number' && j.v > APP_VER) applyUpd(); }).catch(function () {});
  })();
  function applyUpd() { location.href = location.pathname + '?u=' + Date.now(); }
  function showUpd() {
    var b = $('updBar'); if (!b) { b = h('div', 'updbar'); b.id = 'updBar'; document.body.appendChild(b); }
    b.textContent = ''; b.hidden = false;
    var t = h('button', 'updgo', 'في تحديث جديد لدربك (الإصدار ' + newVer + ') · تحديث الآن'); t.type = 'button'; t.onclick = applyUpd; b.appendChild(t);
    if (verNote) b.appendChild(h('span', 'updnote', verNote));
    var x = h('button', 'updx', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'إغلاق'); x.onclick = function () { b.hidden = true; try { sessionStorage.setItem('dk_updx', newVer + ''); } catch (e) {} }; b.appendChild(x);
  }
  function chkVer(manual) {
    ftimeout('version.json?t=' + Math.floor(Date.now() / 600000), null, 15000).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || typeof j.v !== 'number') { if (manual) toast('تعذّر فحص التحديث، جرّب لاحقاً'); return; }
      if (j.v > APP_VER) {
        newVer = j.v; verNote = typeof j.notes === 'string' ? j.notes.slice(0, 120) : '';
        var dis = ''; try { dis = sessionStorage.getItem('dk_updx') || ''; } catch (e) {}
        if (manual || dis !== newVer + '') showUpd();
        if (cur === 'more') renderMore();
      } else if (manual) toast('أنت على آخر إصدار (' + APP_VER + ')');
    }).catch(function () { if (manual) toast('تعذّر فحص التحديث، تأكد من النت'); });
  }
  function renderMine() {
    var ul = $('mineList'); ul.textContent = '';
    var mr = reports.filter(function (r) { return isMine(r) && R[r.type]; }), mf = facs.filter(function (f) { return isMine(f) && F[f.kind]; });
    if (!mr.length && !mf.length) { ul.appendChild(h('li', 'empty', 'ما أضفت شي لسا. اضغط + تحت وأضف أول بلاغ.')); return; }
    function del(table, it, c) {
      var b = h('button', 'btn danger', 'احذف'); b.type = 'button'; var armed = false;
      b.addEventListener('click', function (e) { e.stopPropagation(); if (!armed) { armed = true; b.textContent = 'اضغط مرة تانية للحذف'; return; } deleteItem(table, it); });
      var row = h('div', 'row more'); row.appendChild(b); c.appendChild(row);
    }
    mr.sort(function (a, b) { return b.at - a.at; }).forEach(function (r) { var li = rcard(r), c = li.firstChild; del('reports', r, c); ul.appendChild(li); });
    mf.sort(function (a, b) { return b.at - a.at; }).forEach(function (f) {
      var c = h('div', 'rcard'); c.appendChild(circ(f.kind, F[f.kind].c)); var t = h('div'); t.appendChild(h('h3', null, f.name)); t.appendChild(h('p', 'meta', F[f.kind].n + ' · ' + placeLabel(f))); c.appendChild(t);
      del('facilities', f, c); var li = h('li'); li.appendChild(c); ul.appendChild(li);
    });
  }

  /* ===== بطاقة التفاصيل على الخريطة ===== */
  function voteRow(table, it) {
    var wrap = h('div', 'row'), mine = votes[it.id], isF = table === 'facilities';
    var y = h('button', 'btn', trText(isF ? 'معلومة صحيحة' : 'لسا موجود') + ' (' + it.yes + ')'), n = h('button', 'btn', trText(isF ? 'غير صحيحة' : 'ما عاد موجود') + ' (' + it.no + ')');
    y.type = n.type = 'button';
    if (mine) { y.disabled = n.disabled = true; (mine === 'y' ? y : n).classList.add('primary'); }
    y.addEventListener('click', function () { if (!votes[it.id] && canWrite()) { voteItem(table, it, true); toast('شكراً، تأكيدك بيساعد غيرك'); } });
    n.addEventListener('click', function () { if (!votes[it.id] && canWrite()) { voteItem(table, it, false); toast('شكراً'); } });
    wrap.appendChild(y); wrap.appendChild(n); return wrap;
  }
  function ownerRow(table, it) {
    var wrap = h('div', 'row');
    var ed = h('button', 'btn', 'عدّل التفاصيل'), del = h('button', 'btn danger', 'احذف'); ed.type = del.type = 'button'; var armed = false;
    ed.addEventListener('click', function () {
      var nameIn = null;
      if (table === 'facilities') { nameIn = h('input'); nameIn.type = 'text'; nameIn.maxLength = 80; nameIn.value = it.name || ''; nameIn.placeholder = 'اسم المرفق'; nameIn.setAttribute('aria-label', 'اسم المرفق'); }
      var ta = h('textarea'); ta.maxLength = 140; ta.value = it.note || '';
      var ok = h('button', 'btn primary', 'احفظ'); ok.type = 'button';
      var row = h('div', 'row'); row.appendChild(ok);
      if (nameIn) { wrap.replaceWith(nameIn); nameIn.after(ta); } else wrap.replaceWith(ta);
      ta.after(row);
      ok.addEventListener('click', function () {
        if (nameIn) { var nm = nameIn.value.trim().slice(0, 80); if (!nm) { toast('الاسم ما بيصير فاضي'); return; } if (nm !== it.name) editName(it, nm); }
        editNote(table, it, ta.value.trim().slice(0, 140)); toast('انحفظ التعديل');
      });
    });
    del.addEventListener('click', function () { if (!armed) { armed = true; del.textContent = 'اضغط مرة تانية للحذف'; return; } deleteItem(table, it); toast('انحذف'); });
    wrap.appendChild(ed); wrap.appendChild(del); return wrap;
  }
  /* ===== حالة المحروقات: بنزين / مازوت / غاز (متوفر أو غير متوفر) ===== */
  var FT = [['petrol', 'بنزين'], ['diesel', 'مازوت'], ['gas', 'غاز']], FTS = { fuel: FT, bakery: [['bread', 'الخبز']] }, fcache = {}, fuelSkip = false, svcFA = '';
  function hasStat(k) { return k === 'fuel' || k === 'bakery'; }
  var EXW = '⚠ دربك بيعرض موقع المكان بس، ما بيعرض أسعار صرف. تأكد من الجهة قبل أي تعامل.';
  function fuelLoad(ids, cb) {
    if (!remote) { cb(); return; }
    var need = ids.filter(function (i) { return !fcache[i] || Date.now() - fcache[i].t > 60000; });
    if (!need.length) { cb(); return; }
    var chunks = []; for (var i = 0; i < need.length; i += 50) chunks.push(need.slice(i, i + 50));
    Promise.all(chunks.map(function (c) {
      return rpc('fuel_status', { p_ids: c }).then(function (rows) {
        c.forEach(function (id) { fcache[id] = { t: Date.now(), d: {} }; });
        (rows || []).forEach(function (r) { if (fcache[r.station]) fcache[r.station].d[r.ftype] = { a: r.avail, at: Number(r.at), n: r.n }; });
      });
    })).then(function () { cb(); }, function () { cb(); });
  }
  function fuelChips(id, withTime, kind) {
    var FX = FTS[kind || 'fuel'], box = h('div', 'fchips'), d = (fcache[id] && fcache[id].d) || {}, any = false;
    FX.forEach(function (f) {
      var s = d[f[0]], c = h('span', 'fchip ' + (s ? (s.a ? 'ok' : 'bad') : 'unk'));
      c.textContent = f[1] + ': ' + (s ? (s.a ? 'متوفر ✓' : 'غير متوفر ✕') : 'ما في معلومة');
      if (s) any = true; box.appendChild(c);
    });
    if (withTime && any) {
      var t = 0, n = 0; FX.forEach(function (f) { var s = d[f[0]]; if (s) { t = Math.max(t, s.at); n = Math.max(n, s.n); } });
      box.appendChild(h('span', 'fnote', 'آخر تحديث ' + ago(t) + (n > 1 ? ' · أكّده ' + n : '')));
    } else if (withTime) box.appendChild(h('span', 'fnote', kind === 'bakery' ? 'ما حدا حدّث حالة هاد الفرن بآخر 12 ساعة' : 'ما حدا حدّث حالة هاي الكازية بآخر 12 ساعة'));
    return box;
  }
  function fuelReportBox(it) {
    var bk = it.kind === 'bakery', FX = FTS[bk ? 'bakery' : 'fuel'], box = h('div', 'fbox'), sel = {}, btns = [];
    box.appendChild(h('h4', null, bk ? 'هل الخبز متوفر هلأ؟ حدّث الحالة' : 'شو الوضع هلأ؟ حدّث الحالة'));
    FX.forEach(function (f) {
      var row = h('div', 'frow'); row.appendChild(h('span', 'fl', f[1]));
      [[true, 'متوفر', 'ok'], [false, 'غير متوفر', 'bad']].forEach(function (o) {
        var b = h('button', 'fb ' + o[2], o[1]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () { var was = sel[f[0]] === o[0]; delete sel[f[0]]; if (!was) sel[f[0]] = o[0]; btns.forEach(function (x) { x.b.setAttribute('aria-pressed', sel[x.f] === x.v ? 'true' : 'false'); }); });
        btns.push({ b: b, f: f[0], v: o[0] }); row.appendChild(b);
      });
      box.appendChild(row);
    });
    var send = h('button', 'btn blue', 'أرسل التحديث'); send.type = 'button';
    send.addEventListener('click', function () {
      if (!canWrite()) return;
      if (!Object.keys(sel).length) { toast('اختار حالة وحدة على الأقل'); return; }
      if (!navigator.geolocation) { toast('المتصفح ما بيدعم تحديد الموقع'); return; }
      toast(bk ? 'عم نتأكد إنك قريب من الفرن…' : 'عم نتأكد إنك قريب من الكازية…'); send.disabled = true;
      navigator.geolocation.getCurrentPosition(function (p) {
        function v(k) { return sel[k] == null ? null : sel[k]; }
        (bk ? rpc('report_bread', { p_station: it.id, p_lat: it.lat, p_lon: it.lon, p_ulat: p.coords.latitude, p_ulon: p.coords.longitude, p_avail: v('bread') })
          : rpc('report_fuel', { p_station: it.id, p_lat: it.lat, p_lon: it.lon, p_ulat: p.coords.latitude, p_ulon: p.coords.longitude, p_petrol: v('petrol'), p_diesel: v('diesel'), p_gas: v('gas') }))
          .then(function () { delete fcache[it.id]; toast('شكراً! انحفظت المعلومة'); if (selected && selected.id === it.id) renderDetail(); })
          .catch(function (e) { send.disabled = false; toast(errMsg(e)); });
      }, function () { send.disabled = false; toast(bk ? 'فعّل صلاحية الموقع لنتأكد إنك قريب من الفرن' : 'فعّل صلاحية الموقع لنتأكد إنك قريب من الكازية'); }, { enableHighAccuracy: true, timeout: 12000 });
    });
    box.appendChild(send);
    box.appendChild(h('p', 'meta', bk ? 'بس يلي بكون قريب من الفرن (أقل من 1.5 كم) بيقدر يحدّث حالته.' : 'بس يلي بكون قريب من الكازية (أقل من 1.5 كم) بيقدر يحدّث حالتها.'));
    return box;
  }

  /* ===== أوقات الدوام + المناوبة ===== */
  var DAYN = { ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
  var DAYORD = [6, 0, 1, 2, 3, 4, 5];
  function dayName(i) { return DAYN[LANG === 'en' ? 'en' : 'ar'][i]; }
  function fmtT(m) { var hh = Math.floor(m / 60) % 24, mm = m % 60, en = LANG === 'en'; return (hh % 12 || 12) + ':' + (mm < 10 ? '0' : '') + mm + ' ' + (hh < 12 ? (en ? 'AM' : 'ص') : (en ? 'PM' : 'م')); }
  function toMin(t) { var x = /^(\d{1,2}):(\d\d)$/.exec(t); return x ? (+x[1]) * 60 + (+x[2]) : null; }
  /* صيغتنا: "1111111|09:00-21:00" أو "|24h" (الأحرف بترتيب getDay: أحد..سبت) */
  function parseOwn(str) {
    var m = /^([01]{7})\|(24h|(\d\d:\d\d)-(\d\d:\d\d))$/.exec(str || ''); if (!m) return null;
    var d = []; for (var i = 0; i < 7; i++) d.push(m[1].charAt(i) === '1');
    if (m[2] === '24h') return { d: d, h24: true };
    var a = toMin(m[3]), b = toMin(m[4]); return a == null || b == null ? null : { d: d, from: a, to: b };
  }
  /* opening_hours من OSM: بنفهم بس الأشكال البسيطة (24/7 أو قاعدة وحدة)، غير هيك بنعرض النص كما هو */
  var OD = { Su: 0, Mo: 1, Tu: 2, We: 3, Th: 4, Fr: 5, Sa: 6 };
  function parseOsmH(str) {
    str = String(str || '').trim(); if (!str) return null;
    if (/^24\/7$/i.test(str)) return { d: [1, 1, 1, 1, 1, 1, 1].map(Boolean), h24: true };
    if (str.indexOf(';') > -1) return null;
    var m = /^(?:([A-Za-z]{2}(?:\s*[-,]\s*[A-Za-z]{2})*)\s+)?(\d{1,2}:\d\d)\s*-\s*(\d{1,2}:\d\d)$/.exec(str); if (!m) return null;
    var d = [0, 0, 0, 0, 0, 0, 0].map(Boolean);
    if (!m[1]) d = d.map(function () { return true; });
    else {
      var ok = true;
      m[1].split(',').forEach(function (part) {
        var r = part.split('-').map(function (x) { return OD[x.trim().charAt(0).toUpperCase() + x.trim().charAt(1).toLowerCase()]; });
        if (r.some(function (x) { return x == null; })) { ok = false; return; }
        if (r.length === 1) d[r[0]] = true; else { var i = r[0], g = 0; while (g++ < 8) { d[i] = true; if (i === r[1]) break; i = (i + 1) % 7; } }
      });
      if (!ok) return null;
    }
    var a = toMin(m[2]), b = toMin(m[3]); if (a == null || b == null) return null;
    if (a === 0 && (b === 1439 || b === 0)) return { d: d, h24: true };
    return { d: d, from: a, to: b };
  }
  function schedOf(it) { return it.hours ? parseOwn(it.hours) : (it.hrs ? parseOsmH(it.hrs) : null); }
  function damNow() {
    try {
      var P = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Damascus', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), o = {};
      P.forEach(function (x) { o[x.type] = x.value; });
      return { d: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday], m: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) { var t = new Date(Date.now() + 3 * 3600000); return { d: t.getUTCDay(), m: t.getUTCHours() * 60 + t.getUTCMinutes() }; }
  }
  function openNow(sc, now) {
    now = now || damNow(); var en = LANG === 'en', d = now.d, m = now.m, open = false, until = null;
    if (sc.h24) { open = !!sc.d[d]; }
    else if (sc.from < sc.to) { open = !!sc.d[d] && m >= sc.from && m < sc.to; if (open) until = sc.to; }
    else if (sc.from > sc.to) { if (sc.d[d] && m >= sc.from) { open = true; until = sc.to; } else if (sc.d[(d + 6) % 7] && m < sc.to) { open = true; until = sc.to; } }
    if (open) return { open: true, text: sc.h24 ? (en ? 'Open 24 hours' : 'مفتوح 24 ساعة') : (en ? 'Closes at ' : 'يسكّر الساعة ') + fmtT(until) };
    for (var k = 0; k < 8; k++) {
      var dd = (d + k) % 7; if (!sc.d[dd]) continue;
      var st = sc.h24 ? 0 : sc.from; if (k === 0 && m >= st && !sc.h24) continue; if (k === 0 && sc.h24) continue;
      var when = k === 0 ? (en ? 'today' : 'اليوم') : k === 1 ? (en ? 'tomorrow' : 'بكرا') : dayName(dd);
      return { open: false, text: (en ? 'Opens ' : 'بيفتح ') + when + ' ' + (en ? 'at ' : 'الساعة ') + fmtT(st) };
    }
    return { open: false, text: '' };
  }
  function schedSummary(sc) {
    var en = LANG === 'en', on = sc.d.filter(Boolean).length, days;
    if (on === 7) days = en ? 'Every day' : 'كل الأيام';
    else days = DAYORD.filter(function (i) { return sc.d[i]; }).map(dayName).join(en ? ', ' : '، ');
    return days + ' · ' + (sc.h24 ? (en ? '24 hours' : '24 ساعة') : fmtT(sc.from) + ' – ' + fmtT(sc.to));
  }
  function hoursEl(sc, compact) {
    var on = openNow(sc), box = h('div', 'hrs');
    var b = h('span', 'hb ' + (on.open ? 'op' : 'cl'), on.open ? (LANG === 'en' ? 'Open now' : 'مفتوح هلأ') : (LANG === 'en' ? 'Closed now' : 'مسكّر هلأ'));
    box.appendChild(b); if (on.text) box.appendChild(h('span', 'hn', on.text));
    if (!compact) box.appendChild(h('div', 'hs', '🕒 ' + schedSummary(sc)));
    return box;
  }
  function dutyChip(s) {
    var en = LANG === 'en';
    return h('span', 'fchip ' + (s ? (s.a ? 'duty' : 'bad') : 'unk'), s ? (s.a ? (en ? '🌙 On duty today' : '🌙 مناوبة اليوم') : (en ? 'Not on duty' : 'مو مناوبة')) : (en ? 'No duty info' : 'ما في معلومة عن المناوبة'));
  }
  function dutyBox(it) {
    var box = h('div', 'fbox'), st = h('div', 'fstat'); box.appendChild(h('h4', null, 'مناوبة الصيدلية')); box.appendChild(st);
    fuelLoad([it.id], function () {
      var s = fcache[it.id] && fcache[it.id].d.duty; st.textContent = ''; st.appendChild(dutyChip(s));
      if (s) st.appendChild(h('span', 'fnote', 'آخر تحديث ' + ago(s.at) + (s.n > 1 ? ' · أكّده ' + s.n : '')));
    });
    var row = h('div', 'row');
    [[true, 'مناوبة اليوم'], [false, 'مو مناوبة']].forEach(function (o) {
      var b = h('button', 'btn' + (o[0] ? ' blue' : ''), o[1]); b.type = 'button';
      b.addEventListener('click', function () {
        if (!canWrite()) return; b.disabled = true;
        rpc('report_duty', { p_station: it.id, p_lat: it.lat, p_lon: it.lon, p_avail: o[0] })
          .then(function () { delete fcache[it.id]; toast('شكراً! انحفظت المعلومة'); if (selected && selected.id === it.id) renderDetail(); })
          .catch(function (e) { b.disabled = false; toast(errMsg(e)); });
      });
      row.appendChild(b);
    });
    box.appendChild(row);
    box.appendChild(h('p', 'meta', 'أي مستخدم مسجّل بيقدر يحدّث المناوبة من أي مكان، وبتبين للجميع. الحالة بتبقى 24 ساعة.'));
    return box;
  }

  /* ===== معلومات المكان من OSM + تاريخ آخر تعديل ===== */
  function osmInfo(it, compact) {
    if (it.cur) return curInfo(it);
    var box = h('div', 'oinfo');
    function row(k, label, val, href) {
      var d = h('div', 'orow'); d.innerHTML = svg(k, 'currentColor', 17);
      var sp = h('span'); if (label) sp.appendChild(document.createTextNode(label + ': '));
      if (href) { var a = h('a', null, val); a.href = href; if (/^tel:/.test(href)) { a.dir = 'ltr'; a.style.unicodeBidi = 'isolate'; } if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } sp.appendChild(a); } else sp.appendChild(document.createTextNode(val));
      d.appendChild(sp); box.appendChild(d);
    }
    if (it.addr) row('map', 'العنوان', it.addr);
    if (it.ph) row('phone', 'الهاتف', it.ph, 'tel:' + it.ph);
    if (it.hrs) { var hsc = parseOsmH(it.hrs); if (hsc) box.appendChild(hoursEl(hsc, compact)); else row('clock', 'الدوام', it.hrs); }
    if (it.em && it.kind === 'hospital') row('hospital', '', 'قسم إسعاف متوفر');
    if (!compact && it.op) row('user', 'الجهة', it.op);
    if (!compact && it.web) row('globe', 'الموقع', it.web.replace(/^https?:\/\//, '').slice(0, 40), it.web);
    var src = h('p', 'osmsrc'); src.appendChild(document.createTextNode('المصدر: OpenStreetMap' + (it.ts ? ' · آخر تعديل على السجل: ' + fmtDate(it.ts) : '')));
    if (it.ts && Date.now() - it.ts > STALE_MS) src.appendChild(h('span', 'stale', 'معلومات قد تكون قديمة، تحقق قبل ما تروح'));
    box.appendChild(src);
    return box;
  }
  function renderDetail() {
    var box = $('detail'), it = findSel(), t = selected && selected.t;
    var okR = it && t === 'reports' && live(it), okF = it && t === 'facilities' && facOk(it), okO = it && t === 'osm';
    if (!okR && !okF && !okO) { box.hidden = true; return; }
    var isR = t === 'reports', key = isR ? it.type : it.kind;
    box.textContent = ''; box.hidden = false;
    var x = h('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'إغلاق'); x.addEventListener('click', function () { selected = null; renderDetail(); });
    var title = h('h3'); title.innerHTML = (window.ic3d && ic3d(key, 38)) || svg(key, 'var(--c-' + key + ')', 26); title.appendChild(document.createTextNode(isR ? (it.road ? trText(R[key].n) + ' · ' + it.road : R[key].n) : (it.name || F[key].n))); if (isR ? it.road : it.name) title.setAttribute('data-nt', '1');
    box.appendChild(x); box.appendChild(title);
    var tags = h('div', 'tags');
    if (!isR) tags.appendChild(h('span', 'tag', it.sub || F[key].n));
    tags.appendChild(h('span', 'tag', '📍 ' + (it.city || placeLabel(it))));
    if (okO && it.cur) tags.appendChild(h('span', 'tag cst ' + (CST[it.st] || CST.open)[1], (CST[it.st] || CST.open)[0]));
    else if (okO) tags.appendChild(h('span', 'tag osm', 'من OpenStreetMap'));
    if (okO && it.ts && it.ts >= Date.parse('2025-01-01')) tags.appendChild(h('span', 'tag new', 'محدّث ' + new Date(it.ts).getFullYear()));
    if (it.seed) tags.appendChild(h('span', 'tag warn', 'مثال للتجربة'));
    box.appendChild(tags);
    if (!isR && it.fuel) box.appendChild(h('p', null, (okO ? 'بيبيع (حسب OSM): ' : 'متوفر: ') + it.fuel.replace(/,/g, '،')));
    if (hasStat(key) && remote) { var fsb = h('div', 'fstat'); box.appendChild(fsb); fuelLoad([it.id], function () { if (selected && selected.id === it.id) { fsb.textContent = ''; fsb.appendChild(fuelChips(it.id, true, key)); } }); }
    var ph = isR ? getPhoto(it) : null;
    if (ph) { var im = h('img'); im.src = ph; im.alt = 'صورة'; box.appendChild(im); }
    else if (isR && it.has_photo) { loadPhoto(it, function () { if (selected && selected.id === it.id) renderDetail(); }); box.appendChild(h('p', 'meta', 'عم نحمّل الصورة…')); }
    if (it.note) box.appendChild(h('p', null, it.note));
    if (okO && it.cur) box.appendChild(osmInfo(it, false));
    else if (okO) { if (!it.fallback) box.appendChild(osmInfo(it, false)); box.appendChild(h('p', 'meta', 'ما في حالة لحظية (مفتوح/مسكّر) بهاي البيانات. إذا شفت المعلومة غلط، بلّغ عنها.')); }
    else box.appendChild(h('p', 'meta', isR ? ago(it.at) + ' · ' + left(it) : 'أضيف ' + ago(it.at)));
    if (!isR && it.hours) { var usc = parseOwn(it.hours); if (usc) box.appendChild(hoursEl(usc, false)); }
    var row = h('div', 'row'), g = h('button', 'btn blue', 'رسم المسار'); g.type = 'button'; g.addEventListener('click', function () { routeTo(it.lat, it.lon); });
    row.appendChild(g);
    if (okO && !it.fallback && !it.cur) { var a = h('a', 'btn', 'افتح على OSM'); a.href = 'https://www.openstreetmap.org/' + it.ot + '/' + it.oid; a.target = '_blank'; a.rel = 'noopener'; row.appendChild(a);
      var er = h('a', 'btn', 'بلّغ عن خطأ بالمعلومات'); er.href = 'https://www.openstreetmap.org/note/new#map=19/' + it.lat + '/' + it.lon; er.target = '_blank'; er.rel = 'noopener'; row.appendChild(er); }
    var phn = !isR && (it.ph || '').replace(/[^\d+]/g, '');
    if (phn) {
      var ca = h('a', 'btn', '📞 اتصال'); ca.href = 'tel:' + phn; row.appendChild(ca);
      var wd = phn.replace(/^\+/, '').replace(/^00/, ''); if (/^0\d{8,9}$/.test(wd)) wd = '963' + wd.slice(1);
      if (/^\d{9,15}$/.test(wd)) { var wa = h('a', 'btn', 'واتساب'); wa.href = 'https://wa.me/' + wd; wa.target = '_blank'; wa.rel = 'noopener'; row.appendChild(wa); }
    }
    var shb = h('button', 'btn', 'مشاركة'); shb.type = 'button';
    shb.addEventListener('click', function () { shareCard(itemCard(it, key, isR, t)); });
    row.appendChild(shb);
    box.appendChild(row);
    if (hasStat(key) && remote) box.appendChild(fuelReportBox(it));
    if (key === 'pharmacy' && remote && !it.fallback && !it.cur) box.appendChild(dutyBox(it));
    if (key === 'exchange') box.appendChild(h('p', 'warnbox', EXW));
    if (!okO) {
      if (isMine(it)) { box.appendChild(h('p', 'meta', 'هاي إضافتك. غيرك بيأكّدها أو بينفيها.')); box.appendChild(ownerRow(t, it)); }
      else {
        box.appendChild(voteRow(t, it));
        if (!it.seed) { var fl = h('button', 'btn flag', 'بلّغ عن محتوى مسيء أو وهمي'); fl.type = 'button'; var fa = false;
          fl.addEventListener('click', function () { if (!canWrite()) return; if (!fa) { fa = true; fl.textContent = 'اضغط مرة تانية لتأكيد الإبلاغ'; return; } flagItem(t, it); }); box.appendChild(fl); }
      }
    }
  }

  /* ===== مسار حقيقي عبر الشوارع (OSRM) ===== */
  var me = null;
  function clearRoute() { if (routeLine) { map.removeLayer(routeLine); routeLine = null; } $('route').hidden = true; }
  function routeTo(lat, lon) {
    function run() {
      var url = 'https://router.project-osrm.org/route/v1/driving/' + me.lon + ',' + me.lat + ';' + lon + ',' + lat + '?overview=full&geometries=geojson';
      ftimeout(url, null, 15000).then(function (r) { return r.json(); }).then(function (j) {
        if (!j.routes || !j.routes.length) throw 0;
        var rt = j.routes[0]; clearRoute();
        routeLine = L.polyline(rt.geometry.coordinates.map(function (c) { return [c[1], c[0]]; }), { color: '#1565c0', weight: 6, opacity: .88 }).addTo(map);
        map.fitBounds(routeLine.getBounds(), { paddingTopLeft: [30, 130], paddingBottomRight: [30, 190] });
        var km = (rt.distance / 1000).toFixed(1), min = Math.max(1, Math.round(rt.duration / 60));
        $('routeTxt').textContent = km + ' كم · حوالي ' + (min >= 60 ? Math.floor(min / 60) + ' س و ' + (min % 60) + ' د' : min + ' دقيقة');
        $('route').hidden = false; selected = null; renderDetail();
      }).catch(function () { toast('ما قدرنا نحسب المسار الحين، جرّب بعد شوي'); });
    }
    go('map');
    if (me) { run(); return; }
    if (!navigator.geolocation) { toast('المتصفح ما بيدعم تحديد الموقع'); return; }
    navigator.geolocation.getCurrentPosition(function (p) { me = { lat: p.coords.latitude, lon: p.coords.longitude }; drawMe(); run(); }, function () { toast('فعّل صلاحية الموقع لرسم المسار'); }, { enableHighAccuracy: true, timeout: 12000 });
  }
  $('routeX').addEventListener('click', clearRoute);
  function drawMe() {
    if (!me) return;
    if (!meMarker) meMarker = L.marker([me.lat, me.lon], { icon: L.divIcon({ className: '', iconSize: [18, 18], iconAnchor: [9, 9], html: '<div class="me"></div>' }), interactive: false, zIndexOffset: 900 }).addTo(map);
    else meMarker.setLatLng([me.lat, me.lon]);
  }

  /* ===== وضع القيادة: تنبيه صوتي على بعد 1 كم ===== */
  var watchId = null, wake = null, alerted = {}, abTimer;
  function speak(text) {
    try { if (!settings.voice || !('speechSynthesis' in window)) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(trText(text)); u.lang = LANG === 'en' ? 'en-US' : 'ar-SA'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {}
  }
  function fireAlert(r, d) {
    var d1 = d >= 950 ? '1 كم' : (Math.max(100, Math.round(d / 100) * 100)) + ' متر';
    var txt = R[r.type].say + ' أمامك على بعد ' + d1;
    $('alertTxt').textContent = txt; $('alertb').hidden = false;
    $('alertb').onclick = function () { $('alertb').hidden = true; openOnMap(r.lat, r.lon, 'reports', r.id, 16); };
    clearTimeout(abTimer); abTimer = setTimeout(function () { $('alertb').hidden = true; }, 12000);
    speak('انتبه! خطر أمامك. ' + txt);
    try { if (settings.vib && navigator.vibrate) navigator.vibrate([300, 120, 300, 120, 300]); } catch (e) {}
  }
  function checkHazards() {
    if (!me) return;
    var best = null;
    reports.forEach(function (r) {
      if (!R[r.type] || !R[r.type].alert || !live(r)) return;
      var d = dist(me, r); if (d > 1000) return;
      if (alerted[r.id] && Date.now() - alerted[r.id] < 600000) return;
      if (me.hd != null && !isNaN(me.hd) && (me.sp || 0) > 2) {
        var diff = Math.abs(((bearing(me, r) - me.hd + 540) % 360) - 180);
        if (diff > 75) return;
      }
      if (!best || d < best.d) best = { r: r, d: d };
    });
    if (best) { alerted[best.r.id] = Date.now(); fireAlert(best.r, best.d); }
  }
  function onPos(p) { me = { lat: p.coords.latitude, lon: p.coords.longitude, hd: p.coords.heading, sp: p.coords.speed }; drawMe(); checkHazards(); }
  function setDrive(on) { $('bDrive').setAttribute('aria-pressed', on ? 'true' : 'false'); $('driveTxt').textContent = on ? 'القيادة: شغّال' : 'وضع القيادة'; }
  function startDrive() {
    if (!navigator.geolocation) { toast('المتصفح ما بيدعم تحديد الموقع'); return; }
    speak(' ');
    watchId = navigator.geolocation.watchPosition(onPos, function () { toast('ما قدرنا نوصل لموقعك، فعّل الصلاحية'); stopDrive(); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
    try { navigator.wakeLock.request('screen').then(function (l) { wake = l; }, function () {}); } catch (e) {}
    setDrive(true); toast('وضع القيادة شغّال. خلّي التطبيق مفتوح والشاشة مضوية');
  }
  function stopDrive() {
    if (watchId != null) navigator.geolocation.clearWatch(watchId); watchId = null;
    try { if (wake) wake.release(); } catch (e) {} wake = null; setDrive(false);
  }
  $('bDrive').addEventListener('click', function () { if (watchId == null) startDrive(); else stopDrive(); });
  $('testAlert').addEventListener('click', function () {
    hideSheets();
    var r = reports.filter(function (x) { return live(x) && R[x.type].alert; })[0];
    if (!r) { toast('ما في أخطار فعّالة لتجربتها'); return; }
    speak(' '); fireAlert(r, 1000);
  });
  $('clearSeed').addEventListener('click', function () { reports = reports.filter(function (r) { return !r.seed; }); persist(); selected = null; renderAll(); toast('انمسحت البلاغات التجريبية'); });

  /* ===== فلاتر الخريطة والطبقات ===== */
  function setMode(m) {
    mode = m;
    Object.keys(vis).forEach(function (k) { vis[k] = m === 'all' || (m === 'haz' ? !!((R[k] && R[k].alert) || k === 'wx') : m === 'fac' ? !!F[k] : vis[k]); });
    renderChips(); drawPins(); refreshO();
  }
  function renderChips() {
    var box = $('chips'); box.textContent = '';
    [['all', 'الكل'], ['haz', 'مخاطر الطريق'], ['fac', 'الخدمات']].forEach(function (c) {
      var b = h('button', 'chip', c[1]); b.type = 'button'; b.setAttribute('aria-pressed', mode === c[0] ? 'true' : 'false');
      b.addEventListener('click', function () { selected = null; renderDetail(); setMode(c[0]); }); box.appendChild(b);
    });
  }
  function countKind(k) { var n = 0; Object.keys(osm).forEach(function (id) { if (osm[id].kind === k && !oldO(osm[id])) n++; }); facs.forEach(function (f) { if (f.kind === k && facOk(f)) n++; }); return n; }
  function renderLayers() {
    var box = $('layList'); box.textContent = '';
    function group(title, obj, withCount) {
      box.appendChild(h('b', null, title));
      Object.keys(obj).forEach(function (k) {
        if (k === 'radar' || k === 'fire') return;
        var l = h('label'), cb = h('input'); cb.type = 'checkbox'; cb.checked = !!vis[k];
        var sw = h('span', 'sw'); sw.style.background = obj[k].c;
        cb.addEventListener('change', function () { vis[k] = cb.checked; if (k === 'checkpoint') vis.radar = cb.checked; if (k === 'ambulance') vis.fire = cb.checked; mode = 'custom'; renderChips(); drawPins(); refreshO(); });
        l.appendChild(cb); l.appendChild(sw); l.appendChild(document.createTextNode(obj[k].n));
        if (withCount) l.appendChild(h('span', 'cnt', String(countKind(k))));
        box.appendChild(l);
      });
    }
    group('بلاغات المستخدمين', R, false); group('الخدمات', F, true);
    box.appendChild(h('b', null, 'الطقس'));
    var l = h('label'), cb = h('input'); cb.type = 'checkbox'; cb.checked = !!vis.wx; var sw = h('span', 'sw'); sw.style.background = '#0b6e99';
    cb.addEventListener('change', function () { vis.wx = cb.checked; mode = 'custom'; renderChips(); drawWx(); });
    l.appendChild(cb); l.appendChild(sw); l.appendChild(document.createTextNode('تنبيهات الطقس (ضباب، مطر، جليد)')); box.appendChild(l);
  }
  $('bLay').addEventListener('click', function () { renderLayers(); showSheet('laySheet'); });

  /* ===== نافذة الإضافة: 1 النوع، 2 الموقع، 3 التفاصيل ===== */
  var addMode = 'report', autoKind = false, chosen = null, photoData = null, addLoc = null, picking = false;
  function inSyria(ll) { return ll.lat > 32 && ll.lat < 37.5 && ll.lng > 35.5 && ll.lng < 42.5 && inPoly(ll.lat, ll.lng); }
  function showSheet(id) { $('scrim').hidden = false; $(id).hidden = false; }
  function hideSheets() { ['scrim', 'sheet', 'laySheet', 'infoSheet'].forEach(function (id) { $(id).hidden = true; }); }
  function resetForm() {
    chosen = null; photoData = null; addLoc = null; shopSub = '';
    $('fnote').value = ''; $('fname').value = ''; $('fphoto').value = ''; $('fprev').hidden = true; $('fpickLbl').textContent = 'إرفاق صورة (اختياري)';
    document.querySelectorAll('input[name="fuel"]').forEach(function (c) { c.checked = false; });
    resetHours(); dupForce = false; $('dupBox').hidden = true;
  }
  var dupForce = false;
  function showDup(dp) {
    var b = $('dupBox'); b.textContent = ''; b.hidden = false;
    var nm = dp ? (dp.p.name || F[dp.p.kind].n) : '';
    var dpp = h('p', null, LANG === 'en' ? (dp ? 'A place with the same name is nearby: "' + nm + '" (' + Math.round(dp.d) + ' m away). Is it the same one?' : 'A place with the same name is nearby. Is it the same one?') : (dp ? 'في مكان بنفس الاسم قريب منك: «' + nm + '» (على بعد ' + Math.round(dp.d) + ' م). هو نفسه؟' : 'في مكان بنفس الاسم قريب منك. هو نفسه؟')); dpp.setAttribute('data-nt', '1'); b.appendChild(dpp);
    var r = h('div', 'row');
    var same = h('button', 'btn', 'هو نفسه، ما بضيف'); same.type = 'button';
    same.addEventListener('click', function () { b.hidden = true; if (dp) { hideSheets(); resetForm(); var t = dp.p.id && facs.indexOf(dp.p) > -1 ? 'facilities' : 'osm'; openOnMap(dp.p.lat, dp.p.lon, t, dp.p.id, 17); } else { toast('ما انضاف، ابحث عنه بالقرب منك'); } });
    var other = h('button', 'btn primary', 'لا، هو مكان تاني، ضيفه'); other.type = 'button';
    other.addEventListener('click', function () { dupForce = true; b.hidden = true; $('fsend').click(); });
    r.appendChild(same); r.appendChild(other); b.appendChild(r);
    b.scrollIntoView({ block: 'nearest' });
  }
  var hDays = [true, true, true, true, true, true, true];
  function buildHDays() {
    var box = $('hdays'); box.textContent = '';
    DAYORD.forEach(function (i) {
      var b = h('button', null, dayName(i)); b.type = 'button'; b.setAttribute('aria-pressed', hDays[i] ? 'true' : 'false');
      b.addEventListener('click', function () { hDays[i] = !hDays[i]; b.setAttribute('aria-pressed', hDays[i] ? 'true' : 'false'); }); box.appendChild(b);
    });
  }
  function resetHours() {
    hDays = [true, true, true, true, true, true, true]; $('hon').checked = false; $('h24').checked = false; $('fduty').checked = false;
    $('hfrom').value = '09:00'; $('hto').value = '21:00'; $('hbody').hidden = true; $('htimes').hidden = false; buildHDays();
  }
  function getHours() {
    if (!$('hon').checked) return '';
    var mask = hDays.map(function (x) { return x ? '1' : '0'; }).join('');
    if (mask.indexOf('1') < 0) return null;
    if ($('h24').checked) return mask + '|24h';
    var a = $('hfrom').value, b = $('hto').value; if (!/^\d\d:\d\d$/.test(a) || !/^\d\d:\d\d$/.test(b) || a === b) return null;
    return mask + '|' + a + '-' + b;
  }
  $('hon').addEventListener('change', function () { $('hbody').hidden = !$('hon').checked; });
  $('h24').addEventListener('change', function () { $('htimes').hidden = $('h24').checked; });
  buildHDays();
  function cancelAdd() { hideSheets(); resetForm(); }
  function buildTypes() {
    var box = $('ftypes'); box.textContent = '';
    var obj = addMode === 'report' ? R : F;
    Object.keys(obj).forEach(function (k) {
      if (addMode === 'facility' && !F[k].add) return;
      if (addMode === 'report' && k === 'radar') return;
      var b = h('button'); b.type = 'button'; b.setAttribute('aria-pressed', chosen === k ? 'true' : 'false'); b.innerHTML = (window.ic3d && ic3d(k, 44)) || svg(k, obj[k].c, 26); b.appendChild(document.createTextNode(obj[k].n)); kcol(b, obj[k].c);
      b.addEventListener('click', function () { chosen = k; autoKind = false; buildTypes(); $('fuelWrap').hidden = !(addMode === 'facility' && k === 'fuel'); updateSend(); });
      box.appendChild(b);
    });
    var isR = addMode === 'report';
    $('typeLbl').textContent = isR ? '1. شو صاير؟' : '1. شو نوع المرفق؟';
    $('ftitle').textContent = isR ? 'إرسال بلاغ' : 'إضافة مرفق أو خدمة';
    $('fsub').textContent = isR ? 'شارك ما تراه على الطريق' : 'أضف مكان مفيد للناس';
    $('fnameLbl').firstChild.nodeValue = isR ? 'اسم الطريق (اختياري)' : 'اسم المرفق (مطلوب)';
    var PHN = { fuel: 'مثال: كازية المزة', hospital: 'مثال: مشفى المواساة', pharmacy: 'مثال: صيدلية الشفاء', restaurant: 'مثال: مطعم الشلال', rest: 'مثال: استراحة الأمل', bakery: 'مثال: فرن الغوطة', exchange: 'مثال: مكتب الشام للصرافة', hotel: 'مثال: فندق الأمويين', police: 'مثال: مخفر الميدان', ambulance: 'مثال: مركز إسعاف المزة', municipality: 'مثال: بلدية المزة', registry: 'مثال: دائرة نفوس الميدان', airport: 'مثال: مطار دمشق الدولي', crossing: 'مثال: معبر نصيب – جابر', market: 'مثال: ماركت الأمين', shop: 'مثال: ملحمة أبو أحمد' };
    var PHT = { fuel: 'ساعات الدوام أو أقرب معلم', pharmacy: 'ساعات الدوام أو أقرب معلم', hospital: 'الأقسام المتوفرة أو أقرب معلم', restaurant: 'نوع الأكل، الدوام، أو أقرب معلم', bakery: 'أوقات الخبز أو أقرب معلم', exchange: 'ساعات الدوام أو أقرب معلم', hotel: 'عدد النجوم أو أقرب معلم', police: 'أقرب معلم', ambulance: 'رقم الطوارئ أو أقرب معلم', municipality: 'ساعات الدوام أو أقرب معلم', registry: 'ساعات الدوام أو أقرب معلم', airport: 'الرمز أو أقرب معلم', rest: 'الخدمات المتوفرة أو أقرب معلم', crossing: 'الدوام والحالة (مفتوح/مغلق)', market: 'ساعات الدوام أو أقرب معلم', shop: 'ساعات الدوام أو أقرب معلم' };
    $('fname').placeholder = isR ? 'مثال: أوتوستراد المزة' : (PHN[chosen] || 'اكتب اسم المكان');
    $('photoWrap').hidden = !isR; $('hoursWrap').hidden = isR; $('dutyRow').hidden = !(!isR && chosen === 'pharmacy');
    $('fsend').textContent = isR ? 'أرسل البلاغ' : 'أضف المرفق';
    $('fhint').textContent = isR ? 'البلاغ مجهول. الموقع بينقرّب لحوالي 100 متر، والصورة بتنعاد كتابتها فبتنحذف منها بيانات الكاميرا والموقع.' : 'المرفق بيظهر للجميع فوراً بموقعه الدقيق. إذا المعلومة غلط، الناس بيقدروا يبلّغوا عنها.';
    $('fnote').placeholder = isR ? 'أضف تفاصيل تساعد الآخرين…' : (PHT[chosen] || 'ساعات الدوام أو أقرب معلم');
    updateSend();
  }
  var shopSub = '';
  function buildShop() {
    var box = $('shopChips'); if (!box) return; box.textContent = '';
    ['ملحمة', 'حلويات', 'ألبسة', 'أدوات منزلية', 'إلكترونيات', 'غير ذلك'].forEach(function (t) { var b = h('button', 'chip', t); b.type = 'button'; b.setAttribute('aria-pressed', shopSub === t ? 'true' : 'false'); b.addEventListener('click', function () { shopSub = shopSub === t ? '' : t; buildShop(); }); box.appendChild(b); });
  }
  function updateSend() {
    var sw = $('shopWrap'); if (sw) { var on = addMode === 'facility' && chosen === 'shop'; if (on && sw.hidden) buildShop(); sw.hidden = !on; }
    var why = !chosen ? 'اختر ' + (addMode === 'report' ? 'نوع البلاغ' : 'نوع المرفق') + ' أول شي' : !addLoc ? 'حدد الموقع (موقعي الحالي أو على الخريطة)' : (addMode === 'facility' && !$('fname').value.trim()) ? 'اكتب اسم المرفق' : '';
    $('fsend').disabled = !!why; $('fwhy').textContent = why;
  }
  function setLocUi(state, txt) { var s = $('locSt'); s.className = 'st ' + (state || ''); s.textContent = txt; }
  function setAddLoc(ll, how) {
    if (!inSyria(ll)) { addLoc = null; setLocUi('err', 'الموقع خارج سوريا. حدد موقع تاني.'); updateSend(); return; }
    addLoc = { lat: ll.lat, lng: ll.lng }; setLocUi('ok', '✓ ' + placeLabel({ lat: ll.lat, lon: ll.lng }) + (how === 'gps' ? ' · موقعك الحالي' : ' · محدد على الخريطة')); updateSend();
  }
  function tryGps() {
    setLocUi('', 'عم نحدد موقعك…');
    if (!navigator.geolocation) { setLocUi('err', 'المتصفح ما بيدعم تحديد الموقع. حدد على الخريطة.'); return; }
    navigator.geolocation.getCurrentPosition(function (p) { me = { lat: p.coords.latitude, lon: p.coords.longitude }; drawMe(); setAddLoc({ lat: p.coords.latitude, lng: p.coords.longitude }, 'gps'); },
      function () { addLoc = null; setLocUi('err', 'تعذّر تحديد موقعك. فعّل الصلاحية أو حدد على الخريطة.'); updateSend(); }, { enableHighAccuracy: true, timeout: 10000 });
  }
  function openAdd(ll, how) {
    if (!canWrite()) return;
    buildTypes(); showSheet('sheet');
    if (ll) setAddLoc(ll, how); else if (!addLoc) { setLocUi('', 'عم نحدد موقعك…'); tryGps(); } else setAddLoc(addLoc, 'map');
  }
  $('bAdd').addEventListener('click', function () { openAdd(); });
  $('fx').addEventListener('click', cancelAdd);
  $('scrim').addEventListener('click', function () { if (!$('sheet').hidden) cancelAdd(); else hideSheets(); });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', hideSheets); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!$('sheet').hidden) cancelAdd(); else hideSheets(); } });
  $('locGps').addEventListener('click', tryGps);
  function guessKind(n) {   /* تصنيف تلقائي للمرفق من اسمه */
    n = String(n || '');
    var R2 = [[/صيدلي/, 'pharmacy'], [/مخبز|فرن|أفران|افران|معجنات|خبز/, 'bakery'], [/ماركت|سوبر ?ماركت|بقالة|خضار|فواكه|خضروات/, 'market'], [/ملحمة|لحوم|حلويات و|ألبسة|البسة|إلكترونيات|الكترونيات|أدوات منزلية/, 'shop'], [/صراف|صرافة|حوالات|تحويل أموال/, 'exchange'], [/مستشفى|مشفى|مستوصف|عيادة|مركز طبي|مركز صحي/, 'hospital'], [/كازية|محطة وقود|محروقات|بنزين|مازوت|غاز/, 'fuel'], [/مطعم|مقهى|كافي|شاورما|فلافل|مأكولات|حلويات|برغر|بيتزا/, 'restaurant'], [/استراحة|إستراحة/, 'rest'], [/فندق|نزل|بيت ضيافة|شقق|موتيل/, 'hotel'], [/مخفر|شرطة|أمن|مرور/, 'police'], [/إطفاء|اطفاء/, 'fire'], [/إسعاف|اسعاف/, 'ambulance'], [/بلدية/, 'municipality'], [/نفوس|سجل مدني/, 'registry']];
    for (var i = 0; i < R2.length; i++) if (R2[i][0].test(n)) return R2[i][1];
    return null;
  }
  $('fname').addEventListener('input', function () {
    if (addMode === 'facility') { var g = guessKind($('fname').value); if (g && F[g] && F[g].add && (!chosen || autoKind) && chosen !== g) { chosen = g; autoKind = true; buildTypes(); $('fuelWrap').hidden = g !== 'fuel'; } }
    updateSend();
  });
  $('seg').querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () { addMode = b.dataset.m; chosen = null; $('fuelWrap').hidden = true; $('seg').querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); buildTypes(); });
  });

  /* اختيار الموقع من الخريطة */
  function setPick(on) { picking = on; $('pickbar').hidden = !on; $('cross').hidden = !on; $('chips').hidden = on; if (on) { selected = null; $('detail').hidden = true; } }
  $('locMap').addEventListener('click', function () { hideSheets(); go('map'); setPick(true); });
  $('pickNo').addEventListener('click', function () { setPick(false); openAdd(); });
  $('pickOk').addEventListener('click', function () { var c = map.getCenter(); setPick(false); openAdd({ lat: c.lat, lng: c.lng }, 'map'); });
  $('pickMe').addEventListener('click', function () {
    if (!navigator.geolocation) { toast('المتصفح ما بيدعم تحديد الموقع'); return; }
    navigator.geolocation.getCurrentPosition(function (p) { map.setView([p.coords.latitude, p.coords.longitude], 17); }, function () { toast('ما قدرنا نحدد موقعك، حرّك الخريطة يدوياً'); });
  });
  map.on('click', function (e) {
    if (picking) return;
    var d = h('div'); d.style.cssText = 'display:grid;gap:8px;min-width:170px';
    d.appendChild(h('b', null, 'أضف بلاغ أو مرفق هون؟'));
    var b = h('button', 'btn primary', 'نعم، أضف هون'); b.type = 'button';
    b.addEventListener('click', function () { map.closePopup(); openAdd({ lat: e.latlng.lat, lng: e.latlng.lng }, 'map'); });
    var r = h('button', 'btn', 'رجوع'); r.type = 'button';
    r.addEventListener('click', function () { map.closePopup(); });
    d.appendChild(b); d.appendChild(r);
    L.popup({ closeButton: false }).setLatLng(e.latlng).setContent(d).openOn(map);
  });

  /* زر "موقعي": بيروح الخريطة لمكانك الحالي */
  $('bMe').addEventListener('click', function () {
    if (!navigator.geolocation) { toast('المتصفح ما بيدعم تحديد الموقع'); return; }
    toast('عم نحدد موقعك…');
    navigator.geolocation.getCurrentPosition(function (p) {
      me = { lat: p.coords.latitude, lon: p.coords.longitude, hd: p.coords.heading, sp: p.coords.speed };
      drawMe(); map.setView([me.lat, me.lon], 16); toast('هاد موقعك الحالي');
    }, function () { toast('تعذّر تحديد موقعك. فعّل صلاحية الموقع من إعدادات المتصفح'); }, { enableHighAccuracy: true, timeout: 12000 });
  });

  $('fphoto').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return; var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        photoData = c.toDataURL('image/jpeg', 0.6); $('fprev').src = photoData; $('fprev').hidden = false; $('fpickLbl').textContent = 'غيّر الصورة';
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(f);
  });

  function nearDup(type, lat, lon) {   /* بلاغ مشابه قريب (220م، آخر 30 دقيقة)؟ */
    var best = null;
    reports.forEach(function (r) { if (r.type === type && live(r) && Date.now() - r.at < 1800000 && dist(r, { lat: lat, lon: lon }) < 220) best = r; });
    return best;
  }
  function sendDuty(f) {
    rpc('report_duty', { p_station: f.id, p_lat: f.lat, p_lon: f.lon, p_avail: true }).then(function () { delete fcache[f.id]; renderAll(); }).catch(function (e) { toast('انضافت الصيدلية بس المناوبة ما انحفظت: ' + errMsg(e)); });
  }
  var sending = false;
  $('sheet').addEventListener('submit', function (e) {
    e.preventDefault(); if (!chosen || !addLoc || sending || !canWrite()) return;
    var note = ($('fnote').value.trim()).slice(0, 140), nm = $('fname').value.trim().slice(0, 80), sel, p, table;
    if (addMode === 'report') {
      var lat = Math.round(addLoc.lat * 100000) / 100000, lon = Math.round(addLoc.lng * 100000) / 100000, d = nearDup(chosen, lat, lon);
      if (d) { hideSheets(); resetForm(); toast('في بلاغ مشابه قريب. أكّده بدل ما تكرّره'); openOnMap(d.lat, d.lon, 'reports', d.id, 16); return; }
      var r = { id: uuid(), type: chosen, lat: lat, lon: lon, road: nm, note: note, photo: safePhoto(photoData), at: Date.now(), yes: 1, no: 0, owner: owner };
      table = 'reports'; p = addItem(table, r); sel = { t: table, id: r.id, lat: r.lat, lon: r.lon };
    } else {
      if (!nm) { toast('اكتب اسم المرفق'); $('fname').focus(); return; }
      if (chosen === 'shop' && shopSub && shopSub !== 'غير ذلك') note = (shopSub + (note ? ' · ' + note : '')).slice(0, 140);
      var fuel = [].slice.call(document.querySelectorAll('input[name="fuel"]:checked')).map(function (c) { return c.value; }).join(',');
      if (!dupForce) { var dp = nearSimilar(chosen, nm, addLoc.lat, addLoc.lng); if (dp) { showDup(dp); return; } }
      var forced = dupForce; dupForce = false; $('dupBox').hidden = true;
      var hrs = getHours(); if (hrs === null) { toast('أوقات الدوام ناقصة: اختار يوم واحد على الأقل ووقتين مختلفين'); return; }
      var f = { id: uuid(), kind: chosen, hours: hrs, name: nm, force: forced, lat: Math.round(addLoc.lat * 100000) / 100000, lon: Math.round(addLoc.lng * 100000) / 100000, note: note, fuel: chosen === 'fuel' ? fuel : '', at: Date.now(), yes: 1, no: 0, owner: owner };
      var wantDuty = chosen === 'pharmacy' && $('fduty').checked && remote;
      table = 'facilities'; p = addItem(table, f).then(function () { if (wantDuty) sendDuty(f); }); sel = { t: table, id: f.id, lat: f.lat, lon: f.lon };
    }
    sending = true; $('fsend').disabled = true;
    p.then(function () {
      vis[chosen] = true; hideSheets(); resetForm(); refreshO(); toast('انضاف وصار ظاهر للجميع' + (remote ? '' : ' (محلياً على جهازك)'));
      openOnMap(sel.lat, sel.lon, sel.t, sel.id, 16);
    }).catch(function (er) { if (table === 'facilities' && /duplicate/.test(String(er && (er.message || er)))) showDup(null); else toast(errMsg(er)); }).then(function () { sending = false; updateSend(); });
  });

  /* ===== حسابي: ملف شخصي + تسجيل دخول (Supabase Auth) + إعدادات ===== */
  function toggleRow(box, title, key) {
    var b = h('button', 'mrow'); b.type = 'button'; b.appendChild(h('b', null, title)); var s = h('small', null, settings[key] ? 'شغّال' : 'مطفي'); b.appendChild(s);
    b.setAttribute('aria-pressed', settings[key] ? 'true' : 'false');
    b.addEventListener('click', function () { settings[key] = !settings[key]; save(STK, settings); if (key === 'old') { refreshO(); setOsmStat(); } renderAcct(); renderScreen(cur); }); box.appendChild(b);
  }
  var authMsg = '';
  function renderAcct() {
    var box = $('acctBody'); box.textContent = '';
    var c = h('div', 'card acct');
    var av = h('div', 'avatar'); if (profile.name.trim()) av.textContent = profile.name.trim().charAt(0); else av.innerHTML = svg('user', 'currentColor', 36);
    c.appendChild(av);
    c.appendChild(h('b', null, profile.name.trim() || 'مستخدم دربك'));
    c.appendChild(h('p', 'meta', session ? session.email : (remote ? 'غير مسجّل دخول' : 'حساب مجهول على هذا الجهاز')));
    var st = h('div', 'pstats');
    [[reports.filter(isMine).length, 'بلاغاتي'], [facs.filter(isMine).length, 'مرافقي'], [Object.keys(votes).length, 'تأكيداتي']].forEach(function (x) { var d = h('div'); d.appendChild(h('b', null, String(x[0]))); d.appendChild(h('span', null, x[1])); st.appendChild(d); });
    c.appendChild(st);
    var l = h('label', null, 'اسمك (اختياري)'); l.setAttribute('for', 'pName'); var ni = h('input'); ni.type = 'text'; ni.id = 'pName'; ni.maxLength = 40; ni.value = profile.name; l.appendChild(ni); c.appendChild(l);
    var sv = h('button', 'btn primary', 'احفظ الاسم'); sv.type = 'button';
    sv.addEventListener('click', function () {
      profile.name = ni.value.trim().slice(0, 40); save(PK, profile);
      if (remote && session) authReq('PUT', 'user', { data: { name: profile.name } }, session.access).catch(function () {});
      toast('انحفظ'); renderAcct();
    });
    c.appendChild(sv);
    c.appendChild(h('p', 'meta', 'عضو منذ ' + new Date(profile.since).toLocaleDateString(LANG === 'en' ? 'en' : 'ar')));
    box.appendChild(c);

    var a = h('div', 'card acct');
    function lab(text, id, type, ac, min) { var lb = h('label', null, text); lb.setAttribute('for', id); var i = h('input'); i.type = type; i.id = id; i.required = true; i.autocomplete = ac; if (min) i.minLength = min; i.maxLength = 120; lb.appendChild(i); return { l: lb, i: i }; }
    function run(btn, p, ok) { btn.disabled = true; p.then(ok).catch(function (er) { toast(authErr(er.message, er.code)); }).then(function () { setTimeout(function () { btn.disabled = false; }, 1500); }); }
    var redir = encodeURIComponent(location.origin + location.pathname);
    if (!remote) {
      a.appendChild(h('b', null, 'الحسابات'));
      a.appendChild(h('p', 'meta', 'هاد وضع تجريبي: الحسابات بتشتغل بعد ربط الخادم (Supabase). هلأ ملفك وبلاغاتك محفوظين على هاد الجهاز بس.'));
    } else if (session && authTab === 'new') {
      a.appendChild(h('b', null, 'كلمة سر جديدة'));
      var fn = h('form', 'authform'); fn.style.width = '100%';
      var np = lab('كلمة السر الجديدة (8 أحرف على الأقل)', 'aNew', 'password', 'new-password', 8);
      var nb = h('button', 'btn primary big', 'حفظ'); nb.type = 'submit'; fn.appendChild(np.l); fn.appendChild(nb);
      fn.addEventListener('submit', function (ev) {
        ev.preventDefault(); if (np.i.value.length < 8) { toast('كلمة السر 8 أحرف على الأقل'); return; }
        run(nb, authReq('PUT', 'user', { password: np.i.value }, recoveryTok || session.access), function () { recoveryTok = null; authTab = 'in'; toast('تم تغيير كلمة السر'); afterLogin(); renderAcct(); });
      });
      a.appendChild(fn);
    } else if (session) {
      a.appendChild(h('b', null, 'مسجّل دخول'));
      a.appendChild(h('p', 'meta', 'بلاغاتك ومرافقك بتتبعك على أي جهاز بتسجّل منه.'));
      var out = h('button', 'btn', 'تسجيل الخروج'); out.type = 'button'; out.addEventListener('click', signOut); a.appendChild(out);
      var dl = h('button', 'btn danger', 'حذف حسابي نهائياً'); dl.type = 'button'; var armed = false;
      dl.addEventListener('click', function () { if (!armed) { armed = true; dl.textContent = 'بيحذف حسابك وكل إضافاتك. اضغط مرة تانية للتأكيد'; return; } deleteAccount(); });
      a.appendChild(dl);
    } else {
      var sg = h('div', 'seg'); sg.style.width = '100%';
      [['in', 'تسجيل الدخول'], ['up', 'إنشاء حساب']].forEach(function (x) { var b = h('button', null, x[1]); b.type = 'button'; b.setAttribute('aria-pressed', authTab === x[0] ? 'true' : 'false'); b.addEventListener('click', function () { authTab = x[0]; authMsg = ''; renderAcct(); }); sg.appendChild(b); });
      a.appendChild(h('p', 'meta', 'لازم حساب (إيميل مؤكَّد) لإضافة بلاغات أو تأكيدها. هيك منحمي التطبيق من البلاغات الوهمية. التصفح مفتوح للجميع.'));
      a.appendChild(sg);
      var f = h('form', 'authform'); f.style.width = '100%';
      if (authMsg) a.appendChild(h('p', 'meta ok', authMsg));
      if (authTab === 'forgot') {
        var fe = lab('الإيميل', 'aMail', 'email', 'email'); var fb = h('button', 'btn primary big', 'ابعتلي رابط تغيير كلمة السر'); fb.type = 'submit'; f.appendChild(fe.l); var fc = capBox(f); f.appendChild(fb);
        f.addEventListener('submit', function (ev) { ev.preventDefault(); if (!capOk(fc)) return; run(fb, authReq('POST', 'recover?redirect_to=' + redir, withCap({ email: fe.i.value.trim() }, fc)), function () { authMsg = 'إذا الإيميل مسجّل عنا، رح توصلك رسالة فيها رابط تغيير كلمة السر.'; authTab = 'in'; renderAcct(); }); });
      } else {
        var nm = authTab === 'up' ? lab('الاسم (اختياري)', 'aName', 'text', 'name') : null; if (nm) nm.i.required = false;
        var em = lab('الإيميل', 'aMail', 'email', 'email'), pw = lab(authTab === 'up' ? 'كلمة السر (8 أحرف على الأقل)' : 'كلمة السر', 'aPass', 'password', authTab === 'in' ? 'current-password' : 'new-password', authTab === 'up' ? 8 : 0);
        if (nm) f.appendChild(nm.l); f.appendChild(em.l); f.appendChild(pw.l);
        var tc = null;
        if (authTab === 'up') {
          var tl = h('label', 'chk'); tc = h('input'); tc.type = 'checkbox'; tc.required = true; tl.appendChild(tc);
          tl.appendChild(document.createTextNode(' بوافق على '));
          var tla = h('a', null, 'سياسة الاستخدام والخصوصية'); tla.href = '#'; tla.addEventListener('click', function (ev) { ev.preventDefault(); infoKey = 'terms'; openInfo(); }); tl.appendChild(tla);
          f.appendChild(tl);
        }
        var cp = capBox(f);
        var go1 = h('button', 'btn primary big', authTab === 'in' ? 'دخول' : 'إنشاء الحساب'); go1.type = 'submit'; f.appendChild(go1);
        if (authTab === 'in') { var fg = h('button', 'btn', 'نسيت كلمة السر؟'); fg.type = 'button'; fg.addEventListener('click', function () { authTab = 'forgot'; authMsg = ''; renderAcct(); }); f.appendChild(fg); }
        f.addEventListener('submit', function (ev) {
          ev.preventDefault();
          if (authTab === 'up') {
            if (pw.i.value.length < 8) { toast('كلمة السر 8 أحرف على الأقل'); return; }
            if (!/[0-9]/.test(pw.i.value) || !/[A-Za-z؀-ۿ]/.test(pw.i.value)) { toast('كلمة السر لازم تحتوي حروف وأرقام'); return; }
            if (!tc.checked) { toast('لازم توافق على سياسة الاستخدام'); return; }
            if (!capOk(cp)) return;
            run(go1, authReq('POST', 'signup?redirect_to=' + redir, withCap({ email: em.i.value.trim(), password: pw.i.value, data: { name: nm.i.value.trim().slice(0, 40) } }, cp)).then(function (j) { cp.reset(); return j; }, function (er) { cp.reset(); throw er; }), function (j) {
              if (j.access_token) { setTokens(j); afterLogin(); toast('أهلاً فيك'); renderAcct(); }
              else { authMsg = 'بعتنا رسالة تأكيد لإيميلك. افتح الرابط اللي فيها، وبعدين سجّل دخول. (شيّك رسائل السبام كمان)'; authTab = 'in'; renderAcct(); }
            });
          } else {
            if (!capOk(cp)) return;
            run(go1, authReq('POST', 'token?grant_type=password', withCap({ email: em.i.value.trim(), password: pw.i.value }, cp)).then(function (j) { cp.reset(); return j; }, function (er) { cp.reset(); throw er; }), function (j) { setTokens(j); afterLogin(); toast('أهلاً فيك'); renderAcct(); });
          }
        });
      }
      a.appendChild(f);
      if (authTab === 'forgot') { var bk = h('button', 'btn', 'رجوع'); bk.type = 'button'; bk.addEventListener('click', function () { authTab = 'in'; renderAcct(); }); a.appendChild(bk); }
    }
    box.appendChild(a);

    var s = h('div', 'card menu'); toggleRow(s, 'التنبيه الصوتي', 'voice'); toggleRow(s, 'الاهتزاز عند التنبيه', 'vib'); toggleRow(s, 'إظهار الخدمات القديمة (قبل 2024)', 'old'); box.appendChild(s);
    var inf = h('button', 'btn', 'الدعم والمعلومات'); inf.type = 'button'; inf.addEventListener('click', openInfo); box.appendChild(inf);
  }
  $('bProfile').addEventListener('click', function () { go('acct'); });

  /* ===== الدعم والمعلومات + عداد الزوار ===== */
  var INFO = {
    about: ['من نحن', ['p', 'دربك منصة مجتمعية لبلاغات الطرق والخدمات بسوريا: حوادث، طرق مقطوعة، حواجز، ظروف جوية، ومرافق مثل المشافي والصيدليات والكازيات.', 'p', 'الفكرة إن الناس بتساعد بعضها: كل مستخدم بيبلّغ عن اللي شافه، والباقي بيأكدوه أو بينفوه، فالبلاغات القديمة بتختفي لحالها.', 'p', 'بيانات المرافق الأساسية من OpenStreetMap، ومعلومات الطقس من Open-Meteo. دربك مو جهة رسمية، وما بيبعت إسعاف ولا بيحل محل الجهات المختصة.']],
    terms: ['سياسة الاستخدام', ['p', 'باستخدامك دربك بتوافق على التالي:', 'ul', ['بلّغ بس عن شي شفته فعلاً. البلاغات الكاذبة أو المضلّلة ممنوعة، وممكن تنحذف.', 'لا تنشر صور أو معلومات شخصية عن أي حدا، ولا صور وجوه أو لوحات سيارات.', 'لا تستخدم التطبيق أثناء القيادة بطريقة تشتّت انتباهك. التنبيهات الصوتية مساعدة بس، مو بديل عن انتباهك.', 'المعلومات اللي بالتطبيق مجتمعية وممكن تكون ناقصة أو قديمة أو غلط. تأكد منها قبل ما تعتمد عليها، خصوصاً بالطوارئ.', 'بحالة الطوارئ، اتصل بالجهات الرسمية مباشرة.']]],
    privacy: ['سياسة الخصوصية', ['p', 'شو بنجمع وكيف:', 'ul', ['موقعك (GPS): بيُستخدم داخل جهازك فقط لوضع القيادة والتنبيه ولرسم المسار. ما بنحفظه ولا بنرسله لخادمنا.', 'الحساب: الإيميل وكلمة السر (مشفّرة) بتنحفظ عند مزوّد المصادقة Supabase. اسمك وإيميلك ما بيظهروا لحدا على الخريطة؛ البلاغ بيظهر بدون اسم. موقع البلاغ بينقرّب لحوالي 100 متر. بتقدر تحذف حسابك مع كل إضافاتك من شاشة حسابي بأي وقت.', 'الصور: بتنعاد كتابتها بالمتصفح فبتنحذف منها بيانات الكاميرا والموقع، وبتنصغّر قبل الحفظ.', 'خدمات خارجية: لما بترسم مسار بيوصل موقعك وهدفك لخدمة OSRM، وخوادم الخرائط والطقس بيشوفوا عنوان الـIP تبع جهازك.', 'عداد الزوار: بيحسب أرقام إجمالية بدون أسماء أو مواقع.', 'رسائل "تواصل معنا": بتنحفظ مع الاسم والإيميل اللي بتكتبهم، وما بنشاركهم مع أي طرف.']]],
    contact: ['تواصل معنا', null]
  };
  var infoKey = 'about';
  function renderInfo() {
    var tabs = $('infoTabs'); tabs.textContent = '';
    Object.keys(INFO).forEach(function (k) {
      var b = h('button', null, INFO[k][0]); b.type = 'button'; b.setAttribute('aria-pressed', k === infoKey ? 'true' : 'false');
      b.addEventListener('click', function () { infoKey = k; renderInfo(); }); tabs.appendChild(b);
    });
    var body = $('infoBody'); body.textContent = '';
    if (infoKey !== 'contact') {
      var c = INFO[infoKey][1];
      for (var i = 0; i < c.length; i += 2) {
        if (c[i] === 'p') body.appendChild(h('p', null, c[i + 1]));
        else { var ul = h('ul'); c[i + 1].forEach(function (t) { ul.appendChild(h('li', null, t)); }); body.appendChild(ul); }
      }
      return;
    }
    var f = h('form'); f.style.cssText = 'display:grid;gap:10px';
    function field(id, label, tag, type) {
      var l = h('label', null, label); l.setAttribute('for', id);
      var e = h(tag); e.id = id; if (type) e.type = type; e.required = true; e.maxLength = tag === 'textarea' ? 1000 : 120; l.appendChild(e); f.appendChild(l); return e;
    }
    var n = field('cName', 'الاسم الكامل', 'input', 'text'), em = field('cMail', 'الإيميل', 'input', 'email'), sj = field('cSubj', 'الموضوع', 'input', 'text'), ms = field('cMsg', 'الرسالة', 'textarea');
    var send = h('button', 'btn primary big', 'إرسال'); send.type = 'submit'; f.appendChild(send);
    if (!remote) f.appendChild(h('p', 'meta', 'الإرسال بيحتاج ربط الخادم (Supabase). بدونه ما رح توصل الرسالة لحدا.'));
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!remote) { toast('ما في خادم مربوط لإرسال الرسائل'); return; }
      send.disabled = true;
      rpc('send_feedback', { p_name: n.value.trim(), p_email: em.value.trim(), p_subject: sj.value.trim(), p_message: ms.value.trim() })
        .then(function () { f.reset(); toast('وصلت رسالتك، شكراً'); }).catch(function (er) { toast(errMsg(er)); }).then(function () { send.disabled = false; });
    });
    body.appendChild(f);
  }
  function loadStats() {
    if (!remote) { $('stNow').textContent = '—'; $('stTot').textContent = '—'; $('stNote').textContent = 'عداد الزوار العام بيحتاج ربط الخادم.'; return; }
    api('rpc/visit_stats', { method: 'POST', body: '{}' }).then(function (s) {
      s = Array.isArray(s) ? s[0] : s; $('stNow').textContent = s.active_now; $('stTot').textContent = s.total; $('stNote').textContent = 'اليوم: ' + s.today + ' · هالشهر: ' + s.month;
    }).catch(function () { $('stNote').textContent = 'تعذّر تحميل العداد.'; });
  }
  function openInfo() { renderInfo(); loadStats(); showSheet('infoSheet'); }
  var sid = (function () { try { var s = sessionStorage.getItem('darbak.sid'); if (!s) { s = uid(); sessionStorage.setItem('darbak.sid', s); } return s; } catch (e) { return uid(); } })();
  function pingVisit(first) { if (remote) api('rpc/visit_ping', { method: 'POST', body: JSON.stringify({ p_sid: sid, p_new: !!first }) }).catch(function () {}); }
  if (remote) { setTimeout(function () { pingVisit(true); }, 2000 + Math.random() * 3000); (function pt() { setTimeout(function () { if (!document.hidden) pingVisit(false); pt(); }, 300000 + Math.random() * 60000); })(); }

  /* ===== ربط الواجهة وتشغيل ===== */
  document.querySelectorAll('#nav .tab').forEach(function (b) {
    var k = b.dataset.go, lbl = { home: 'الرئيسية', map: 'الخريطة الحية', svc: 'الخدمات', more: 'المزيد' }[k];
    b.innerHTML = svg(k, 'currentColor', 24); b.appendChild(document.createTextNode(lbl));
    b.addEventListener('click', function () { go(k, { root: true }); });
  });
  $('bBack').addEventListener('click', back);
  $('bBell').addEventListener('click', function () { feedType = null; feedTab = 'all'; feedGov = ''; feedNear = false; go('feed'); });
  $('homeWx').addEventListener('click', function () { go('wx'); });
  $('homeMapBtn').addEventListener('click', function () { go('map'); });
  $('homeAll').addEventListener('click', function () { feedType = null; feedTab = 'all'; feedScopeSet(); go('feed'); });
  $('homeSvc').addEventListener('click', function () { svcKind = null; go('svc'); });
  ['homeGov', 'wxGov', 'svcGov', 'barGov'].forEach(function (id) {
    if (id === 'homeGov' || id === 'svcGov') {
      var om = h('option', null, '📍 موقعي الحالي'); om.value = SC_ME; $(id).appendChild(om);
      var oa = h('option', null, '🇸🇾 كل سوريا'); oa.value = SC_ALL; $(id).appendChild(oa);
    }
    GOV.forEach(function (g) { var o = h('option', null, g.n); o.value = g.n; $(id).appendChild(o); });
    $(id).value = gov; $(id).addEventListener('change', function () { onScopeChange(this.value); });
  });
  (function () { var s = $('feedGov'), o = h('option', null, 'كل سوريا'); o.value = ''; s.appendChild(o); GOV.forEach(function (g) { var x = h('option', null, g.n); x.value = g.n; s.appendChild(x); }); s.addEventListener('change', function () { feedGov = this.value; feedNear = false; renderFeed(); }); })();

  /* أول ما يفتح المستخدم التطبيق: بنختار المحافظة الأقرب لموقعه تلقائياً (إلا إذا اختار هو محافظة قبلها) */
  var govTouched = false;
  function askGeo(manual, sc) {
    if (!navigator.geolocation) { geoState = 'denied'; syncScopeSel(); renderScreen(cur); if (manual) toast('المتصفح ما بيدعم تحديد الموقع'); return; }
    try {
      navigator.geolocation.getCurrentPosition(function (p) {
        var ll = { lat: p.coords.latitude, lon: p.coords.longitude };
        if (!inSyria({ lat: ll.lat, lng: ll.lon })) { geoState = 'out'; syncScopeSel(); renderScreen(cur); if (manual) toast('موقعك خارج سوريا'); return; }
        geoState = 'ok'; me = ll; try { drawMe(); } catch (e) {}
        loadMyWx(ll);
        var g = govOf(ll);
        if (manual && sc === 'me') setGov(g, 'me');
        else if ((!govTouched || manual) && g !== gov) { setGov(g); toast('اخترنا محافظتك: ' + g); } else renderScreen(cur);
      }, function () { geoState = 'denied'; syncScopeSel(); renderScreen(cur); if (manual) toast('فعّل صلاحية الموقع من إعدادات المتصفح'); }, { timeout: 8000, maximumAge: 600000 });
    } catch (e) {}
  }
  ['homeGov', 'wxGov', 'svcGov', 'barGov'].forEach(function (id) { $(id).addEventListener('change', function () { govTouched = true; }); });
  askGeo(false);
  $('wxMe').addEventListener('click', function () { askGeo(true, 'me'); });

  /* زر اللغة بالشريط العلوي + تشغيل المترجم */
  (function () {
    var bl = $('bLang'); bl.innerHTML = (LANG === 'en' ? FLAG_SY : FLAG_EN) + '<span>' + (LANG === 'en' ? 'ع' : 'EN') + '</span>';
    bl.setAttribute('aria-label', LANG === 'en' ? 'العربية' : 'English'); bl.addEventListener('click', function () { setLang(LANG === 'en' ? 'ar' : 'en'); });
    if (LANG !== 'en') return;
    var d = document.documentElement; d.lang = 'en'; d.dir = 'ltr'; d.classList.add('en'); document.title = 'Darbak';
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { if (m.type === 'characterData') trNode(m.target); else if (m.type === 'attributes') trNode(m.target); else m.addedNodes.forEach(function (n) { if (n.nodeType === 1) trTree(n); else trNode(n); }); });
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TR_ATTR });
    trTree(document.body);
    d.classList.remove('trp');
  })();
  /* ================= v41: كروت المشاركة، بطاقة الطوارئ، طريقي، مدينتي، مراسلو المدينة، ملخص الصباح ================= */
  var SITE = 'https://darbaksyria-123.github.io/Darbak/';
  function fmtD(m) { return m < 950 ? Math.round(m / 10) * 10 + ' م' : (m / 1000).toFixed(m < 10000 ? 1 : 0) + ' كم'; }
  function loadImg(src) { return new Promise(function (res) { if (!src) { res(null); return; } var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
  function rrect(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fitText(c, t, maxW, size, wt) { var s = size; do { c.font = wt + ' ' + s + 'px "IBM Plex Sans Arabic","Noto Sans Arabic","Segoe UI",Tahoma,sans-serif'; s -= 3; } while (c.measureText(t).width > maxW && s > 26); }
  /* كرت صورة للمشاركة: o = {kind, title, sub, chips:[[label,val],..], tag, foot} */
  function makeCard(o) {
    return loadImg(window.ic3dUrl && ic3dUrl(o.kind)).then(function (im) {
      var W = 1080, H = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
      var g = c.createLinearGradient(0, 0, W * .6, H); g.addColorStop(0, '#16866a'); g.addColorStop(.5, '#0b4d3b'); g.addColorStop(1, '#052a20'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2;
      [120, 200, 280, 360, 440, 520, 600].forEach(function (r) { c.beginPath(); c.arc(W + 40, 260, r, 0, 7); c.stroke(); c.beginPath(); c.arc(-40, H - 200, r, 0, 7); c.stroke(); });
      c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
      var rg = c.createRadialGradient(W / 2, 400, 20, W / 2, 400, 300); rg.addColorStop(0, 'rgba(255,255,255,.22)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(0, 100, W, 600);
      if (im) { c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 20; c.drawImage(im, W / 2 - 190, 150, 380, 380); c.restore(); }
      if (o.tag) { c.font = '700 40px "IBM Plex Sans Arabic","Noto Sans Arabic",sans-serif'; var tw = c.measureText(o.tag).width + 70; rrect(c, W - 70 - tw, 70, tw, 78, 39); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); c.fillStyle = '#7dffc4'; c.textAlign = 'center'; c.fillText(o.tag, W - 70 - tw / 2, 124); c.textAlign = 'right'; }
      c.fillStyle = '#fff'; fitText(c, o.title, 900, 96, 800); c.textAlign = 'center'; c.fillText(o.title, W / 2, 640);
      c.fillStyle = 'rgba(255,255,255,.8)'; fitText(c, o.sub || '', 900, 46, 500); c.fillText(o.sub || '', W / 2, 706);
      var ch = o.chips || [], n = ch.length, cw = n ? Math.min(430, (W - 140 - (n - 1) * 24) / n) : 0, x0 = (W - (n * cw + (n - 1) * 24)) / 2;
      ch.forEach(function (x, i) { var cx = x0 + i * (cw + 24); rrect(c, cx, 750, cw, 130, 30); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '500 32px "IBM Plex Sans Arabic","Noto Sans Arabic",sans-serif'; c.fillText(x[0], cx + cw / 2, 797); c.fillStyle = '#ffe3a4'; fitText(c, x[1], cw - 30, 46, 800); c.fillText(x[1], cx + cw / 2, 856); });
      c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 56px "IBM Plex Sans Arabic","Noto Sans Arabic",sans-serif'; c.fillText('دربك', W / 2, 984);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.font = '500 30px "IBM Plex Sans Arabic","Noto Sans Arabic",sans-serif'; c.fillText(o.foot || 'دليلك اليومي بسوريا', W / 2, 1034);
      return new Promise(function (res) { cv.toBlob(res, 'image/png'); });
    });
  }
  function shareCard(o) {
    toast('عم نجهّز الكرت…', 3000);
    makeCard(o).then(function (blob) {
      var txt = o.text + '\n' + o.url, file = null;
      try { file = new File([blob], 'darbak.png', { type: 'image/png' }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: txt, title: 'دربك' }).catch(function () {}); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'darbak.png'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank'); }, 400); toast('انحفظت الصورة، ارفقها بالرسالة', 5000);
    }).catch(function () { toast('تعذّر تجهيز الكرت'); });
  }
  function itemCard(it, key, isR, t) {
    var nm = isR ? R[key].n : (it.name || F[key].n), ch = [];
    if (me) ch.push(['المسافة', fmtD(dist(me, it)) + ' منك']);
    if (it.at) ch.push([isR ? 'آخر تحديث' : 'أضيف', ago(it.at)]);
    if (!ch.length) ch.push(['النوع', isR ? R[key].n : F[key].n]);
    var u = SITE + '?s=' + (t === 'osm' ? 'o' : t === 'reports' ? 'r' : 'f') + ':' + encodeURIComponent(it.id);
    return { kind: key, title: nm, sub: placeLabel(it), chips: ch.slice(0, 2), tag: isR ? 'بلاغ على الطريق' : (F[key] ? F[key].n : ''), text: nm + ' · ' + placeLabel(it), url: u };
  }
  /* رابط عميق: ?s=o:ID يفتح المكان على الخريطة بعد ما تنحمّل البيانات */
  (function () {
    var m = /[?&]s=([ofr]):([^&]+)/.exec(location.search); if (!m) return;
    var kind = m[1], id = decodeURIComponent(m[2]), tries = 0;
    (function look() {
      var it = kind === 'o' ? osm[id] : kind === 'f' ? facs.filter(function (x) { return String(x.id) === id; })[0] : reports.filter(function (x) { return String(x.id) === id; })[0];
      if (it) { openOnMap(it.lat, it.lon, kind === 'o' ? 'osm' : kind === 'f' ? 'facilities' : 'reports', it.id, 17); return; }
      if (++tries < 25) setTimeout(look, 1000);
    })();
  })();

  /* ===== بطاقة الطوارئ: موقعك + اسمك + فصيلة دمك لجهات اتصالك بواتساب. كل شي بيتخزّن على جهازك فقط ===== */
  var SOSK = 'dk_sos';
  function sosGet() { try { var j = JSON.parse(lsGet(SOSK) || '{}'); j.c = j.c || []; return j; } catch (e) { return { c: [] }; } }
  function sosSet(j) { lsSet(SOSK, JSON.stringify(j)); }
  function waNum(p) { var d = String(p || '').replace(/[^\d+]/g, '').replace(/^\+/, '').replace(/^00/, ''); if (/^0\d{8,9}$/.test(d)) d = '963' + d.slice(1); return /^\d{9,15}$/.test(d) ? d : ''; }
  function getPos(cb) {
    if (me) { cb(me); return; }
    if (!navigator.geolocation) { cb(null); return; }
    navigator.geolocation.getCurrentPosition(function (p) { cb({ lat: p.coords.latitude, lon: p.coords.longitude }); }, function () { cb(null); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }
  function sosText(pos, j) {
    var t = '🆘 محتاج مساعدة بسرعة!';
    if (profile.name || j.name) t += '\nالاسم: ' + (j.name || profile.name);
    if (j.blood) t += '\nفصيلة الدم: ' + j.blood;
    if (pos) t += '\nموقعي: https://www.openstreetmap.org/?mlat=' + pos.lat.toFixed(5) + '&mlon=' + pos.lon.toFixed(5) + '#map=17/' + pos.lat.toFixed(5) + '/' + pos.lon.toFixed(5) + '\nالإحداثيات: ' + pos.lat.toFixed(5) + ', ' + pos.lon.toFixed(5);
    else t += '\n(ما قدرت أحدد موقعي، اتصل فيني)';
    return t + '\nأُرسلت عبر تطبيق دربك';
  }
  function renderSos(b) {
    var j = sosGet(), c = h('div', 'card sosbox');
    var top = h('div', 'sostop'); var ico = h('span', 'sosic'); ico.innerHTML = (window.ic3d && ic3d('sos', 54)) || ''; top.appendChild(ico);
    var tx = h('div'); tx.appendChild(h('b', null, 'بطاقة الطوارئ')); tx.appendChild(h('small', null, 'ضغطة وحدة بتبعت موقعك الدقيق لأقاربك على واتساب')); top.appendChild(tx); c.appendChild(top);
    var out = h('div', 'sosout'); c.appendChild(out);
    var big = h('button', 'btn sosgo', '🆘 ساعدوني · ابعت موقعي'); big.type = 'button';
    big.addEventListener('click', function () {
      big.disabled = true; big.textContent = 'عم نحدد موقعك…';
      getPos(function (pos) {
        big.disabled = false; big.textContent = '🆘 ساعدوني · ابعت موقعي'; out.textContent = '';
        var j2 = sosGet(), txt = sosText(pos, j2);
        if (!pos) toast('الموقع مطفي. فعّله وجرّب مرة تانية', 4000);
        j2.c.forEach(function (x) { var n = waNum(x.p); if (!n) return; var a = h('a', 'btn sosc', '📲 ' + (x.n || 'جهة اتصال') + ' · واتساب'); a.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent(txt); a.target = '_blank'; a.rel = 'noopener'; out.appendChild(a); });
        var any = h('a', 'btn sosc', '💬 اختار جهة من واتساب'); any.href = 'https://wa.me/?text=' + encodeURIComponent(txt); any.target = '_blank'; any.rel = 'noopener'; out.appendChild(any);
        var cp = h('button', 'btn sosc', '📋 انسخ الرسالة'); cp.type = 'button'; cp.addEventListener('click', function () { try { navigator.clipboard.writeText(txt).then(function () { toast('انسخت'); }, function () { toast('تعذّر النسخ'); }); } catch (e) { toast('تعذّر النسخ'); } }); out.appendChild(cp);
        var c110 = h('a', 'btn sosc red', '📞 اتصل بالإسعاف 110'); c110.href = 'tel:110'; out.appendChild(c110);
      });
    });
    c.appendChild(big);
    var f = h('details', 'sosset'); var sm = h('summary', null, '⚙️ جهات الاتصال ومعلوماتي'); f.appendChild(sm);
    var rows = [];
    for (var i = 0; i < 3; i++) { (function (i) { var r = h('div', 'sosrow'); var n = h('input'); n.type = 'text'; n.placeholder = 'الاسم'; n.maxLength = 30; n.value = (j.c[i] || {}).n || ''; var p = h('input'); p.type = 'tel'; p.placeholder = '09xxxxxxxx'; p.maxLength = 18; p.value = (j.c[i] || {}).p || ''; r.appendChild(n); r.appendChild(p); f.appendChild(r); rows.push([n, p]); })(i); }
    var bl = h('select'); ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].forEach(function (x) { var o = h('option', null, x || 'فصيلة الدم (اختياري)'); o.value = x; if (x === j.blood) o.selected = true; bl.appendChild(o); }); f.appendChild(bl);
    var sv = h('button', 'btn', 'احفظ'); sv.type = 'button'; sv.addEventListener('click', function () { sosSet({ c: rows.map(function (r) { return { n: r[0].value.trim(), p: r[1].value.trim() }; }).filter(function (x) { return x.p; }), blood: bl.value }); toast('انحفظت على جهازك فقط'); }); f.appendChild(sv);
    f.appendChild(h('p', 'meta', 'هالمعلومات بتبقى على هاتفك فقط، ما بتنرفع لأي سيرفر. الرسالة بتنبعت من تطبيق واتساب عندك.'));
    c.appendChild(f); b.appendChild(c);
  }

  /* ===== طريقي ===== */
  var RT = { a: null, b: null, geo: null };
  function segProj(p, a, b) {   /* مسقط نقطة على قطعة: بيرجع {t:0..1, d: المسافة بالمتر} */
    var kx = 111320 * Math.cos(a.lat * Math.PI / 180), ky = 110570;
    var px = (p.lon - a.lon) * kx, py = (p.lat - a.lat) * ky, bx = (b.lon - a.lon) * kx, by = (b.lat - a.lat) * ky, L = bx * bx + by * by;
    var t = L ? Math.max(0, Math.min(1, (px * bx + py * by) / L)) : 0; return { t: t, d: Math.hypot(px - t * bx, py - t * by) };
  }
  function renderRt() {
    var b = $('rtBody'); b.textContent = '';
    var c = h('div', 'card rtsel');
    function sel(lbl, key, def) { var l = h('label', null, lbl), s = h('select', 'sel flat'); GOV.forEach(function (g) { var o = h('option', null, g.n); o.value = g.n; s.appendChild(o); }); s.value = RT[key] || def; RT[key] = s.value; s.addEventListener('change', function () { RT[key] = s.value; RT.geo = null; renderRt(); }); l.appendChild(s); c.appendChild(l); }
    sel('من', 'a', gov); sel('إلى', 'b', gov === 'دمشق' ? 'حلب' : 'دمشق');
    var sw = h('button', 'btn', '⇅ بدّل الاتجاه'); sw.type = 'button'; sw.addEventListener('click', function () { var t = RT.a; RT.a = RT.b; RT.b = t; RT.geo = null; renderRt(); }); c.appendChild(sw);
    b.appendChild(c);
    if (RT.a === RT.b) { b.appendChild(h('p', 'meta', 'اختار مدينتين مختلفتين.')); return; }
    var A = govBy(RT.a), B = govBy(RT.b), key = RT.a + '>' + RT.b;
    if (!RT.geo || RT.geo.key !== key) {
      RT.geo = { key: key, line: [[A.lat, A.lon], [B.lat, B.lon]], km: null, min: null, est: true };
      var url = 'https://router.project-osrm.org/route/v1/driving/' + A.lon + ',' + A.lat + ';' + B.lon + ',' + B.lat + '?overview=simplified&geometries=geojson';
      ftimeout(url, null, 12000).then(function (r) { return r.json(); }).then(function (j) {
        if (!j.routes || !j.routes.length || RT.geo.key !== key) return; var rt = j.routes[0];
        RT.geo = { key: key, line: rt.geometry.coordinates.map(function (x) { return [x[1], x[0]]; }), km: rt.distance / 1000, min: rt.duration / 60, est: false }; if (cur === 'rt') renderRt();
      }).catch(function () {});
    }
    var G = RT.geo, line = G.line, tot = 0, cum = [0], i;
    for (i = 1; i < line.length; i++) { tot += dist({ lat: line[i - 1][0], lon: line[i - 1][1] }, { lat: line[i][0], lon: line[i][1] }); cum.push(tot); }
    var km = G.km != null ? G.km : tot * 1.28 / 1000, mins = G.min != null ? G.min : km / 65 * 60;
    var sm = h('div', 'card rtsum'); var ic = h('span', 'sosic'); ic.innerHTML = (window.ic3d && ic3d('compass', 48)) || ''; sm.appendChild(ic);
    var tx = h('div'); tx.appendChild(h('b', null, RT.a + ' ← ' + RT.b)); tx.appendChild(h('small', null, (G.est ? 'تقريباً ' : '') + Math.round(km) + ' كم · ' + (mins >= 60 ? Math.floor(mins / 60) + ' س و ' + Math.round(mins % 60) + ' د' : Math.round(mins) + ' د') + (G.est ? ' (تقدير تقريبي)' : ''))); sm.appendChild(tx); b.appendChild(sm);
    /* العناصر على الطريق: أقل من 6 كم عن الخط */
    var items = [], WK = { fuel: 1, rest: 1, hospital: 1, crossing: 1, checkpoint: 1 };
    function add(p, t, id, kind, isR) {
      var best = null, i2; for (i2 = 1; i2 < line.length; i2++) { var pr = segProj(p, { lat: line[i2 - 1][0], lon: line[i2 - 1][1] }, { lat: line[i2][0], lon: line[i2][1] }); if (pr.d < 6000 && (!best || pr.d < best.d)) best = { d: pr.d, pos: cum[i2 - 1] + pr.t * (cum[i2] - cum[i2 - 1]) }; }
      if (best) items.push({ p: p, t: t, id: id, kind: kind, isR: isR, pos: best.pos, d: best.d });
    }
    reports.forEach(function (r) { if (live(r) && r.lat != null) add(r, 'reports', r.id, r.type, true); });
    facs.forEach(function (f) { if (facOk(f) && WK[f.kind]) add(f, 'facilities', f.id, f.kind, false); });
    Object.keys(osm).forEach(function (k) { var p = osm[k]; if (WK[p.kind] && !oldO(p)) add(p, 'osm', p.id, p.kind, false); });
    items.sort(function (x, y) { return x.pos - y.pos; });
    var rep = items.filter(function (x) { return x.isR; }).length;
    b.appendChild(h('div', 'sec')).appendChild(h('h2', null, 'على الطريق (' + items.length + ')'));
    if (rep) b.lastChild.appendChild(h('span', 'tag warn', rep + ' بلاغ فعّال'));
    var ul = h('ul', 'list'); b.appendChild(ul);
    if (!items.length) ul.appendChild(h('li', 'empty', 'ما في بلاغات ولا خدمات مسجّلة على هالطريق حالياً.'));
    var shown = 0, seenK = {};
    items.forEach(function (x) {
      if (shown >= 40) return; var nm = x.isR ? R[x.kind].n + (x.p.road ? ' · ' + x.p.road : '') : (x.p.name || F[x.kind].n);
      if (!x.isR && !x.p.name) { var kk = x.kind + Math.round(x.pos / 8000); if (seenK[kk]) return; seenK[kk] = 1; }
      shown++;
      var li = h('li'), bt = h('button', 'rcard'); bt.type = 'button'; bt.appendChild(circ(x.kind, x.isR ? R[x.kind].c : F[x.kind].c));
      var d = h('div'); var t3 = h('h3', null, nm); if (!x.isR && x.p.name) t3.setAttribute('data-nt', '1'); d.appendChild(t3);
      d.appendChild(h('p', 'meta pl', 'بعد ' + Math.round(x.pos / 1000) + ' كم من ' + RT.a + (x.d > 800 ? ' · ' + fmtD(x.d) + ' عن الطريق' : ''))); bt.appendChild(d);
      if (x.isR) { var tg = h('div', 'tags'); tg.appendChild(h('span', 'tag', ago(x.p.at))); bt.appendChild(tg); }
      bt.addEventListener('click', function () { openOnMap(x.p.lat, x.p.lon, x.t, x.id, 14); });
      li.appendChild(bt); ul.appendChild(li);
    });
    var row = h('div', 'row rtbtn'); var mb = h('button', 'btn blue', 'افتح الطريق على الخريطة'); mb.type = 'button';
    mb.addEventListener('click', function () { go('map'); try { clearRoute(); routeLine = L.polyline(line, { color: '#1565c0', weight: 6, opacity: .88 }).addTo(map); map.fitBounds(routeLine.getBounds(), { paddingTopLeft: [30, 130], paddingBottomRight: [30, 190] }); $('routeTxt').textContent = RT.a + ' ← ' + RT.b + ' · ' + Math.round(km) + ' كم'; $('route').hidden = false; } catch (e) {} });
    var sb = h('button', 'btn', 'شارك الطريق'); sb.type = 'button';
    sb.addEventListener('click', function () { shareCard({ kind: 'compass', title: RT.a + ' ← ' + RT.b, sub: 'حالة الطريق من دربك', chips: [['المسافة', Math.round(km) + ' كم'], ['بلاغات فعّالة', String(rep)]], tag: 'طريقي', text: 'حالة طريق ' + RT.a + ' ← ' + RT.b + ' الآن (' + rep + ' بلاغ فعّال)', url: SITE }); });
    row.appendChild(mb); row.appendChild(sb); b.appendChild(row);
    b.appendChild(h('p', 'attrib', 'المسافة والوقت تقديريان من خدمة OSRM المجانية. العناصر: بلاغات فعّالة + محطات وقود ومشافي ومعابر ضمن 6 كم من الخط.'));
  }

  /* ===== مدينتي + مراسلو المدينة ===== */
  var LEAD = { gov: null, rows: null, err: false };
  function lvl(p) { return p >= 80 ? ['سفير المدينة', 'm1'] : p >= 30 ? ['عين ' + gov, 'star'] : p >= 10 ? ['مراسل الحي', 'mega'] : ['مساهم', 'check']; }
  function loadLead() {
    if (!remote || LEAD.gov === gov && (LEAD.rows || LEAD.err)) return;
    LEAD.gov = gov; LEAD.rows = null; LEAD.err = false;
    rpc('city_leaders', { p_gov: gov }).then(function (r) { LEAD.rows = r || []; if (cur === 'city') renderCity(); }).catch(function () { LEAD.err = true; if (cur === 'city') renderCity(); });
  }
  function renderCity() {
    var b = $('cityBody'); b.textContent = '';
    var hero = h('div', 'cityhero'); var s = h('select', 'sel flat'); GOV.forEach(function (g) { var o = h('option', null, g.n); o.value = g.n; s.appendChild(o); }); s.value = gov; s.addEventListener('change', function () { setGov(s.value, 'gov'); LEAD.gov = null; renderCity(); });
    hero.appendChild(h('small', null, 'مدينتي')); var hh = h('h2', null, gov); hero.appendChild(hh); hero.appendChild(s); b.appendChild(hero);
    var K = [['bakery', 'مخابز'], ['pharmacy', 'صيدليات'], ['fuel', 'محروقات'], ['hospital', 'مشافي']], cnt = {};
    K.forEach(function (k) { cnt[k[0]] = 0; });
    Object.keys(osm).forEach(function (k) { var p = osm[k]; if (cnt[p.kind] != null && !oldO(p) && govOf(p) === gov) cnt[p.kind]++; });
    facs.forEach(function (f) { if (cnt[f.kind] != null && facOk(f) && govOf(f) === gov) cnt[f.kind]++; });
    var g4 = h('div', 'citystats');
    K.forEach(function (k) { var x = h('div', 'cs'); x.innerHTML = (window.ic3d && ic3d(k[0], 40)) || ''; x.appendChild(h('b', null, String(cnt[k[0]]))); x.appendChild(h('small', null, k[1])); g4.appendChild(x); });
    b.appendChild(g4);
    var nl = liveIn().length; var st = h('div', 'card cityrep'); st.appendChild(h('b', null, nl + ' بلاغ فعّال هلق')); st.appendChild(h('small', null, 'بالمحافظة · بتتحدّث كل بضع دقايق')); var rb = h('button', 'btn', 'شوف البلاغات'); rb.type = 'button'; rb.addEventListener('click', function () { feedType = null; feedTab = 'all'; feedGov = ''; feedNear = false; go('feed'); }); st.appendChild(rb); b.appendChild(st);
    var sec = h('div', 'sec'); sec.appendChild(h('h2', null, 'مراسلو ' + gov + ' هالأسبوع')); b.appendChild(sec);
    var lb = h('div', 'card lead'); b.appendChild(lb);
    if (!remote) lb.appendChild(h('p', 'meta', 'لوحة الشرف بتشتغل أونلاين.'));
    else if (LEAD.err) lb.appendChild(h('p', 'meta', 'لوحة الشرف بتظهر بعد تفعيل التحديث على الخادم. ضيف بلاغ أو خدمة وانت بتساهم بالنقاط.'));
    else if (!LEAD.rows) lb.appendChild(h('p', 'meta', 'عم نحمّل…'));
    else if (!LEAD.rows.length) lb.appendChild(h('p', 'meta', 'ما حدا ساهم هالأسبوع بـ' + gov + '. كون أول مراسل! اضغط + وبلّغ أو ضيف خدمة.'));
    else LEAD.rows.slice(0, 8).forEach(function (r, i) {
      var row = h('div', 'ld'); var md = h('span', 'md'); md.innerHTML = (window.ic3d && ic3d(i < 3 ? 'm' + (i + 1) : 'check', 30)) || String(i + 1); row.appendChild(md);
      var d = h('div'); d.appendChild(h('b', null, r.name || 'مساهم')); var L2 = lvl(r.points); d.appendChild(h('small', null, L2[0] + ' · ' + r.reports + ' بلاغ، ' + r.facilities + ' خدمة')); row.appendChild(d); row.appendChild(h('span', 'pt', r.points + ' نقطة')); lb.appendChild(row);
    });
    lb.appendChild(h('p', 'meta', 'النقاط: بلاغ = 1، إضافة خدمة = 3. بتتصفّر كل أسبوع. الاسم بيظهر بس لو كتبته بحسابك.'));
    var sh = h('button', 'btn primary', 'شارك مدينتي مع أصحابك'); sh.type = 'button';
    sh.addEventListener('click', function () { shareCard({ kind: 'trophy', title: gov, sub: 'مدينتي على دربك', chips: [['مخابز', String(cnt.bakery)], ['صيدليات', String(cnt.pharmacy)]], tag: 'مدينتي', text: gov + ' على دربك: ' + cnt.bakery + ' مخبز، ' + cnt.pharmacy + ' صيدلية، ' + cnt.fuel + ' محطة وقود', url: SITE }); });
    b.appendChild(sh); loadLead();
  }

  /* ===== اليوم: بحث + اختصارات + الآن حواليك ===== */
  function renderToday() {
    var sh = $('homeShort'); if (sh) {
      sh.textContent = '';
      [['sos', 'بطاقة الطوارئ', function () { go('em'); }], ['compass', 'طريقي', function () { go('rt'); }], ['trophy', 'مدينتي', function () { go('city'); }]].forEach(function (x) {
        var b = h('button', 'short'); b.type = 'button'; var i = h('span', 'si'); i.innerHTML = (window.ic3d && ic3d(x[0], 44)) || ''; b.appendChild(i); b.appendChild(h('b', null, x[1])); b.addEventListener('click', x[2]); sh.appendChild(b);
      });
    }
    var nb = $('homeNear'); if (!nb) return; nb.textContent = '';
    if (!me) { nb.hidden = true; return; }
    var KS = [['bakery', 'فرن'], ['pharmacy', 'صيدلية'], ['fuel', 'محطة وقود']], best = {};
    function consider(p, t) { if (!KS.some(function (k) { return k[0] === p.kind; }) || p.lat == null) return; var d = dist(me, p); if (d > 8000) return; if (!best[p.kind] || d < best[p.kind].d) best[p.kind] = { p: p, d: d, t: t }; }
    Object.keys(osm).forEach(function (k) { var p = osm[k]; if (!oldO(p)) consider(p, 'osm'); });
    facs.forEach(function (f) { if (facOk(f)) consider(f, 'facilities'); });
    var any = false, sec = h('div', 'sec'); sec.appendChild(h('h2', null, 'الآن حواليك')); nb.appendChild(sec);
    KS.forEach(function (k) {
      var x = best[k[0]]; if (!x) return; any = true;
      var b = h('button', 'card nearc'); b.type = 'button'; kcol(b, F[k[0]].c); var i = h('span', 'ci ci3'); i.innerHTML = (window.ic3d && ic3d(k[0], 52)) || ''; b.appendChild(i);
      var d = h('div'); var t3 = h('b', null, x.p.name || ('أقرب ' + k[1])); if (x.p.name) t3.setAttribute('data-nt', '1'); d.appendChild(t3); d.appendChild(h('small', null, 'أقرب ' + k[1] + ' · ' + placeLabel(x.p))); b.appendChild(d);
      b.appendChild(h('span', 'nd', fmtD(x.d))); b.addEventListener('click', function () { openOnMap(x.p.lat, x.p.lon, x.t, x.p.id, 17); }); nb.appendChild(b);
    });
    nb.hidden = !any;
  }
  var hs = $('homeSearch'); if (hs) hs.addEventListener('click', function () { go('svc'); setTimeout(function () { try { $('svcQ').focus(); } catch (e) {} }, 250); });

  /* ===== ملخص الصباح اليومي (بيوصل إشعار كل صباح بحسب محافظتك) ===== */
  function dailyOn() { return lsGet('dk_daily') !== '0'; }
  function pushSync(sub) {
    var go2 = function (s) {
      if (!s) return Promise.resolve(); var j = s.toJSON(), k = j.keys || {};
      return rpc('save_push2', { p_endpoint: s.endpoint, p_p256dh: k.p256dh, p_auth: k.auth, p_gov: gov, p_daily: dailyOn() }).then(function () { lsSet('dk_pushsync', new Date().toISOString().slice(0, 10) + '|' + gov + '|' + (dailyOn() ? 1 : 0)); });
    };
    if (sub) return go2(sub);
    return pushGet().then(function (st) { return go2(st.sub); });
  }
  function pushSyncMaybe() {
    if (!remote || !pushOk()) return;
    var key = new Date().toISOString().slice(0, 10) + '|' + gov + '|' + (dailyOn() ? 1 : 0);
    if (lsGet('dk_pushsync') === key) return;
    pushGet().then(function (st) { if (st.sub && Notification.permission === 'granted') return pushSync(st.sub); }).catch(function () {});
  }

  renderChips();
  if (remote) {
    handleAuthHash(); feedCache(); syncMine();
    setTimeout(function () { refresh(); }, Math.random() * 1500);   /* توزيع الطلبات وقت الذروة */
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, function () { var idle = Date.now() - lastAct > 600000; lastAct = Date.now(); if (idle) refresh(); }, { passive: true, capture: true }); });
    (function tick() { setTimeout(function () { if (!document.hidden && Date.now() - lastAct < 600000) refresh(); tick(); }, 150000 + Math.random() * 60000); })();   /* كل 2.5–3.5 دقيقة، وبس لو المستخدم فعلاً عم يستعمل التطبيق */
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
  }
  else { initLocal(); }
  /* بدون نت: بنظهر تنبيه وبنمنع الإضافة (التطبيق بيشتغل أونلاين بس) */
  function setOnline(v) { online = v; $('offline').hidden = v; if (v) { refresh(); loadWx(); } }
  setOnline(navigator.onLine !== false);
  window.addEventListener('online', function () { setOnline(true); });
  window.addEventListener('offline', function () { setOnline(false); });
  drawPins(); go('home', { root: true });
  addCurated(); refreshO(); plLoad(); loadBase(); loadCx(); chkVer(); setTimeout(showWelcome, 1800); setInterval(function () { if (!document.hidden) chkVer(); }, 3600000); loadChg(); loadRates(); loadAlerts(); pushCheck(); setInterval(function () { if (!document.hidden) { loadChg(); loadRates(); loadAlerts(); } }, 900000); loadCountry(); loadWx(); setOsmStat();
  window.__dkReady = 1;
  setTimeout(function () { var sp = $('splash'); if (!sp) return; sp.classList.add('out'); setTimeout(function () { if (sp.parentNode) sp.remove(); }, 400); }, 1100);
  if ($('splash')) $('splash').addEventListener('click', function () { this.classList.add('out'); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') { var regSW = function () { navigator.serviceWorker.register('sw.js').catch(function () {}); }; if (document.readyState === 'complete') regSW(); else window.addEventListener('load', regSW); }
})();
