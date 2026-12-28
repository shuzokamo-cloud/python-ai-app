/* ============================================================
   大人のワンダーフォーゲル部 — メインスクリプト
   ============================================================ */

/* ---------- ツアーデータ ---------- */
const tours = [
  {
    id: 1,
    name: "筑波山リトリート★ハイキング",
    category: "beginner",
    levelText: "初心者向け",
    duration: "日帰り",
    distance: "約6km",
    elevation: "877m",
    departure: "つくば駅 9:00集合",
    price: "5,000",
    emoji: "🌿",
    gradient: "linear-gradient(135deg, #f7971e 0%, #ffd200 100%)",
    tag: "5/30（土）開催",
    schedule: "2026年5月30日（土）",
    link: "#tsukuba",
  },
  {
    id: 2,
    name: "富士登山 1泊2日コース",
    category: "fuji",
    levelText: "初〜中級向け",
    duration: "1泊2日",
    distance: "約14km",
    elevation: "3,776m",
    departure: "新宿駅 7:00発",
    price: "41,106",
    emoji: "🌅",
    gradient: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
    tag: "定員7名・先着順",
    schedule: "2026年8月（調整中）",
    link: "#fuji",
  },
  {
    id: 3,
    name: "富士登山 3ヶ月伴走プログラム",
    category: "fuji",
    levelText: "初心者向け",
    duration: "3ヶ月間",
    distance: "定員5名（第1期生）",
    elevation: "富士山頂を目指す",
    departure: "オンライン（LINE＋Zoom）",
    price: "9,800",
    emoji: "🎯",
    gradient: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
    tag: "第1期生・先着5名",
    schedule: "2026年6月1日〜8月31日",
    link: "#fuji3month",
  },
];

/* ---------- ツアーカード生成 ---------- */
function createTourCard(tour) {
  return `
    <div class="tour-card reveal" data-category="${tour.category}">
      <div class="tour-card__thumb" style="background: ${tour.gradient}">
        <span class="tour-card__emoji">${tour.emoji}</span>
        <span class="tour-card__level-badge">${tour.levelText}</span>
        <span class="tour-card__tag">${tour.tag}</span>
      </div>
      <div class="tour-card__body">
        <h3 class="tour-card__name">${tour.name}</h3>
        <div class="tour-card__meta">
          <span>⏱ ${tour.duration}</span>
          <span>📏 ${tour.distance}</span>
          <span>⬆️ ${tour.elevation}</span>
          <span>🚌 ${tour.departure}</span>
          <span>📅 ${tour.schedule}</span>
        </div>
        <div class="tour-card__price-row">
          <span class="tour-card__price-label">おひとり様</span>
          <div>
            <span class="tour-card__price">¥${tour.price}</span>
            <small class="tour-card__price"> 〜（税込）</small>
          </div>
        </div>
        <a href="${tour.link || '#contact'}" class="tour-card__btn">詳細・お申し込み <span class="btn-arrow">▶</span></a>
      </div>
    </div>
  `;
}

function renderTours(filter = "all") {
  const grid = document.getElementById("toursGrid");
  const filtered = filter === "all" ? tours : tours.filter((t) => t.category === filter);
  grid.innerHTML = filtered.map(createTourCard).join("");
  // フィルター切替アニメーション（スタガード）
  grid.querySelectorAll(".tour-card").forEach((card, i) => {
    card.classList.add("tour-card--filter-in");
    card.style.animationDelay = `${i * 60}ms`;
  });
  observeReveal();
}

/* ---------- ツアーフィルター ---------- */
function initTourFilter() {
  const btns = document.querySelectorAll(".filter-btn");
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      btns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderTours(btn.dataset.filter);
    });
  });
}

/* ---------- ハンバーガーメニュー ---------- */
function initHamburger() {
  const hamburger = document.getElementById("hamburger");
  const nav = document.getElementById("nav");

  hamburger.addEventListener("click", () => {
    const isOpen = hamburger.classList.toggle("is-open");
    nav.classList.toggle("is-open", isOpen);
    hamburger.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
  });

  // ナビリンクをクリックしたら閉じる
  nav.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("is-open");
      nav.classList.remove("is-open");
    });
  });

  // 外側クリックで閉じる
  document.addEventListener("click", (e) => {
    if (!hamburger.contains(e.target) && !nav.contains(e.target)) {
      hamburger.classList.remove("is-open");
      nav.classList.remove("is-open");
    }
  });
}

/* ---------- スクロール系（ヘッダー・TOPボタン） ---------- */
function initScrollEffects() {
  const header    = document.getElementById("header");
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    header.style.boxShadow = y > 20
      ? "0 2px 16px rgba(0,0,0,.14)"
      : "0 2px 8px rgba(0,0,0,.08)";
    backToTop.classList.toggle("visible", y > 400);
  }, { passive: true });
}

/* ---------- Scroll Reveal (Intersection Observer) ---------- */
function observeReveal() {
  const els = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!els.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // カード類は少し遅延をずらして波打つように表示
          const delay = entry.target.closest(".tours__grid, .features__grid, .voice__grid")
            ? (i % 3) * 80
            : 0;
          setTimeout(() => {
            entry.target.classList.add("is-visible");
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  els.forEach((el) => observer.observe(el));
}

/* ---------- お問い合わせフォーム（Netlify Forms） ---------- */
function initContactForm() {
  const form    = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');

    // 簡易バリデーション
    const nameVal  = form.elements["name"].value.trim();
    const emailVal = form.elements["email"].value.trim();
    if (!nameVal || !emailVal) {
      alert("お名前とメールアドレスは必須です。");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      alert("正しいメールアドレスを入力してください。");
      return;
    }

    // 送信中演出
    btn.textContent = "送信中...";
    btn.disabled = true;

    // Netlify Forms へ fetch で送信
    const data = new URLSearchParams(new FormData(form)).toString();
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: data,
    })
      .then(() => {
        form.reset();
        btn.textContent = "送信する ✉️";
        btn.disabled = false;
        success.style.display = "block";
        success.scrollIntoView({ behavior: "smooth", block: "nearest" });
        setTimeout(() => (success.style.display = "none"), 6000);
      })
      .catch(() => {
        btn.textContent = "送信する ✉️";
        btn.disabled = false;
        alert("送信に失敗しました。お手数ですが、お電話にてご連絡ください。");
      });
  });
}

/* ---------- スムーズスクロール（アンカーリンク補正） ---------- */
function initSmoothScroll() {
  const HEADER_H = 68;
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - HEADER_H;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
}

/* ---------- カウントアップアニメーション ---------- */
function initCountUp() {
  const targets = [
    { selector: ".stat:nth-child(1) .stat__num", end: 120, suffix: "名" },
    { selector: ".stat:nth-child(3) .stat__num", end: 28,  suffix: "名" },
  ];

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);

      const config = targets.find((t) => entry.target.matches(t.selector));
      if (!config) return;

      const smallEl = entry.target.querySelector("small");
      const smallText = smallEl ? smallEl.outerHTML : "";
      const duration = 1600;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * config.end);
        entry.target.innerHTML = value.toLocaleString("ja-JP") + smallText;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });

  targets.forEach(({ selector }) => {
    const el = document.querySelector(selector);
    if (el) observer.observe(el);
  });
}

/* ---------- リップルエフェクト ---------- */
function initRipple() {
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
      this.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    });
  });
}

/* ---------- フォーム リアルタイムバリデーション ---------- */
function validateField(input) {
  const val = input.value.trim();
  if (!val) {
    input.classList.remove("is-valid", "is-invalid");
    return;
  }
  let valid = val.length > 0;
  if (input.type === "email") {
    valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }
  input.classList.toggle("is-valid", valid);
  input.classList.toggle("is-invalid", !valid);
}

function initRealTimeValidation() {
  document.querySelectorAll(".form-input").forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.classList.contains("is-invalid")) validateField(input);
    });
  });
}

/* ---------- チェックリスト スタガード ---------- */
function initChecklistStagger() {
  const list = document.querySelector(".about__checklist");
  if (!list) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        list.classList.add("is-staggered");
        observer.unobserve(list);
      }
    },
    { threshold: 0.3 }
  );
  observer.observe(list);
}

/* ============================================================
   フォトアルバム
   ============================================================ */

/* ---------- 写真データ ---------- */
const photos = [
  { id:  1, src: "images/shrine_01.jpg",          alt: "吉田口登山道 鳥居をくぐって出発",          category: "fuji" },
  { id:  2, src: "images/fuji_01_start.jpg",      alt: "5合目でパチリ！いよいよ登山スタート",       category: "fuji" },
  { id:  3, src: "images/fuji_02_rainbow.jpg",    alt: "登山中にサプライズの虹！感動の瞬間",        category: "fuji" },
  { id:  4, src: "images/fuji_03_hut.jpg",        alt: "日の出館で作戦会議 深夜の山小屋",          category: "fuji" },
  { id:  5, src: "images/fuji_04_sunset.jpg",     alt: "雲海に沈む夕陽 絶景に思わず笑顔",         category: "fuji" },
  { id:  6, src: "images/fuji_05_panorama.jpg",   alt: "パノラマで広がる雲海と夕焼け",            category: "fuji" },
  { id:  7, src: "images/fuji_06_summit.jpg",     alt: "8合目山小屋 頂上アタック前の記念",         category: "fuji" },
  { id:  8, src: "images/fuji_07_fujiview.jpg",   alt: "下山後に見上げた富士山の雄姿",            category: "fuji" },
  { id:  9, src: "images/tsukuba_01_shrine.jpg",  alt: "筑波山神社でスタート前の集合写真",         category: "tsukuba" },
  { id: 10, src: "images/tsukuba_02_trail.jpg",   alt: "新緑の杉林を登る 清々しい登山道",         category: "tsukuba" },
  { id: 11, src: "images/tsukuba_03_tree.jpg",    alt: "御神木の空洞に入ってピース！",             category: "tsukuba" },
  { id: 12, src: "images/tsukuba_04_rock.jpg",    alt: "弁慶七戻りの奇岩 迫力の岩場をくぐる",     category: "tsukuba" },
  { id: 13, src: "images/tsukuba_05_summit.jpg",  alt: "筑波山山頂 877mの標識で記念撮影",         category: "tsukuba" },
  { id: 14, src: "images/tsukuba_06_view.jpg",    alt: "山頂から見渡す関東平野の大パノラマ",       category: "tsukuba" },
  { id: 15, src: "images/tsukuba_07_sakura.jpg",  alt: "筑波山麓の枝垂れ桜 春のリトリート",       category: "tsukuba" },
  { id: 16, src: "images/tsukuba_08_gate.jpg",    alt: "筑波山神社の荘厳な随神門",               category: "tsukuba" },
  { id: 17, src: "images/tsukuba_09_cedar.jpg",   alt: "御神木の大杉と桜の花びら",               category: "tsukuba" },
  { id: 18, src: "images/tsukuba_10_group.jpg",   alt: "筑波山神社参拝記念 全員で万歳！",         category: "tsukuba" },
  { id: 19, src: "images/oyama_01.jpg",          alt: "大山山頂の展望台 ピース！相模平野を背に",   category: "oyama" },
  { id: 20, src: "images/oyama_02.jpg",          alt: "大山山頂 笑顔の集合写真",                category: "oyama" },
  { id: 21, src: "images/oyama_03.jpg",          alt: "岩場の登山道 笑いが止まらない！",          category: "oyama" },
  { id: 22, src: "images/oyama_04.jpg",          alt: "阿夫利神社の古い鳥居 歴史を感じる",        category: "oyama" },
  { id: 23, src: "images/oyama_05.jpg",          alt: "展望ベンチでランチ 霞む相模湾を望む",      category: "oyama" },
  { id: 24, src: "images/oyama_06.jpg",          alt: "阿夫利神社の石段 青空が広がる夏山",        category: "oyama" },
  { id: 25, src: "images/oyama_07.jpg",          alt: "展望台で10人集合 青空バックに笑顔",        category: "oyama" },
  { id: 26, src: "images/oyama_08.jpg",          alt: "黒い鳥居越しに相模湾を一望",              category: "oyama" },
  { id: 27, src: "images/oyama_09.jpg",          alt: "森の中でシカに遭遇！まるで神の使い",       category: "oyama" },
  { id: 28, src: "images/oyama_10.jpg",          alt: "大山山頂 1252mの標識で記念撮影",          category: "oyama" },
  { id: 29, src: "images/oyama_11.jpg",          alt: "新緑の滝 マイナスイオンたっぷり",          category: "oyama" },
  { id: 30, src: "images/oyama_12.jpg",          alt: "下社展望台に集合 海をバックにニッコリ",    category: "oyama" },
  { id: 31, src: "images/oyama_13.jpg",          alt: "御神木の大杉の前で万歳！",               category: "oyama" },
  { id: 32, src: "images/oyama_14.jpg",          alt: "山頂の鳥居で万歳ポーズ",                category: "oyama" },
  { id: 33, src: "images/oyama_15.jpg",          alt: "鳥居をくぐりながら笑顔で歩く",           category: "oyama" },
  { id: 34, src: "images/jinja_01.jpg",        alt: "香取神宮の朱の大鳥居前で集合写真",         category: "jinja" },
  { id: 35, src: "images/jinja_02.jpg",        alt: "東國三社 息栖神社の大鳥居前でピース",       category: "jinja" },
  { id: 36, src: "images/jinja_03.jpg",        alt: "早春の花の下で記念撮影",              category: "jinja" },
  { id: 37, src: "images/jinja_04.jpg",        alt: "鹿島神宮の社号標前でみんな集合",          category: "jinja" },
  { id: 38, src: "images/jinja_05.jpg",        alt: "空に日暈（ハロ）が出現！諏訪大社の鳥居",      category: "jinja" },
  { id: 39, src: "images/jinja_06.jpg",        alt: "梶の葉紋の幕越しに望む幣拝殿",           category: "jinja" },
  { id: 40, src: "images/jinja_07.jpg",        alt: "清らかな水辺に佇むお社",              category: "jinja" },
  { id: 41, src: "images/jinja_08.jpg",        alt: "青々と枝を広げる御神木",              category: "jinja" },
  { id: 42, src: "images/jinja_09.jpg",        alt: "大注連縄が迫力の神楽殿",              category: "jinja" },
  { id: 43, src: "images/jinja_10.jpg",        alt: "精緻な彫刻が見事な幣拝殿",             category: "jinja" },
  { id: 44, src: "images/jinja_11.jpg",        alt: "諏訪大社の鳥居と社号標",              category: "jinja" },
  { id: 45, src: "images/jinja_12.jpg",        alt: "杉木立に囲まれた重厚な社殿",            category: "jinja" },
  { id: 46, src: "images/jinja_13.jpg",        alt: "木漏れ日の境内に佇む社殿",             category: "jinja" },
  { id: 47, src: "images/jinja_14.jpg",        alt: "四社巡りの途中で笑顔の自撮り",           category: "jinja" },
  { id: 48, src: "images/jinja_15.jpg",        alt: "参拝のあとはお蕎麦でランチ",            category: "jinja" },
  { id: 49, src: "images/jinja_16.jpg",        alt: "静かな境内でピース",                category: "jinja" },
  { id: 50, src: "images/jinja_17.jpg",        alt: "三峯神社 極彩色の拝殿",              category: "jinja" },
  { id: 51, src: "images/jinja_18.jpg",        alt: "雨の中、拝殿前で傘を手に集合",           category: "jinja" },
  { id: 52, src: "images/jinja_19.jpg",        alt: "三峯山の随身門前で記念撮影",            category: "jinja" },
  { id: 53, src: "images/jinja_20.jpg",        alt: "鮮やかな龍の彫刻が施されたお社",          category: "jinja" },
  { id: 54, src: "images/jinja_21.jpg",        alt: "興雲閣の前でみんなでポーズ",            category: "jinja" },
  { id: 55, src: "images/jinja_22.jpg",        alt: "あったかいお蕎麦でひと休み",            category: "jinja" },
  { id: 56, src: "images/jinja_23.jpg",        alt: "雨の中、静かに参拝の順番待ち",           category: "jinja" },
  { id: 57, src: "images/jinja_24.jpg",        alt: "雨に霞む石段と三ツ鳥居",              category: "jinja" },
  { id: 58, src: "images/jinja_25.jpg",        alt: "東国三社巡り 荘厳な黒漆の社殿",          category: "jinja" },
  { id: 59, src: "images/jinja_26.jpg",        alt: "葛飾八幡宮 楼門前で集合写真",                category: "jinja" },
  { id: 60, src: "images/jinja_27.jpg",        alt: "葛飾八幡宮 楼門前でみんなでポーズ",              category: "jinja" },
  { id: 61, src: "images/jinja_28.jpg",        alt: "大宝八幡宮の大鳥居前で記念撮影",               category: "jinja" },
  { id: 62, src: "images/jinja_29.jpg",        alt: "青空にそびえる大宝八幡宮の大鳥居",             category: "jinja" },
  { id: 63, src: "images/jinja_30.jpg",        alt: "一言主神社 花が浮かぶ手水鉢",                 category: "jinja" },
  { id: 64, src: "images/jinja_31.jpg",        alt: "一言主神社 木漏れ日が差し込む参道",              category: "jinja" },
  { id: 65, src: "images/jinja_32.jpg",        alt: "一言主神社 青空と緑の中をのびる木道",             category: "jinja" },
  { id: 66, src: "images/jinja_33.jpg",        alt: "大宝八幡宮 風鈴が並ぶ涼やかな回廊",              category: "jinja" },
  { id: 67, src: "images/jinja_34.jpg",        alt: "大宝八幡宮 青龍権現の鳥居前で自撮り",              category: "jinja" },
  { id: 68, src: "images/jinja_35.jpg",        alt: "一言主神社 鳥居が連なる参道",                 category: "jinja" },
  { id: 69, src: "images/jinja_36.jpg",        alt: "一言主神社 小さなお社が浮かぶ手水",              category: "jinja" },
  { id: 70, src: "images/jinja_37.jpg",        alt: "一言主神社 手水舎で笑顔のポーズ",               category: "jinja" },
];

/* ---------- アルバムカード生成 ---------- */
/* 一覧には images/thumbs/ の軽量版（800×600）を使い、元画像は拡大表示時のみ読み込む */
const thumbSrc = (src) => src.replace(/^images\//, "images/thumbs/");

function createAlbumItem(photo) {
  return `
    <figure class="album__item reveal" data-category="${photo.category}" data-photo-id="${photo.id}" tabindex="0" role="button" aria-label="${photo.alt}を拡大表示">
      <div class="album__placeholder">📷<span>${photo.alt}</span></div>
      <img src="${thumbSrc(photo.src)}" alt="${photo.alt}" width="800" height="600" loading="lazy" decoding="async">
      <div class="album__overlay">
        <figcaption class="album__caption">${photo.alt}</figcaption>
      </div>
    </figure>
  `;
}

function renderAlbum(filter = "all") {
  const grid = document.getElementById("albumGrid");
  if (!grid) return;
  const filtered = filter === "all" ? photos : photos.filter((p) => p.category === filter);
  grid.innerHTML = filtered.map(createAlbumItem).join("");
  grid.querySelectorAll(".album__item").forEach((item, i) => {
    item.classList.add("album__item--filter-in");
    item.style.animationDelay = `${i * 50}ms`;
  });
  observeReveal();
  bindAlbumItemEvents();
}

/* ---------- アルバムフィルター ---------- */
function activateAlbumFilter(category) {
  document.querySelectorAll(".album-filter-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.album === category);
  });
  renderAlbum(category);
}

function initAlbumFilter() {
  document.querySelectorAll(".album-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activateAlbumFilter(btn.dataset.album);
      const newHash = btn.dataset.album === "all" ? "#album" : `#album-${btn.dataset.album}`;
      history.pushState(null, "", newHash);
    });
  });
}

/* ---------- ライトボックス ---------- */
let lbCurrentIndex = 0;
let lbPhotos = [];

function openLightbox(photoId) {
  const activeFilter = document.querySelector(".album-filter-btn.active")?.dataset.album || "all";
  lbPhotos = activeFilter === "all" ? photos : photos.filter((p) => p.category === activeFilter);
  lbCurrentIndex = lbPhotos.findIndex((p) => p.id === photoId);
  if (lbCurrentIndex === -1) return;

  updateLightboxPhoto(lbPhotos[lbCurrentIndex]);
  document.getElementById("lightbox").classList.add("is-open");
  document.body.style.overflow = "hidden";
  document.getElementById("lightboxClose").focus();
}

function closeLightbox() {
  document.getElementById("lightbox").classList.remove("is-open");
  document.body.style.overflow = "";
}

function updateLightboxPhoto(photo) {
  const img = document.getElementById("lightboxImg");
  const cap = document.getElementById("lightboxCaption");
  img.style.opacity = "0";
  cap.textContent = photo.alt;
  // 元画像の読み込み完了後に表示（連続で送った場合は最後の写真だけ反映）
  const loader = new Image();
  loader.onload = loader.onerror = () => {
    if (lbPhotos[lbCurrentIndex] !== photo) return;
    img.src = photo.src;
    img.alt = photo.alt;
    img.style.opacity = "1";
  };
  loader.src = photo.src;
}

function navigateLightbox(dir) {
  lbCurrentIndex = (lbCurrentIndex + dir + lbPhotos.length) % lbPhotos.length;
  updateLightboxPhoto(lbPhotos[lbCurrentIndex]);
}

function bindAlbumItemEvents() {
  document.querySelectorAll(".album__item").forEach((item) => {
    item.addEventListener("click", () => openLightbox(Number(item.dataset.photoId)));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(Number(item.dataset.photoId));
      }
    });
  });
}

function initLightbox() {
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev").addEventListener("click", () => navigateLightbox(-1));
  document.getElementById("lightboxNext").addEventListener("click", () => navigateLightbox(1));
  document.getElementById("lightbox").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!document.getElementById("lightbox").classList.contains("is-open")) return;
    if (e.key === "Escape")      closeLightbox();
    if (e.key === "ArrowLeft")   navigateLightbox(-1);
    if (e.key === "ArrowRight")  navigateLightbox(1);
  });
}

function initAlbum() {
  const hash = window.location.hash;
  const match = hash.match(/^#album(?:-(\w+))?$/);
  const initialFilter = match ? (match[1] || "all") : "all";
  renderAlbum(initialFilter);
  if (match) {
    document.querySelectorAll(".album-filter-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.album === initialFilter);
    });
    // リンクから直接開いたときは、トップから流れるとページが重く見えるためアニメーションなしで移動
    requestAnimationFrame(() => document.getElementById("album")?.scrollIntoView({ behavior: "instant" }));
  }
  initAlbumFilter();
  initLightbox();
  window.addEventListener("hashchange", () => {
    const h = window.location.hash;
    const m = h.match(/^#album(?:-(\w+))?$/);
    if (!m) return;
    const cat = m[1] || "all";
    activateAlbumFilter(cat);
    document.getElementById("album")?.scrollIntoView({ behavior: "smooth" });
  });
}

/* ---------- 初期化 ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderTours();
  initTourFilter();
  initHamburger();
  initScrollEffects();
  observeReveal();
  initContactForm();
  initSmoothScroll();
  initCountUp();
  initRipple();
  initRealTimeValidation();
  initChecklistStagger();
  initAlbum();
});
