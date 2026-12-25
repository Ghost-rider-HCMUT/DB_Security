(function () {
  const STORAGE_DONE = 'dbsec_completed_lessons_v2';
  const STORAGE_CHECKS = 'dbsec_checklist_v2';
  const STORAGE_THEME = 'dbsec_theme_v1';
  const STORAGE_LAST_IMPERVA = 'dbsec_last_imperva_v1';
  const STORAGE_LAST_CCNA = 'dbsec_last_ccna_v1';
  const STORAGE_FONT = 'dbsec_font_size_v1';
  const STORAGE_FLOW = 'dbsec_svg_flow_v1';
  const BOOK_TOTALS = { imperva: 12, ccna: 10 };

  // Clear legacy v1 pre-seeded completion key so Lesson 1 starts cleanly unchecked
  try {
    localStorage.removeItem('dbsec_completed_lessons_v1');
    localStorage.removeItem('dbsec_checklist_v1');
  } catch {}

  const rootPath = document.body.dataset.root || './';
  const currentLessonId = document.body.dataset.lessonId || '';
  const currentBook = document.body.dataset.book || 'imperva';

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  // 1. Theme toggle
  const savedTheme = localStorage.getItem(STORAGE_THEME) || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  const themeBtn = document.getElementById('themeToggle');
  function syncThemeIcon() {
    if (!themeBtn) return;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    themeBtn.textContent = isLight ? '🌙' : '☀️';
    themeBtn.title = isLight ? 'Chuyển sang giao diện Tối' : 'Chuyển sang giao diện Sáng';
  }
  syncThemeIcon();
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(STORAGE_THEME, next);
      syncThemeIcon();
    });
  }

  // 2. Mobile Sidebar
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const menuBtn = document.getElementById('menuToggle');
  function closeSidebar() {
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
  }
  if (menuBtn && sidebar && backdrop) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      backdrop.classList.toggle('open');
    });
    backdrop.addEventListener('click', closeSidebar);
  }

  // 3. Reading Progress Bar
  const readBar = document.getElementById('readProgress');
  if (readBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      readBar.style.width = pct.toFixed(1) + '%';
    }, { passive: true });
  }

  // 4. Completed lessons tracking (Dual-Book: Imperva 12 + CCNA 10)
  if (currentLessonId) {
    if (currentLessonId.startsWith('ccna-')) {
      localStorage.setItem(STORAGE_LAST_CCNA, currentLessonId);
    } else if (currentLessonId.startsWith('bai-')) {
      localStorage.setItem(STORAGE_LAST_IMPERVA, currentLessonId);
    }
  }

  function getCompletedSet() {
    const arr = readJson(STORAGE_DONE, []);
    return new Set(Array.isArray(arr) ? arr : []);
  }

  function saveCompletedSet(set) {
    writeJson(STORAGE_DONE, Array.from(set));
  }

  function getBookStats(doneSet, book) {
    const prefix = book === 'ccna' ? 'ccna-' : 'bai-';
    const total = BOOK_TOTALS[book] || 12;
    let count = 0;
    doneSet.forEach((id) => {
      if (id.startsWith(prefix)) count++;
    });
    const pct = Math.round((count / total) * 100);
    const unit = book === 'ccna' ? 'chương' : 'bài';
    return { count, total, pct, unit };
  }

  function renderCompletionUI() {
    const doneSet = getCompletedSet();
    const imp = getBookStats(doneSet, 'imperva');
    const ccna = getBookStats(doneSet, 'ccna');
    const activeStats = currentBook === 'ccna' ? ccna : imp;
    const totalAll = imp.total + ccna.total;
    const doneAll = imp.count + ccna.count;

    // Book-specific progress widgets (on Home Library cards & Sidebar)
    document.querySelectorAll('[data-book-progress-text]').forEach((el) => {
      const b = el.dataset.bookProgressText;
      const st = b === 'ccna' ? ccna : imp;
      el.textContent = `${st.count}/${st.total} ${st.unit} (${st.pct}%)`;
    });
    document.querySelectorAll('[data-book-progress-fill]').forEach((el) => {
      const b = el.dataset.bookProgressFill;
      const st = b === 'ccna' ? ccna : imp;
      el.style.width = st.pct + '%';
    });

    // Current-book sidebar & topbar pills
    document.querySelectorAll('[data-progress-text]').forEach((el) => {
      if (currentBook === 'library') {
        const pctAll = Math.round((doneAll / totalAll) * 100);
        el.textContent = `${doneAll}/${totalAll} bài (${pctAll}%)`;
      } else {
        el.textContent = `${activeStats.count}/${activeStats.total} ${activeStats.unit} (${activeStats.pct}%)`;
      }
    });
    document.querySelectorAll('[data-progress-pill]').forEach((el) => {
      if (currentBook === 'library') {
        el.textContent = `✓ ${doneAll}/${totalAll} tổng`;
      } else {
        el.textContent = `✓ ${activeStats.count}/${activeStats.total} ${activeStats.unit}`;
      }
    });
    document.querySelectorAll('[data-progress-fill]').forEach((el) => {
      if (currentBook === 'library') {
        el.style.width = Math.round((doneAll / totalAll) * 100) + '%';
      } else {
        el.style.width = activeStats.pct + '%';
      }
    });

    document.querySelectorAll('.sidebar-link[data-lesson-id]').forEach((link) => {
      const id = link.dataset.lessonId;
      const dot = link.querySelector('.lesson-dot');
      if (doneSet.has(id)) {
        link.classList.add('completed');
        if (dot) dot.textContent = '✓';
      } else {
        link.classList.remove('completed');
        if (dot) dot.textContent = link.dataset.lessonNum || '';
      }
    });

    document.querySelectorAll('.lesson-card[data-lesson-id]').forEach((card) => {
      const id = card.dataset.lessonId;
      const pill = card.querySelector('.lesson-status-pill');
      if (doneSet.has(id)) {
        card.classList.add('completed');
        if (pill) pill.textContent = '✓ Đã hoàn thành';
      } else {
        card.classList.remove('completed');
        if (pill) pill.textContent = 'Chưa học';
      }
    });

    if (currentLessonId) {
      const isDone = doneSet.has(currentLessonId);
      const labelUnit = currentLessonId.startsWith('ccna-') ? 'chương này' : 'bài này';
      document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
        btn.classList.toggle('is-done', isDone);
        if (btn.classList.contains('msb-done')) {
          btn.textContent = isDone ? '✓ Đã xong' : '○ Hoàn thành';
        } else {
          btn.textContent = isDone ? `✓ Đã hoàn thành ${labelUnit}` : `○ Đánh dấu hoàn thành ${labelUnit}`;
        }
      });
    }

    // Smart "Continue learning" button on Imperva or CCNA Hub
    const continueBtn = document.getElementById('continueLearningBtn');
    if (continueBtn) {
      const isCcna = currentBook === 'ccna';
      const lastId = localStorage.getItem(isCcna ? STORAGE_LAST_CCNA : STORAGE_LAST_IMPERVA);
      let targetCard = lastId ? document.querySelector(`.lesson-card[data-lesson-id="${lastId}"]`) : null;
      if (!targetCard) {
        targetCard = document.querySelector('.lesson-card[data-lesson-id]:not(.completed)') || document.querySelector('.lesson-card[data-lesson-id]');
      }
      if (targetCard) {
        continueBtn.href = targetCard.getAttribute('href');
        const num = targetCard.dataset.lessonNum || '1';
        const hasHistory = !!lastId || (isCcna ? ccna.count > 0 : imp.count > 0);
        const verb = hasHistory ? 'Tiếp tục học' : 'Bắt đầu học';
        const unitLabel = isCcna ? 'Chương' : 'Bài';
        continueBtn.textContent = `▶ ${verb} ${unitLabel} ${num}`;
      }
    }
  }

  document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentLessonId) return;
      const doneSet = getCompletedSet();
      if (doneSet.has(currentLessonId)) {
        doneSet.delete(currentLessonId);
      } else {
        doneSet.add(currentLessonId);
      }
      saveCompletedSet(doneSet);
      renderCompletionUI();
    });
  });

  const resetProgressBtn = document.getElementById('resetProgressBtn');
  if (resetProgressBtn) {
    resetProgressBtn.addEventListener('click', () => {
      const isCcna = currentBook === 'ccna';
      const subjectName = isCcna ? 'CCNA 200-301' : 'Imperva DB Security';
      const prefix = isCcna ? 'ccna-' : 'bai-';
      if (!confirm(`Đặt lại tiến độ và checklist của riêng môn "${subjectName}" về 0%? (Môn kia vẫn giữ nguyên)`)) return;
      const doneSet = getCompletedSet();
      Array.from(doneSet).forEach((id) => {
        if (id.startsWith(prefix)) doneSet.delete(id);
      });
      saveCompletedSet(doneSet);
      const checks = readJson(STORAGE_CHECKS, {});
      Object.keys(checks).forEach((k) => {
        if (k.startsWith(prefix)) delete checks[k];
      });
      writeJson(STORAGE_CHECKS, checks);
      try {
        localStorage.removeItem(isCcna ? STORAGE_LAST_CCNA : STORAGE_LAST_IMPERVA);
      } catch {}
      document.querySelectorAll('.task-item input[type="checkbox"]').forEach((cb) => {
        cb.checked = false;
        cb.closest('.task-item').classList.remove('checked');
      });
      renderCompletionUI();
    });
  }

  renderCompletionUI();

  // 4b. Dual-Volume CCNA PDF Reader Switcher (on ccna/reader.html)
  const pdfFrame = document.getElementById('ccnaPdfFrame');
  const pdfDownloadLink = document.getElementById('ccnaPdfDownload');
  const pdfOpenTabLink = document.getElementById('ccnaPdfOpenTab');
  const pdfMobileOpen = document.getElementById('ccnaPdfMobileOpen');
  const pdfVolBtns = document.querySelectorAll('[data-pdf-vol]');
  if (pdfFrame && pdfVolBtns.length > 0) {
    const VOL_FILES = {
      vol1: './pdf/CCNA-200-301-Official-Cert-Guide-Volume-1.pdf',
      vol2: './pdf/CCNA-200-301-Official-Cert-Guide-Volume-2.pdf',
    };
    function selectVol(volKey) {
      const file = VOL_FILES[volKey] || VOL_FILES.vol1;
      pdfFrame.src = file;
      if (pdfDownloadLink) {
        pdfDownloadLink.href = file;
        pdfDownloadLink.download = file.split('/').pop();
      }
      if (pdfOpenTabLink) pdfOpenTabLink.href = file;
      if (pdfMobileOpen) pdfMobileOpen.href = file;
      pdfVolBtns.forEach((b) => b.classList.toggle('active', b.dataset.pdfVol === volKey));
    }
    const hashVol = location.hash.replace('#', '');
    if (hashVol === 'vol2') selectVol('vol2');
    pdfVolBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectVol(btn.dataset.pdfVol));
    });
  }

  // Auto-collapse Mobile Inline TOC after selecting a section
  document.querySelectorAll('.mobile-toc a').forEach((a) => {
    a.addEventListener('click', () => {
      const det = a.closest('details.mobile-toc');
      if (det) det.open = false;
    });
  });

  // 5. Interactive Checklists (Section 8)
  const checkState = readJson(STORAGE_CHECKS, {});
  document.querySelectorAll('.task-item input[type="checkbox"]').forEach((cb) => {
    const id = cb.id;
    if (id in checkState) {
      cb.checked = !!checkState[id];
    }
    cb.closest('.task-item').classList.toggle('checked', cb.checked);
    cb.addEventListener('change', () => {
      checkState[id] = cb.checked;
      writeJson(STORAGE_CHECKS, checkState);
      cb.closest('.task-item').classList.toggle('checked', cb.checked);
    });
  });

  // 6. Code Block Copy Buttons
  document.querySelectorAll('.copy-code-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const wrap = btn.closest('.code-block-wrap');
      const code = wrap ? wrap.querySelector('pre code') : null;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.textContent);
        btn.textContent = '✓ Đã chép';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Sao chép';
          btn.classList.remove('copied');
        }, 1800);
      } catch {
        btn.textContent = 'Lỗi copy';
      }
    });
  });

  // 7. Expand / Collapse All Answers
  const expandAllBtn = document.getElementById('expandAllDetails');
  const collapseAllBtn = document.getElementById('collapseAllDetails');
  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', () => {
      document.querySelectorAll('.article-body details').forEach((d) => (d.open = true));
    });
  }
  if (collapseAllBtn) {
    collapseAllBtn.addEventListener('click', () => {
      document.querySelectorAll('.article-body details').forEach((d) => (d.open = false));
    });
  }

  // 8. SVG Lightbox Modal (True width-based zoom so panning never clips top/left edges)
  const lightbox = document.getElementById('lightboxOverlay');
  const lightboxBody = lightbox ? lightbox.querySelector('.lightbox-body') : null;
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lbZoomResetBtn = document.getElementById('lbZoomReset');
  let zoomScale = 1;

  function applyZoom() {
    if (!lightboxImg) return;
    if (zoomScale <= 1) {
      lightboxImg.style.width = '';
      if (lightboxBody) lightboxBody.classList.remove('is-zoomed');
    } else {
      const baseW = Math.min(window.innerWidth * 0.94, 1320);
      lightboxImg.style.width = Math.round(baseW * zoomScale) + 'px';
      if (lightboxBody) lightboxBody.classList.add('is-zoomed');
    }
    if (lbZoomResetBtn) lbZoomResetBtn.textContent = Math.round(zoomScale * 100) + '%';
  }

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    if (lightboxTitle) lightboxTitle.textContent = title || 'Sơ đồ Vector SVG';
    zoomScale = 1;
    applyZoom();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.diagram-figure').forEach((fig) => {
    const img = fig.querySelector('.diagram-stage img');
    const stage = fig.querySelector('.diagram-stage');
    const btn = fig.querySelector('.diagram-zoom-btn');
    const caption = fig.querySelector('.diagram-caption');
    const open = () => img && openLightbox(img.src, caption ? caption.textContent : img.alt);
    if (stage) stage.addEventListener('click', open);
    if (btn) btn.addEventListener('click', open);
  });

  const lbZoomIn = document.getElementById('lbZoomIn');
  const lbZoomOut = document.getElementById('lbZoomOut');
  const lbZoomReset = document.getElementById('lbZoomReset');
  const lbClose = document.getElementById('lbClose');
  if (lbZoomIn) lbZoomIn.addEventListener('click', () => { zoomScale = Math.min(2.6, zoomScale + 0.25); applyZoom(); });
  if (lbZoomOut) lbZoomOut.addEventListener('click', () => { zoomScale = Math.max(0.6, zoomScale - 0.25); applyZoom(); });
  if (lbZoomReset) lbZoomReset.addEventListener('click', () => { zoomScale = 1; applyZoom(); });
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-body')) closeLightbox();
    });
  }

  // 9. Right-side TOC ScrollSpy
  const tocLinks = Array.from(document.querySelectorAll('.toc-item a'));
  if (tocLinks.length > 0) {
    const headings = tocLinks
      .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
      .filter(Boolean);

    function updateActiveToc() {
      let currentId = headings[0] ? headings[0].id : '';
      const scrollPos = window.scrollY + 110;
      for (const h of headings) {
        if (h.offsetTop <= scrollPos) currentId = h.id;
      }
      tocLinks.forEach((a) => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
      });
    }
    window.addEventListener('scroll', updateActiveToc, { passive: true });
    updateActiveToc();
  }

  // 10. Glossary Live Table Filter
  const glossaryInput = document.getElementById('glossaryFilterInput');
  const glossaryCount = document.getElementById('glossaryFilterCount');
  if (glossaryInput) {
    const rows = Array.from(document.querySelectorAll('.article-body tbody tr'));
    const total = rows.length;
    if (glossaryCount) glossaryCount.textContent = `${total} mục`;
    glossaryInput.addEventListener('input', () => {
      const q = glossaryInput.value.trim().toLowerCase();
      let shown = 0;
      rows.forEach((tr) => {
        const match = !q || tr.textContent.toLowerCase().includes(q);
        tr.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      if (glossaryCount) glossaryCount.textContent = `${shown}/${total} mục`;
    });
  }

  // 11. Global Search Modal (Ctrl + K)
  const searchModal = document.getElementById('searchModal');
  const searchInput = document.getElementById('globalSearchInput');
  const searchResults = document.getElementById('globalSearchResults');
  const searchBtn = document.getElementById('searchTrigger');
  let searchIndex = null;

  async function loadSearchIndex() {
    if (searchIndex) return searchIndex;
    if (Array.isArray(window.DBSEC_SEARCH_INDEX) && window.DBSEC_SEARCH_INDEX.length > 0) {
      searchIndex = window.DBSEC_SEARCH_INDEX;
      return searchIndex;
    }
    try {
      const res = await fetch(rootPath + 'search-index.json');
      searchIndex = await res.json();
    } catch {
      searchIndex = [];
    }
    return searchIndex;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  let searchScope = currentBook === 'library' ? 'all' : currentBook;
  const scopeBtns = document.querySelectorAll('[data-search-scope]');
  function syncScopeBtns() {
    scopeBtns.forEach((b) => b.classList.toggle('active', b.dataset.searchScope === searchScope));
  }
  syncScopeBtns();
  scopeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      searchScope = b.dataset.searchScope;
      syncScopeBtns();
      if (searchInput) runSearch(searchInput.value);
    });
  });

  async function runSearch(query) {
    const data = await loadSearchIndex();
    const q = query.trim().toLowerCase();
    if (!q) {
      const hint = searchScope === 'ccna'
        ? 'Gõ từ khóa CCNA (vd: <code>OSPF</code>, <code>VLAN</code>, <code>ACL</code>, <code>VLSM</code>, <code>DAI</code>, <code>HSRP</code>, <code>Ansible</code>)...'
        : searchScope === 'imperva'
        ? 'Gõ từ khóa Imperva (vd: <code>TLS 1.3</code>, <code>UUT</code>, <code>SPAN</code>, <code>X6530</code>, <code>CEF</code>, <code>pgaudit</code>)...'
        : 'Gõ từ khóa bất kỳ trong cả 2 môn (vd: <code>OSPF</code>, <code>ACL</code>, <code>TLS 1.3</code>, <code>UUT</code>, <code>VLAN</code>)...';
      searchResults.innerHTML = `<div class="search-empty">${hint}</div>`;
      return;
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const item of data) {
      if (searchScope !== 'all' && item.book && item.book !== searchScope) continue;
      const titleLow = item.title.toLowerCase();
      const textLow = item.text.toLowerCase();
      let score = 0;
      let matchedAll = true;
      for (const t of tokens) {
        const inTitle = titleLow.includes(t);
        const inText = textLow.includes(t);
        if (!inTitle && !inText) {
          matchedAll = false;
          break;
        }
        if (inTitle) score += 10;
        if (inText) score += 2;
      }
      if (matchedAll) scored.push({ item, score });
    }
    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 18);
    if (!top.length) {
      searchResults.innerHTML = `<div class="search-empty">Không tìm thấy kết quả cho "<strong>${escapeHtml(query)}</strong>".</div>`;
      return;
    }
    searchResults.innerHTML = top
      .map(({ item }) => {
        const idx = item.text.toLowerCase().indexOf(tokens[0]);
        const start = Math.max(0, idx - 55);
        const rawSnippet = item.text.slice(start, start + 165).trim();
        const snippet = (start > 0 ? '…' : '') + escapeHtml(rawSnippet) + (start + 165 < item.text.length ? '…' : '');
        return `
          <a class="search-result-item" href="${rootPath}${item.url}">
            <div class="search-result-meta">${escapeHtml(item.category)}</div>
            <div class="search-result-title">${escapeHtml(item.title)}</div>
            <div class="search-result-snippet">${snippet}</div>
          </a>`;
      })
      .join('');
  }

  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.add('open');
    loadSearchIndex();
    if (searchInput) {
      searchInput.focus();
      runSearch(searchInput.value);
    }
  }

  function closeSearch() {
    if (searchModal) searchModal.classList.remove('open');
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
  }
  let selectedSearchIdx = -1;
  function updateSearchHighlight() {
    const items = Array.from(searchResults.querySelectorAll('.search-result-item'));
    items.forEach((el, idx) => el.classList.toggle('is-selected', idx === selectedSearchIdx));
    if (selectedSearchIdx >= 0 && items[selectedSearchIdx]) {
      items[selectedSearchIdx].scrollIntoView({ block: 'nearest' });
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      selectedSearchIdx = -1;
      runSearch(searchInput.value);
    });
    searchInput.addEventListener('keydown', (e) => {
      const items = Array.from(searchResults.querySelectorAll('.search-result-item'));
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedSearchIdx = (selectedSearchIdx + 1) % items.length;
        updateSearchHighlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedSearchIdx = (selectedSearchIdx - 1 + items.length) % items.length;
        updateSearchHighlight();
      } else if (e.key === 'Enter' && selectedSearchIdx >= 0 && items[selectedSearchIdx]) {
        e.preventDefault();
        window.location.href = items[selectedSearchIdx].getAttribute('href');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchModal && searchModal.classList.contains('open')) closeSearch();
      else openSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
      closeLightbox();
      closeSidebar();
    }
  });

  // 12. Toast helper & Download Offline feedback
  const toastEl = document.getElementById('toastBanner');
  let toastTimer = null;
  function showToast(htmlMsg, duration = 6000) {
    if (!toastEl) return;
    toastEl.innerHTML = htmlMsg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  document.querySelectorAll('[data-offline-download]').forEach((el) => {
    el.addEventListener('click', () => {
      showToast(
        '<strong>⬇ Đang tải DB-Security-Academy-Offline.zip</strong><br/>Giải nén xong bạn mở thẳng file <code>index.html</code> là học ngay không cần mạng (đủ 12 bài, 43 sơ đồ SVG &amp; Tìm kiếm <code>Ctrl+K</code>)!'
      );
    });
  });

  // 13. PWA Install App button & Service Worker (for instant desktop launch)
  let deferredInstallPrompt = null;
  const installBtns = document.querySelectorAll('[data-pwa-install]');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtns.forEach((btn) => {
      btn.style.display = 'inline-flex';
    });
  });

  installBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        showToast('<strong>✅ Đã cài DB Security Academy ra Desktop!</strong><br/>Lần sau bạn mở thẳng từ biểu tượng ngoài màn hình.');
      }
      deferredInstallPrompt = null;
      installBtns.forEach((b) => (b.style.display = 'none'));
    });
  });

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(rootPath + 'sw.js').catch(() => {});
    });
  }

  // 14. Global SVG Flow Animation Toggle (Animated <-> Static SVGs)
  const flowToggleBtn = document.getElementById('flowToggleBtn');
  let flowEnabled = localStorage.getItem(STORAGE_FLOW) !== 'off';
  function applySvgFlowMode() {
    document.querySelectorAll('.diagram-stage img[data-anim-src]').forEach((img) => {
      const target = flowEnabled ? img.dataset.animSrc : img.dataset.staticSrc;
      if (target && img.getAttribute('src') !== target) {
        img.setAttribute('src', target);
      }
    });
    if (flowToggleBtn) {
      flowToggleBtn.setAttribute('aria-pressed', String(flowEnabled));
      flowToggleBtn.textContent = flowEnabled ? '✨' : '⏸';
      flowToggleBtn.title = flowEnabled ? 'Hiệu ứng Flow SVG: Đang BẬT (bấm để tắt)' : 'Hiệu ứng Flow SVG: Đang TẮT (bấm để bật)';
    }
  }
  applySvgFlowMode();
  if (flowToggleBtn) {
    flowToggleBtn.addEventListener('click', () => {
      flowEnabled = !flowEnabled;
      localStorage.setItem(STORAGE_FLOW, flowEnabled ? 'on' : 'off');
      applySvgFlowMode();
      showToast(flowEnabled ? '✨ Đã <strong>BẬT</strong> hiệu ứng dòng chảy gói tin trên toàn bộ 43 sơ đồ SVG.' : '⏸ Đã <strong>TẠM DỪNG</strong> hiệu ứng động trên sơ đồ SVG.', 3000);
    });
  }

  // 15. Reader Font Size Comfort Controls (A- / A+)
  const savedFont = Number(localStorage.getItem(STORAGE_FONT) || 15.5);
  let currentFont = Number.isFinite(savedFont) ? Math.min(20, Math.max(13, savedFont)) : 15.5;
  function applyFontSize() {
    document.body.style.fontSize = currentFont + 'px';
  }
  applyFontSize();
  const fontDecBtn = document.getElementById('fontDecBtn');
  const fontIncBtn = document.getElementById('fontIncBtn');
  if (fontDecBtn) {
    fontDecBtn.addEventListener('click', () => {
      currentFont = Math.max(13, currentFont - 1);
      localStorage.setItem(STORAGE_FONT, String(currentFont));
      applyFontSize();
    });
  }
  if (fontIncBtn) {
    fontIncBtn.addEventListener('click', () => {
      currentFont = Math.min(20, currentFont + 1);
      localStorage.setItem(STORAGE_FONT, String(currentFont));
      applyFontSize();
    });
  }

  // 16. Back-to-top button
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      backToTopBtn.classList.toggle('visible', window.scrollY > 420);
    }, { passive: true });
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 17. Subtle Scroll Reveal on Cards & Diagram Figures
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('.lesson-card, .diagram-figure, .fl-card');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );
    targets.forEach((el) => {
      el.classList.add('reveal-ready');
      io.observe(el);
    });
  }
})();
