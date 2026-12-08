(() => {
  'use strict';

  const ASSET_BASE =
    typeof window !== 'undefined' && typeof window.__APP_BASE__ === 'string' && window.__APP_BASE__
      ? window.__APP_BASE__
      : '/';
  const assetUrl = (relPath) => `${ASSET_BASE}${relPath.replace(/^\/+/, '')}`;

  const ASSETS = {
    night: assetUrl('assets/hero-badshahi.webp'),
    nightSoft: assetUrl('assets/haveli-night-soft.webp'),
    duaBg: assetUrl('assets/dua-quran.webp'),
    highArtDoors: assetUrl('assets/royal-highart-doors.jpg'),
    countdownLanterns: assetUrl('assets/countdown-lanterns.svg'),
    hanging: assetUrl('assets/haveli-hanging.webp'),
    divider: assetUrl('assets/haveli-divider.svg'),
    medNikah: assetUrl('assets/haveli-med-nikah.webp'),
    medWalima: assetUrl('assets/haveli-med-walima.webp'),
    mockup: assetUrl('assets/iphone-mockup.webp'),
    audio: assetUrl('assets/track.mp3')
  };

  const MEHNDI_GALLERY_PHOTOS = [
    {
      src: assetUrl('assets/mehndi-moment-1.webp'),
      alt: 'Bridal hands adorned with Mehndi henna, bangles, and marigold flowers',
      caption: 'Rasm-e-Heena, glass bangles & marigold blooms',
      pos: 'center center'
    },
    {
      src: assetUrl('assets/mehndi-moment-2.webp'),
      alt: 'Family gathered around a traditional dholak at the Mehndi celebration',
      caption: 'Dholki beats, folk songs & festive laughter',
      pos: 'center center'
    },
    {
      src: assetUrl('assets/mehndi-moment-3.webp'),
      alt: 'Inshara and Moazam illustrated in traditional Mehndi attire',
      caption: 'Inshara & Moazam in festive Mehndi hues',
      pos: 'center 18%'
    }
  ];

  const BARAAT_GALLERY_PHOTOS = [
    {
      src: assetUrl('assets/baraat-moment-1.webp'),
      alt: 'Royal crimson velvet aisle with red roses and crystal chandeliers',
      caption: 'Grand crimson aisle & crystal chandeliers',
      pos: 'center center'
    },
    {
      src: assetUrl('assets/baraat-moment-2.webp'),
      alt: 'Groom in ivory embroidered sherwani and bride in crimson bridal lehenga',
      caption: 'Ivory sherwani, crimson bridal grace & timeless vows',
      pos: 'center 25%'
    },
    {
      src: assetUrl('assets/couple3.webp'),
      alt: 'Gold embroidery on bridal dupatta',
      caption: 'Heirloom threads & timeless grace',
      pos: 'center center'
    }
  ];

  const WALIMA_GALLERY_PHOTOS = [
    {
      src: assetUrl('assets/walima-moment-1.webp'),
      alt: 'Couple holding hands in matching powder-blue embroidered Walima attire',
      caption: 'Hand in hand in serene ice-blue elegance',
      pos: 'center center'
    },
    {
      src: assetUrl('assets/walima-moment-2.webp'),
      alt: 'Illuminated white and ice-blue floral Walima reception stage',
      caption: 'A luminous floral stage under soft Walima lights',
      pos: 'center 42%'
    },
    {
      src: assetUrl('assets/walima-moment-3.webp'),
      alt: 'Flowing ice-blue embroidered Walima bridal gown beside midnight navy suit',
      caption: 'Pastel grace & midnight-navy timeless poise',
      pos: 'center center'
    }
  ];

  const getGalleryPhotosForTheme = (themeKey) => {
    if (themeKey === 'mehndi') return MEHNDI_GALLERY_PHOTOS;
    if (themeKey === 'baraat') return BARAAT_GALLERY_PHOTOS;
    return WALIMA_GALLERY_PHOTOS;
  };

  const DEFERRED_IMAGES = [
    ASSETS.countdownLanterns,
    ASSETS.divider,
    ASSETS.hanging,
    ASSETS.medNikah,
    ASSETS.medWalima,
    ...MEHNDI_GALLERY_PHOTOS.map((p) => p.src),
    ...BARAAT_GALLERY_PHOTOS.map((p) => p.src),
    ...WALIMA_GALLERY_PHOTOS.map((p) => p.src),
    ASSETS.duaBg,
    ASSETS.nightSoft
  ];

  const isDesktopViewport = () =>
    typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(min-width: 760px)').matches;

  const prefetchedSet = new Set();
  function prefetchImage(url, highPriority = false) {
    if (!url || prefetchedSet.has(url)) return;
    prefetchedSet.add(url);
    const img = new Image();
    img.decoding = 'async';
    if (highPriority) {
      try {
        img.fetchPriority = 'high';
      } catch {}
    }
    img.src = url;
  }

  const CANVAS_THEME_PALETTES = {
    mehndi: {
      embers: ['#FFF5C2', '#F7C954', '#F2A93B', '#56D89E'],
      petals: [
        { fill: '#F5AA36', edge: '#FFD882' },
        { fill: '#EB8420', edge: '#F7C25D' },
        { fill: '#FFF5DC', edge: '#F0DCB0' }
      ]
    },
    baraat: {
      embers: ['#FFF7DC', '#F5D682', '#E8B24D', '#F08C98'],
      petals: [
        { fill: '#D9485B', edge: '#F4A8B0' },
        { fill: '#F4A8B0', edge: '#FFF3DB' },
        { fill: '#F2C972', edge: '#FFF7DC' }
      ]
    },
    walima: {
      embers: ['#FFFFFF', '#F7E7BE', '#C9E1FF', '#DFC17C'],
      petals: [
        { fill: '#FFF7E6', edge: '#E8D5AD' },
        { fill: '#D8E8FF', edge: '#FFFFFF' },
        { fill: '#F3DFBA', edge: '#FFF7E6' }
      ]
    },
    royal: {
      embers: ['#FFF7DC', '#F5DFA2', '#E4CE9E', '#D5A956'],
      petals: [
        { fill: '#F4A938', edge: '#FFD882' },
        { fill: '#E88A24', edge: '#F7C25D' },
        { fill: '#FFF4DC', edge: '#F0DCB0' }
      ]
    }
  };

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let deferredWarmupStarted = false;
  function runIdleDeferredPrefetch() {
    if (deferredWarmupStarted) return;
    deferredWarmupStarted = true;
    const queue = DEFERRED_IMAGES.slice();
    const pump = () => {
      let n = 2;
      while (n-- > 0 && queue.length) {
        prefetchImage(queue.shift(), false);
      }
      if (queue.length) {
        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(pump, { timeout: 1600 });
        } else {
          setTimeout(pump, 260);
        }
      }
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(pump, { timeout: 1400 });
    } else {
      setTimeout(pump, 350);
    }
  }

  const TORN_PATH_A =
    'M-5,45 L-5,16 L18,8 L35,14 L45,12 L58,20 L78,11 L98,17 L122,16 L142,12 L165,10 L185,15 L208,12 L235,18 L268,14 L295,8 L320,15 L348,12 L380,20 L410,14 L440,10 L465,15 L492,17 L518,11 L535,11 L560,16 L588,10 L618,10 L635,13 L660,12 L688,16 L712,11 L735,13 L758,17 L785,12 L812,8 L838,14 L865,11 L888,15 L915,18 L942,10 L975,14 L1005,11 L1005,45 L-5,45 Z';

  const TORN_PATH_B =
    'M-5,45 L-5,12 L28,17 L55,9 L82,14 L108,19 L132,12 L160,8 L190,14 L218,17 L248,11 L275,11 L305,16 L335,9 L368,14 L395,19 L425,12 L458,8 L488,15 L515,11 L545,16 L575,10 L605,10 L635,15 L662,11 L690,18 L718,13 L748,8 L775,14 L805,11 L835,17 L865,10 L895,14 L925,19 L955,11 L980,8 L1005,13 L1005,45 L-5,45 Z';

  const FLIP_MONTHS = [
    {
      monthYear: 'SEPTEMBER 2026',
      footer: 'AUTUMN 2026',
      slots: [
        null, 1, 2, 3, 4, 5, 6,
        7, 8, 9, 10, 11, 12, 13,
        14, 15, 16, 17, 18, 19, 20,
        21, 22, 23, 24, 25, 26, 27,
        28, 29, 30
      ]
    },
    {
      monthYear: 'OCTOBER 2026',
      footer: 'OCTOBER 2026',
      slots: [
        null, null, null, 1, 2, 3, 4,
        5, 6, 7, 8, 9, 10, 11,
        12, 13, 14, 15, 16, 17, 18,
        19, 20, 21, 22, 23, 24, 25,
        26, 27, 28, 29, 30, 31
      ]
    },
    {
      monthYear: 'NOVEMBER 2026',
      footer: 'NOVEMBER 2026',
      slots: [
        null, null, null, null, null, null, 1,
        2, 3, 4, 5, 6, 7, 8,
        9, 10, 11, 12, 13, 14, 15,
        16, 17, 18, 19, 20, 21, 22,
        23, 24, 25, 26, 27, 28, 29,
        30
      ]
    },
    {
      monthYear: 'DECEMBER 2026',
      footer: 'WINTER 2026',
      slots: [
        null, 1, 2, 3, 4, 5, 6,
        7, 8, 9, 10, 11, 12, 13,
        14, 15, 16, 17, 18, 19, 20,
        21, 22, 23, 24, 25, 26, 27,
        28, 29, 30, 31
      ]
    },
    {
      monthYear: 'JANUARY 2027',
      footer: 'JANUARY 2027',
      isTargetMonth: true,
      slots: [
        null, null, null, null, 1, 2, 3,
        4, 5, 6, 7, 8, 9, 10,
        11, 12, 13, 14, 15, 16, 17,
        18, 19, 20, 21, 22, 23, 24,
        25, 26, 27, 28, 29, 30, 31
      ]
    }
  ];

  const EVENT_CATALOG = {
    mehndi: {
      key: 'mehndi',
      themeKey: 'baraat',
      label: 'Baraat (15 Jan)',
      tabLabel: 'BARAAT · 15 JAN',
      pillLabel: '15 JAN · BARAAT',
      title: 'Baraat · Khizer & Mishal',
      eyebrow: 'FRIDAY · 15 JANUARY 2027',
      shortDate: 'FRI 15 JAN',
      heroDate: 'FRIDAY · 15 · JAN · 2027',
      bigDayDate: '15 JANUARY 2027',
      doorSub: 'BARAAT CEREMONY · 15 JAN 2027',
      dayNum: 15,
      dayFooter: 'FRIDAY, THE FIFTEENTH',
      countdownUntil: 'UNTIL BARAAT · JANUARY 15, 2027',
      isoStart: '2027-01-15T19:00:00+05:00',
      timing: '7:00 PM – 10:00 PM',
      venueName: 'Ibrahim Banquets',
      venueShort: 'Ibrahim Banquets, Lahore',
      venueAddr: 'Canal Bank Road, Nazir Garden Society, Lahore',
      mapUrl: 'https://share.google/IHzKTjmNV3oS9Lluo',
      tagline: 'Celebrating the Baraat of Muhammad Khizer & Mishal',
      dressNote: '',
      medallion: ASSETS.medNikah,
      itinerary: [
        { time: '7:00 PM', title: 'Arrival of Baraat', detail: 'Grand royal welcome of Muhammad Khizer & family' },
        { time: '8:00 PM', title: 'Welcome & Blessings', detail: 'Heartfelt prayers & joyful celebrations' },
        { time: '9:00 PM', title: 'Dinner & Rukhsati', detail: 'Royal banquet followed by warm farewell' }
      ],
      schedule: [
        { time: '7:00 PM', label: 'Arrival of Baraat' },
        { time: '8:00 PM', label: 'Welcome & Blessings' },
        { time: '9:00 PM', label: 'Dinner & Rukhsati' }
      ],
      calendarEvent: {
        summary: 'Muhammad Khizer & Mishal - Baraat Ceremony',
        description:
          'Mr. and Mrs. Tariq Hameed cordially invite you to celebrate the Baraat Ceremony of Muhammad Khizer & Mishal at Ibrahim Banquets, Lahore.\n\nDate: Friday, 15 January 2027\nTiming: 7:00 PM – 10:00 PM\n\nLocation: https://share.google/IHzKTjmNV3oS9Lluo',
        location: 'Ibrahim Banquets, Canal Bank Road, Nazir Garden Society, Lahore',
        filename: 'khizer-mishal-baraat.ics',
        uid: 'khizer-mishal-baraat-20270115',
        dtstart: '20270115T140000Z',
        dtend: '20270115T170000Z'
      }
    },
    baraat: {
      key: 'baraat',
      label: 'Baraat (16 Jan)',
      tabLabel: 'BARAAT · 16 JAN',
      pillLabel: '16 JAN · BARAAT',
      title: 'Baraat · Moazzam & Inshrah',
      eyebrow: 'SATURDAY · 16 JANUARY 2027',
      shortDate: 'SAT 16 JAN',
      heroDate: 'SATURDAY · 16 · JAN · 2027',
      bigDayDate: '16 JANUARY 2027',
      doorSub: 'BARAAT CEREMONY · 16 JAN 2027',
      dayNum: 16,
      dayFooter: 'SATURDAY, THE SIXTEENTH',
      countdownUntil: 'UNTIL BARAAT · JANUARY 16, 2027',
      isoStart: '2027-01-16T19:00:00+05:00',
      timing: '7:00 PM – 10:00 PM',
      venueName: 'Castello by Topaz',
      venueShort: 'Castello by Topaz, Lahore',
      venueAddr: 'Garrison Golf & Country Club, New Airport Road, Cantt, Lahore',
      mapUrl: 'https://share.google/MMMFSPvlRsRdV1TX3',
      tagline: 'The grand wedding evening of union, blessings & timeless joy',
      dressNote: '',
      medallion: ASSETS.medNikah,
      itinerary: [
        { time: '7:00 PM', title: 'Arrival of Baraat', detail: 'Grand royal welcome of the groom & family' },
        { time: '8:00 PM', title: 'Welcome & Blessings', detail: 'Heartfelt prayers & joyful celebrations' },
        { time: '9:00 PM', title: 'Dinner & Rukhsati', detail: 'Royal banquet followed by warm farewell' }
      ],
      schedule: [
        { time: '7:00 PM', label: 'Arrival of Baraat' },
        { time: '8:00 PM', label: 'Welcome & Blessings' },
        { time: '9:00 PM', label: 'Dinner & Rukhsati' }
      ],
      calendarEvent: {
        summary: 'Muhammad Moazzam & Inshrah Adnan - Baraat Ceremony',
        description:
          'Mr. and Mrs. Tariq Hameed cordially invite you to celebrate the Baraat Ceremony of Muhammad Moazzam & Inshrah Adnan at Castello by Topaz, Lahore.\n\nDate: Saturday, 16 January 2027\nTiming: 7:00 PM – 10:00 PM\n\nLocation: https://share.google/MMMFSPvlRsRdV1TX3',
        location: 'Castello by Topaz, Garrison Golf & Country Club, New Airport Road, Cantt, Lahore',
        filename: 'moazzam-inshrah-baraat.ics',
        uid: 'moazzam-inshrah-baraat-20270116',
        dtstart: '20270116T140000Z',
        dtend: '20270116T170000Z'
      }
    },
    walima: {
      key: 'walima',
      label: 'Combined Walima',
      tabLabel: 'WALIMA · 17 JAN',
      pillLabel: '17 JAN · WALIMA',
      title: 'Combined Walima Reception',
      eyebrow: 'SUNDAY · 17 JANUARY 2027',
      shortDate: 'SUN 17 JAN',
      heroDate: 'SUNDAY · 17 · JAN · 2027',
      bigDayDate: '17 JANUARY 2027',
      doorSub: 'COMBINED WALIMA · 17 JAN 2027',
      dayNum: 17,
      dayFooter: 'SUNDAY, THE SEVENTEENTH',
      countdownUntil: 'UNTIL WALIMA · JANUARY 17, 2027',
      isoStart: '2027-01-17T19:00:00+05:00',
      timing: '7:00 PM – 10:00 PM',
      venueName: 'Muzammil Grand Marquee',
      venueShort: 'Muzammil Grand Marquee, Lahore',
      venueAddr: 'Service Road, near Al-Rehman Garden Phase 4, Lahore',
      mapUrl: 'https://share.google/f4k0tiULtGw61uVfF',
      tagline: 'A combined Walima celebrating Khizer & Mishal and Moazzam & Inshrah',
      dressNote: '',
      medallion: ASSETS.medWalima,
      itinerary: [
        { time: '7:00 PM', title: 'Reception & Welcome', detail: 'Warm welcome & family portraits' },
        { time: '8:00 PM', title: 'Grand Couple Entry', detail: 'Welcoming Khizer & Mishal and Moazzam & Inshrah' },
        { time: '9:00 PM', title: 'Walima Dinner', detail: 'Celebratory feast served with family & friends' }
      ],
      schedule: [
        { time: '7:00 PM', label: 'Reception & Welcome' },
        { time: '8:00 PM', label: 'Grand Couple Entry' },
        { time: '9:00 PM', label: 'Walima Dinner' }
      ],
      calendarEvent: {
        summary: 'Combined Walima Reception - Khizer & Mishal | Moazzam & Inshrah',
        description:
          'Mr. and Mrs. Tariq Hameed cordially invite you to the Combined Walima Reception of Muhammad Khizer & Mishal and Muhammad Moazzam & Inshrah Adnan at Muzammil Grand Marquee, Lahore.\n\nDate: Sunday, 17 January 2027\nTiming: 7:00 PM – 10:00 PM\n\nLocation: https://share.google/f4k0tiULtGw61uVfF\n\nRSVP: Tariq Hameed (03464586920) | Muhammad Khizer (03084638547)',
        location: 'Muzammil Grand Marquee, Service Road, near Al-Rehman Garden Phase 4, Lahore',
        filename: 'tariq-hameed-combined-walima.ics',
        uid: 'tariq-hameed-combined-walima-20270117',
        dtstart: '20270117T140000Z',
        dtend: '20270117T170000Z'
      }
    }
  };

  // Option 2: Non-guessable private short codes for every combination of the 3 functions
  const PRIVATE_INVITES = {
    m7k2: ['mehndi'],
    b4r9: ['baraat'],
    w6n3: ['walima'],
    mb8q: ['mehndi', 'baraat'],
    bw5v: ['baraat', 'walima'],
    mw3t: ['mehndi', 'walima'],
    f9x4: ['mehndi', 'baraat', 'walima']
  };

  function detectInviteCode() {
    try {
      const url = new URL(window.location.href);
      const pathMatch = url.pathname.match(/\/i\/([a-z0-9_-]+)\/?$/i);
      const hashMatch = url.hash.match(/(?:i=|\/i\/)([a-z0-9_-]+)/i);
      const raw = (
        (pathMatch && pathMatch[1]) ||
        url.searchParams.get('i') ||
        url.searchParams.get('code') ||
        (hashMatch && hashMatch[1]) ||
        ''
      )
        .trim()
        .toLowerCase();
      return raw && Object.prototype.hasOwnProperty.call(PRIVATE_INVITES, raw) ? raw : null;
    } catch {
      return null;
    }
  }

  function joinNames(items) {
    if (items.length <= 1) return items[0] || '';
    if (items.length === 2) return `${items[0]} & ${items[1]}`;
    return `${items.slice(0, -1).join(', ')} & ${items[items.length - 1]}`;
  }

  function getEventConfig(inviteCode) {
    const keys = (inviteCode && PRIVATE_INVITES[inviteCode]) || null;
    if (!keys || keys.length === 0) return null;

    const events = keys.map((k) => EVENT_CATALOG[k]);
    const first = events[0];
    const isSingle = events.length === 1;
    const isAll = events.length === 3;
    const labelList = events.map((e) => e.label);
    const dayNums = events.map((e) => e.dayNum);

    const heroSubtitle = isSingle
      ? first.title
      : isAll
      ? 'Wedding Celebrations'
      : `${labelList[0]} & ${labelList[1]}`;

    const heroDate = isSingle
      ? first.heroDate
      : isAll
      ? `${dayNums.join(' · ')} · JANUARY · 2027`
      : `${dayNums[0]} & ${dayNums[1]} · JANUARY · 2027`;

    const heroCity = isSingle
      ? `${first.timing} · ${first.venueName}`
      : `${first.timing} · Lahore`;

    const doorSub = isSingle
      ? first.doorSub
      : isAll
      ? `WEDDING CELEBRATIONS · ${dayNums[0]} – ${dayNums[dayNums.length - 1]} JAN 2027`
      : `${labelList[0].toUpperCase()} & ${labelList[1].toUpperCase()} · ${dayNums[0]} & ${dayNums[1]} JAN 2027`;

    const calFooter = isSingle
      ? first.dayFooter
      : isAll
      ? `JAN ${dayNums[0]}, ${dayNums[1]} & ${dayNums[2]}, 2027`
      : `JAN ${dayNums[0]} & ${dayNums[1]}, 2027`;

    const bigDayKicker = isSingle ? 'THE BIG DAY' : 'THE CELEBRATIONS';
    const bigDayDate = isSingle
      ? first.bigDayDate
      : isAll
      ? `${dayNums[0]} – ${dayNums[dayNums.length - 1]} JANUARY 2027`
      : `${dayNums[0]} & ${dayNums[1]} JANUARY 2027`;

    const isWalimaOnly = isSingle && first.key === 'walima';
    const dearP1 = isWalimaOnly
      ? 'With gratitude and joy, we warmly invite you and your family to join us in celebrating the Walima reception of'
      : isSingle
      ? `Mr. and Mrs. Tariq Hameed cordially invite you to witness and celebrate the ${first.title} of their beloved son`
      : isAll
      ? 'Mr. and Mrs. Tariq Hameed cordially invite you to witness and celebrate the Baraat & Combined Walima celebrations of their beloved sons'
      : `Mr. and Mrs. Tariq Hameed cordially invite you to witness and celebrate the ${joinNames(labelList)} ceremonies of their beloved sons`;

    const dearP2 = 'Your presence and heartfelt prayers will grace these cherished evenings with lasting joy and blessings.';

    const hintLabel = isSingle ? first.title : isAll ? 'Wedding Celebrations' : `${labelList[0]} & ${labelList[1]}`;
    const primaryTheme = isSingle ? (first.themeKey || first.key) : 'royal';

    const isKhizerOnly = isSingle && first.key === 'mehndi';
    const isMoazzamOnly = isSingle && first.key === 'baraat';
    const coupleName1 = isKhizerOnly ? 'KHIZER' : isMoazzamOnly ? 'MOAZZAM' : 'KHIZER & MISHAL';
    const coupleName2 = isKhizerOnly ? 'MISHAL' : isMoazzamOnly ? 'INSHRAH' : 'MOAZZAM & INSHRAH';
    const coupleDoorsBrand = isKhizerOnly
      ? 'KHIZER & MISHAL'
      : isMoazzamOnly
      ? 'MOAZZAM & INSHRAH'
      : 'TARIQ HAMEED FAMILY';
    const coupleHighlightText = isKhizerOnly
      ? 'Muhammad Khizer & Mishal'
      : isMoazzamOnly
      ? 'Muhammad Moazzam & Inshrah Adnan'
      : 'Khizer & Mishal  •  Moazzam & Inshrah';
    const coupleBigDayText = isKhizerOnly
      ? 'KHIZER WEDS MISHAL'
      : isMoazzamOnly
      ? 'MOAZZAM WEDS INSHRAH'
      : 'KHIZER & MISHAL · MOAZZAM & INSHRAH';
    const coupleTitleText = isKhizerOnly
      ? 'Khizer & Mishal'
      : isMoazzamOnly
      ? 'Moazzam & Inshrah'
      : 'Tariq Hameed Family';

    return {
      inviteCode,
      primaryTheme,
      events,
      hintLabel,
      hero: {
        subtitle: heroSubtitle,
        name1: coupleName1,
        weds: '&',
        name2: coupleName2,
        date: heroDate,
        city: heroCity,
        scroll: 'Scroll',
        doorsBrand: coupleDoorsBrand,
        seal1: isKhizerOnly ? 'K' : isMoazzamOnly ? 'M' : 'T',
        seal2: isKhizerOnly ? 'M' : isMoazzamOnly ? 'I' : 'H',
        doorsBrandSub: doorSub,
        doorsPromptLine: 'A royal celebration awaits behind these doors',
        doorsPromptCta: 'Tap the Doors to Enter'
      },
      countdownBanner: {
        eyebrow: 'IN LAHORE,\nWITH YOU AT THE HEART OF IT',
        title: 'Countdown',
        until: first.countdownUntil,
        days: 'DAYS',
        hours: 'HOURS',
        minutes: 'MINUTES',
        seconds: 'SECONDS',
        targetDate: first.isoStart
      },
      dearFamily: {
        bismillah: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
        title: 'Dear family and\nfriends',
        p1: dearP1,
        coupleHighlight: coupleHighlightText,
        p2: dearP2
      },
      saveDate: {
        title: isSingle ? 'Save the date' : 'Save the dates',
        monthYear: 'JANUARY 2027',
        weekdays: ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'],
        dateFooter: calFooter,
        bigDayKicker,
        bigDayDate,
        bigDayCouple: coupleBigDayText,
        replayLabel: 'Replay Flip',
        events
      },
      threeEvenings: {
        title: isSingle ? 'The evening' : 'The evenings',
        events
      },
      venue: {
        title: 'Where to come',
        mapBtn: 'OPEN IN MAPS',
        venues: events.map((ev) => ({
          key: ev.key,
          tab: ev.tabLabel,
          event: `${ev.shortDate} · ${ev.timing}`,
          name: ev.venueName,
          addr: ev.venueAddr,
          mapUrl: ev.mapUrl,
          schedule: ev.schedule
        }))
      },
      gallery: {
        title: 'A Few Moments'
      },
      signoff: {
        verseArabic: 'وَخَلَقْنَاكُمْ أَزْوَاجًا',
        verseTranslation: 'And We created you in pairs',
        verseRef: "(Al-Qur'an 78:8 — Surah An-Naba)",
        duaArabic: 'بَارَكَ اللهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
        duaTranslation:
          'May Allah bless you both, and shower His blessings upon you, and bring you together in goodness.',
        closing: 'With love & heartfelt prayers',
        brand: 'FAMILY OF TARIQ HAMEED'
      },
      boot: {
        bismillah: 'In the name of Allah, the Most Gracious, the Most Merciful',
        title: coupleTitleText,
        status: 'Opening your invitation…'
      }
    };
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else node.setAttribute(k, v === true ? '' : String(v));
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
    }
    return node;
  }

  function svgEl(tag, attrs = {}, children = []) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child) node.appendChild(child);
    }
    return node;
  }

  function buildTopArchArt(side) {
    const idPrefix = `top_${side}`;
    return svgEl('svg', {
      class: 'door-panel-art',
      viewBox: '0 0 180 220',
      preserveAspectRatio: 'xMidYMid meet'
    }, [
      svgEl('defs', {}, [
        svgEl('linearGradient', { id: `${idPrefix}_gold`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
          svgEl('stop', { offset: '0%', 'stop-color': '#f9ebc2' }),
          svgEl('stop', { offset: '45%', 'stop-color': '#cfa052' }),
          svgEl('stop', { offset: '100%', 'stop-color': '#8f6321' })
        ]),
        svgEl('radialGradient', { id: `${idPrefix}_glow`, cx: '50%', cy: '45%', r: '60%' }, [
          svgEl('stop', { offset: '0%', 'stop-color': 'rgba(130, 26, 40, 0.55)' }),
          svgEl('stop', { offset: '100%', 'stop-color': 'rgba(34, 5, 9, 0.72)' })
        ])
      ]),
      // Recessed maroon arch background
      svgEl('path', {
        d: 'M14 210 L14 82 C14 52, 48 44, 90 14 C132 44, 166 52, 166 82 L166 210 Z',
        fill: `url(#${idPrefix}_glow)`,
        stroke: `url(#${idPrefix}_gold)`,
        'stroke-width': '2'
      }),
      // Scalloped Mughal inner cusped arch
      svgEl('path', {
        d: 'M24 202 L24 94 C20 88, 23 78, 32 76 C31 66, 42 58, 52 62 C56 50, 70 46, 78 52 C82 40, 88 33, 90 28 C92 33, 98 40, 102 52 C110 46, 124 50, 128 62 C138 58, 149 66, 148 76 C157 78, 160 88, 156 94 L156 202 Z',
        fill: 'none',
        stroke: '#e4ce9e',
        'stroke-width': '1.3',
        opacity: '0.88'
      }),
      // Delicate corner rosettes
      svgEl('circle', { cx: '28', cy: '26', r: '6', fill: 'none', stroke: '#d4af66', 'stroke-width': '1', opacity: '0.75' }),
      svgEl('circle', { cx: '28', cy: '26', r: '2.2', fill: '#e4ce9e', opacity: '0.8' }),
      svgEl('circle', { cx: '152', cy: '26', r: '6', fill: 'none', stroke: '#d4af66', 'stroke-width': '1', opacity: '0.75' }),
      svgEl('circle', { cx: '152', cy: '26', r: '2.2', fill: '#e4ce9e', opacity: '0.8' }),
      // Central royal lotus medallion inside arch
      svgEl('g', { transform: 'translate(90 124)' }, [
        svgEl('circle', { r: '34', fill: 'none', stroke: '#d4af66', 'stroke-width': '1.1', opacity: '0.68' }),
        svgEl('circle', { r: '26', fill: 'none', stroke: '#e4ce9e', 'stroke-width': '0.9', 'stroke-dasharray': '3 3', opacity: '0.75' }),
        svgEl('path', {
          d: 'M0 -24 L6 -7 L24 0 L6 7 L0 24 L-6 7 L-24 0 L-6 -7 Z',
          fill: 'none',
          stroke: `url(#${idPrefix}_gold)`,
          'stroke-width': '1.3'
        }),
        svgEl('path', {
          d: 'M-15 -15 L0 -5 L15 -15 L5 0 L15 15 L0 5 L-15 15 L-5 0 Z',
          fill: 'rgba(228, 206, 158, 0.14)',
          stroke: '#d4af66',
          'stroke-width': '0.9'
        }),
        svgEl('circle', { r: '5', fill: `url(#${idPrefix}_gold)` })
      ])
    ]);
  }

  function buildBottomPanelArt(side) {
    const idPrefix = `bot_${side}`;
    return svgEl('svg', {
      class: 'door-panel-art',
      viewBox: '0 0 180 150',
      preserveAspectRatio: 'xMidYMid meet'
    }, [
      svgEl('defs', {}, [
        svgEl('linearGradient', { id: `${idPrefix}_gold`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
          svgEl('stop', { offset: '0%', 'stop-color': '#f5e2af' }),
          svgEl('stop', { offset: '55%', 'stop-color': '#c59241' }),
          svgEl('stop', { offset: '100%', 'stop-color': '#85581b' })
        ])
      ]),
      svgEl('rect', {
        x: '14',
        y: '10',
        width: '152',
        height: '130',
        rx: '4',
        fill: 'rgba(32, 4, 8, 0.65)',
        stroke: `url(#${idPrefix}_gold)`,
        'stroke-width': '1.8'
      }),
      svgEl('rect', {
        x: '22',
        y: '18',
        width: '136',
        height: '114',
        rx: '2',
        fill: 'none',
        stroke: '#e4ce9e',
        'stroke-width': '0.8',
        opacity: '0.55'
      }),
      svgEl('g', { transform: 'translate(90 75)' }, [
        svgEl('polygon', {
          points: '0,-40 34,-18 34,18 0,40 -34,18 -34,-18',
          fill: 'none',
          stroke: `url(#${idPrefix}_gold)`,
          'stroke-width': '1.2',
          opacity: '0.85'
        }),
        svgEl('polygon', {
          points: '0,-28 24,-12 24,12 0,28 -24,12 -24,-12',
          fill: 'rgba(216, 177, 93, 0.1)',
          stroke: '#e4ce9e',
          'stroke-width': '0.9',
          opacity: '0.8'
        }),
        svgEl('circle', { r: '10', fill: 'none', stroke: `url(#${idPrefix}_gold)`, 'stroke-width': '1.2' }),
        svgEl('circle', { r: '3.5', fill: '#f3d997' })
      ])
    ]);
  }

  function buildKnockerSvg(side) {
    const idPrefix = `kn_${side}`;
    return svgEl('svg', {
      viewBox: '0 0 48 72',
      style: 'width:100%;height:100%;display:block;'
    }, [
      svgEl('defs', {}, [
        svgEl('radialGradient', { id: `${idPrefix}_plate`, cx: '42%', cy: '38%', r: '60%' }, [
          svgEl('stop', { offset: '0%', 'stop-color': '#fff4ca' }),
          svgEl('stop', { offset: '48%', 'stop-color': '#cfa04c' }),
          svgEl('stop', { offset: '100%', 'stop-color': '#784e18' })
        ]),
        svgEl('linearGradient', { id: `${idPrefix}_ring`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
          svgEl('stop', { offset: '0%', 'stop-color': '#fff3c4' }),
          svgEl('stop', { offset: '45%', 'stop-color': '#ddb05e' }),
          svgEl('stop', { offset: '100%', 'stop-color': '#85581b' })
        ])
      ]),
      // Ornate lotus mounting plate
      svgEl('circle', { cx: '24', cy: '22', r: '14', fill: `url(#${idPrefix}_plate)`, stroke: '#5d3810', 'stroke-width': '1.2' }),
      svgEl('circle', { cx: '24', cy: '22', r: '10', fill: 'none', stroke: '#7a4e17', 'stroke-width': '0.9', 'stroke-dasharray': '2 2' }),
      svgEl('circle', { cx: '24', cy: '22', r: '4.8', fill: '#6c4314', stroke: '#fbe8b0', 'stroke-width': '1' }),
      // Hanging heavy brass ring
      svgEl('circle', { cx: '24', cy: '44', r: '15.5', fill: 'none', stroke: '#54320d', 'stroke-width': '5.8' }),
      svgEl('circle', { cx: '24', cy: '44', r: '15.5', fill: 'none', stroke: `url(#${idPrefix}_ring)`, 'stroke-width': '3.8' }),
      // Top hinge collar & bottom finial bead
      svgEl('rect', { x: '20', y: '25', width: '8', height: '7', rx: '3', fill: `url(#${idPrefix}_plate)`, stroke: '#5d3810', 'stroke-width': '0.8' }),
      svgEl('circle', { cx: '24', cy: '60', r: '2.8', fill: '#f7e4ac', stroke: '#744b16', 'stroke-width': '0.7' })
    ]);
  }

  function buildDoorPanel(side) {
    return el('div', { className: `palace-door ${side}` }, [
      el('div', { className: 'palace-door-shade', 'aria-hidden': 'true' }),
      el('div', { className: 'door-inner-frame', 'aria-hidden': 'true' }, [
        el('div', { className: 'door-panel-top' }, [buildTopArchArt(side)]),
        el('div', { className: 'door-panel-bottom' }, [buildBottomPanelArt(side)])
      ]),
      el('div', { className: 'door-knocker', 'aria-hidden': 'true' }, [buildKnockerSvg(side)])
    ]);
  }

  function buildTornDivider(topColor, bottomColor, variant = 'A', reverse = false) {
    const svg = svgEl('svg', {
      viewBox: '0 0 1000 30',
      preserveAspectRatio: 'none',
      style: 'width:100%;height:22px;display:block;vertical-align:bottom;'
    }, [
      svgEl('rect', { x: -5, y: -5, width: 1010, height: 26, fill: topColor }),
      svgEl('rect', { x: -5, y: 20, width: 1010, height: 25, fill: bottomColor }),
      svgEl('path', { d: variant === 'B' ? TORN_PATH_B : TORN_PATH_A, fill: bottomColor })
    ]);

    return el('div', {
      className: 'torn-divider-wrapper',
      'aria-hidden': 'true',
      style: {
        background: 'transparent',
        lineHeight: '0',
        width: '100%',
        marginTop: '-3px',
        marginBottom: '-3px',
        position: 'relative',
        zIndex: '2',
        transform: reverse ? 'scaleX(-1)' : 'none',
        pointerEvents: 'none'
      }
    }, [svg]);
  }

  function buildGoogleCalendarUrl(calEvent) {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: calEvent.summary,
      dates: `${calEvent.dtstart}/${calEvent.dtend}`,
      ctz: 'Asia/Karachi',
      details: calEvent.description,
      location: calEvent.location
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  let toastTimer = null;
  let toastEl = null;
  function showRoyalToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl && toastEl.classList.remove('show');
    }, 2600);
  }

  function attachSoftTilt(node, maxDeg = 3.5) {
    if (!node || !window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;
    node.addEventListener('pointermove', (e) => {
      const r = node.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      node.style.transform = `perspective(900px) rotateY(${(nx * maxDeg * 2).toFixed(2)}deg) rotateX(${(-ny * maxDeg * 2).toFixed(2)}deg)`;
    });
    node.addEventListener('pointerleave', () => {
      node.style.transform = '';
    });
  }

  function buildVenueArchCrownSvg() {
    return svgEl(
      'svg',
      {
        class: 'venue-crown-svg',
        viewBox: '0 0 320 56',
        fill: 'none',
        'aria-hidden': 'true'
      },
      [
        svgEl('path', {
          d: 'M8 52 C52 52, 86 38, 120 20 C138 11, 150 6, 160 3 C170 6, 182 11, 200 20 C234 38, 268 52, 312 52',
          stroke: 'currentColor',
          'stroke-width': '1.6',
          'stroke-linecap': 'round'
        }),
        svgEl('path', {
          d: 'M32 52 C72 48, 102 36, 132 21 C146 14, 154 10, 160 8 C166 10, 174 14, 188 21 C218 36, 248 48, 288 52',
          stroke: 'currentColor',
          'stroke-width': '0.9',
          opacity: '0.55',
          'stroke-linecap': 'round'
        }),
        svgEl('polygon', {
          points: '160,13 165,20 160,27 155,20',
          fill: 'currentColor',
          opacity: '0.85'
        }),
        svgEl('circle', { cx: '160', cy: '3.5', r: '2.2', fill: 'currentColor' }),
        svgEl('circle', { cx: '112', cy: '25', r: '1.6', fill: 'currentColor', opacity: '0.72' }),
        svgEl('circle', { cx: '208', cy: '25', r: '1.6', fill: 'currentColor', opacity: '0.72' })
      ]
    );
  }

  function getCountdown(targetIso) {
    const diff = new Date(targetIso || '2026-12-19T19:00:00+05:00') - new Date();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000)
    };
  }

  const detectInitialGate = () => {
    try {
      const p = new URLSearchParams(window.location.search).get('gate');
      if (p === 'envelope' || p === 'jharokha' || p === 'highart') return p;
    } catch {}
    return 'envelope';
  };

  const state = {
    inviteCode: detectInviteCode(),
    entranceMode: detectInitialGate(),
    isPlaying: true,
    isOpening: false,
    isAwake: false,
    doorsOpen: false,
    isRevealed: false,
    glows: { left: false, mid: false, right: false, door: false },
    eveningTab: 0,
    venueTab: 0,
    galleryIndex: 0
  };

  let audioEl = null;
  let audioRaf = null;
  let viewportEl = null;
  let observer = null;
  let countdownTimer = null;

  function fadeAudio(targetVol, durationMs = 1000, onDone) {
    if (!audioEl) return;
    if (audioRaf) {
      cancelAnimationFrame(audioRaf);
      audioRaf = null;
    }
    const startVol = audioEl.volume;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / durationMs, 1);
      const eased = 0.5 - 0.5 * Math.cos(p * Math.PI);
      audioEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * eased));
      if (p < 1) {
        audioRaf = requestAnimationFrame(step);
      } else {
        audioEl.volume = targetVol;
        audioRaf = null;
        if (onDone) onDone();
      }
    };
    audioRaf = requestAnimationFrame(step);
  }

  let audioUnlocked = false;
  let pausedByBackground = false;
  let bgAudioGuardBound = false;

  function suspendAudioForBackground() {
    if (!audioEl) return;
    if (audioRaf) {
      cancelAnimationFrame(audioRaf);
      audioRaf = null;
    }
    if (state.isPlaying && (!audioEl.paused || state.isOpening)) {
      pausedByBackground = true;
    }
    audioEl.muted = true;
    try {
      if (!audioEl.paused) audioEl.pause();
    } catch {}
    updateControlsUI();
  }

  function resumeAudioFromBackground() {
    if (!audioEl || !pausedByBackground) return;
    if (document.hidden || (typeof document.hasFocus === 'function' && !document.hasFocus())) return;
    pausedByBackground = false;
    if (!state.isPlaying || !state.isRevealed) return;
    audioEl.muted = false;
    audioEl.volume = 0;
    audioEl
      .play()
      .then(() => {
        updateControlsUI();
        fadeAudio(0.85, 650);
      })
      .catch(() => {
        state.isPlaying = false;
        updateControlsUI();
      });
  }

  function bindBackgroundAudioGuard() {
    if (bgAudioGuardBound) return;
    bgAudioGuardBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) suspendAudioForBackground();
      else resumeAudioFromBackground();
    });
    window.addEventListener('pagehide', suspendAudioForBackground);
    window.addEventListener('blur', suspendAudioForBackground);
    window.addEventListener('focus', () => {
      if (!document.hidden) resumeAudioFromBackground();
    });
    window.addEventListener('pageshow', () => {
      if (!document.hidden) resumeAudioFromBackground();
    });
  }

  function unlockAudioOnTap() {
    if (!audioEl || audioUnlocked) return;
    audioUnlocked = true;
    try {
      if (audioEl.preload !== 'auto') audioEl.preload = 'auto';
      audioEl.muted = true;
      audioEl.volume = 0;
      const p = audioEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          audioEl.muted = false;
        });
      }
    } catch {
      audioEl.muted = false;
    }
  }

  function triggerIgniteAudio() {
    if (!audioEl) return;
    if (document.hidden || (typeof document.hasFocus === 'function' && !document.hasFocus())) {
      pausedByBackground = true;
      audioEl.muted = true;
      try {
        audioEl.pause();
      } catch {}
      updateControlsUI();
      return;
    }
    pausedByBackground = false;
    audioEl.muted = false;
    try {
      audioEl.currentTime = 0;
    } catch {}
    if (audioEl.paused) {
      audioEl.volume = 0;
      audioEl
        .play()
        .then(() => {
          state.isPlaying = true;
          updateControlsUI();
          fadeAudio(0.85, 1600);
        })
        .catch(() => {
          state.isPlaying = false;
          updateControlsUI();
        });
    } else {
      state.isPlaying = true;
      updateControlsUI();
      fadeAudio(0.85, 1600);
    }
  }

  function toggleAudio() {
    if (!audioEl) return;
    pausedByBackground = false;
    if (state.isPlaying && !audioEl.paused) {
      state.isPlaying = false;
      updateControlsUI();
      fadeAudio(0, 800, () => {
        audioEl.pause();
      });
    } else {
      state.isPlaying = true;
      audioEl.muted = false;
      updateControlsUI();
      if (audioEl.paused) {
        audioEl.volume = 0;
        audioEl
          .play()
          .then(() => fadeAudio(0.8, 1200))
          .catch(() => {
            state.isPlaying = false;
            updateControlsUI();
          });
      } else {
        fadeAudio(0.8, 1000);
      }
    }
  }

  let controlsRefs = null;
  function updateControlsUI() {
    if (!controlsRefs) return;
    const { wrapper, audioBtn } = controlsRefs;
    const isActivelyPlaying = state.isPlaying && !pausedByBackground;
    wrapper.className = `floating-controls ${state.isRevealed ? 'revealed-active' : ''}`;
    audioBtn.className = `audio-btn ${isActivelyPlaying ? 'playing' : ''}`;
    audioBtn.setAttribute('aria-label', isActivelyPlaying ? 'Mute music (fade out)' : 'Play music (fade in)');
    audioBtn.title = isActivelyPlaying ? 'Mute music' : 'Play music';
    audioBtn.innerHTML = '';
    if (isActivelyPlaying) {
      audioBtn.appendChild(
        el('div', { className: 'equalizer-bars', 'aria-hidden': 'true' }, [
          el('span', { className: 'bar bar-1' }),
          el('span', { className: 'bar bar-2' }),
          el('span', { className: 'bar bar-3' })
        ])
      );
    } else {
      audioBtn.appendChild(
        svgEl('svg', {
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          class: 'audio-icon'
        }, [
          svgEl('path', { d: 'M11 5L6 9H2v6h4l5 4V5z' }),
          svgEl('line', { x1: 23, y1: 9, x2: 17, y2: 15 }),
          svgEl('line', { x1: 17, y1: 9, x2: 23, y2: 15 })
        ])
      );
    }
  }

  function setupScrollObserver() {
    if (observer) observer.disconnect();
    if (!viewportEl) return;
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { root: viewportEl, rootMargin: '0px 0px -40px 0px', threshold: 0.1 }
    );
    viewportEl.querySelectorAll('.fade-in-up').forEach((node) => {
      if (state.isRevealed) {
        const rect = node.getBoundingClientRect();
        const vpRect = viewportEl.getBoundingClientRect();
        if (rect.top < vpRect.bottom) node.classList.add('visible');
      }
      observer.observe(node);
    });
  }

  let flipController = null;

  function buildFloralFrameSvg(dayNum = 14) {
    const gradId = `floralGold_${dayNum}`;
    return svgEl(
      'svg',
      {
        class: 'floral-frame-svg',
        viewBox: '0 0 44 44',
        fill: 'none',
        'aria-hidden': 'true'
      },
      [
        svgEl('defs', {}, [
          svgEl('linearGradient', { id: gradId, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
            svgEl('stop', { offset: '0%', 'stop-color': '#fff5cf' }),
            svgEl('stop', { offset: '45%', 'stop-color': '#e4bd67' }),
            svgEl('stop', { offset: '100%', 'stop-color': '#a67428' })
          ])
        ]),
        svgEl('circle', {
          cx: '22',
          cy: '22',
          r: '16.5',
          fill: 'rgba(228, 189, 103, 0.16)',
          stroke: `url(#${gradId})`,
          'stroke-width': '1.2'
        }),
        svgEl('circle', {
          cx: '22',
          cy: '22',
          r: '19.5',
          stroke: 'rgba(228, 206, 158, 0.55)',
          'stroke-width': '0.65',
          'stroke-dasharray': '2 2.4'
        }),
        svgEl('path', {
          d: 'M7 16 C5.5 20, 5.5 24, 7.5 28 M37 16 C38.5 20, 38.5 24, 36.5 28',
          stroke: `url(#${gradId})`,
          'stroke-width': '1.15',
          'stroke-linecap': 'round'
        }),
        svgEl('path', {
          d: 'M15 6.5 C19.5 4.8, 24.5 4.8, 29 6.5 M15 37.5 C19.5 39.2, 24.5 39.2, 29 37.5',
          stroke: `url(#${gradId})`,
          'stroke-width': '1.1',
          'stroke-linecap': 'round'
        }),
        svgEl('ellipse', { cx: '7.2', cy: '17', rx: '2.1', ry: '1.1', transform: 'rotate(-28 7.2 17)', fill: '#f3d88e' }),
        svgEl('ellipse', { cx: '6.6', cy: '22', rx: '2.2', ry: '1.05', transform: 'rotate(-5 6.6 22)', fill: '#d8ab4e' }),
        svgEl('ellipse', { cx: '7.5', cy: '27', rx: '2.1', ry: '1.1', transform: 'rotate(28 7.5 27)', fill: '#f3d88e' }),
        svgEl('ellipse', { cx: '36.8', cy: '17', rx: '2.1', ry: '1.1', transform: 'rotate(28 36.8 17)', fill: '#f3d88e' }),
        svgEl('ellipse', { cx: '37.4', cy: '22', rx: '2.2', ry: '1.05', transform: 'rotate(5 37.4 22)', fill: '#d8ab4e' }),
        svgEl('ellipse', { cx: '36.5', cy: '27', rx: '2.1', ry: '1.1', transform: 'rotate(-28 36.5 27)', fill: '#f3d88e' }),
        svgEl('circle', { cx: '22', cy: '4.2', r: '1.45', fill: '#fff1bd' }),
        svgEl('circle', { cx: '18.2', cy: '5.1', r: '0.95', fill: '#e8c474' }),
        svgEl('circle', { cx: '25.8', cy: '5.1', r: '0.95', fill: '#e8c474' }),
        svgEl('circle', { cx: '22', cy: '39.8', r: '1.45', fill: '#fff1bd' }),
        svgEl('circle', { cx: '18.2', cy: '38.9', r: '0.95', fill: '#e8c474' }),
        svgEl('circle', { cx: '25.8', cy: '38.9', r: '0.95', fill: '#e8c474' })
      ]
    );
  }

  function buildFlipCalPage(monthData, weekdays, invitedEvents, calFooter, interactive) {
    const holes = el(
      'div',
      { className: 'royal-cal-holes', 'aria-hidden': 'true' },
      Array.from({ length: 5 }, () => el('span', { className: 'cal-hole' }))
    );

    const header = el('div', { className: 'royal-cal-header' }, [
      el('span', { className: 'royal-cal-line' }),
      el('span', { className: 'royal-cal-month', textContent: monthData.monthYear }),
      el('span', { className: 'royal-cal-line right' })
    ]);

    const weekdayRow = el(
      'div',
      { className: 'royal-cal-weekdays' },
      weekdays.map((wd) => el('span', { className: 'royal-cal-weekday', textContent: wd }))
    );

    const eventByDay = {};
    if (monthData.isTargetMonth && Array.isArray(invitedEvents)) {
      invitedEvents.forEach((ev) => {
        eventByDay[ev.dayNum] = ev;
      });
    }

    const grid = el(
      'div',
      { className: 'royal-cal-grid' },
      monthData.slots.map((dayNum) => {
        if (dayNum === null) return el('span', { className: 'royal-cal-day empty' });
        const matchedEvent = interactive ? eventByDay[dayNum] : null;
        if (!matchedEvent) {
          return el('span', { className: 'royal-cal-day' }, [
            el('span', { className: 'royal-cal-day-num', textContent: dayNum })
          ]);
        }
        return el(
          'a',
          {
            className: 'royal-cal-day day-big',
            href: buildGoogleCalendarUrl(matchedEvent.calendarEvent),
            target: '_blank',
            rel: 'noopener noreferrer',
            title: `${matchedEvent.calendarEvent.summary} — Tap to add to Calendar`,
            onClick: () => {
              showRoyalToast(`Opening Calendar for ${matchedEvent.title} ✦`);
            }
          },
          [buildFloralFrameSvg(dayNum), el('span', { className: 'royal-cal-day-num', textContent: dayNum })]
        );
      })
    );

    const footerText = monthData.isTargetMonth && calFooter ? calFooter : monthData.footer;
    const legendNode =
      monthData.isTargetMonth && Array.isArray(invitedEvents) && invitedEvents.length > 1
        ? el(
            'div',
            { className: 'royal-cal-legend' },
            invitedEvents.map((ev) =>
              el('a', {
                className: 'cal-legend-chip',
                href: buildGoogleCalendarUrl(ev.calendarEvent),
                target: '_blank',
                rel: 'noopener noreferrer',
                textContent: `${ev.dayNum} ${ev.label}`,
                title: `Add ${ev.title} to Calendar`,
                onClick: () => {
                  showRoyalToast(`Opening Calendar for ${ev.title} ✦`);
                }
              })
            )
          )
        : null;

    return el('div', { className: 'royal-cal-page' }, [
      holes,
      header,
      weekdayRow,
      grid,
      el('div', { className: 'royal-cal-footer', textContent: footerText }),
      legendNode
    ]);
  }

  function initRoyalFlipCalendar(
    sectionEl,
    upperEl,
    stageEl,
    deckEl,
    fxCanvas,
    replayBtn,
    weekdays,
    invitedEvents,
    calFooter,
    initialTheme
  ) {
    if (flipController) flipController.destroy();

    const timers = [];
    let flipObs = null;
    let rafId = null;
    let startedOnce = false;
    let activeFlipRun = 0;

    let currentCanvas = fxCanvas;
    let currentTheme = initialTheme;
    let destroyed = false;

    let palette = (CANVAS_THEME_PALETTES[currentTheme] || CANVAS_THEME_PALETTES.royal).embers;
    let ctx = null;
    const fx = {
      w: 0,
      h: 0,
      dpr: Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5),
      particles: [],
      running: false,
      elapsed: 0,
      lastT: performance.now()
    };

    const ensure2DContext = () => {
      if (ctx) return ctx;
      ctx = currentCanvas.getContext('2d');
      return ctx;
    };

    const measureFx = () => {
      if (!ctx) return;
      const r = upperEl.getBoundingClientRect();
      fx.w = r.width || 340;
      fx.h = r.height || 420;
      currentCanvas.width = fx.w * fx.dpr;
      currentCanvas.height = fx.h * fx.dpr;
      ctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
    };

    const spawnParticles = () => {
      if (prefersReducedMotion()) return;
      if (!ensure2DContext()) return;
      measureFx();
      fx.particles = [];
      const cx = fx.w * 0.5;
      const cy = fx.h * 0.48;
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.35;
        const speed = 16 + Math.random() * 44;
        const life = 2.6 + Math.random() * 2.4;
        fx.particles.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 70,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          r: 0.9 + Math.random() * 1.9,
          life,
          t: Math.random() * 0.25,
          tw: 2.2 + Math.random() * 3,
          ph: Math.random() * Math.PI * 2,
          col: palette[Math.floor(Math.random() * palette.length)]
        });
      }
      fx.elapsed = 0;
      fx.running = true;
      fx.lastT = performance.now();
      if (!rafId) rafId = requestAnimationFrame(tickFx);
    };

    const tickFx = (now) => {
      const dt = Math.min((now - fx.lastT) / 1000, 0.05);
      fx.lastT = now;
      fx.elapsed += dt;
      ctx.clearRect(0, 0, fx.w, fx.h);

      let alive = 0;
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        p.t += dt;
        if (p.t >= p.life) continue;
        alive++;
        p.vx *= 0.992;
        p.vy = p.vy * 0.992 - 6 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const progress = p.t / p.life;
        const env = progress < 0.14 ? progress / 0.14 : Math.max(0, 1 - (progress - 0.14) / 0.86);
        const tw = 0.65 + 0.35 * Math.sin(fx.elapsed * p.tw + p.ph);
        const alpha = env * tw * 0.82;
        if (alpha <= 0.01) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (alive > 0 && fx.running) {
        rafId = requestAnimationFrame(tickFx);
      } else {
        fx.running = false;
        rafId = null;
        ctx.clearRect(0, 0, fx.w, fx.h);
      }
    };

    const clearAllTimers = () => {
      while (timers.length) clearTimeout(timers.pop());
    };

    const setBasePage = (monthData, interactive) => {
      const existingBase = deckEl.querySelector(':scope > .royal-cal-page');
      const nextBase = buildFlipCalPage(monthData, weekdays, invitedEvents, calFooter, interactive);
      if (existingBase) existingBase.replaceWith(nextBase);
      else deckEl.prepend(nextBase);
    };

    const runFlipSequence = () => {
      const runId = ++activeFlipRun;
      clearAllTimers();
      fx.running = false;
      if (ctx) ctx.clearRect(0, 0, fx.w, fx.h);

      sectionEl.classList.remove('revealed-date');
      stageEl.classList.remove('landed');
      deckEl.querySelectorAll('.royal-cal-leaf').forEach((n) => n.remove());

      setBasePage(FLIP_MONTHS[0], false);

      const stepDelays = [240, 620, 1010, 1430];
      for (let i = 0; i < FLIP_MONTHS.length - 1; i++) {
        const isLast = i === FLIP_MONTHS.length - 2;
        const tid = setTimeout(() => {
          if (runId !== activeFlipRun) return;
          const outgoing = FLIP_MONTHS[i];
          const incoming = FLIP_MONTHS[i + 1];

          const leaf = el('div', { className: `royal-cal-leaf ${isLast ? 'slow' : ''}`, 'aria-hidden': 'true' }, [
            el('div', { className: 'leaf-face leaf-front' }, [
              buildFlipCalPage(outgoing, weekdays, invitedEvents, calFooter, false)
            ]),
            el('div', { className: 'leaf-face leaf-back' })
          ]);
          deckEl.appendChild(leaf);
          setBasePage(incoming, isLast);

          const cleanupTid = setTimeout(() => {
            if (leaf.parentNode) leaf.parentNode.removeChild(leaf);
          }, isLast ? 920 : 680);
          timers.push(cleanupTid);
        }, stepDelays[i]);
        timers.push(tid);
      }

      const landTid = setTimeout(() => {
        if (runId !== activeFlipRun) return;
        measureFx();
        stageEl.classList.add('landed');
        sectionEl.classList.add('revealed-date');
        spawnParticles();
      }, 2180);
      timers.push(landTid);
    };

    // Show September 2026 cleanly before scrolling into view
    setBasePage(FLIP_MONTHS[0], false);

    if (viewportEl && 'IntersectionObserver' in window) {
      flipObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !startedOnce) {
              startedOnce = true;
              flipObs.disconnect();
              runFlipSequence();
            }
          });
        },
        { root: viewportEl, threshold: 0.2 }
      );
      flipObs.observe(stageEl);
    } else {
      startedOnce = true;
      runFlipSequence();
    }

    const onReplay = () => {
      startedOnce = true;
      runFlipSequence();
      showRoyalToast('Replaying Royal Flip Calendar ✦');
    };
    replayBtn.addEventListener('click', onReplay);
    window.addEventListener('resize', measureFx);

    const onCvStateChange = (event) => {
      if (event.skipped) {
        fx.running = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
    sectionEl.addEventListener('contentvisibilityautostatechange', onCvStateChange);

    flipController = {
      setTheme(themeKey) {
        currentTheme = themeKey;
        palette = (CANVAS_THEME_PALETTES[themeKey] || CANVAS_THEME_PALETTES.royal).embers;
      },
      destroy() {
        destroyed = true;
        activeFlipRun++;
        clearAllTimers();
        if (flipObs) flipObs.disconnect();
        if (rafId) cancelAnimationFrame(rafId);
        sectionEl.removeEventListener('contentvisibilityautostatechange', onCvStateChange);
        replayBtn.removeEventListener('click', onReplay);
        window.removeEventListener('resize', measureFx);
      }
    };
  }

  function buildCalArchSeam() {
    return el('div', { className: 'cal-arch-seam', 'aria-hidden': 'true' }, [
      svgEl(
        'svg',
        {
          viewBox: '0 0 1000 34',
          preserveAspectRatio: 'none'
        },
        [
          svgEl('rect', { class: 'seam-top-fill', x: 0, y: 0, width: 1000, height: 34, fill: 'var(--theme-cal-deep, #2a050b)' }),
          svgEl('path', { d: 'M-5,34 Q500,-10 1005,34 L1005,35 L-5,35 Z', fill: '#faf4ea' }),
          svgEl('path', {
            d: 'M-5,33 Q500,-9 1005,33',
            fill: 'none',
            stroke: '#d8b15d',
            'stroke-width': '1.6',
            opacity: '0.82'
          })
        ]
      )
    ]);
  }

  function buildHeroCrestSvg() {
    return svgEl(
      'svg',
      {
        class: 'hero-crest-svg',
        viewBox: '0 0 220 44',
        fill: 'none',
        'aria-hidden': 'true'
      },
      [
        svgEl('defs', {}, [
          svgEl('linearGradient', { id: 'heroCrestGold', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
            svgEl('stop', { offset: '0%', 'stop-color': '#e4ce9e', 'stop-opacity': '0.1' }),
            svgEl('stop', { offset: '26%', 'stop-color': '#f5dfa2', 'stop-opacity': '0.95' }),
            svgEl('stop', { offset: '50%', 'stop-color': '#fff7dc', 'stop-opacity': '1' }),
            svgEl('stop', { offset: '74%', 'stop-color': '#f5dfa2', 'stop-opacity': '0.95' }),
            svgEl('stop', { offset: '100%', 'stop-color': '#e4ce9e', 'stop-opacity': '0.1' })
          ])
        ]),
        // Symmetrical Mughal filigree wings
        svgEl('path', {
          class: 'crest-path',
          d: 'M12 29 C38 29, 54 20, 74 22 C86 23, 94 29, 102 29',
          stroke: 'url(#heroCrestGold)',
          'stroke-width': '1.2',
          'stroke-linecap': 'round'
        }),
        svgEl('path', {
          class: 'crest-path',
          d: 'M208 29 C182 29, 166 20, 146 22 C134 23, 126 29, 118 29',
          stroke: 'url(#heroCrestGold)',
          'stroke-width': '1.2',
          'stroke-linecap': 'round'
        }),
        // Graceful inner petal arch
        svgEl('path', {
          class: 'crest-path slow',
          d: 'M78 29 C86 15, 100 10, 110 5 C120 10, 134 15, 142 29',
          stroke: 'url(#heroCrestGold)',
          'stroke-width': '1.25',
          'stroke-linecap': 'round'
        }),
        // Delicate central lotus petals
        svgEl('path', {
          class: 'crest-path slow',
          d: 'M98 28 C100 19, 106 15, 110 11 C114 15, 120 19, 122 28',
          stroke: 'url(#heroCrestGold)',
          'stroke-width': '1',
          'stroke-linecap': 'round'
        }),
        // Glowing crown jewel & pearls
        svgEl('polygon', {
          class: 'crest-jewel',
          points: '110,16 114.5,22 110,28 105.5,22',
          fill: '#fce9b6',
          stroke: '#fff9e6',
          'stroke-width': '0.7'
        }),
        svgEl('circle', { class: 'crest-jewel', cx: '110', cy: '5', r: '1.8', fill: '#fff6d6' }),
        svgEl('circle', { class: 'crest-jewel', cx: '66', cy: '22', r: '1.4', fill: '#f2d388' }),
        svgEl('circle', { class: 'crest-jewel', cx: '154', cy: '22', r: '1.4', fill: '#f2d388' }),
        svgEl('circle', { class: 'crest-jewel', cx: '38', cy: '26', r: '1.1', fill: '#e4ce9e' }),
        svgEl('circle', { class: 'crest-jewel', cx: '182', cy: '26', r: '1.1', fill: '#e4ce9e' })
      ]
    );
  }

  function buildHeroLightingLayer() {
    const glowPoints = [
      // 3 left wall niche diyas
      { cls: 'diya-glow d1', left: '7.5%', top: '44.5%' },
      { cls: 'diya-glow d2', left: '7.5%', top: '52%' },
      { cls: 'diya-glow d3', left: '7.5%', top: '59.2%' },
      // 3 right wall niche diyas
      { cls: 'diya-glow d4', left: '92.5%', top: '44.5%' },
      { cls: 'diya-glow d5', left: '92.5%', top: '52%' },
      { cls: 'diya-glow d6', left: '92.5%', top: '59.2%' },
      // 3 central courtyard hanging lanterns
      { cls: 'lantern-glow l1', left: '50%', top: '41%' },
      { cls: 'lantern-glow l2', left: '42.5%', top: '46.5%' },
      { cls: 'lantern-glow l3', left: '57.5%', top: '46.5%' }
    ];

    return el('div', { className: 'hero-ambient-lights', 'aria-hidden': 'true' }, [
      el('div', { className: 'hero-arch-rays' }),
      ...glowPoints.map((pt) =>
        el('span', {
          className: pt.cls,
          style: { left: pt.left, top: pt.top }
        })
      )
    ]);
  }

  // Royal Palace 3D Split-Door Reveal & Lightweight 2D Courtyard Atmosphere
  let doorController = null;
  function initPalaceDoors(entranceEl, triggerBtn, fxCanvas, initialTheme) {
    if (doorController) doorController.destroy();

    let currentCanvas = fxCanvas;
    let currentTheme = initialTheme;
    let activePalette = CANVAS_THEME_PALETTES[currentTheme] || CANVAS_THEME_PALETTES.royal;
    let goldPalette = activePalette.embers;
    let petalPalette = activePalette.petals;
    let ctx = currentCanvas.getContext('2d');
    let cachedRect = null;
    const sim = {
      w: 0,
      h: 0,
      dpr: Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5),
      particles: [],
      petals: [],
      ripples: [],
      stars: [],
      shootingStar: null,
      shootCooldown: 5 + Math.random() * 5,
      ambientTimer: 0,
      petalTimer: 0,
      streamActive: false,
      inView: true,
      destroyed: false,
      tPrev: performance.now(),
      tAbs: 0,
      targetPx: 0,
      targetPy: 0,
      curPx: 0,
      curPy: 0
    };

    let rafId = null;
    let fallbackTimer = null;
    let climaxTimer = null;
    let visObs = null;
    let climaxTriggered = false;
    let revealedTriggered = state.isRevealed;

    function initStars() {
      sim.stars = [];
      const count = 28;
      for (let i = 0; i < count; i++) {
        sim.stars.push({
          x: Math.random() * (sim.w || 390),
          y: Math.random() * (sim.h || 780) * 0.115,
          r: 0.55 + Math.random() * 1.15,
          phase: Math.random() * Math.PI * 2,
          speed: 1.4 + Math.random() * 2.6,
          bright: Math.random() > 0.72
        });
      }
    }

    function measure() {
      cachedRect = entranceEl.getBoundingClientRect();
      sim.w = cachedRect.width || entranceEl.clientWidth || 360;
      sim.h = cachedRect.height || entranceEl.clientHeight || 720;
      if (!ctx) return;
      sim.dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);
      currentCanvas.width = sim.w * sim.dpr;
      currentCanvas.height = sim.h * sim.dpr;
      initStars();
    }

    function spawnGoldenParticle(x, y, speedScale = 1, burst = false) {
      sim.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * (burst ? 62 : 22) * speedScale,
        vy: burst ? -(22 + Math.random() * 52) * speedScale : -(10 + Math.random() * 24) * speedScale,
        r: (burst ? 1.1 : 0.85) + Math.random() * 1.9,
        life: 0,
        ttl: (burst ? 1.6 : 2.6) + Math.random() * 2.4,
        c: goldPalette[Math.floor(Math.random() * goldPalette.length)],
        twinklePhase: Math.random() * Math.PI * 2,
        sparkle: Math.random() > 0.68
      });
    }

    function spawnPetal(startY = null, burst = false) {
      const col = petalPalette[Math.floor(Math.random() * petalPalette.length)];
      const fromCenter = burst;
      sim.petals.push({
        x: fromCenter ? sim.w * (0.34 + Math.random() * 0.32) : Math.random() * sim.w,
        y: startY !== null ? startY : -12 - Math.random() * 24,
        vx: fromCenter ? (Math.random() - 0.5) * 44 : (Math.random() - 0.5) * 14,
        vy: fromCenter ? 14 + Math.random() * 24 : 18 + Math.random() * 20,
        rx: 2.8 + Math.random() * 2.4,
        ry: 1.5 + Math.random() * 1.4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 1.8,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 12 + Math.random() * 18,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 1.8 + Math.random() * 2.1,
        life: 0,
        ttl: 6.5 + Math.random() * 4.5,
        fill: col.fill,
        edge: col.edge
      });
    }

    function spawnRipple(x, y, maxR = 140, ttl = 0.95) {
      sim.ripples.push({
        x,
        y,
        r: 8,
        maxR,
        life: 0,
        ttl
      });
    }

    function triggerClimax() {
      if (climaxTriggered || revealedTriggered) return;
      climaxTriggered = true;
      entranceEl.classList.add('climax');
      if (prefersReducedMotion()) return;
      spawnRipple(sim.w * 0.5, sim.h * 0.48, Math.max(sim.w, sim.h) * 0.55, 1.05);
      for (let i = 0; i < 24; i++) {
        spawnGoldenParticle(
          sim.w * 0.5 + (Math.random() - 0.5) * 86,
          sim.h * (0.28 + Math.random() * 0.42),
          1.25,
          true
        );
      }
      for (let i = 0; i < 6; i++) {
        spawnPetal(sim.h * (0.22 + Math.random() * 0.34), true);
      }
    }

    measure();
    if (!prefersReducedMotion()) {
      for (let i = 0; i < 16; i++) {
        spawnGoldenParticle(Math.random() * sim.w, Math.random() * sim.h, 0.35);
      }
      for (let i = 0; i < (state.isRevealed ? 8 : 4); i++) {
        spawnPetal(Math.random() * sim.h * 0.78, false);
      }
    }

    function completeDoorReveal() {
      if (revealedTriggered) return;
      revealedTriggered = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (climaxTimer) {
        clearTimeout(climaxTimer);
        climaxTimer = null;
      }

      state.doorsOpen = true;
      state.isAwake = true;
      state.isRevealed = true;
      entranceEl.classList.remove('climax');
      entranceEl.classList.add('awake', 'doors-open', 'revealed');
      document.querySelector('.card')?.classList.add('revealed');
      if (viewportEl) viewportEl.style.overflowY = 'auto';
      triggerIgniteAudio();
      updateControlsUI();

      if (!prefersReducedMotion()) {
        for (let i = 0; i < 34; i++) {
          spawnGoldenParticle(
            sim.w * 0.5 + (Math.random() - 0.5) * 74,
            sim.h * (0.34 + Math.random() * 0.34),
            0.95,
            true
          );
        }
        for (let i = 0; i < 10; i++) {
          spawnPetal(sim.h * (0.24 + Math.random() * 0.28), true);
        }
      }

      setTimeout(() => {
        sim.streamActive = false;
      }, 2400);
      runIdleDeferredPrefetch();
    }

    function openDoors(tapEvent) {
      if (state.isOpening) return;
      state.isOpening = true;
      entranceEl.classList.add('opening');
      triggerBtn.disabled = true;
      unlockAudioOnTap();

      const rect = entranceEl.getBoundingClientRect();
      const hasCoords = tapEvent && typeof tapEvent.clientX === 'number' && (tapEvent.clientX !== 0 || tapEvent.clientY !== 0);
      const tapX = hasCoords ? tapEvent.clientX - rect.left : sim.w * 0.5;
      const tapY = hasCoords ? tapEvent.clientY - rect.top : sim.h * 0.47;

      // Stage 1: Tap shockwaves + golden seam ignition + petal swirl
      if (!prefersReducedMotion()) {
        spawnRipple(tapX, tapY, 155, 0.9);
        spawnRipple(sim.w * 0.5, sim.h * 0.47, 195, 1.15);

        sim.streamActive = true;
        for (let i = 0; i < 20; i++) {
          spawnGoldenParticle(tapX + (Math.random() - 0.5) * 24, tapY + (Math.random() - 0.5) * 24, 1.15, true);
        }
        for (let i = 0; i < 24; i++) {
          spawnGoldenParticle(
            sim.w * 0.5 + (Math.random() - 0.5) * 32,
            sim.h * (0.16 + Math.random() * 0.68),
            0.95,
            true
          );
        }
        for (let i = 0; i < 5; i++) {
          spawnPetal(sim.h * (0.18 + Math.random() * 0.36), true);
        }
      }

      // Stage 2 & 3: Concept-tailored silky 60-120fps choreography -> golden bloom climax -> reveal
      const reduced = prefersReducedMotion();
      const mode = state.entranceMode || 'envelope';
      const climaxMs = reduced ? 160 : mode === 'envelope' ? 1650 : mode === 'jharokha' ? 1600 : 1550;
      const revealMs = reduced ? 480 : mode === 'envelope' ? 2750 : mode === 'jharokha' ? 2700 : 2600;
      climaxTimer = setTimeout(triggerClimax, climaxMs);
      fallbackTimer = setTimeout(completeDoorReveal, revealMs);
    }

    function startLoop() {
      if (sim.destroyed || rafId) return;
      sim.tPrev = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    function tick(now) {
      rafId = null;
      if (sim.destroyed || !sim.inView) return;

      const dt = Math.min((now - sim.tPrev) / 1000, 0.05) || 0.016;
      sim.tPrev = now;
      sim.tAbs += dt;

      // Smooth subtle 3D parallax easing
      sim.curPx += (sim.targetPx - sim.curPx) * Math.min(1, dt * 4.5);
      sim.curPy += (sim.targetPy - sim.curPy) * Math.min(1, dt * 4.5);
      entranceEl.style.setProperty('--px', sim.curPx.toFixed(4));
      entranceEl.style.setProperty('--py', sim.curPy.toFixed(4));

      if (ctx) {
        // Ambient fireflies & sparks
        sim.ambientTimer += dt;
        if (sim.streamActive && sim.ambientTimer > 0.08) {
          sim.ambientTimer = 0;
          if (sim.particles.length < 56) {
            spawnGoldenParticle(
              sim.w * (0.22 + Math.random() * 0.56),
              sim.h * (0.28 + Math.random() * 0.58),
              0.75
            );
          }
        } else if (sim.ambientTimer > (state.isRevealed ? 0.26 : 0.38)) {
          sim.ambientTimer = 0;
          if (sim.particles.length < (state.isRevealed ? 26 : 18)) {
            spawnGoldenParticle(
              sim.w * (0.08 + Math.random() * 0.84),
              sim.h * (0.3 + Math.random() * 0.65),
              0.35
            );
          }
        }

        // Gentle falling marigold & jasmine petals (sparse before tap, lush once revealed)
        sim.petalTimer += dt;
        const petalInterval = state.isRevealed ? 0.95 : 2.1;
        const maxPetals = state.isRevealed ? 13 : 5;
        if (sim.petalTimer > petalInterval && sim.petals.length < maxPetals) {
          sim.petalTimer = 0;
          spawnPetal();
        }

        if (state.isRevealed) {
          // Occasional subtle shooting star in top night sky
          if (!sim.shootingStar) {
            sim.shootCooldown -= dt;
            if (sim.shootCooldown <= 0) {
              sim.shootCooldown = 8.5 + Math.random() * 7;
              sim.shootingStar = {
                x: sim.w * (0.12 + Math.random() * 0.48),
                y: sim.h * (0.015 + Math.random() * 0.045),
                vx: 145 + Math.random() * 65,
                vy: 28 + Math.random() * 20,
                life: 0,
                ttl: 0.72
              };
            }
          }
        }

        ctx.setTransform(sim.dpr, 0, 0, sim.dpr, 0, 0);
        ctx.clearRect(0, 0, sim.w, sim.h);

        // 1. Twinkling Night Sky Stars (when revealed)
        if (state.isRevealed) {
          for (let i = 0; i < sim.stars.length; i++) {
            const s = sim.stars[i];
            const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(sim.tAbs * s.speed + s.phase));
            ctx.globalAlpha = tw * (s.bright ? 0.9 : 0.6);
            ctx.fillStyle = s.bright ? '#FFF8DF' : '#E7D8B6';
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
            if (s.bright && tw > 0.78) {
              ctx.globalAlpha = (tw - 0.78) * 2.2;
              ctx.strokeStyle = '#FFF6D6';
              ctx.lineWidth = 0.65;
              const arm = s.r * 3.4;
              ctx.beginPath();
              ctx.moveTo(s.x - arm, s.y);
              ctx.lineTo(s.x + arm, s.y);
              ctx.moveTo(s.x, s.y - arm);
              ctx.lineTo(s.x, s.y + arm);
              ctx.stroke();
            }
          }

          // Shooting star
          if (sim.shootingStar) {
            const st = sim.shootingStar;
            st.life += dt;
            st.x += st.vx * dt;
            st.y += st.vy * dt;
            if (st.life >= st.ttl) {
              sim.shootingStar = null;
            } else {
              const env = Math.sin((st.life / st.ttl) * Math.PI);
              const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 0.24, st.y - st.vy * 0.24);
              grad.addColorStop(0, `rgba(255, 248, 222, ${0.85 * env})`);
              grad.addColorStop(1, 'rgba(255, 248, 222, 0)');
              ctx.globalAlpha = 1;
              ctx.strokeStyle = grad;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(st.x, st.y);
              ctx.lineTo(st.x - st.vx * 0.24, st.y - st.vy * 0.24);
              ctx.stroke();
            }
          }
        }

        // 2. Soft Marigold & Jasmine Petals (active both over closed doors & open courtyard)
        for (let i = sim.petals.length - 1; i >= 0; i--) {
          const pt = sim.petals[i];
          pt.life += dt;
          pt.x += (pt.vx + Math.sin(sim.tAbs * 1.45 + pt.swayPhase) * pt.swayAmp) * dt;
          pt.y += pt.vy * dt;
          pt.rot += pt.vRot * dt;
          if (pt.life >= pt.ttl || pt.y > sim.h + 20) {
            sim.petals.splice(i, 1);
            continue;
          }
          const pRatio = pt.life / pt.ttl;
          const env = pRatio < 0.12 ? pRatio / 0.12 : pRatio > 0.8 ? (1 - pRatio) / 0.2 : 1;
          const flipScale = 0.35 + 0.65 * Math.abs(Math.cos(sim.tAbs * pt.flipSpeed + pt.flipPhase));

          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.scale(1, flipScale);
          ctx.globalAlpha = env * (state.isRevealed ? 0.68 : 0.52);
          ctx.fillStyle = pt.fill;
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.rx, pt.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = env * 0.35;
          ctx.strokeStyle = pt.edge;
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.restore();
        }

        // 2.5 Expanding Golden Tap & Climax Shockwave Ripples
        for (let i = sim.ripples.length - 1; i >= 0; i--) {
          const rp = sim.ripples[i];
          rp.life += dt;
          if (rp.life >= rp.ttl) {
            sim.ripples.splice(i, 1);
            continue;
          }
          const prog = rp.life / rp.ttl;
          const eased = 1 - Math.pow(1 - prog, 3);
          const rad = 10 + (rp.maxR - 10) * eased;
          const alpha = (1 - prog) * 0.72;

          ctx.globalAlpha = alpha * 0.4;
          ctx.strokeStyle = '#F7DC94';
          ctx.lineWidth = 5 * (1 - prog) + 1;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
          ctx.stroke();

          ctx.globalAlpha = alpha;
          ctx.strokeStyle = '#FFF7DE';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 3. Golden Fireflies & Warm Embers
        for (let i = sim.particles.length - 1; i >= 0; i--) {
          const p = sim.particles[i];
          p.life += dt;
          p.x += p.vx * dt + Math.sin(sim.tAbs * 2.1 + p.twinklePhase) * 6.5 * dt;
          p.y += p.vy * dt;
          if (p.life >= p.ttl) {
            sim.particles.splice(i, 1);
            continue;
          }
          const progress = p.life / p.ttl;
          const envelope = Math.sin(progress * Math.PI);
          const twinkle = 0.6 + 0.4 * Math.sin(sim.tAbs * 5.2 + p.twinklePhase);
          const alpha = envelope * twinkle * 0.82;

          ctx.globalAlpha = alpha * 0.32;
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          if (p.sparkle && twinkle > 0.86) {
            ctx.globalAlpha = alpha * 0.7;
            ctx.strokeStyle = '#FFF9E2';
            ctx.lineWidth = 0.6;
            const d = p.r * 3.2;
            ctx.beginPath();
            ctx.moveTo(p.x - d, p.y);
            ctx.lineTo(p.x + d, p.y);
            ctx.moveTo(p.x, p.y - d);
            ctx.lineTo(p.x, p.y + d);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(tick);
    }

    const onTriggerClick = (e) => openDoors(e);
    const onTriggerKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDoors(null);
      }
    };

    let lastTrailTs = 0;
    const onPointerMove = (e) => {
      if (!state.isRevealed) return;
      const rect = cachedRect || entranceEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      sim.targetPx = nx;
      sim.targetPy = ny;

      if (prefersReducedMotion()) return;
      const now = performance.now();
      if (now - lastTrailTs > 90 && sim.particles.length < 44) {
        lastTrailTs = now;
        spawnGoldenParticle(e.clientX - rect.left, e.clientY - rect.top, 0.45);
      }
    };

    const onPointerLeave = () => {
      sim.targetPx = 0;
      sim.targetPy = 0;
    };

    const onCourtyardTap = (e) => {
      if (!state.isRevealed || prefersReducedMotion()) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      const rect = cachedRect || entranceEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      for (let i = 0; i < 8; i++) {
        spawnGoldenParticle(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14, 0.7, true);
      }
    };

    triggerBtn.addEventListener('click', onTriggerClick);
    triggerBtn.addEventListener('keydown', onTriggerKeyDown);
    entranceEl.addEventListener('pointermove', onPointerMove, { passive: true });
    entranceEl.addEventListener('pointerleave', onPointerLeave);
    entranceEl.addEventListener('click', onCourtyardTap);
    window.addEventListener('resize', measure);

    if (viewportEl && 'IntersectionObserver' in window) {
      visObs = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          sim.inView = visible;
          if (visible) startLoop();
          else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        },
        { root: viewportEl, threshold: 0.02 }
      );
      visObs.observe(entranceEl);
    }

    const onDocVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (sim.inView) {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onDocVisibility);
    if (!prefersReducedMotion()) startLoop();

    doorController = {
      setTheme(themeKey) {
        currentTheme = themeKey;
        activePalette = CANVAS_THEME_PALETTES[themeKey] || CANVAS_THEME_PALETTES.royal;
        goldPalette = activePalette.embers;
        petalPalette = activePalette.petals;
      },
      destroy() {
        sim.destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (fallbackTimer) clearTimeout(fallbackTimer);
        if (climaxTimer) clearTimeout(climaxTimer);
        if (visObs) visObs.disconnect();
        document.removeEventListener('visibilitychange', onDocVisibility);
        entranceEl.removeEventListener('pointermove', onPointerMove);
        entranceEl.removeEventListener('pointerleave', onPointerLeave);
        entranceEl.removeEventListener('click', onCourtyardTap);
        window.removeEventListener('resize', measure);
      }
    };
  }

  function renderPrivateGate(root) {
    if (doorController) {
      doorController.destroy();
      doorController = null;
    }
    if (flipController) {
      flipController.destroy();
      flipController = null;
    }
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }

    const codeInput = el('input', {
      type: 'text',
      className: 'gate-code-input',
      placeholder: 'Invitation code',
      autocomplete: 'off',
      autocapitalize: 'none',
      spellcheck: 'false',
      maxlength: '12',
      'aria-label': 'Enter your private invitation code'
    });
    const errorNote = el('p', { className: 'gate-error', 'aria-live': 'polite' });

    const submitCode = (e) => {
      if (e) e.preventDefault();
      const val = (codeInput.value || '').trim().toLowerCase();
      if (val && Object.prototype.hasOwnProperty.call(PRIVATE_INVITES, val)) {
        state.inviteCode = val;
        state.isOpening = false;
        state.isAwake = false;
        state.doorsOpen = false;
        state.isRevealed = false;
        state.eveningTab = 0;
        state.venueTab = 0;
        try {
          const basePath = window.location.pathname.replace(/\/i\/[^/]+\/?$/, '').replace(/\/(baraat|mehndi|walima|all|full)\/?$/, '');
          const nextUrl = `${basePath === '/' ? '' : basePath}/i/${val}`;
          window.history.pushState({}, '', nextUrl);
        } catch {}
        renderCardContent();
        scheduleBackgroundWarmup();
      } else {
        errorNote.textContent = 'Please check the private link or code shared by the family.';
        codeInput.classList.remove('shake');
        void codeInput.offsetWidth;
        codeInput.classList.add('shake');
      }
    };

    const formEl = el('form', { className: 'gate-form', onSubmit: submitCode }, [
      codeInput,
      el('button', { type: 'submit', className: 'gate-submit-btn', textContent: 'Open Invitation' })
    ]);

    const gateSection = el('section', { className: 'private-gate-section' }, [
      el('img', {
        className: 'private-gate-bg',
        src: ASSETS.nightSoft,
        alt: '',
        'aria-hidden': 'true',
        loading: 'eager'
      }),
      el('div', { className: 'private-gate-card' }, [
        el('span', { className: 'ec-corner tl', 'aria-hidden': 'true' }),
        el('span', { className: 'ec-corner tr', 'aria-hidden': 'true' }),
        el('span', { className: 'ec-corner bl', 'aria-hidden': 'true' }),
        el('span', { className: 'ec-corner br', 'aria-hidden': 'true' }),
        el('div', { className: 'gate-crest-wrap' }, [buildHeroCrestSvg()]),
        el('p', { className: 'gate-kicker', textContent: 'PRIVATE WEDDING INVITATION' }),
        el('h1', { className: 'gate-names', textContent: 'TARIQ HAMEED FAMILY' }),
        el('div', { className: 'gate-sep', 'aria-hidden': 'true' }, [el('span'), el('i'), el('span')]),
        el('p', {
          className: 'gate-msg',
          textContent:
            'This royal celebration is by personal invitation. Please open the private link shared with you by the family, or enter your invitation code below.'
        }),
        formEl,
        errorNote
      ])
    ]);

    viewportEl = el('div', { className: 'demo-viewport', id: 'viewport' }, [gateSection]);

    const stage = el('div', { className: 'demo-stage' }, [
      el('div', { className: 'demo-device' }, [
        el('div', { className: 'demo-screen', id: 'screen' }, [viewportEl]),
        isDesktopViewport()
          ? el('img', {
              className: 'demo-frame',
              loading: 'eager',
              decoding: 'sync',
              src: ASSETS.mockup,
              alt: 'Wedding Invitation Preview',
              'aria-hidden': 'true'
            })
          : null
      ]),
      el('p', { className: 'demo-hint' }, [
        el('span', { className: 'hint-star', textContent: '✦', 'aria-hidden': 'true' }),
        el('b', { textContent: 'Tariq Hameed Family' }),
        ' \u00A0·\u00A0 Private Invitation',
        el('span', { className: 'hint-star', textContent: '✦', 'aria-hidden': 'true' })
      ])
    ]);

    root.innerHTML = '';
    root.appendChild(stage);
  }

  function renderCardContent() {
    const root = document.getElementById('root');
    if (!root) return;

    const cfg = getEventConfig(state.inviteCode);
    document.documentElement.lang = 'en';

    if (!cfg) {
      renderPrivateGate(root);
      return;
    }

    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }

    // Floating audio control
    const audioBtn = el('button', {
      type: 'button',
      onClick: toggleAudio
    });
    const floatingControls = el('div', { className: 'floating-controls' }, [audioBtn]);
    controlsRefs = { wrapper: floatingControls, audioBtn };
    updateControlsUI();

    // 1. Entrance Section (Bespoke Vector Mughal Palace Gates + 3D Split-Door Reveal)
    const buildMughalDoorSvg = (side) => {
      const p = `md_${side}`;
      return svgEl(
        'svg',
        {
          class: 'palace-door-svg',
          viewBox: '0 0 140 520',
          preserveAspectRatio: 'xMaxYMid slice',
          'aria-hidden': 'true'
        },
        [
          svgEl('defs', {}, [
            svgEl('linearGradient', { id: `${p}_wood`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
              svgEl('stop', { offset: '0%', 'stop-color': '#18050a' }),
              svgEl('stop', { offset: '55%', 'stop-color': '#2b0b13' }),
              svgEl('stop', { offset: '100%', 'stop-color': '#3a1019' })
            ]),
            svgEl('radialGradient', { id: `${p}_glow`, cx: '100%', cy: '48%', r: '88%' }, [
              svgEl('stop', { offset: '0%', 'stop-color': 'rgba(244, 200, 108, 0.24)' }),
              svgEl('stop', { offset: '44%', 'stop-color': 'rgba(184, 126, 46, 0.08)' }),
              svgEl('stop', { offset: '100%', 'stop-color': 'rgba(12, 3, 6, 0)' })
            ]),
            svgEl('linearGradient', { id: `${p}_gold`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
              svgEl('stop', { offset: '0%', 'stop-color': '#fff6d4' }),
              svgEl('stop', { offset: '36%', 'stop-color': '#e4bd67' }),
              svgEl('stop', { offset: '72%', 'stop-color': '#b68332' }),
              svgEl('stop', { offset: '100%', 'stop-color': '#f4d98d' })
            ]),
            svgEl('linearGradient', { id: `${p}_panel`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
              svgEl('stop', { offset: '0%', 'stop-color': '#130407' }),
              svgEl('stop', { offset: '50%', 'stop-color': '#20070d' }),
              svgEl('stop', { offset: '100%', 'stop-color': '#120306' })
            ]),
            svgEl(
              'pattern',
              { id: `${p}_jaali`, width: '24', height: '24', patternUnits: 'userSpaceOnUse' },
              [
                svgEl('path', {
                  d: 'M12 2 L15 9 L22 12 L15 15 L12 22 L9 15 L2 12 L9 9 Z',
                  fill: 'none',
                  stroke: '#e4bd67',
                  'stroke-opacity': '0.32',
                  'stroke-width': '0.7'
                }),
                svgEl('path', {
                  d: 'M0 0 L24 24 M24 0 L0 24',
                  fill: 'none',
                  stroke: '#e4bd67',
                  'stroke-opacity': '0.09',
                  'stroke-width': '0.45'
                }),
                svgEl('circle', {
                  cx: '12',
                  cy: '12',
                  r: '1.8',
                  fill: '#f5dfa2',
                  'fill-opacity': '0.35'
                })
              ]
            )
          ]),
          // Base carved royal velvet-mahogany slab + warm inner seam glow
          svgEl('rect', { x: '0', y: '0', width: '140', height: '520', fill: `url(#${p}_wood)` }),
          svgEl('rect', { x: '0', y: '0', width: '140', height: '520', fill: `url(#${p}_glow)` }),
          // Carved vertical outer & inner stiles
          svgEl('rect', { x: '0', y: '0', width: '11', height: '520', fill: 'rgba(8, 2, 4, 0.44)' }),
          svgEl('rect', { x: '128', y: '0', width: '12', height: '520', fill: 'rgba(10, 3, 5, 0.34)' }),
          // Outer gilded double frame
          svgEl('rect', {
            x: '8',
            y: '14',
            width: '126',
            height: '492',
            rx: '2',
            fill: 'none',
            stroke: `url(#${p}_gold)`,
            'stroke-width': '1.1',
            'stroke-opacity': '0.68'
          }),
          svgEl('rect', {
            x: '12',
            y: '18',
            width: '118',
            height: '484',
            fill: 'none',
            stroke: '#e4ce9e',
            'stroke-width': '0.5',
            'stroke-opacity': '0.3'
          }),
          // Grand half-Mehrab Mughal archway sweeping cleanly to the center seam (x=140)
          svgEl('path', {
            d: 'M18 118 C18 96, 36 88, 56 84 C78 80, 96 68, 114 62 C126 58, 134 54, 140 50',
            fill: 'none',
            stroke: `url(#${p}_gold)`,
            'stroke-width': '1.45',
            'stroke-opacity': '0.82'
          }),
          svgEl('path', {
            d: 'M23 120 C23 101, 40 93, 59 89 C80 85, 98 74, 116 68 C127 64, 134 60, 140 56',
            fill: 'none',
            stroke: '#f5dfa2',
            'stroke-width': '0.65',
            'stroke-opacity': '0.45',
            'stroke-dasharray': '2.5 2.5'
          }),
          // Upper Recessed Mughal Cusped Arch Jaali Panel (100% uncropped inside phone frame)
          svgEl('path', {
            d: 'M20 248 L20 144 C20 124, 38 116, 50 110 C60 104, 65 96, 71 92 C77 96, 82 104, 92 110 C104 116, 122 124, 122 144 L122 248 Z',
            fill: `url(#${p}_panel)`,
            stroke: `url(#${p}_gold)`,
            'stroke-width': '1.25'
          }),
          svgEl('path', {
            d: 'M25 242 L25 147 C25 130, 41 122, 52 116 C61 111, 66 104, 71 100 C76 104, 81 111, 90 116 C101 122, 117 130, 117 147 L117 242 Z',
            fill: `url(#${p}_jaali)`,
            stroke: '#e4bd67',
            'stroke-width': '0.6',
            'stroke-opacity': '0.5'
          }),
          // Centered Golden Star Rosette inside upper arch panel (completely visible!)
          svgEl('circle', {
            cx: '71',
            cy: '176',
            r: '19',
            fill: 'rgba(18, 4, 8, 0.86)',
            stroke: `url(#${p}_gold)`,
            'stroke-width': '1.05'
          }),
          svgEl('polygon', {
            points: '71,161 75.5,171.5 86,176 75.5,180.5 71,191 66.5,180.5 56,176 66.5,171.5',
            fill: 'rgba(244, 212, 132, 0.22)',
            stroke: '#fce9b6',
            'stroke-width': '0.85'
          }),
          svgEl('circle', { cx: '71', cy: '176', r: '2.8', fill: '#fff4cf' }),
          // Horizontal Carved Center Rail with Filigree Diamonds
          svgEl('line', {
            x1: '18',
            y1: '260',
            x2: '126',
            y2: '260',
            stroke: `url(#${p}_gold)`,
            'stroke-width': '0.85',
            'stroke-opacity': '0.62'
          }),
          svgEl('line', {
            x1: '18',
            y1: '276',
            x2: '126',
            y2: '276',
            stroke: `url(#${p}_gold)`,
            'stroke-width': '0.85',
            'stroke-opacity': '0.62'
          }),
          ...[32, 52, 72, 92, 112].map((rx) =>
            svgEl('polygon', {
              points: `${rx},264 ${rx + 3.5},268 ${rx},272 ${rx - 3.5},268`,
              fill: '#f2d286',
              'fill-opacity': '0.78'
            })
          ),
          // Lower Recessed Royal Cartouche Panel
          svgEl('rect', {
            x: '20',
            y: '290',
            width: '102',
            height: '164',
            rx: '4',
            fill: `url(#${p}_panel)`,
            stroke: `url(#${p}_gold)`,
            'stroke-width': '1.2'
          }),
          svgEl('rect', {
            x: '26',
            y: '296',
            width: '90',
            height: '152',
            rx: '2',
            fill: `url(#${p}_jaali)`,
            stroke: '#e4bd67',
            'stroke-width': '0.55',
            'stroke-opacity': '0.46'
          }),
          // Inner diamond cartouche in lower panel
          svgEl('polygon', {
            points: '71,316 106,372 71,428 36,372',
            fill: 'rgba(18, 4, 8, 0.74)',
            stroke: `url(#${p}_gold)`,
            'stroke-width': '1'
          }),
          svgEl('polygon', {
            points: '71,326 98,372 71,418 44,372',
            fill: 'none',
            stroke: '#f5dfa2',
            'stroke-width': '0.5',
            'stroke-opacity': '0.52'
          }),
          svgEl('polygon', {
            points: '71,361 78,372 71,383 64,372',
            fill: `url(#${p}_gold)`,
            'fill-opacity': '0.82'
          }),
          // Sculpted Brass Door Knocker (Kunda) positioned cleanly near inner stile
          svgEl('circle', {
            cx: '106',
            cy: '314',
            r: '8.5',
            fill: '#1e070c',
            stroke: `url(#${p}_gold)`,
            'stroke-width': '1.2'
          }),
          svgEl('circle', { cx: '106', cy: '314', r: '3.2', fill: `url(#${p}_gold)` }),
          svgEl('circle', {
            cx: '106',
            cy: '326',
            r: '9.5',
            fill: 'none',
            stroke: `url(#${p}_gold)`,
            'stroke-width': '2.2'
          }),
          // Brass Rivets along inner meeting stile
          ...[74, 152, 232, 336, 424].map((ry) =>
            svgEl('circle', {
              cx: '132',
              cy: String(ry),
              r: '2',
              fill: '#f5dfa2',
              'fill-opacity': '0.82'
            })
          )
        ]
      );
    };

    const buildDoorLeaf = (side) =>
      el('div', { className: `palace-door-leaf ${side}` }, [
        buildMughalDoorSvg(side),
        el('span', { className: 'palace-door-edge', 'aria-hidden': 'true' }),
        el('span', { className: 'palace-door-shade', 'aria-hidden': 'true' })
      ]);

    const buildHighArtLeaf = (side) =>
      el('div', { className: `palace-door-leaf ${side} highart-leaf` }, [
        el('img', {
          className: 'palace-door-highart-img',
          src: ASSETS.highArtDoors,
          alt: '',
          loading: 'eager',
          decoding: 'async',
          fetchpriority: 'high',
          draggable: 'false'
        }),
        el('span', { className: 'palace-door-edge', 'aria-hidden': 'true' }),
        el('span', { className: 'palace-door-shade', 'aria-hidden': 'true' })
      ]);

    const buildJharokhaArchSvg = () =>
      svgEl(
        'svg',
        {
          className: 'jharokha-arch-svg',
          viewBox: '0 0 360 720',
          preserveAspectRatio: 'none',
          'aria-hidden': 'true'
        },
        [
          svgEl('defs', {}, [
            svgEl('linearGradient', { id: 'jh_gold', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
              svgEl('stop', { offset: '0%', 'stop-color': '#fff5cf' }),
              svgEl('stop', { offset: '45%', 'stop-color': '#e2b85f' }),
              svgEl('stop', { offset: '100%', 'stop-color': '#9b6b23' })
            ]),
            svgEl('linearGradient', { id: 'jh_stone', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
              svgEl('stop', { offset: '0%', 'stop-color': '#180509' }),
              svgEl('stop', { offset: '100%', 'stop-color': '#0b0204' })
            ])
          ]),
          // Outer scalloped Mughal Jharokha frame cutout (left pillar, top cusped arch, right pillar)
          svgEl('path', {
            d: 'M0 0 H360 V720 H334 V196 C334 148, 304 128, 272 114 C236 98, 206 72, 180 54 C154 72, 124 98, 88 114 C56 128, 26 148, 26 196 V720 H0 Z',
            fill: 'url(#jh_stone)',
            'fill-opacity': '0.94'
          }),
          // Luminous gilded arch inner trim
          svgEl('path', {
            d: 'M26 720 V196 C26 148, 56 128, 88 114 C124 98, 154 72, 180 54 C206 72, 236 98, 272 114 C304 128, 334 148, 334 196 V720',
            fill: 'none',
            stroke: 'url(#jh_gold)',
            'stroke-width': '2.4'
          }),
          svgEl('path', {
            d: 'M18 720 V192 C18 140, 50 119, 84 105 C120 90, 150 64, 180 44 C210 64, 240 90, 276 105 C310 119, 342 140, 342 192 V720',
            fill: 'none',
            stroke: '#f5dfa2',
            'stroke-width': '0.85',
            'stroke-opacity': '0.48',
            'stroke-dasharray': '4 4'
          }),
          // Crown finial star at apex of Jharokha arch
          svgEl('polygon', {
            points: '180,32 184,42 194,46 184,50 180,60 176,50 166,46 176,42',
            fill: 'url(#jh_gold)'
          })
        ]
      );

    const buildHangingLantern = (side) =>
      el('div', { className: `jharokha-lantern ${side}`, 'aria-hidden': 'true' }, [
        el('span', { className: 'lantern-chain' }),
        el('span', { className: 'lantern-halo' }),
        svgEl(
          'svg',
          { className: 'lantern-svg', viewBox: '0 0 40 68', fill: 'none' },
          [
            svgEl('path', {
              d: 'M20 2 L24 10 H16 Z M12 10 H28 L31 18 H9 Z M11 18 H29 L26 48 H14 Z M14 48 H26 L20 62 Z',
              fill: 'rgba(26, 7, 11, 0.92)',
              stroke: '#f0ce7c',
              'stroke-width': '1.4'
            }),
            svgEl('ellipse', {
              cx: '20',
              cy: '33',
              rx: '5.5',
              ry: '10',
              fill: '#ffe9a3',
              'fill-opacity': '0.88'
            })
          ]
        )
      ]);

    const buildEnvelopeStage = () =>
      el('div', { className: 'royal-env-backdrop', 'aria-hidden': 'true' }, [
        el('div', { className: 'royal-env-frame' }, [
          el('span', { className: 'hf-corner tl' }),
          el('span', { className: 'hf-corner tr' }),
          el('span', { className: 'hf-corner bl' }),
          el('span', { className: 'hf-corner br' })
        ]),
        el('div', { className: 'royal-env-stage' }, [
          el('div', { className: 'royal-env-shadow' }),
          el('div', { className: 'royal-env-body' }, [
            el('div', { className: 'royal-env-liner' }),
            el('div', { className: 'royal-env-card' }, [
              el('span', { className: 'env-card-border' }),
              el('span', { className: 'env-card-kicker', textContent: 'ROYAL INVITATION' }),
              el('span', { className: 'env-card-title', textContent: cfg.hero.doorsBrand }),
              el('span', { className: 'env-card-sep' }),
              el('span', { className: 'env-card-date', textContent: cfg.hero.date })
            ]),
            el('div', { className: 'royal-env-pocket' }),
            el('div', { className: 'royal-env-flap-wrap' }, [
              el('div', { className: 'royal-env-flap' })
            ])
          ])
        ])
      ]);

    const activeMode = state.entranceMode || 'envelope';
    let entranceVisualEl = null;

    if (activeMode === 'envelope') {
      entranceVisualEl = buildEnvelopeStage();
    } else if (activeMode === 'jharokha') {
      entranceVisualEl = el('div', { className: 'jharokha-stage', 'aria-hidden': 'true' }, [
        el('div', { className: 'jharokha-rays' }, [
          el('span', { className: 'j-ray r1' }),
          el('span', { className: 'j-ray r2' }),
          el('span', { className: 'j-ray r3' }),
          el('span', { className: 'j-ray r4' })
        ]),
        el('div', { className: 'palace-doors-3d jharokha-doors', id: 'palaceDoors3D' }, [
          buildDoorLeaf('left'),
          buildDoorLeaf('right')
        ]),
        el('div', { className: 'jharokha-arch-fg' }, [
          buildJharokhaArchSvg(),
          buildHangingLantern('left'),
          buildHangingLantern('right')
        ])
      ]);
    } else {
      entranceVisualEl = el('div', { className: 'palace-doors-3d highart-doors', id: 'palaceDoors3D', 'aria-hidden': 'true' }, [
        buildHighArtLeaf('left'),
        buildHighArtLeaf('right')
      ]);
    }

    const triggerBtn = el('button', {
      className: 'palace-doors-trigger',
      id: 'palaceDoors',
      type: 'button',
      'aria-label': 'Tap the royal palace doors to open the wedding invitation'
    });

    const palaceStage = el('div', { className: 'palace-stage', id: 'palaceStage' }, [
      el('div', { className: 'doors-seam-glow', 'aria-hidden': 'true' }),
      el('div', { className: 'doors-overlay-copy', 'aria-hidden': 'true' }, [
        el('div', { className: 'doors-header-block' }, [
          el('div', { className: 'doors-brand-row' }, [
            el('span', { className: 'doors-brand-line' }),
            el('span', { className: 'doors-brand-star', textContent: '✦' }),
            el('div', { className: 'doors-brand-top', textContent: cfg.hero.doorsBrand }),
            el('span', { className: 'doors-brand-star', textContent: '✦' }),
            el('span', { className: 'doors-brand-line right' })
          ]),
          el('span', { className: 'doors-brand-sub', textContent: cfg.hero.doorsBrandSub })
        ]),
        el('div', { className: 'doors-seal-wrap' }, [
          el('span', { className: 'seal-wave w1' }),
          el('span', { className: 'seal-wave w2' }),
          el('div', { className: 'doors-seal-medallion' }, [
            el('span', { className: 'seal-orbit' }),
            el('span', { className: 'seal-orbit-inner' }),
            el('span', { className: 'seal-monogram' }, [
              el('span', { className: 'seal-letter', textContent: cfg.hero.seal1 || 'T' }),
              el('span', { className: 'seal-amp', textContent: '&' }),
              el('span', { className: 'seal-letter', textContent: cfg.hero.seal2 || 'H' })
            ]),
            el('span', { className: 'seal-caption', textContent: 'OPEN' })
          ])
        ]),
        el('div', { className: 'doors-prompt-box' }, [
          el('div', { className: 'doors-prompt-orn' }, [el('span'), el('i'), el('span')]),
          el('p', {
            className: 'doors-prompt-line',
            textContent:
              activeMode === 'envelope'
                ? 'Your personal royal invitation awaits inside'
                : cfg.hero.doorsPromptLine
          }),
          el('span', { className: 'doors-prompt-cta' }, [
            el('span', { className: 'cta-star', textContent: '✦' }),
            el('span', {
              textContent: activeMode === 'envelope' ? 'TAP THE SEAL TO OPEN' : cfg.hero.doorsPromptCta
            }),
            el('span', { className: 'cta-star', textContent: '✦' })
          ])
        ])
      ]),
      triggerBtn
    ]);

    const fxCanvas = el('canvas', {
      id: 'fx',
      'aria-hidden': 'true'
    });

    const dateLines = String(cfg.hero.date).includes('\n')
      ? cfg.hero.date.split('\n').map((line) => el('span', { className: 'hero-date-line', textContent: line }))
      : [cfg.hero.date];

    const scrollCueBtn = el(
      'button',
      {
        type: 'button',
        className: 'scrollcue',
        'aria-label': 'Scroll down to save the date and countdown',
        onClick: () => {
          const nextSection = document.querySelector('.save-date-section');
          if (nextSection && viewportEl) {
            viewportEl.scrollTo({ top: nextSection.offsetTop, behavior: 'smooth' });
          }
        }
      },
      [
        el('span', { className: 'scrollcue-label', textContent: cfg.hero.scroll }),
        el('span', { className: 'scrollcue-track', 'aria-hidden': 'true' }, [
          el('i', { className: 'scrollcue-drop' })
        ]),
        el('span', { className: 'scrollcue-chevrons', 'aria-hidden': 'true' }, [
          el('b', { className: 'chev c1' }),
          el('b', { className: 'chev c2' })
        ])
      ]
    );

    const entranceEl = el(
      'section',
      {
        className: `entrance mode-${activeMode} ${state.isOpening ? 'opening' : ''} ${state.isAwake ? 'awake' : ''} ${state.doorsOpen ? 'doors-open' : ''} ${state.isRevealed ? 'revealed' : ''}`,
        id: 'entrance'
      },
      [
        el('img', {
          className: 'night',
          src: ASSETS.night,
          alt: 'Badshahi Mosque, Lahore',
          draggable: 'false',
          loading: 'eager',
          decoding: 'async',
          fetchpriority: 'high'
        }),
        buildHeroLightingLayer(),
        el('div', { className: 'hero-vignette', 'aria-hidden': 'true' }),
        entranceVisualEl,
        el('div', { className: 'palace-video-scrim', 'aria-hidden': 'true' }),
        el('div', { className: 'palace-light-wash', 'aria-hidden': 'true' }),
        el('div', { className: 'palace-bloom-flash', 'aria-hidden': 'true' }),
        palaceStage,
        fxCanvas,
        el('div', { className: 'hero-royal-frame', 'aria-hidden': 'true' }, [
          el('span', { className: 'hf-corner tl' }),
          el('span', { className: 'hf-corner tr' }),
          el('span', { className: 'hf-corner bl' }),
          el('span', { className: 'hf-corner br' })
        ]),
        el('div', { className: 'hero' }, [
          el('div', { className: 'hero-crest-wrap h-item' }, [buildHeroCrestSvg()]),
          el('div', { className: 'hero-eyebrow-pill h-item' }, [
            el('span', { className: 'pill-star', textContent: '✦', 'aria-hidden': 'true' }),
            el('p', { className: 'hero-subtitle eyebrow', textContent: cfg.hero.subtitle }),
            el('span', { className: 'pill-star', textContent: '✦', 'aria-hidden': 'true' })
          ]),
          el('div', { className: 'hero-royal-title' }, [
            el('h1', { className: 'hero-royal-name first h-item', textContent: cfg.hero.name1 }),
            el('div', { className: 'hero-weds-wrap h-item' }, [
              el('span', { className: 'weds-wing', 'aria-hidden': 'true' }),
              el('span', { className: 'hero-weds-medallion' }, [
                el('span', { className: 'hero-weds', textContent: cfg.hero.weds })
              ]),
              el('span', { className: 'weds-wing right', 'aria-hidden': 'true' })
            ]),
            el('h1', { className: 'hero-royal-name second h-item', textContent: cfg.hero.name2 })
          ]),
          el('div', { className: 'hero-details-plaque h-item' }, [
            el('p', { className: 'hero-date date' }, dateLines),
            el('div', { className: 'hero-plaque-sep', 'aria-hidden': 'true' }, [
              el('span'),
              el('i'),
              el('span')
            ]),
            el('p', { className: 'hero-city place', textContent: cfg.hero.city })
          ])
        ]),
        scrollCueBtn
      ]
    );

    // 2. Unified Royal Flip Calendar & Hanging-Lanterns Countdown Section
    const sd = cfg.saveDate;
    const cb = cfg.countdownBanner;
    const pad2 = (n) => String(n).padStart(2, '0');
    const initialCD = getCountdown(cb.targetDate);
    const numDays = el('span', { className: 'countdown-ed-num', textContent: initialCD.days });
    const numHours = el('span', { className: 'countdown-ed-num', textContent: pad2(initialCD.hours) });
    const numMinutes = el('span', { className: 'countdown-ed-num', textContent: pad2(initialCD.minutes) });
    const numSeconds = el('span', { className: 'countdown-ed-num countdown-sec-num', textContent: pad2(initialCD.seconds) });
    let secTickToggle = false;

    countdownTimer = setInterval(() => {
      const cd = getCountdown(cb.targetDate);
      numDays.textContent = cd.days;
      numHours.textContent = pad2(cd.hours);
      numMinutes.textContent = pad2(cd.minutes);
      const nextSec = pad2(cd.seconds);
      if (numSeconds.textContent !== nextSec) {
        numSeconds.textContent = nextSec;
        secTickToggle = !secTickToggle;
        numSeconds.setAttribute('data-tick', secTickToggle ? 'a' : 'b');
      }
    }, 1000);

    const calFxCanvas = el('canvas', { className: 'cal-fx-canvas', 'aria-hidden': 'true' });
    const calDeck = el('div', { className: 'royal-cal-deck' });
    const calRings = el(
      'div',
      { className: 'royal-cal-rings', 'aria-hidden': 'true' },
      Array.from({ length: 5 }, () => el('span', { className: 'cal-ring' }))
    );

    const calStage = el('div', { className: 'royal-calendar-stage fade-in-up fade-delay-2' }, [
      el('div', { className: 'cal-spotlight', 'aria-hidden': 'true' }),
      calRings,
      el('div', { className: 'royal-cal-stand' }, [calDeck])
    ]);

    const calReplayBtn = el('button', {
      type: 'button',
      className: 'cal-replay-btn',
      textContent: sd.replayLabel
    });

    const bigDayReveal = el('div', { className: 'big-day-reveal' }, [
      el('span', { className: 'big-day-kicker', textContent: sd.bigDayKicker }),
      el('h3', { className: 'big-day-date', textContent: sd.bigDayDate }),
      el('p', { className: 'big-day-couple', textContent: sd.bigDayCouple })
    ]);

    const calUpperStage = el('div', { className: 'cal-upper-stage' }, [
      calFxCanvas,
      el('h2', { className: 'section-title fade-in-up', textContent: sd.title }),
      el('img', {
        className: 'divider fade-in-up fade-delay-1',
        src: ASSETS.divider,
        alt: '',
        'aria-hidden': 'true',
        loading: 'lazy',
        decoding: 'async'
      }),
      calStage,
      calReplayBtn,
      bigDayReveal
    ]);

    const countdownIntegratedPanel = el('div', { className: 'countdown-lanterns-section cal-integrated-countdown' }, [
      el('img', {
        className: 'countdown-garland-img fade-in-up',
        src: ASSETS.countdownLanterns,
        alt: '',
        'aria-hidden': 'true',
        loading: 'lazy',
        decoding: 'async'
      }),
      el('p', { className: 'countdown-eyebrow fade-in-up fade-delay-1', textContent: cb.eyebrow }),
      el('h2', { className: 'countdown-script-title fade-in-up fade-delay-2', textContent: cb.title }),
      el('p', { className: 'countdown-until fade-in-up fade-delay-2', textContent: cb.until }),
      el('div', { className: 'countdown-editorial-row fade-in-up fade-delay-3' }, [
        el('div', { className: 'countdown-ed-col' }, [numDays, el('span', { className: 'countdown-ed-lbl', textContent: cb.days })]),
        el('div', { className: 'countdown-ed-col' }, [numHours, el('span', { className: 'countdown-ed-lbl', textContent: cb.hours })]),
        el('div', { className: 'countdown-ed-col' }, [numMinutes, el('span', { className: 'countdown-ed-lbl', textContent: cb.minutes })]),
        el('div', { className: 'countdown-ed-col' }, [numSeconds, el('span', { className: 'countdown-ed-lbl', textContent: cb.seconds })])
      ])
    ]);

    const calendarCountdownEl = el('section', { className: 'save-date-section unified-cal-countdown' }, [
      calUpperStage,
      buildCalArchSeam(),
      countdownIntegratedPanel
    ]);

    // 3. Upgraded Dear Family Heirloom Letter Section
    const df = cfg.dearFamily;
    const dearFamilyEl = el('section', { className: 'dear-family-section' }, [
      el('div', { className: 'hanging-ornaments', 'aria-hidden': 'true' }, [
        el('img', { src: ASSETS.hanging, alt: '', loading: 'lazy', decoding: 'async' }),
        el('img', { src: ASSETS.hanging, alt: '', loading: 'lazy', decoding: 'async', style: { transform: 'scaleX(-1)' } })
      ]),
      el('h2', {
        className: 'section-title fade-in-up',
        style: { whiteSpace: 'pre-line' },
        textContent: df.title
      }),
      el('img', {
        className: 'divider fade-in-up fade-delay-1',
        src: ASSETS.divider,
        alt: '',
        'aria-hidden': 'true',
        loading: 'lazy',
        decoding: 'async'
      }),
      el('div', { className: 'dear-letter-frame fade-in-up fade-delay-2', dir: 'ltr' }, [
        el('span', { className: 'ec-corner tl', 'aria-hidden': 'true' }),
        el('span', { className: 'ec-corner tr', 'aria-hidden': 'true' }),
        el('span', { className: 'ec-corner bl', 'aria-hidden': 'true' }),
        el('span', { className: 'ec-corner br', 'aria-hidden': 'true' }),
        el('p', { className: 'dear-bismillah', dir: 'rtl', textContent: df.bismillah }),
        el('div', { className: 'body-text' }, [
          el('p', { textContent: df.p1 }),
          el('div', { className: 'dear-couple-flourish' }, [
            el('span', { className: 'dear-flourish-line', 'aria-hidden': 'true' }),
            el('span', { className: 'dear-couple-names', textContent: df.coupleHighlight }),
            el('span', { className: 'dear-flourish-line right', 'aria-hidden': 'true' })
          ]),
          df.p2 ? el('p', { className: 'dear-p2', textContent: df.p2 }) : null
        ])
      ])
    ]);

    // 4. Upgraded Multi-Event Function-Themed Royal Evening(s) Section
    const te = cfg.threeEvenings;
    if (state.eveningTab >= te.events.length) state.eveningTab = 0;
    const eveningCardInner = el('div', { className: 'evening-card-inner' });
    const eveningCardWrap = el('div', { className: 'evening-royal-card fade-in-up fade-delay-2' }, [eveningCardInner]);

    const clockIconSvg = () =>
      svgEl(
        'svg',
        {
          class: 'meta-row-icon',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true'
        },
        [svgEl('circle', { cx: 12, cy: 12, r: 9 }), svgEl('polyline', { points: '12 7 12 12 15.5 14' })]
      );

    const pinIconSvg = () =>
      svgEl(
        'svg',
        {
          class: 'meta-row-icon',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true'
        },
        [svgEl('path', { d: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z' }), svgEl('circle', { cx: 12, cy: 10, r: 3 })]
      );

    let storyBandWrap = null;
    let momentsBandWrap = null;
    let updateGalleryTheme = null;
    let syncVenueToKey = null;
    let stageEl = null;

    const renderEveningCard = (evItem, fromUserClick = false) => {
      eveningCardWrap.setAttribute('data-fn-theme', evItem.themeKey || evItem.key);
      dearFamilyEl.setAttribute('data-fn-theme', evItem.themeKey || evItem.key);
      if (storyBandWrap) storyBandWrap.setAttribute('data-band-theme', evItem.key);
      if (momentsBandWrap) momentsBandWrap.setAttribute('data-band-theme', evItem.key);
      if (stageEl) stageEl.setAttribute('data-stage-theme', evItem.key);
      if (updateGalleryTheme) updateGalleryTheme(evItem.key, evItem.label);
      if (fromUserClick && syncVenueToKey) syncVenueToKey(evItem.key);
      if (doorController?.setTheme) doorController.setTheme(evItem.key);
      if (flipController?.setTheme) flipController.setTheme(evItem.key);

      eveningCardInner.classList.remove('card-swap-in');
      eveningCardInner.innerHTML = '';
      eveningCardInner.appendChild(el('span', { className: 'ec-corner tl', 'aria-hidden': 'true' }));
      eveningCardInner.appendChild(el('span', { className: 'ec-corner tr', 'aria-hidden': 'true' }));
      eveningCardInner.appendChild(el('span', { className: 'ec-corner bl', 'aria-hidden': 'true' }));
      eveningCardInner.appendChild(el('span', { className: 'ec-corner br', 'aria-hidden': 'true' }));
      eveningCardInner.appendChild(
        el('div', { className: 'evening-crest-wrap' }, [
          el('span', { className: 'evening-crest-line', 'aria-hidden': 'true' }),
          el('div', { className: 'evening-crest-ring' }, [
            el('img', {
              className: 'evening-crest-img',
              src: evItem.medallion,
              alt: evItem.title,
              loading: 'lazy',
              decoding: 'async'
            })
          ]),
          el('span', { className: 'evening-crest-line right', 'aria-hidden': 'true' })
        ])
      );
      eveningCardInner.appendChild(el('span', { className: 'evening-date-pill', textContent: evItem.eyebrow }));
      eveningCardInner.appendChild(el('h3', { className: 'evening-royal-name', textContent: evItem.title }));
      eveningCardInner.appendChild(el('p', { className: 'evening-royal-tagline', textContent: evItem.tagline }));
      eveningCardInner.appendChild(
        el('div', { className: 'evening-meta-list' }, [
          el('div', { className: 'evening-meta-row' }, [
            el('span', { className: 'meta-row-lead' }, [
              clockIconSvg(),
              el('span', { className: 'evening-meta-lbl', textContent: 'TIMING' })
            ]),
            el('span', { className: 'evening-meta-val', textContent: evItem.timing })
          ]),
          el('div', { className: 'evening-meta-row' }, [
            el('span', { className: 'meta-row-lead' }, [
              pinIconSvg(),
              el('span', { className: 'evening-meta-lbl', textContent: 'VENUE' })
            ]),
            el('span', { className: 'evening-meta-val', textContent: evItem.venueShort })
          ])
        ])
      );
      eveningCardInner.appendChild(
        el('div', { className: 'evening-itinerary' }, [
          el('div', { className: 'evening-itinerary-rail', 'aria-hidden': 'true' }),
          ...evItem.itinerary.map((step, sIdx) =>
            el('div', { className: 'evening-step', style: { '--step-i': String(sIdx) } }, [
              el('div', { className: 'evening-step-marker', 'aria-hidden': 'true' }, [
                el('span', { className: 'evening-step-dot' })
              ]),
              el('div', { className: 'evening-step-body' }, [
                el('div', { className: 'evening-step-head' }, [
                  el('span', { className: 'evening-step-title', textContent: step.title }),
                  el('span', { className: 'evening-step-time', textContent: step.time })
                ]),
                el('p', { className: 'evening-step-detail', textContent: step.detail })
              ])
            ])
          )
        ])
      );
      eveningCardInner.appendChild(
        el('div', { className: 'evening-actions-row' }, [
          el(
            'a',
            {
              className: 'evening-cal-btn',
              href: buildGoogleCalendarUrl(evItem.calendarEvent),
              target: '_blank',
              rel: 'noopener noreferrer',
              onClick: () => showRoyalToast(`Opening Calendar for ${evItem.title} ✦`)
            },
            [
              svgEl(
                'svg',
                {
                  viewBox: '0 0 24 24',
                  fill: 'none',
                  stroke: 'currentColor',
                  'stroke-width': 2,
                  'stroke-linecap': 'round',
                  'stroke-linejoin': 'round',
                  'aria-hidden': 'true'
                },
                [
                  svgEl('rect', { x: 3, y: 4, width: 18, height: 18, rx: 2, ry: 2 }),
                  svgEl('line', { x1: 16, y1: 2, x2: 16, y2: 6 }),
                  svgEl('line', { x1: 8, y1: 2, x2: 8, y2: 6 }),
                  svgEl('line', { x1: 3, y1: 10, x2: 21, y2: 10 })
                ]
              ),
              el('span', { textContent: `Save ${evItem.label}` })
            ]
          ),
          el(
            'a',
            {
              className: 'evening-map-link',
              href: evItem.mapUrl,
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            [pinIconSvg(), el('span', { textContent: 'Directions' })]
          )
        ])
      );
      const footerText = evItem.dressNote || 'RSVP: Tariq Hameed (03464586920) · Muhammad Khizer (03084638547)';
      eveningCardInner.appendChild(
        el('div', { className: 'evening-footer-note' }, [
          el('span', { className: 'evening-footer-star', textContent: '✦', 'aria-hidden': 'true' }),
          el('span', { textContent: footerText }),
          el('span', { className: 'evening-footer-star', textContent: '✦', 'aria-hidden': 'true' })
        ])
      );
      void eveningCardInner.offsetWidth;
      eveningCardInner.classList.add('card-swap-in');
    };

    renderEveningCard(te.events[state.eveningTab]);

    const eveningTabsNode =
      te.events.length > 1
        ? el(
            'div',
            { className: 'evening-tabs fade-in-up fade-delay-1', role: 'tablist', 'aria-label': 'Invited ceremonies' },
            te.events.map((evItem, idx) =>
              el(
                'button',
                {
                  type: 'button',
                  role: 'tab',
                  'data-fn-theme': evItem.key,
                  'aria-selected': String(idx === state.eveningTab),
                  className: `evening-tab-pill${idx === state.eveningTab ? ' active' : ''}`,
                  onClick: () => {
                    if (state.eveningTab === idx) return;
                    state.eveningTab = idx;
                    Array.from(eveningTabsNode.children).forEach((btn, bi) => {
                      btn.classList.toggle('active', bi === idx);
                      btn.setAttribute('aria-selected', String(bi === idx));
                    });
                    renderEveningCard(te.events[idx], true);
                  }
                },
                [
                  el('span', { className: 'tab-theme-dot', 'aria-hidden': 'true' }),
                  el('span', { textContent: evItem.pillLabel })
                ]
              )
            )
          )
        : null;

    const eveningsEl = el('section', { className: 'three-evenings-section', id: 'sec-evenings' }, [
      el('div', { className: 'evenings-hanging-ornaments', 'aria-hidden': 'true' }, [
        el('img', { src: ASSETS.hanging, alt: '', className: 'evenings-hanging-left', loading: 'lazy', decoding: 'async' }),
        el('img', { src: ASSETS.hanging, alt: '', className: 'evenings-hanging-right', loading: 'lazy', decoding: 'async' })
      ]),
      el('div', { className: 'evenings-header fade-in-up' }, [
        el('h2', { className: 'evenings-title', textContent: te.title }),
        el('img', { className: 'evenings-divider', src: ASSETS.divider, alt: '', 'aria-hidden': 'true', loading: 'lazy', decoding: 'async' })
      ]),
      eveningTabsNode,
      eveningCardWrap
    ]);

    // 5. Upgraded Self-Sizing Architectural Venue Arch Section
    const vn = cfg.venue;
    if (state.venueTab >= vn.venues.length) state.venueTab = 0;
    const activeVenue = vn.venues[state.venueTab] || vn.venues[0];
    const venueArchBody = el('div', { className: 'venue-arch-body', dir: 'ltr' });
    const venueArchShell = el('div', { className: 'venue-royal-arch fade-in-up fade-delay-2' }, [
      el('div', { className: 'venue-arch-crown' }, [buildVenueArchCrownSvg()]),
      venueArchBody
    ]);

    const renderVenueCard = (venueItem) => {
      venueArchShell.setAttribute('data-fn-theme', venueItem.key);
      venueArchBody.classList.remove('card-swap-in');
      venueArchBody.innerHTML = '';
      venueArchBody.appendChild(el('span', { className: 'ec-corner bl', 'aria-hidden': 'true' }));
      venueArchBody.appendChild(el('span', { className: 'ec-corner br', 'aria-hidden': 'true' }));
      venueArchBody.appendChild(
        el('span', { className: 'venue-fn-badge', textContent: `${venueItem.tab} · ${venueItem.event}` })
      );
      venueArchBody.appendChild(el('h3', { className: 'venue-event-name', textContent: venueItem.name }));
      venueArchBody.appendChild(el('p', { className: 'venue-event-addr', textContent: venueItem.addr }));

      if (venueItem.schedule && venueItem.schedule.length > 0) {
        venueArchBody.appendChild(
          el(
            'div',
            { className: 'venue-schedule' },
            venueItem.schedule.map((item) =>
              el('div', { className: 'venue-schedule-item' }, [
                el('span', { className: 'schedule-time', textContent: item.time }),
                el('span', { className: 'schedule-sep', textContent: '·' }),
                el('span', { className: 'schedule-label', textContent: item.label })
              ])
            )
          )
        );
      }

      const copyBtn = el('button', {
        type: 'button',
        className: 'venue-copy-btn',
        textContent: 'Copy Address',
        onClick: () => {
          const fullText = `${venueItem.name}, ${venueItem.addr}`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(fullText).catch(() => {});
          }
          copyBtn.textContent = 'Copied ✓';
          showRoyalToast('Venue address copied ✦');
          setTimeout(() => {
            copyBtn.textContent = 'Copy Address';
          }, 2000);
        }
      });

      venueArchBody.appendChild(
        el('div', { className: 'venue-actions-row' }, [
          el(
            'a',
            {
              className: 'venue-map-btn',
              href: venueItem.mapUrl,
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            [
              svgEl(
                'svg',
                {
                  class: 'map-pin-icon',
                  viewBox: '0 0 24 24',
                  fill: 'none',
                  stroke: 'currentColor',
                  'stroke-width': 2,
                  'stroke-linecap': 'round',
                  'stroke-linejoin': 'round'
                },
                [
                  svgEl('path', { d: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z' }),
                  svgEl('circle', { cx: 12, cy: 10, r: 3 })
                ]
              ),
              el('span', { textContent: vn.mapBtn })
            ]
          ),
          copyBtn
        ])
      );
      void venueArchBody.offsetWidth;
      venueArchBody.classList.add('card-swap-in');
    };

    renderVenueCard(activeVenue);

    const venueTabsNode =
      vn.venues.length > 1
        ? el(
            'div',
            { className: 'venue-tabs fade-in-up fade-delay-1' },
            vn.venues.map((vItem, idx) =>
              el(
                'button',
                {
                  type: 'button',
                  'data-fn-theme': vItem.key,
                  className: `venue-tab-pill${idx === state.venueTab ? ' active' : ''}`,
                  onClick: () => {
                    if (state.venueTab === idx) return;
                    state.venueTab = idx;
                    Array.from(venueTabsNode.children).forEach((btn, bi) => {
                      btn.classList.toggle('active', bi === idx);
                    });
                    renderVenueCard(vn.venues[idx]);
                  }
                },
                [
                  el('span', { className: 'tab-theme-dot', 'aria-hidden': 'true' }),
                  el('span', { textContent: vItem.tab })
                ]
              )
            )
          )
        : null;

    syncVenueToKey = (themeKey) => {
      const matchIdx = vn.venues.findIndex((v) => v.key === themeKey);
      if (matchIdx === -1 || matchIdx === state.venueTab) return;
      state.venueTab = matchIdx;
      if (venueTabsNode) {
        Array.from(venueTabsNode.children).forEach((btn, bi) => {
          btn.classList.toggle('active', bi === matchIdx);
        });
      }
      renderVenueCard(vn.venues[matchIdx]);
    };

    const venueEl = el('section', { className: 'venue-section', id: 'sec-venue' }, [
      el('h2', { className: 'section-title fade-in-up', textContent: vn.title }),
      el('img', {
        className: 'divider fade-in-up fade-delay-1',
        src: ASSETS.divider,
        alt: '',
        'aria-hidden': 'true',
        loading: 'lazy',
        decoding: 'async'
      }),
      venueTabsNode,
      venueArchShell
    ]);

    // 6. Upgraded Royal Gallery Section (Function-Specific Photos)
    let dragStartX = null;
    let dragStartY = null;
    let isHorizontalDrag = null;
    const initialEveningObj = te.events[state.eveningTab] || te.events[0];
    const initialGalleryTheme = initialEveningObj.key;
    let activePhotos = getGalleryPhotosForTheme(initialGalleryTheme);
    if (state.galleryIndex >= activePhotos.length) state.galleryIndex = 0;

    const trackEl = el('div', {
      className: 'gallery-track',
      style: { transform: `translateX(${-state.galleryIndex * 100}%)` }
    });
    const galleryThemeBadge = el('span', {
      className: 'gallery-theme-badge',
      textContent: `${initialEveningObj.label} · Moments`
    });
    const galleryCounter = el('span', { className: 'gallery-counter' });
    const galleryCaption = el('p', { className: 'gallery-caption' });
    const dotsContainer = el('div', { className: 'gallery-dots', role: 'tablist', 'aria-label': 'Photos' });

    const setGallerySlide = (nextIdx) => {
      const len = activePhotos.length;
      if (!len) return;
      state.galleryIndex = ((nextIdx % len) + len) % len;
      trackEl.classList.remove('dragging');
      trackEl.style.transform = `translateX(${-state.galleryIndex * 100}%)`;
      Array.from(trackEl.children).forEach((slide, idx) => {
        slide.classList.toggle('is-active', idx === state.galleryIndex);
      });
      Array.from(dotsContainer.children).forEach((dot, idx) => {
        const active = idx === state.galleryIndex;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-selected', String(active));
      });
      galleryCounter.textContent = `${state.galleryIndex + 1} / ${len}`;
      galleryCaption.textContent = activePhotos[state.galleryIndex]?.caption || '';
      const nextPhoto = activePhotos[(state.galleryIndex + 1) % len];
      if (nextPhoto) prefetchImage(nextPhoto.src, false);
    };

    const renderGallerySlides = (photos) => {
      activePhotos = photos;
      state.galleryIndex = 0;
      trackEl.innerHTML = '';
      dotsContainer.innerHTML = '';
      photos.forEach((photo, idx) => {
        const imgAttrs = {
          src: photo.src,
          alt: photo.alt,
          loading: 'lazy',
          decoding: 'async',
          draggable: 'false'
        };
        if (photo.pos) imgAttrs.style = { objectPosition: photo.pos };
        trackEl.appendChild(
          el(
            'div',
            {
              className: `gallery-slide${idx === 0 ? ' is-active' : ''}`,
              role: 'group',
              'aria-roledescription': 'slide',
              'aria-label': `Photo ${idx + 1} of ${photos.length}`
            },
            [el('img', imgAttrs)]
          )
        );
        dotsContainer.appendChild(
          el('button', {
            type: 'button',
            role: 'tab',
            'aria-selected': String(idx === 0),
            className: `gallery-dot${idx === 0 ? ' active' : ''}`,
            'aria-label': `Go to photo ${idx + 1}`,
            onClick: () => setGallerySlide(idx)
          })
        );
      });
      setGallerySlide(0);
    };

    renderGallerySlides(activePhotos);
    updateGalleryTheme = (themeKey, labelText) => {
      if (labelText) galleryThemeBadge.textContent = `${labelText} · Moments`;
      const nextSet = getGalleryPhotosForTheme(themeKey);
      if (nextSet !== activePhotos) {
        renderGallerySlides(nextSet);
      }
    };

    const prevGalleryBtn = el('button', {
      type: 'button',
      className: 'gallery-nav-btn prev',
      'aria-label': 'Previous photo',
      textContent: '‹',
      onClick: (e) => {
        e.stopPropagation();
        setGallerySlide(state.galleryIndex - 1);
      }
    });
    const nextGalleryBtn = el('button', {
      type: 'button',
      className: 'gallery-nav-btn next',
      'aria-label': 'Next photo',
      textContent: '›',
      onClick: (e) => {
        e.stopPropagation();
        setGallerySlide(state.galleryIndex + 1);
      }
    });

    const slideshowEl = el(
      'div',
      {
        className: 'gallery-slideshow',
        tabindex: '0',
        role: 'region',
        'aria-roledescription': 'carousel',
        'aria-label': 'Wedding photo gallery',
        onPointerDown: (e) => {
          if (e.target && e.target.closest && e.target.closest('button')) return;
          if (e.pointerType !== 'mouse' || e.button === 0) {
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            isHorizontalDrag = null;
            trackEl.classList.add('dragging');
            try {
              slideshowEl.setPointerCapture(e.pointerId);
            } catch {}
          }
        },
        onPointerMove: (e) => {
          if (dragStartX === null) return;
          const dx = e.clientX - dragStartX;
          const dy = e.clientY - dragStartY;
          if (isHorizontalDrag === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
            isHorizontalDrag = Math.abs(dx) > Math.abs(dy);
          }
          if (isHorizontalDrag) {
            const w = slideshowEl.offsetWidth || 320;
            const pct = (dx / w) * 100;
            trackEl.style.transform = `translateX(${-state.galleryIndex * 100 + pct}%)`;
          }
        },
        onPointerUp: (e) => {
          if (dragStartX === null) return;
          const dx = e.clientX - dragStartX;
          const wasHorizontal = isHorizontalDrag;
          dragStartX = null;
          dragStartY = null;
          isHorizontalDrag = null;
          try {
            if (slideshowEl.hasPointerCapture(e.pointerId)) slideshowEl.releasePointerCapture(e.pointerId);
          } catch {}
          if (wasHorizontal && Math.abs(dx) > 35) {
            setGallerySlide(dx < 0 ? state.galleryIndex + 1 : state.galleryIndex - 1);
          } else {
            setGallerySlide(state.galleryIndex);
          }
        },
        onPointerCancel: () => {
          dragStartX = null;
          dragStartY = null;
          isHorizontalDrag = null;
          setGallerySlide(state.galleryIndex);
        },
        onKeyDown: (e) => {
          if (e.key === 'ArrowLeft') setGallerySlide(state.galleryIndex - 1);
          else if (e.key === 'ArrowRight') setGallerySlide(state.galleryIndex + 1);
        }
      },
      [trackEl, galleryThemeBadge, galleryCounter, prevGalleryBtn, nextGalleryBtn]
    );

    const galleryEl = el('section', { className: 'gallery-section', id: 'sec-gallery' }, [
      el('h2', { className: 'section-title fade-in-up', textContent: cfg.gallery.title }),
      el('img', {
        className: 'divider fade-in-up fade-delay-1',
        src: ASSETS.divider,
        alt: '',
        'aria-hidden': 'true',
        loading: 'lazy',
        decoding: 'async'
      }),
      el('div', { className: 'gallery-royal-frame fade-in-up fade-delay-2' }, [slideshowEl]),
      galleryCaption,
      dotsContainer
    ]);

    // 7. Upgraded Signoff / Closing Dua Sanctuary + Interactive Send Blessings
    const so = cfg.signoff;
    const blessBurstHost = el('div', { className: 'bless-burst-host', 'aria-hidden': 'true' });
    let blessTaps = 0;
    const blessBtn = el('button', {
      type: 'button',
      className: 'bless-btn',
      onClick: () => {
        blessTaps += 1;
        blessBtn.classList.add('blessed');
        blessBtn.textContent =
          blessTaps === 1
            ? '♥ Blessings Sent with Love ✦'
            : `♥ ${blessTaps} Warm Blessings Sent ✦`;
        showRoyalToast(
          blessTaps === 1
            ? 'Thank you for your heartfelt prayers ✦'
            : 'JazakAllah Khair for your abundant duas ✦'
        );
        const symbols = ['✦', '♥', '✧', '♥', '✦', '✧', '♥'];
        symbols.forEach((sym, idx) => {
          const spark = el('span', {
            className: 'bless-float',
            textContent: sym,
            style: {
              left: `${14 + idx * 12 + (Math.random() - 0.5) * 6}%`,
              animationDelay: `${idx * 65}ms`
            }
          });
          blessBurstHost.appendChild(spark);
          setTimeout(() => spark.remove(), 1450);
        });
      }
    }, ['♥  Send Warm Blessings ✦']);

    const signoffEl = el('section', { className: 'signoff-section' }, [
      el('img', { className: 'signoff-bg', src: ASSETS.duaBg, alt: '', 'aria-hidden': 'true', loading: 'lazy', decoding: 'async' }),
      el('div', { className: 'signoff-content' }, [
        el('div', { className: 'signoff-sanctuary fade-in-up fade-delay-1' }, [
          el('span', { className: 'ec-corner tl', 'aria-hidden': 'true' }),
          el('span', { className: 'ec-corner tr', 'aria-hidden': 'true' }),
          el('span', { className: 'ec-corner bl', 'aria-hidden': 'true' }),
          el('span', { className: 'ec-corner br', 'aria-hidden': 'true' }),
          el('div', { className: 'signoff-blessing-block' }, [
            el('p', { className: 'dua-text signoff-verse-arabic', dir: 'rtl', textContent: so.verseArabic }),
            el('p', { className: 'signoff-trans', dir: 'ltr', textContent: `“${so.verseTranslation}”` }),
            el('p', { className: 'signoff-ref', dir: 'ltr', textContent: so.verseRef })
          ]),
          el('div', { className: 'signoff-sep', 'aria-hidden': 'true' }, [
            el('span', { className: 'signoff-sep-line' }),
            el('span', { textContent: '✦' }),
            el('span', { className: 'signoff-sep-line right' })
          ]),
          el('div', { className: 'signoff-blessing-block' }, [
            el('p', { className: 'dua-text signoff-dua-arabic', dir: 'rtl', textContent: so.duaArabic }),
            el('p', { className: 'signoff-trans', dir: 'ltr', textContent: `“${so.duaTranslation}”` })
          ]),
          el('div', { className: 'bless-wrap' }, [blessBurstHost, blessBtn])
        ]),
        el('p', { className: 'closing-text fade-in-up fade-delay-2', textContent: so.closing }),
        el('p', { className: 'brand fade-in-up fade-delay-2', textContent: so.brand }),
        el('button', {
          type: 'button',
          className: 'back-top-btn fade-in-up fade-delay-3',
          textContent: '↑ Back to Top',
          onClick: () => {
            if (viewportEl) viewportEl.scrollTo({ top: 0, behavior: 'smooth' });
          }
        })
      ])
    ]);

    calendarCountdownEl.id = 'sec-dates';

    if (!audioEl) {
      audioEl = el('audio', {
        src: ASSETS.audio,
        loop: 'true',
        preload: 'none',
        onEnded: () => {
          state.isPlaying = false;
          updateControlsUI();
        }
      });
    }

    const activeBandTheme = (te.events[state.eveningTab] || te.events[0]).key;

    storyBandWrap = el(
      'div',
      {
        className: 'story-evenings-band',
        'data-band-theme': activeBandTheme
      },
      [
        buildTornDivider('#eadec9', 'var(--story-band-top)', 'B', true),
        dearFamilyEl,
        el('div', { className: 'band-deep-sep', 'aria-hidden': 'true' }, [el('span')]),
        eveningsEl
      ]
    );

    momentsBandWrap = el(
      'div',
      {
        className: 'moments-band',
        'data-band-theme': activeBandTheme
      },
      [
        buildTornDivider('var(--moments-prev-bg)', 'var(--moments-band-top)', 'B', false),
        galleryEl,
        buildTornDivider('var(--moments-band-bottom)', 'var(--parchment)', 'A', true)
      ]
    );

    const cardEl = el(
      'div',
      {
        className: `card ${state.isRevealed ? 'revealed' : ''} notranslate`,
        'data-theme': cfg.primaryTheme,
        translate: 'no'
      },
      [
        entranceEl,
        buildTornDivider('var(--band-deep)', 'var(--theme-cal-top)', 'A', false),
        calendarCountdownEl,
        storyBandWrap,
        momentsBandWrap,
        venueEl,
        buildTornDivider('#e9ddca', 'var(--dark)', 'B', false),
        signoffEl
      ]
    );

    viewportEl = el(
      'div',
      {
        className: 'demo-viewport',
        id: 'viewport',
        style: { overflowY: state.isRevealed ? 'auto' : 'hidden' }
      },
      [audioEl, cardEl]
    );

    // Top liquid-gold reading progress bar + Floating quick-jump dock + Royal Toast
    const progressFill = el('span', { className: 'journey-progress-fill' });
    const progressBar = el('div', { className: 'journey-progress-bar', 'aria-hidden': 'true' }, [progressFill]);

    const buildDockIcon = (type) => {
      const attrs = {
        class: 'dock-icon',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 2,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true'
      };
      if (type === 'dates') {
        return svgEl('svg', attrs, [
          svgEl('rect', { x: 3, y: 4, width: 18, height: 18, rx: 2 }),
          svgEl('line', { x1: 16, y1: 2, x2: 16, y2: 6 }),
          svgEl('line', { x1: 8, y1: 2, x2: 8, y2: 6 }),
          svgEl('line', { x1: 3, y1: 10, x2: 21, y2: 10 })
        ]);
      }
      if (type === 'events') {
        return svgEl('svg', attrs, [
          svgEl('polygon', { points: '12 2 14.8 9.2 22 12 14.8 14.8 12 22 9.2 14.8 2 12 9.2 9.2 12 2' })
        ]);
      }
      if (type === 'gallery') {
        return svgEl('svg', attrs, [
          svgEl('rect', { x: 3, y: 5, width: 18, height: 14, rx: 2 }),
          svgEl('circle', { cx: 9, cy: 10, r: 1.5 }),
          svgEl('path', { d: 'M21 16l-5-5-4 4-2-2-5 5' })
        ]);
      }
      return svgEl('svg', attrs, [
        svgEl('path', { d: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z' }),
        svgEl('circle', { cx: 12, cy: 10, r: 3 })
      ]);
    };

    const dockItems = [
      { id: 'sec-dates', label: 'Dates', icon: 'dates' },
      { id: 'sec-evenings', label: te.events.length > 1 ? 'Events' : 'Evening', icon: 'events' },
      { id: 'sec-gallery', label: 'Moments', icon: 'gallery' },
      { id: 'sec-venue', label: 'Venue', icon: 'venue' }
    ];

    const dockBtns = dockItems.map((item) =>
      el(
        'button',
        {
          type: 'button',
          className: 'journey-dock-btn',
          'data-target': item.id,
          onClick: () => {
            const target = document.getElementById(item.id);
            if (target && viewportEl) {
              viewportEl.scrollTo({ top: target.offsetTop - 6, behavior: 'smooth' });
            }
          }
        },
        [buildDockIcon(item.icon), el('span', { textContent: item.label })]
      )
    );
    const journeyDock = el('nav', { className: 'journey-dock', 'aria-label': 'Invitation sections' }, dockBtns);
    toastEl = el('div', { className: 'royal-toast', role: 'status', 'aria-live': 'polite' });

    let scrollRafPending = false;
    let lastDockVisible = false;
    let lastBarVisible = false;
    let lastActiveDockId = '';

    viewportEl.addEventListener(
      'scroll',
      () => {
        if (scrollRafPending) return;
        scrollRafPending = true;
        requestAnimationFrame(() => {
          scrollRafPending = false;
          const st = viewportEl.scrollTop;
          const maxScroll = Math.max(1, viewportEl.scrollHeight - viewportEl.clientHeight);
          const ratio = Math.min(1, Math.max(0, st / maxScroll));
          progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;

          const showDock = state.isRevealed && st > 240;
          if (showDock !== lastDockVisible) {
            lastDockVisible = showDock;
            journeyDock.classList.toggle('visible', showDock);
          }
          const showBar = state.isRevealed && st > 40;
          if (showBar !== lastBarVisible) {
            lastBarVisible = showBar;
            progressBar.classList.toggle('visible', showBar);
          }

          let activeId = dockItems[0].id;
          for (let i = 0; i < dockItems.length; i++) {
            const sec = document.getElementById(dockItems[i].id);
            if (sec && st + viewportEl.clientHeight * 0.35 >= sec.offsetTop) {
              activeId = dockItems[i].id;
            }
          }
          if (activeId !== lastActiveDockId) {
            lastActiveDockId = activeId;
            dockBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-target') === activeId));
          }
        });
      },
      { passive: true }
    );

    const hintChildren = [
      el('span', { className: 'hint-star', textContent: '✦', 'aria-hidden': 'true' }),
      el('b', { textContent: 'Tariq Hameed Family' }),
      ` \u00A0·\u00A0 ${cfg.hintLabel}`,
      el('span', { className: 'hint-star', textContent: '✦', 'aria-hidden': 'true' })
    ];

    const switchEntranceConcept = (modeKey) => {
      state.entranceMode = modeKey;
      state.isOpening = false;
      state.isAwake = false;
      state.doorsOpen = false;
      state.isRevealed = false;
      renderCardContent();
      showRoyalToast(
        modeKey === 'envelope'
          ? 'Concept 1 · Royal Wax-Sealed Envelope'
          : modeKey === 'jharokha'
          ? 'Concept 2 · Volumetric Mughal Jharokha Gate'
          : 'Concept 3 · Bespoke High-Art Palace Doors'
      );
    };

    const conceptBar = el(
      'div',
      { className: 'concept-switcher-bar', role: 'group', 'aria-label': 'Entrance design preview switcher' },
      [
        ...[
          { key: 'envelope', label: '1 · Envelope' },
          { key: 'jharokha', label: '2 · Jharokha' },
          { key: 'highart', label: '3 · High-Art' }
        ].map((item) =>
          el('button', {
            type: 'button',
            className: `concept-pill${activeMode === item.key ? ' active' : ''}`,
            textContent: item.label,
            onClick: () => switchEntranceConcept(item.key)
          })
        ),
        el('button', {
          type: 'button',
          className: 'concept-pill replay-pill',
          title: 'Replay current entrance',
          textContent: '↺',
          onClick: () => switchEntranceConcept(activeMode)
        })
      ]
    );

    const stage = el('div', { className: 'demo-stage', 'data-stage-theme': activeBandTheme }, [
      conceptBar,
      el('div', { className: 'demo-device' }, [
        el('div', { className: 'demo-screen', id: 'screen', 'data-theme': cfg.primaryTheme }, [
          progressBar,
          floatingControls,
          viewportEl,
          journeyDock,
          toastEl
        ]),
        isDesktopViewport()
          ? el('img', {
              className: 'demo-frame',
              loading: 'eager',
              decoding: 'sync',
              src: ASSETS.mockup,
              alt: 'Wedding Invitation Preview',
              'aria-hidden': 'true'
            })
          : null
      ]),
      el('p', { className: 'demo-hint' }, hintChildren)
    ]);
    stageEl = stage;

    root.innerHTML = '';
    root.appendChild(stage);

    attachSoftTilt(calStage.querySelector('.royal-cal-stand'), 3.2);
    attachSoftTilt(eveningCardWrap, 2.6);

    initPalaceDoors(entranceEl, triggerBtn, fxCanvas, cfg.primaryTheme);
    initRoyalFlipCalendar(
      calendarCountdownEl,
      calUpperStage,
      calStage,
      calDeck,
      calFxCanvas,
      calReplayBtn,
      sd.weekdays,
      sd.events,
      sd.dateFooter,
      cfg.primaryTheme
    );
    setTimeout(setupScrollObserver, 80);
  }

  function scheduleBackgroundWarmup() {
    const cfg = getEventConfig(state.inviteCode);
    if (!cfg) return;

    // 1. Prioritize the courtyard background right behind the doors
    prefetchImage(ASSETS.night, true);

    // 2. Warm up audio quietly right after first paint so music starts seamlessly on open
    setTimeout(() => {
      if (audioEl && audioEl.preload === 'none') {
        audioEl.preload = 'auto';
      }
    }, 350);

    // 3. Prefetch below-the-fold images gently during idle time
    setTimeout(runIdleDeferredPrefetch, 1100);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      return;
    }
    const doReg = () => {
      setTimeout(() => {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
      }, 450);
    };
    if (document.readyState === 'complete') doReg();
    else window.addEventListener('load', doReg, { once: true });
  }

  window.addEventListener('DOMContentLoaded', () => {
    bindBackgroundAudioGuard();
    renderCardContent();
    scheduleBackgroundWarmup();
    registerServiceWorker();
  });

  window.addEventListener('popstate', () => {
    state.inviteCode = detectInviteCode();
    state.isOpening = false;
    state.isAwake = false;
    state.doorsOpen = false;
    state.isRevealed = false;
    state.eveningTab = 0;
    state.venueTab = 0;
    renderCardContent();
    scheduleBackgroundWarmup();
  });
})();
