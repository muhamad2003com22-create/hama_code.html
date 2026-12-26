(function () {
  'use strict';

  const Formatters = window.CodeRekFormatters;
  const Highlighter = window.CodeRekHighlighter;
  const Runner = window.CodeRekRunner;
  const Autocomplete = window.CodeRekAutocomplete;
  const I18n = window.CodeRekI18n.TRANSLATIONS;
  const Samples = window.CodeRekSamples.SAMPLES;
  const Starters = window.CodeRekSamples.STARTERS || Samples;

  const STORAGE_KEYS = {
    theme: 'coderek_theme_v1',
    uiLang: 'coderek_uilang_v1',
    settings: 'coderek_settings_v1'
  };

  const LANG_LABELS = {
    vb6: 'VB6',
    html: 'HTML',
    js: 'JS',
    css: 'CSS',
    json: 'JSON',
    php: 'PHP',
    sql: 'SQL',
    python: 'Python',
    xml: 'XML'
  };

  const state = {
    uiLang: localStorage.getItem(STORAGE_KEYS.uiLang) || 'ckb',
    theme: localStorage.getItem(STORAGE_KEYS.theme) || 'dark',
    selectedLang: 'vb6',
    activeView: 'code',
    lastMode: 'format',
    activeRunId: 0,
    pendingPromptCancel: null,
    tabBuffers: { ...Starters }
  };

  const dom = {
    html: document.documentElement,
    metaThemeColor: document.getElementById('meta-theme-color'),
    brandGroup: document.getElementById('brand-group'),
    langPills: document.getElementById('lang-pills'),
    btnInstallApp: document.getElementById('btn-install-app'),
    btnTheme: document.getElementById('btn-theme'),
    btnUiLang: document.getElementById('btn-ui-lang'),
    uiLangLabel: document.getElementById('ui-lang-label'),

    btnFormat: document.getElementById('btn-format'),
    btnRun: document.getElementById('btn-run'),
    btnRerun: document.getElementById('btn-rerun'),
    btnSettings: document.getElementById('btn-settings'),
    settingsPopover: document.getElementById('settings-popover'),
    btnLoadMessy: document.getElementById('btn-load-messy'),
    btnMinify: document.getElementById('btn-minify'),

    optIndent: document.getElementById('opt-indent'),
    optKeywordCase: document.getElementById('opt-keyword-case'),
    optAutocomplete: document.getElementById('opt-autocomplete'),

    dropZone: document.getElementById('drop-zone'),
    outputPane: document.getElementById('output-pane'),
    btnPaste: document.getElementById('btn-paste'),
    btnClear: document.getElementById('btn-clear'),
    btnCopy: document.getElementById('btn-copy'),

    dockFormat: document.getElementById('dock-format'),
    dockRun: document.getElementById('dock-run'),
    dockCopy: document.getElementById('dock-copy'),

    detectedText: document.getElementById('detected-text'),
    inputEditor: document.getElementById('input-editor'),
    inputHighlight: document.getElementById('input-highlight'),
    inputGutter: document.getElementById('input-gutter'),
    inputCursor: document.getElementById('input-cursor'),
    inputDiag: document.getElementById('input-diag'),

    outputEditor: document.getElementById('output-editor'),
    outputHighlight: document.getElementById('output-highlight'),
    outputGutter: document.getElementById('output-gutter'),
    outputLines: document.getElementById('output-lines'),
    outputStatus: document.getElementById('output-status'),

    viewTabs: document.querySelectorAll('.view-tab'),
    viewCode: document.getElementById('view-code'),
    viewRun: document.getElementById('view-run'),
    runLangBadge: document.getElementById('run-lang-badge'),
    runTime: document.getElementById('run-time'),
    runBody: document.getElementById('run-body'),

    acPopup: document.getElementById('ac-popup'),
    acHeaderLang: document.getElementById('ac-header-lang'),
    acList: document.getElementById('ac-list'),
    acClose: document.getElementById('ac-close'),

    toastStack: document.getElementById('toast-stack')
  };

  function t(key) {
    const dict = I18n[state.uiLang] || I18n.ckb;
    return dict[key] || I18n.en[key] || key;
  }

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    dom.toastStack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 2200);
  }

  /* =========================================================================
   * THEME, I18N & SETTINGS
   * ========================================================================= */

  function applyTheme(theme) {
    state.theme = theme;
    dom.html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    if (dom.metaThemeColor) {
      dom.metaThemeColor.setAttribute('content', theme === 'dark' ? '#060913' : '#f1f5f9');
    }
  }

  function applyI18n(lang) {
    state.uiLang = lang;
    const dict = I18n[lang] || I18n.ckb;
    dom.html.setAttribute('lang', lang);
    dom.html.setAttribute('dir', dict.dir);
    dom.uiLangLabel.textContent = dict.toggleLabel;
    localStorage.setItem(STORAGE_KEYS.uiLang, lang);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (dict[key]) el.setAttribute('title', dict[key]);
    });

    dom.inputEditor.setAttribute('placeholder', dict.inputPlaceholder);
    dom.outputEditor.setAttribute('placeholder', dict.outputPlaceholder);
  }

  function getOptions() {
    return {
      indent: dom.optIndent.value,
      keywordCase: dom.optKeywordCase.value,
      compactBlank: true
    };
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify({
      indent: dom.optIndent.value,
      keywordCase: dom.optKeywordCase.value,
      autoComplete: dom.optAutocomplete ? dom.optAutocomplete.checked : true
    }));
  }

  function restoreSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || 'null');
      if (!saved) return;
      if (saved.indent) dom.optIndent.value = saved.indent;
      if (saved.keywordCase) dom.optKeywordCase.value = saved.keywordCase;
      if (typeof saved.autoComplete === 'boolean' && dom.optAutocomplete) dom.optAutocomplete.checked = saved.autoComplete;
    } catch (_) {
      // ignore corrupted storage
    }
  }

  /* =========================================================================
   * EDITORS & HIGHLIGHT SYNC
   * ========================================================================= */

  function updateGutter(gutterEl, text) {
    const count = text ? text.split('\n').length : 1;
    let nums = '';
    for (let i = 1; i <= count; i++) {
      nums += (i === 1 ? '' : '\n') + i;
    }
    gutterEl.textContent = nums;
  }

  function syncScroll(textarea, highlight, gutter) {
    highlight.scrollTop = textarea.scrollTop;
    highlight.scrollLeft = textarea.scrollLeft;
    gutter.scrollTop = textarea.scrollTop;
  }

  function updateCursorInfo() {
    const pos = dom.inputEditor.selectionStart || 0;
    const before = dom.inputEditor.value.slice(0, pos);
    const lines = before.split('\n');
    const ln = lines.length;
    const col = lines[lines.length - 1].length + 1;
    dom.inputCursor.textContent = `Ln ${ln}, Col ${col}`;
  }

  function updateInputMeta() {
    const text = dom.inputEditor.value;
    const lang = state.selectedLang;
    dom.detectedText.textContent = LANG_LABELS[lang] || lang.toUpperCase();

    const codeEl = dom.inputHighlight.querySelector('code');
    codeEl.innerHTML = Highlighter.highlight(text, lang);
    updateGutter(dom.inputGutter, text);

    const diag = Formatters.validateCode(lang, text);
    if (diag) {
      dom.inputDiag.textContent = diag.message;
      dom.inputDiag.className = `diag-pill ${diag.level}`;
    } else {
      dom.inputDiag.textContent = '';
      dom.inputDiag.className = 'diag-pill';
    }
  }

  function renderOutput(text, mode = 'format', isError = false) {
    const lang = state.selectedLang;
    dom.outputEditor.value = text;

    const codeEl = dom.outputHighlight.querySelector('code');
    if (isError) {
      codeEl.textContent = text;
    } else {
      codeEl.innerHTML = Highlighter.highlight(text, lang);
    }

    updateGutter(dom.outputGutter, text);
    const outLines = text ? text.split('\n').length : 0;
    dom.outputLines.textContent = `${outLines} lines`;

    if (isError) {
      dom.outputStatus.textContent = t('statusError');
      dom.outputStatus.className = 'status-pill';
    } else if (text.trim()) {
      dom.outputStatus.textContent = mode === 'minify' ? t('statusMinified') : t('statusFormatted');
      dom.outputStatus.className = 'status-pill success';
    } else {
      dom.outputStatus.textContent = t('statusReady');
      dom.outputStatus.className = 'status-pill';
    }
  }

  /* =========================================================================
   * FORMAT & RUN ENGINE
   * ========================================================================= */

  function runTransform(mode = 'format') {
    const raw = dom.inputEditor.value;
    if (!raw.trim()) {
      renderOutput('', mode, false);
      return false;
    }

    state.lastMode = mode;
    const lang = state.selectedLang;
    const opts = getOptions();

    try {
      const result =
        mode === 'minify'
          ? Formatters.minifyCode(lang, raw, opts)
          : Formatters.formatCode(lang, raw, opts);

      renderOutput(result, mode, false);
      if (state.activeView === 'run') switchOutputView('code');
      return true;
    } catch (err) {
      renderOutput(`/* ${err.message} */`, mode, true);
      showToast(err.message, 'error');
      return false;
    }
  }

  function buildJsonTreeNode(key, value, isRoot = false) {
    if (value !== null && typeof value === 'object') {
      const isArr = Array.isArray(value);
      const entries = isArr ? value.map((v, idx) => [String(idx), v]) : Object.entries(value);
      const details = document.createElement('details');
      details.open = true;
      const summary = document.createElement('summary');
      summary.textContent = (key !== null ? `${key}: ` : '') + (isArr ? `Array(${entries.length})` : `Object(${entries.length})`);
      details.appendChild(summary);
      for (const [k, v] of entries) {
        details.appendChild(buildJsonTreeNode(isArr ? `[${k}]` : k, v, false));
      }
      return details;
    }

    const row = document.createElement('div');
    row.className = isRoot ? '' : 'run-json-leaf';
    if (key !== null) {
      const kSpan = document.createElement('span');
      kSpan.className = 'run-json-key';
      kSpan.textContent = `${key}: `;
      row.appendChild(kSpan);
    }
    const vSpan = document.createElement('span');
    vSpan.className = typeof value === 'string' ? 'tok-string' : typeof value === 'number' ? 'tok-number' : 'tok-keyword';
    vSpan.textContent = typeof value === 'string' ? `"${value}"` : String(value);
    row.appendChild(vSpan);
    return row;
  }

  function renderRunResult(res) {
    dom.runLangBadge.textContent = `${LANG_LABELS[res.lang] || res.lang.toUpperCase()} • ${res.ok ? 'OK' : 'Error'}`;
    dom.runLangBadge.className = `run-badge${res.ok ? '' : ' error'}`;
    dom.runTime.textContent = `${res.durationMs} ms`;
    dom.runBody.innerHTML = '';

    if (res.error) {
      const errEl = document.createElement('div');
      errEl.className = 'run-log-row error';
      const tag = document.createElement('span');
      tag.className = 'run-log-tag';
      tag.textContent = 'ERR';
      const msg = document.createElement('span');
      msg.textContent = res.error.message;
      errEl.append(tag, msg);
      dom.runBody.appendChild(errEl);
    }

    if (res.mode === 'vb6' && res.controls && res.controls.length > 0) {
      const formCard = document.createElement('div');
      formCard.className = 'run-vb6-form';

      const titleBar = document.createElement('div');
      titleBar.className = 'run-vb6-titlebar';
      titleBar.innerHTML = '<span>VB6 Runtime Form</span><span>_ □ ✕</span>';

      const ctrlBody = document.createElement('div');
      ctrlBody.className = 'run-vb6-controls';
      for (const ctrl of res.controls) {
        for (const [prop, val] of Object.entries(ctrl.props || {})) {
          const item = document.createElement('div');
          item.className = 'run-vb6-control';
          const strong = document.createElement('strong');
          strong.textContent = `${ctrl.name}.${prop} =`;
          const valSpan = document.createElement('span');
          valSpan.textContent = `"${val}"`;
          item.append(strong, valSpan);
          ctrlBody.appendChild(item);
        }
      }
      if (ctrlBody.children.length > 0) {
        formCard.append(titleBar, ctrlBody);
        dom.runBody.appendChild(formCard);
      }
    }

    if (res.mode === 'table' && res.table) {
      const wrap = document.createElement('div');
      wrap.className = 'run-sql-wrap';
      const table = document.createElement('table');
      table.className = 'run-sql-table';

      const thead = document.createElement('thead');
      const htr = document.createElement('tr');
      for (const col of res.table.columns) {
        const th = document.createElement('th');
        th.textContent = col;
        htr.appendChild(th);
      }
      thead.appendChild(htr);

      const tbody = document.createElement('tbody');
      for (const row of res.table.rows) {
        const tr = document.createElement('tr');
        for (const col of res.table.columns) {
          const td = document.createElement('td');
          const val = row[col];
          td.textContent = val === undefined || val === null ? 'NULL' : String(val);
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.append(thead, tbody);
      wrap.appendChild(table);
      dom.runBody.appendChild(wrap);
    }

    if (res.mode === 'json' && res.jsonData !== undefined) {
      const tree = document.createElement('div');
      tree.className = 'run-json-tree';
      tree.appendChild(buildJsonTreeNode(null, res.jsonData, true));
      dom.runBody.appendChild(tree);
    }

    if (res.mode === 'preview' && res.previewHtml) {
      const frame = document.createElement('iframe');
      frame.className = 'run-preview-embed';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('title', 'Live Output');
      frame.srcdoc = res.previewHtml;
      dom.runBody.appendChild(frame);
    }

    const logList = document.createElement('div');
    logList.className = 'run-log-list';

    if (res.logs && res.logs.length > 0) {
      for (const entry of res.logs) {
        if (entry.type === 'msgbox') {
          const mb = document.createElement('div');
          mb.className = 'run-msgbox-card';
          mb.textContent = `MsgBox: ${entry.value}`;
          dom.runBody.appendChild(mb);
          continue;
        }
        const row = document.createElement('div');
        row.className = `run-log-row ${entry.type || 'log'}`;
        const tag = document.createElement('span');
        tag.className = 'run-log-tag';
        tag.textContent = entry.label || (entry.type || 'log').toUpperCase();
        const text = document.createElement('span');
        text.textContent = entry.value;
        row.append(tag, text);
        logList.appendChild(row);
      }
    }

    if (res.hasReturn) {
      const retRow = document.createElement('div');
      retRow.className = 'run-log-row result';
      const tag = document.createElement('span');
      tag.className = 'run-log-tag';
      tag.textContent = 'RETURN';
      const text = document.createElement('span');
      text.textContent = res.returnValue;
      retRow.append(tag, text);
      logList.appendChild(retRow);
    }

    if (logList.children.length === 0 && res.symbols && res.symbols.length > 0 && res.ok) {
      const symRow = document.createElement('div');
      symRow.className = 'run-log-row result';
      const tag = document.createElement('span');
      tag.className = 'run-log-tag';
      tag.textContent = 'DEFINED';
      const text = document.createElement('span');
      text.textContent = res.symbols.join(' • ');
      symRow.append(tag, text);
      logList.appendChild(symRow);
    }

    if (logList.children.length > 0) {
      dom.runBody.appendChild(logList);
    }
  }

  function promptLiveInput(promptCtx, runId) {
    return new Promise((resolve) => {
      if (state.activeRunId !== runId) {
        resolve(null);
        return;
      }

      renderRunResult({
        lang: 'vb6',
        ok: true,
        durationMs: 0,
        mode: 'vb6',
        logs: promptCtx.logs || [],
        controls: promptCtx.controls || []
      });

      dom.runLangBadge.textContent = `VB6 • ${t('inputWaiting')}`;
      dom.runLangBadge.className = 'run-badge';
      dom.outputStatus.textContent = t('inputWaiting');

      const card = document.createElement('div');
      card.className = 'run-input-card';

      const promptEl = document.createElement('div');
      promptEl.className = 'run-input-prompt';
      promptEl.textContent = promptCtx.prompt || 'Enter value:';

      const row = document.createElement('div');
      row.className = 'run-input-row';

      const input = document.createElement('input');
      input.type = 'text';
      input.id = 'live-run-input';
      input.className = 'run-input-field';
      input.value = promptCtx.defaultValue || '';
      input.placeholder = t('inputTypePlaceholder');

      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.id = 'live-run-send';
      sendBtn.className = 'run-input-send';
      sendBtn.textContent = t('inputSubmit');

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'run-input-cancel';
      cancelBtn.textContent = t('inputCancel');

      let done = false;
      function finish(val) {
        if (done) return;
        done = true;
        state.pendingPromptCancel = null;
        resolve(val);
      }

      state.pendingPromptCancel = () => finish(null);

      sendBtn.addEventListener('click', () => finish(input.value));
      cancelBtn.addEventListener('click', () => finish(null));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          finish(input.value);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finish(null);
        }
      });

      row.append(input, sendBtn, cancelBtn);
      card.append(promptEl, row);
      dom.runBody.appendChild(card);
      dom.runBody.scrollTop = dom.runBody.scrollHeight;
      setTimeout(() => input.focus(), 20);
    });
  }

  async function executeCode(scrollToOutput = false) {
    const raw = dom.inputEditor.value;
    if (!raw.trim()) {
      showToast(t('toastEmpty'), 'error');
      return;
    }
    if (!Runner) return;

    if (state.pendingPromptCancel) {
      state.pendingPromptCancel();
    }
    const runId = ++state.activeRunId;

    switchOutputView('run');
    if (scrollToOutput && dom.outputPane) {
      dom.outputPane.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const res = await Runner.runCode(state.selectedLang, raw, {
      onPrompt: (ctx) => promptLiveInput(ctx, runId)
    });

    if (state.activeRunId !== runId) return;

    renderRunResult(res);

    if (res.cancelled) {
      dom.outputStatus.textContent = t('statusReady');
      dom.outputStatus.className = 'status-pill';
      return;
    }

    if (res.ok) {
      dom.outputStatus.textContent = t('statusRan');
      dom.outputStatus.className = 'status-pill success';
      showToast(t('toastRanOk'), 'success');
    } else {
      dom.outputStatus.textContent = t('statusError');
      dom.outputStatus.className = 'status-pill';
      showToast(t('toastRunFail'), 'error');
    }
  }

  function switchOutputView(viewName) {
    state.activeView = viewName;
    dom.viewTabs.forEach((tab) => {
      const active = tab.dataset.view === viewName;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    dom.viewCode.classList.toggle('active', viewName === 'code');
    dom.viewRun.classList.toggle('active', viewName === 'run');
  }

  /* =========================================================================
   * LANGUAGE TABS & CLIPBOARD
   * ========================================================================= */

  function selectLangPill(lang) {
    state.selectedLang = lang;
    dom.langPills.querySelectorAll('.lang-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    updateInputMeta();
  }

  function switchLangTab(lang) {
    if (state.pendingPromptCancel) {
      state.pendingPromptCancel();
    }
    if (state.selectedLang !== 'pt' && state.selectedLang !== 'win10') {
      state.tabBuffers[state.selectedLang] = dom.inputEditor.value;
    }

    const appShell = document.querySelector ? document.querySelector('.app-shell') : null;
    if (lang === 'pt') {
      state.selectedLang = 'pt';
      dom.langPills.querySelectorAll('.lang-pill').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.lang === 'pt');
      });
      hideAutocomplete();
      if (appShell && appShell.classList) {
        appShell.classList.remove('is-win10-mode');
        appShell.classList.add('is-pt-mode');
      }
      if (window.CodeRekWin10UI) window.CodeRekWin10UI.setVisible(false);
      if (window.CodeRekPTUI) {
        window.CodeRekPTUI.init({ notify: showToast });
        window.CodeRekPTUI.setVisible(true);
      }
      return;
    }

    if (lang === 'win10') {
      state.selectedLang = 'win10';
      dom.langPills.querySelectorAll('.lang-pill').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.lang === 'win10');
      });
      hideAutocomplete();
      if (appShell && appShell.classList) {
        appShell.classList.remove('is-pt-mode');
        appShell.classList.add('is-win10-mode');
      }
      if (window.CodeRekPTUI) window.CodeRekPTUI.setVisible(false);
      if (window.CodeRekWin10UI) {
        window.CodeRekWin10UI.init({ notify: showToast });
        window.CodeRekWin10UI.setVisible(true);
      }
      return;
    }

    if (appShell && appShell.classList) {
      appShell.classList.remove('is-pt-mode');
      appShell.classList.remove('is-win10-mode');
    }
    if (window.CodeRekPTUI) window.CodeRekPTUI.setVisible(false);
    if (window.CodeRekWin10UI) window.CodeRekWin10UI.setVisible(false);

    const nextCode = state.tabBuffers[lang] && state.tabBuffers[lang].trim()
      ? state.tabBuffers[lang]
      : (Starters[lang] || Samples[lang] || '');
    dom.inputEditor.value = nextCode;
    state.tabBuffers[lang] = nextCode;
    selectLangPill(lang);
    updateCursorInfo();
    if (state.activeView === 'run') switchOutputView('code');
    runTransform('format');
  }

  async function copyOutput() {
    const text = dom.outputEditor.value;
    if (!text.trim()) {
      showToast(t('toastEmpty'), 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('toastCopied'), 'success');
    } catch (_) {
      try {
        dom.outputEditor.focus();
        dom.outputEditor.select();
        document.execCommand('copy');
        showToast(t('toastCopied'), 'success');
      } catch (e) {
        showToast(t('toastCopyFail'), 'error');
      }
    }
  }

  /* =========================================================================
   * SMART AUTOCOMPLETE
   * ========================================================================= */

  const acState = {
    open: false,
    result: null,
    activeIndex: 0,
    mirror: null
  };

  function getCaretViewportCoords(ta, pos) {
    if (typeof window.getComputedStyle !== 'function' || !ta.getBoundingClientRect) {
      return { left: 24, top: 180, lineHeight: 22 };
    }
    if (!acState.mirror) {
      const m = document.createElement('div');
      m.style.position = 'fixed';
      m.style.top = '-9999px';
      m.style.left = '-9999px';
      m.style.visibility = 'hidden';
      m.style.pointerEvents = 'none';
      m.style.overflow = 'hidden';
      document.body.appendChild(m);
      acState.mirror = m;
    }
    const m = acState.mirror;
    const cs = window.getComputedStyle(ta);
    const props = [
      'boxSizing', 'width', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight',
      'letterSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
      'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
      'whiteSpace', 'wordBreak', 'tabSize'
    ];
    for (const p of props) m.style[p] = cs[p];
    m.textContent = ta.value.slice(0, pos);
    const mark = document.createElement('span');
    mark.textContent = '\u200b';
    m.appendChild(mark);

    const rect = ta.getBoundingClientRect();
    return {
      left: rect.left + mark.offsetLeft - ta.scrollLeft,
      top: rect.top + mark.offsetTop - ta.scrollTop,
      lineHeight: parseFloat(cs.lineHeight) || 22
    };
  }

  function hideAutocomplete() {
    acState.open = false;
    acState.result = null;
    acState.activeIndex = 0;
    if (dom.acPopup) dom.acPopup.hidden = true;
  }

  function positionAutocomplete() {
    if (!acState.open || !dom.acPopup || !dom.acPopup.getBoundingClientRect) return;
    const caret = getCaretViewportCoords(dom.inputEditor, dom.inputEditor.selectionStart || 0);
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 800;
    const popRect = dom.acPopup.getBoundingClientRect();
    const popW = popRect.width || Math.min(310, vw - 24);
    const popH = popRect.height || 200;
    const bottomMargin = vw <= 768 ? 90 : 16;

    const left = Math.max(12, Math.min(caret.left, vw - popW - 12));
    let top = caret.top + caret.lineHeight + 6;
    if (top + popH > vh - bottomMargin) {
      const aboveTop = caret.top - popH - 6;
      top = aboveTop >= 12 ? aboveTop : Math.max(12, vh - popH - bottomMargin);
    }
    dom.acPopup.style.left = `${Math.round(left)}px`;
    dom.acPopup.style.top = `${Math.round(top)}px`;
  }

  function renderAutocompleteList() {
    if (!acState.result || !dom.acList) return;
    dom.acList.innerHTML = '';
    acState.result.items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ac-item${idx === acState.activeIndex ? ' active' : ''}`;

      const left = document.createElement('span');
      left.className = 'ac-item-left';
      const kind = document.createElement('span');
      kind.className = `ac-kind kind-${item.kind || 'kw'}`;
      kind.textContent = item.kind || 'kw';
      const lbl = document.createElement('span');
      lbl.className = 'ac-label';
      lbl.textContent = item.label;
      left.append(kind, lbl);

      const detail = document.createElement('span');
      detail.className = 'ac-detail';
      detail.textContent = item.detail || '';

      btn.append(left, detail);
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        acceptAutocomplete(idx);
      });
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      dom.acList.appendChild(btn);
    });
  }

  function updateAutocomplete() {
    if (!Autocomplete || !dom.acPopup || (dom.optAutocomplete && !dom.optAutocomplete.checked)) {
      hideAutocomplete();
      return;
    }
    const ta = dom.inputEditor;
    if (ta.selectionStart !== ta.selectionEnd) {
      hideAutocomplete();
      return;
    }
    const lang = state.selectedLang;
    const res = Autocomplete.getSuggestions(ta.value, ta.selectionStart, lang);
    if (!res || res.items.length === 0) {
      hideAutocomplete();
      return;
    }
    acState.open = true;
    acState.result = res;
    acState.activeIndex = 0;
    if (dom.acHeaderLang) {
      dom.acHeaderLang.textContent = `${LANG_LABELS[lang] || lang.toUpperCase()} • ${res.items.length}`;
    }
    renderAutocompleteList();
    dom.acPopup.hidden = false;
    positionAutocomplete();
  }

  function acceptAutocomplete(idx = acState.activeIndex) {
    if (!acState.open || !acState.result || !Autocomplete) return;
    const item = acState.result.items[idx];
    if (!item) return;

    const ta = dom.inputEditor;
    const applied = Autocomplete.applyCompletion(
      ta.value,
      acState.result.replaceStart,
      acState.result.replaceEnd,
      item
    );
    ta.value = applied.text;
    state.tabBuffers[state.selectedLang] = applied.text;
    ta.focus();
    ta.selectionStart = ta.selectionEnd = applied.cursorPos;

    hideAutocomplete();
    updateInputMeta();
    updateCursorInfo();
  }

  /* =========================================================================
   * EVENT BINDINGS
   * ========================================================================= */

  function bindEvents() {
    if (dom.brandGroup) {
      dom.brandGroup.addEventListener('click', () => {
        if (window.CodeRekIntro) window.CodeRekIntro.play();
      });
      dom.brandGroup.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && window.CodeRekIntro) {
          e.preventDefault();
          window.CodeRekIntro.play();
        }
      });
    }

    dom.btnTheme.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    dom.btnUiLang.addEventListener('click', () => {
      applyI18n(state.uiLang === 'ckb' ? 'en' : 'ckb');
    });

    dom.langPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-pill');
      if (!btn) return;
      switchLangTab(btn.dataset.lang);
    });

    dom.btnFormat.addEventListener('click', () => {
      if (!dom.inputEditor.value.trim()) {
        showToast(t('toastEmpty'), 'error');
        return;
      }
      if (runTransform('format')) showToast(t('toastFormatted'), 'success');
    });

    dom.btnRun.addEventListener('click', () => executeCode(window.innerWidth <= 1040));
    dom.btnRerun.addEventListener('click', () => executeCode(false));

    // Settings Popover
    dom.btnSettings.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.settingsPopover.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (!dom.settingsPopover.contains(e.target) && e.target !== dom.btnSettings) {
        dom.settingsPopover.classList.remove('open');
      }
    });

    [dom.optIndent, dom.optKeywordCase, dom.optAutocomplete].forEach((el) => {
      if (!el) return;
      el.addEventListener('change', () => {
        saveSettings();
        if (el === dom.optAutocomplete && !el.checked) hideAutocomplete();
        if (el !== dom.optAutocomplete && dom.inputEditor.value.trim()) {
          runTransform(state.lastMode);
        }
      });
    });

    dom.btnLoadMessy.addEventListener('click', () => {
      const messy = Samples[state.selectedLang];
      if (!messy) return;
      dom.inputEditor.value = messy;
      state.tabBuffers[state.selectedLang] = messy;
      updateInputMeta();
      updateCursorInfo();
      runTransform('format');
      dom.settingsPopover.classList.remove('open');
    });

    dom.btnMinify.addEventListener('click', () => {
      dom.settingsPopover.classList.remove('open');
      if (!dom.inputEditor.value.trim()) {
        showToast(t('toastEmpty'), 'error');
        return;
      }
      if (runTransform('minify')) showToast(t('toastMinified'), 'success');
    });

    // Editor events
    if (dom.acClose) {
      dom.acClose.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        hideAutocomplete();
      });
    }

    dom.inputEditor.addEventListener('input', () => {
      state.tabBuffers[state.selectedLang] = dom.inputEditor.value;
      updateInputMeta();
      updateCursorInfo();
      updateAutocomplete();
    });

    dom.inputEditor.addEventListener('scroll', () => {
      syncScroll(dom.inputEditor, dom.inputHighlight, dom.inputGutter);
      if (acState.open) positionAutocomplete();
    });

    dom.inputEditor.addEventListener('blur', () => {
      setTimeout(() => hideAutocomplete(), 120);
    });

    dom.inputEditor.addEventListener('click', () => {
      updateCursorInfo();
      hideAutocomplete();
    });

    dom.inputEditor.addEventListener('keyup', (e) => {
      updateCursorInfo();
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) hideAutocomplete();
    });

    dom.inputEditor.addEventListener('keydown', (e) => {
      if (acState.open && acState.result) {
        const len = acState.result.items.length;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          acState.activeIndex = (acState.activeIndex + 1) % len;
          renderAutocompleteList();
          const activeEl = dom.acList.querySelector('.ac-item.active');
          if (activeEl && activeEl.scrollIntoView) activeEl.scrollIntoView({ block: 'nearest' });
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          acState.activeIndex = (acState.activeIndex - 1 + len) % len;
          renderAutocompleteList();
          const activeEl = dom.acList.querySelector('.ac-item.active');
          if (activeEl && activeEl.scrollIntoView) activeEl.scrollIntoView({ block: 'nearest' });
          return;
        }
        if (e.key === 'Tab' || (e.key === 'Enter' && !e.ctrlKey && !e.metaKey)) {
          e.preventDefault();
          acceptAutocomplete(acState.activeIndex);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          hideAutocomplete();
          return;
        }
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        const ta = dom.inputEditor;
        const unit = dom.optIndent.value === 'tab' ? '\t' : ' '.repeat(Number(dom.optIndent.value) || 4);
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const val = ta.value;

        ta.value = val.slice(0, start) + unit + val.slice(end);
        ta.selectionStart = ta.selectionEnd = start + unit.length;
        state.tabBuffers[state.selectedLang] = ta.value;
        updateInputMeta();
        updateCursorInfo();
      }
    });

    dom.outputEditor.addEventListener('scroll', () => {
      syncScroll(dom.outputEditor, dom.outputHighlight, dom.outputGutter);
    });

    dom.viewTabs.forEach((tab) => {
      tab.addEventListener('click', () => switchOutputView(tab.dataset.view));
    });

    dom.btnPaste.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          dom.inputEditor.value = text;
          state.tabBuffers[state.selectedLang] = text;
          updateInputMeta();
          runTransform('format');
          showToast(t('toastPasted'), 'success');
        }
      } catch (_) {
        dom.inputEditor.focus();
        showToast(t('toastPasteFail'), 'error');
      }
    });

    dom.btnClear.addEventListener('click', () => {
      dom.inputEditor.value = '';
      state.tabBuffers[state.selectedLang] = '';
      updateInputMeta();
      updateCursorInfo();
      renderOutput('', 'format', false);
      dom.inputEditor.focus();
    });

    dom.btnCopy.addEventListener('click', copyOutput);

    // Mobile 3-button dock
    dom.dockFormat.addEventListener('click', () => {
      if (!dom.inputEditor.value.trim()) {
        showToast(t('toastEmpty'), 'error');
        return;
      }
      if (runTransform('format')) {
        showToast(t('toastFormatted'), 'success');
        dom.outputPane.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    dom.dockRun.addEventListener('click', () => executeCode(true));
    dom.dockCopy.addEventListener('click', copyOutput);

    // Shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (runTransform('format')) showToast(t('toastFormatted'), 'success');
      } else if (e.key === 'F5') {
        e.preventDefault();
        executeCode(false);
      } else if (e.key === 'Escape') {
        dom.settingsPopover.classList.remove('open');
      }
    });
  }

  /* =========================================================================
   * PROGRESSIVE WEB APP (OFFLINE SW + INSTALL PROMPT)
   * ========================================================================= */

  function initPWA() {
    let deferredPrompt = null;

    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      typeof location === 'object' &&
      /^https?:$/i.test(location.protocol || '')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    if (typeof window.addEventListener !== 'function') return;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (dom.btnInstallApp) dom.btnInstallApp.hidden = false;
    });

    if (dom.btnInstallApp) {
      dom.btnInstallApp.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        try {
          const choice = await deferredPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            dom.btnInstallApp.hidden = true;
          }
        } catch (_) {}
        deferredPrompt = null;
      });
    }

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      if (dom.btnInstallApp) dom.btnInstallApp.hidden = true;
      showToast(t('toastInstalled'), 'success');
    });
  }

  /* =========================================================================
   * INITIALIZE
   * ========================================================================= */

  function init() {
    applyTheme(state.theme);
    restoreSettings();
    applyI18n(state.uiLang);
    bindEvents();
    initPWA();

    dom.inputEditor.value = Starters.vb6;
    selectLangPill('vb6');
    updateInputMeta();
    updateCursorInfo();
    runTransform('format');
  }

  init();
})();
