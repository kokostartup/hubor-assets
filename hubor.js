/*!
 * HUBOR 커스텀 스크립트
 * - 넣는 방법: 카페24 스크립트태그 API로 대표 디자인에 넣는다 (스킨 파일은 고치지 않음).
 *   파일은 공개 저장소(GitHub)에 두고 jsDelivr 주소(커밋 고정)로 불러간다. 같은 폴더의 hubor.css를 이 스크립트가 불러온다.
 *   (스킨 레이아웃에 <!--@css-->/<!--@js-->로 넣어도 동작한다. 그때는 CSS를 다시 불러오지 않는다)
 * - CONFIG.mode 'preview'에서는 ?hubor_preview=1 로 켠 브라우저에서만 동작한다 → 고객 화면은 그대로.
 *   승인 후 'live'로 바꾸면 모든 고객에게 보인다. 'off'는 완전히 끈다.
 * - 원본 마크업은 고치지 않는다. 화면마다 대상 요소를 찾아 덧붙이거나 보이게만 하고,
 *   대상이 없으면 아무것도 하지 않는다 (스킨 업데이트·다른 페이지에서 안전).
 * - 문구·대상 상품은 아래 CONFIG에서 바꾼다. 기능별로 enabled:false 로 끌 수 있다.
 * - ES5 문법만 쓴다 (카페24 optimizer 번들·구형 브라우저 호환).
 */
(function (window, document) {
  'use strict';

  if (window.HUBOR && window.HUBOR.loaded) { return; }
  var HB = window.HUBOR = window.HUBOR || {};
  HB.loaded = true;
  HB.version = '2026-12-02.2';

  // 이 스크립트의 주소 (CSS를 같은 폴더에서 불러오기 위해). 실행 중에만 알 수 있어 맨 앞에서 잡는다
  var SCRIPT_SRC = (function () {
    var s = document.currentScript;
    if (s && s.src) { return s.src; }
    var all = document.getElementsByTagName('script');
    for (var i = all.length - 1; i >= 0; i--) {
      if (/\/hubor\.js(?:[?#]|$)/.test(all[i].src || '')) { return all[i].src; }
    }
    return '';
  })();

  // ── 설정 ─────────────────────────────────────────────
  var CONFIG = {
    // 'preview' = ?hubor_preview=1 로 켠 브라우저에서만 / 'live' = 모든 고객 / 'off' = 끔
    mode: 'preview',
    // P0-1 회원가입 페이지 상단 카카오·네이버 간편가입
    snsJoin: {
      enabled: true,
      title: '간편 회원가입',
      desc: '카카오·네이버 계정으로 입력 없이 바로 가입할 수 있어요.',
      kakaoText: '카카오로 1초 만에 가입하기',
      naverText: '네이버로 가입하기',
      dividerText: '또는 아이디로 가입하기'
    },
    // P1-5 모바일 메인
    main: {
      enabled: true,
      heroCta: {
        enabled: true,
        eyebrow: 'HUBOR GRIP 2nd',
        title: '손에 착 감기는\n골프 장갑, 휴버그립',
        desc: '그립 위치 가이드로 스윙을 더 안정적으로',
        primary: { text: '휴버그립2 보러가기', href: '/product/detail.html?product_no=32' },
        secondary: { text: '베스트 상품 보기', href: '#hb-best' }
      },
      bestInfo: true, // BEST ITEMS 상품명·가격·할인율 표시
      brandStory: {
        enabled: true,
        title: 'Brand story',
        ko: 'Hubor는 기술, 디자인, 플레이 경험 이 세 가지 요소를 하나의 이야기로 담아낸 브랜드입니다.',
        en: 'Hubor is the story of precision, aesthetics, and personal evolution — all in one swing.'
      }
    },
    // 하단 골프장 소개 배너(LADENA 등)에 제목·설명 붙이기, 회원 페이지에서는 숨김(CSS)
    course: {
      enabled: true,
      title: 'GOLF COURSE',
      desc: '휴버가 소개하는 국내 베스트 골프장 이야기',
      linkText: '전체 보기',
      href: '/showroom.html'
    },
    // P1-4 상품 상세 상단 "한눈에 보기"
    detail: {
      enabled: true,
      title: '한눈에 보기',
      products: {
        // 문구는 상세페이지의 "리뷰로 보는 활용 가이드"에서 가져온 초안 — 사용자 확인 필요
        '32': {
          points: [
            '그립 위치 가이드로 스윙 안정감을 높여요',
            '손에 착 감기는 착용감, 일관된 샷 유도',
            '골프 입문자부터 기본기를 다지는 숙련자까지'
          ]
        }
      }
    }
  };
  HB.config = CONFIG;

  // ── 켤지 판단 (미리보기 스위치) ─────────────────────────
  // 아무 페이지 주소 뒤에 ?hubor_preview=1 → 이 브라우저에서 켬(기억함), ?hubor_preview=0 → 끔
  function previewOn() {
    var m = location.search.match(/[?&]hubor_preview=(1|0|on|off)(?:&|$)/);
    var want = m ? (m[1] === '1' || m[1] === 'on') : null;
    try {
      if (want === true) { window.localStorage.setItem('hubor_preview', '1'); }
      if (want === false) { window.localStorage.removeItem('hubor_preview'); }
      return window.localStorage.getItem('hubor_preview') === '1';
    } catch (e) { return want === true; }
  }
  var PREVIEW = CONFIG.mode === 'preview' && previewOn();
  HB.preview = PREVIEW;
  HB.active = CONFIG.mode === 'live' || PREVIEW;
  if (!HB.active) { return; } // 고객 화면에는 아무것도 하지 않는다

  // ── 도구 ─────────────────────────────────────────────
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function text(node) { return node ? String(node.textContent || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '') : ''; }
  function num(s) { var n = String(s == null ? '' : s).replace(/[^\d]/g, ''); return n ? parseInt(n, 10) : 0; }
  function won(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nl2br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function make(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (html != null) { e.innerHTML = html; }
    return e;
  }
  function after(ref, node) { ref.parentNode.insertBefore(node, ref.nextSibling); }
  function onReady(fn) {
    if (document.readyState !== 'loading') { fn(); } else { document.addEventListener('DOMContentLoaded', fn); }
  }
  function safe(name, fn) {
    try { fn(); } catch (e) { if (window.console && console.warn) { console.warn('[HUBOR] ' + name, e); } }
  }
  function addClass(node, cls) { if (node && (' ' + node.className + ' ').indexOf(' ' + cls + ' ') < 0) { node.className += (node.className ? ' ' : '') + cls; } }

  // 미리보기 주소(/skin-skin13/...)의 접두사. 링크에 붙여야 미리보기 안에서 이동한다 (운영에서는 빈 값)
  var PREFIX = (location.pathname.match(/^\/skin-[^/]+/) || [''])[0];
  function url(p) { return p.charAt(0) === '/' && p.charAt(1) !== '/' ? PREFIX + p : p; }
  var PATH = (location.pathname.slice(PREFIX.length) || '/').toLowerCase();
  var PAGE = {
    join: /^\/member\/(join|agreement)\.html$/.test(PATH),
    login: /^\/member\/login\.html$/.test(PATH),
    member: /^\/member\//.test(PATH),
    main: PATH === '/' || PATH === '/index.html'
  };
  HB.page = PAGE;
  HB.url = url;

  // 화면 구분 클래스 (CSS에서 사용) — 가능한 한 일찍 붙인다
  (function () {
    var root = document.documentElement;
    addClass(root, 'hb-on');
    if (PAGE.join) { addClass(root, 'hb-page-join'); }
    if (PAGE.login) { addClass(root, 'hb-page-login'); }
    if (PAGE.member) { addClass(root, 'hb-page-member'); }
    if (PAGE.main) { addClass(root, 'hb-page-main'); }
  })();

  function smoothTo(target) {
    if (!target) { return; }
    var top = target.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - 70;
    try { window.scrollTo({ top: top, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, top); }
  }

  // ── 하단 시트 (로그인 페이지 간편가입 연결용) ───────────────
  function sheet(opts) {
    var old = q('.hb-sheet');
    if (old) { old.parentNode.removeChild(old); }
    var box = make('div', 'hb-sheet', '<div class="hb-sheet__dim"></div><div class="hb-sheet__panel" role="dialog" aria-live="polite"></div>');
    var panel = q('.hb-sheet__panel', box);
    var html = '';
    if (opts.loading) { html += '<span class="hb-sheet__spinner" aria-hidden="true"></span>'; }
    html += '<p class="hb-sheet__msg">' + nl2br(opts.message) + '</p>';
    if (opts.button) { html += '<a href="#none" class="hb-sns-btn hb-sns-btn--' + opts.type + ' hb-sheet__go"><span>' + esc(opts.button) + '</span></a>'; }
    html += '<a href="#none" class="hb-sheet__close">닫기</a>';
    panel.innerHTML = html;
    function close(e) { if (e) { e.preventDefault(); } if (box.parentNode) { box.parentNode.removeChild(box); } }
    q('.hb-sheet__close', box).addEventListener('click', close);
    q('.hb-sheet__dim', box).addEventListener('click', close);
    var go = q('.hb-sheet__go', box);
    if (go && opts.onGo) {
      go.addEventListener('click', function (e) { e.preventDefault(); close(); opts.onGo(); });
    }
    document.body.appendChild(box);
    return { close: close };
  }

  // ── P0-1 회원가입 페이지: 카카오·네이버 간편가입 ─────────────
  // 운영 스킨의 가입 페이지에는 MemberAction.snsLogin/kakaosyncLogin이 로드되지 않아(2026-12-01 확인)
  // 버튼은 로그인 페이지의 실제 카카오·네이버 버튼으로 연결한다 (/member/login.html?hubor_sns=...).
  function initSnsJoin() {
    var c = CONFIG.snsJoin;
    if (!c.enabled || !PAGE.join || q('.hb-sns-join')) { return; }
    var target = q('#joinForm') || q('[class*="xans-member-agreement"]');
    if (!target || !target.parentNode) { return; }
    var box = make('section', 'hb-sns-join',
      '<p class="hb-sns-join__title">' + esc(c.title) + '</p>' +
      '<p class="hb-sns-join__desc">' + esc(c.desc) + '</p>' +
      '<a href="' + url('/member/login.html?hubor_sns=kakao') + '" class="hb-sns-btn hb-sns-btn--kakao" data-hb-sns="kakao"><span>' + esc(c.kakaoText) + '</span></a>' +
      '<a href="' + url('/member/login.html?hubor_sns=naver') + '" class="hb-sns-btn hb-sns-btn--naver" data-hb-sns="naver"><span>' + esc(c.naverText) + '</span></a>' +
      '<p class="hb-sns-join__or"><span>' + esc(c.dividerText) + '</span></p>');
    box.setAttribute('aria-label', c.title);
    target.parentNode.insertBefore(box, target);
  }

  // 로그인 페이지: ?hubor_sns=kakao|naver 로 들어오면 해당 버튼을 이어서 실행
  function initLoginHub() {
    if (!PAGE.login) { return; }
    var m = location.search.match(/[?&]hubor_sns=(kakao|naver)(?:&|$)/);
    if (!m) { return; }
    var type = m[1];
    var btn = q(type === 'kakao' ? '.xans-member-login .btnKakao' : '.xans-member-login .btnNaver') ||
              q(type === 'kakao' ? '.btnKakao' : '.btnNaver');
    if (!btn || / displaynone /.test(' ' + btn.className + ' ')) { return; }
    if (type === 'kakao') {
      // 카카오싱크는 페이지 이동 방식이라 바로 실행해도 팝업 차단이 없다
      var s = sheet({ type: 'kakao', loading: true, message: '카카오로 연결하고 있어요…' });
      setTimeout(function () { btn.click(); }, 400);
      setTimeout(function () {
        s.close();
        sheet({ type: 'kakao', message: '카카오 연결 화면이 열리지 않았다면\n아래 버튼을 눌러 주세요.', button: '카카오로 계속하기', onGo: function () { btn.click(); } });
      }, 6000);
    } else {
      // 네이버는 새 창(팝업)으로 열리므로 사용자가 직접 한 번 눌러야 한다
      sheet({ type: 'naver', message: '네이버 계정으로 가입·로그인합니다.', button: '네이버로 계속하기', onGo: function () { btn.click(); } });
    }
  }

  // ── P1-5 메인 ────────────────────────────────────────
  function initMain() {
    var c = CONFIG.main;
    if (!c.enabled || !PAGE.main) { return; }
    var best = q('.xans-product-listmain-1');
    if (best && !best.id) { best.id = 'hb-best'; }
    if (c.bestInfo && best) { decorateList(best); }
    if (c.heroCta.enabled) { safe('heroCta', heroCta); }
    if (c.brandStory.enabled) { safe('brandStory', brandStory); }
  }

  // 상품 목록(메인 진열)에 상품명·판매가·소비자가·할인율 표시
  function decorateList(mod) {
    addClass(mod, 'hb-list-info');
    qa('li.prd_list_inner', mod).forEach(function (li) {
      if (q('.hb-price', li)) { return; }
      var desc = q('.description', li);
      if (!desc) { return; }
      var sale = num(text(q('li[rel="판매가"] > span:not(.title)', desc)));
      var cons = num(text(q('li[rel="소비자가"] > span:not(.title)', desc)));
      if (!sale) { return; }
      var html = '';
      if (cons > sale) { html += '<span class="hb-price__rate">' + Math.floor((cons - sale) / cons * 100) + '%</span>'; }
      html += '<strong class="hb-price__sale">' + won(sale) + '</strong>';
      if (cons > sale) { html += '<del class="hb-price__cons">' + won(cons) + '</del>'; }
      var row = make('div', 'hb-price', html);
      var name = q('strong.name', desc);
      if (name) { after(name, row); } else { desc.appendChild(row); }
    });
  }

  function heroCta() {
    var c = CONFIG.main.heroCta;
    var wrap = q('.main_play_img_w');
    if (!wrap || q('.hb-hero', wrap)) { return; }
    addClass(wrap, 'hb-hero-wrap');
    var box = make('div', 'hb-hero',
      (c.eyebrow ? '<p class="hb-hero__eyebrow">' + esc(c.eyebrow) + '</p>' : '') +
      '<p class="hb-hero__title">' + nl2br(c.title) + '</p>' +
      (c.desc ? '<p class="hb-hero__desc">' + esc(c.desc) + '</p>' : '') +
      '<div class="hb-hero__btns">' +
        '<a class="hb-btn hb-btn--primary" href="' + esc(url(c.primary.href)) + '">' + esc(c.primary.text) + '</a>' +
        (c.secondary ? '<a class="hb-btn hb-btn--ghost" href="' + esc(url(c.secondary.href)) + '">' + esc(c.secondary.text) + '</a>' : '') +
      '</div>');
    wrap.appendChild(box);
    qa('a[href^="#"]', box).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = q(a.getAttribute('href'));
        if (t) { e.preventDefault(); smoothTo(t); }
      });
    });
  }

  // 모바일 Brand story: 글씨가 이미지에 박혀 있어 너무 작다 → 이미지 윗부분만 보이고 문구는 HTML로
  function brandStory() {
    var c = CONFIG.main.brandStory;
    var b = q('.brandstory-mobile');
    if (!b || q('.hb-brand')) { return; }
    addClass(b, 'hb-brand-crop');
    after(b, make('div', 'hb-brand',
      '<h2 class="hb-brand__title">' + esc(c.title) + '</h2>' +
      '<p class="hb-brand__ko">' + esc(c.ko) + '</p>' +
      (c.en ? '<p class="hb-brand__en">' + esc(c.en) + '</p>' : '')));
  }

  // 하단 골프장 소개 배너(#footer-banner)에 제목·설명
  function initCourse() {
    var c = CONFIG.course;
    var banner = q('#footer-banner');
    if (!c.enabled || !banner || PAGE.member || q('.hb-course-head')) { return; }
    var head = make('div', 'hb-course-head',
      '<h2 class="hb-course-head__title">' + esc(c.title) + '</h2>' +
      '<p class="hb-course-head__desc">' + esc(c.desc) +
      ' <a href="' + esc(url(c.href)) + '">' + esc(c.linkText) + ' &rsaquo;</a></p>');
    banner.parentNode.insertBefore(head, banner);
  }

  // ── P1-4 상품 상세 "한눈에 보기" ───────────────────────────
  function initDetail() {
    var c = CONFIG.detail;
    var area = q('#detailArea');
    if (!c.enabled || !area || q('.hb-summary')) { return; }
    var no = String(window.iProductNo || (location.search.match(/[?&]product_no=(\d+)/) || [])[1] || '');
    if (!no) { return; }
    var cfg = c.products[no] || {};
    var name = String(window.product_name || '');
    var price = num(window.product_price);
    var rows = [];

    var set = (name.match(/(\d+)\s*개\s*세트/) || [])[1];
    set = set ? parseInt(set, 10) : 0;
    if (set > 1 && price) {
      var unit = price / set;
      rows.push(['구성', set + '개 세트 · 1개당 ' + (unit % 1 ? '약 ' : '') + won(Math.round(unit))]);
    }
    // 배송비는 바로 위 상품정보에 이미 보이므로 넣지 않는다. 상품별 추가 줄은 CONFIG의 rows: [['사이즈','...']]
    if (cfg.rows) { rows = rows.concat(cfg.rows); }

    var tab = q('#detailArea > .prd_tab') || q('.prd_tab');
    var reviews = num((text(tab).match(/구매평\s*\((\d+)\)/) || [])[1]);
    var points = cfg.points || [];
    if (!points.length && !rows.length) { return; }

    var html = '<p class="hb-summary__title">' + esc(c.title) + '</p>';
    if (points.length) {
      html += '<ul class="hb-summary__points">';
      points.forEach(function (p) { html += '<li>' + esc(p) + '</li>'; });
      html += '</ul>';
    }
    if (rows.length) {
      html += '<dl class="hb-summary__facts">';
      rows.forEach(function (r) { html += '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; });
      html += '</dl>';
    }
    if (reviews > 0 && q('#prdReview')) {
      html += '<a class="hb-summary__review" href="#prdReview">구매평 ' + reviews + '개 보기 &rsaquo;</a>';
    }
    var box = make('section', 'hb-summary', html);
    if (tab && tab.parentNode === area) { area.insertBefore(box, tab); }
    else {
      var right = q('.detail_right', area);
      if (!right) { return; }
      after(right, box);
    }
    var link = q('.hb-summary__review', box);
    if (link) {
      link.addEventListener('click', function (e) { e.preventDefault(); smoothTo(q('#prdReview')); });
    }
  }

  // 미리보기로 켠 브라우저에만 보이는 작은 표시 (끄기 링크 포함)
  function previewBadge() {
    if (!PREVIEW || q('.hb-preview-badge')) { return; }
    var b = make('div', 'hb-preview-badge', 'HUBOR 미리보기 <a href="#none">끄기</a>');
    q('a', b).addEventListener('click', function (e) {
      e.preventDefault();
      try { window.localStorage.removeItem('hubor_preview'); } catch (x) { /* 저장소 차단 */ }
      if (/[?&]hubor_preview=/.test(location.search)) {
        location.href = location.href.replace(/([?&])hubor_preview=[^&#]*/, '$1hubor_preview=0');
      } else { location.reload(); }
    });
    document.body.appendChild(b);
  }

  // ── 실행 ─────────────────────────────────────────────
  var ran = false;
  function run() {
    if (ran) { return; }
    ran = true;
    safe('previewBadge', previewBadge);
    safe('snsJoin', initSnsJoin);
    safe('loginHub', initLoginHub);
    safe('main', initMain);
    safe('course', initCourse);
    safe('detail', initDetail);
  }

  // hubor.css가 이미 적용돼 있는지 (스킨에 포함했거나 먼저 불러온 경우)
  function cssReady() {
    try {
      return !!String(window.getComputedStyle(document.documentElement).getPropertyValue('--hb-green')).replace(/\s/g, '');
    } catch (e) { return false; }
  }
  // CSS가 있어야 화면을 바꾼다. 없으면 이 스크립트와 같은 폴더의 hubor.css를 불러온 뒤 실행하고,
  // 불러오지 못하면 아무것도 바꾸지 않는다 (스타일 없는 상자가 고객에게 보이지 않게)
  function start() {
    if (cssReady()) { run(); return; }
    var href = window.HUBOR_CSS || (SCRIPT_SRC ? SCRIPT_SRC.replace(/\/hubor\.js(?=[?#]|$)/, '/hubor.css') : '');
    if (href && href !== SCRIPT_SRC) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = run;
      link.onerror = function () { if (window.console && console.warn) { console.warn('[HUBOR] CSS를 불러오지 못해 실행하지 않습니다: ' + href); } };
      (document.head || document.documentElement).appendChild(link);
      return;
    }
    // 주소를 모르면(스킨에 포함되어 optimizer로 묶인 경우) 페이지가 다 뜬 뒤 한 번 더 확인
    window.addEventListener('load', function () { if (cssReady()) { run(); } });
  }
  onReady(start);
  // 슬라이드 복제본(slick-cloned) 등 늦게 생기는 요소를 한 번 더 처리 (모든 처리는 중복 방지됨)
  window.addEventListener('load', function () {
    if (!ran) { return; }
    safe('main(load)', function () {
      var best = q('.xans-product-listmain-1');
      if (PAGE.main && CONFIG.main.enabled && CONFIG.main.bestInfo && best) { decorateList(best); }
    });
  });
})(window, document);
