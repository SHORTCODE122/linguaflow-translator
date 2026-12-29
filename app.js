/**
 * LinguaFlow — Professional Universal Translator
 * Multi-engine failover (Google GTX -> MyMemory -> Lingva), auto-detect,
 * transliteration, dictionary meanings, Compare Mode, Speech I/O,
 * file drop upload, History & Favorites persistence.
 */
(function () {
  'use strict';

  const LANGUAGES = window.LINGUAFLOW_LANGUAGES || [];
  const LANG_MAP = new Map(LANGUAGES.map((l) => [l.code, l]));

  const STORAGE_KEYS = {
    prefs: 'linguaflow_prefs_v1',
    history: 'linguaflow_history_v1',
    favorites: 'linguaflow_favorites_v1',
    recentLangs: 'linguaflow_recent_langs_v1',
    compareLangs: 'linguaflow_compare_langs_v1'
  };

  const DEFAULT_SOURCE_TABS = ['auto', 'bn', 'en', 'hi', 'ar'];
  const DEFAULT_TARGET_TABS = ['en', 'bn', 'hi', 'es', 'ar'];

  const state = {
    sourceLang: 'auto',
    targetLang: 'en',
    detectedLang: null,
    sourceText: '',
    interpretedText: '',
    interpretedLang: null,
    literalOverride: false,
    lastInputText: '',
    translatedText: '',
    sourceTranslit: '',
    targetTranslit: '',
    dictionary: [],
    definitions: [],
    lastEngine: 'Ready',
    compareMode: false,
    compareLangs: loadJSON(STORAGE_KEYS.compareLangs, ['bn', 'hi', 'es']),
    compareResults: {},
    history: loadJSON(STORAGE_KEYS.history, []),
    favorites: loadJSON(STORAGE_KEYS.favorites, []),
    recentLangs: loadJSON(STORAGE_KEYS.recentLangs, ['bn', 'en', 'hi', 'es', 'ar']),
    drawerTab: 'history',
    langPickerMode: 'target', // 'source' | 'target' | 'compare'
    prefs: {
      theme: 'light',
      autoTranslate: true,
      phoneticMeaning: true,
      showTranslit: true,
      fontSize: 'md',
      speechRate: 1,
      debounceMs: 420,
      ...loadJSON(STORAGE_KEYS.prefs, {})
    }
  };

  let debounceTimer = null;
  let activeAbort = null;
  let compareAbort = null;
  let recognition = null;
  let isListening = false;
  let currentSpeakingBtn = null;
  let focusedLangIdx = -1;
  let renderedLangOptions = [];
  let lastSavedSignature = '';
  const translationCache = new Map();
  const phoneticCache = new Map();

  const $ = (id) => document.getElementById(id);

  const el = {
    html: document.documentElement,
    metaThemeColor: $('metaThemeColor'),
    installAppBtn: $('installAppBtn'),
    installModalBackdrop: $('installModalBackdrop'),
    closeInstallModalBtn: $('closeInstallModalBtn'),
    installModalActionBtn: $('installModalActionBtn'),
    compareToggleBtn: $('compareToggleBtn'),
    historyBtn: $('historyBtn'),
    historyBadge: $('historyBadge'),
    settingsBtn: $('settingsBtn'),
    settingsPopover: $('settingsPopover'),
    closeSettingsBtn: $('closeSettingsBtn'),
    shortcutsBtn: $('shortcutsBtn'),
    themeToggleBtn: $('themeToggleBtn'),

    autoTranslateToggle: $('autoTranslateToggle'),
    phoneticToggle: $('phoneticToggle'),
    translitToggle: $('translitToggle'),
    speechRateSelect: $('speechRateSelect'),
    debounceSelect: $('debounceSelect'),

    smartHintBanner: $('smartHintBanner'),
    smartHintText: $('smartHintText'),
    smartHintAction: $('smartHintAction'),

    sourceQuickTabs: $('sourceQuickTabs'),
    targetQuickTabs: $('targetQuickTabs'),
    sourceMoreBtn: $('sourceMoreBtn'),
    sourceMoreLabel: $('sourceMoreLabel'),
    targetMoreBtn: $('targetMoreBtn'),
    targetMoreLabel: $('targetMoreLabel'),
    swapBtn: $('swapBtn'),

    sourcePanel: $('sourcePanel'),
    sourceInput: $('sourceInput'),
    interpretedBar: $('interpretedBar'),
    interpretedLabel: $('interpretedLabel'),
    interpretedText: $('interpretedText'),
    useInterpretedBtn: $('useInterpretedBtn'),
    toggleLiteralBtn: $('toggleLiteralBtn'),
    detectedBadge: $('detectedBadge'),
    detectedBadgeText: $('detectedBadgeText'),
    clearBtn: $('clearBtn'),
    quickSamples: $('quickSamples'),
    micBtn: $('micBtn'),
    sourceSpeakBtn: $('sourceSpeakBtn'),
    pasteBtn: $('pasteBtn'),
    fileInput: $('fileInput'),
    sourceMetrics: $('sourceMetrics'),
    translateNowBtn: $('translateNowBtn'),

    targetStatusLabel: $('targetStatusLabel'),
    sourceTranslitPill: $('sourceTranslitPill'),
    expandOutputBtn: $('expandOutputBtn'),
    outputSkeleton: $('outputSkeleton'),
    outputError: $('outputError'),
    outputErrorMsg: $('outputErrorMsg'),
    retryTranslateBtn: $('retryTranslateBtn'),
    targetOutput: $('targetOutput'),
    targetTranslit: $('targetTranslit'),
    copyBtn: $('copyBtn'),
    copyBtnLabel: $('copyBtnLabel'),
    targetSpeakBtn: $('targetSpeakBtn'),
    favoriteBtn: $('favoriteBtn'),
    downloadBtn: $('downloadBtn'),
    targetMetrics: $('targetMetrics'),

    engineDot: $('engineDot'),
    engineStatusText: $('engineStatusText'),

    compareSection: $('compareSection'),
    compareGrid: $('compareGrid'),
    addCompareLangBtn: $('addCompareLangBtn'),

    dictionaryCard: $('dictionaryCard'),
    dictionaryBody: $('dictionaryBody'),

    langModalBackdrop: $('langModalBackdrop'),
    langModalTitle: $('langModalTitle'),
    closeLangModalBtn: $('closeLangModalBtn'),
    langSearchInput: $('langSearchInput'),
    langListContainer: $('langListContainer'),

    drawerBackdrop: $('drawerBackdrop'),
    tabHistory: $('tabHistory'),
    tabFavorites: $('tabFavorites'),
    closeDrawerBtn: $('closeDrawerBtn'),
    drawerSearchInput: $('drawerSearchInput'),
    drawerList: $('drawerList'),
    exportDrawerBtn: $('exportDrawerBtn'),
    clearDrawerBtn: $('clearDrawerBtn'),

    expandBackdrop: $('expandBackdrop'),
    expandLangTitle: $('expandLangTitle'),
    expandWordCount: $('expandWordCount'),
    expandCopyBtn: $('expandCopyBtn'),
    expandSpeakBtn: $('expandSpeakBtn'),
    closeExpandBtn: $('closeExpandBtn'),
    expandBody: $('expandBody'),
    expandTranslit: $('expandTranslit'),

    shortcutsBackdrop: $('shortcutsBackdrop'),
    closeShortcutsBtn: $('closeShortcutsBtn'),

    toastContainer: $('toastContainer')
  };

  /* -------------------- Helpers -------------------- */

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore quota errors */
    }
  }

  function getLang(code) {
    return LANG_MAP.get(code) || { code, name: code, native: code };
  }

  function formatLangName(code) {
    const lang = getLang(code);
    if (lang.code === 'auto') return 'Auto Detect';
    return lang.native && lang.native !== lang.name ? `${lang.name} (${lang.native})` : lang.name;
  }

  function countWords(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function isRTL(code) {
    return Boolean(getLang(code).rtl);
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2200);
  }

  function setStatus(type, text) {
    el.engineDot.className = `status-dot ${type}`;
    el.engineStatusText.textContent = text;
  }

  function applyPrefs() {
    el.html.setAttribute('data-theme', state.prefs.theme);
    if (el.metaThemeColor) {
      el.metaThemeColor.setAttribute('content', state.prefs.theme === 'dark' ? '#0b0f17' : '#2563eb');
    }
    el.autoTranslateToggle.checked = state.prefs.autoTranslate;
    el.phoneticToggle.checked = state.prefs.phoneticMeaning;
    el.translitToggle.checked = state.prefs.showTranslit;
    el.speechRateSelect.value = String(state.prefs.speechRate);
    el.debounceSelect.value = String(state.prefs.debounceMs);

    const fontMap = { sm: '1.08rem', md: '1.25rem', lg: '1.46rem' };
    el.html.style.setProperty('--editor-font-size', fontMap[state.prefs.fontSize] || fontMap.md);
    document.querySelectorAll('[data-font-size]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.fontSize === state.prefs.fontSize);
    });

    renderTranslit();
  }

  function savePrefs() {
    saveJSON(STORAGE_KEYS.prefs, state.prefs);
  }

  function addRecentLang(code) {
    if (!code || code === 'auto') return;
    state.recentLangs = [code, ...state.recentLangs.filter((c) => c !== code)].slice(0, 8);
    saveJSON(STORAGE_KEYS.recentLangs, state.recentLangs);
  }

  function updateDirection() {
    const srcCode = state.sourceLang === 'auto' ? state.detectedLang : state.sourceLang;
    el.sourceInput.dir = srcCode && isRTL(srcCode) ? 'rtl' : 'ltr';
    el.targetOutput.dir = isRTL(state.targetLang) ? 'rtl' : 'ltr';
    el.expandBody.dir = isRTL(state.targetLang) ? 'rtl' : 'ltr';
  }

  function updateMetrics() {
    const srcLen = state.sourceText.length;
    const srcWords = countWords(state.sourceText);
    el.sourceMetrics.textContent = srcLen === 0 ? '0 chars' : `${srcLen.toLocaleString()} chars · ${srcWords} ${srcWords === 1 ? 'word' : 'words'}`;

    const tgtLen = state.translatedText.length;
    const tgtWords = countWords(state.translatedText);
    el.targetMetrics.textContent = tgtLen === 0 ? '' : `${tgtWords} ${tgtWords === 1 ? 'word' : 'words'} · ${tgtLen.toLocaleString()} chars`;

    el.clearBtn.hidden = srcLen === 0;
    el.quickSamples.hidden = srcLen > 0;
    el.sourceSpeakBtn.disabled = srcLen === 0;

    const hasOutput = tgtLen > 0;
    el.copyBtn.disabled = !hasOutput;
    el.targetSpeakBtn.disabled = !hasOutput;
    el.favoriteBtn.disabled = !hasOutput;
    el.downloadBtn.disabled = !hasOutput;
    el.expandOutputBtn.disabled = !hasOutput;

    updateFavoriteButtonState();
    updateHistoryBadge();
  }

  function updateHistoryBadge() {
    const total = state.history.length;
    el.historyBadge.textContent = total > 99 ? '99+' : String(total);
    el.historyBadge.hidden = total === 0;
  }

  function autoResizeTextarea() {
    el.sourceInput.style.height = 'auto';
    const nextHeight = Math.max(195, Math.min(480, el.sourceInput.scrollHeight));
    el.sourceInput.style.height = `${nextHeight}px`;
  }

  /* -------------------- Quick Tabs & Language Picker -------------------- */

  function buildTabList(baseDefaults, activeCode) {
    const list = [...baseDefaults];
    if (!list.includes(activeCode)) {
      list[list.length - 1] = activeCode;
    }
    return list;
  }

  function renderQuickTabs() {
    const srcTabs = buildTabList(DEFAULT_SOURCE_TABS, state.sourceLang);
    el.sourceQuickTabs.innerHTML = '';
    srcTabs.forEach((code) => {
      const lang = getLang(code);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = `lang-tab${code === state.sourceLang ? ' active' : ''}`;
      btn.setAttribute('aria-selected', String(code === state.sourceLang));
      btn.textContent = code === 'auto' ? 'Auto Detect' : lang.name;
      btn.title = formatLangName(code);
      btn.addEventListener('click', () => setSourceLang(code));
      el.sourceQuickTabs.appendChild(btn);
    });

    const tgtTabs = buildTabList(DEFAULT_TARGET_TABS, state.targetLang);
    el.targetQuickTabs.innerHTML = '';
    tgtTabs.forEach((code) => {
      const lang = getLang(code);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = `lang-tab${code === state.targetLang ? ' active' : ''}`;
      btn.setAttribute('aria-selected', String(code === state.targetLang));
      btn.textContent = lang.name;
      btn.title = formatLangName(code);
      btn.addEventListener('click', () => setTargetLang(code));
      el.targetQuickTabs.appendChild(btn);
    });

    el.targetStatusLabel.textContent = formatLangName(state.targetLang);
    el.sourceInput.placeholder = state.sourceLang === 'auto'
      ? "Type in any language — even Banglish like 'ami bhalo achi'..."
      : `Type in ${formatLangName(state.sourceLang)}${getLang(state.sourceLang).itc ? ' (English letters or native script)' : ''}...`;

    el.sourceMoreLabel.textContent = DEFAULT_SOURCE_TABS.includes(state.sourceLang) ? 'All' : getLang(state.sourceLang).name;
    el.targetMoreLabel.textContent = DEFAULT_TARGET_TABS.includes(state.targetLang) ? 'All' : getLang(state.targetLang).name;
    updateDirection();
  }

  function setSourceLang(code) {
    if (code !== 'auto' && code === state.targetLang) {
      // Friendly auto-swap
      state.targetLang = state.sourceLang === 'auto' ? 'en' : state.sourceLang;
      if (state.targetLang === code) {
        state.targetLang = code === 'en' ? 'bn' : 'en';
      }
    }
    state.sourceLang = code;
    state.detectedLang = null;
    addRecentLang(code);
    renderQuickTabs();
    renderDetectedBadge();
    hideSmartHint();
    if (state.sourceText.trim()) triggerTranslation(true);
  }

  function setTargetLang(code) {
    if (code === 'auto') return;
    if (state.sourceLang !== 'auto' && code === state.sourceLang) {
      state.sourceLang = state.targetLang;
    }
    state.targetLang = code;
    addRecentLang(code);
    renderQuickTabs();
    hideSmartHint();
    if (state.sourceText.trim()) triggerTranslation(true);
  }

  function swapLanguages() {
    const prevSource = state.sourceLang;
    const prevTarget = state.targetLang;
    const effectiveSource = prevSource === 'auto' ? state.detectedLang : prevSource;

    if (!effectiveSource) {
      showToast('Type some text or pick a source language to swap');
      return;
    }

    el.swapBtn.classList.add('swapping');
    setTimeout(() => el.swapBtn.classList.remove('swapping'), 280);

    state.sourceLang = prevTarget;
    state.targetLang = effectiveSource;
    state.detectedLang = null;

    if (state.translatedText.trim()) {
      state.sourceText = state.translatedText;
      el.sourceInput.value = state.sourceText;
      autoResizeTextarea();
    }

    renderQuickTabs();
    renderDetectedBadge();
    hideSmartHint();
    updateMetrics();
    if (state.sourceText.trim()) triggerTranslation(true);
  }

  function openLangPicker(mode) {
    state.langPickerMode = mode;
    const titles = {
      source: 'Select source language',
      target: 'Select target language',
      compare: 'Add language to Compare'
    };
    el.langModalTitle.textContent = titles[mode] || 'Select language';
    el.langSearchInput.value = '';
    el.langModalBackdrop.hidden = false;
    focusedLangIdx = -1;
    renderLangModalList('');
    setTimeout(() => el.langSearchInput.focus(), 30);
  }

  function closeLangPicker() {
    el.langModalBackdrop.hidden = true;
  }

  function renderLangModalList(query) {
    const q = query.trim().toLowerCase();
    const allowAuto = state.langPickerMode === 'source';
    const currentSelected = state.langPickerMode === 'source' ? state.sourceLang : state.targetLang;

    const pool = LANGUAGES.filter((lang) => {
      if (!allowAuto && lang.code === 'auto') return false;
      if (state.langPickerMode === 'compare' && state.compareLangs.includes(lang.code)) return false;
      if (!q) return true;
      return (
        lang.name.toLowerCase().includes(q) ||
        (lang.native && lang.native.toLowerCase().includes(q)) ||
        lang.code.toLowerCase().includes(q) ||
        (lang.code === 'bn' && 'bangla'.includes(q))
      );
    });

    el.langListContainer.innerHTML = '';
    renderedLangOptions = [];

    if (pool.length === 0) {
      el.langListContainer.innerHTML = `<div class="empty-state">No languages found for "${escapeHtml(query)}"</div>`;
      return;
    }

    const createOptionBtn = (lang) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'option';
      btn.className = `lang-option${lang.code === currentSelected && state.langPickerMode !== 'compare' ? ' selected' : ''}`;
      btn.dataset.code = lang.code;
      btn.innerHTML = `
        <span class="lang-option-name">${escapeHtml(lang.name)}</span>
        <span class="lang-option-native">${escapeHtml(lang.native || lang.code)} · ${escapeHtml(lang.code)}</span>
      `;
      btn.addEventListener('click', () => handleLangSelected(lang.code));
      renderedLangOptions.push(btn);
      return btn;
    };

    const appendSection = (title, items) => {
      if (!items.length) return;
      const section = document.createElement('div');
      const heading = document.createElement('div');
      heading.className = 'lang-section-title';
      heading.textContent = title;
      const grid = document.createElement('div');
      grid.className = 'lang-grid';
      items.forEach((item) => grid.appendChild(createOptionBtn(item)));
      section.appendChild(heading);
      section.appendChild(grid);
      el.langListContainer.appendChild(section);
    };

    if (!q) {
      const recents = state.recentLangs
        .map((c) => LANG_MAP.get(c))
        .filter((l) => l && (allowAuto || l.code !== 'auto') && (state.langPickerMode !== 'compare' || !state.compareLangs.includes(l.code)));
      if (recents.length) appendSection('Recent', recents);
      appendSection('Popular', pool.filter((l) => l.popular));
      appendSection('All Languages', pool);
    } else {
      appendSection(`${pool.length} matching`, pool);
    }
  }

  function handleLangSelected(code) {
    closeLangPicker();
    if (state.langPickerMode === 'source') {
      setSourceLang(code);
    } else if (state.langPickerMode === 'target') {
      setTargetLang(code);
    } else if (state.langPickerMode === 'compare') {
      if (!state.compareLangs.includes(code)) {
        state.compareLangs.push(code);
        saveJSON(STORAGE_KEYS.compareLangs, state.compareLangs);
        renderCompareCards();
        if (state.sourceText.trim()) runCompareTranslations();
      }
    }
  }

  /* -------------------- Smart Phonetic (Banglish / Hinglish / Romanized -> Native Script) -------------------- */

  async function transliteratePhrase(phrase, itc, signal) {
    if (!phrase.trim()) return phrase;
    const url = `https://inputtools.google.com/request?text=${encodeURIComponent(phrase)}&itc=${encodeURIComponent(itc)}&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`InputTools HTTP ${res.status}`);
    const data = await res.json();
    if (data && data[0] === 'SUCCESS' && Array.isArray(data[1])) {
      return data[1]
        .map((segment) => (Array.isArray(segment?.[1]) && segment[1][0]) ? segment[1][0] : (segment?.[0] || ''))
        .join('');
    }
    return phrase;
  }

  async function transliterateRomanized(text, langCode, signal) {
    const lang = getLang(langCode);
    if (!lang.itc) return null;

    const normalized = langCode === 'bn' && window.normalizeBanglish
      ? window.normalizeBanglish(text)
      : text;

    const cacheKey = `${langCode}|${normalized}`;
    if (phoneticCache.has(cacheKey)) return phoneticCache.get(cacheKey);

    // Split on punctuation/newlines so sentence punctuation is cleanly preserved
    const tokens = normalized.split(/([,.;:!?()[\]{}"'\n।]+)/);
    const out = [];
    for (const tok of tokens) {
      if (!tok) continue;
      if (/^[,.;:!?()[\]{}"'\n।\s]+$/.test(tok) || !/[A-Za-z]/.test(tok)) {
        out.push(tok);
      } else {
        const leading = tok.match(/^\s*/)[0];
        const trailing = tok.match(/\s*$/)[0];
        const core = tok.trim();
        const converted = await transliteratePhrase(core, lang.itc, signal);
        out.push(leading + converted + trailing);
      }
    }

    const finalText = out.join('');
    if (phoneticCache.size > 100) {
      const oldest = phoneticCache.keys().next().value;
      phoneticCache.delete(oldest);
    }
    phoneticCache.set(cacheKey, finalText);
    return finalText;
  }

  function resolvePhoneticTargetLang(text) {
    if (!state.prefs.phoneticMeaning) return null;
    if (!window.isMostlyLatinScript || !window.isMostlyLatinScript(text)) return null;

    if (state.sourceLang === 'auto') {
      const guessed = window.detectRomanizedLanguage ? window.detectRomanizedLanguage(text) : null;
      return guessed && getLang(guessed).itc ? guessed : null;
    }

    const selected = getLang(state.sourceLang);
    if (selected.itc && selected.code !== 'en') {
      return selected.code;
    }
    return null;
  }

  function renderInterpretedBar() {
    if (state.interpretedText && state.interpretedLang && !state.literalOverride) {
      const lang = getLang(state.interpretedLang);
      const labelPrefix = state.interpretedLang === 'bn' ? 'Banglish' : (state.interpretedLang === 'hi' ? 'Hinglish' : lang.name);
      el.interpretedLabel.textContent = `Smart Meaning (${labelPrefix} → ${lang.native || lang.name}):`;
      el.interpretedText.textContent = state.interpretedText;
      el.interpretedText.dir = isRTL(state.interpretedLang) ? 'rtl' : 'ltr';
      el.useInterpretedBtn.hidden = false;
      el.toggleLiteralBtn.textContent = 'Literal';
      el.interpretedBar.hidden = false;
    } else if (state.literalOverride && state.interpretedLang) {
      const lang = getLang(state.interpretedLang);
      el.interpretedLabel.textContent = 'Literal mode:';
      el.interpretedText.textContent = `Translating exact text instead of ${lang.native || lang.name} meaning.`;
      el.interpretedText.dir = 'ltr';
      el.useInterpretedBtn.hidden = true;
      el.toggleLiteralBtn.textContent = 'Use Meaning';
      el.interpretedBar.hidden = false;
    } else {
      el.interpretedBar.hidden = true;
    }
  }

  /* -------------------- Translation Engine (Multi-Provider Failover) -------------------- */

  function splitIntoChunks(text, maxLen = 1400) {
    if (text.length <= maxLen) return [text];
    const paragraphs = text.split(/(\n{2,}|\n)/);
    const chunks = [];
    let buffer = '';

    for (const part of paragraphs) {
      if ((buffer + part).length <= maxLen) {
        buffer += part;
      } else {
        if (buffer) chunks.push(buffer);
        if (part.length <= maxLen) {
          buffer = part;
        } else {
          // Split long paragraph by sentence boundaries
          const sentences = part.match(/[^.!?।]+[.!?।]*\s*/g) || [part];
          buffer = '';
          for (const s of sentences) {
            if ((buffer + s).length <= maxLen) {
              buffer += s;
            } else {
              if (buffer) chunks.push(buffer);
              buffer = s.length <= maxLen ? s : s.slice(0, maxLen);
            }
          }
        }
      }
    }
    if (buffer) chunks.push(buffer);
    return chunks;
  }

  async function translateViaGoogleGTX(text, sl, tl, signal, includeDict = false) {
    const params = new URLSearchParams({
      client: 'gtx',
      sl,
      tl,
      q: text
    });
    params.append('dt', 't');
    params.append('dt', 'rm');
    if (includeDict) {
      params.append('dt', 'bd');
      params.append('dt', 'md');
    }

    const res = await fetch(`https://translate.googleapis.com/translate_a/single?${params.toString()}`, {
      signal,
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) throw new Error(`Google GTX HTTP ${res.status}`);
    const data = await res.json();

    let translated = '';
    let sourceTranslit = '';
    let targetTranslit = '';

    if (Array.isArray(data[0])) {
      for (const seg of data[0]) {
        if (seg && typeof seg[0] === 'string') {
          translated += seg[0];
        } else if (seg) {
          if (typeof seg[2] === 'string') targetTranslit += seg[2];
          if (typeof seg[3] === 'string') sourceTranslit += seg[3];
        }
      }
    }

    const detected = data[2] || (sl !== 'auto' ? sl : null);
    const dict = [];
    if (Array.isArray(data[1])) {
      for (const entry of data[1]) {
        if (entry && entry[0] && Array.isArray(entry[1])) {
          dict.push({ pos: entry[0], terms: entry[1].slice(0, 10) });
        }
      }
    }

    const definitions = [];
    if (Array.isArray(data[12])) {
      for (const defGroup of data[12]) {
        const pos = defGroup?.[0] || '';
        const list = Array.isArray(defGroup?.[1]) ? defGroup[1].slice(0, 3) : [];
        if (list.length) {
          definitions.push({
            pos,
            items: list.map((d) => ({ gloss: d?.[0] || '', example: d?.[2] || '' })).filter((d) => d.gloss)
          });
        }
      }
    }

    if (!translated && text.trim()) throw new Error('Empty response from Google GTX');

    return {
      text: translated,
      detectedLang: detected,
      sourceTranslit: sourceTranslit.trim(),
      targetTranslit: targetTranslit.trim(),
      dictionary: dict,
      definitions,
      engine: 'Neural (Primary)'
    };
  }

  async function translateViaMyMemory(text, sl, tl, signal) {
    const effectiveSl = sl === 'auto' ? window.detectScriptLanguage(text) : sl;
    if (effectiveSl === tl) {
      return { text, detectedLang: effectiveSl, sourceTranslit: '', targetTranslit: '', dictionary: [], engine: 'MyMemory (Fallback)' };
    }
    const pair = `${effectiveSl}|${tl}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    const data = await res.json();
    if (!data?.responseData?.translatedText || data.responseStatus === 403) {
      throw new Error(data?.responseDetails || 'MyMemory limit reached');
    }
    return {
      text: data.responseData.translatedText,
      detectedLang: effectiveSl,
      sourceTranslit: '',
      targetTranslit: '',
      dictionary: [],
      engine: 'MyMemory (Fallback)'
    };
  }

  async function translateViaLingva(text, sl, tl, signal) {
    const src = sl === 'auto' ? 'auto' : sl;
    const url = `https://lingva.ml/api/v1/${encodeURIComponent(src)}/${encodeURIComponent(tl)}/${encodeURIComponent(text)}`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`Lingva HTTP ${res.status}`);
    const data = await res.json();
    if (!data?.translation) throw new Error('Empty Lingva response');
    return {
      text: data.translation,
      detectedLang: data.info?.detectedSource || (src !== 'auto' ? src : null),
      sourceTranslit: '',
      targetTranslit: '',
      dictionary: [],
      engine: 'Lingva (Fallback)'
    };
  }

  async function performTranslation(text, sl, tl, signal, includeDict = false) {
    const cacheKey = `${sl}|${tl}|${includeDict ? '1' : '0'}|${text}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey);
    }

    const chunks = splitIntoChunks(text, 1400);
    const providers = [
      (chunk) => translateViaGoogleGTX(chunk, sl, tl, signal, includeDict && chunks.length === 1),
      (chunk) => translateViaMyMemory(chunk, sl, tl, signal)
    ];

    let lastError = null;
    for (let i = 0; i < providers.length; i++) {
      try {
        const parts = [];
        let detected = null;
        let sourceTranslit = '';
        let targetTranslit = '';
        let dictionary = [];
        let definitions = [];
        let engine = '';

        for (const chunk of chunks) {
          if (!chunk.trim()) {
            parts.push(chunk);
            continue;
          }
          const result = await providers[i](chunk);
          parts.push(result.text);
          if (!detected && result.detectedLang) detected = result.detectedLang;
          if (result.sourceTranslit) sourceTranslit += (sourceTranslit ? ' ' : '') + result.sourceTranslit;
          if (result.targetTranslit) targetTranslit += (targetTranslit ? ' ' : '') + result.targetTranslit;
          if (result.dictionary?.length) dictionary = result.dictionary;
          if (result.definitions?.length) definitions = result.definitions;
          engine = result.engine;
        }

        const payload = {
          text: parts.join(''),
          detectedLang: detected,
          sourceTranslit,
          targetTranslit,
          dictionary,
          definitions,
          engine,
          isFallback: i > 0
        };
        if (translationCache.size > 100) {
          const oldestKey = translationCache.keys().next().value;
          translationCache.delete(oldestKey);
        }
        translationCache.set(cacheKey, payload);
        return payload;
      } catch (err) {
        if (err.name === 'AbortError') throw err;
        lastError = err;
      }
    }
    throw lastError || new Error('All translation providers failed');
  }

  /* -------------------- Orchestrating Main Translation -------------------- */

  function triggerTranslation(immediate = false) {
    clearTimeout(debounceTimer);
    const text = state.sourceText.trim();

    if (!text) {
      resetOutput();
      return;
    }

    if (immediate) {
      runMainTranslation();
    } else if (state.prefs.autoTranslate) {
      debounceTimer = setTimeout(runMainTranslation, state.prefs.debounceMs);
    }
  }

  function resetOutput() {
    if (activeAbort) activeAbort.abort();
    if (compareAbort) compareAbort.abort();
    state.translatedText = '';
    state.interpretedText = '';
    state.interpretedLang = null;
    state.literalOverride = false;
    state.sourceTranslit = '';
    state.targetTranslit = '';
    state.dictionary = [];
    state.definitions = [];
    state.detectedLang = null;
    el.targetOutput.textContent = '';
    el.outputSkeleton.hidden = true;
    el.outputError.hidden = true;
    el.dictionaryCard.hidden = true;
    renderDetectedBadge();
    renderInterpretedBar();
    renderTranslit();
    hideSmartHint();
    setStatus('ready', 'Ready · 100+ languages');
    updateMetrics();
    if (state.compareMode) renderCompareCards();
  }

  async function runMainTranslation() {
    const rawText = state.sourceText;
    const trimmed = rawText.trim();
    if (!trimmed) {
      resetOutput();
      return;
    }

    if (rawText !== state.lastInputText) {
      state.literalOverride = false;
      state.lastInputText = rawText;
    }

    if (activeAbort) activeAbort.abort();
    activeAbort = new AbortController();

    el.outputError.hidden = true;
    el.outputSkeleton.hidden = false;
    el.targetOutput.textContent = '';
    el.targetTranslit.hidden = true;
    setStatus('busy', 'Understanding meaning...');

    let effectiveText = rawText;
    let effectiveSl = state.sourceLang;
    const phoneticLang = resolvePhoneticTargetLang(trimmed);

    try {
      if (phoneticLang && !state.literalOverride) {
        try {
          const nativeScript = await transliterateRomanized(rawText, phoneticLang, activeAbort.signal);
          if (nativeScript && nativeScript.trim() && nativeScript !== rawText) {
            state.interpretedText = nativeScript;
            state.interpretedLang = phoneticLang;
            effectiveText = nativeScript;
            effectiveSl = phoneticLang;
          } else {
            state.interpretedText = '';
            state.interpretedLang = null;
          }
        } catch (err) {
          if (err.name === 'AbortError') return;
          state.interpretedText = '';
          state.interpretedLang = null;
        }
      } else if (!phoneticLang) {
        state.interpretedText = '';
        state.interpretedLang = null;
      }

      renderInterpretedBar();
      setStatus('busy', 'Translating...');

      const isShortPhrase = countWords(effectiveText.trim()) <= 4 && effectiveText.trim().length <= 45;
      const result = await performTranslation(effectiveText, effectiveSl, state.targetLang, activeAbort.signal, isShortPhrase);

      state.translatedText = result.text;
      state.detectedLang = (state.interpretedText && !state.literalOverride && state.interpretedLang)
        ? state.interpretedLang
        : result.detectedLang;
      state.sourceTranslit = result.sourceTranslit;
      state.targetTranslit = result.targetTranslit;
      state.dictionary = result.dictionary || [];
      state.definitions = result.definitions || [];
      state.lastEngine = result.engine;

      el.outputSkeleton.hidden = true;
      el.targetOutput.textContent = result.text;

      renderDetectedBadge();
      renderTranslit();
      renderDictionary();
      updateDirection();
      updateMetrics();
      checkSmartHint();

      const statusSrcLabel = (state.interpretedText && !state.literalOverride && state.interpretedLang === 'bn')
        ? 'Banglish (বাংলা)'
        : (state.interpretedText && !state.literalOverride && state.interpretedLang === 'hi')
          ? 'Hinglish (हिन्दी)'
          : formatLangName(result.detectedLang || effectiveSl);

      setStatus(result.isFallback ? 'fallback' : 'ready', `${result.engine} · ${statusSrcLabel} → ${getLang(state.targetLang).name}`);

      saveHistoryEntry(trimmed, result.text, state.sourceLang === 'auto' ? (state.detectedLang || 'auto') : state.sourceLang, state.targetLang);

      if (state.compareMode) runCompareTranslations();
    } catch (err) {
      if (err.name === 'AbortError') return;
      el.outputSkeleton.hidden = true;
      el.outputError.hidden = false;
      el.outputErrorMsg.textContent = navigator.onLine
        ? 'Could not reach translation services. Please retry in a moment.'
        : 'You appear to be offline. Reconnect to translate.';
      setStatus('error', 'Connection error');
    }
  }

  function renderDetectedBadge() {
    if (state.sourceLang === 'auto' && state.detectedLang && LANG_MAP.has(state.detectedLang)) {
      const prefix = (state.interpretedText && !state.literalOverride && state.interpretedLang === 'bn')
        ? 'Detected: Banglish → '
        : (state.interpretedText && !state.literalOverride && state.interpretedLang === 'hi')
          ? 'Detected: Hinglish → '
          : 'Detected: ';
      el.detectedBadgeText.textContent = `${prefix}${formatLangName(state.detectedLang)}`;
      el.detectedBadge.hidden = false;
    } else {
      el.detectedBadge.hidden = true;
    }
  }

  function renderTranslit() {
    if (state.prefs.showTranslit && state.targetTranslit) {
      el.targetTranslit.textContent = state.targetTranslit;
      el.targetTranslit.hidden = false;
    } else {
      el.targetTranslit.hidden = true;
    }

    if (state.prefs.showTranslit && state.sourceTranslit) {
      el.sourceTranslitPill.textContent = state.sourceTranslit;
      el.sourceTranslitPill.title = state.sourceTranslit;
      el.sourceTranslitPill.hidden = false;
    } else {
      el.sourceTranslitPill.hidden = true;
    }
  }

  function renderDictionary() {
    const hasDict = state.dictionary && state.dictionary.length > 0;
    const hasDefs = state.definitions && state.definitions.length > 0;
    if (!hasDict && !hasDefs) {
      el.dictionaryCard.hidden = true;
      return;
    }
    el.dictionaryBody.innerHTML = '';

    if (hasDict) {
      state.dictionary.forEach((entry) => {
        const group = document.createElement('div');
        group.className = 'pos-group';
        const title = document.createElement('div');
        title.className = 'pos-title';
        title.textContent = entry.pos;
        const terms = document.createElement('div');
        terms.className = 'pos-terms';
        entry.terms.forEach((term) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'term-chip';
          chip.textContent = term;
          chip.title = 'Click to copy';
          chip.addEventListener('click', () => copyText(term, `Copied "${term}"`));
          terms.appendChild(chip);
        });
        group.appendChild(title);
        group.appendChild(terms);
        el.dictionaryBody.appendChild(group);
      });
    }

    if (hasDefs) {
      state.definitions.forEach((entry) => {
        const group = document.createElement('div');
        group.className = 'pos-group';
        const title = document.createElement('div');
        title.className = 'pos-title';
        title.textContent = `Definition · ${entry.pos}`;
        const defList = document.createElement('div');
        defList.className = 'def-list';
        entry.items.forEach((d) => {
          const item = document.createElement('div');
          item.className = 'def-item';
          item.innerHTML = `${escapeHtml(d.gloss)}${d.example ? `<div class="def-example">"${escapeHtml(d.example)}"</div>` : ''}`;
          defList.appendChild(item);
        });
        group.appendChild(title);
        group.appendChild(defList);
        el.dictionaryBody.appendChild(group);
      });
    }

    el.dictionaryCard.hidden = false;
  }

  function checkSmartHint() {
    if (state.sourceLang === 'auto' && state.detectedLang && state.detectedLang === state.targetLang) {
      const suggest = state.targetLang === 'en' ? 'bn' : 'en';
      el.smartHintText.textContent = `Input appears to be in ${getLang(state.detectedLang).name}. Switch target language to ${formatLangName(suggest)}?`;
      el.smartHintAction.textContent = `Translate to ${getLang(suggest).name}`;
      el.smartHintAction.onclick = () => setTargetLang(suggest);
      el.smartHintBanner.hidden = false;
    } else {
      hideSmartHint();
    }
  }

  function hideSmartHint() {
    el.smartHintBanner.hidden = true;
  }

  /* -------------------- Compare Mode -------------------- */

  function toggleCompareMode() {
    state.compareMode = !state.compareMode;
    el.compareToggleBtn.setAttribute('aria-pressed', String(state.compareMode));
    el.compareSection.hidden = !state.compareMode;
    if (state.compareMode) {
      renderCompareCards();
      if (state.sourceText.trim()) runCompareTranslations();
    }
  }

  function renderCompareCards() {
    el.compareGrid.innerHTML = '';
    const text = state.sourceText.trim();

    state.compareLangs.forEach((code) => {
      const lang = getLang(code);
      const card = document.createElement('div');
      card.className = 'compare-card';
      card.dataset.lang = code;

      const result = state.compareResults[code];
      const bodyText = !text ? 'Type text above to compare...' : (result === '__loading__' ? 'Translating...' : (result || 'Waiting...'));

      card.innerHTML = `
        <div class="compare-card-head">
          <span class="compare-lang-label">${escapeHtml(formatLangName(code))}</span>
          <button type="button" class="history-icon-btn" data-remove="${escapeHtml(code)}" title="Remove language" aria-label="Remove ${escapeHtml(lang.name)}">&times;</button>
        </div>
        <div class="compare-card-body${!text || result === '__loading__' ? ' muted' : ''}" dir="${isRTL(code) ? 'rtl' : 'ltr'}">${escapeHtml(bodyText)}</div>
        <div class="compare-card-actions">
          <button type="button" class="tool-btn" data-copy-compare="${escapeHtml(code)}" title="Copy" ${!result || result === '__loading__' ? 'disabled' : ''}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
          <button type="button" class="tool-btn" data-speak-compare="${escapeHtml(code)}" title="Listen" ${!result || result === '__loading__' ? 'disabled' : ''}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
          </button>
        </div>
      `;

      card.querySelector('[data-remove]').addEventListener('click', () => {
        state.compareLangs = state.compareLangs.filter((c) => c !== code);
        delete state.compareResults[code];
        saveJSON(STORAGE_KEYS.compareLangs, state.compareLangs);
        renderCompareCards();
      });

      const copyBtn = card.querySelector('[data-copy-compare]');
      copyBtn.addEventListener('click', () => {
        if (result && result !== '__loading__') copyText(result, `Copied ${lang.name} translation`);
      });

      const speakBtn = card.querySelector('[data-speak-compare]');
      speakBtn.addEventListener('click', () => {
        if (result && result !== '__loading__') speakText(result, code, speakBtn);
      });

      el.compareGrid.appendChild(card);
    });
  }

  async function runCompareTranslations() {
    const text = state.sourceText.trim();
    if (!text) return;
    if (compareAbort) compareAbort.abort();
    compareAbort = new AbortController();
    const signal = compareAbort.signal;

    state.compareLangs.forEach((c) => { state.compareResults[c] = '__loading__'; });
    renderCompareCards();

    const textForCompare = (state.interpretedText && !state.literalOverride)
      ? state.interpretedText
      : state.sourceText.trim();
    const sl = (state.interpretedText && !state.literalOverride && state.interpretedLang)
      ? state.interpretedLang
      : (state.sourceLang === 'auto' ? (state.detectedLang || 'auto') : state.sourceLang);

    await Promise.allSettled(
      state.compareLangs.map(async (tl, idx) => {
        try {
          if (sl === tl) {
            state.compareResults[tl] = textForCompare;
          } else if (tl === state.targetLang && state.translatedText) {
            state.compareResults[tl] = state.translatedText;
          } else {
            if (idx > 0) await new Promise((r) => setTimeout(r, idx * 90));
            if (signal.aborted) return;
            const res = await performTranslation(textForCompare, sl, tl, signal, false);
            state.compareResults[tl] = res.text;
          }
        } catch (err) {
          if (err.name === 'AbortError') return;
          state.compareResults[tl] = 'Unable to translate right now.';
        }
        if (!signal.aborted) renderCompareCards();
      })
    );
  }

  /* -------------------- History & Favorites -------------------- */

  function saveHistoryEntry(sourceText, translatedText, sl, tl) {
    if (!sourceText || !translatedText) return;
    const signature = `${sl}|${tl}|${sourceText}|${translatedText}`;
    if (signature === lastSavedSignature) return;
    lastSavedSignature = signature;

    // Deduplicate identical latest entry
    state.history = state.history.filter(
      (item) => !(item.source === sourceText && item.sl === sl && item.tl === tl)
    );

    state.history.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      source: sourceText,
      target: translatedText,
      sl,
      tl,
      ts: Date.now()
    });

    if (state.history.length > 60) state.history = state.history.slice(0, 60);
    saveJSON(STORAGE_KEYS.history, state.history);
    updateHistoryBadge();
    updateFavoriteButtonState();
  }

  function isCurrentFavorite() {
    const src = state.sourceText.trim();
    if (!src || !state.translatedText) return false;
    return state.favorites.some((f) => f.source === src && f.tl === state.targetLang);
  }

  function updateFavoriteButtonState() {
    el.favoriteBtn.setAttribute('aria-pressed', String(isCurrentFavorite()));
  }

  function toggleFavoriteCurrent() {
    const src = state.sourceText.trim();
    const tgt = state.translatedText;
    if (!src || !tgt) return;

    const existingIdx = state.favorites.findIndex((f) => f.source === src && f.tl === state.targetLang);
    if (existingIdx >= 0) {
      state.favorites.splice(existingIdx, 1);
      showToast('Removed from saved phrases');
    } else {
      state.favorites.unshift({
        id: Date.now().toString(36),
        source: src,
        target: tgt,
        sl: state.sourceLang === 'auto' ? (state.detectedLang || 'auto') : state.sourceLang,
        tl: state.targetLang,
        ts: Date.now()
      });
      showToast('Saved to favorites');
    }
    saveJSON(STORAGE_KEYS.favorites, state.favorites);
    updateFavoriteButtonState();
    if (!el.drawerBackdrop.hidden) renderDrawerList();
  }

  function openDrawer(tab = 'history') {
    state.drawerTab = tab;
    el.tabHistory.classList.toggle('active', tab === 'history');
    el.tabFavorites.classList.toggle('active', tab === 'favorites');
    el.tabHistory.setAttribute('aria-selected', String(tab === 'history'));
    el.tabFavorites.setAttribute('aria-selected', String(tab === 'favorites'));
    el.drawerSearchInput.value = '';
    el.drawerBackdrop.hidden = false;
    renderDrawerList();
  }

  function closeDrawer() {
    el.drawerBackdrop.hidden = true;
  }

  function formatRelativeTime(ts) {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(ts).toLocaleDateString();
  }

  function renderDrawerList() {
    const items = state.drawerTab === 'history' ? state.history : state.favorites;
    const q = el.drawerSearchInput.value.trim().toLowerCase();
    const filtered = q
      ? items.filter((item) => item.source.toLowerCase().includes(q) || item.target.toLowerCase().includes(q))
      : items;

    el.drawerList.innerHTML = '';
    if (filtered.length === 0) {
      el.drawerList.innerHTML = `<div class="empty-state">${
        state.drawerTab === 'history' ? 'No translation history yet.' : 'No saved phrases yet. Click the star icon to save a translation.'
      }</div>`;
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'history-item';
      const starred = state.favorites.some((f) => f.source === item.source && f.tl === item.tl);

      card.innerHTML = `
        <div class="history-meta">
          <span class="history-pair">${escapeHtml(getLang(item.sl).name)} → ${escapeHtml(getLang(item.tl).name)}</span>
          <div class="history-actions">
            <span>${formatRelativeTime(item.ts)}</span>
            <button type="button" class="history-icon-btn${starred ? ' starred' : ''}" data-star title="Save/unsave">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </button>
            <button type="button" class="history-icon-btn" data-del title="Delete">&times;</button>
          </div>
        </div>
        <div class="history-src" dir="${isRTL(item.sl) ? 'rtl' : 'ltr'}">${escapeHtml(item.source)}</div>
        <div class="history-tgt" dir="${isRTL(item.tl) ? 'rtl' : 'ltr'}">${escapeHtml(item.target)}</div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        state.sourceLang = item.sl === 'auto' ? 'auto' : item.sl;
        state.targetLang = item.tl;
        state.sourceText = item.source;
        state.translatedText = item.target;
        el.sourceInput.value = item.source;
        el.targetOutput.textContent = item.target;
        autoResizeTextarea();
        renderQuickTabs();
        updateMetrics();
        closeDrawer();
      });

      card.querySelector('[data-star]').addEventListener('click', () => {
        const idx = state.favorites.findIndex((f) => f.source === item.source && f.tl === item.tl);
        if (idx >= 0) state.favorites.splice(idx, 1);
        else state.favorites.unshift({ ...item });
        saveJSON(STORAGE_KEYS.favorites, state.favorites);
        updateFavoriteButtonState();
        renderDrawerList();
      });

      card.querySelector('[data-del]').addEventListener('click', () => {
        if (state.drawerTab === 'history') {
          state.history = state.history.filter((x) => x.id !== item.id);
          saveJSON(STORAGE_KEYS.history, state.history);
          updateHistoryBadge();
        } else {
          state.favorites = state.favorites.filter((x) => x.id !== item.id);
          saveJSON(STORAGE_KEYS.favorites, state.favorites);
          updateFavoriteButtonState();
        }
        renderDrawerList();
      });

      el.drawerList.appendChild(card);
    });
  }

  /* -------------------- Clipboard, Download, Voice & TTS -------------------- */

  async function copyText(text, toastMessage = 'Copied to clipboard') {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(toastMessage);
  }

  function downloadTranslation() {
    if (!state.translatedText) return;
    const blob = new Blob([state.translatedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-${state.targetLang}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded translation-${state.targetLang}.txt`);
  }

  function speakText(text, langCode, btn) {
    if (!('speechSynthesis' in window)) {
      showToast('Text-to-speech is not supported in this browser');
      return;
    }

    if (currentSpeakingBtn === btn && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      btn.classList.remove('speaking');
      currentSpeakingBtn = null;
      return;
    }

    window.speechSynthesis.cancel();
    if (currentSpeakingBtn) currentSpeakingBtn.classList.remove('speaking');

    const utter = new SpeechSynthesisUtterance(text);
    const lang = getLang(langCode);
    utter.lang = lang.speech || langCode;
    utter.rate = state.prefs.speechRate;
    utter.onstart = () => {
      btn.classList.add('speaking');
      currentSpeakingBtn = btn;
    };
    utter.onend = utter.onerror = () => {
      btn.classList.remove('speaking');
      if (currentSpeakingBtn === btn) currentSpeakingBtn = null;
    };

    window.speechSynthesis.speak(utter);
  }

  function toggleVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Voice input is not supported in this browser (try Chrome/Edge)');
      return;
    }

    if (isListening && recognition) {
      recognition.stop();
      return;
    }

    recognition = new SpeechRecognition();
    const srcCode = state.sourceLang === 'auto' ? 'bn' : state.sourceLang;
    recognition.lang = getLang(srcCode).speech || srcCode;
    recognition.interimResults = true;
    recognition.continuous = false;

    const baseText = state.sourceText ? state.sourceText.trim() + ' ' : '';

    recognition.onstart = () => {
      isListening = true;
      el.micBtn.classList.add('listening');
      setStatus('busy', `Listening (${getLang(srcCode).name})...`);
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      state.sourceText = baseText + transcript;
      el.sourceInput.value = state.sourceText;
      autoResizeTextarea();
      updateMetrics();
      triggerTranslation(false);
    };

    recognition.onerror = (event) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        showToast(`Voice input error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      isListening = false;
      el.micBtn.classList.remove('listening');
      setStatus('ready', 'Ready · 100+ languages');
      if (state.sourceText.trim()) triggerTranslation(true);
    };

    recognition.start();
  }

  function handleFileLoad(file) {
    if (!file) return;
    if (file.size > 250 * 1024) {
      showToast('Please choose a text file under 250 KB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '').slice(0, 12000);
      state.sourceText = content;
      el.sourceInput.value = content;
      autoResizeTextarea();
      updateMetrics();
      triggerTranslation(true);
      showToast(`Loaded ${file.name}`);
    };
    reader.readAsText(file);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[c]);
  }

  /* -------------------- Event Wiring -------------------- */

  function bindEvents() {
    // Editor input
    el.sourceInput.addEventListener('input', () => {
      state.sourceText = el.sourceInput.value;
      autoResizeTextarea();
      updateMetrics();
      triggerTranslation(false);
    });

    el.clearBtn.addEventListener('click', () => {
      state.sourceText = '';
      el.sourceInput.value = '';
      autoResizeTextarea();
      resetOutput();
      el.sourceInput.focus();
    });

    el.translateNowBtn.addEventListener('click', () => triggerTranslation(true));
    el.retryTranslateBtn.addEventListener('click', () => triggerTranslation(true));

    // Interpreted Smart Phonetic actions
    el.useInterpretedBtn.addEventListener('click', () => {
      if (!state.interpretedText) return;
      state.sourceText = state.interpretedText;
      if (state.interpretedLang) state.sourceLang = state.interpretedLang;
      state.interpretedText = '';
      state.literalOverride = false;
      el.sourceInput.value = state.sourceText;
      renderQuickTabs();
      renderInterpretedBar();
      autoResizeTextarea();
      updateMetrics();
      triggerTranslation(true);
      showToast('Replaced with native script');
    });

    el.toggleLiteralBtn.addEventListener('click', () => {
      state.literalOverride = !state.literalOverride;
      renderInterpretedBar();
      triggerTranslation(true);
    });

    // Quick sample chips
    el.quickSamples.querySelectorAll('.sample-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.sourceLang = chip.dataset.sl;
        state.targetLang = chip.dataset.tl;
        state.sourceText = chip.dataset.text;
        el.sourceInput.value = state.sourceText;
        renderQuickTabs();
        autoResizeTextarea();
        updateMetrics();
        triggerTranslation(true);
      });
    });

    // Language pickers & swap
    el.sourceMoreBtn.addEventListener('click', () => openLangPicker('source'));
    el.targetMoreBtn.addEventListener('click', () => openLangPicker('target'));
    el.addCompareLangBtn.addEventListener('click', () => openLangPicker('compare'));
    el.swapBtn.addEventListener('click', swapLanguages);

    el.closeLangModalBtn.addEventListener('click', closeLangPicker);
    el.langModalBackdrop.addEventListener('click', (e) => {
      if (e.target === el.langModalBackdrop) closeLangPicker();
    });

    el.langSearchInput.addEventListener('input', () => {
      focusedLangIdx = -1;
      renderLangModalList(el.langSearchInput.value);
    });

    el.langSearchInput.addEventListener('keydown', (e) => {
      if (!renderedLangOptions.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        focusedLangIdx = (focusedLangIdx + 1) % renderedLangOptions.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        focusedLangIdx = (focusedLangIdx - 1 + renderedLangOptions.length) % renderedLangOptions.length;
      } else if (e.key === 'Enter' && focusedLangIdx >= 0) {
        e.preventDefault();
        renderedLangOptions[focusedLangIdx].click();
        return;
      } else {
        return;
      }
      renderedLangOptions.forEach((btn, idx) => btn.classList.toggle('focused', idx === focusedLangIdx));
      renderedLangOptions[focusedLangIdx].scrollIntoView({ block: 'nearest' });
    });

    // Toolbar actions
    el.copyBtn.addEventListener('click', async () => {
      await copyText(state.translatedText, 'Translation copied');
      el.copyBtn.classList.add('copied');
      el.copyBtnLabel.textContent = 'Copied';
      setTimeout(() => {
        el.copyBtn.classList.remove('copied');
        el.copyBtnLabel.textContent = 'Copy';
      }, 1500);
    });

    el.pasteBtn.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (!text) return;
        state.sourceText = text;
        el.sourceInput.value = text;
        autoResizeTextarea();
        updateMetrics();
        triggerTranslation(true);
      } catch {
        showToast('Clipboard access denied — press Ctrl+V to paste');
      }
    });

    el.micBtn.addEventListener('click', toggleVoiceInput);

    el.sourceSpeakBtn.addEventListener('click', () => {
      const code = state.sourceLang === 'auto' ? (state.detectedLang || 'en') : state.sourceLang;
      speakText(state.sourceText, code, el.sourceSpeakBtn);
    });

    el.targetSpeakBtn.addEventListener('click', () => {
      speakText(state.translatedText, state.targetLang, el.targetSpeakBtn);
    });

    el.favoriteBtn.addEventListener('click', toggleFavoriteCurrent);
    el.downloadBtn.addEventListener('click', downloadTranslation);

    // File upload & Drag/Drop
    el.fileInput.addEventListener('change', (e) => {
      handleFileLoad(e.target.files?.[0]);
      e.target.value = '';
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      el.sourcePanel.addEventListener(evt, (e) => {
        e.preventDefault();
        el.sourcePanel.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      el.sourcePanel.addEventListener(evt, (e) => {
        e.preventDefault();
        el.sourcePanel.classList.remove('drag-over');
      });
    });

    el.sourcePanel.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFileLoad(file);
    });

    // Compare Mode
    el.compareToggleBtn.addEventListener('click', toggleCompareMode);

    // History Drawer
    el.historyBtn.addEventListener('click', () => openDrawer('history'));
    el.closeDrawerBtn.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', (e) => {
      if (e.target === el.drawerBackdrop) closeDrawer();
    });
    el.tabHistory.addEventListener('click', () => openDrawer('history'));
    el.tabFavorites.addEventListener('click', () => openDrawer('favorites'));
    el.drawerSearchInput.addEventListener('input', renderDrawerList);

    el.exportDrawerBtn.addEventListener('click', () => {
      const data = state.drawerTab === 'history' ? state.history : state.favorites;
      if (!data.length) {
        showToast('Nothing to export');
        return;
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `linguaflow-${state.drawerTab}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${state.drawerTab}`);
    });

    el.clearDrawerBtn.addEventListener('click', () => {
      if (state.drawerTab === 'history') {
        state.history = [];
        saveJSON(STORAGE_KEYS.history, []);
        updateHistoryBadge();
      } else {
        state.favorites = [];
        saveJSON(STORAGE_KEYS.favorites, []);
        updateFavoriteButtonState();
      }
      renderDrawerList();
      showToast(`Cleared ${state.drawerTab}`);
    });

    // Expanded View
    el.expandOutputBtn.addEventListener('click', () => {
      if (!state.translatedText) return;
      el.expandLangTitle.textContent = formatLangName(state.targetLang);
      el.expandWordCount.textContent = `${countWords(state.translatedText)} words`;
      el.expandBody.textContent = state.translatedText;
      if (state.prefs.showTranslit && state.targetTranslit) {
        el.expandTranslit.textContent = state.targetTranslit;
        el.expandTranslit.hidden = false;
      } else {
        el.expandTranslit.hidden = true;
      }
      el.expandBackdrop.hidden = false;
    });
    el.closeExpandBtn.addEventListener('click', () => { el.expandBackdrop.hidden = true; });
    el.expandBackdrop.addEventListener('click', (e) => {
      if (e.target === el.expandBackdrop) el.expandBackdrop.hidden = true;
    });
    el.expandCopyBtn.addEventListener('click', () => copyText(state.translatedText, 'Translation copied'));
    el.expandSpeakBtn.addEventListener('click', () => speakText(state.translatedText, state.targetLang, el.expandSpeakBtn));

    // Theme Toggle
    el.themeToggleBtn.addEventListener('click', () => {
      state.prefs.theme = state.prefs.theme === 'dark' ? 'light' : 'dark';
      applyPrefs();
      savePrefs();
    });

    // Settings Popover
    el.settingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = el.settingsPopover.hidden;
      el.settingsPopover.hidden = !willOpen;
      el.settingsBtn.setAttribute('aria-expanded', String(willOpen));
    });
    el.closeSettingsBtn.addEventListener('click', () => {
      el.settingsPopover.hidden = true;
      el.settingsBtn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('click', (e) => {
      if (!el.settingsPopover.hidden && !el.settingsPopover.contains(e.target) && !el.settingsBtn.contains(e.target)) {
        el.settingsPopover.hidden = true;
        el.settingsBtn.setAttribute('aria-expanded', 'false');
      }
    });

    el.autoTranslateToggle.addEventListener('change', () => {
      state.prefs.autoTranslate = el.autoTranslateToggle.checked;
      savePrefs();
    });
    el.phoneticToggle.addEventListener('change', () => {
      state.prefs.phoneticMeaning = el.phoneticToggle.checked;
      savePrefs();
      state.literalOverride = false;
      if (state.sourceText.trim()) triggerTranslation(true);
    });
    el.translitToggle.addEventListener('change', () => {
      state.prefs.showTranslit = el.translitToggle.checked;
      savePrefs();
      renderTranslit();
    });
    el.speechRateSelect.addEventListener('change', () => {
      state.prefs.speechRate = Number(el.speechRateSelect.value);
      savePrefs();
    });
    el.debounceSelect.addEventListener('change', () => {
      state.prefs.debounceMs = Number(el.debounceSelect.value);
      savePrefs();
    });
    document.querySelectorAll('[data-font-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.prefs.fontSize = btn.dataset.fontSize;
        applyPrefs();
        savePrefs();
      });
    });

    // Shortcuts Modal
    el.shortcutsBtn.addEventListener('click', () => { el.shortcutsBackdrop.hidden = false; });
    el.closeShortcutsBtn.addEventListener('click', () => { el.shortcutsBackdrop.hidden = true; });
    el.shortcutsBackdrop.addEventListener('click', (e) => {
      if (e.target === el.shortcutsBackdrop) el.shortcutsBackdrop.hidden = true;
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      const mod = e.ctrlKey || e.metaKey;
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);

      if (e.key === 'Escape') {
        if (!el.langModalBackdrop.hidden) closeLangPicker();
        else if (!el.drawerBackdrop.hidden) closeDrawer();
        else if (!el.expandBackdrop.hidden) el.expandBackdrop.hidden = true;
        else if (!el.shortcutsBackdrop.hidden) el.shortcutsBackdrop.hidden = true;
        else if (!el.installModalBackdrop.hidden) el.installModalBackdrop.hidden = true;
        else if (!el.settingsPopover.hidden) {
          el.settingsPopover.hidden = true;
          el.settingsBtn.setAttribute('aria-expanded', 'false');
        }
        return;
      }

      if (mod && e.key === 'Enter') {
        e.preventDefault();
        triggerTranslation(true);
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        swapLanguages();
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'c' && state.translatedText) {
        e.preventDefault();
        copyText(state.translatedText, 'Translation copied');
      } else if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openLangPicker('target');
      } else if (mod && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        openDrawer('history');
      } else if (e.key === '?' && !inInput) {
        e.preventDefault();
        el.shortcutsBackdrop.hidden = false;
      }
    });
  }

  /* -------------------- PWA Install & Service Worker -------------------- */

  let deferredInstallPrompt = null;

  function isStandaloneMode() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function isIOSDevice() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent) && !window.MSStream;
  }

  function setupPWA() {
    // Register service worker only over http/https (keeps file:// error-free)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    if (isStandaloneMode()) {
      el.installAppBtn.hidden = true;
      return;
    }

    // Show manual install guide trigger on iOS Safari where beforeinstallprompt isn't fired
    if (isIOSDevice()) {
      el.installAppBtn.hidden = false;
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      el.installAppBtn.hidden = false;
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      el.installAppBtn.hidden = true;
      el.installModalBackdrop.hidden = true;
      showToast('LinguaFlow installed successfully!');
    });

    el.installAppBtn.addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          el.installAppBtn.hidden = true;
        }
        deferredInstallPrompt = null;
      } else {
        el.installModalBackdrop.hidden = false;
      }
    });

    const closeInstallModal = () => { el.installModalBackdrop.hidden = true; };
    el.closeInstallModalBtn.addEventListener('click', closeInstallModal);
    el.installModalActionBtn.addEventListener('click', closeInstallModal);
    el.installModalBackdrop.addEventListener('click', (e) => {
      if (e.target === el.installModalBackdrop) closeInstallModal();
    });
  }

  function applyLaunchParams() {
    const params = new URLSearchParams(window.location.search);
    const sl = params.get('sl');
    const tl = params.get('tl');
    const sharedText = params.get('text') || params.get('title') || params.get('url');

    if (sl && LANG_MAP.has(sl)) state.sourceLang = sl;
    if (tl && LANG_MAP.has(tl) && tl !== 'auto') state.targetLang = tl;
    if (sharedText) {
      state.sourceText = sharedText.trim();
      el.sourceInput.value = state.sourceText;
      autoResizeTextarea();
      renderQuickTabs();
      updateMetrics();
      triggerTranslation(true);
    }
  }

  /* -------------------- Init -------------------- */

  function init() {
    applyPrefs();
    renderQuickTabs();
    updateMetrics();
    bindEvents();
    setupPWA();
    applyLaunchParams();
  }

  init();
})();
