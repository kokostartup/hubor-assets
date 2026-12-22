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
  HB.version = '2026-12-22.4';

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
    // P1-5 메인 (2026-12-02 A형 "브랜드 무드" 시안, references/README.md)
    // 모바일(767px 이하)에서만 바뀐다. PC 메인은 그대로 둔다.
    // 문구의 사실 근거: 휴버 인스타 이미지 문구("올바른 그립을 위한 단, 하나의 장갑"), 상품 28 상세 이미지
    // (리뉴얼 안내·당일 발송·안세호프로·사이즈표), 로그인 페이지 신규가입 쿠폰 배너
    main: {
      enabled: true,
      // 페이지를 연 뒤 이 시간(ms)이 지났거나 고객이 이미 화면을 내렸으면 메인을 바꾸지 않는다 (보던 화면이 갑자기 바뀌지 않게)
      // 카페24는 원래 메인의 이미지가 다 내려온 뒤에야 이 스크립트를 넣는다 → 메인 이미지가 무거우면 늦어진다
      maxWait: 8000,
      // 첫 화면: 사진 한 장(화면 가득) + 문구 한 줄 + 버튼 하나. 가격·구매평은 바로 아래 pick으로 내린다
      // 기존 슬라이드(모델 사진)는 모바일에서 숨기고, 사진을 못 불러오면 원래 슬라이드를 다시 보여 준다
      hero: {
        enabled: true,
        use: 'sea', // 쓸 사진 (variants의 이름). 미리보기에서는 주소에 ?hubor_hero=turf 를 붙여 바꿔 볼 수 있다
        cta: '휴버그립 보러가기', // 누르면 pick.productNo 상품으로
        variants: {
          // 메인 인스타 배너의 휴버그립2 이미지 (1080×1350). 사진 위쪽에 브랜드 문구가 이미 들어 있어 버튼만 얹는다
          // 주의: PNG 1.8MB → 고객 공개(live) 전에 같은 사진을 JPG(300KB 안팎)로 올려 주소를 바꾸는 게 좋다
          sea: {
            image: 'https://ecimg.cafe24img.com/pg406b66563925020/davidhanbiz/web/upload/appfiles/ZaReJam3QiELznoZeGGkMG/891ad4dfb387e80b1352646b62db78ba.png',
            alt: '올바른 그립을 위한 단, 하나의 장갑 HUBORGRIP2 — 바다와 골프장 앞에서 휴버그립2를 낀 손이 상자를 든 모습',
            position: '50% 40%',
            eyebrow: '',
            title: ''
          },
          // 상품 28 추가 이미지 (1000×1000, 잔디 위 장갑과 그립). 왼쪽 위 로고는 잘라 낸다
          turf: {
            image: 'https://ecimg.cafe24img.com/pg406b66563925020/davidhanbiz/web/product/extra/small/20261126/495dc5adc23f0429cb00234c433a271b.jpg',
            alt: '휴버그립 장갑을 낀 손과 골프 클럽 그립',
            position: '60% 50%',
            eyebrow: 'HUBORGRIP 2',
            title: '올바른 그립을 위한\n단, 하나의 장갑'
          }
        }
      },
      // 첫 화면 바로 아래 대표 상품 하나: 작은 사진·이름·가격·구매평·구매 버튼·가입 쿠폰
      // 가격·할인율·이름·링크는 메인 BEST 진열에서 읽는다 (진열에 없으면 가격 줄을 뺀다)
      pick: {
        enabled: true,
        productNo: '28',
        eyebrow: 'BEST · 휴버그립 리뉴얼',
        name: '휴버그립 3개 세트', // 진열에서 이름을 못 읽을 때만 쓴다
        desc: '손바닥 실리콘 접착력을 전면 강화했어요.',
        cta: '구매하러 가기'
      },
      // 가입 쿠폰 줄 (대표 상품 구매 버튼 아래. 로그인한 회원에게는 숨김)
      coupon: {
        enabled: true,
        lead: '신규 가입하면',
        strong: '3,000원 쿠폰',
        note: '발급 후 7일간, 2만원 이상 구매 시', // 로그인 페이지 쿠폰 배너의 유의사항
        cta: '카카오 1초 가입',
        href: '/member/login.html?hubor_sns=kakao'
      },
      // 대표 상품 아래 안심 문구 3칸
      trust: {
        enabled: true,
        items: [
          { icon: 'truck', title: '오늘 출발', desc: '평일 오후 4시 전 결제' },
          { icon: 'medal', title: '안세호프로 Pick', desc: 'KPGA 투어프로 추천' },
          { icon: 'ruler', title: '남녀 18~26호', desc: '손 크기별 사이즈' }
        ]
      },
      // BEST ITEMS: 슬라이드 대신 2열 카드 (이름·할인율·가격·쿠폰 적용가)
      best: {
        enabled: true,
        eyebrow: 'BEST ITEMS',
        title: '지금 많이 찾는 상품',
        max: 6,
        moreText: '전체 상품 보기',
        moreHref: '/category/all/60/'
      },
      // 구매평 묶음: 상품 28 구매평 1쪽(2026-12-02, 모두 5점)의 원문 그대로. 원문을 고치지 않는다 (중간 발췌는 …)
      reviews: {
        enabled: true,
        productNo: '28',
        eyebrow: 'REVIEW',
        title: '골퍼들이 직접 남긴 구매평',
        product: '휴버그립 3개 세트',
        source: '네이버페이 구매평',
        items: [
          '그립이 손에 잘 감기고 쓸 때 미끄러지지 않아서 좋아요. 3개가 한 세트라 여유 있게 쓰기 좋고, 마감도 깔끔합니다.',
          '그립 표면이 미끄럽지 않고 손에 착 감겨서 스윙할 때 클럽이 안정적으로 느껴집니다.',
          '… 이번에 필드가서 첫 이글했어요~~ㅎㅎ 골프친지 2년아직안됐는데 이런행운이 왔네요~~ 휴버장갑 쫀쫀하니~~ 좋아요~~',
          '쫀쫀하고 손에 착달라붙는게 좋네요 잘쓰겠습니다'
        ],
        moreText: '구매평 모두 보기'
      },
      // 기존 섹션 제목을 같은 모양(영문 작은 글씨 + 한글 제목)으로
      heads: {
        recommended: { eyebrow: 'RECOMMENDED', title: '프로와 골퍼들의 착용 영상' },
        instagram: { eyebrow: 'FOLLOW US', title: '@HUBORGOLF' }
      },
      hideCourse: true, // 메인에서 하단 골프장(LADENA) 배너 숨김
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
    order: /^\/order\//.test(PATH),
    main: PATH === '/' || PATH === '/index.html'
  };
  HB.page = PAGE;
  HB.url = url;
  // 장바구니·주문서·주문완료에서는 아무것도 하지 않는다 (결제 흐름은 원본 그대로 둔다)
  if (PAGE.order) { HB.active = false; return; }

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
    // 한 번 쓴 신호는 주소에서 지운다. 남겨 두면 카카오에서 '뒤로' 왔을 때 또 카카오로 보내져 빠져나올 수 없다
    var clean = location.search.replace(/([?&])hubor_sns=[^&]*&?/, '$1').replace(/[?&]$/, '');
    try { window.history.replaceState(null, '', location.pathname + clean + location.hash); } catch (e) { return; }
    if (type === 'kakao') {
      // 카카오싱크는 페이지 이동 방식이라 바로 실행해도 팝업 차단이 없다
      var s = sheet({ type: 'kakao', loading: true, message: '카카오로 연결하고 있어요…' });
      var go = setTimeout(function () {
        // 버튼 링크(#none)가 방문 기록에 한 칸을 더 만들지 않게 이번 한 번만 링크 이동을 막는다 (카카오 연결은 onclick이 한다)
        var stay = function (e) { e.preventDefault(); btn.removeEventListener('click', stay); };
        btn.addEventListener('click', stay);
        btn.click();
      }, 400);
      // 카카오로 떠나면 안내창과 예약을 정리한다 ('뒤로' 왔을 때 남아 있지 않게)
      window.addEventListener('pagehide', function () { clearTimeout(go); clearTimeout(retry); s.close(); });
      var retry = setTimeout(function () {
        s.close();
        sheet({ type: 'kakao', message: '카카오 연결 화면이 열리지 않았다면\n아래 버튼을 눌러 주세요.', button: '카카오로 계속하기', onGo: function () { btn.click(); } });
      }, 6000);
    } else {
      // 네이버는 새 창(팝업)으로 열리므로 사용자가 직접 한 번 눌러야 한다
      sheet({ type: 'naver', message: '네이버 계정으로 가입·로그인합니다.', button: '네이버로 계속하기', onGo: function () { btn.click(); } });
    }
  }

  // ── P1-5 메인 (모바일) ──────────────────────────────────
  // 새 블록에는 hb-mo(PC에서 숨김), 대신하는 원래 블록에는 hb-hide-mo(모바일에서 숨김)를 붙인다
  function initMain() {
    var c = CONFIG.main;
    if (!c.enabled || !PAGE.main) { return; }
    // 첫 화면 사진을 다 받은 다음 한 번에 바꾼다 (빈 화면이 보이지 않게). 그 사이 고객이 보기 시작했으면 바꾸지 않는다
    var h = c.hero, v = h.enabled ? h.variants[heroKey(h)] : null;
    var ready = function () {
      if (tooLate()) { HB.mainSkipped = true; skippedBadge(); return; }
      safe('main', renderMain);
    };
    if (!v || !v.image || !isMobile()) { ready(); return; }
    if (tooLate()) { ready(); return; }
    var img = new Image();
    img.onload = img.onerror = ready;
    img.src = v.image;
  }
  function isMobile() { return !window.matchMedia || window.matchMedia('(max-width: 767px)').matches; }
  // 고객이 이미 화면을 내렸거나 연 지 오래됐는지. 메인은 모바일에서만 바뀌므로 PC에서는 따지지 않는다
  function tooLate() {
    if (!isMobile()) { return false; }
    var t = window.performance && performance.now ? performance.now() : 0;
    return t > CONFIG.main.maxWait || (scrollTop() > 10 && backTo() < 0);
  }
  function scrollTop() { return window.pageYOffset || document.documentElement.scrollTop || 0; }

  // 새 메인을 보다가 상품으로 갔다가 '뒤로' 오거나 새로고침하면 브라우저가 스크롤 위치를 되살린다.
  // 이것을 "고객이 이미 내렸다"로 보면 방금 보던 새 메인이 원래 메인으로 바뀐다 → 보던 위치를 기억해 두고 새 메인으로 되돌린다.
  // 방문 기록 한 칸마다 이름표(history.state.hbMain)를 붙이므로, 새로 연 메인에는 적용되지 않는다
  function mainKey() { var s = window.history.state; return s && typeof s === 'object' && s.hbMain ? 'hubor_main_' + s.hbMain : ''; }
  // 되돌릴 위치. 처음 연 메인이거나, 되살아난 위치에서 고객이 그새 더 움직였으면 -1
  function backTo() {
    var y = -1;
    try { var v = mainKey() && window.sessionStorage.getItem(mainKey()); if (v) { y = Number(v); } } catch (e) { return -1; }
    if (!(y >= 0)) { return -1; }
    if (scrollTop() <= 10) { return y; } // 아래 scrollRestoration='manual' 덕분에 보통은 맨 위에서 시작한다
    var end = document.documentElement.scrollHeight - window.innerHeight; // 원래 메인이 더 짧으면 끝에서 멈춘다
    return Math.abs(scrollTop() - Math.min(y, end)) < 60 ? y : -1;
  }
  function tagMain(id) {
    if (mainKey()) { return; }
    var s = {}, old = window.history.state;
    if (old && typeof old === 'object') { for (var k in old) { s[k] = old[k]; } }
    else if (old !== null && old !== undefined) { return; } // 다른 스크립트가 쓰는 값이면 건드리지 않는다
    s.hbMain = id;
    window.history.replaceState(s, '');
  }
  function rememberMain() {
    try {
      tagMain(String(new Date().getTime()));
      var key = mainKey();
      if (!key) { return; }
      // 위치는 우리가 되돌린다. 브라우저는 원래 메인을 기준으로 되살려서 새 메인과 어긋난다
      if ('scrollRestoration' in window.history) { window.history.scrollRestoration = 'manual'; }
      // 메뉴 버튼 같은 #none 링크는 방문 기록에 새 칸을 만든다 → 그 칸에도 같은 이름표를 붙인다
      window.addEventListener('hashchange', function () {
        try { tagMain(key.replace('hubor_main_', '')); window.history.scrollRestoration = 'manual'; } catch (e) { /* 무시 */ }
      });
      window.addEventListener('pagehide', function () {
        try { window.sessionStorage.setItem(key, String(Math.round(scrollTop()))); } catch (e) { /* 저장소 차단 */ }
      });
    } catch (e) { /* 기록을 못 쓰면 되돌리기만 안 된다 */ }
  }

  function renderMain() {
    var c = CONFIG.main;
    var back = isMobile() ? backTo() : -1;
    if (c.hideCourse) { addClass(document.documentElement, 'hb-nocourse'); }
    var mod = q('.xans-product-listmain-1');
    var items = mod ? readList(mod) : [];
    safe('mainTop', function () { mainTop(items); });
    if (c.best.enabled && mod) { safe('mainBest', function () { mainBest(mod, items); }); }
    if (c.reviews.enabled) { safe('mainReviews', mainReviews); }
    safe('mainHeads', mainHeads);
    if (c.brandStory.enabled) { safe('brandStory', brandStory); }
    if (isMobile()) {
      fillRating(c.pick.productNo);
      if (back > 10) { window.scrollTo(0, back); }
      rememberMain();
    }
  }

  function inCloned(node) {
    for (var n = node; n && n.nodeType === 1; n = n.parentNode) {
      if ((' ' + n.className + ' ').indexOf(' slick-cloned ') >= 0) { return true; }
    }
    return false;
  }
  function productNoOf(href) {
    var m = String(href || '').match(/product_no=(\d+)|\/(\d+)\/category\//);
    return m ? (m[1] || m[2]) : '';
  }
  // 할인율은 쇼핑몰 상품 목록과 같은 방식(반올림)으로 계산한다
  function rateOf(cons, price) { return price && cons > price ? Math.round((cons - price) / cons * 100) : 0; }

  // 구매평 수와 평균 별점: 상품 페이지에 들어 있는 검색엔진용 데이터(aggregateRating)에서 읽는다.
  // 숫자를 손으로 적지 않는다. 못 읽으면 숫자 없이 "구매평 보기"로 둔다. 30분 동안 기억해 다시 부르지 않는다
  function loadRating(no, done) {
    var key = 'hubor_rating_' + no, now = new Date().getTime();
    try {
      var old = JSON.parse(window.sessionStorage.getItem(key) || 'null');
      if (old && now - old.at < 1800000) { done(old); return; }
    } catch (e) { /* 저장소 차단 */ }
    var x = new XMLHttpRequest();
    x.open('GET', url('/product/detail.html?product_no=' + no));
    x.onload = function () {
      var m = x.status === 200 && x.responseText.match(/"aggregateRating"\s*:\s*\{[^{}]*\}/);
      if (!m) { return; }
      var r;
      try { r = JSON.parse('{' + m[0] + '}').aggregateRating; } catch (e) { return; }
      var got = { count: Number(r.reviewCount) || 0, score: Number(r.ratingValue) || 0, at: now };
      if (!got.count || !got.score) { return; }
      try { window.sessionStorage.setItem(key, JSON.stringify(got)); } catch (e) { /* 저장소 차단 */ }
      safe('rating', function () { done(got); });
    };
    x.send();
  }
  function fillRating(no) {
    loadRating(no, function (r) {
      qa('[data-hb-rating="' + no + '"]').forEach(function (node) {
        node.innerHTML = '<span class="hb-stars" aria-hidden="true">★</span> <b>' + r.score.toFixed(1) + '</b> · 구매평 ' + r.count + '개';
      });
    });
  }

  // 메인 진열(BEST)에서 상품 정보 읽기. 슬라이드 복제본은 빼고, 같은 상품은 한 번만
  function readList(mod) {
    var seen = {}, list = [];
    qa('li.prd_list_inner', mod).forEach(function (li) {
      if (inCloned(li)) { return; }
      var a = q('.prdImg a', li) || q('a[href*="/product/"]', li);
      var href = a ? a.getAttribute('href') : '';
      var no = productNoOf(href);
      var d = q('.description', li);
      if (!no || seen[no] || !d) { return; }
      seen[no] = true;
      var img = q('.prdImg img', li) || q('.thumbnail img', li);
      var name = text(q('strong.name', d)).replace(/^상품명\s*:\s*/, '');
      var badge = (name.match(/^★([^★]{1,10})★\s*/) || [])[1] || '';
      if (badge) { name = name.replace(/^★[^★]{1,10}★\s*/, ''); }
      list.push({
        no: no, href: href, name: name, badge: badge,
        img: img ? img.getAttribute('src') : '',
        sale: num(text(q('li[rel="판매가"] > span:not(.title)', d))),
        cons: num(text(q('li[rel="소비자가"] > span:not(.title)', d))),
        // 상품 페이지에서 쿠폰을 받아 쓰면 되는 값. 쿠폰이 있는 상품에만 있고, 쇼핑몰이 진열에 넣어 준 숫자를 그대로 쓴다
        best: num(text(q('li[rel="최적할인가"] > span:not(.title)', d)))
      });
    });
    return list;
  }
  function findItem(items, no) {
    for (var i = 0; i < items.length; i++) { if (items[i].no === String(no)) { return items[i]; } }
    return null;
  }
  function loggedIn() { return !!q('.xans-layout-statelogon'); }
  function priceHtml(p, cls) {
    if (!p || !p.sale) { return ''; }
    var r = rateOf(p.cons, p.sale);
    var best = p.best && p.best < p.sale ? p.best : 0;
    var br = rateOf(p.cons, best);
    return '<span class="' + cls + '">' +
      (r ? '<em class="hb-rate">' + r + '%</em>' : '') +
      '<strong class="hb-sale">' + won(p.sale) + '</strong>' +
      (r ? '<del class="hb-cons">' + won(p.cons) + '</del>' : '') + '</span>' +
      (best ? '<span class="hb-bestprice">쿠폰 받으면 <b>' + won(best) + '</b>' + (br ? ' (' + br + '%)' : '') + '</span>' : '');
  }
  function secHead(eyebrow, title, sub) {
    return '<div class="hb-sec-head">' +
      (eyebrow ? '<p class="hb-sec-head__eyebrow">' + esc(eyebrow) + '</p>' : '') +
      '<h2 class="hb-sec-head__title">' + esc(title) + '</h2>' +
      (sub ? '<p class="hb-sec-head__sub">' + sub + '</p>' : '') + '</div>';
  }
  // 인용한 구매평 하나하나의 별점 (모두 5점인 구매평만 골랐다). 전체 평균은 fillRating이 실제 값으로 채운다
  var STARS = '<span class="hb-stars" aria-label="5점 만점에 5점">★★★★★</span>';
  var ICONS = {
    truck: '<path d="M2 6h12v10H2zM14 10h4.5L22 13.5V16h-8z"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
    medal: '<circle cx="12" cy="9" r="5.5"/><path d="M8.6 13.4 7 22l5-2.8L17 22l-1.6-8.6"/>',
    ruler: '<path d="M3.5 15.5 15.5 3.5l5 5-12 12z"/><path d="M7.5 11.5l2 2M10.5 8.5l2 2M13.5 5.5l2 2"/>'
  };
  function icon(name) {
    return '<svg class="hb-icon" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  // 쓸 첫 화면 사진. 미리보기에서만 주소의 ?hubor_hero=이름 으로 바꿔 볼 수 있다 (기억하지 않음)
  function heroKey(h) {
    var m = PREVIEW && location.search.match(/[?&]hubor_hero=([\w-]+)/);
    return m && h.variants[m[1]] ? m[1] : h.use;
  }

  // 첫 화면(사진 + 문구 한 줄 + 버튼) + 대표 상품(가격·구매평·버튼·가입 쿠폰) + 안심 문구
  // 원래 슬라이드 .main_play_img_w 앞에 넣고, 모바일에서 슬라이드를 숨김
  function mainTop(items) {
    var c = CONFIG.main;
    var wrap = q('.main_play_img_w');
    if (!wrap || q('.hb-top')) { return; }
    var html = '';
    var pk = c.pick;
    var p = findItem(items, pk.productNo);
    var link = url(p ? p.href : '/product/detail.html?product_no=' + pk.productNo);
    var h = c.hero, key = heroKey(h), v = h.enabled ? h.variants[key] : null;
    if (v && v.image) {
      html += '<a class="hb-hero3 hb-hero3--' + esc(key) + '" href="' + esc(link) + '">' +
        '<img class="hb-hero3__img" src="' + esc(v.image) + '" alt="' + esc(v.alt) + '"' +
          (v.position ? ' style="object-position:' + esc(v.position) + '"' : '') + '>' +
        '<span class="hb-hero3__body">' +
          (v.eyebrow ? '<span class="hb-hero3__eyebrow">' + esc(v.eyebrow) + '</span>' : '') +
          (v.title ? '<span class="hb-hero3__title">' + nl2br(v.title) + '</span>' : '') +
          '<span class="hb-hero3__btn">' + esc(h.cta) + '</span>' +
        '</span></a>';
    }
    if (pk.enabled) {
      var t = c.coupon;
      html += '<section class="hb-pick" aria-label="' + esc(pk.eyebrow) + '">' +
        '<p class="hb-pick__eyebrow">' + esc(pk.eyebrow) + '</p>' +
        '<a class="hb-pick__row" href="' + esc(link) + '">' +
          (p && p.img ? '<span class="hb-pick__img"><img src="' + esc(p.img) + '" alt="" loading="lazy"></span>' : '') +
          '<span class="hb-pick__info">' +
            '<strong class="hb-pick__name">' + esc((p && p.name) || pk.name) + '</strong>' +
            (pk.desc ? '<span class="hb-pick__desc">' + esc(pk.desc) + '</span>' : '') +
            priceHtml(p, 'hb-price2 hb-price2--md') +
          '</span>' +
        '</a>' +
        '<a class="hb-pick__review" href="' + esc(url('/product/detail.html?product_no=' + pk.productNo)) + '#prdReview">' +
          '<span class="hb-pick__score" data-hb-rating="' + esc(pk.productNo) + '">구매평</span><span class="hb-pick__all">모두 보기 &rsaquo;</span></a>' +
        '<a class="hb-cta" href="' + esc(link) + '">' + esc(pk.cta) + '</a>' +
        (t.enabled && !loggedIn() ? '<a class="hb-coupon" href="' + esc(url(t.href)) + '">' +
          '<span class="hb-coupon__text">' + esc(t.lead) + ' <b>' + esc(t.strong) + '</b>' +
            (t.note ? '<small class="hb-coupon__note">' + esc(t.note) + '</small>' : '') + '</span>' +
          '<span class="hb-coupon__cta">' + esc(t.cta) + ' &rsaquo;</span></a>' : '') +
      '</section>';
    }
    var tr = c.trust;
    if (tr.enabled && tr.items.length) {
      html += '<ul class="hb-trust">';
      tr.items.forEach(function (it) {
        html += '<li>' + icon(it.icon) + '<b>' + esc(it.title) + '</b><span>' + esc(it.desc) + '</span></li>';
      });
      html += '</ul>';
    }
    if (!html) { return; }
    var box = make('div', 'hb-top hb-mo', html);
    var header = q('#header');
    if (header && header.offsetHeight) {
      box.style.paddingTop = header.offsetHeight + 'px';
      box.style.setProperty('--hb-head', header.offsetHeight + 'px'); // 첫 화면 높이 = 화면 높이 - 헤더
    }
    wrap.parentNode.insertBefore(box, wrap);
    var img = q('.hb-hero3__img', box);
    if (img) {
      addClass(wrap, 'hb-hide-mo');
      // 사진을 못 불러오면 새 첫 화면을 빼고 원래 슬라이드를 맨 위에 다시 보여 준다 (대표 상품 등은 슬라이드 아래로)
      img.onerror = function () {
        var s = q('.hb-hero3', box);
        if (s) { s.parentNode.removeChild(s); }
        wrap.className = wrap.className.replace(/\s*\bhb-hide-mo\b/, '');
        box.style.paddingTop = '0';
        after(wrap, box);
      };
    }
  }

  // BEST ITEMS 2열 카드 (원래 슬라이드는 모바일에서 숨김)
  function mainBest(mod, items) {
    var c = CONFIG.main.best;
    if (!items.length || q('.hb-best')) { return; }
    var html = secHead(c.eyebrow, c.title) + '<ul class="hb-grid">';
    items.slice(0, c.max).forEach(function (p) {
      html += '<li class="hb-card"><a href="' + esc(url(p.href)) + '">' +
        '<span class="hb-card__img">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '') + '</span>' +
        (p.badge ? '<em class="hb-card__tag">' + esc(p.badge) + '</em>' : '') +
        '<span class="hb-card__name">' + esc(p.name) + '</span>' +
        priceHtml(p, 'hb-price2 hb-price2--sm') +
      '</a></li>';
    });
    html += '</ul><a class="hb-more" href="' + esc(url(c.moreHref)) + '">' + esc(c.moreText) + ' &rsaquo;</a>';
    var box = make('section', 'hb-best hb-mo', html);
    box.id = 'hb-best';
    mod.parentNode.insertBefore(box, mod);
    addClass(mod, 'hb-hide-mo');
  }

  // 구매평 묶음 (BEST 다음, 가로로 넘겨 보기)
  function mainReviews() {
    var c = CONFIG.main.reviews;
    if (!c.items.length || q('.hb-reviews')) { return; }
    var ref = q('.hb-best') || q('.xans-product-listmain-1');
    if (!ref) { return; }
    var link = url('/product/detail.html?product_no=' + c.productNo) + '#prdReview';
    var html = secHead(c.eyebrow, c.title, esc(c.product) + ' <span data-hb-rating="' + esc(c.productNo) + '"></span>') +
      '<ul class="hb-reviews__list">';
    c.items.forEach(function (t) {
      html += '<li class="hb-review">' + STARS + '<p class="hb-review__text">' + esc(t) + '</p>' +
        '<p class="hb-review__src">' + esc(c.source) + '</p></li>';
    });
    html += '</ul><a class="hb-more" href="' + esc(link) + '">' + esc(c.moreText) + ' &rsaquo;</a>';
    after(ref, make('section', 'hb-reviews hb-mo', html));
  }

  // 기존 섹션 제목(영상 후기·인스타그램)을 새 제목 모양으로
  function mainHeads() {
    var c = CONFIG.main.heads;
    function swap(old, h) {
      if (!old || !h || q('.hb-sec-head', old.parentNode)) { return; }
      var head = make('div', null, secHead(h.eyebrow, h.title)).firstChild;
      addClass(head, 'hb-mo');
      old.parentNode.insertBefore(head, old);
      addClass(old, 'hb-hide-mo');
    }
    swap(q('.insta_feed > h2.title01'), c.recommended);
    swap(q('.banner_instagram > h2'), c.instagram);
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
    // 모바일 메인: 새 메인이면 배너를 숨기고, 원래 메인을 그대로 둘 때는 제목도 붙이지 않는다
    if (PAGE.main && CONFIG.main.enabled && CONFIG.main.hideCourse && isMobile()) { return; }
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
  // 미리보기에서만: 늦게 열려 원래 메인을 그대로 둔 경우를 알려 준다
  function skippedBadge() {
    var b = q('.hb-preview-badge');
    if (b) { b.insertBefore(document.createTextNode('(늦게 열려 원래 화면 · 새로고침) '), q('a', b)); }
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
})(window, document);
