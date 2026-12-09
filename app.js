(function () {
  "use strict";

  const STORAGE_KEYS = {
    PROFILE: "undangan_simple_profile_v5",
    RSVP: "undangan_simple_rsvp_v1",
    PIN: "undangan_simple_pin_v1",
    SYNC_URL: "undangan_simple_sync_v1"
  };

  const FALLBACK_AVATAR_SVG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0d1834"/>
            <stop offset="100%" stop-color="#060b18"/>
          </linearGradient>
        </defs>
        <rect width="600" height="800" fill="url(#bg)"/>
        <circle cx="300" cy="290" r="95" fill="#1e2d54" stroke="#d4af37" stroke-width="3"/>
        <path d="M135 660c20-120 95-185 165-185s145 65 165 185" fill="#1e2d54" stroke="#d4af37" stroke-width="3"/>
        <path d="M300 110l120 45-120 45-120-45z" fill="#d4af37"/>
        <text x="300" y="735" text-anchor="middle" fill="#ead18d" font-family="Georgia, serif" font-size="24">Foto Wisudawan</text>
      </svg>`
    );

  const defaultConfig = Object.assign({}, window.UNDANGAN_CONFIG || {});
  let state = {
    profile: loadProfile(),
    rsvps: loadLocalRsvps(),
    adminPin: loadPin(),
    syncUrl: loadSyncUrl(),
    filter: "all",
    search: "",
    galleryFilter: "all",
    stageIndex: 0,
    lightboxList: [],
    lightboxIndex: 0,
    adminUnlocked: false
  };

  const els = {};

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    cacheElements();
    applyGuestParam();
    renderPublicView();
    renderGallery();
    bindEvents();
    updateSharePreview();
    initScrollReveal();
    initSparkleCanvas();
    startGalleryAutoPlay();

    if (state.syncUrl) {
      fetchRemoteRsvps();
    }
  }

  function cacheElements() {
    const ids = [
      "sparkleCanvas", "badgeLabel", "coverGuestName", "graduatePhoto", "heroName", "heroDegreeWrap",
      "heroDegree", "heroUniversity", "greetingTitle", "welcomeMessageText",
      "eventDateText", "eventTimeText", "venueNameText", "mapsLinkBtn",
      "galleryShowcase", "stageZoomBtn", "stagePhoto", "stagePrevBtn", "stageNextBtn",
      "stageCategoryBadge", "stageCaption", "stageCounter", "galleryThumbs",
      "lightboxModal", "lightboxCloseBtn", "lightboxPrevBtn", "lightboxNextBtn",
      "lightboxImg", "lightboxCaption",
      "rsvpForm", "guestNameInput", "guestCountGroup", "submitRsvpBtn",
      "rsvpSuccessBox", "successTitle", "successDesc", "submitAgainBtn",
      "openAdminBtn", "pinModal", "closePinBtn", "pinForm", "pinInput", "pinErrorText",
      "adminModal", "closeAdminBtn", "syncModeTag", "adminSyncAlert",
      "statTotal", "statHadir", "statHadirSeats", "statTidak", "adminSearchInput", "adminGuestList",
      "refreshAdminBtn", "exportCsvBtn", "clearAllBtn",
      "adminPhotoPreview", "photoUploadInput", "resetPhotoBtn",
      "photoPosYRange", "photoPosYVal", "photoZoomRange", "photoZoomVal",
      "editGradName", "editGradTitle", "editUniversity", "editWelcomeMsg",
      "editDateLabel", "editTimeLabel", "editVenueName", "editMapsUrl", "saveProfileBtn",
      "newGalleryCategory", "newGalleryCaption", "galleryUploadInput", "resetGalleryBtn", "adminGalleryList",
      "shareGuestInput", "shareLinkPreview", "copyShareBtn", "waShareBtn",
      "newPinInput", "savePinBtn", "syncUrlInput", "saveSyncBtn", "clearSyncBtn", "exportConfigBtn",
      "toast"
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function loadProfile() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed.galleryPhotos)) {
          parsed.galleryPhotos = cloneDefaultGallery();
        }
        return Object.assign({}, defaultConfig, parsed);
      }
    } catch (err) {
      console.warn("Gagal memuat profil:", err);
    }
    const copy = Object.assign({}, defaultConfig);
    copy.galleryPhotos = cloneDefaultGallery();
    return copy;
  }

  function cloneDefaultGallery() {
    return (defaultConfig.galleryPhotos || []).map((item) => Object.assign({}, item));
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
      return true;
    } catch {
      showToast("Penyimpanan browser penuh. Hapus atau kecilkan ukuran foto.");
      return false;
    }
  }

  function loadLocalRsvps() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RSVP);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.warn("Gagal memuat data hadir:", err);
    }
    return [];
  }

  function saveLocalRsvps() {
    try {
      localStorage.setItem(STORAGE_KEYS.RSVP, JSON.stringify(state.rsvps));
    } catch (err) {
      console.warn("Gagal menyimpan data hadir:", err);
    }
  }

  function loadPin() {
    const cfgPin = String(defaultConfig.adminPin || "040521Erwindo07").trim();
    try {
      const lastCfg = localStorage.getItem(STORAGE_KEYS.PIN + "_cfg");
      if (lastCfg !== cfgPin) {
        localStorage.setItem(STORAGE_KEYS.PIN + "_cfg", cfgPin);
        localStorage.removeItem(STORAGE_KEYS.PIN);
        return cfgPin;
      }
      const saved = localStorage.getItem(STORAGE_KEYS.PIN);
      if (saved && saved.trim()) return saved.trim();
    } catch {
      // ignore
    }
    return cfgPin;
  }

  function loadSyncUrl() {
    const cfgUrl = (defaultConfig.syncApiUrl || "").trim();
    if (cfgUrl) {
      try {
        const lastCfg = localStorage.getItem(STORAGE_KEYS.SYNC_URL + "_cfg");
        if (lastCfg !== cfgUrl) {
          localStorage.setItem(STORAGE_KEYS.SYNC_URL + "_cfg", cfgUrl);
          localStorage.removeItem(STORAGE_KEYS.SYNC_URL);
          return cfgUrl;
        }
      } catch {
        return cfgUrl;
      }
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SYNC_URL);
      if (saved !== null) return saved.trim();
    } catch {
      // ignore
    }
    return cfgUrl;
  }

  function applyGuestParam() {
    const params = new URLSearchParams(window.location.search);
    const guest = params.get("to") || params.get("kepada");
    if (guest && guest.trim()) {
      const clean = guest.trim();
      els.coverGuestName.textContent = clean;
      if (!els.guestNameInput.value) {
        els.guestNameInput.value = clean;
      }
    }
  }

  function attachImageFallback(imgEl, originalSrc) {
    const clean = String(originalSrc || "");
    const candidates = [];
    if (clean) candidates.push(clean);
    if (clean.startsWith("assets/")) {
      candidates.push(clean.slice("assets/".length));
    } else if (clean && !clean.startsWith("data:") && !clean.startsWith("http")) {
      candidates.push("assets/" + clean);
    }

    let step = 0;
    imgEl.onerror = () => {
      step += 1;
      if (step < candidates.length) {
        imgEl.src = candidates[step];
      } else if (imgEl.src !== FALLBACK_AVATAR_SVG) {
        imgEl.src = FALLBACK_AVATAR_SVG;
      }
    };
    imgEl.src = candidates[0] || FALLBACK_AVATAR_SVG;
  }

  function renderPublicView() {
    const p = state.profile;
    const degree = (p.graduateTitle || "").trim();
    const fullName = degree ? `${p.graduateName}, ${degree}` : p.graduateName;

    document.title = `Undangan Syukur Wisuda — ${fullName}`;
    els.badgeLabel.textContent = p.badgeLabel || "UNDANGAN SYUKURAN WISUDA";
    els.heroName.textContent = p.graduateName || "";
    els.heroDegree.textContent = degree;
    els.heroDegreeWrap.style.display = degree ? "inline" : "none";
    els.heroUniversity.textContent = p.university || "";

    els.greetingTitle.textContent = p.greetingTitle || "Kata Sambutan";
    els.welcomeMessageText.textContent = p.welcomeMessage || "";
    els.eventDateText.textContent = p.eventDateLabel || "";
    els.eventTimeText.textContent = p.eventTimeLabel ? `Pukul ${p.eventTimeLabel}` : "";
    els.venueNameText.textContent = p.venueName || "";
    els.mapsLinkBtn.href = p.mapsUrl || "#";

    const photoSrc = p.photoUrl || defaultConfig.photoUrl || FALLBACK_AVATAR_SVG;
    const posY = Number.isFinite(Number(p.photoPositionY)) ? Number(p.photoPositionY) : 20;
    const zoom = Number.isFinite(Number(p.photoZoom)) ? Number(p.photoZoom) : 100;

    [els.graduatePhoto, els.adminPhotoPreview].forEach((imgEl) => {
      attachImageFallback(imgEl, photoSrc);
      imgEl.style.objectPosition = `50% ${posY}%`;
      imgEl.style.transform = `scale(${zoom / 100})`;
    });

    els.syncModeTag.textContent = state.syncUrl ? "Online Sync Aktif" : "Mode Lokal";
  }

  function renderGallery() {
    const photos = Array.isArray(state.profile.galleryPhotos) ? state.profile.galleryPhotos : [];
    const keluargaCount = photos.filter((p) => p.category === "keluarga").length;
    const wisudawanCount = photos.filter((p) => p.category === "wisudawan").length;
    document.querySelectorAll(".gallery-filter-btn").forEach((btn) => {
      const f = btn.dataset.galleryFilter;
      if (f === "all") btn.textContent = `Semua (${photos.length})`;
      if (f === "keluarga") btn.textContent = `Foto Keluarga (${keluargaCount})`;
      if (f === "wisudawan") btn.textContent = `Foto Wisudawan (${wisudawanCount})`;
    });

    const filtered = photos.filter((item) => {
      if (state.galleryFilter === "all") return true;
      return item.category === state.galleryFilter;
    });

    state.lightboxList = filtered;
    state.stageIndex = 0;

    if (filtered.length === 0) {
      els.galleryThumbs.innerHTML = "";
      els.stageCaption.textContent = "Belum ada foto untuk kategori ini.";
      els.stageCategoryBadge.textContent = "Galeri";
      els.stageCounter.textContent = "0 / 0";
      els.stagePhoto.src = FALLBACK_AVATAR_SVG;
      return;
    }

    els.galleryThumbs.innerHTML = filtered
      .map((item, idx) => {
        const src = item.src || FALLBACK_AVATAR_SVG;
        return `
          <button class="gallery-thumb-btn ${idx === 0 ? "is-active" : ""}" type="button" data-thumb-idx="${idx}" aria-label="Lihat foto ${idx + 1}">
            <img src="${escapeHtml(src)}" alt="" data-raw-src="${escapeHtml(src)}" />
          </button>
        `;
      })
      .join("");

    els.galleryThumbs.querySelectorAll("img").forEach((img) => {
      attachImageFallback(img, img.getAttribute("data-raw-src"));
    });

    showStagePhoto(0);
  }

  function showStagePhoto(idx) {
    if (!state.lightboxList.length) return;
    state.stageIndex = (idx + state.lightboxList.length) % state.lightboxList.length;
    const item = state.lightboxList[state.stageIndex];
    const tag = item.category === "keluarga" ? "Foto Keluarga" : "Foto Wisudawan";

    els.stagePhoto.classList.remove("is-animating");
    void els.stagePhoto.offsetWidth;
    attachImageFallback(els.stagePhoto, item.src || FALLBACK_AVATAR_SVG);
    els.stagePhoto.alt = item.caption || tag;
    els.stagePhoto.classList.add("is-animating");

    els.stageCategoryBadge.textContent = tag;
    els.stageCaption.textContent = item.caption || tag;
    els.stageCounter.textContent = `${state.stageIndex + 1} / ${state.lightboxList.length}`;

    els.galleryThumbs.querySelectorAll(".gallery-thumb-btn").forEach((btn, bIdx) => {
      const active = bIdx === state.stageIndex;
      btn.classList.toggle("is-active", active);
      if (active) {
        const thumbsEl = els.galleryThumbs;
        const targetLeft = btn.offsetLeft - thumbsEl.clientWidth / 2 + btn.clientWidth / 2;
        thumbsEl.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
      }
    });
  }

  let galleryAutoTimer = null;
  function startGalleryAutoPlay() {
    clearInterval(galleryAutoTimer);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    galleryAutoTimer = setInterval(() => {
      const anyModalOpen =
        els.lightboxModal.classList.contains("is-open") ||
        els.pinModal.classList.contains("is-open") ||
        els.adminModal.classList.contains("is-open");
      if (!anyModalOpen && state.lightboxList.length > 1) {
        showStagePhoto(state.stageIndex + 1);
      }
    }, 5000);
  }

  function closeAllModals() {
    els.lightboxModal.classList.remove("is-open");
    els.pinModal.classList.remove("is-open");
    els.adminModal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
  }

  function syncModalBodyLock() {
    const anyOpen =
      els.lightboxModal.classList.contains("is-open") ||
      els.pinModal.classList.contains("is-open") ||
      els.adminModal.classList.contains("is-open");
    document.body.classList.toggle("modal-open", anyOpen);
  }

  function openLightbox(idx) {
    if (!state.lightboxList.length) return;
    state.lightboxIndex = (idx + state.lightboxList.length) % state.lightboxList.length;
    const item = state.lightboxList[state.lightboxIndex];
    attachImageFallback(els.lightboxImg, item.src || FALLBACK_AVATAR_SVG);
    els.lightboxCaption.textContent = item.caption || (item.category === "keluarga" ? "Foto Keluarga" : "Foto Wisudawan");
    els.lightboxModal.classList.add("is-open");
    syncModalBodyLock();
  }

  function renderAdminGallery() {
    const photos = Array.isArray(state.profile.galleryPhotos) ? state.profile.galleryPhotos : [];
    if (photos.length === 0) {
      els.adminGalleryList.innerHTML = `<div style="text-align:center; padding:1.25rem; color:var(--text-subtle); font-size:0.84rem; border:1px dashed var(--border-subtle); border-radius:12px;">Galeri masih kosong. Tambahkan foto keluarga atau wisudawan di atas.</div>`;
      return;
    }

    els.adminGalleryList.innerHTML = photos
      .map((item) => {
        return `
          <div class="admin-gal-row" data-gal-id="${escapeHtml(item.id)}">
            <div class="admin-gal-thumb">
              <img src="${escapeHtml(item.src || FALLBACK_AVATAR_SVG)}" alt="Thumb" />
            </div>
            <div class="admin-gal-fields">
              <input type="text" class="form-input" data-gal-caption="${escapeHtml(item.id)}" value="${escapeHtml(item.caption || "")}" placeholder="Keterangan foto..." />
              <div class="admin-gal-btns">
                <select class="form-input" data-gal-cat="${escapeHtml(item.id)}" style="flex:1; min-height:34px; padding:0.25rem 0.5rem; font-size:0.78rem;">
                  <option value="keluarga" ${item.category === "keluarga" ? "selected" : ""}>Foto Keluarga</option>
                  <option value="wisudawan" ${item.category === "wisudawan" ? "selected" : ""}>Foto Wisudawan</option>
                </select>
                <label class="btn btn-outline btn-sm" style="cursor:pointer; min-height:34px;">
                  <span>Ganti</span>
                  <input type="file" accept="image/*" hidden data-gal-replace="${escapeHtml(item.id)}" />
                </label>
                <button type="button" class="btn btn-danger btn-sm" style="min-height:34px;" data-gal-delete="${escapeHtml(item.id)}">Hapus</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAdminDashboard() {
    const list = state.rsvps;
    const total = list.length;
    const hadirItems = list.filter((r) => r.status === "hadir");
    const hadir = hadirItems.length;
    const hadirSeats = hadirItems.reduce(
      (sum, r) => sum + Math.min(3, Math.max(1, Number(r.guestCount) || 1)),
      0
    );
    const tidak = list.filter((r) => r.status === "tidak_hadir").length;

    els.statTotal.textContent = total;
    els.statHadir.textContent = hadir;
    els.statHadirSeats.textContent = `${hadirSeats} orang datang`;
    els.statTidak.textContent = tidak;

    const query = state.search.trim().toLowerCase();
    const filtered = list
      .filter((r) => {
        if (state.filter !== "all" && r.status !== state.filter) return false;
        if (!query) return true;
        return (r.name || "").toLowerCase().includes(query);
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (filtered.length === 0) {
      els.adminGuestList.innerHTML = `<div style="text-align:center; padding:1.5rem; color:var(--text-subtle); font-size:0.86rem; border:1px dashed var(--border-subtle); border-radius:12px;">Belum ada data tamu pada filter ini.</div>`;
      return;
    }

    els.adminGuestList.innerHTML = filtered
      .map((item) => {
        const isHadir = item.status === "hadir";
        const count = isHadir ? Math.min(3, Math.max(1, Number(item.guestCount) || 1)) : 0;
        const badgeText = isHadir ? `Hadir (${count} org)` : "Tidak Hadir";
        return `
          <div class="guest-row">
            <div class="guest-row-info">
              <span class="guest-row-name">${escapeHtml(item.name)}</span>
              <span class="guest-row-time">${escapeHtml(formatDateTime(item.createdAt))}</span>
            </div>
            <div class="guest-row-actions">
              <span class="status-pill ${isHadir ? "is-hadir" : "is-tidak"}">${escapeHtml(badgeText)}</span>
              <button type="button" class="icon-del-btn" data-delete-id="${escapeHtml(item.id)}" title="Hapus">&times;</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function populateAdminInputs() {
    const p = state.profile;
    els.photoPosYRange.value = p.photoPositionY ?? 20;
    els.photoPosYVal.textContent = `${p.photoPositionY ?? 20}%`;
    els.photoZoomRange.value = p.photoZoom ?? 100;
    els.photoZoomVal.textContent = `${p.photoZoom ?? 100}%`;

    els.editGradName.value = p.graduateName || "";
    els.editGradTitle.value = p.graduateTitle || "";
    els.editUniversity.value = p.university || "";
    els.editWelcomeMsg.value = p.welcomeMessage || "";
    els.editDateLabel.value = p.eventDateLabel || "";
    els.editTimeLabel.value = p.eventTimeLabel || "";
    els.editVenueName.value = p.venueName || "";
    els.editMapsUrl.value = p.mapsUrl || "";
    els.syncUrlInput.value = state.syncUrl || "";
  }

  function bindEvents() {
    // Public gallery filter, spotlight & lightbox
    document.querySelectorAll(".gallery-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".gallery-filter-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.galleryFilter = btn.dataset.galleryFilter || "all";
        renderGallery();
        startGalleryAutoPlay();
      });
    });

    els.stagePrevBtn.addEventListener("click", () => {
      showStagePhoto(state.stageIndex - 1);
      startGalleryAutoPlay();
    });
    els.stageNextBtn.addEventListener("click", () => {
      showStagePhoto(state.stageIndex + 1);
      startGalleryAutoPlay();
    });
    els.stageZoomBtn.addEventListener("click", () => openLightbox(state.stageIndex));

    els.galleryThumbs.addEventListener("click", (e) => {
      const thumb = e.target.closest("[data-thumb-idx]");
      if (!thumb) return;
      showStagePhoto(Number(thumb.dataset.thumbIdx));
      startGalleryAutoPlay();
    });

    let stageTouchX = 0;
    els.galleryShowcase.addEventListener(
      "touchstart",
      (e) => {
        stageTouchX = e.changedTouches[0]?.clientX || 0;
      },
      { passive: true }
    );
    els.galleryShowcase.addEventListener(
      "touchend",
      (e) => {
        if (e.target.closest("#galleryThumbs")) return;
        const delta = (e.changedTouches[0]?.clientX || 0) - stageTouchX;
        if (Math.abs(delta) > 45) {
          showStagePhoto(delta > 0 ? state.stageIndex - 1 : state.stageIndex + 1);
          startGalleryAutoPlay();
        }
      },
      { passive: true }
    );

    els.lightboxCloseBtn.addEventListener("click", closeAllModals);
    els.lightboxModal.addEventListener("click", (e) => {
      if (e.target === els.lightboxModal) closeAllModals();
    });
    els.lightboxPrevBtn.addEventListener("click", () => openLightbox(state.lightboxIndex - 1));
    els.lightboxNextBtn.addEventListener("click", () => openLightbox(state.lightboxIndex + 1));

    // Touch swipe in Lightbox for mobile
    let touchStartX = 0;
    els.lightboxModal.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0]?.clientX || 0;
      },
      { passive: true }
    );
    els.lightboxModal.addEventListener(
      "touchend",
      (e) => {
        const endX = e.changedTouches[0]?.clientX || 0;
        const delta = endX - touchStartX;
        if (Math.abs(delta) > 45) {
          openLightbox(delta > 0 ? state.lightboxIndex - 1 : state.lightboxIndex + 1);
        }
      },
      { passive: true }
    );

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllModals();
      } else if (els.lightboxModal.classList.contains("is-open")) {
        if (e.key === "ArrowLeft") openLightbox(state.lightboxIndex - 1);
        if (e.key === "ArrowRight") openLightbox(state.lightboxIndex + 1);
      }
    });

    // Guest RSVP
    document.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        const isHadir = e.target.value === "hadir";
        els.guestCountGroup.hidden = !isHadir;
      });
    });

    els.rsvpForm.addEventListener("submit", handleRsvpSubmit);
    els.submitAgainBtn.addEventListener("click", restoreRsvpForm);

    // Admin PIN gate
    els.openAdminBtn.addEventListener("click", () => {
      if (state.adminUnlocked) {
        openAdminModal();
      } else {
        els.pinInput.value = "";
        els.pinErrorText.hidden = true;
        els.pinModal.classList.add("is-open");
        syncModalBodyLock();
        setTimeout(() => els.pinInput.focus(), 80);
      }
    });

    els.closePinBtn.addEventListener("click", closeAllModals);
    els.pinModal.addEventListener("click", (e) => {
      if (e.target === els.pinModal) closeAllModals();
    });

    els.pinForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (els.pinInput.value.trim() === state.adminPin) {
        state.adminUnlocked = true;
        els.pinModal.classList.remove("is-open");
        openAdminModal();
      } else {
        els.pinErrorText.hidden = false;
        els.pinInput.select();
      }
    });

    // Admin Modal
    els.closeAdminBtn.addEventListener("click", closeAllModals);
    els.adminModal.addEventListener("click", (e) => {
      if (e.target === els.adminModal) closeAllModals();
    });

    document.querySelectorAll(".admin-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchAdminTab(tab.dataset.adminTab));
    });

    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("is-active"));
        pill.classList.add("is-active");
        state.filter = pill.dataset.filter || "all";
        renderAdminDashboard();
      });
    });

    els.adminSearchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderAdminDashboard();
    });

    els.adminGuestList.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-delete-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-delete-id");
      state.rsvps = state.rsvps.filter((r) => r.id !== id);
      saveLocalRsvps();
      renderAdminDashboard();
      if (state.syncUrl) {
        try {
          await postRemoteRsvp({ action: "delete", id });
        } catch (err) {
          console.warn("Gagal hapus di server:", err);
        }
      }
      showToast("Data tamu dihapus.");
    });

    els.refreshAdminBtn.addEventListener("click", () => {
      if (state.syncUrl) {
        fetchRemoteRsvps(true);
      } else {
        state.rsvps = loadLocalRsvps();
        renderAdminDashboard();
        showToast("Daftar hadir diperbarui.");
      }
    });

    els.exportCsvBtn.addEventListener("click", exportCsv);
    els.clearAllBtn.addEventListener("click", async () => {
      if (!confirm("Hapus semua daftar hadir?")) return;
      state.rsvps = [];
      saveLocalRsvps();
      renderAdminDashboard();
      if (state.syncUrl) {
        try {
          await postRemoteRsvp({ action: "clear" });
        } catch (err) {
          console.warn("Gagal kosongkan di server:", err);
        }
      }
      showToast("Daftar hadir dikosongkan.");
    });

    // Main Photo & Profile editing
    els.photoUploadInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      resizeImageFile(file, 900, (dataUrl) => {
        state.profile.photoUrl = dataUrl;
        if (saveProfile()) {
          renderPublicView();
          showToast("Foto utama wisudawan diperbarui!");
        }
      });
    });

    els.resetPhotoBtn.addEventListener("click", () => {
      state.profile.photoUrl = defaultConfig.photoUrl;
      state.profile.photoPositionY = defaultConfig.photoPositionY ?? 20;
      state.profile.photoZoom = defaultConfig.photoZoom ?? 100;
      saveProfile();
      renderPublicView();
      populateAdminInputs();
      showToast("Foto dikembalikan ke default.");
    });

    els.photoPosYRange.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      state.profile.photoPositionY = val;
      els.photoPosYVal.textContent = `${val}%`;
      els.graduatePhoto.style.objectPosition = `50% ${val}%`;
      els.adminPhotoPreview.style.objectPosition = `50% ${val}%`;
    });

    els.photoZoomRange.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      state.profile.photoZoom = val;
      els.photoZoomVal.textContent = `${val}%`;
      els.graduatePhoto.style.transform = `scale(${val / 100})`;
      els.adminPhotoPreview.style.transform = `scale(${val / 100})`;
    });

    els.saveProfileBtn.addEventListener("click", () => {
      state.profile.graduateName = els.editGradName.value.trim() || defaultConfig.graduateName;
      state.profile.graduateTitle = els.editGradTitle.value.trim();
      state.profile.university = els.editUniversity.value.trim();
      state.profile.welcomeMessage = els.editWelcomeMsg.value.trim() || defaultConfig.welcomeMessage;
      state.profile.eventDateLabel = els.editDateLabel.value.trim() || defaultConfig.eventDateLabel;
      state.profile.eventTimeLabel = els.editTimeLabel.value.trim() || defaultConfig.eventTimeLabel;
      state.profile.venueName = els.editVenueName.value.trim() || defaultConfig.venueName;
      state.profile.mapsUrl = els.editMapsUrl.value.trim() || defaultConfig.mapsUrl;

      if (saveProfile()) {
        renderPublicView();
        showToast("Foto & kata sambutan berhasil disimpan.");
      }
    });

    // Gallery Management in Admin
    els.galleryUploadInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const category = els.newGalleryCategory.value || "keluarga";
      const caption = els.newGalleryCaption.value.trim() || (category === "keluarga" ? "Foto Keluarga" : "Foto Wisudawan");
      resizeImageFile(file, 800, (dataUrl) => {
        if (!Array.isArray(state.profile.galleryPhotos)) state.profile.galleryPhotos = [];
        state.profile.galleryPhotos.unshift({
          id: "gal-" + Date.now(),
          src: dataUrl,
          category,
          caption
        });
        if (saveProfile()) {
          els.newGalleryCaption.value = "";
          els.galleryUploadInput.value = "";
          renderGallery();
          renderAdminGallery();
          showToast("Foto ditambahkan ke galeri!");
        }
      });
    });

    els.resetGalleryBtn.addEventListener("click", () => {
      state.profile.galleryPhotos = cloneDefaultGallery();
      if (saveProfile()) {
        renderGallery();
        renderAdminGallery();
        showToast("Galeri dikembalikan ke foto default.");
      }
    });

    els.adminGalleryList.addEventListener("input", (e) => {
      const capId = e.target.getAttribute("data-gal-caption");
      if (!capId) return;
      const item = (state.profile.galleryPhotos || []).find((g) => g.id === capId);
      if (item) {
        item.caption = e.target.value;
        saveProfile();
        renderGallery();
      }
    });

    els.adminGalleryList.addEventListener("change", (e) => {
      const catId = e.target.getAttribute("data-gal-cat");
      if (catId) {
        const item = (state.profile.galleryPhotos || []).find((g) => g.id === catId);
        if (item) {
          item.category = e.target.value;
          saveProfile();
          renderGallery();
          showToast("Kategori foto diperbarui.");
        }
        return;
      }

      const repId = e.target.getAttribute("data-gal-replace");
      if (repId) {
        const file = e.target.files?.[0];
        if (!file) return;
        resizeImageFile(file, 800, (dataUrl) => {
          const item = (state.profile.galleryPhotos || []).find((g) => g.id === repId);
          if (item) {
            item.src = dataUrl;
            if (saveProfile()) {
              renderGallery();
              renderAdminGallery();
              showToast("Foto galeri berhasil diganti!");
            }
          }
        });
      }
    });

    els.adminGalleryList.addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-gal-delete]");
      if (!delBtn) return;
      const id = delBtn.getAttribute("data-gal-delete");
      state.profile.galleryPhotos = (state.profile.galleryPhotos || []).filter((g) => g.id !== id);
      saveProfile();
      renderGallery();
      renderAdminGallery();
      showToast("Foto dihapus dari galeri.");
    });

    // Share & Security
    els.shareGuestInput.addEventListener("input", updateSharePreview);
    els.copyShareBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(els.shareLinkPreview.textContent);
        showToast("Link undangan berhasil disalin!");
      } catch {
        showToast("Salin manual link di kotak pratinjau.");
      }
    });

    els.savePinBtn.addEventListener("click", () => {
      const pin = els.newPinInput.value.trim();
      if (pin.length < 4) {
        showToast("PIN minimal 4 karakter/angka.");
        return;
      }
      state.adminPin = pin;
      localStorage.setItem(STORAGE_KEYS.PIN, pin);
      els.newPinInput.value = "";
      showToast("PIN Admin berhasil diperbarui.");
    });

    els.saveSyncBtn.addEventListener("click", () => {
      const url = els.syncUrlInput.value.trim();
      state.syncUrl = url;
      localStorage.setItem(STORAGE_KEYS.SYNC_URL, url);
      renderPublicView();
      if (url) fetchRemoteRsvps(true);
    });

    els.clearSyncBtn.addEventListener("click", () => {
      state.syncUrl = "";
      els.syncUrlInput.value = "";
      localStorage.setItem(STORAGE_KEYS.SYNC_URL, "");
      renderPublicView();
      state.rsvps = loadLocalRsvps();
      renderAdminDashboard();
      showToast("Kembali ke Mode Lokal.");
    });

    els.exportConfigBtn.addEventListener("click", exportConfigJs);
  }

  let adminPollTimer = null;
  function openAdminModal() {
    populateAdminInputs();
    renderAdminDashboard();
    renderAdminGallery();
    switchAdminTab("daftar");
    els.adminModal.classList.add("is-open");
    syncModalBodyLock();
    if (state.syncUrl) {
      fetchRemoteRsvps(false);
      clearInterval(adminPollTimer);
      adminPollTimer = setInterval(() => {
        if (!els.adminModal.classList.contains("is-open")) {
          clearInterval(adminPollTimer);
          return;
        }
        if (state.syncUrl) fetchRemoteRsvps(false);
      }, 10000);
    }
  }

  function switchAdminTab(name) {
    document.querySelectorAll(".admin-tab").forEach((t) => {
      t.classList.toggle("is-active", t.dataset.adminTab === name);
    });
    document.querySelectorAll(".admin-panel").forEach((p) => {
      p.classList.toggle("is-active", p.dataset.adminPanel === name);
    });
  }

  let rsvpHideTimer = null;
  let rsvpFadeTimer = null;

  function restoreRsvpForm() {
    clearTimeout(rsvpHideTimer);
    clearTimeout(rsvpFadeTimer);
    els.rsvpSuccessBox.classList.remove("is-fading-out");
    els.rsvpSuccessBox.hidden = true;
    els.rsvpForm.reset();
    els.guestCountGroup.hidden = true;
    els.rsvpForm.hidden = false;
  }

  async function handleRsvpSubmit(e) {
    e.preventDefault();
    const name = els.guestNameInput.value.trim();
    const status = document.querySelector('input[name="attendance"]:checked')?.value;

    if (!name || !status) {
      showToast("Lengkapi nama dan pilih Hadir atau Tidak Hadir.");
      return;
    }

    let guestCount = 0;
    if (status === "hadir") {
      const selectedCount = Number(document.querySelector('input[name="guestCount"]:checked')?.value || 1);
      if (!Number.isInteger(selectedCount) || selectedCount < 1 || selectedCount > 3) {
        showToast("Jumlah orang yang datang minimal 1 dan maksimal 3 orang.");
        return;
      }
      guestCount = selectedCount;
    }

    const entry = {
      id: "rsvp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      name,
      status,
      guestCount,
      createdAt: new Date().toISOString()
    };

    els.submitRsvpBtn.disabled = true;
    els.submitRsvpBtn.textContent = "Menyimpan...";

    try {
      if (state.syncUrl) {
        await postRemoteRsvp(entry);
      }
    } catch (err) {
      console.warn("Gagal sync online, tersimpan lokal:", err);
    }

    state.rsvps.unshift(entry);
    saveLocalRsvps();
    if (state.adminUnlocked) renderAdminDashboard();

    clearTimeout(rsvpHideTimer);
    clearTimeout(rsvpFadeTimer);
    els.rsvpSuccessBox.classList.remove("is-fading-out");
    els.rsvpForm.reset();
    els.guestCountGroup.hidden = true;
    els.rsvpForm.hidden = true;
    els.rsvpSuccessBox.hidden = false;
    els.successTitle.textContent = `Selamat & Terima Kasih, ${name}!`;
    els.successDesc.textContent =
      status === "hadir"
        ? `Konfirmasi Hadir untuk ${guestCount} orang telah tersimpan. Sampai jumpa di acara!`
        : "Konfirmasi Tidak Hadir Anda telah tersimpan. Terima kasih atas doa dan perhatiannya.";

    launchCelebrationBurst();
    els.submitRsvpBtn.disabled = false;
    els.submitRsvpBtn.textContent = "Kirim Konfirmasi";

    // Setelah 3 detik, tulisan ucapan selamat memudar lalu hilang dan form kembali siap
    rsvpFadeTimer = setTimeout(() => {
      els.rsvpSuccessBox.classList.add("is-fading-out");
      rsvpHideTimer = setTimeout(() => {
        restoreRsvpForm();
      }, 360);
    }, 3000);
  }

  async function fetchRemoteRsvps(notify = false) {
    if (!state.syncUrl) return;
    try {
      const res = await fetch(state.syncUrl, { method: "GET" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const text = await res.text();
      let payload;
      try {
        payload = JSON.parse(text);
      } catch {
        els.syncModeTag.textContent = "Akses Apps Script harus 'Anyone'";
        if (els.adminSyncAlert) {
          els.adminSyncAlert.hidden = false;
          els.adminSyncAlert.textContent =
            "Koneksi Google Sheets masih terkunci login Google. Data di bawah hanya data lokal perangkat ini, sehingga HP & Laptop belum sama. Pastikan Apps Script dibuat pakai @gmail.com pribadi dengan izin 'Who has access: Anyone'.";
        }
        if (notify) showToast("Apps Script masih terkunci login Google. Ubah 'Who has access' ke 'Anyone'.");
        return;
      }
      const rows = Array.isArray(payload) ? payload : payload.data;
      if (Array.isArray(rows)) {
        els.syncModeTag.textContent = "Online Sync Aktif";
        if (els.adminSyncAlert) els.adminSyncAlert.hidden = true;
        state.rsvps = rows.map((r, idx) => {
          const isTidak = r.status === "tidak_hadir";
          const rawCount = Number(r.guestCount);
          const count = isTidak ? 0 : Math.min(3, Math.max(1, Number.isFinite(rawCount) && rawCount > 0 ? rawCount : 1));
          return {
            id: r.id || `remote-${idx}`,
            name: r.name || "Tamu",
            status: isTidak ? "tidak_hadir" : "hadir",
            guestCount: count,
            createdAt: r.createdAt || new Date().toISOString()
          };
        });
        saveLocalRsvps();
        renderAdminDashboard();
        if (notify) showToast("Daftar hadir online disinkronkan.");
      }
    } catch (err) {
      console.warn("Gagal sinkronisasi:", err);
      els.syncModeTag.textContent = "Gagal Koneksi Sheet";
      if (els.adminSyncAlert) {
        els.adminSyncAlert.hidden = false;
        els.adminSyncAlert.textContent =
          "Gagal terhubung ke Google Sheets (data masih lokal perangkat ini, belum sinkron antara HP & Laptop). Pastikan Apps Script sudah di-deploy dengan akses 'Anyone' / 'Siapa saja'.";
      }
      if (notify) showToast("Gagal terhubung ke Google Sheets. Cek izin akses 'Anyone'.");
    }
  }

  async function postRemoteRsvp(entry) {
    const res = await fetch(state.syncUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(entry)
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      if (json && json.ok === false) throw new Error("Apps Script error");
    } catch {
      throw new Error("Respon bukan JSON (kemungkinan akses Apps Script belum diset ke 'Anyone').");
    }
  }

  function resizeImageFile(file, maxSide, callback) {
    if (!file.type.startsWith("image/")) {
      showToast("Pilih file gambar (JPG, PNG, WebP).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02 }
    );
    items.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 60, 240)}ms`;
      observer.observe(el);
    });
    // Safety fallback so cards never stay hidden on tall mobile screens
    setTimeout(() => {
      items.forEach((el) => el.classList.add("is-visible"));
    }, 900);
  }

  // Lightweight gold floating dust particles + celebration burst
  const burstParticles = [];
  function initSparkleCanvas() {
    const canvas = els.sparkleCanvas;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    const dust = Array.from({ length: 22 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 2.1,
      vy: -(0.18 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.2 + Math.random() * 0.45
    }));

    function tick() {
      ctx.clearRect(0, 0, w, h);

      for (const p of dust) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(234, 209, 141, ${p.alpha})`;
        ctx.fill();
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.14;
        b.life -= 0.016;
        if (b.life <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.size, b.size * 0.6);
        ctx.globalAlpha = 1;
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  function launchCelebrationBurst() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.55;
    const colors = ["#d4af37", "#fbf3d5", "#34d399", "#ead18d"];
    for (let i = 0; i < 42; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 5.5;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: 5 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 1
      });
    }
  }

  function updateSharePreview() {
    const base = window.location.href.split("?")[0];
    const guest = els.shareGuestInput.value.trim();
    const link = guest ? `${base}?to=${encodeURIComponent(guest)}` : base;
    els.shareLinkPreview.textContent = link;

    const p = state.profile;
    const fullName = p.graduateTitle ? `${p.graduateName}, ${p.graduateTitle}` : p.graduateName;
    const waText = `Salam sejahtera.\nMengundang ${guest || "Bapak/Ibu/Saudara/i"} pada acara syukuran wisuda ${fullName}.\n\nBuka undangan & konfirmasi kehadiran:\n${link}`;
    els.waShareBtn.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
  }

  function exportConfigJs() {
    const p = state.profile;
    const payload = {
      adminPin: state.adminPin,
      photoUrl: p.photoUrl || defaultConfig.photoUrl,
      photoPositionY: Number.isFinite(Number(p.photoPositionY)) ? Number(p.photoPositionY) : 20,
      photoZoom: Number.isFinite(Number(p.photoZoom)) ? Number(p.photoZoom) : 100,
      badgeLabel: p.badgeLabel || defaultConfig.badgeLabel,
      graduateName: p.graduateName || defaultConfig.graduateName,
      graduateTitle: p.graduateTitle || "",
      university: p.university || defaultConfig.university,
      greetingTitle: p.greetingTitle || "Kata Sambutan",
      welcomeMessage: p.welcomeMessage || defaultConfig.welcomeMessage,
      eventDateLabel: p.eventDateLabel || defaultConfig.eventDateLabel,
      eventTimeLabel: p.eventTimeLabel || defaultConfig.eventTimeLabel,
      venueName: p.venueName || defaultConfig.venueName,
      mapsUrl: p.mapsUrl || defaultConfig.mapsUrl,
      galleryPhotos: Array.isArray(p.galleryPhotos) ? p.galleryPhotos : cloneDefaultGallery(),
      syncApiUrl: state.syncUrl || ""
    };

    const content =
      "/**\n" +
      " * KONFIGURASI UNDANGAN WISUDA (Diekspor dari Panel Admin)\n" +
      " * Upload file ini ke repository GitHub Anda untuk memperbarui tampilan di semua HP.\n" +
      " */\n" +
      "window.UNDANGAN_CONFIG = " +
      JSON.stringify(payload, null, 2) +
      ";\n";

    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("config.js berhasil diunduh! Upload ke GitHub agar tampil di semua HP.");
  }

  function exportCsv() {
    if (state.rsvps.length === 0) {
      showToast("Belum ada data daftar hadir.");
      return;
    }
    const headers = ["Nama", "Status", "Jumlah Orang", "Waktu Konfirmasi"];
    const rows = state.rsvps.map((r) => [
      r.name,
      r.status === "hadir" ? "Hadir" : "Tidak Hadir",
      r.status === "hadir" ? Math.min(3, Math.max(1, Number(r.guestCount) || 1)) : 0,
      formatDateTime(r.createdAt)
    ]);
    const csv =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daftar-hadir-wisuda-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("File CSV berhasil diunduh.");
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 3000);
  }

  function formatDateTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
