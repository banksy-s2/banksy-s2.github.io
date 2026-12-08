// 旧URL(banksy-s2.github.io)からの自動転送（2026-10-01 GitHub凍結解除を受けた恒久措置）
// 検索エンジンには canonical + この転送で「正式サイトは yanagawabanksy.web.app」と伝わる
if (location.hostname === "banksy-s2.github.io") {
  location.replace("https://yanagawabanksy.web.app" + location.pathname + location.search + location.hash);
}

// 求人動画: 画面に入ったら読み込み&再生、外れたら停止(初期5MBダウンロード防止)
(function lazyRecruitVideo() {
  var v = document.getElementById("recruitVideo");
  if (!v) return;
  if (!("IntersectionObserver" in window)) { v.play().catch(function(){}); return; }
  var io = new IntersectionObserver(function (es) {
    for (var i = 0; i < es.length; i++) {
      if (es[i].isIntersecting) {
        v.play().catch(function(){});
        io.disconnect();  // 一度再生を始めたら監視終了(ループ動画のため)
        break;
      }
    }
  }, { threshold: 0.15 });
  io.observe(v);
})();

// =========================================================
// YANAGAWA BANKSY — luxury interactions (¥6M tier)
// loader / custom cursor / magnetic / parallax /
// split text / count-up / reveal
// =========================================================

(function () {
  "use strict";

  const html = document.documentElement;
  const body = document.body;

  // ===== TikTok LIVE バナー判定 =====
  // ↓↓↓ ここを編集してライブスケジュールを設定 ↓↓↓
  // day: 0=日, 1=月, 2=火, 3=水, 4=木, 5=金, 6=土
  // start/end: "HH:MM" 形式（24h）
  const LIVE_SCHEDULE = [
    // 例：金曜 22:00 〜 23:59 にライブ
    // { day: 5, start: "22:00", end: "23:59" },
    // 例：土曜 21:00 〜 01:00（翌日にまたぐ場合は2つに分ける）
    // { day: 6, start: "21:00", end: "23:59" },
    // { day: 0, start: "00:00", end: "01:00" },
  ];

  function isLiveTime() {
    // URLパラメータで強制制御
    const params = new URLSearchParams(window.location.search);
    if (params.get("live") === "on")  return true;
    if (params.get("live") === "off") return false;
    // スケジュール判定
    const now = new Date();
    const d = now.getDay();
    const t = now.getHours() * 60 + now.getMinutes();
    return LIVE_SCHEDULE.some(s => {
      if (s.day !== d) return false;
      const [sh, sm] = s.start.split(":").map(Number);
      const [eh, em] = s.end.split(":").map(Number);
      const sMin = sh * 60 + sm, eMin = eh * 60 + em;
      return t >= sMin && t <= eMin;
    });
  }

  function updateLiveBanner() {
    const banner = document.getElementById("liveBanner");
    if (!banner) return;
    if (isLiveTime()) {
      banner.hidden = false;
      html.classList.add("is-live");
    } else {
      banner.hidden = true;
      html.classList.remove("is-live");
    }
  }
  updateLiveBanner();
  // 1分ごとに再判定
  setInterval(updateLiveBanner, 60000);

  // ===== ローディング状態を即セット（#loaderがあるページだけ。v10トップは対象外） =====
  if (document.getElementById("loader")) html.classList.add("is-loading");

  // ===== 年号 =====
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // ===== モバイルメニュー =====
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.querySelector(".nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(opened));
      menuToggle.setAttribute("aria-label", opened ? "メニューを閉じる" : "メニューを開く");
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "メニューを開く");
      })
    );
  }

  // ===== ヘルパー =====
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ===== キャスト写真：data-img があれば実画像チェック後に適用 =====
  document.querySelectorAll(".cast-photo[data-img]").forEach((el) => {
    const src = el.getAttribute("data-img");
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      el.style.setProperty("--photo", `url("${src}")`);
      el.classList.add("has-photo");
    };
    img.onerror = () => {
      // 画像なし → イニシャル表示のまま
    };
    img.src = src;
  });

  // ===== Split text（ヒーローの文字を1文字ずつ） =====
  function splitText() {
    document.querySelectorAll(".split-text").forEach((el) => {
      const text = el.textContent;
      el.textContent = "";
      [...text].forEach((c, i) => {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = c === " " ? " " : c;
        span.style.transitionDelay = (i * 50) + "ms";
        el.appendChild(span);
      });
    });
  }
  splitText();

  // ===== オープニングローダー =====
  const loader = document.getElementById("loader");
  function finishLoader() {
    if (!loader) {
      html.classList.remove("is-loading");
      return;
    }
    loader.classList.add("is-done");
    html.classList.remove("is-loading");

    // ヒーローの文字を流す
    document.querySelectorAll(".split-text").forEach((el) => {
      requestAnimationFrame(() => el.classList.add("is-in"));
    });

    setTimeout(() => loader.remove(), 1600);
  }

  // URLに ?nl があればローダー即終了（スクリーンショット用）
  const skipLoader = /[?&]nl(=|&|$)/.test(window.location.search);

  if (prefersReduced || skipLoader) {
    finishLoader();
  } else {
    // 最短1.2秒、最長は load イベントで
    const minWait = new Promise((r) => setTimeout(r, 1200));
    const loaded = new Promise((r) => {
      if (document.readyState === "complete") r();
      else window.addEventListener("load", r, { once: true });
    });
    Promise.all([minWait, loaded]).then(finishLoader);
    // フェイルセーフ
    setTimeout(finishLoader, 3500);
  }

  // ===== カスタムカーソル =====
  const cursor = document.getElementById("cursor");
  if (cursor && isFinePointer && !prefersReduced) {
    html.classList.add("cursor-ready");
    const dot = cursor.querySelector(".cursor-dot");
    const ring = cursor.querySelector(".cursor-ring");

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let dx = mx, dy = my, rx = mx, ry = my;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
    });

    function tick() {
      dx += (mx - dx) * 0.6;
      dy += (my - dy) * 0.6;
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (dot)  dot.style.transform  = `translate(${dx}px, ${dy}px) translate(-50%,-50%)`;
      if (ring) ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(tick);
    }
    tick();

    // hover対象でリング拡大
    const hoverSel = 'a, button, .magnetic, [data-cursor]';
    document.querySelectorAll(hoverSel).forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });

    // テキスト要素でI字
    document.querySelectorAll("p, h1, h2, h3, h4, td, th, dd").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-text"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-text"));
    });

    // ウィンドウ離脱時に非表示
    document.addEventListener("mouseleave", () => cursor.style.opacity = "0");
    document.addEventListener("mouseenter", () => cursor.style.opacity = "1");
  }

  // ===== Magnetic ボタン =====
  if (isFinePointer && !prefersReduced) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  // ===== パララックス（PC + 動きOKの場合のみ） =====
  if (!prefersReduced && isFinePointer) {
    const parallaxEls = document.querySelectorAll("[data-parallax]");
    let scrollY = window.scrollY;
    let ticking = false;

    function applyParallax() {
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.2;
        el.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
      });
      ticking = false;
    }
    window.addEventListener("scroll", () => {
      scrollY = window.scrollY;
      if (!ticking) {
        requestAnimationFrame(applyParallax);
        ticking = true;
      }
    }, { passive: true });
    applyParallax();
  }

  // ===== 数字カウントアップ =====
  function countUp(el) {
    const target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;
    const dur = 1500;
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(target * eased);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  // ===== スクロールリビール =====
  document.querySelectorAll(".section, .hero-stage").forEach((el) => {
    el.classList.add("reveal");
  });

  const revealIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealIo.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-zoom")
    .forEach((el) => revealIo.observe(el));

  // 数字用 IO
  const countIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        countIo.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-count]").forEach((el) => countIo.observe(el));

  // ===== CAST モーダルスライドショー =====
  (function initCastModal() {
    const modal     = document.getElementById("castModal");
    if (!modal) return;
    const imgEl     = document.getElementById("castModalImg");
    const countEl   = document.getElementById("castModalCount");
    const nameEl    = document.getElementById("castModalName");
    const nameEnEl  = document.getElementById("castModalNameEn");
    const rankEl    = document.getElementById("castModalRank");
    const commentEl = document.getElementById("castModalComment");
    const thumbsEl  = document.getElementById("castModalThumbs");
    const closeBtn  = document.getElementById("castModalClose");
    const prevBtn   = document.getElementById("castModalPrev");
    const nextBtn   = document.getElementById("castModalNext");

    let currentList = [];
    let currentIdx = 0;

    function setImage(i) {
      if (!currentList.length) return;
      currentIdx = (i + currentList.length) % currentList.length;
      imgEl.classList.add("is-loading");
      const tmp = new Image();
      tmp.onload = () => {
        imgEl.src = currentList[currentIdx];
        imgEl.classList.remove("is-loading");
      };
      tmp.onerror = () => imgEl.classList.remove("is-loading");
      tmp.src = currentList[currentIdx];
      countEl.textContent = (currentIdx + 1) + " / " + currentList.length;
      [...thumbsEl.children].forEach((t, k) =>
        t.classList.toggle("is-active", k === currentIdx)
      );
    }

    let lastFocusedEl = null;

    function openModal(card) {
      const imgs = (card.dataset.images || "").split(",").map(s => s.trim()).filter(Boolean);
      if (!imgs.length) return;
      currentList = imgs;
      currentIdx = 0;
      // info（英字表記メイン）
      nameEl.textContent = card.dataset.name || "";
      if (nameEnEl) nameEnEl.textContent = "";
      rankEl.textContent = card.dataset.rank || "CAST";
      rankEl.className = "cast-modal-rank" + (card.dataset.rank === "MANAGER" ? " manager" : "");
      commentEl.textContent = card.dataset.comment || "";
      // thumbs
      thumbsEl.innerHTML = "";
      imgs.forEach((src, k) => {
        const t = document.createElement("button");
        t.type = "button";
        t.className = "cast-modal-thumb";
        t.setAttribute("aria-label", "写真 " + (k+1) + " を表示");
        t.style.backgroundImage = `url("${src}")`;
        t.addEventListener("click", () => setImage(k));
        thumbsEl.appendChild(t);
      });
      setImage(0);
      // フォーカス管理：元の要素を記憶
      lastFocusedEl = document.activeElement;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      // モーダル内に初期フォーカス
      setTimeout(() => closeBtn && closeBtn.focus(), 60);
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      // 元の場所にフォーカスを戻す（アクセシビリティ）
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }

    // フォーカストラップ（モーダル内で Tab がループ）
    modal.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || !modal.classList.contains("is-open")) return;
      const focusables = modal.querySelectorAll(
        'button, a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last  = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    });

    // ギャラリー付きカードにクリック＋キーボード対応
    document.querySelectorAll(".cast-card.has-gallery").forEach((card) => {
      // アクセシビリティ: button相当の操作性
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-haspopup", "dialog");
      card.setAttribute("aria-label", (card.dataset.name || "キャスト") + " のフォトギャラリーを開く");
      card.style.cursor = "pointer";

      card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        openModal(card);
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target.closest("a")) return;
          e.preventDefault();
          openModal(card);
        }
      });
    });

    closeBtn.addEventListener("click", closeModal);
    prevBtn.addEventListener("click", () => setImage(currentIdx - 1));
    nextBtn.addEventListener("click", () => setImage(currentIdx + 1));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") setImage(currentIdx - 1);
      if (e.key === "ArrowRight") setImage(currentIdx + 1);
    });

    // スワイプ対応
    let tx = 0;
    modal.addEventListener("touchstart", (e) => { tx = e.changedTouches[0].screenX; }, { passive: true });
    modal.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].screenX - tx;
      if (Math.abs(dx) > 40) setImage(currentIdx + (dx > 0 ? -1 : 1));
    }, { passive: true });
  })();

  // ===== CV クリック計測（GA4 イベント送信） =====
  document.addEventListener("click", (e) => {
    const cv = e.target.closest("[data-cv]");
    if (!cv || typeof window.gtag !== "function") return;
    window.gtag("event", "cv_click", {
      cv_id: cv.dataset.cv,
      link_url: cv.href || "",
    });
  });

  // ===== 滑らかなスクロールはCSS scroll-behavior に統一（JS削除） =====

  // ===== VISITOR COUNTER（訪問者カウンター） =====
  (function initVisitorCounter() {
    // 自前 Firestore カウンター（2026-09-20 移行。旧 counterapi v1 廃止のため。253 から継続）
    // ルール側で「+1 の更新のみ許可」に制限済み（改ざん・削除は 403）
    const el = document.getElementById("visitorCount");
    if (!el) return;
    const live = document.getElementById("visitorCountLive");
    const sec = document.querySelector(".visitor-section");
    const DOC = "https://firestore.googleapis.com/v1/projects/yanagawabanksy/databases/(default)/documents/stats/visits";
    const SESSION_KEY = "banksy_visited_session";
    let alreadyCounted = false;
    try { alreadyCounted = sessionStorage.getItem(SESSION_KEY) === "1"; } catch (e) {}

    const formatter = new Intl.NumberFormat("ja-JP");
    function animateCount(target) {
      const duration = 1400;
      const startTime = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = formatter.format(Math.floor(eased * target));
        if (t < 1) requestAnimationFrame(frame);
        else el.textContent = formatter.format(target);
      }
      requestAnimationFrame(frame);
      if (live) live.textContent = "累計訪問者数 " + formatter.format(target) + " 人";
    }
    // 失敗時はセクションごと隠す（壊れた表示を出さない・フェイルクローズ）
    function showUnavailable() { if (sec) sec.hidden = true; }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    fetch(DOC, { cache: "no-store", signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(async (data) => {
        clearTimeout(timer);
        let count = parseInt(data.fields.count.integerValue, 10);
        if (!Number.isFinite(count)) return showUnavailable();
        if (!alreadyCounted) {
          try {
            const res = await fetch(DOC + "?updateMask.fieldPaths=count", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ fields: { count: { integerValue: String(count + 1) } } })
            });
            if (res.ok) {
              count = count + 1;
              try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (e) {}
            }
          } catch (e) {}
        }
        animateCount(count);
      })
      .catch(() => { clearTimeout(timer); showUnavailable(); });
    })();
})();

// ===== 2026-10-12 スクロール演出 v7 =====
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 08 料金カウントアップ: ¥2,900 / ¥2,000 が画面に入った瞬間に回って止まる
  if (!reduce && "IntersectionObserver" in window) {
    var amounts = document.querySelectorAll(".price-amount");
    if (amounts.length) {
      var amtIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          amtIo.unobserve(entry.target);
          var el = entry.target;
          var finalText = el.textContent;
          var target = parseInt(finalText.replace(/[^0-9]/g, ""), 10);
          if (isNaN(target) || target <= 0) return;
          var dur = 1100;
          var start = performance.now();
          function step(now) {
            var p = Math.min((now - start) / dur, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.floor(target * eased).toLocaleString("ja-JP");
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = finalText; // 必ず元の正しい表記で終わる
          }
          requestAnimationFrame(step);
        });
      }, { threshold: 0.6 });
      amounts.forEach(function (el) { amtIo.observe(el); });
    }
  }

  // 23 隠れるヘッダー: 下スクロール中は隠れて画面を広く、上に戻るとすぐ出る
  var header = document.querySelector(".site-header");
  if (header && !reduce) {
    var lastY = 0;
    var ticking = false;
    function getY() {
      return (document.scrollingElement || document.documentElement).scrollTop || window.pageYOffset || 0;
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = getY();
        if (y > lastY + 6 && y > 160) header.classList.add("header-hidden");
        else if (y < lastY - 6 || y <= 160) header.classList.remove("header-hidden");
        lastY = y;
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, true);
  }
})();

/* ============================================================
   v9: NEWS折りたたみ（最新5件+もっと見る。JS失敗時は全件表示のまま）
   ============================================================ */
(function () {
  try {
    if (!document.body.classList.contains("home")) return;
    var list = document.querySelector(".news-section .news-list");
    if (!list) return;
    var items = Array.prototype.slice.call(list.children);
    var SHOW = 5;
    if (items.length <= SHOW + 1) return;
    var extra = items.slice(SHOW);
    extra.forEach(function (li) { li.classList.add("news-hidden"); });
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "news-more-btn";
    var moreLabel = "過去のお知らせをもっと見る（" + extra.length + "件）";
    btn.textContent = moreLabel;
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function () {
      var opening = list.querySelectorAll(".news-hidden").length > 0;
      extra.forEach(function (li) { li.classList.toggle("news-hidden", !opening); });
      btn.setAttribute("aria-expanded", opening ? "true" : "false");
      btn.textContent = opening ? "折りたたむ" : moreLabel;
    });
    list.parentNode.appendChild(btn);
  } catch (e) {}
})();
