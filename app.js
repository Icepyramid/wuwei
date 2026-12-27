/* ==========================================================================
   Wu Wei Portfolio — Interactive Components & Local Inline Text Editor
   ========================================================================== */

(() => {
  /* ------------------------------------------------------------------------
     1. Where Winter Whispered — Interactive World Atlas Data
     ------------------------------------------------------------------------ */
  const DEFAULT_ATLAS = {
    tent: {
      kicker: "Core Premise & Epistemic Rule",
      title: "The White Tent on the Bearing",
      paragraphs: [
        "High above the cloudbound peaks of Cloudsway stands a solitary white tent with no priests, idols, or throne. Inside sit only a wooden box, a hanging cord, and a warning card: “Ponder before pulling.” A visitor holds a question silently in mind, pulls the cord, and receives an answer that burns to ash after being read.",
        "Society repeats three rules as fact: one draw per decade, one question per card, and whatever is written comes to pass. Yet the deepest twist is epistemic: the Tent answers inside the boundaries of the asker’s own understanding, leaving room for misinterpretation, puppets, institutional staging, and human hands behind apparent divinity.",
      ],
    },
    tgs: {
      kicker: "Economic Institution",
      title: "True Goods Society (TGS)",
      paragraphs: [
        "Founded by merchants to protect trade routes (“camels from foxes”), the True Goods Society grows into the world’s premier coordinator of specialists, routes, and contracted questions. Its stated horizon is the Ultimate Sight: enough knowledge and abundance to free humanity from involuntary labor.",
        "Its structural paradox drives much of the novel: perpetual progress demands constant sacrifice, discipline, and deferred happiness, meaning the Society may never allow humanity to actually arrive at the freedom it promises.",
      ],
    },
    voice: {
      kicker: "Old Authority & Statecraft",
      title: "The Voice & The Court of Card",
      paragraphs: [
        "Predating the Tent, the Voice began as an imperial religious and administrative order placing Guidances beside local rulers. Once prophecy weakens conventional armies, because surprise, logistics, and secrets can all be queried, the Voice struggles to preserve authority through access, law, and moral framing.",
        "Meanwhile, the Court of Card adjudicates disputes between buyers and contracted askers who sell their once-in-a-decade opportunity, exposing the impossibility of verifying an unspoken question or a personalized answer.",
      ],
    },
    lands: {
      kicker: "World Geography",
      title: "Fallspray, Silversand & The Table Sea",
      paragraphs: [
        "Fallspray is a kingdom built around an immense falling and ascending water phenomenon where mist rises like clouds, later scarred by the Triple Years Drought. Beyond it lies Silversand, a reflective desert targeted by Hagon and Edal’s atmospheric “path above,” and Autumnpole, famed for purple apples and the Leaf King.",
        "At the eastern edge stretches the nearly waveless Table Sea, where gravity weakens, air thins, and the horizon refuses ordinary curvature, forming a laboratory for mathematicians studying eclipses, cosmic rays, and the physics of value.",
      ],
    },
    pink: {
      kicker: "Monetary Speculation",
      title: "Pink & Time-Lock Matter",
      paragraphs: [
        "When prophecy makes discovering new gold mines, or even alchemical gold, inevitable, gold collapses as a store of value. The Three Fruits (Tomato, Grape, and Strawberry) debate how to build a currency that survives total knowledge of its own origin.",
        "The answer is Pink: time-lock matter engineered to resist alteration until scheduled divisions. Yet even the perfect anti-alchemy currency reveals a dark institutional truth. Power does not merely solve crises. It stages the crisis after the solution is ready.",
      ],
    },
    colorful: {
      kicker: "Philosophical Counterpoint",
      title: "Colorful Questions",
      paragraphs: [
        "Against merchants and rulers who weaponize prophecy for leverage, Strawberry dreams of “colorful questions,” spending a once-in-a-decade card on beauty, memory, unseen colors, or tenderness no ordinary science would ever chase.",
        "Even this ideal refuses easy sentimentality: if authorities encourage citizens to spend their rare opportunities on harmless private beauty, romance itself becomes a political safety valve that leaves power unchallenged.",
      ],
    },
  };

  /* ------------------------------------------------------------------------
     2. Story Excerpt Reader Data (loaded from www-chapters.js)
     ------------------------------------------------------------------------ */
  const DEFAULT_EXCERPTS = window.WWW_EXCERPTS || {
    ch1: {
      title: "Chapter One: Where Winter Whispered",
      meta: "Full chapter",
      paragraphs: [],
    },
    ch2: {
      title: "Chapter Two: Garden Path",
      meta: "Full chapter + Behind the Fairytale",
      paragraphs: [],
    },
  };

  const ATLAS_ENTRIES = JSON.parse(JSON.stringify(DEFAULT_ATLAS));
  const EXCERPTS = JSON.parse(JSON.stringify(DEFAULT_EXCERPTS));

  let activeAtlasKey = "tent";
  let activeExcerptKey = "ch1";
  let isEditing = false;

  const atlasTabs = document.querySelectorAll("[data-atlas]");
  const atlasEntryEl = document.getElementById("atlas-entry");

  const excerptTabs = document.querySelectorAll("[data-excerpt]");
  const readerBodyEl = document.getElementById("reader-body");
  const readerScrollEl = document.getElementById("reader-scroll");
  const readerProgressBar = document.getElementById("reader-progress-bar");
  const readerScrollHint = document.getElementById("reader-scroll-hint");

  function syncDynamicAtlasEdits() {
    if (!atlasEntryEl || !ATLAS_ENTRIES[activeAtlasKey]) return;
    const kickerEl = atlasEntryEl.querySelector(".atlas-entry-kicker");
    const titleEl = atlasEntryEl.querySelector("h4");
    const bodyEl = atlasEntryEl.querySelector(".atlas-entry-paragraphs");
    if (kickerEl) ATLAS_ENTRIES[activeAtlasKey].kicker = kickerEl.innerText.trim();
    if (titleEl) ATLAS_ENTRIES[activeAtlasKey].title = titleEl.innerText.trim();
    if (bodyEl) {
      const paras = Array.from(bodyEl.querySelectorAll("p"))
        .map((p) => p.innerText.trim())
        .filter(Boolean);
      if (paras.length) {
        ATLAS_ENTRIES[activeAtlasKey].paragraphs = paras;
      } else {
        const split = bodyEl.innerText
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (split.length) ATLAS_ENTRIES[activeAtlasKey].paragraphs = split;
      }
    }
  }

  function syncDynamicExcerptEdits() {
    if (!readerBodyEl || !EXCERPTS[activeExcerptKey]) return;
    const titleEl = readerBodyEl.querySelector(".reader-chapter-title");
    const metaEl = readerBodyEl.querySelector(".reader-chapter-meta");
    const proseEl = readerBodyEl.querySelector(".reader-prose");
    if (titleEl) EXCERPTS[activeExcerptKey].title = titleEl.textContent.trim();
    if (metaEl) EXCERPTS[activeExcerptKey].meta = metaEl.textContent.trim();
    if (proseEl) {
      const blocks = Array.from(proseEl.querySelectorAll("p, div, h4.reader-subheading"))
        .map((el) => {
          if (el.matches("h4.reader-subheading")) {
            const t = el.textContent.trim();
            return t ? `__SUBHEADING__:${t}` : "";
          }
          let out = "";
          el.childNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE && node.classList && node.classList.contains("card-voice")) {
              out += `[[CARD]]${node.textContent}[[/CARD]]`;
            } else {
              out += node.textContent || "";
            }
          });
          return out.trim();
        })
        .filter(Boolean);
      if (blocks.length) {
        EXCERPTS[activeExcerptKey].paragraphs = blocks;
      } else {
        const rawLines = proseEl.innerText
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (rawLines.length) EXCERPTS[activeExcerptKey].paragraphs = rawLines;
      }
    }
  }

  function applyEditableFlag(el, enabled) {
    if (!el) return;
    el.setAttribute("data-editable", "true");
    el.setAttribute("contenteditable", enabled ? "true" : "false");
    if (enabled) el.setAttribute("spellcheck", "true");
  }

  function renderAtlas(key) {
    activeAtlasKey = key;
    const entry = ATLAS_ENTRIES[key];
    if (!entry || !atlasEntryEl) return;
    atlasEntryEl.innerHTML = `
      <div class="atlas-entry-kicker"></div>
      <h4></h4>
      <div class="atlas-entry-paragraphs"></div>
    `;
    const kickerEl = atlasEntryEl.querySelector(".atlas-entry-kicker");
    const titleEl = atlasEntryEl.querySelector("h4");
    const bodyEl = atlasEntryEl.querySelector(".atlas-entry-paragraphs");
    kickerEl.textContent = entry.kicker;
    titleEl.textContent = entry.title;
    entry.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      bodyEl.appendChild(p);
    });
    applyEditableFlag(kickerEl, isEditing);
    applyEditableFlag(titleEl, isEditing);
    applyEditableFlag(bodyEl, isEditing);
  }

  atlasTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      if (isEditing) syncDynamicAtlasEdits();
      const key = tab.getAttribute("data-atlas");
      atlasTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderAtlas(key);
    });
  });

  function updateReaderProgress() {
    if (!readerScrollEl || !readerProgressBar) return;
    const maxScroll = readerScrollEl.scrollHeight - readerScrollEl.clientHeight;
    if (maxScroll <= 4) {
      readerProgressBar.style.width = "100%";
      if (readerScrollHint) readerScrollHint.textContent = "Scrollable chapter view";
      return;
    }
    const pct = Math.min(100, Math.max(0, Math.round((readerScrollEl.scrollTop / maxScroll) * 100)));
    readerProgressBar.style.width = `${pct}%`;
    if (readerScrollHint) readerScrollHint.textContent = `Reading progress: ${pct}%`;
  }

  function renderExcerpt(key) {
    activeExcerptKey = key;
    const data = EXCERPTS[key];
    if (!data || !readerBodyEl) return;
    readerBodyEl.innerHTML = `
      <h3 class="reader-chapter-title"></h3>
      <p class="reader-chapter-meta"></p>
      <div class="reader-prose"></div>
    `;
    const titleEl = readerBodyEl.querySelector(".reader-chapter-title");
    const metaEl = readerBodyEl.querySelector(".reader-chapter-meta");
    const proseEl = readerBodyEl.querySelector(".reader-prose");
    titleEl.textContent = data.title;
    metaEl.textContent = data.meta;
    data.paragraphs.forEach((text) => {
      if (text.startsWith("__SUBHEADING__:")) {
        const h4 = document.createElement("h4");
        h4.className = "reader-subheading";
        h4.textContent = text.slice("__SUBHEADING__:".length).trim();
        proseEl.appendChild(h4);
      } else {
        const p = document.createElement("p");
        if (text.includes("[[CARD]]")) {
          const parts = text.split(/(\[\[CARD\]\][\s\S]*?\[\[\/CARD\]\])/g);
          parts.forEach((part) => {
            if (part.startsWith("[[CARD]]") && part.endsWith("[[/CARD]]")) {
              const em = document.createElement("em");
              em.className = "card-voice";
              em.textContent = part.slice(8, -9);
              p.appendChild(em);
            } else if (part) {
              p.appendChild(document.createTextNode(part));
            }
          });
        } else {
          p.textContent = text;
        }
        proseEl.appendChild(p);
      }
    });
    applyEditableFlag(titleEl, isEditing);
    applyEditableFlag(metaEl, isEditing);
    applyEditableFlag(proseEl, isEditing);

    if (readerScrollEl) {
      readerScrollEl.scrollTop = 0;
      requestAnimationFrame(updateReaderProgress);
    }
  }

  if (readerScrollEl) {
    readerScrollEl.addEventListener("scroll", updateReaderProgress, { passive: true });
    window.addEventListener("resize", updateReaderProgress);
  }

  excerptTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      if (isEditing) syncDynamicExcerptEdits();
      const key = tab.getAttribute("data-excerpt");
      excerptTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderExcerpt(key);
    });
  });

  /* ------------------------------------------------------------------------
     3. Lightbox Image Zoom & Multi-Page Document Reader
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxViewport = document.getElementById("lightbox-viewport");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxToolbar = document.getElementById("lightbox-toolbar");
  const lbPrevBtn = document.getElementById("lb-prev");
  const lbNextBtn = document.getElementById("lb-next");
  const lbPageIndicator = document.getElementById("lb-page-indicator");
  const lbZoomOut = document.getElementById("lb-zoom-out");
  const lbZoomIn = document.getElementById("lb-zoom-in");
  const lbDownload = document.getElementById("lb-download");
  const lbSizeBtns = Array.from(document.querySelectorAll("[data-lb-size]"));

  const DOC_SPECS = {
    play: {
      title: "Original Play Script — The Choice",
      total: 6,
      pdfUrl: "assets/the-choice-original-play.pdf",
      pageSrc: (n) => `assets/choice-play/page-${n}.jpg`,
    },
    "timeline-pdf": {
      title: "My Adaptation: The Timeline",
      total: 20,
      pdfUrl: "assets/the-choice-timeline-nyt.pdf?v=2",
      pageSrc: (n) => `assets/choice-timeline-pdf/page-${String(n).padStart(2, "0")}.jpg`,
    },
  };

  const LB_SIZES = ["fit", "100", "125", "150", "175"];
  let lbActiveDoc = null;
  let lbDocPage = 1;
  let lbSizeIdx = 2; // Default to 125% (zoomed & easy to read)
  let lbOnPageChange = null;

  function applyLightboxSize() {
    if (!lightbox) return;
    LB_SIZES.forEach((s) => lightbox.classList.remove(`is-size-${s}`));
    const cur = LB_SIZES[lbSizeIdx] || "125";
    lightbox.classList.add(`is-size-${cur}`);
    lbSizeBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-lb-size") === cur);
    });
    if (lbZoomOut) lbZoomOut.disabled = lbSizeIdx <= 0;
    if (lbZoomIn) lbZoomIn.disabled = lbSizeIdx >= LB_SIZES.length - 1;
  }

  function renderDocLightboxPage() {
    if (!lbActiveDoc || !DOC_SPECS[lbActiveDoc]) return;
    const spec = DOC_SPECS[lbActiveDoc];
    lbDocPage = Math.max(1, Math.min(spec.total, lbDocPage));
    const src = spec.pageSrc(lbDocPage);
    if (lightboxImg) {
      lightboxImg.src = src;
      lightboxImg.alt = `${spec.title} — Page ${lbDocPage} of ${spec.total}`;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = `${spec.title} — Page ${lbDocPage} of ${spec.total}`;
    }
    if (lbPageIndicator) {
      lbPageIndicator.textContent = `Page ${lbDocPage} / ${spec.total}`;
    }
    if (lbPrevBtn) lbPrevBtn.disabled = lbDocPage <= 1;
    if (lbNextBtn) lbNextBtn.disabled = lbDocPage >= spec.total;
    if (lbDownload) lbDownload.href = spec.pdfUrl;
    if (lightboxViewport) lightboxViewport.scrollTop = 0;
    if (typeof lbOnPageChange === "function") lbOnPageChange(lbActiveDoc, lbDocPage);
  }

  function fitLightboxPhoto() {
    if (!lightbox || !lightboxImg) return;
    if (lbActiveDoc || !lightbox.classList.contains("is-open")) {
      lightboxImg.style.width = "";
      lightboxImg.style.height = "";
      return;
    }
    const natW = lightboxImg.naturalWidth;
    const natH = lightboxImg.naturalHeight;
    if (!natW || !natH) return;
    const maxW = Math.min(1120, window.innerWidth * 0.9);
    const maxH = window.innerHeight * 0.78;
    const scale = Math.min(maxW / natW, maxH / natH, 1.15);
    lightboxImg.style.width = `${Math.round(natW * scale)}px`;
    lightboxImg.style.height = `${Math.round(natH * scale)}px`;
  }

  if (lightboxImg) {
    lightboxImg.addEventListener("load", fitLightboxPhoto);
  }
  window.addEventListener("resize", fitLightboxPhoto);

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lbActiveDoc = null;
    lightbox.classList.remove("is-doc-mode");
    LB_SIZES.forEach((s) => lightbox.classList.remove(`is-size-${s}`));
    if (lightboxToolbar) lightboxToolbar.setAttribute("hidden", "");
    lightboxImg.style.width = "";
    lightboxImg.style.height = "";
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Expanded project visual";
    lightboxCaption.textContent = caption || "";
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    if (lightboxImg.complete && lightboxImg.naturalWidth) {
      fitLightboxPhoto();
    }
  }

  function openDocLightbox(docKey, startPage = 1) {
    if (!lightbox || !DOC_SPECS[docKey]) return;
    lbActiveDoc = docKey;
    lbDocPage = startPage;
    if (lightboxImg) {
      lightboxImg.style.width = "";
      lightboxImg.style.height = "";
    }
    lightbox.classList.add("is-doc-mode");
    if (lightboxToolbar) lightboxToolbar.removeAttribute("hidden");
    applyLightboxSize();
    renderDocLightboxPage();
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open", "is-doc-mode");
    if (lightboxToolbar) lightboxToolbar.setAttribute("hidden", "");
    if (lightboxImg) {
      lightboxImg.style.width = "";
      lightboxImg.style.height = "";
    }
    lbActiveDoc = null;
    document.body.style.overflow = "";
  }

  if (lbPrevBtn) {
    lbPrevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (lbActiveDoc && lbDocPage > 1) {
        lbDocPage -= 1;
        renderDocLightboxPage();
      }
    });
  }

  if (lbNextBtn) {
    lbNextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (lbActiveDoc && lbDocPage < DOC_SPECS[lbActiveDoc].total) {
        lbDocPage += 1;
        renderDocLightboxPage();
      }
    });
  }

  if (lbZoomOut) {
    lbZoomOut.addEventListener("click", (e) => {
      e.stopPropagation();
      if (lbSizeIdx > 0) {
        lbSizeIdx -= 1;
        applyLightboxSize();
      }
    });
  }

  if (lbZoomIn) {
    lbZoomIn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (lbSizeIdx < LB_SIZES.length - 1) {
        lbSizeIdx += 1;
        applyLightboxSize();
      }
    });
  }

  lbSizeBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = LB_SIZES.indexOf(btn.getAttribute("data-lb-size"));
      if (idx >= 0) {
        lbSizeIdx = idx;
        applyLightboxSize();
      }
    });
  });

  const infoModal = document.getElementById("info-modal");
  const infoModalClose = document.getElementById("info-modal-close");

  function openInfoModal() {
    if (!infoModal) return;
    infoModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeInfoModal() {
    if (!infoModal || infoModal.hidden) return;
    infoModal.hidden = true;
    document.body.style.overflow = "";
  }

  if (infoModalClose) infoModalClose.addEventListener("click", closeInfoModal);
  if (infoModal) {
    infoModal.addEventListener("click", (e) => {
      if (e.target === infoModal) closeInfoModal();
    });
  }

  document.addEventListener("click", (e) => {
    if (isEditing) return;
    const infoEl = e.target && e.target.closest ? e.target.closest("[data-info-modal]") : null;
    if (infoEl) {
      openInfoModal();
      return;
    }
    const el = e.target && e.target.closest ? e.target.closest("[data-lightbox-src]") : null;
    if (!el) return;
    const src = el.getAttribute("data-lightbox-src");
    const caption = el.getAttribute("data-lightbox-caption") || "";
    if (src) openLightbox(src, caption);
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === lightboxViewport) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && infoModal && !infoModal.hidden) {
      closeInfoModal();
      return;
    }
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      closeLightbox();
    } else if (lbActiveDoc && e.key === "ArrowLeft" && lbDocPage > 1) {
      e.preventDefault();
      lbDocPage -= 1;
      renderDocLightboxPage();
    } else if (lbActiveDoc && e.key === "ArrowRight" && lbDocPage < DOC_SPECS[lbActiveDoc].total) {
      e.preventDefault();
      lbDocPage += 1;
      renderDocLightboxPage();
    }
  });

  /* ------------------------------------------------------------------------
     4. Stage Pills Active Sync (Auto Scroll-Spy) & Scroll Reveal
     ------------------------------------------------------------------------ */
  const stagePills = Array.from(document.querySelectorAll(".stage-pill"));
  const stageTargets = stagePills
    .map((pill) => {
      const href = pill.getAttribute("href") || "";
      const id = href.startsWith("#") ? href.slice(1) : "";
      const el = id ? document.getElementById(id) : null;
      return el ? { pill, el } : null;
    })
    .filter(Boolean);

  function setActiveStagePill(targetPill) {
    stagePills.forEach((p) => p.classList.toggle("is-active", p === targetPill));
  }

  function syncStagePillsOnScroll() {
    if (!stageTargets.length) return;
    const fwSection = document.getElementById("fragile-world");
    if (fwSection && !fwSection.classList.contains("is-active")) return;
    const triggerY = 240;
    let current = stageTargets[0].pill;
    for (let i = 0; i < stageTargets.length; i++) {
      const rect = stageTargets[i].el.getBoundingClientRect();
      if (rect.top <= triggerY) {
        current = stageTargets[i].pill;
      }
    }
    setActiveStagePill(current);
  }

  stagePills.forEach((pill) => {
    pill.addEventListener("click", (e) => {
      if (isEditing) {
        e.preventDefault();
        return;
      }
      setActiveStagePill(pill);
    });
  });

  window.addEventListener("scroll", syncStagePillsOnScroll, { passive: true });
  window.addEventListener("resize", syncStagePillsOnScroll);

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     5. Inline Text Editing + Persistence (content-overrides.json)
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = "wuwei_portfolio_overrides_v13";
  const EDITABLE_SELECTOR = [
    "main h1",
    "main h2",
    "main h3",
    "main h4",
    "main p",
    "main blockquote",
    "main figcaption",
    ".fact-num",
    ".fact-label",
    ".www-stat strong",
    ".www-stat span",
    ".experiment-label",
    ".stage-tag",
    ".stage-pill",
    ".stage-highlights li",
    ".chapter-item strong",
    ".chapter-item > div > span",
    ".pill",
    ".pillar-num",
    ".showcase-kicker",
    ".showcase-arrow",
    ".showcase-note span",
    ".branch-dir",
    ".topic-back",
    ".download-slot strong",
    ".download-slot span",
    ".download-badge",
    ".badge-pill",
    ".easter-egg-copy strong",
    ".easter-egg-copy span",
    ".easter-egg-badge",
    ".easter-egg-list li",
    ".easter-egg-download strong",
    ".easter-egg-download span",
    ".easter-egg-dl-btn",
    ".reader-bar-title",
    ".media-caption-float",
    ".btn",
    ".footer-note",
  ].join(", ");

  const staticEditableEls = Array.from(document.querySelectorAll(EDITABLE_SELECTOR)).filter(
    (el) => !el.closest("#atlas-entry") && !el.closest("#reader-body") && !el.closest(".reader-footer") && !el.closest("#ai-reader") && !el.closest("#ai-scope-zoom") && !el.closest(".reel-bar")
  );

  const claimedEditIds = new Set(
    staticEditableEls.map((el) => el.getAttribute("data-edit-id")).filter(Boolean)
  );
  const initialDomSnapshots = {};
  staticEditableEls.forEach((el, idx) => {
    // Prefer permanent named data-edit-id so reordering or adding cards never shifts saved user edits
    const explicit = el.getAttribute("data-edit-id");
    let key = explicit || `el-${idx}`;
    if (!explicit && claimedEditIds.has(key)) {
      key = `auto-${idx}`;
      if (claimedEditIds.has(key)) {
        key = `auto-slot-${idx}`;
      }
    }
    el.setAttribute("data-edit-key", key);
    el.setAttribute("data-editable", "true");
    initialDomSnapshots[key] = el.innerHTML;
  });

  function ensureInlinePhotoTriggers() {
    const wwwIntro = document.querySelector('[data-edit-key="auto-22"]');
    if (wwwIntro && !wwwIntro.querySelector('.inline-photo-trigger') && /academic research class/i.test(wwwIntro.innerHTML)) {
      wwwIntro.innerHTML = wwwIntro.innerHTML.replace(
        /(academic research class)/i,
        '<span class="inline-photo-trigger" data-lightbox-src="assets/wuwei-www-research-class.jpg?v=2" data-lightbox-caption="Academic Research Class · Into Creative Writing">$1</span>'
      );
    }
    const fwStudio = document.querySelector('[data-edit-key="el-124"]');
    if (fwStudio && !fwStudio.querySelector('.inline-info-trigger') && /Chengdu New Flying Technology Group/i.test(fwStudio.innerHTML)) {
      fwStudio.innerHTML = fwStudio.innerHTML.replace(
        /(Chengdu New Flying Technology Group\s*\(成都新飞翔科技集团有限公司\)|Chengdu New Flying Technology Group)/i,
        '<span class="inline-info-trigger" data-info-modal="new-flying">$1</span>'
      );
    }
  }

  function applyOverrides(data) {
    if (!data || typeof data !== "object") return;
    if (data.dom && typeof data.dom === "object") {
      staticEditableEls.forEach((el) => {
        const key = el.getAttribute("data-edit-key");
        if (key && Object.prototype.hasOwnProperty.call(data.dom, key)) {
          el.innerHTML = data.dom[key];
        }
      });
    }
    ensureInlinePhotoTriggers();
    if (data.atlas && typeof data.atlas === "object") {
      Object.keys(data.atlas).forEach((k) => {
        if (ATLAS_ENTRIES[k]) ATLAS_ENTRIES[k] = data.atlas[k];
      });
    }
    if (data.excerpts && typeof data.excerpts === "object") {
      Object.keys(data.excerpts).forEach((k) => {
        if (EXCERPTS[k]) EXCERPTS[k] = data.excerpts[k];
      });
    }
  }

  function collectOverrides() {
    syncDynamicAtlasEdits();
    syncDynamicExcerptEdits();
    const dom = {};
    staticEditableEls.forEach((el) => {
      const key = el.getAttribute("data-edit-key");
      if (key && el.innerHTML !== initialDomSnapshots[key]) {
        dom[key] = el.innerHTML;
      }
    });
    const atlas = {};
    Object.keys(ATLAS_ENTRIES).forEach((k) => {
      if (JSON.stringify(ATLAS_ENTRIES[k]) !== JSON.stringify(DEFAULT_ATLAS[k])) {
        atlas[k] = ATLAS_ENTRIES[k];
      }
    });
    const excerpts = {};
    Object.keys(EXCERPTS).forEach((k) => {
      if (JSON.stringify(EXCERPTS[k]) !== JSON.stringify(DEFAULT_EXCERPTS[k])) {
        excerpts[k] = EXCERPTS[k];
      }
    });
    return { dom, atlas, excerpts };
  }

  async function loadInitialContent() {
    let loaded = null;
    try {
      const res = await fetch(`content-overrides.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) loaded = await res.json();
    } catch (_) {
      // Fallback to localStorage if opened directly via file://
    }
    if (!loaded || (!Object.keys(loaded.dom || {}).length && !Object.keys(loaded.atlas || {}).length && !Object.keys(loaded.excerpts || {}).length)) {
      try {
        const localRaw = localStorage.getItem(STORAGE_KEY);
        if (localRaw) loaded = JSON.parse(localRaw);
      } catch (_) {}
    } else {
      // Recover any Training Its AI edits saved in localStorage that missed server merge
      try {
        const localRaw = localStorage.getItem(STORAGE_KEY);
        if (localRaw) {
          const localData = JSON.parse(localRaw);
          const recoveredDom = {};
          if (localData && localData.dom) {
            Object.keys(localData.dom).forEach((k) => {
              if (/^perm-(9[4-9]|10[0-9]|110)$/.test(k) && !Object.prototype.hasOwnProperty.call(loaded.dom || {}, k)) {
                loaded.dom[k] = localData.dom[k];
                recoveredDom[k] = localData.dom[k];
              }
            });
          }
          if (Object.keys(recoveredDom).length > 0 && isLocalEnv) {
            fetch("/api/save-content", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ mode: "merge", dom: recoveredDom }),
            }).catch(() => {});
          }
        }
      } catch (_) {}
    }
    if (loaded) applyOverrides(loaded);
    renderAtlas(activeAtlasKey);
    renderExcerpt(activeExcerptKey);
    if (typeof refreshAiReader === "function") refreshAiReader(true);
  }

  const isLocalEnv =
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "localhost" ||
    window.location.protocol === "file:" ||
    new URLSearchParams(window.location.search).get("edit") === "1";

  function setEditingMode(enabled) {
    isEditing = enabled;
    document.body.classList.toggle("is-editing", enabled);
    staticEditableEls.forEach((el) => {
      el.setAttribute("contenteditable", enabled ? "true" : "false");
      if (enabled) el.setAttribute("spellcheck", "true");
    });
    renderAtlas(activeAtlasKey);
    renderExcerpt(activeExcerptKey);
    if (typeof refreshAiReader === "function") refreshAiReader(false);

    const toggleBtn = document.getElementById("editor-toggle-btn");
    const saveBtn = document.getElementById("editor-save-btn");
    const undoBtn = document.getElementById("editor-undo-btn");
    const resetBtn = document.getElementById("editor-reset-btn");
    const statusEl = document.getElementById("editor-status");
    if (toggleBtn) toggleBtn.textContent = enabled ? "Done" : "Edit Text";
    if (saveBtn) saveBtn.hidden = !enabled;
    if (undoBtn) undoBtn.hidden = !enabled;
    if (resetBtn) resetBtn.hidden = !enabled;
    if (statusEl) statusEl.textContent = enabled ? "Click any text to edit" : "";
    if (enabled && typeof window.__wuweiSyncUndo === "function") {
      window.__wuweiSyncUndo(true);
    }
  }

  // Prevent anchor navigation while clicking inside editable hero cards
  document.addEventListener("click", (e) => {
    if (!isEditing) return;
    const anchor = e.target.closest("a");
    if (anchor && anchor.querySelector('[data-editable="true"]')) {
      e.preventDefault();
    }
  });

  function mountEditorDock() {
    if (document.getElementById("editor-dock")) return;
    const dock = document.createElement("div");
    dock.id = "editor-dock";
    dock.className = "editor-dock";
    dock.innerHTML = `
      <span class="editor-dock-status" id="editor-status"></span>
      <button type="button" class="editor-dock-btn editor-dock-btn--save" id="editor-save-btn" hidden>Save Changes</button>
      <button type="button" class="editor-dock-btn" id="editor-undo-btn" hidden disabled>Undo Last</button>
      <button type="button" class="editor-dock-btn" id="editor-reset-btn" hidden>Reset</button>
      <button type="button" class="editor-dock-btn editor-dock-btn--primary" id="editor-toggle-btn">Edit Text</button>
    `;
    document.body.appendChild(dock);

    const toggleBtn = document.getElementById("editor-toggle-btn");
    const saveBtn = document.getElementById("editor-save-btn");
    const undoBtn = document.getElementById("editor-undo-btn");
    const resetBtn = document.getElementById("editor-reset-btn");
    const statusEl = document.getElementById("editor-status");

    const MAX_UNDO_STEPS = 40;
    const undoStack = [];
    let lastSavedState = null;
    const touchedDomKeys = new Set();
    const touchedAtlasKeys = new Set();
    const touchedExcerptKeys = new Set();

    function updateUndoButtonState(hasPendingInput = false) {
      if (!undoBtn) return;
      const canUndo = undoStack.length > 0 || hasPendingInput;
      undoBtn.disabled = !canUndo;
    }

    window.__wuweiSyncUndo = (initIfEmpty) => {
      if (initIfEmpty && lastSavedState === null) {
        lastSavedState = JSON.stringify(collectOverrides());
      }
      updateUndoButtonState(false);
    };
    window.__wuweiMarkDomKey = (k) => {
      if (k) touchedDomKeys.add(k);
    };

    function restoreOverridesSnapshot(snapshotJson) {
      let data = { dom: {}, atlas: {}, excerpts: {} };
      try {
        data = JSON.parse(snapshotJson) || data;
      } catch (_) {}

      staticEditableEls.forEach((el) => {
        const key = el.getAttribute("data-edit-key");
        if (key && Object.prototype.hasOwnProperty.call(initialDomSnapshots, key)) {
          el.innerHTML = initialDomSnapshots[key];
        }
      });
      Object.keys(DEFAULT_ATLAS).forEach((k) => {
        ATLAS_ENTRIES[k] = JSON.parse(JSON.stringify(DEFAULT_ATLAS[k]));
      });
      Object.keys(DEFAULT_EXCERPTS).forEach((k) => {
        EXCERPTS[k] = JSON.parse(JSON.stringify(DEFAULT_EXCERPTS[k]));
      });

      applyOverrides(data);
      renderAtlas(activeAtlasKey);
      renderExcerpt(activeExcerptKey);
      if (typeof refreshAiReader === "function") refreshAiReader(false);
    }

    toggleBtn.addEventListener("click", () => {
      if (isEditing) {
        syncDynamicAtlasEdits();
        syncDynamicExcerptEdits();
      }
      setEditingMode(!isEditing);
    });

    async function persistOverrides(silent = false, recordHistory = true, forceFull = false) {
      const payload = collectOverrides();
      const currentState = JSON.stringify(payload);
      if (recordHistory) {
        if (lastSavedState !== null && currentState !== lastSavedState) {
          undoStack.push(lastSavedState);
          if (undoStack.length > MAX_UNDO_STEPS) undoStack.shift();
        }
        lastSavedState = currentState;
      }
      updateUndoButtonState(false);

      try {
        localStorage.setItem(STORAGE_KEY, currentState);
      } catch (_) {}

      let bodyToSend;
      if (forceFull) {
        bodyToSend = JSON.stringify({ mode: "replace", ...payload });
      } else {
        const deltaDom = {};
        touchedDomKeys.forEach((k) => {
          deltaDom[k] = Object.prototype.hasOwnProperty.call(payload.dom, k) ? payload.dom[k] : null;
        });
        const deltaAtlas = {};
        touchedAtlasKeys.forEach((k) => {
          deltaAtlas[k] = Object.prototype.hasOwnProperty.call(payload.atlas, k) ? payload.atlas[k] : null;
        });
        const deltaExcerpts = {};
        touchedExcerptKeys.forEach((k) => {
          deltaExcerpts[k] = Object.prototype.hasOwnProperty.call(payload.excerpts, k) ? payload.excerpts[k] : null;
        });
        bodyToSend = JSON.stringify({
          mode: "merge",
          dom: deltaDom,
          atlas: deltaAtlas,
          excerpts: deltaExcerpts,
        });
      }

      if (!silent) statusEl.textContent = "Saving...";
      try {
        const res = await fetch("/api/save-content", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: bodyToSend,
        });
        if (res.ok) {
          touchedDomKeys.clear();
          touchedAtlasKeys.clear();
          touchedExcerptKeys.clear();
          statusEl.textContent = silent ? "Auto-saved" : "Saved to website files!";
          setTimeout(() => {
            if (isEditing) statusEl.textContent = "Click any text to edit";
          }, 2200);
          return true;
        }
      } catch (_) {}
      return false;
    }

    let autoSaveTimer = null;
    document.addEventListener("input", (e) => {
      if (!isEditing) return;
      const editable = e.target && e.target.closest ? e.target.closest('[data-editable="true"]') : null;
      if (!editable) return;
      const key = editable.getAttribute("data-edit-key");
      if (key) {
        touchedDomKeys.add(key);
      } else if (editable.closest("#atlas-entry")) {
        touchedAtlasKeys.add(activeAtlasKey);
      } else if (editable.closest("#reader-body")) {
        touchedExcerptKeys.add(activeExcerptKey);
      }
      if (lastSavedState === null) {
        lastSavedState = JSON.stringify(collectOverrides());
      }
      updateUndoButtonState(true);
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(() => {
        persistOverrides(true, true, false);
      }, 900);
    });

    document.addEventListener("focusout", (e) => {
      if (!isEditing) return;
      if (!e.target || !e.target.closest || !e.target.closest('[data-editable="true"]')) return;
      if (e.relatedTarget === undoBtn) return;
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = null;
        persistOverrides(true, true, false);
      }
    });

    undoBtn.addEventListener("click", async () => {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;

      const currentState = JSON.stringify(collectOverrides());
      let targetState = null;

      if (lastSavedState !== null && currentState !== lastSavedState) {
        targetState = lastSavedState;
      } else if (undoStack.length > 0) {
        targetState = undoStack.pop();
        lastSavedState = targetState;
      }

      if (targetState === null) {
        updateUndoButtonState(false);
        return;
      }

      // Mark any keys that differ between current and target as touched so merge updates only them
      try {
        const curObj = JSON.parse(currentState);
        const tgtObj = JSON.parse(targetState);
        new Set([...Object.keys(curObj.dom || {}), ...Object.keys(tgtObj.dom || {})]).forEach((k) => {
          if ((curObj.dom || {})[k] !== (tgtObj.dom || {})[k]) touchedDomKeys.add(k);
        });
        new Set([...Object.keys(curObj.atlas || {}), ...Object.keys(tgtObj.atlas || {})]).forEach((k) => {
          if (JSON.stringify((curObj.atlas || {})[k]) !== JSON.stringify((tgtObj.atlas || {})[k])) touchedAtlasKeys.add(k);
        });
        new Set([...Object.keys(curObj.excerpts || {}), ...Object.keys(tgtObj.excerpts || {})]).forEach((k) => {
          if (JSON.stringify((curObj.excerpts || {})[k]) !== JSON.stringify((tgtObj.excerpts || {})[k])) touchedExcerptKeys.add(k);
        });
      } catch (_) {}

      restoreOverridesSnapshot(targetState);
      updateUndoButtonState(false);

      await persistOverrides(true, false, false);
      statusEl.textContent = "Undid last change";
      setTimeout(() => {
        if (isEditing) statusEl.textContent = "Click any text to edit";
      }, 2200);
    });

    saveBtn.addEventListener("click", async () => {
      clearTimeout(autoSaveTimer);
      const ok = await persistOverrides(false);
      if (ok) return;

      // Fallback when opened via file:// without local server: download JSON file
      const payload = collectOverrides();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "content-overrides.json";
      a.click();
      URL.revokeObjectURL(url);
      statusEl.textContent = "Saved locally & downloaded JSON";
    });

    resetBtn.addEventListener("click", async () => {
      if (!window.confirm("Reset all your custom text edits back to the original text?")) return;
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      try {
        await fetch("/api/save-content", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "reset", dom: {}, atlas: {}, excerpts: {} }),
        });
      } catch (_) {}
      window.location.reload();
    });
  }

  if (isLocalEnv) {
    mountEditorDock();
  }

  // Hidden keyboard shortcut (Ctrl+Shift+E) works anytime
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "e") {
      e.preventDefault();
      mountEditorDock();
      setEditingMode(!isEditing);
    }
  });

  /* ------------------------------------------------------------------------
     6. Living Watercolor Motion for Where Winter Whispered
     ------------------------------------------------------------------------ */
  function initLivingWatercolor() {
    const canvas = document.getElementById("www-motion-canvas");
    const baseImg = document.getElementById("main-www-art");
    if (!canvas || !baseImg) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isVisible = true;
    let rafId = null;
    let lastTime = performance.now();
    let elapsed = Math.random() * 100; // randomized phase so every load feels unique

    // Soft rolling mist clouds across sky & tent ridge
    const mistWisps = [];
    // Soft snow-mist plumes drifting downward off the lower cliff abyss
    const cliffPlumes = [];
    // Painterly sideways snow flakes & fine wind streaks
    const snowFlakes = [];
    const windStreaks = [];

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function seedParticles() {
      mistWisps.length = 0;
      cliffPlumes.length = 0;
      snowFlakes.length = 0;
      windStreaks.length = 0;

      for (let i = 0; i < 9; i++) {
        const cool = i % 3 === 0;
        mistWisps.push({
          x: rand(-width * 0.3, width * 1.2),
          y: rand(height * 0.04, height * 0.62),
          rx: rand(width * 0.24, width * 0.46),
          ry: rand(height * 0.11, height * 0.22),
          vx: rand(6, 15),
          vyBase: rand(-1.4, 1.8),
          phase: rand(0, Math.PI * 2),
          freq: rand(0.18, 0.37),
          alpha: rand(0.08, 0.19),
          color: cool ? "182, 198, 218" : "244, 248, 253",
        });
      }

      for (let i = 0; i < 8; i++) {
        cliffPlumes.push({
          x: rand(width * 0.05, width * 0.95),
          y: rand(height * 0.46, height * 1.05),
          rx: rand(width * 0.08, width * 0.18),
          ry: rand(height * 0.14, height * 0.28),
          vx: rand(3, 9),
          vy: rand(10, 22),
          phase: rand(0, Math.PI * 2),
          maxAlpha: rand(0.08, 0.16),
        });
      }

      for (let i = 0; i < 58; i++) {
        const depth = Math.random(); // 0 = far/hazy, 1 = closer
        snowFlakes.push({
          x: rand(0, width),
          y: rand(0, height),
          r: 1.0 + depth * 2.4,
          vx: 16 + depth * 34 + rand(-4, 6),
          vy: 5 + depth * 12 + rand(-2, 3),
          alpha: 0.18 + depth * 0.38,
          wobbleAmp: rand(4, 12),
          wobbleFreq: rand(0.6, 1.5),
          phase: rand(0, Math.PI * 2),
        });
      }

      for (let i = 0; i < 16; i++) {
        windStreaks.push({
          x: rand(-width * 0.2, width * 1.1),
          y: rand(height * 0.05, height * 0.72),
          len: rand(18, 46),
          vx: rand(55, 110),
          vy: rand(14, 30),
          alpha: rand(0.14, 0.32),
          phase: rand(0, Math.PI * 2),
        });
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!snowFlakes.length) seedParticles();
    }

    function drawSoftEllipse(x, y, rx, ry, colorRgb, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      grad.addColorStop(0, `rgba(${colorRgb}, ${alpha})`);
      grad.addColorStop(0.55, `rgba(${colorRgb}, ${alpha * 0.42})`);
      grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (!isVisible || !width || !height) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Non-repeating organic breathing drift on the watercolor canvas itself
      const scale = 1.055 + Math.sin(elapsed * 0.11) * 0.015 + Math.cos(elapsed * 0.071) * 0.008;
      const tx = Math.sin(elapsed * 0.13) * 6.5 + Math.cos(elapsed * 0.083) * 3.2;
      const ty = Math.cos(elapsed * 0.107) * 4.2 + Math.sin(elapsed * 0.067) * 2.2;
      baseImg.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      // Organic mountain wind gusts (never loops visibly)
      const gust =
        0.78 +
        0.34 * Math.sin(elapsed * 0.27) +
        0.19 * Math.sin(elapsed * 0.61 + 1.4) +
        0.12 * Math.cos(elapsed * 0.13 + 0.6);

      ctx.clearRect(0, 0, width, height);

      // 1. Rolling misty watercolor clouds across sky & tent
      for (let i = 0; i < mistWisps.length; i++) {
        const m = mistWisps[i];
        m.x += m.vx * (0.7 + gust * 0.35) * dt;
        m.y += (m.vyBase + Math.sin(elapsed * m.freq + m.phase) * 2.2) * dt;
        if (m.x - m.rx > width + 30) {
          m.x = -m.rx - rand(10, 80);
          m.y = rand(height * 0.04, height * 0.62);
        }
        const pulse = m.alpha * (0.75 + 0.25 * Math.sin(elapsed * m.freq * 1.3 + m.phase));
        drawSoftEllipse(m.x, m.y, m.rx, m.ry, m.color, pulse);
      }

      // 2. Soft snow-mist plumes cascading off the lower blurred cliffs
      for (let i = 0; i < cliffPlumes.length; i++) {
        const p = cliffPlumes[i];
        p.x += p.vx * gust * dt;
        p.y += p.vy * dt;
        if (p.y - p.ry > height + 20) {
          p.y = rand(height * 0.44, height * 0.56);
          p.x = rand(width * 0.06, width * 0.9);
        }
        if (p.x - p.rx > width + 20) p.x = -p.rx;
        // Fade smoothly in near the ridge (~46%) and fade out toward bottom (~100%)
        const progress = Math.max(0, Math.min(1, (p.y - height * 0.44) / (height * 0.62)));
        const envelope = Math.sin(progress * Math.PI);
        drawSoftEllipse(p.x, p.y, p.rx, p.ry, "245, 249, 255", p.maxAlpha * envelope);
      }

      // 3. Soft sideways watercolor snow motes
      for (let i = 0; i < snowFlakes.length; i++) {
        const s = snowFlakes[i];
        s.x += s.vx * gust * dt;
        s.y += (s.vy + Math.sin(elapsed * s.wobbleFreq + s.phase) * s.wobbleAmp) * dt;
        if (s.x > width + 10) {
          s.x = -10;
          s.y = rand(-height * 0.15, height * 0.95);
        }
        if (s.y > height + 10) {
          s.y = -10;
          s.x = rand(-width * 0.15, width * 0.95);
        }
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.1);
        grad.addColorStop(0, `rgba(255, 255, 255, ${s.alpha})`);
        grad.addColorStop(0.6, `rgba(236, 243, 252, ${s.alpha * 0.4})`);
        grad.addColorStop(1, "rgba(236, 243, 252, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Windswept sideways watercolor snow streaks (strengthen subtly with gusts)
      ctx.lineCap = "round";
      for (let i = 0; i < windStreaks.length; i++) {
        const w = windStreaks[i];
        w.x += w.vx * gust * dt;
        w.y += w.vy * gust * dt;
        if (w.x - w.len > width + 20 || w.y - w.len > height + 20) {
          w.x = rand(-width * 0.25, width * 0.65);
          w.y = rand(-20, height * 0.6);
        }
        const streakAlpha = w.alpha * Math.max(0.25, Math.min(1.1, gust - 0.1)) * (0.65 + 0.35 * Math.sin(elapsed * 1.4 + w.phase));
        const dx = w.len * (0.85 + gust * 0.25);
        const dy = dx * 0.27;
        const grad = ctx.createLinearGradient(w.x, w.y, w.x + dx, w.y + dy);
        grad.addColorStop(0, "rgba(255, 255, 255, 0)");
        grad.addColorStop(0.5, `rgba(250, 253, 255, ${streakAlpha})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(w.x, w.y);
        ctx.lineTo(w.x + dx, w.y + dy);
        ctx.stroke();
      }
    }

    if ("IntersectionObserver" in window) {
      const visObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
          });
        },
        { threshold: 0.05 }
      );
      visObs.observe(canvas);
    }

    if ("ResizeObserver" in window) {
      const resizeObs = new ResizeObserver(resize);
      resizeObs.observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }

    resize();
    rafId = requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     7. Topic-Based View Switching & Easter Egg Toggle
     ------------------------------------------------------------------------ */
  const VALID_TOPICS = ["home", "fragile-world", "before-www"];
  const topicViews = document.querySelectorAll("[data-topic-view]");
  const topicNavLinks = document.querySelectorAll(".nav-links [data-topic-link]");

  function activateTopic(topicName, scrollTargetId, updateHash = true) {
    const target = VALID_TOPICS.includes(topicName) ? topicName : "home";

    topicViews.forEach((view) => {
      const active = view.getAttribute("data-topic-view") === target;
      view.classList.toggle("is-active", active);
      if (active) {
        view.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
      }
    });

    topicNavLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-topic-link") === target);
    });

    if (updateHash) {
      const nextHash = scrollTargetId ? `#${scrollTargetId}` : `#${target}`;
      if (window.location.hash !== nextHash) {
        history.pushState(null, "", nextHash);
      }
    }

    if (scrollTargetId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    // Trigger resize so the living watercolor canvas measures immediately when shown
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  }

  function resolveTopicFromHash() {
    const hash = (window.location.hash || "").replace(/^#/, "");
    if (!hash || hash === "top" || hash === "home") {
      activateTopic("home", null, false);
    } else if (hash === "about" || hash === "winter-whispered" || hash === "reader") {
      activateTopic("home", hash, false);
    } else if (hash === "fragile-world" || hash.startsWith("fw-stage-")) {
      activateTopic("fragile-world", hash.startsWith("fw-stage-") ? hash : null, false);
    } else if (hash === "before-www") {
      activateTopic("before-www", null, false);
    } else {
      activateTopic("home", null, false);
    }
  }

  document.querySelectorAll("[data-topic-link]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (isEditing && el.querySelector('[data-editable="true"]')) return;
      e.preventDefault();
      const topic = el.getAttribute("data-topic-link");
      const scrollTarget = el.getAttribute("data-scroll-target");
      activateTopic(topic, scrollTarget || null, true);
    });
  });

  window.addEventListener("hashchange", resolveTopicFromHash);
  window.addEventListener("popstate", resolveTopicFromHash);

  const eggTrigger = document.getElementById("easter-egg-trigger");
  const eggPanel = document.getElementById("easter-egg-panel");
  const eggToggle = document.getElementById("easter-egg-toggle");
  if (eggTrigger && eggPanel) {
    eggTrigger.addEventListener("click", (e) => {
      if (isEditing && e.target.closest('[data-editable="true"]')) return;
      const opening = eggPanel.hidden;
      eggPanel.hidden = !opening;
      eggTrigger.setAttribute("aria-expanded", String(opening));
      if (eggToggle) eggToggle.textContent = opening ? "Hide" : "Reveal";
    });
  }

  // AI Story: tiny chapter cards + small glass lens + center reading panel (with full inline Edit Text support)
  let refreshAiReader = null;
  function initAiMicroscope() {
    const stage = document.getElementById("ai-scope-stage");
    const base = document.getElementById("ai-scope-base");
    const lens = document.getElementById("ai-scope-lens");
    const zoom = document.getElementById("ai-scope-zoom");
    const reader = document.getElementById("ai-reader");
    if (!stage || !base || !lens || !zoom || !reader) return;

    const ZOOM = 1.6;
    const RADIUS = 42; // half of 84px tiny glass lens
    const cards = Array.from(base.querySelectorAll(".ai-specimen"));
    let activeIdx = 0;

    function syncReaderBackToCard() {
      const card = cards[activeIdx];
      if (!card) return;
      const rH4 = reader.querySelector("h4");
      const rP = reader.querySelector("p");
      const cH4 = card.querySelector("h4");
      const cP = card.querySelector("p");
      if (rH4 && cH4) {
        cH4.innerHTML = rH4.innerHTML;
        if (window.__wuweiMarkDomKey) window.__wuweiMarkDomKey(cH4.getAttribute("data-edit-key"));
      }
      if (rP && cP) {
        cP.innerHTML = rP.innerHTML;
        if (window.__wuweiMarkDomKey) window.__wuweiMarkDomKey(cP.getAttribute("data-edit-key"));
      }
      syncClone();
    }

    function applyReaderEditableState() {
      reader.querySelectorAll("h4, p").forEach((el) => {
        el.setAttribute("data-editable", "true");
        el.setAttribute("contenteditable", isEditing ? "true" : "false");
        if (isEditing) el.setAttribute("spellcheck", "true");
      });
    }

    function showCard(idx, force = false) {
      if (!force && idx === activeIdx) return;
      if (!cards[idx]) return;
      activeIdx = idx;
      cards.forEach((c, i) => c.classList.toggle("is-active", i === idx));
      reader.innerHTML = cards[idx].innerHTML;
      reader.querySelectorAll("[data-edit-key]").forEach((el) => {
        el.removeAttribute("data-edit-key");
      });
      applyReaderEditableState();
      if (!force) {
        reader.classList.remove("is-swapping");
        void reader.offsetWidth;
        reader.classList.add("is-swapping");
      }
    }

    refreshAiReader = (alsoSyncClone) => {
      showCard(activeIdx, true);
      if (alsoSyncClone) syncClone();
    };

    reader.addEventListener("input", () => {
      if (isEditing) syncReaderBackToCard();
    });

    function syncClone() {
      zoom.innerHTML = "";
      const clone = base.cloneNode(true);
      clone.removeAttribute("id");
      clone.querySelectorAll("[data-edit-key]").forEach((el) => {
        el.removeAttribute("data-edit-key");
        el.removeAttribute("data-editable");
        el.removeAttribute("contenteditable");
      });
      zoom.appendChild(clone);
      measureClone();
    }

    function measureClone() {
      const baseRect = base.getBoundingClientRect();
      if (!baseRect.width) return;
      zoom.style.width = `${baseRect.width}px`;
      zoom.style.height = `${baseRect.height}px`;
    }

    function positionLens(clientX, clientY) {
      const stageRect = stage.getBoundingClientRect();
      const baseRect = base.getBoundingClientRect();
      if (!baseRect.width) return;
      const sx = clientX - stageRect.left;
      const sy = clientY - stageRect.top;
      const bx = clientX - baseRect.left;
      const by = clientY - baseRect.top;
      lens.style.transform = `translate3d(${(sx - RADIUS).toFixed(1)}px, ${(sy - RADIUS).toFixed(1)}px, 0)`;
      zoom.style.transform = `translate3d(${(RADIUS - bx * ZOOM).toFixed(1)}px, ${(RADIUS - by * ZOOM).toFixed(1)}px, 0) scale(${ZOOM})`;
    }

    stage.addEventListener("pointermove", (e) => {
      if (isEditing) return;
      const card = e.target.closest(".ai-specimen");
      if (card && base.contains(card)) showCard(cards.indexOf(card));
      if (e.pointerType === "touch") return;
      measureClone();
      positionLens(e.clientX, e.clientY);
      lens.classList.add("is-visible");
    });

    stage.addEventListener("pointerleave", () => {
      lens.classList.remove("is-visible");
    });

    // Click / tap switches chapters (also works in Edit Text mode!)
    stage.addEventListener("click", (e) => {
      const card = e.target.closest(".ai-specimen");
      if (card && base.contains(card)) {
        if (isEditing) syncReaderBackToCard();
        showCard(cards.indexOf(card), true);
      }
    });

    window.addEventListener("resize", measureClone);

    syncClone();
    showCard(0, true);
  }

  // Auto-playing crossfade slideshows in Stage 01 Part 1
  function initOriginReels() {
    const reels = Array.from(document.querySelectorAll(".origin-reel"));
    if (!reels.length) return;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    reels.forEach((reel) => {
      const slides = Array.from(reel.querySelectorAll(".reel-slide"));
      const dots = Array.from(reel.querySelectorAll(".reel-dot"));
      const captionEl = reel.querySelector(".reel-caption");
      if (slides.length < 2) return;

      let idx = 0;
      let paused = false;
      const intervalMs = parseInt(reel.getAttribute("data-reel-interval") || "2600", 10);
      const delayMs = parseInt(reel.getAttribute("data-reel-delay") || "0", 10);

      function show(nextIdx) {
        idx = (nextIdx + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
        dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
        if (captionEl) {
          const cap = slides[idx].getAttribute("data-reel-caption");
          if (cap) captionEl.innerHTML = cap;
        }
      }

      dots.forEach((dot, i) => {
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          show(i);
        });
      });

      const prevBtn = reel.querySelector("[data-reel-prev]");
      const nextBtn = reel.querySelector("[data-reel-next]");
      if (prevBtn) prevBtn.addEventListener("click", (e) => { e.stopPropagation(); show(idx - 1); });
      if (nextBtn) nextBtn.addEventListener("click", (e) => { e.stopPropagation(); show(idx + 1); });

      reel.addEventListener("mouseenter", () => { paused = true; });
      reel.addEventListener("mouseleave", () => { paused = false; });

      if (!reducedMotion) {
        setTimeout(() => {
          setInterval(() => {
            if (!paused && !isEditing && document.visibilityState === "visible") {
              show(idx + 1);
            }
          }, intervalMs);
        }, delayMs);
      }
    });
  }

  function initDawPlayers() {
    const players = document.querySelectorAll("[data-daw-player]");
    // Exact GarageBand 110 BPM (4/4) grid mapped to trimmed before-www-garageband-tracks.png (919px wide):
    // Bar 1.0 = x=87.3px (9.4995%), 1 bar = 16.731px (1.8206%), 1 bar = 240/110 = 2.181818s
    // Effective music end (after last chord fade-out, trimming dead silence): 110.5s (1:50)
    const BAR1_PCT = 9.4995;
    const PCT_PER_BAR = 1.8206;
    const SEC_PER_BAR = 240 / 110;
    const EFFECTIVE_END = 110.5;

    function fmtTime(sec) {
      if (!isFinite(sec) || sec < 0) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? "0" : ""}${s}`;
    }

    players.forEach((player) => {
      const audio = player.querySelector("[data-daw-audio]");
      const toggleBtn = player.querySelector("[data-daw-toggle]");
      const stage = player.querySelector("[data-daw-stage]");
      const playhead = player.querySelector("[data-daw-playhead]");
      const veil = player.querySelector("[data-daw-veil]");
      const timeEl = player.querySelector("[data-daw-time]");
      const foldBtn = player.querySelector("[data-daw-fold]");
      const foldLabel = player.querySelector("[data-daw-fold-label]");
      const miniBar = player.querySelector("[data-daw-mini-bar]");
      const miniFill = player.querySelector("[data-daw-mini-fill]");
      if (!audio || !toggleBtn || !stage || !playhead) return;

      let rafId = null;

      function getEndSec() {
        return isFinite(audio.duration) && audio.duration > 0
          ? Math.min(audio.duration, EFFECTIVE_END)
          : EFFECTIVE_END;
      }

      function renderProgress() {
        const dur = getEndSec();
        let cur = audio.currentTime || 0;
        if (!audio.paused && cur >= dur) {
          audio.pause();
          audio.currentTime = 0;
          cur = 0;
        }
        const pct = Math.max(0, Math.min(1, cur / dur));

        // Exact bar-locked playhead position on the 110 BPM GarageBand ruler
        const barsElapsed = cur / SEC_PER_BAR;
        const leftPct = Math.max(BAR1_PCT, Math.min(100, BAR1_PCT + barsElapsed * PCT_PER_BAR));
        playhead.style.left = `${leftPct.toFixed(3)}%`;
        if (veil) veil.style.width = `${Math.max(0, leftPct - BAR1_PCT).toFixed(3)}%`;
        if (miniFill) miniFill.style.width = `${(pct * 100).toFixed(3)}%`;
        stage.setAttribute("aria-valuenow", String(Math.round(pct * 100)));
        if (timeEl) timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
      }

      function tick() {
        renderProgress();
        if (!audio.paused && !audio.ended) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      }

      function syncState() {
        const playing = !audio.paused && !audio.ended;
        player.classList.toggle("is-playing", playing);
        toggleBtn.setAttribute("aria-label", playing ? "Pause 2021 soundtrack" : "Play 2021 soundtrack");
        if (playing && !rafId) {
          rafId = requestAnimationFrame(tick);
        } else if (!playing && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
          renderProgress();
        }
      }

      toggleBtn.addEventListener("click", () => {
        audio.muted = false;
        audio.volume = 1;
        if (audio.paused) {
          if (audio.currentTime >= getEndSec()) audio.currentTime = 0;
          audio.play().catch(() => {});
        } else {
          audio.pause();
        }
      });

      if (foldBtn) {
        foldBtn.addEventListener("click", () => {
          const folded = player.classList.toggle("is-folded");
          foldBtn.setAttribute("aria-expanded", folded ? "false" : "true");
          foldBtn.setAttribute("aria-label", folded ? "Show GarageBand track view" : "Hide GarageBand track view");
          if (foldLabel) foldLabel.textContent = folded ? "Show Tracks" : "Hide Tracks";
        });
      }

      function seekFromMini(clientX) {
        const rect = miniBar.getBoundingClientRect();
        if (!rect.width) return;
        const norm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        audio.currentTime = norm * getEndSec();
        renderProgress();
      }

      function seekFromStage(clientX) {
        const rect = stage.getBoundingClientRect();
        if (!rect.width) return;
        const relPct = ((clientX - rect.left) / rect.width) * 100;
        const barsFromStart = Math.max(0, (relPct - BAR1_PCT) / PCT_PER_BAR);
        audio.currentTime = Math.max(0, Math.min(getEndSec(), barsFromStart * SEC_PER_BAR));
        renderProgress();
      }

      function attachScrub(el, seekFn) {
        if (!el) return;
        let dragging = false;
        el.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          dragging = true;
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
          seekFn(e.clientX);
        });
        el.addEventListener("pointermove", (e) => {
          if (!dragging) return;
          seekFn(e.clientX);
        });
        const endDrag = (e) => {
          if (!dragging) return;
          dragging = false;
          try { el.releasePointerCapture(e.pointerId); } catch (_) {}
          seekFn(e.clientX);
          audio.muted = false;
          audio.volume = 1;
          if (audio.paused) {
            audio.play().catch(() => {});
          }
        };
        el.addEventListener("pointerup", endDrag);
        el.addEventListener("pointercancel", () => { dragging = false; });
      }

      attachScrub(miniBar, seekFromMini);
      attachScrub(stage, seekFromStage);

      stage.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          toggleBtn.click();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          audio.currentTime = Math.min(audio.duration || 122, audio.currentTime + 5);
          renderProgress();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          audio.currentTime = Math.max(0, audio.currentTime - 5);
          renderProgress();
        }
      });

      audio.addEventListener("loadedmetadata", renderProgress);
      audio.addEventListener("play", syncState);
      audio.addEventListener("pause", syncState);
      audio.addEventListener("ended", () => {
        syncState();
        renderProgress();
      });

      renderProgress();
    });
  }

  function initChoiceTimeline() {
    const root = document.querySelector("[data-nyt-timeline]");
    const eras = window.CHOICE_TIMELINE_ERAS;
    if (!root || !Array.isArray(eras) || !eras.length) return;

    const reader = root.querySelector("[data-nyt-reader]");
    const foldBtn = root.querySelector("[data-nyt-fold]");
    const modeBtn = root.querySelector("[data-nyt-mode]");
    const tabsWrap = root.querySelector("[data-nyt-tabs]");
    const bodyEl = root.querySelector("[data-nyt-body]");
    const scrollBox = root.querySelector(".nyt-scroll-box");
    const pagerEl = root.querySelector("[data-nyt-pager]");
    const prevBtn = root.querySelector("[data-nyt-prev]");
    const nextBtn = root.querySelector("[data-nyt-next]");
    const countEl = root.querySelector("[data-nyt-count]");

    // Switch between Timeline & Original School Play directly on-site
    const switchBtns = root.querySelectorAll("[data-choice-switch]");
    const panels = root.querySelectorAll("[data-choice-panel]");

    switchBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-choice-switch");
        switchBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        panels.forEach((p) => {
          const match = p.getAttribute("data-choice-panel") === target;
          if (match) p.removeAttribute("hidden");
          else p.setAttribute("hidden", "");
        });
      });
    });

    // In-site 6-page School Play reader
    const playImg = root.querySelector("[data-play-img]");
    const playPrev = root.querySelector("[data-play-prev]");
    const playNext = root.querySelector("[data-play-next]");
    const playDots = root.querySelectorAll("[data-play-page]");
    const TOTAL_PLAY_PAGES = 6;
    let playPage = 1;

    function renderPlayPage(nextPage) {
      playPage = Math.max(1, Math.min(TOTAL_PLAY_PAGES, nextPage));
      const src = `assets/choice-play/page-${playPage}.jpg`;
      if (playImg) {
        playImg.src = src;
        playImg.alt = `The Choice original school play, Page ${playPage}`;
      }
      if (playPrev) playPrev.disabled = playPage <= 1;
      if (playNext) playNext.disabled = playPage >= TOTAL_PLAY_PAGES;
      playDots.forEach((d) => {
        d.classList.toggle("is-active", parseInt(d.getAttribute("data-play-page"), 10) === playPage);
      });
    }

    if (playPrev) playPrev.addEventListener("click", () => renderPlayPage(playPage - 1));
    if (playNext) playNext.addEventListener("click", () => renderPlayPage(playPage + 1));
    playDots.forEach((d) => {
      d.addEventListener("click", () => renderPlayPage(parseInt(d.getAttribute("data-play-page"), 10) || 1));
    });

    // In-site 20-page Timeline PDF reader
    const tpdfImg = root.querySelector("[data-tpdf-img]");
    const tpdfPrev = root.querySelector("[data-tpdf-prev]");
    const tpdfNext = root.querySelector("[data-tpdf-next]");
    const tpdfCount = root.querySelector("[data-tpdf-count]");
    const TOTAL_TPDF_PAGES = 20;
    let tpdfPage = 1;

    function renderTpdfPage(nextPage) {
      tpdfPage = Math.max(1, Math.min(TOTAL_TPDF_PAGES, nextPage));
      const src = `assets/choice-timeline-pdf/page-${String(tpdfPage).padStart(2, "0")}.jpg`;
      if (tpdfImg) {
        tpdfImg.src = src;
        tpdfImg.alt = `The Choice Time Line PDF, Page ${tpdfPage}`;
      }
      if (tpdfPrev) tpdfPrev.disabled = tpdfPage <= 1;
      if (tpdfNext) tpdfNext.disabled = tpdfPage >= TOTAL_TPDF_PAGES;
      if (tpdfCount) tpdfCount.textContent = `Page ${tpdfPage} / ${TOTAL_TPDF_PAGES}`;
    }

    if (tpdfPrev) tpdfPrev.addEventListener("click", () => renderTpdfPage(tpdfPage - 1));
    if (tpdfNext) tpdfNext.addEventListener("click", () => renderTpdfPage(tpdfPage + 1));

    // Clicking either PDF stage or fullscreen buttons opens the upgraded zoomed multi-page reader
    root.querySelectorAll("[data-doc-trigger]").forEach((el) => {
      el.addEventListener("click", () => {
        if (isEditing) return;
        const key = el.getAttribute("data-doc-trigger");
        const startPage = key === "play" ? playPage : tpdfPage;
        openDocLightbox(key, startPage);
      });
    });

    root.querySelectorAll("[data-open-doc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-open-doc");
        const startPage = key === "play" ? playPage : tpdfPage;
        openDocLightbox(key, startPage);
      });
    });

    // Keep inline page previews synced when flipping pages inside the fullscreen lightbox
    lbOnPageChange = (docKey, pageNum) => {
      if (docKey === "play") renderPlayPage(pageNum);
      else if (docKey === "timeline-pdf") renderTpdfPage(pageNum);
    };

    let activeIdx = 0;
    let showAll = false;

    // Living Pure-Glass Watercolor Hourglass (沙漏):
    // - Background sky stays calm & full (no empty corners while flipping!)
    // - Falling snow strictly clipped inside the lower glass bulb
    // - Smart real-world rewind physics:
    //     * If old bottom >= desired new top (d0 + d1 >= 1): 1 flip is enough! (fuller side becomes top & drains to target)
    //     * If old bottom < desired new top (d0 + d1 < 1): 2 flips! (drain excess down, then flip back upright)
    const hgCanvas = root.querySelector("[data-hg-canvas]");
    const hgImg = new Image();
    hgImg.src = "assets/choice-hourglass-watercolor-rot.jpg";

    const hgState = {
      bulbA: 1.0,           // bulb A fill (starts on top: 1.0)
      bulbB: 0.0,           // bulb B fill (starts on bottom: 0.0)
      inverted: false,      // false = Bulb A on top, true = Bulb B on top (no angle snap!)
      targetDrained: 0.0,   // desired lower-bulb fill for current story era (0..1)
      blood: 0.0,           // independent smooth crimson level — glides ONLY toward targetDrained, never flashes on flip!
      phase: "idle",        // "idle" | "flip1" | "pouring-inv-two" | "flip2"
      phaseStart: 0,
      flipFromAngle: 0,
      flipDuration: 1250,   // calm, unhurried 180-degree turn
      angle: 0,             // strictly continuous monotonic angle (0 -> PI -> 2PI -> 3PI...)
      mist: Array.from({ length: 10 }, (_, i) => ({
        x: (i * 41) % 360,
        y: 20 + ((i * 47) % 440),
        r: 44 + (i % 4) * 22,
        vx: 0.09 + (i % 3) * 0.05,
        a: 0.1 + (i % 3) * 0.04,
      })),
      bgFlakes: Array.from({ length: 20 }, (_, i) => ({
        x: (i * 23) % 360,
        y: (i * 31) % 480,
        r: 1.0 + (i % 3) * 0.7,
        vx: 0.1 + (i % 4) * 0.05,
        vy: 0.14 + (i % 3) * 0.06,
        a: 0.25 + (i % 4) * 0.12,
      })),
      snowGrains: [],
      ripples: [],
      splashes: [],
    };

    function getTopBulbFill() {
      return hgState.inverted ? hgState.bulbB : hgState.bulbA;
    }

    function getBotBulbFill() {
      return hgState.inverted ? hgState.bulbA : hgState.bulbB;
    }

    function setBotBulbFill(val) {
      const clamped = Math.max(0, Math.min(1, val));
      if (hgState.inverted) {
        hgState.bulbA = clamped;
        hgState.bulbB = 1 - clamped;
      } else {
        hgState.bulbB = clamped;
        hgState.bulbA = 1 - clamped;
      }
    }

    function spawnSnowGrain(isActiveChange) {
      // Same winter slate-blue color as the liquid/snow inside the bulbs;
      // larger & fuller when actively changing eras, smaller & gentler during continuous dropping
      const baseR = isActiveChange ? 2.1 + Math.random() * 2.1 : 1.15 + Math.random() * 1.45;
      hgState.snowGrains.push({
        x: 180 + (Math.random() - 0.5) * 6,
        y: 247 + Math.random() * 4,
        vx: (Math.random() - 0.5) * (isActiveChange ? 0.58 : 0.48),
        vy: isActiveChange ? 0.24 + Math.random() * 0.24 : 0.14 + Math.random() * 0.17,
        r: baseR,
        swayAmp: 0.24 + Math.random() * 0.36,
        swayFreq: 0.8 + Math.random() * 1.1,
        swayPhase: Math.random() * Math.PI * 2,
        a: isActiveChange ? 0.72 + Math.random() * 0.24 : 0.58 + Math.random() * 0.28,
      });
    }

    // Symmetrical pure-glass bulb interior clip on logical 360x480 coordinates
    function traceGlassBulb(ctx, isBulbA) {
      ctx.beginPath();
      if (isBulbA) {
        ctx.moveTo(180, 232);
        ctx.bezierCurveTo(166, 212, 112, 180, 112, 134);
        ctx.bezierCurveTo(112, 92, 142, 70, 180, 70);
        ctx.bezierCurveTo(218, 70, 248, 92, 248, 134);
        ctx.bezierCurveTo(248, 180, 194, 212, 180, 232);
      } else {
        ctx.moveTo(180, 248);
        ctx.bezierCurveTo(194, 268, 248, 300, 248, 346);
        ctx.bezierCurveTo(248, 388, 218, 410, 180, 410);
        ctx.bezierCurveTo(142, 410, 112, 388, 112, 346);
        ctx.bezierCurveTo(112, 300, 166, 268, 180, 248);
      }
      ctx.closePath();
    }

    // Branch-free, 100% continuous bulb snow renderer (zero visual pop or cut at 90deg!)
    // morph: 0 = resting toward waist (upper), 1 = resting toward outer dome (lower)
    function drawContinuousBulbSnow(ctx, isBulbA, fill, morph, sec) {
      if (fill <= 0.003) return;
      ctx.save();
      traceGlassBulb(ctx, isBulbA);
      ctx.clip();

      const drift = Math.sin(sec * 0.8) * 1.8;
      const span = 152;
      const h = fill * span;

      let yTop, yBot;
      if (isBulbA) {
        // Bulb A: dome = 70, waist = 232
        yTop = (232 - h) * (1 - morph) + 70 * morph;
        yBot = 232 * (1 - morph) + (70 + h) * morph;
      } else {
        // Bulb B: waist = 248, dome = 410
        yTop = 248 * (1 - morph) + (410 - h) * morph;
        yBot = (248 + h) * (1 - morph) + 410 * morph;
      }

      // Smoothly curved upper & lower edges (no conditional branch at morph=0.5!)
      const topBow = isBulbA ? (1 - morph) * 5 : -morph * (7 + Math.sin(fill * Math.PI) * 11);
      const botBow = isBulbA ? morph * (7 + Math.sin(fill * Math.PI) * 11) : -(1 - morph) * 5;

      const grad = ctx.createLinearGradient(112, yTop, 248, yBot);
      grad.addColorStop(0, "rgba(236, 244, 252, 0.9)");
      grad.addColorStop(0.5, "rgba(180, 202, 222, 0.87)");
      grad.addColorStop(1, "rgba(128, 154, 180, 0.89)");

      ctx.filter = "blur(1.5px)";
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(96, yTop);
      ctx.quadraticCurveTo(180 + drift, yTop + topBow, 264, yTop);
      ctx.lineTo(264, yBot);
      ctx.quadraticCurveTo(180 - drift, yBot + botBow, 96, yBot);
      ctx.closePath();
      ctx.fill();

      // Luminous frost sheen smoothly fading between the two surfaces as morph changes
      ctx.filter = "blur(0.9px)";
      const topRimAlpha = isBulbA ? 1 - morph : morph;
      const botRimAlpha = 1 - topRimAlpha;
      if (topRimAlpha > 0.05) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.88 * topRimAlpha).toFixed(3)})`;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(106, yTop);
        ctx.quadraticCurveTo(180 + drift, yTop + topBow, 254, yTop);
        ctx.stroke();
      }
      if (botRimAlpha > 0.05) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.88 * botRimAlpha).toFixed(3)})`;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(106, yBot);
        ctx.quadraticCurveTo(180 - drift, yBot + botBow, 254, yBot);
        ctx.stroke();
      }

      ctx.restore();
    }

    function startHourglassLoop() {
      if (!hgCanvas) return;
      const ctx = hgCanvas.getContext("2d");
      if (!ctx) return;

      function frame(now) {
        const W = 360;
        const H = 480;
        const sec = now * 0.001;

        // 1. Independent smooth crimson progress — glides steadily to targetDrained, NEVER flashes on flip!
        const bloodDiff = hgState.targetDrained - hgState.blood;
        if (Math.abs(bloodDiff) > 0.0008) {
          hgState.blood += bloodDiff * 0.016;
        } else {
          hgState.blood = hgState.targetDrained;
        }

        // 2. Smart, monotonic 1-flip vs 2-flip state machine (angle NEVER snaps!)
        if (hgState.phase === "flip1") {
          const t = Math.min(1, (now - hgState.phaseStart) / hgState.flipDuration);
          const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
          hgState.angle = hgState.flipFromAngle + eased * Math.PI;
          if (t >= 1) {
            hgState.angle = hgState.flipFromAngle + Math.PI;
            hgState.inverted = !hgState.inverted; // the other bulb is now physically on top!
            const currentTop = getTopBulbFill();
            const desiredTop = 1 - hgState.targetDrained;
            if (currentTop >= desiredTop - 0.002) {
              // ONE flip is enough! Keep this orientation (zero snap!) and let snow gently drain down to target!
              hgState.phase = "idle";
            } else {
              // TWO flips needed: let excess snow drain down until currentTop === targetDrained, then Flip 2!
              hgState.phase = "pouring-inv-two";
            }
          }
        } else if (hgState.phase === "pouring-inv-two") {
          // Wait until currentTop drains down to targetDrained (so currentBot reaches 1 - targetDrained)
          const currentTop = getTopBulbFill();
          const diff = currentTop - hgState.targetDrained;
          if (diff > 0.002) {
            const step = Math.max(0.0009, diff * 0.014);
            setBotBulbFill(getBotBulbFill() + step);
          } else {
            setBotBulbFill(1 - hgState.targetDrained);
            hgState.phase = "flip2";
            hgState.phaseStart = now;
            hgState.flipFromAngle = hgState.angle;
          }
        } else if (hgState.phase === "flip2") {
          const t = Math.min(1, (now - hgState.phaseStart) / hgState.flipDuration);
          const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
          hgState.angle = hgState.flipFromAngle + eased * Math.PI;
          if (t >= 1) {
            hgState.angle = hgState.flipFromAngle + Math.PI;
            hgState.inverted = !hgState.inverted;
            hgState.phase = "idle";
            if (hgState.targetDrained < getBotBulbFill() - 0.003) {
              hgState.phase = "flip1";
              hgState.phaseStart = now;
              hgState.flipFromAngle = hgState.angle;
            }
          }
        } else {
          // Idle / forward / post-single-flip settle: smoothly drain top -> bottom until bot === targetDrained
          const curBot = getBotBulbFill();
          const diff = hgState.targetDrained - curBot;
          if (diff > 0.0015) {
            const step = Math.max(0.0008, diff * 0.012);
            setBotBulbFill(Math.min(hgState.targetDrained, curBot + step));
          } else if (diff < -0.003) {
            hgState.phase = "flip1";
            hgState.phaseStart = now;
            hgState.flipFromAngle = hgState.angle;
          }
        }

        const isTurning = hgState.phase === "flip1" || hgState.phase === "flip2";
        const upperSnow = getTopBulbFill();
        const lowerSnow = getBotBulbFill();
        const activelyChanging =
          hgState.phase === "pouring-inv-two" || Math.abs(hgState.targetDrained - lowerSnow) > 0.003;

        if (!isTurning && upperSnow > 0.005) {
          const spawnChance = activelyChanging ? 0.13 : 0.024;
          if (Math.random() < spawnChance) {
            spawnSnowGrain(activelyChanging);
          }
        }

        // 3. Render logical 360x480 scaled crisply to high-DPI canvas
        ctx.save();
        ctx.setTransform(hgCanvas.width / W, 0, 0, hgCanvas.height / H, 0, 0);

        const morphA = (1 - Math.cos(hgState.angle)) * 0.5;
        const morphB = (1 + Math.cos(hgState.angle)) * 0.5;

        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(hgState.angle);
        ctx.translate(-W / 2, -H / 2);
        if (hgImg.complete && hgImg.naturalWidth > 0) {
          ctx.drawImage(hgImg, -120, -60, 600, 600);
        }
        drawContinuousBulbSnow(ctx, true, hgState.bulbA, morphA, sec);
        drawContinuousBulbSnow(ctx, false, hgState.bulbB, morphB, sec);
        ctx.restore();

        // 4. Falling droplets strictly clipped inside the lower glass bulb, vanishing cleanly AT the curved water surface with tiny ripples!
        const waterEdgeY = 410 - lowerSnow * 152;
        const waterBow = -(7 + Math.sin(lowerSnow * Math.PI) * 11) * 0.5;
        function waterSurfaceY(x) {
          if (lowerSnow <= 0.003) return 408;
          const u = Math.max(-1, Math.min(1, (x - 180) / 84));
          return waterEdgeY + waterBow * (1 - u * u);
        }

        ctx.save();
        traceGlassBulb(ctx, false);
        ctx.clip();
        for (let i = hgState.snowGrains.length - 1; i >= 0; i--) {
          const g = hgState.snowGrains[i];
          g.y += g.vy;
          g.vx *= 0.994;
          g.x += g.vx + Math.sin(sec * g.swayFreq + g.swayPhase) * g.swayAmp;
          if (isTurning) g.a *= 0.9;
          const surfY = waterSurfaceY(g.x);
          if (g.y + g.r >= surfY || g.a < 0.04) {
            if (!isTurning && g.a >= 0.08 && lowerSnow > 0.003) {
              // Subtle expanding elliptical water ripple + 2 tiny micro-splash beads on impact
              hgState.ripples.push({
                x: g.x,
                y: surfY + 0.5,
                r: Math.max(1.8, g.r * 0.9),
                maxR: 7.5 + g.r * 3.8,
                a: 0.72,
              });
              for (let s = 0; s < 2; s++) {
                hgState.splashes.push({
                  x: g.x + (s === 0 ? -1.5 : 1.5),
                  y: surfY - 0.5,
                  vx: (s === 0 ? -1 : 1) * (0.28 + Math.random() * 0.3),
                  vy: -(0.55 + Math.random() * 0.45),
                  r: Math.max(0.65, g.r * 0.34),
                  a: 0.7,
                });
              }
            }
            hgState.snowGrains.splice(i, 1);
            continue;
          }
          // Same winter slate-blue watercolor substance as the bulbs (clearly visible against pale glass!)
          const dg = ctx.createRadialGradient(g.x - g.r * 0.25, g.y - g.r * 0.25, g.r * 0.15, g.x, g.y, g.r * 1.35);
          dg.addColorStop(0, `rgba(222, 234, 246, ${g.a.toFixed(3)})`);
          dg.addColorStop(0.45, `rgba(136, 164, 192, ${g.a.toFixed(3)})`);
          dg.addColorStop(0.85, `rgba(98, 126, 156, ${(g.a * 0.88).toFixed(3)})`);
          dg.addColorStop(1, "rgba(98, 126, 156, 0)");
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r * 1.35, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw delicate expanding water surface ripples
        for (let i = hgState.ripples.length - 1; i >= 0; i--) {
          const rp = hgState.ripples[i];
          rp.r += (rp.maxR - rp.r) * 0.1 + 0.18;
          rp.a *= 0.92;
          if (isTurning) rp.a *= 0.85;
          if (rp.a < 0.03 || rp.r >= rp.maxR) {
            hgState.ripples.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(255, 255, 255, ${rp.a.toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.26, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw tiny upward micro-splash beads that fade smoothly back into the surface
        for (let i = hgState.splashes.length - 1; i >= 0; i--) {
          const sp = hgState.splashes[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.07;
          sp.a *= 0.91;
          if (sp.a < 0.04 || sp.y > waterSurfaceY(sp.x) + 1) {
            hgState.splashes.splice(i, 1);
            continue;
          }
          ctx.fillStyle = `rgba(218, 232, 246, ${sp.a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 5. Gradual creeping crimson watercolor wash (driven by smooth hgState.blood, never flickers on flips!)
        const blood = Math.max(0, Math.min(1, hgState.blood));
        if (blood > 0.015) {
          ctx.save();
          ctx.globalCompositeOperation = "multiply";
          const bPulse = 1 + Math.sin(sec * 0.7) * 0.04;

          const washGrad = ctx.createLinearGradient(0, H, 0, 0);
          washGrad.addColorStop(0, `rgba(148, 22, 30, ${(blood * 0.62).toFixed(3)})`);
          washGrad.addColorStop(0.55, `rgba(176, 46, 52, ${(blood * 0.36).toFixed(3)})`);
          washGrad.addColorStop(1, `rgba(196, 82, 86, ${(blood * 0.22).toFixed(3)})`);
          ctx.fillStyle = washGrad;
          ctx.fillRect(0, 0, W, H);

          const blooms = [
            { x: 48, y: H - 30, r: (90 + blood * 165) * bPulse, a: blood * 0.42 },
            { x: W - 44, y: H - 55, r: (85 + blood * 155) * bPulse, a: blood * 0.38 },
            { x: W * 0.5, y: H + 10, r: (100 + blood * 175) * bPulse, a: blood * 0.44 },
            { x: 24, y: H * 0.34, r: (55 + blood * 115) * bPulse, a: blood * 0.26 },
            { x: W - 26, y: H * 0.26, r: (50 + blood * 110) * bPulse, a: blood * 0.24 },
          ];
          blooms.forEach((b) => {
            const bg = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, b.r);
            bg.addColorStop(0, `rgba(128, 14, 22, ${b.a.toFixed(3)})`);
            bg.addColorStop(0.55, `rgba(164, 34, 42, ${(b.a * 0.52).toFixed(3)})`);
            bg.addColorStop(1, "rgba(164, 34, 42, 0)");
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }

        // 6. Subtle drifting winter mist & ambient snowflakes flying UPWARD in the background
        hgState.mist.forEach((m) => {
          m.x += m.vx;
          if (m.x - m.r > W) m.x = -m.r;
          const mg = ctx.createRadialGradient(m.x, m.y, 2, m.x, m.y, m.r);
          mg.addColorStop(0, `rgba(255, 255, 255, ${m.a})`);
          mg.addColorStop(0.65, `rgba(220, 232, 244, ${m.a * 0.35})`);
          mg.addColorStop(1, "rgba(220, 232, 244, 0)");
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        });

        hgState.bgFlakes.forEach((f, idx) => {
          f.y -= f.vy;
          f.x += f.vx * 0.45 + Math.sin(sec * 1.1 + idx) * 0.16;
          if (f.y < -6) {
            f.y = H + 6;
            f.x = (f.x + 53) % W;
          }
          if (f.x > W + 6) f.x = -6;
          if (f.x < -6) f.x = W + 6;
          const fg = ctx.createRadialGradient(f.x, f.y, 0.2, f.x, f.y, f.r * 2.1);
          fg.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.9, f.a + 0.2)})`);
          fg.addColorStop(0.55, `rgba(245, 240, 244, ${(f.a * 0.55).toFixed(3)})`);
          fg.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
        requestAnimationFrame(frame);
      }

      requestAnimationFrame(frame);
    }

    startHourglassLoop();

    function syncHourglassForEra(direction) {
      const p = eras.length > 1 ? activeIdx / (eras.length - 1) : 1;
      hgState.targetDrained = p;
      const now = performance.now();

      if (direction < 0) {
        if (hgState.phase === "idle") {
          hgState.phase = "flip1";
          hgState.phaseStart = now;
          hgState.flipFromAngle = hgState.angle;
        }
      } else if (direction === 0) {
        hgState.phase = "idle";
        hgState.inverted = false;
        hgState.angle = 0;
        hgState.bulbB = p;
        hgState.bulbA = 1 - p;
        hgState.blood = p;
      }
    }

    if (scrollBox) {
      scrollBox.addEventListener("scroll", () => {
        if (!showAll) return;
        const maxScroll = scrollBox.scrollHeight - scrollBox.clientHeight;
        if (maxScroll <= 0) return;
        const p = Math.max(0, Math.min(1, scrollBox.scrollTop / maxScroll));
        hgState.phase = "idle";
        hgState.targetDrained = p;
        setBotBulbFill(p);
      });
    }

    function renderSectionHtml(sec) {
      const itemsHtml = sec.items.map((text) => `<li>${text}</li>`).join("");
      let colophonHtml = "";
      if (sec.colophon) {
        const namesHtml = sec.colophon.names.map((n) => `<li>${n}</li>`).join("");
        colophonHtml = `
          <div class="nyt-colophon">
            <p class="nyt-colophon-date">${sec.colophon.date}</p>
            <p class="nyt-colophon-title">${sec.colophon.dedicationTitle}</p>
            <ul class="nyt-colophon-names">${namesHtml}</ul>
          </div>
        `;
      }
      return `
        <div class="nyt-section-block">
          <h4 class="nyt-era-heading">${sec.heading}</h4>
          <ul class="nyt-beats">${itemsHtml}</ul>
          ${colophonHtml}
        </div>
      `;
    }

    function render(direction = 0) {
      if (tabsWrap) {
        tabsWrap.style.display = showAll ? "none" : "flex";
        tabsWrap.querySelectorAll(".nyt-era-tab").forEach((btn, i) => {
          btn.classList.toggle("is-active", i === activeIdx);
          btn.setAttribute("aria-selected", i === activeIdx ? "true" : "false");
        });
      }

      if (bodyEl) {
        if (showAll) {
          bodyEl.innerHTML = eras
            .map((era) => era.sections.map(renderSectionHtml).join(""))
            .join("");
        } else {
          bodyEl.innerHTML = eras[activeIdx].sections.map(renderSectionHtml).join("");
        }
      }

      if (scrollBox) scrollBox.scrollTop = 0;
      if (pagerEl) pagerEl.style.display = showAll ? "none" : "flex";
      if (prevBtn) prevBtn.disabled = activeIdx <= 0;
      if (nextBtn) nextBtn.disabled = activeIdx >= eras.length - 1;
      if (countEl) countEl.textContent = `${activeIdx + 1} / ${eras.length}`;
      if (modeBtn) modeBtn.textContent = showAll ? "Era-by-Era" : "Full Timeline";

      if (showAll) {
        hgState.phase = "idle";
        hgState.inverted = false;
        hgState.angle = 0;
        hgState.bulbA = 1;
        hgState.bulbB = 0;
        hgState.targetDrained = 0;
        hgState.blood = 0;
        hgState.snowGrains = [];
      } else {
        syncHourglassForEra(direction);
      }
    }

    if (tabsWrap) {
      tabsWrap.innerHTML = eras
        .map(
          (era, i) =>
            `<button type="button" class="nyt-era-tab${i === 0 ? " is-active" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" data-era-idx="${i}">${era.tab}</button>`
        )
        .join("");

      tabsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-era-idx]");
        if (!btn) return;
        const next = parseInt(btn.getAttribute("data-era-idx"), 10) || 0;
        if (next === activeIdx) return;
        const dir = next > activeIdx ? 1 : -1;
        activeIdx = next;
        render(dir);
      });
    }

    if (foldBtn && reader) {
      foldBtn.addEventListener("click", () => {
        const hiding = !reader.hasAttribute("hidden");
        if (hiding) {
          reader.setAttribute("hidden", "");
          foldBtn.setAttribute("aria-expanded", "false");
          foldBtn.textContent = "Unfold";
        } else {
          reader.removeAttribute("hidden");
          foldBtn.setAttribute("aria-expanded", "true");
          foldBtn.textContent = "Fold";
        }
      });
    }

    if (modeBtn) {
      modeBtn.addEventListener("click", () => {
        showAll = !showAll;
        if (reader && reader.hasAttribute("hidden")) {
          reader.removeAttribute("hidden");
          if (foldBtn) {
            foldBtn.setAttribute("aria-expanded", "true");
            foldBtn.textContent = "Fold";
          }
        }
        render(0);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (activeIdx > 0) {
          activeIdx -= 1;
          render(-1);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (activeIdx < eras.length - 1) {
          activeIdx += 1;
          render(1);
        }
      });
    }

    render(0);
  }

  function initLineOfLife() {
    const root = document.querySelector("[data-lol-reader]");
    const chapters = window.LINE_OF_LIFE_CHAPTERS;
    if (!root || !Array.isArray(chapters) || !chapters.length) return;

    const bodyEl = root.querySelector("[data-lol-body]");
    if (!bodyEl) return;

    bodyEl.innerHTML = chapters
      .map((ch) => {
        const paras = ch.paragraphs.map((p) => `<p>${p}</p>`).join("");
        const poem = ch.poem ? `<div class="lol-poem">${ch.poem.join("<br />")}</div>` : "";
        const ending = ch.ending ? `<p class="lol-ending">${ch.ending}</p>` : "";
        return `
          <div class="nyt-section-block">
            <h4 class="nyt-era-heading">${ch.heading}</h4>
            ${paras}
            ${poem}
            ${ending}
          </div>
        `;
      })
      .join("");
  }

  function initHeroWordLinks() {
    const heroH1 = document.querySelector(".hero h1");
    if (!heroH1) return;
    heroH1.addEventListener("click", (e) => {
      if (isEditing) return;
      const targetEm = e.target.closest("em");
      if (!targetEm || !heroH1.contains(targetEm)) return;
      const ems = Array.from(heroH1.querySelectorAll("em"));
      const idx = ems.indexOf(targetEm);
      if (idx === 0) {
        const www = document.getElementById("winter-whispered");
        if (www) {
          const top = www.getBoundingClientRect().top + window.scrollY - 108;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
      } else if (idx === 1) {
        const afterLink = document.querySelector('.nav-links a[data-topic-link="fragile-world"]');
        if (afterLink) afterLink.click();
      }
    });
  }

  initOriginReels();
  initAiMicroscope();
  initDawPlayers();
  initChoiceTimeline();
  initLineOfLife();
  initHeroWordLinks();

  initLivingWatercolor();
  loadInitialContent();
  resolveTopicFromHash();
})();
