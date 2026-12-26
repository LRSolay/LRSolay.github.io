(function () {
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const pubFilterButtons = Array.from(document.querySelectorAll("#publications .filter-btn"));
  const bulletinFilterButtons = Array.from(document.querySelectorAll("#bulletin .filter-btn"));
  const searchInput = document.getElementById("pub-search");
  const pubCards = Array.from(document.querySelectorAll(".pub-card"));
  const pubStatus = document.getElementById("pub-status");
  const pubEmpty = document.getElementById("pub-empty");
  const bulletinList = document.getElementById("bulletin-list");
  const bulletinStatus = document.getElementById("bulletin-status");
  const bulletinEmpty = document.getElementById("bulletin-empty");
  const marqueeTrack = document.getElementById("bulletin-marquee-track");
  const progressBar = document.getElementById("scroll-progress-bar");
  const heroBg = document.querySelector(".hero-bg");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionEaseMs = 320;

  let activePubFilter = "all";
  let activeBulletinFilter = "all";
  let lastLightboxTrigger = null;
  let scrollTicking = false;
  const filterTimers = new WeakMap();

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }

  function normalize(value) {
    return (value || "")
      .toLowerCase()
      .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, function (ch) {
        return "0123456789"["₀₁₂₃₄₅₆₇₈₉".indexOf(ch)];
      })
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function matchesPubFilter(card) {
    if (activePubFilter === "all") return true;
    if (activePubFilter === "first") return card.dataset.first === "true";
    if (activePubFilter === "journal") return card.dataset.kind === "journal";
    if (activePubFilter === "conference") return card.dataset.kind === "conference";
    return true;
  }

  function clearFilterTimer(card) {
    const timer = filterTimers.get(card);
    if (timer) {
      window.clearTimeout(timer);
      filterTimers.delete(card);
    }
  }

  function isNearViewport(el) {
    const rect = el.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight * 0.94;
  }

  function setCardVisible(card, show, animate) {
    clearFilterTimer(card);
    card.classList.remove("is-leaving", "is-entering");

    if (show) {
      const wasHidden = card.hidden;
      card.hidden = false;
      card.style.setProperty("--reveal-delay", "0ms");
      card.classList.add("is-visible");
      if (animate && wasHidden && !reduceMotion) {
        card.classList.add("is-entering");
        filterTimers.set(
          card,
          window.setTimeout(function () {
            card.classList.remove("is-entering");
            filterTimers.delete(card);
          }, 420)
        );
      }
      return;
    }

    if (!animate || reduceMotion || card.hidden) {
      card.hidden = true;
      return;
    }

    card.classList.add("is-leaving");
    filterTimers.set(
      card,
      window.setTimeout(function () {
        card.hidden = true;
        card.classList.remove("is-leaving");
        filterTimers.delete(card);
      }, motionEaseMs)
    );
  }

  function applyPublicationFilters(animate) {
    const query = normalize(searchInput ? searchInput.value : "");
    let visible = 0;

    pubCards.forEach(function (card) {
      const haystack = normalize((card.dataset.search || "") + " " + card.textContent);
      const show = matchesPubFilter(card) && (!query || haystack.indexOf(query) !== -1);
      setCardVisible(card, show, Boolean(animate));
      if (show) visible += 1;
    });

    if (pubStatus) {
      pubStatus.textContent =
        visible +
        " of " +
        pubCards.length +
        " publications shown" +
        (query ? ' for "' + searchInput.value.trim() + '"' : "");
    }

    if (pubEmpty) {
      pubEmpty.classList.toggle("is-visible", visible === 0);
    }
  }

  pubFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activePubFilter = button.dataset.filter || "all";
      pubFilterButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      applyPublicationFilters(true);
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      applyPublicationFilters(true);
    });
  }

  applyPublicationFilters(false);

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function categoryClass(category) {
    if (category === "research") return "badge-research";
    if (category === "academic") return "badge-academic";
    return "badge-life";
  }

  function safeImageSrc(value) {
    const src = String(value || "").trim();
    if (!src) return "";
    if (/^https?:\/\//i.test(src)) return src;
    if (/^data:image\/(jpeg|jpg|png|webp|gif|svg\+xml);/i.test(src)) return src;
    if (/^[a-z][a-z0-9+.-]*:/i.test(src)) return "";
    return src;
  }

  function photoClassList(entry) {
    const classes = ["bulletin-photo"];
    if (entry.imageFit === "contain") classes.push("is-contain");
    if (entry.imageAspect === "portrait") classes.push("is-portrait");
    if (entry.imageAspect === "wide") classes.push("is-wide");
    return classes.join(" ");
  }

  function bulletinPhotoMarkup(entry) {
    const src = safeImageSrc(entry.image);
    if (!src) return "";
    const alt = entry.imageAlt || entry.title || "Bulletin milestone photo";
    const position = entry.imagePosition ? ' style="object-position: ' + escapeHtml(entry.imagePosition) + '"' : "";
    return (
      '<figure class="' +
      photoClassList(entry) +
      '">' +
      '<button class="bulletin-photo-btn" type="button" aria-label="View photo: ' +
      escapeHtml(alt) +
      '">' +
      '<img src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(alt) +
      '" loading="lazy"' +
      position +
      " />" +
      "</button>" +
      "</figure>"
    );
  }

  const bulletinEntries = Array.isArray(window.BULLETIN_ENTRIES)
    ? window.BULLETIN_ENTRIES.slice().sort(function (a, b) {
        return String(a.sortKey).localeCompare(String(b.sortKey));
      })
    : [];

  function openLightbox(src, alt, trigger) {
    if (!lightbox || !lightboxImage || !src) return;
    lastLightboxTrigger = trigger || null;
    lightboxImage.src = src;
    lightboxImage.alt = alt || "";
    if (lightboxCaption) lightboxCaption.textContent = alt || "";
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    const closeButton = lightbox.querySelector(".lightbox-close");
    if (closeButton) closeButton.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lightboxImage) {
      lightboxImage.removeAttribute("src");
      lightboxImage.alt = "";
    }
    if (lightboxCaption) lightboxCaption.textContent = "";
    if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === "function") {
      lastLightboxTrigger.focus();
    }
    lastLightboxTrigger = null;
  }

  function bindBulletinPhotos() {
    if (!bulletinList) return;
    Array.from(bulletinList.querySelectorAll(".bulletin-photo img")).forEach(function (img) {
      img.addEventListener("error", function () {
        const figure = img.closest(".bulletin-photo");
        const card = img.closest(".bulletin-card");
        if (figure) figure.remove();
        if (card) card.classList.remove("has-photo");
      });
    });

    Array.from(bulletinList.querySelectorAll(".bulletin-photo-btn")).forEach(function (button) {
      button.addEventListener("click", function () {
        const img = button.querySelector("img");
        if (!img) return;
        openLightbox(img.currentSrc || img.src, img.alt, button);
      });
    });
  }

  function renderBulletin() {
    if (!bulletinList) return;
    bulletinList.innerHTML = bulletinEntries
      .map(function (entry) {
        const photo = bulletinPhotoMarkup(entry);
        return (
          '<article class="bulletin-card' +
          (photo ? " has-photo" : "") +
          (entry.imageAspect === "wide" ? " has-wide-photo" : "") +
          '" data-category="' +
          escapeHtml(entry.category) +
          '">' +
          '<div class="bulletin-badges">' +
          '<span class="badge badge-date">' +
          escapeHtml(entry.dateLabel) +
          "</span>" +
          '<span class="badge ' +
          categoryClass(entry.category) +
          '">' +
          escapeHtml(entry.categoryLabel) +
          "</span>" +
          "</div>" +
          '<div class="bulletin-card-main">' +
          '<div class="bulletin-card-copy">' +
          '<h3 class="bulletin-title">' +
          escapeHtml(entry.title) +
          "</h3>" +
          '<p class="bulletin-body">' +
          escapeHtml(entry.summary) +
          "</p>" +
          "</div>" +
          photo +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    bindBulletinPhotos();
  }

  function applyBulletinFilters(animate) {
    const cards = Array.from(document.querySelectorAll(".bulletin-card"));
    let visible = 0;
    cards.forEach(function (card) {
      const show = activeBulletinFilter === "all" || card.dataset.category === activeBulletinFilter;
      setCardVisible(card, show, Boolean(animate));
      if (show) visible += 1;
    });

    if (bulletinStatus) {
      bulletinStatus.textContent = visible + " of " + cards.length + " bulletin entries shown";
    }
    if (bulletinEmpty) {
      bulletinEmpty.classList.toggle("is-visible", visible === 0);
    }
  }

  bulletinFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeBulletinFilter = button.dataset.filter || "all";
      bulletinFilterButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      applyBulletinFilters(true);
    });
  });

  function renderMarquee() {
    if (!marqueeTrack) return;
    const highlights = bulletinEntries
      .filter(function (entry) {
        return entry.highlight;
      })
      .sort(function (a, b) {
        return String(b.sortKey).localeCompare(String(a.sortKey));
      })
      .slice(0, 4);

    const items = highlights
      .map(function (entry) {
        return (
          '<span class="bulletin-marquee-item"><strong>' +
          escapeHtml(entry.dateLabel) +
          "</strong>" +
          escapeHtml(entry.title) +
          "</span>"
        );
      })
      .join("");

    const clones = highlights
      .map(function (entry) {
        return (
          '<span class="bulletin-marquee-item" data-clone="true" aria-hidden="true"><strong>' +
          escapeHtml(entry.dateLabel) +
          "</strong>" +
          escapeHtml(entry.title) +
          "</span>"
        );
      })
      .join("");

    marqueeTrack.innerHTML = items + clones;
  }

  renderBulletin();
  renderMarquee();
  applyBulletinFilters(false);

  if (lightbox) {
    lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeLightbox();
      closeNav();
    }
  });

  const sections = navLinks
    .map(function (link) {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActiveNav(sectionId) {
    navLinks.forEach(function (link) {
      const current = Boolean(sectionId) && link.getAttribute("href") === "#" + sectionId;
      if (current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function updateScrollSpy() {
    const header = document.querySelector(".site-header");
    const probe = (header ? header.offsetHeight : 72) + Math.min(120, window.innerHeight * 0.18);
    let current = null;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= probe) current = section;
    });
    setActiveNav(current ? current.id : "");
  }

  function updateScrollProgress() {
    if (!progressBar) return;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    progressBar.style.width = (ratio * 100).toFixed(2) + "%";
  }

  function updateHeroParallax() {
    if (!heroBg || reduceMotion) return;
    const shift = Math.min(28, window.scrollY * 0.08);
    heroBg.style.setProperty("--hero-parallax", shift.toFixed(2) + "px");
  }

  function onScrollFrame() {
    updateScrollProgress();
    updateScrollSpy();
    updateHeroParallax();
    scrollTicking = false;
  }

  function requestScrollFrame() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(onScrollFrame);
  }

  window.addEventListener("scroll", requestScrollFrame, { passive: true });
  window.addEventListener("resize", requestScrollFrame);
  onScrollFrame();

  function markReveal(el, delay) {
    if (!el) return;
    el.classList.add("reveal");
    el.style.setProperty("--reveal-delay", delay + "ms");
  }

  function prepareMotion() {
    document.documentElement.classList.add("motion-ready");

    const heroItems = [
      document.querySelector(".hero-copy .kicker"),
      document.querySelector(".hero h1"),
      document.querySelector(".hero-title-role"),
      document.querySelector(".hero-affil"),
      document.querySelector(".hero-summary"),
      document.querySelector(".hero-actions"),
      document.querySelector(".portrait-frame"),
      document.querySelector(".hero-panel"),
    ].filter(Boolean);

    heroItems.forEach(function (el, index) {
      el.classList.add("hero-enter");
      el.style.setProperty("--reveal-delay", index * 55 + "ms");
    });

    document.querySelectorAll(".section").forEach(function (section) {
      markReveal(section.querySelector(".section-head"), 0);
      const children = section.querySelectorAll(
        ".card, .pub-card, .bulletin-card, .timeline-item, .contact-card, .honor-grid .card, .booking-panel, .booking-form"
      );
      children.forEach(function (child, index) {
        markReveal(child, Math.min(index, 5) * 45);
      });
    });

    markReveal(document.querySelector(".bulletin-strip"), 0);
    markReveal(document.querySelector(".site-footer"), 0);
  }

  function revealAll() {
    document.querySelectorAll(".reveal, .hero-enter").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  prepareMotion();

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealAll();
  } else {
    window.requestAnimationFrame(function () {
      document.querySelectorAll(".hero-enter").forEach(function (el) {
        el.classList.add("is-visible");
      });
    });

    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.05 }
    );

    document.querySelectorAll(".reveal").forEach(function (el) {
      revealObserver.observe(el);
    });

    window.setTimeout(function () {
      document.querySelectorAll(".reveal:not(.is-visible), .hero-enter:not(.is-visible)").forEach(function (el) {
        if (isNearViewport(el)) el.classList.add("is-visible");
      });
    }, 1600);
  }
})();
