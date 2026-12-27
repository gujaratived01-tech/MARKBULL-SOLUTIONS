(function () {
  const cfg = window.APP_CONFIG || {};
  const isSupabaseConfigured = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const sb = isSupabaseConfigured
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
    : null;

  const LOGO_URL = 'assets/markbull-solutions-logo.jpg';
  const DEMO_STORAGE_KEY = 'markbull_demo_cards_v1';
  const DEMO_PASS_KEY = 'markbull_demo_pass_v1';
  const SESSION_PASS_KEY = 'markbull_admin_session_token';

  const CARD_THEMES = {
    'ivory-onyx': {
      name: 'Ivory & Onyx',
      bg: '#080808',
      cardBg: '#f4f4f4',
      cardBorder: 'rgba(255,255,255,0.1)',
      text: '#111111',
      subText: '#555555',
      avatarBg: '#171717',
      avatarText: '#ffffff',
      btnOddBg: '#171717',
      btnOddText: '#ffffff',
      btnEvenBg: '#dedede',
      btnEvenText: '#111111'
    },
    'obsidian-gold': {
      name: 'Obsidian Gold',
      bg: '#060606',
      cardBg: '#111111',
      cardBorder: 'rgba(212,175,55,0.45)',
      text: '#f5f5f5',
      subText: '#b5a269',
      avatarBg: '#1a1710',
      avatarText: '#d4af37',
      btnOddBg: '#d4af37',
      btnOddText: '#080808',
      btnEvenBg: '#1d1d1d',
      btnEvenText: '#f5f5f5'
    },
    'royal-navy': {
      name: 'Midnight Navy',
      bg: '#060c18',
      cardBg: '#f8fafc',
      cardBorder: 'rgba(255,255,255,0.12)',
      text: '#0f172a',
      subText: '#475569',
      avatarBg: '#0f172a',
      avatarText: '#ffffff',
      btnOddBg: '#0f172a',
      btnOddText: '#ffffff',
      btnEvenBg: '#e2e8f0',
      btnEvenText: '#0f172a'
    },
    'emerald-noir': {
      name: 'Emerald Ivory',
      bg: '#05120d',
      cardBg: '#f3f7f5',
      cardBorder: 'rgba(255,255,255,0.12)',
      text: '#0b2e22',
      subText: '#446357',
      avatarBg: '#0b2e22',
      avatarText: '#ffffff',
      btnOddBg: '#0b2e22',
      btnOddText: '#ffffff',
      btnEvenBg: '#dce8e2',
      btnEvenText: '#0b2e22'
    },
    'burgundy-silk': {
      name: 'Bordeaux Cream',
      bg: '#14060a',
      cardBg: '#faf6f4',
      cardBorder: 'rgba(255,255,255,0.12)',
      text: '#3b0d19',
      subText: '#6e4750',
      avatarBg: '#4a1220',
      avatarText: '#ffffff',
      btnOddBg: '#4a1220',
      btnOddText: '#ffffff',
      btnEvenBg: '#ebe0dc',
      btnEvenText: '#3b0d19'
    },
    'matte-carbon': {
      name: 'Matte Stealth',
      bg: '#050505',
      cardBg: '#111111',
      cardBorder: 'rgba(255,255,255,0.18)',
      text: '#f5f5f5',
      subText: '#999999',
      avatarBg: '#1c1c1c',
      avatarText: '#ffffff',
      btnOddBg: '#f2f2f2',
      btnOddText: '#080808',
      btnEvenBg: '#1c1c1c',
      btnEvenText: '#f5f5f5'
    }
  };

  function getTheme(key) {
    return CARD_THEMES[key] || CARD_THEMES['ivory-onyx'];
  }

  function compressLogoImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please select a valid image file'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image'));
        img.onload = () => {
          const maxDim = 360;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/webp', 0.85));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const PRESETS = {
    google_review: {
      label: 'Rate Us on Google',
      sub: 'Leave a quick Google review',
      placeholder: 'https://g.page/r/YOUR_PLACE_ID/review',
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`
    },
    instagram: {
      label: 'Follow on Instagram',
      sub: '@yourhandle',
      placeholder: 'https://instagram.com/yourhandle',
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`
    },
    youtube: {
      label: 'Subscribe on YouTube',
      sub: 'Watch our latest videos',
      placeholder: 'https://youtube.com/@yourchannel',
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>`
    },
    whatsapp: {
      label: 'Chat on WhatsApp',
      sub: 'Message us directly',
      placeholder: 'Enter mobile number (e.g. 9876543210)',
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`
    },
    upi: {
      label: 'Pay Here (UPI)',
      sub: 'GPay · PhonePe · Paytm · BHIM',
      placeholder: 'Enter UPI ID (e.g. 9876543210@ybl)',
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12"/><path d="M6 8h12"/><path d="M6 13l8.5 8"/><path d="M6 13h3a4 4 0 0 0 0-8"/></svg>`
    },
    facebook: {
      label: 'Follow on Facebook',
      sub: 'Like our page',
      placeholder: 'https://facebook.com/yourpage',
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`
    },
    website: {
      label: 'Visit Website / Menu',
      sub: 'Explore our catalog',
      placeholder: 'https://yourwebsite.com',
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
    },
    custom: {
      label: 'Special Offer / Link',
      sub: 'Tap to open',
      placeholder: 'https://example.com',
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
    }
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  function normalizeUrl(raw, linkType = '', bizName = '') {
    let s = String(raw || '').trim();
    if (!s) return '';
    if (linkType === 'whatsapp') {
      if (/^https?:\/\//i.test(s)) return s;
      if (/^wa\.me\//i.test(s)) return 'https://' + s;
      const digits = s.replace(/[^\d]/g, '');
      if (digits.length === 10) return `https://wa.me/91${digits}`;
      if (digits.length > 0) return `https://wa.me/${digits}`;
    }
    if (linkType === 'upi') {
      const buildUpiLink = (schemeBase, rawPa, name) => {
        const cleanPa = String(rawPa || '').trim();
        const cleanPn = encodeURIComponent(String(name || 'Merchant').trim());
        return `${schemeBase}?pa=${cleanPa}&pn=${cleanPn}&cu=INR`;
      };
      const appMatch = s.match(/^(upi:\/\/pay|tez:\/\/upi\/pay|phonepe:\/\/pay|paytmmp:\/\/pay)(?:\?(.*))?$/i);
      if (appMatch) {
        const schemeBase = appMatch[1];
        const query = appMatch[2] || '';
        const paMatch = query.match(/(?:^|&)pa=([^&]+)/i);
        const pnMatch = query.match(/(?:^|&)pn=([^&]+)/i);
        const existingPa = paMatch ? decodeURIComponent(paMatch[1]).trim() : '';
        const existingPn = pnMatch ? decodeURIComponent(pnMatch[1]).trim() : '';
        if (existingPa) {
          return buildUpiLink(schemeBase, existingPa, bizName || existingPn || 'Merchant');
        }
        return s;
      }
      // Convert plain UPI ID (e.g. shop@okicici) to clean UPI intent link with raw @
      if (/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(s)) {
        return buildUpiLink('upi://pay', s, bizName || 'Merchant');
      }
      return s;
    }
    if (linkType === 'google_review' && /^ChIJ[A-Za-z0-9_-]{10,}$/.test(s)) {
      return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(s)}`;
    }
    if (!/^(https?:|mailto:|tel:|whatsapp:|upi:)/i.test(s)) {
      s = 'https://' + s.replace(/^\/+/, '');
    }
    if (linkType === 'google_review') {
      const converted = convertMapsPlaceUrlToReview(s);
      if (converted) return converted;
      // Never append /review to maps.app.goo.gl (Firebase Dynamic Links break with /review)
      if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(s)) {
        return s.replace(/\/review(\?|$)/i, '$1');
      }
      // Only append /review to g.page links
      if (/^https?:\/\/g\.page\//i.test(s) && !/\/review\/?(\?.*)?$/i.test(s)) {
        const [base, query] = s.split('?');
        const cleanBase = base.replace(/\/+$/, '') + '/review';
        return query ? `${cleanBase}?${query}` : cleanBase;
      }
    }
    return s;
  }

  function isDirectGoogleReviewUrl(url) {
    const u = String(url || '').toLowerCase();
    return u.includes('writereview') || u.includes('g.page/r/') || u.includes('#lrd=') || /^chij[a-z0-9_-]{10,}$/i.test(url.trim());
  }

  function convertMapsPlaceUrlToReview(rawUrl) {
    const s = String(rawUrl || '').trim();
    const fidMatch = s.match(/!1s(0x[0-9a-fA-F]+:0x[0-9a-fA-F]+)/);
    if (!fidMatch) return null;
    const placeMatch = s.match(/\/maps\/place\/([^/@]+)/);
    const shopName = placeMatch ? decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')) : 'Review';
    return `https://www.google.com/search?q=${encodeURIComponent(shopName)}#lrd=${fidMatch[1]},3`;
  }

  async function resolveShortMapsUrl(shortUrl) {
    const endpoint = (cfg.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
    if (!endpoint) return null;
    try {
      const res = await fetch(`${endpoint}?resolveMaps=${encodeURIComponent(shortUrl)}`);
      const data = await res.json();
      if (data && data.ok && data.reviewUrl) return data.reviewUrl;
    } catch (_) {}
    return null;
  }

  function getDefaultReviewSuggestions(bizName) {
    const name = (bizName || 'this place').trim();
    return [
      `Amazing experience at ${name}! Friendly staff and great quality. Highly recommended!`,
      `Best service in town! Loved everything about ${name}. Will definitely visit again.`,
      `Super clean, welcoming atmosphere and very helpful team at ${name}. 5 stars!`,
      `Top-notch quality and quick service. ${name} never disappoints!`,
      `Had a wonderful time at ${name}. Great value for money and polite staff.`,
      `Truly impressed with the professionalism and care at ${name}. Must visit!`,
      `Everything was smooth from start to finish. Thank you ${name} for the great service!`,
      `Great ambiance and outstanding customer support. Strongly recommend ${name}!`,
      `One of my favorite places! Always consistent quality at ${name}.`,
      `Exceeded my expectations! 5/5 experience at ${name}.`
    ];
  }

  function syncCardsToGoogleSheet(cardsArray) {
    const url = (cfg.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
    if (!url || !cardsArray || !cardsArray.length) return;
    const payload = {
      cards: cardsArray.map((c) => ({
        id: c.id,
        card_type: inferCardType(c.id, c.card_type),
        status: c.status || 'unconfigured',
        business_name: c.business_name || '',
        owner_name: c.owner_name || '',
        owner_phone: c.owner_phone || '',
        scan_count: c.scan_count || 0,
        created_at: c.created_at || new Date().toISOString(),
        updated_at: c.updated_at || new Date().toISOString(),
        card_url: getCardUrl(c.id)
      }))
    };
    fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }

  function deleteCardFromGoogleSheet(id) {
    const url = (cfg.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
    if (!url || !id) return;
    fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ action: 'delete', id: String(id) })
    }).catch(() => {});
  }

  function syncAllCardsToGoogleSheet(cardsArray) {
    const url = (cfg.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
    if (!url) return;
    const payload = {
      action: 'syncAll',
      cards: (cardsArray || []).map((c) => ({
        id: c.id,
        card_type: inferCardType(c.id, c.card_type),
        status: c.status || 'unconfigured',
        business_name: c.business_name || '',
        owner_name: c.owner_name || '',
        owner_phone: c.owner_phone || '',
        scan_count: c.scan_count || 0,
        created_at: c.created_at || new Date().toISOString(),
        updated_at: c.updated_at || new Date().toISOString(),
        card_url: getCardUrl(c.id)
      }))
    };
    fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }

  function getBaseUrl() {
    if (cfg.PUBLIC_BASE_URL) {
      return cfg.PUBLIC_BASE_URL.replace(/\/+$/, '') + '/';
    }
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.pathname = url.pathname
      .replace(/\/admin\/?$/, '/')
      .replace(/\/c\/\d+\/?$/, '/');
    return url.toString();
  }

  function getCardUrl(cardId) {
    const url = new URL(getBaseUrl());
    url.searchParams.set('id', String(cardId));
    return url.toString();
  }

  function getAdminUrl() {
    const url = new URL(getBaseUrl());
    url.searchParams.set('page', 'admin');
    return url.toString();
  }

  function parseRoute() {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    const pageParam = params.get('page');
    const path = window.location.pathname.replace(/\/+$/, '');

    if (pageParam === 'admin' || path === '/admin') {
      return { view: 'admin' };
    }
    if (idParam && /^[A-Za-z0-9_-]+$/.test(idParam)) {
      return { view: 'card', cardId: idParam };
    }
    const match = path.match(/\/c\/([A-Za-z0-9_-]+)$/);
    if (match) {
      return { view: 'card', cardId: match[1] };
    }
    return { view: 'home' };
  }

  function inferCardType(cardId, explicitType) {
    if (explicitType === 'pvc' || explicitType === 'nfc') return explicitType;
    return String(cardId || '').toUpperCase().includes('PVC') ? 'pvc' : 'nfc';
  }

  function formatMarkbullId(prefix, num) {
    return `${prefix}${num}`;
  }

  function getNextCardNumber(cards) {
    let maxN = 0;
    for (const c of cards || []) {
      const m = String(c.id || '').match(/(\d+)$/);
      if (m) maxN = Math.max(maxN, Number(m[1]));
    }
    return maxN + 1;
  }

  function getSessionPass() {
    return sessionStorage.getItem(SESSION_PASS_KEY) || '';
  }

  function setSessionPass(pass) {
    if (pass) sessionStorage.setItem(SESSION_PASS_KEY, pass);
    else sessionStorage.removeItem(SESSION_PASS_KEY);
  }

  // ============================================================
  // Data Layer (Supabase + Local Demo Fallback)
  // ============================================================
  function demoLoadCards() {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    const seed = [
      { id: 'MARKBULL-NFC-1', card_type: 'nfc', status: 'unconfigured', business_name: '', tagline: '', theme_color: '#171717', logo_url: '', links: [], scan_count: 0 },
      { id: 'MARKBULL-PVC-2', card_type: 'pvc', status: 'unconfigured', business_name: '', tagline: '', theme_color: '#171717', logo_url: '', links: [], scan_count: 0 }
    ];
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function demoSaveCards(cards) {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(cards));
  }

  function demoGetPass() {
    return localStorage.getItem(DEMO_PASS_KEY) || cfg.DEFAULT_DEMO_PASSWORD || 'admin123';
  }

  const api = {
    async getCard(id) {
      if (!isSupabaseConfigured) {
        return demoLoadCards().find((c) => String(c.id) === String(id)) || null;
      }
      const { data, error } = await sb.rpc('get_public_card', { p_id: String(id) });
      if (error) throw error;
      return data;
    },

    async incrementScan(id) {
      if (!isSupabaseConfigured) {
        const cards = demoLoadCards();
        const c = cards.find((x) => String(x.id) === String(id));
        if (c && c.status === 'active') {
          c.scan_count = (c.scan_count || 0) + 1;
          demoSaveCards(cards);
          return c.scan_count;
        }
        return 0;
      }
      const { data } = await sb.rpc('increment_scan', { p_id: String(id) });
      return Number(data || 0);
    },

    async login(password) {
      if (!isSupabaseConfigured) {
        if (password !== demoGetPass()) throw new Error('Incorrect password');
        return password;
      }
      const { data, error } = await sb.rpc('admin_login', { p_password: password });
      if (error) throw error;
      return data;
    },

    async verifyAdmin(token) {
      if (!isSupabaseConfigured) {
        return token === demoGetPass();
      }
      const { data, error } = await sb.rpc('is_valid_admin_auth', { p_auth: token });
      if (error) throw error;
      return Boolean(data);
    },

    async logout(token) {
      if (!isSupabaseConfigured || !token) return;
      await sb.rpc('admin_logout', { p_token: token }).catch(() => {});
    },

    async listCards(password) {
      if (!isSupabaseConfigured) {
        if (password !== demoGetPass()) throw new Error('Invalid admin password');
        return demoLoadCards();
      }
      const { data, error } = await sb.rpc('admin_list_cards', { p_password: password });
      if (error) throw error;
      return data || [];
    },

    async upsertCard(password, card) {
      const cardType = inferCardType(card.id, card.card_type);
      if (!isSupabaseConfigured) {
        if (password !== demoGetPass()) throw new Error('Invalid admin password');
        const cards = demoLoadCards();
        const idx = cards.findIndex((c) => String(c.id) === String(card.id));
        const now = new Date().toISOString();
        const updated = {
          ...card,
          id: String(card.id),
          card_type: cardType,
          scan_count: idx >= 0 ? cards[idx].scan_count : 0,
          created_at: idx >= 0 && cards[idx].created_at ? cards[idx].created_at : now,
          updated_at: now
        };
        if (idx >= 0) cards[idx] = updated;
        else cards.push(updated);
        demoSaveCards(cards);
        syncCardsToGoogleSheet([updated]);
        return updated;
      }
      const { data, error } = await sb.rpc('admin_upsert_card', {
        p_password: password,
        p_id: String(card.id),
        p_card_type: cardType,
        p_status: card.status,
        p_business_name: card.business_name,
        p_owner_name: card.owner_name || '',
        p_owner_phone: card.owner_phone || '',
        p_tagline: card.tagline,
        p_theme_color: card.theme_color,
        p_logo_url: card.logo_url,
        p_links: card.links
      });
      if (error) throw error;
      syncCardsToGoogleSheet([data]);
      return data;
    },

    async batchCreate(password, cardType, prefix, startNum, count) {
      if (!isSupabaseConfigured) {
        if (password !== demoGetPass()) throw new Error('Invalid admin password');
        const cards = demoLoadCards();
        const createdIds = [];
        const createdObjs = [];
        const now = new Date().toISOString();
        for (let i = startNum; i < startNum + count; i++) {
          const id = formatMarkbullId(prefix, i);
          if (!cards.some((c) => String(c.id) === id)) {
            const obj = { id, card_type: cardType, status: 'unconfigured', business_name: '', owner_name: '', owner_phone: '', tagline: '', theme_color: 'ivory-onyx', logo_url: '', links: [], scan_count: 0, created_at: now, updated_at: now };
            cards.push(obj);
            createdIds.push(id);
            createdObjs.push(obj);
          }
        }
        demoSaveCards(cards);
        syncCardsToGoogleSheet(createdObjs);
        return createdIds;
      }
      const { data, error } = await sb.rpc('admin_batch_create_cards', {
        p_password: password,
        p_card_type: cardType,
        p_prefix: prefix,
        p_start_num: startNum,
        p_count: count
      });
      if (error) throw error;
      const ids = Array.isArray(data) ? data : [];
      if (ids.length) {
        const now = new Date().toISOString();
        syncCardsToGoogleSheet(ids.map((id) => ({ id, card_type: cardType, status: 'unconfigured', created_at: now, updated_at: now })));
      }
      return ids;
    },

    async deleteCard(password, id) {
      if (!isSupabaseConfigured) {
        if (password !== demoGetPass()) throw new Error('Invalid admin password');
        demoSaveCards(demoLoadCards().filter((c) => String(c.id) !== String(id)));
        deleteCardFromGoogleSheet(id);
        return true;
      }
      const { data, error } = await sb.rpc('admin_delete_card', { p_password: password, p_id: String(id) });
      if (error) throw error;
      deleteCardFromGoogleSheet(id);
      return data;
    },

    async changePassword(token, newPass) {
      if (!isSupabaseConfigured) {
        if (token !== demoGetPass()) throw new Error('Session expired');
        if (newPass.trim().length < 6) throw new Error('Password must be at least 6 characters');
        localStorage.setItem(DEMO_PASS_KEY, newPass.trim());
        return true;
      }
      const { data, error } = await sb.rpc('admin_change_password', {
        p_token: token,
        p_new_password: newPass
      });
      if (error) throw error;
      return data;
    }
  };

  // ============================================================
  // Shared Chrome (Markbull Navbar & Footer)
  // ============================================================
  const appEl = document.getElementById('app');

  function demoBannerHtml() {
    if (isSupabaseConfigured) return '';
    return `<div class="mode-banner">LOCAL DEMO MODE — Add Supabase keys in <code>config.js</code> for live multi-phone QR scans.</div>`;
  }

  function navbarHtml(rightHtml = '') {
    return `
      <header class="mb-nav no-print">
        <div class="mb-nav-inner">
          <a class="mb-brand" href="${esc(getBaseUrl())}">
            <img src="${LOGO_URL}" alt="MARKBULL SOLUTIONS" onerror="this.style.display='none'" />
            <div class="mb-brand-text">
              <span class="mb-brand-name">MARKBULL</span>
              <span class="mb-brand-sub">SOLUTIONS</span>
            </div>
          </a>
          <div style="display:flex;align-items:center;gap:10px;">
            ${rightHtml}
          </div>
        </div>
      </header>
    `;
  }

  function footerHtml() {
    return `
      <footer class="mb-footer no-print">
        <span class="micro">© MARKBULL SOLUTIONS</span>
        <span class="micro">ONE TAP · ONE SCAN · ONE LINK</span>
      </footer>
    `;
  }

  // ============================================================
  // Home View
  // ============================================================
  function renderHome() {
    appEl.innerHTML = `
      ${demoBannerHtml()}
      ${navbarHtml(`<a href="${esc(getAdminUrl())}" class="btn btn-primary btn-sm">Admin Panel</a>`)}
      <div class="center-page">
        <div class="panel-card" style="text-align:left;max-width:520px;">
          <p class="kicker">ONE TAP · ONE SCAN · ONE LINK</p>
          <h1 class="display-h1" style="margin:14px 0 12px;">Smart QR &amp; NFC <span>Control.</span></h1>
          <p style="color:var(--muted);font-size:14px;line-height:1.8;margin-bottom:24px;">
            Generate numbered physical QR &amp; NFC cards, activate each card on its first scan with your admin password, and update Google Review, Instagram, and YouTube links anytime.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <a href="${esc(getAdminUrl())}" class="btn btn-primary">Open Admin Panel</a>
            <a href="${esc(getCardUrl('MARKBULL-NFC-1'))}" class="btn btn-secondary">Test MARKBULL-NFC-1</a>
          </div>
        </div>
      </div>
      ${footerHtml()}
    `;
  }

  // ============================================================
  // Public Customer Hub (?id=1) — Markbull Signature Contrast Card
  // ============================================================
  function renderPublicCard(card) {
    const t = getTheme(card.theme_color);
    const initials = (card.business_name || `M${card.id}`)
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'MB';
    const activeLinks = (card.links || []).filter((l) => l.enabled !== false && l.url);

    const linksHtml = activeLinks.length
      ? activeLinks
          .map((l, idx) => {
            const p = PRESETS[l.type] || PRESETS.custom;
            const href = normalizeUrl(l.url, l.type, card.business_name);
            const isOdd = idx % 2 === 0;
            const btnBg = isOdd ? t.btnOddBg : t.btnEvenBg;
            const btnText = isOdd ? t.btnOddText : t.btnEvenText;
            const hasSuggestions = l.type === 'google_review' && Array.isArray(l.suggestions) && l.suggestions.length > 0;
            const isUpiScheme = /^(upi:\/\/pay|tez:\/\/upi\/pay|phonepe:\/\/pay|paytmmp:\/\/pay)/i.test(href);
            return `
              <a class="hub-link-btn" href="${esc(href)}" ${hasSuggestions ? `data-review-idx="${idx}"` : (isUpiScheme ? `data-upi-idx="${idx}"` : `target="_blank" rel="noopener noreferrer"`)} style="background:${btnBg};color:${btnText};">
                <span class="hub-link-icon">${p.icon}</span>
                <span class="hub-link-text">
                  <span>${esc(l.label || p.label)}</span>
                  ${l.sub ? `<span class="hub-link-sub">${esc(l.sub)}</span>` : ''}
                </span>
                <span class="hub-link-arrow">↗</span>
              </a>
            `;
          })
          .join('')
      : `<p style="color:${t.subText};font-size:13px;text-align:center;margin-top:16px;">No links configured yet.</p>`;

    appEl.innerHTML = `
      ${demoBannerHtml()}
      <div class="hub-wrapper" style="background-color:${t.bg};">
        <div class="hub-card" style="background:${t.cardBg};color:${t.text};border:1px solid ${t.cardBorder};">
          <div class="hub-avatar" style="background:${t.avatarBg};color:${t.avatarText};">
            ${card.logo_url ? `<img src="${esc(card.logo_url)}" alt="${esc(card.business_name)}" />` : esc(initials)}
          </div>
          <h1 class="hub-title" style="color:${t.text};">${esc(card.business_name || `Card #${card.id}`)}</h1>
          ${card.tagline ? `<p class="hub-tagline" style="color:${t.subText};">${esc(card.tagline)}</p>` : ''}
          <div class="hub-links">${linksHtml}</div>
          <div class="hub-footer">
            <span class="micro" style="color:${t.subText};">MARKBULL SOLUTIONS · ${esc(card.id)}</span>
            <span class="micro" style="color:${t.subText};opacity:0.7;">ONE TAP · ONE SCAN · ONE LINK</span>
          </div>
        </div>
      </div>
      <div id="rev-modal-root"></div>
    `;

    document.querySelectorAll('[data-review-idx]').forEach((el) => {
      el.onclick = (e) => {
        e.preventDefault();
        const link = activeLinks[Number(el.getAttribute('data-review-idx'))];
        openReviewSuggestionsModal(link, normalizeUrl(link.url, link.type));
      };
    });

    document.querySelectorAll('[data-upi-idx]').forEach((el) => {
      el.onclick = (e) => {
        e.preventDefault();
        const link = activeLinks[Number(el.getAttribute('data-upi-idx'))];
        openUpiPayModal(normalizeUrl(link.url, 'upi', card.business_name), card.business_name);
      };
    });
  }

  function openUpiPayModal(upiUrl, bizName) {
    const root = document.getElementById('rev-modal-root');
    const paMatch = String(upiUrl).match(/[?&]pa=([^&]+)/i);
    const upiId = paMatch ? decodeURIComponent(paMatch[1]) : upiUrl;

    root.innerHTML = `
      <div class="rev-modal-backdrop">
        <div class="rev-modal" style="text-align:center;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <span class="kicker" style="color:#d4af37;">UPI PAYMENT</span>
            <button id="upi-close" class="btn btn-secondary btn-sm">✕</button>
          </div>
          <h2 style="font-size:18px;font-weight:800;margin-bottom:4px;">${esc(bizName || 'Pay via UPI')}</h2>
          <p style="font-size:12px;color:#999999;margin-bottom:16px;">
            Copy UPI ID or Save QR to scan in GPay / PhonePe / Paytm
          </p>
          <div style="background:#ffffff;padding:16px;display:inline-flex;flex-direction:column;align-items:center;gap:8px;border-radius:12px;margin-bottom:14px;">
            <div id="upi-qr-box"></div>
            <span style="color:#080808;font-size:12px;font-weight:700;">${esc(upiId)}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <a href="${esc(upiUrl)}" class="btn btn-primary btn-block">Open UPI App (GPay / PhonePe) ↗</a>
            <button type="button" id="upi-copy-btn" class="btn btn-secondary btn-block">Copy UPI ID (${esc(upiId)})</button>
            <button type="button" id="upi-save-qr" class="btn btn-secondary btn-block">Save UPI QR Image</button>
          </div>
        </div>
      </div>
    `;

    new QRCode(document.getElementById('upi-qr-box'), {
      text: upiUrl,
      width: 180,
      height: 180,
      correctLevel: QRCode.CorrectLevel.M
    });

    document.getElementById('upi-close').onclick = () => { root.innerHTML = ''; };
    document.getElementById('upi-copy-btn').onclick = async () => {
      try {
        await navigator.clipboard.writeText(upiId);
        toast('UPI ID copied! Paste in GPay / PhonePe / Paytm');
      } catch (_) {
        toast(upiId);
      }
    };
    document.getElementById('upi-save-qr').onclick = () => {
      const box = document.getElementById('upi-qr-box');
      const src = box?.querySelector('canvas')?.toDataURL('image/png') || box?.querySelector('img')?.src;
      if (!src) return;
      const a = document.createElement('a');
      a.href = src;
      a.download = `upi-${upiId}.png`;
      a.click();
      toast('QR saved — scan from Gallery in any UPI app');
    };
  }

  function openReviewSuggestionsModal(link, targetUrl) {
    const root = document.getElementById('rev-modal-root');
    const items = (link.suggestions || []).slice(0, 10);
    root.innerHTML = `
      <div class="rev-modal-backdrop">
        <div class="rev-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="color:#d4af37;font-size:16px;letter-spacing:2px;">★★★★★</span>
            <button id="rev-close" class="btn btn-secondary btn-sm">✕</button>
          </div>
          <h2 style="font-size:18px;font-weight:800;letter-spacing:-0.02em;margin-bottom:4px;">Tap a Review to Copy &amp; Post</h2>
          <p style="font-size:12px;color:#999999;margin-bottom:14px;">
            Tap any suggestion below — it copies automatically and opens Google Review so you can just paste &amp; submit.
          </p>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${items.map((txt, i) => `
              <button type="button" class="rev-suggestion-btn" data-copy-rev="${i}">
                <span>${esc(txt)}</span>
                <span style="font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#d4af37;flex-shrink:0;">Copy ↗</span>
              </button>
            `).join('')}
          </div>
          <a href="${esc(targetUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-block" style="margin-top:14px;">
            Skip &amp; Write Your Own ↗
          </a>
        </div>
      </div>
    `;

    document.getElementById('rev-close').onclick = () => { root.innerHTML = ''; };
    root.querySelectorAll('[data-copy-rev]').forEach((btn) => {
      btn.onclick = async () => {
        const txt = items[Number(btn.getAttribute('data-copy-rev'))];
        try {
          await navigator.clipboard.writeText(txt);
          toast('Copied! Paste in Google Review');
        } catch (_) {}
        root.innerHTML = '';
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      };
    });
  }

  // ============================================================
  // First-Time Scan Activation Gate
  // ============================================================
  function renderCardActivationGate(cardId) {
    const savedPass = getSessionPass();
    if (savedPass) {
      api.verifyAdmin(savedPass).then((ok) => {
        if (ok) {
          openFirstTimeEditor(savedPass);
          return;
        }
        setSessionPass('');
        showGate();
      }).catch(showGate);
      return;
    }
    showGate();

    function openFirstTimeEditor(pass) {
      renderCardEditorPage({
        id: cardId,
        card_type: inferCardType(cardId),
        status: 'unconfigured',
        business_name: '',
        tagline: '',
        theme_color: '#171717',
        logo_url: '',
        links: [
          { id: crypto.randomUUID(), type: 'google_review', label: 'Rate Us on Google', sub: 'Takes 10 seconds — thank you!', url: '', enabled: true },
          { id: crypto.randomUUID(), type: 'instagram', label: 'Follow on Instagram', sub: '', url: '', enabled: true },
          { id: crypto.randomUUID(), type: 'youtube', label: 'Subscribe on YouTube', sub: '', url: '', enabled: true }
        ]
      }, pass, true);
    }

    function showGate() {
      const cType = inferCardType(cardId).toUpperCase();
      appEl.innerHTML = `
        ${demoBannerHtml()}
        ${navbarHtml()}
        <div class="center-page">
          <div class="panel-card">
            <span class="badge badge-new">${esc(cardId)} · ${cType} · FIRST-TIME SETUP</span>
            <h1 style="font-size:24px;font-weight:750;letter-spacing:-0.04em;margin:14px 0 8px;">Activate ${esc(cardId)}</h1>
            <p style="color:var(--muted);font-size:13px;line-height:1.75;margin-bottom:20px;">
              This physical ${cType} card is unconfigured. Enter your Markbull Solutions Admin Password to assign Google Review, Instagram, YouTube &amp; business links.
            </p>
            <form id="activate-auth-form">
              <div class="field">
                <label>Admin Password</label>
                <input id="activate-pass" type="password" class="input" placeholder="Enter admin password" required autofocus />
              </div>
              <button type="submit" class="btn btn-primary btn-block">Unlock &amp; Customize ${esc(cardId)}</button>
            </form>
          </div>
        </div>
        ${footerHtml()}
      `;

      document.getElementById('activate-auth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const pass = document.getElementById('activate-pass').value;
        try {
          const token = await api.login(pass);
          setSessionPass(token);
          openFirstTimeEditor(token);
        } catch (err) {
          toast(err.message || 'Verification failed');
        }
      });
    }
  }

  // ============================================================
  // Card Editor (First-Time Activation & Admin Edit)
  // ============================================================
  function renderCardEditorPage(card, password, isFirstTime = false, onDone = null) {
    let links = JSON.parse(JSON.stringify(card.links || []));
    let logoData = card.logo_url || '';
    let selectedTheme = CARD_THEMES[card.theme_color] ? card.theme_color : 'ivory-onyx';
    const formState = {
      business_name: card.business_name || '',
      owner_name: card.owner_name || '',
      owner_phone: card.owner_phone || '',
      tagline: card.tagline || ''
    };

    function draw() {
      appEl.innerHTML = `
        ${demoBannerHtml()}
        ${navbarHtml(`<a href="${esc(getCardUrl(card.id))}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Preview Card</a>`)}
        <div class="admin-shell" style="max-width:720px;">
          <div class="admin-header">
            <div>
              <span class="badge ${isFirstTime ? 'badge-new' : 'badge-active'}">${esc(card.id)} · ${inferCardType(card.id, card.card_type).toUpperCase()}</span>
              <h1 style="margin-top:10px;">${isFirstTime ? `Setup ${esc(card.id)}` : `Edit ${esc(card.id)}`}</h1>
            </div>
            <div class="admin-actions">
              ${onDone ? `<button id="btn-back" class="btn btn-secondary btn-sm">← Back</button>` : ''}
            </div>
          </div>

          <div class="panel-card" style="max-width:100%;">
            <div class="field">
              <label>Business / Shop Name *</label>
              <input id="ed-name" class="input" placeholder="e.g. Markbull Cafe" value="${esc(formState.business_name)}" />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field">
                <label>Owner Name</label>
                <input id="ed-owner-name" class="input" placeholder="e.g. Rahul Patel" value="${esc(formState.owner_name)}" />
              </div>
              <div class="field">
                <label>Owner Mobile Number</label>
                <input id="ed-owner-phone" class="input" placeholder="e.g. +91 98765 43210" value="${esc(formState.owner_phone)}" />
              </div>
            </div>
            <div class="field">
              <label>Short Tagline (optional)</label>
              <input id="ed-tagline" class="input" placeholder="e.g. Tap below to review or follow us!" value="${esc(formState.tagline)}" />
            </div>

            <div class="field">
              <label>Shop / Owner Logo (Click or Drag &amp; Drop)</label>
              <div id="logo-dropzone" class="upload-zone">
                <div class="upload-preview" id="logo-preview-box">
                  ${logoData ? `<img src="${esc(logoData)}" alt="Logo" />` : `NO LOGO`}
                </div>
                <div style="flex:1;">
                  <div style="font-size:13px;font-weight:700;color:var(--white);">
                    ${logoData ? 'Logo uploaded — click or drop to replace' : 'Click or drag & drop logo image'}
                  </div>
                  <div style="font-size:11px;color:var(--dim);margin-top:3px;">
                    PNG, JPG or WebP — auto-optimized for fast mobile loading
                  </div>
                  ${logoData ? `<button type="button" id="btn-remove-logo" class="btn btn-danger btn-sm" style="margin-top:8px;">Remove Logo</button>` : ''}
                </div>
                <input id="ed-logo-file" type="file" accept="image/*" class="hidden" />
              </div>
            </div>

            <div class="field">
              <label>Website Color Theme (Premium Presets)</label>
              <div class="theme-grid" id="theme-grid">
                ${Object.entries(CARD_THEMES).map(([k, t]) => `
                  <button type="button" class="theme-swatch ${selectedTheme === k ? 'selected' : ''}" data-theme="${k}">
                    <div class="theme-swatch-bar" style="background:${t.bg};">
                      <span class="theme-dot" style="background:${t.cardBg};"></span>
                      <span class="theme-dot" style="background:${t.btnOddBg};"></span>
                      <span class="theme-dot" style="background:${t.btnEvenBg};"></span>
                    </div>
                    <span class="theme-name">${esc(t.name)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div style="margin:20px 0 10px;">
              <label class="kicker" style="display:block;margin-bottom:10px;">Quick-Add Action Button</label>
              <div class="preset-chips">
                <button type="button" class="chip" data-add="google_review">+ Google Review</button>
                <button type="button" class="chip" data-add="instagram">+ Instagram</button>
                <button type="button" class="chip" data-add="youtube">+ YouTube</button>
                <button type="button" class="chip" data-add="whatsapp">+ WhatsApp</button>
                <button type="button" class="chip" data-add="upi">+ Pay Here (UPI)</button>
                <button type="button" class="chip" data-add="facebook">+ Facebook</button>
                <button type="button" class="chip" data-add="website">+ Website</button>
                <button type="button" class="chip" data-add="custom">+ Custom Link</button>
              </div>
            </div>

            <div id="links-container"></div>

            <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap;">
              <button id="btn-save-card" class="btn btn-primary" style="flex:1;">
                ${isFirstTime ? 'Save &amp; Activate Card' : 'Save Changes'}
              </button>
              ${!isFirstTime ? `<button id="btn-reset-card" class="btn btn-danger">Reset Card</button>` : ''}
            </div>
          </div>
        </div>
        ${footerHtml()}
      `;

      renderLinksList();

      document.getElementById('ed-name').oninput = (e) => { formState.business_name = e.target.value; };
      document.getElementById('ed-owner-name').oninput = (e) => { formState.owner_name = e.target.value; };
      document.getElementById('ed-owner-phone').oninput = (e) => { formState.owner_phone = e.target.value; };
      document.getElementById('ed-tagline').oninput = (e) => { formState.tagline = e.target.value; };

      if (onDone && document.getElementById('btn-back')) {
        document.getElementById('btn-back').onclick = onDone;
      }

      // Logo upload handlers
      const dropzone = document.getElementById('logo-dropzone');
      const fileInput = document.getElementById('ed-logo-file');
      const handleFile = async (file) => {
        try {
          logoData = await compressLogoImage(file);
          toast('Logo ready');
          document.getElementById('logo-preview-box').innerHTML = `<img src="${esc(logoData)}" alt="Logo" />`;
          if (!document.getElementById('btn-remove-logo')) draw();
        } catch (err) {
          toast(err.message || 'Could not process image');
        }
      };

      dropzone.onclick = (e) => {
        if (e.target && e.target.id === 'btn-remove-logo') return;
        fileInput.click();
      };
      fileInput.onchange = (e) => {
        if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
      };
      dropzone.ondragover = (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      };
      dropzone.ondragleave = () => dropzone.classList.remove('dragover');
      dropzone.ondrop = (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      };
      const rmLogoBtn = document.getElementById('btn-remove-logo');
      if (rmLogoBtn) {
        rmLogoBtn.onclick = (e) => {
          e.stopPropagation();
          logoData = '';
          draw();
        };
      }

      // Theme picker
      document.querySelectorAll('[data-theme]').forEach((btn) => {
        btn.onclick = () => {
          selectedTheme = btn.getAttribute('data-theme');
          document.querySelectorAll('[data-theme]').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
        };
      });

      document.querySelectorAll('[data-add]').forEach((btn) => {
        btn.onclick = () => {
          const type = btn.getAttribute('data-add');
          const p = PRESETS[type] || PRESETS.custom;
          links.push({
            id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
            type,
            label: p.label,
            sub: p.sub || '',
            url: '',
            enabled: true
          });
          renderLinksList();
        };
      });

      document.getElementById('btn-save-card').onclick = async () => {
        const businessName = document.getElementById('ed-name').value.trim();
        if (!businessName) {
          toast('Enter a Business / Client Name');
          return;
        }
        const cleanedLinks = await Promise.all(
          links.map(async (l) => {
            let rawUrl = l.url;
            if (l.type === 'google_review' && /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(rawUrl.trim())) {
              const resolved = await resolveShortMapsUrl(rawUrl.trim());
              if (resolved) rawUrl = resolved;
            }
            const base = { ...l, url: normalizeUrl(rawUrl, l.type, businessName), label: l.label.trim(), sub: (l.sub || '').trim() };
            if (l.type === 'google_review') {
              base.suggestions = getDefaultReviewSuggestions(businessName);
            }
            return base;
          })
        ).then((arr) => arr.filter((l) => l.url.length > 0));

        if (!cleanedLinks.length) {
          toast('Add at least one link URL');
          return;
        }

        const payload = {
          id: card.id,
          card_type: inferCardType(card.id, card.card_type),
          status: 'active',
          business_name: businessName,
          owner_name: document.getElementById('ed-owner-name').value.trim(),
          owner_phone: document.getElementById('ed-owner-phone').value.trim(),
          tagline: document.getElementById('ed-tagline').value.trim(),
          logo_url: logoData,
          theme_color: selectedTheme,
          links: cleanedLinks
        };

        try {
          const saved = await api.upsertCard(password, payload);
          toast(`${card.id} activated`);
          if (isFirstTime && !onDone) {
            // Auto-logout immediately after first-time activation on a client's phone
            await api.logout(password);
            setSessionPass('');
          }
          if (onDone) onDone();
          else renderPublicCard(saved);
        } catch (err) {
          toast(err.message || 'Save failed');
        }
      };

      const resetBtn = document.getElementById('btn-reset-card');
      if (resetBtn) {
        resetBtn.onclick = async () => {
          if (!confirm(`Reset ${card.id} back to unconfigured?`)) return;
          try {
            await api.upsertCard(password, {
              id: card.id,
              card_type: inferCardType(card.id, card.card_type),
              status: 'unconfigured',
              business_name: '',
              tagline: '',
              logo_url: '',
              theme_color: 'ivory-onyx',
              links: []
            });
            toast(`${card.id} reset`);
            if (onDone) onDone();
          } catch (err) {
            toast(err.message || 'Reset failed');
          }
        };
      }
    }

    function renderLinksList() {
      const container = document.getElementById('links-container');
      if (!links.length) {
        container.innerHTML = `<p style="color:var(--dim);font-size:13px;padding:12px 0;">No links yet. Tap a button above to add Google Review, Instagram, YouTube, etc.</p>`;
        return;
      }
      container.innerHTML = links
        .map((l, i) => {
          const p = PRESETS[l.type] || PRESETS.custom;
          return `
            <div class="link-row" data-idx="${i}">
              <div class="link-row-head">
                <select class="select link-type" style="max-width:180px;padding:7px 10px;font-size:11px;">
                  ${Object.keys(PRESETS)
                    .map((k) => `<option value="${k}" ${l.type === k ? 'selected' : ''}>${k.replace('_', ' ').toUpperCase()}</option>`)
                    .join('')}
                </select>
                <div style="display:flex;gap:6px;align-items:center;">
                  <button type="button" class="btn btn-secondary btn-sm link-up" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="btn btn-secondary btn-sm link-down" ${i === links.length - 1 ? 'disabled' : ''}>↓</button>
                  <button type="button" class="btn btn-danger btn-sm link-del">✕</button>
                </div>
              </div>
              <div class="field" style="margin-bottom:8px;">
                <input class="input link-label" placeholder="Button Label" value="${esc(l.label)}" />
              </div>
              <div class="field" style="margin-bottom:0;">
                <input class="input link-url" placeholder="${l.type === 'google_review' ? 'Paste Google Maps location or review URL' : esc(p.placeholder)}" value="${esc(l.url)}" />
              </div>
            </div>
          `;
        })
        .join('');

      container.querySelectorAll('.link-row').forEach((row) => {
        const idx = Number(row.getAttribute('data-idx'));
        row.querySelector('.link-type').onchange = (e) => {
          const newType = e.target.value;
          links[idx].type = newType;
          links[idx].label = PRESETS[newType]?.label || 'Link';
          renderLinksList();
        };
        row.querySelector('.link-label').oninput = (e) => { links[idx].label = e.target.value; };
        const urlInput = row.querySelector('.link-url');
        urlInput.oninput = (e) => {
          links[idx].url = e.target.value.trim();
        };
        urlInput.onblur = (e) => {
          const val = e.target.value.trim();
          if (val && (links[idx].type === 'google_review' || links[idx].type === 'whatsapp')) {
            const fixed = normalizeUrl(val, links[idx].type);
            links[idx].url = fixed;
            e.target.value = fixed;
          }
        };
        urlInput.onpaste = () => {
          setTimeout(async () => {
            const val = urlInput.value.trim();
            if (val && links[idx].type === 'google_review') {
              if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(val)) {
                toast('Converting Google Maps link to Review link...');
                const resolved = await resolveShortMapsUrl(val);
                if (resolved) {
                  links[idx].url = resolved;
                  urlInput.value = resolved;
                  toast('Direct Google Review link generated!');
                  return;
                }
              }
              const fixed = normalizeUrl(val, 'google_review');
              links[idx].url = fixed;
              urlInput.value = fixed;
              toast('Google Review link ready');
            }
          }, 20);
        };
        row.querySelector('.link-del').onclick = () => {
          links.splice(idx, 1);
          renderLinksList();
        };
        row.querySelector('.link-up').onclick = () => {
          if (idx > 0) {
            [links[idx - 1], links[idx]] = [links[idx], links[idx - 1]];
            renderLinksList();
          }
        };
        row.querySelector('.link-down').onclick = () => {
          if (idx < links.length - 1) {
            [links[idx + 1], links[idx]] = [links[idx], links[idx + 1]];
            renderLinksList();
          }
        };
      });
    }

    draw();
  }

  // ============================================================
  // Admin Panel (PC & Mobile)
  // ============================================================
  function renderAdminPanel() {
    const savedPass = getSessionPass();
    if (!savedPass) {
      showLogin();
      return;
    }
    loadDashboard(savedPass);

    function showLogin() {
      appEl.innerHTML = `
        ${demoBannerHtml()}
        ${navbarHtml()}
        <div class="center-page">
          <div class="panel-card">
            <span class="badge badge-active">MARKBULL SOLUTIONS ADMIN</span>
            <h1 style="font-size:24px;font-weight:750;letter-spacing:-0.04em;margin:14px 0 8px;">Sign In</h1>
            <p style="color:var(--muted);font-size:13px;line-height:1.75;margin-bottom:20px;">
              Manage physical QR &amp; NFC cards, generate numbered QR codes, and customize client links.
            </p>
            <form id="admin-login-form">
              <div class="field">
                <label>Admin Password</label>
                <input id="admin-pass-input" type="password" class="input" placeholder="Enter admin password" required autofocus />
              </div>
              <button type="submit" class="btn btn-primary btn-block">Open Dashboard</button>
            </form>
          </div>
        </div>
        ${footerHtml()}
      `;

      document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const pass = document.getElementById('admin-pass-input').value;
        try {
          const token = await api.login(pass);
          setSessionPass(token);
          loadDashboard(token);
        } catch (err) {
          toast(err.message || 'Login failed');
        }
      });
    }

    async function loadDashboard(password) {
      let cards = [];
      try {
        cards = await api.listCards(password);
        syncAllCardsToGoogleSheet(cards);
      } catch (err) {
        setSessionPass('');
        toast('Session expired, login again');
        showLogin();
        return;
      }

      let search = '';
      let filter = 'all';
      let typeFilter = 'all';

      function renderDash() {
        const total = cards.length;
        const activeCount = cards.filter((c) => c.status === 'active').length;
        const nfcCount = cards.filter((c) => inferCardType(c.id, c.card_type) === 'nfc').length;
        const pvcCount = cards.filter((c) => inferCardType(c.id, c.card_type) === 'pvc').length;
        const totalScans = cards.reduce((acc, c) => acc + (c.scan_count || 0), 0);

        const filtered = cards.filter((c) => {
          const cType = inferCardType(c.id, c.card_type);
          if (filter !== 'all' && c.status !== filter) return false;
          if (typeFilter !== 'all' && cType !== typeFilter) return false;
          if (!search) return true;
          const q = search.toLowerCase();
          return String(c.id).toLowerCase().includes(q) || (c.business_name || '').toLowerCase().includes(q);
        });

        appEl.innerHTML = `
          ${demoBannerHtml()}
          ${navbarHtml(`
            <button id="btn-batch-qr" class="btn btn-primary btn-sm">+ Generate QR</button>
            <button id="btn-bulk-qr-all" class="btn btn-secondary btn-sm">Bulk QR Sheet</button>
            ${cfg.GOOGLE_SHEET_URL ? `<a href="${esc(cfg.GOOGLE_SHEET_URL)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Google Sheet ↗</a>` : ''}
            <button id="btn-change-pass" class="btn btn-secondary btn-sm">Password</button>
            <button id="btn-logout" class="btn btn-secondary btn-sm">Logout</button>
          `)}
          <div class="admin-shell">
            <div class="admin-header no-print">
              <div>
                <p class="kicker">MARKBULL SOLUTIONS</p>
                <h1 style="margin-top:8px;">Card Control Panel</h1>
              </div>
              <span class="micro">${total} TOTAL · ${nfcCount} NFC · ${pvcCount} PVC</span>
            </div>

            <div class="stats-grid no-print">
              <div class="stat-box"><div class="stat-label">Total Cards</div><div class="stat-value">${total}</div></div>
              <div class="stat-box"><div class="stat-label">Active</div><div class="stat-value">${activeCount}</div></div>
              <div class="stat-box"><div class="stat-label">NFC / PVC</div><div class="stat-value">${nfcCount} / ${pvcCount}</div></div>
              <div class="stat-box"><div class="stat-label">Total Scans</div><div class="stat-value">${totalScans}</div></div>
            </div>

            <div class="toolbar no-print">
              <input id="search-input" class="input" placeholder="Search by Markbull ID (e.g. MB-NFC-001) or Business..." value="${esc(search)}" />
              <select id="type-filter-select" class="select" style="max-width:160px;">
                <option value="all" ${typeFilter === 'all' ? 'selected' : ''}>All Types</option>
                <option value="nfc" ${typeFilter === 'nfc' ? 'selected' : ''}>NFC Cards</option>
                <option value="pvc" ${typeFilter === 'pvc' ? 'selected' : ''}>PVC Cards</option>
              </select>
              <select id="filter-select" class="select" style="max-width:180px;">
                <option value="all" ${filter === 'all' ? 'selected' : ''}>All Status</option>
                <option value="active" ${filter === 'active' ? 'selected' : ''}>Active Only</option>
                <option value="unconfigured" ${filter === 'unconfigured' ? 'selected' : ''}>Unconfigured Only</option>
              </select>
            </div>

            <div class="cards-grid no-print">
              ${filtered.length ? filtered.map((c) => {
                const cType = inferCardType(c.id, c.card_type).toUpperCase();
                return `
                <div class="admin-card-item">
                  <div class="admin-card-top">
                    <span class="card-num-pill">${esc(c.id)}</span>
                    <div style="display:flex;gap:6px;align-items:center;">
                      <span class="badge badge-new">${cType}</span>
                      <span class="badge ${c.status === 'active' ? 'badge-active' : 'badge-new'}">
                        ${c.status === 'active' ? 'ACTIVE' : 'NEW'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div style="font-weight:700;font-size:16px;letter-spacing:-0.02em;">
                      ${esc(c.business_name || 'Ready for first-time scan')}
                    </div>
                    ${(c.owner_name || c.owner_phone) ? `
                      <div style="font-size:12px;color:#bdbdbd;margin-top:3px;">
                        ${esc(c.owner_name || '')}${c.owner_name && c.owner_phone ? ' · ' : ''}${esc(c.owner_phone || '')}
                      </div>
                    ` : ''}
                    <div style="font-size:12px;color:var(--dim);margin-top:4px;">
                      ${(c.links || []).length} link(s) · ${c.scan_count || 0} scan(s)
                    </div>
                  </div>
                  <div class="admin-card-actions">
                    <button class="btn btn-primary btn-sm" data-edit="${esc(c.id)}">Edit</button>
                    <button class="btn btn-secondary btn-sm" data-qr="${esc(c.id)}">QR</button>
                    <button class="btn btn-secondary btn-sm" data-copy="${esc(c.id)}">Copy URL</button>
                    <a class="btn btn-secondary btn-sm" href="${esc(getCardUrl(c.id))}" target="_blank" rel="noopener noreferrer">Open</a>
                    <button class="btn btn-danger btn-sm" data-del="${esc(c.id)}">Del</button>
                  </div>
                </div>
              `;}).join('') : `<p style="color:var(--dim);">No cards match your filter.</p>`}
            </div>
          </div>
          ${footerHtml()}
          <div id="modal-root"></div>
        `;

        document.getElementById('search-input').oninput = (e) => {
          search = e.target.value;
          renderDash();
          const inp = document.getElementById('search-input');
          inp.focus();
          inp.setSelectionRange(search.length, search.length);
        };
        document.getElementById('type-filter-select').onchange = (e) => {
          typeFilter = e.target.value;
          renderDash();
        };
        document.getElementById('filter-select').onchange = (e) => {
          filter = e.target.value;
          renderDash();
        };
        document.getElementById('btn-logout').onclick = async () => {
          await api.logout(password);
          setSessionPass('');
          showLogin();
        };
        document.getElementById('btn-batch-qr').onclick = () => openBatchModal(cards, password, () => loadDashboard(password));
        document.getElementById('btn-bulk-qr-all').onclick = () => {
          if (!filtered.length) { toast('No cards to show'); return; }
          openQrSheetModal(filtered.map((c) => c.id));
        };
        document.getElementById('btn-change-pass').onclick = () => openChangePasswordModal(password);

        document.querySelectorAll('[data-edit]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.getAttribute('data-edit');
            const card = cards.find((x) => String(x.id) === String(id));
            renderCardEditorPage(card, password, card.status !== 'active', () => loadDashboard(password));
          };
        });

        document.querySelectorAll('[data-copy]').forEach((btn) => {
          btn.onclick = async () => {
            const id = btn.getAttribute('data-copy');
            await navigator.clipboard.writeText(getCardUrl(id));
            toast(`Copied URL for ${id}`);
          };
        });

        document.querySelectorAll('[data-qr]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.getAttribute('data-qr');
            openQrSheetModal([id]);
          };
        });

        document.querySelectorAll('[data-del]').forEach((btn) => {
          btn.onclick = async () => {
            const id = btn.getAttribute('data-del');
            if (!confirm(`Delete ${id}?`)) return;
            await api.deleteCard(password, id);
            toast(`${id} deleted`);
            loadDashboard(password);
          };
        });
      }

      renderDash();
    }
  }

  // ============================================================
  // Modals: Batch Create & QR Sheet + Change Password
  // ============================================================
  function openBatchModal(cards, password, onCreated) {
    const nextNum = getNextCardNumber(cards);
    let selectedType = 'nfc';
    const root = document.getElementById('modal-root');

    function renderModal() {
      const prefix = selectedType === 'pvc' ? 'MARKBULL-PVC-' : 'MARKBULL-NFC-';
      root.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal">
            <div class="modal-header">
              <h2 style="font-size:17px;font-weight:750;letter-spacing:-0.03em;">Generate Markbull Solutions QR Cards</h2>
              <button id="m-close" class="btn btn-secondary btn-sm">✕</button>
            </div>
            <div class="field">
              <label>Select Card Type</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <button type="button" id="type-nfc" class="btn ${selectedType === 'nfc' ? 'btn-primary' : 'btn-secondary'}">
                  NFC Card
                </button>
                <button type="button" id="type-pvc" class="btn ${selectedType === 'pvc' ? 'btn-primary' : 'btn-secondary'}">
                  PVC Card
                </button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field">
                <label>Starting Number</label>
                <input id="b-start" type="number" class="input" value="${nextNum}" min="1" />
              </div>
              <div class="field">
                <label>How Many Cards?</label>
                <input id="b-count" type="number" class="input" value="1" min="1" max="100" />
              </div>
            </div>
            <div style="padding:12px;background:#0a0a0a;border:1px solid var(--line);margin-bottom:16px;">
              <div class="micro" style="color:#888888;margin-bottom:4px;">ID PREVIEW</div>
              <div id="b-preview" style="font-size:13px;font-weight:700;letter-spacing:0.08em;color:#f5f5f5;">
                ${prefix}${nextNum}
              </div>
            </div>
            <button id="b-submit" class="btn btn-primary btn-block">Create &amp; Generate QR</button>
          </div>
        </div>
      `;

      const updatePreview = () => {
        const s = Math.max(1, Number(document.getElementById('b-start').value) || nextNum);
        const c = Math.max(1, Number(document.getElementById('b-count').value) || 1);
        const p = selectedType === 'pvc' ? 'MARKBULL-PVC-' : 'MARKBULL-NFC-';
        document.getElementById('b-preview').textContent = c === 1 ? `${p}${s}` : `${p}${s}  →  ${p}${s + c - 1}`;
      };

      document.getElementById('type-nfc').onclick = () => { selectedType = 'nfc'; renderModal(); };
      document.getElementById('type-pvc').onclick = () => { selectedType = 'pvc'; renderModal(); };
      document.getElementById('b-start').oninput = updatePreview;
      document.getElementById('b-count').oninput = updatePreview;
      document.getElementById('m-close').onclick = () => { root.innerHTML = ''; };

      document.getElementById('b-submit').onclick = async () => {
        const startNum = Number(document.getElementById('b-start').value);
        const count = Number(document.getElementById('b-count').value);
        if (startNum < 1 || count < 1 || count > 100) {
          toast('Enter valid start number and count (1-100)');
          return;
        }
        const p = selectedType === 'pvc' ? 'MARKBULL-PVC-' : 'MARKBULL-NFC-';
        try {
          const createdIds = await api.batchCreate(password, selectedType, p, startNum, count);
          const idsToShow = createdIds.length
            ? createdIds
            : Array.from({ length: count }, (_, i) => formatMarkbullId(p, startNum + i));
          root.innerHTML = '';
          await onCreated();
          openQrSheetModal(idsToShow);
        } catch (err) {
          toast(err.message || 'Batch create failed');
        }
      };
    }

    renderModal();
  }

  function openQrSheetModal(ids) {
    const sampleUrl = getCardUrl(ids[0]);
    const isUnreachableFromPhone =
      sampleUrl.startsWith('file://') ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(sampleUrl);
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal" style="max-width:760px;">
          <div class="modal-header no-print">
            <h2 style="font-size:17px;font-weight:750;letter-spacing:-0.03em;">Printable QR Codes (${ids.length})</h2>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button id="qr-zip" class="btn btn-primary btn-sm">Download All (ZIP)</button>
              <button id="qr-print" class="btn btn-secondary btn-sm">Print / PDF</button>
              <button id="qr-close" class="btn btn-secondary btn-sm">Close</button>
            </div>
          </div>
          ${isUnreachableFromPhone ? `
            <div class="mode-banner no-print" style="margin-bottom:12px;text-align:left;">
              <strong>Phone Scan Note:</strong> These QR codes currently point to <code>${esc(sampleUrl)}</code>, which a mobile phone cannot reach. Open your live Netlify site before generating printable QR codes.
            </div>
          ` : ''}
          <div class="qr-grid" id="qr-grid">
            ${ids.map((id) => `
              <div class="qr-tile">
                <div id="qr-box-${id}"></div>
                <div style="font-weight:800;font-size:13px;letter-spacing:0.1em;text-transform:uppercase;color:#080808;">${esc(id)}</div>
                <button class="btn btn-secondary btn-sm no-print" data-dl-qr="${id}" style="color:#080808;border-color:#080808;">Download PNG</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    ids.forEach((id) => {
      new QRCode(document.getElementById(`qr-box-${id}`), {
        text: getCardUrl(id),
        width: 140,
        height: 140,
        correctLevel: QRCode.CorrectLevel.M
      });
    });

    function buildLabeledQrDataUrl(id) {
      const box = document.getElementById(`qr-box-${id}`);
      const source = box?.querySelector('canvas') || box?.querySelector('img');
      if (!source) return null;
      const out = document.createElement('canvas');
      out.width = 400;
      out.height = 460;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(source, 40, 32, 320, 320);
      ctx.fillStyle = '#080808';
      ctx.font = '800 24px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(id), out.width / 2, 404);
      return out.toDataURL('image/png');
    }

    document.getElementById('qr-print').onclick = () => window.print();
    document.getElementById('qr-close').onclick = () => { root.innerHTML = ''; };
    document.getElementById('qr-zip').onclick = async () => {
      if (typeof window.JSZip === 'undefined') {
        toast('ZIP library loading, use Print / PDF');
        return;
      }
      const zip = new window.JSZip();
      let count = 0;
      ids.forEach((id) => {
        const src = buildLabeledQrDataUrl(id);
        if (src && src.startsWith('data:image/png;base64,')) {
          zip.file(`${id}.png`, src.split(',')[1], { base64: true });
          count++;
        }
      });
      if (!count) { toast('No QR images found'); return; }
      const blob = await zip.generateAsync({ type: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `markbull-qrs-${count}.zip`;
      a.click();
      toast(`Downloaded ${count} QR PNGs in ZIP`);
    };
    document.querySelectorAll('[data-dl-qr]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-dl-qr');
        const src = buildLabeledQrDataUrl(id);
        if (!src) return;
        const a = document.createElement('a');
        a.href = src;
        a.download = `${id}.png`;
        a.click();
      };
    });
  }

  function openChangePasswordModal(currentPass) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <h2 style="font-size:17px;font-weight:750;letter-spacing:-0.03em;">Change Admin Password</h2>
            <button id="cp-close" class="btn btn-secondary btn-sm">✕</button>
          </div>
          <div class="field">
            <label>New Password (min 6 characters)</label>
            <input id="cp-new" type="password" class="input" placeholder="Enter new password" />
          </div>
          <button id="cp-save" class="btn btn-primary btn-block">Update Password</button>
        </div>
      </div>
    `;
    document.getElementById('cp-close').onclick = () => { root.innerHTML = ''; };
    document.getElementById('cp-save').onclick = async () => {
      const np = document.getElementById('cp-new').value;
      try {
        await api.changePassword(currentPass, np);
        toast('Admin password updated');
        root.innerHTML = '';
      } catch (err) {
        toast(err.message || 'Update failed');
      }
    };
  }

  // ============================================================
  // Bootstrap
  // ============================================================
  async function init() {
    const route = parseRoute();
    if (route.view === 'home') {
      renderHome();
      return;
    }
    if (route.view === 'admin') {
      renderAdminPanel();
      return;
    }
    if (route.view === 'card') {
      try {
        const card = await api.getCard(route.cardId);
        if (!card || card.status !== 'active') {
          renderCardActivationGate(route.cardId);
        } else {
          renderPublicCard(card);
          api.incrementScan(route.cardId).then((newCount) => {
            syncCardsToGoogleSheet([{ ...card, scan_count: newCount || 1, updated_at: new Date().toISOString() }]);
          }).catch(() => {});
        }
      } catch (err) {
        appEl.innerHTML = `<div class="center-page"><div class="panel-card"><p style="color:#f5f5f5;">Error loading card: ${esc(err.message)}</p></div></div>`;
      }
    }
  }

  init();
})();
