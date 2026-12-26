const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(rootDir, 'js/app.js'), 'utf8');

// 1. Verify all linked CSS, JS, image, and PWA manifest assets exist
const assetRefs = [
  ...[...html.matchAll(/href="(css\/[^"]+|assets\/[^"]+|manifest\.webmanifest)"/g)].map((m) => m[1]),
  ...[...html.matchAll(/src="(js\/[^"]+|assets\/[^"]+)"/g)].map((m) => m[1])
];
assert(assetRefs.length >= 13, 'Expected CSS, JS, image, icon, and PWA manifest assets referenced in index.html');
for (const rel of assetRefs) {
  assert(fs.existsSync(path.join(rootDir, rel)), `Missing asset: ${rel}`);
}

const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.webmanifest'), 'utf8'));
assert.strictEqual(manifest.display, 'standalone', 'Expected PWA manifest display: standalone');
assert(Array.isArray(manifest.icons) && manifest.icons.length >= 2, 'Expected PWA icons');
for (const icon of manifest.icons) {
  assert(fs.existsSync(path.join(rootDir, icon.src)), `Missing PWA icon: ${icon.src}`);
}
assert(fs.existsSync(path.join(rootDir, 'sw.js')), 'Missing offline Service Worker sw.js');
const swCode = fs.readFileSync(path.join(rootDir, 'sw.js'), 'utf8');
for (const m of swCode.matchAll(/'\.\/([^']+)'/g)) {
  assert(fs.existsSync(path.join(rootDir, m[1])), `Missing sw.js precache asset: ${m[1]}`);
}
assert(html.includes('https://t.me/IT_Kurd0'), 'Expected Telegram link in index.html');
assert(html.includes('لەلایەن حەمە دروستکراوە'), 'Expected creator credit in index.html');

// 2. Load all browser scripts in <script defer> order in a browser-like vm context
function makeEl(id) {
  const attrs = {};
  const listeners = {};
  const classes = new Set();
  const codeChild = { innerHTML: '', textContent: '' };
  const el = {
    id,
    value: id === 'opt-indent' ? '4' : id === 'opt-keyword-case' ? 'smart' : '',
    checked: id === 'opt-compact-blank' || id === 'opt-autocomplete',
    hidden: id === 'ac-popup',
    textContent: '',
    innerHTML: '',
    className: '',
    selectionStart: 0,
    selectionEnd: 0,
    scrollTop: 0,
    scrollLeft: 0,
    dataset: {},
    style: {},
    classList: {
      toggle(c, force) {
        if (typeof force === 'boolean') {
          if (force) classes.add(c);
          else classes.delete(c);
          return force;
        }
        if (classes.has(c)) { classes.delete(c); return false; }
        classes.add(c);
        return true;
      },
      add(...cs) { cs.forEach((c) => classes.add(c)); },
      remove(...cs) { cs.forEach((c) => classes.delete(c)); },
      contains(c) { return classes.has(c); }
    },
    setAttribute(k, v) { attrs[k] = v; },
    getAttribute(k) { return attrs[k]; },
    addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    querySelector(sel) { return sel === 'code' ? codeChild : null; },
    querySelectorAll() { return []; },
    appendChild() {},
    append() {},
    remove() {},
    scrollIntoView() {},
    focus() {},
    select() {},
    click() { (listeners.click || []).forEach((fn) => fn({ preventDefault() {}, stopPropagation() {}, target: el })); },
    dispatch(ev, payload = {}) { (listeners[ev] || []).forEach((fn) => fn({ preventDefault() {}, stopPropagation() {}, target: el, ...payload })); }
  };
  return el;
}

const elCache = new Map();
const getEl = (id) => {
  if (!elCache.has(id)) elCache.set(id, makeEl(id));
  return elCache.get(id);
};

const storageData = new Map();
const sandbox = {
  self: {},
  window: {},
  performance: { now: () => Date.now() },
  Blob: class { constructor(parts) { this.size = Buffer.byteLength(parts.join('')); } },
  localStorage: {
    getItem: (k) => (storageData.has(k) ? storageData.get(k) : null),
    setItem: (k, v) => storageData.set(k, String(v)),
    removeItem: (k) => storageData.delete(k)
  },
  document: {
    documentElement: makeEl('html'),
    getElementById: getEl,
    querySelector: (sel) => (sel === '.workbench' ? getEl('__workbench') : sel === '.app-shell' ? getEl('__app_shell') : null),
    querySelectorAll: () => [],
    addEventListener: () => {},
    createElement: (tag) => makeEl(tag),
    createElementNS: (_ns, tag) => makeEl(tag),
    createDocumentFragment: () => makeEl('frag'),
    body: makeEl('body')
  },
  setTimeout,
  clearTimeout
};
sandbox.window = sandbox.self;
sandbox.self.localStorage = sandbox.localStorage;
vm.createContext(sandbox);

for (const scriptPath of ['js/i18n.js', 'js/samples.js', 'js/highlighter.js', 'js/formatters/vb6.js', 'js/formatters/web.js', 'js/runner.js', 'js/autocomplete.js', 'js/packet-tracer.js', 'js/packet-tracer-ui.js', 'js/win10.js', 'js/intro.js', 'js/app.js']) {
  vm.runInContext(fs.readFileSync(path.join(rootDir, scriptPath), 'utf8'), sandbox);
}

// Verify Cisco PT UI initializes, loads student labs, and toggles workspace visibility cleanly
sandbox.self.CodeRekPTUI.setVisible(true);
assert.strictEqual(elCache.get('pt-workspace').hidden, false, 'Expected pt-workspace visible');
sandbox.self.CodeRekPTUI.loadLab('routing');
const ptNet = sandbox.self.CodeRekPTUI.getNetwork();
assert(ptNet && ptNet.devices.length === 5, 'Expected Router Lab initialized with 5 devices');
sandbox.self.CodeRekPTUI.setVisible(false);
assert.strictEqual(elCache.get('pt-workspace').hidden, true, 'Expected pt-workspace hidden when switching back');

// Verify Windows 10 Simulator initializes, toggles visibility, runs CMD & Calculator
sandbox.self.CodeRekWin10UI.init({});
sandbox.self.CodeRekWin10UI.setVisible(true);
assert.strictEqual(elCache.get('win10-workspace').hidden, false, 'Expected win10-workspace visible');
assert(sandbox.self.CodeRekWin10UI.executeCmd('ver').includes('10.0.19045'), 'Expected Windows 10 version from CMD');
sandbox.self.CodeRekWin10UI.pressCalcKey('7');
sandbox.self.CodeRekWin10UI.pressCalcKey('*');
sandbox.self.CodeRekWin10UI.pressCalcKey('6');
sandbox.self.CodeRekWin10UI.pressCalcKey('=');
assert.strictEqual(sandbox.self.CodeRekWin10UI.getState().calc.display, '42', 'Expected Calculator 7*6=42');
sandbox.self.CodeRekWin10UI.setVisible(false);
assert.strictEqual(elCache.get('win10-workspace').hidden, true, 'Expected win10-workspace hidden when switching back');

const intro = sandbox.self.CodeRekIntro;
assert(intro && intro.isActive() === true, 'Expected motion graphics intro splash active on startup');
elCache.get('btn-intro-skip').click();
assert.strictEqual(intro.isActive(), false, 'Expected Skip button to dismiss intro');
assert(elCache.get('intro-splash').classList.contains('is-exiting'), 'Expected intro splash exit animation class');
elCache.get('brand-group').click();
assert.strictEqual(intro.isActive(), true, 'Expected clicking brand logo to replay motion intro');
intro.dismiss(true);
assert.strictEqual(elCache.get('intro-splash').hidden, true, 'Expected immediate dismiss to hide splash cleanly');

const translations = sandbox.self.CodeRekI18n.TRANSLATIONS;
const samples = sandbox.self.CodeRekSamples.SAMPLES;
const starters = sandbox.self.CodeRekSamples.STARTERS;
assert(elCache.get('output-editor').value.includes('Module Program'), 'Expected app.js init to load VB6 Module starter');
assert(elCache.get('output-editor').value.includes('Console.ReadLine()'), 'Expected formatted VB6 interactive starter output on init');

// Verify settings popover, messy sample loader, and mobile dock format
elCache.get('btn-settings').click();
assert(elCache.get('settings-popover').classList.contains('open'), 'Expected settings popover to open');
elCache.get('btn-load-messy').click();
assert(elCache.get('input-editor').value.includes('Option Explicit') || elCache.get('input-editor').value.includes('option explicit'), 'Expected messy VB6 sample loaded');
elCache.get('dock-format').click();
assert(elCache.get('output-editor').value.includes('Option Explicit'), 'Expected formatted output after dock format');

// Verify live autocomplete popup opens on typing and accepts on Tab
const inputEd = elCache.get('input-editor');
inputEd.value = 'MsgB';
inputEd.selectionStart = inputEd.selectionEnd = 4;
inputEd.dispatch('input');
assert.strictEqual(elCache.get('ac-popup').hidden, false, 'Expected autocomplete popup to open on typing MsgB');
inputEd.dispatch('keydown', { key: 'Tab' });
assert(inputEd.value.includes('MsgBox'), 'Expected Tab to complete MsgBox snippet');
assert.strictEqual(elCache.get('ac-popup').hidden, true, 'Expected autocomplete popup to close after accepting');

// Verify mobile responsive CSS selectors exist and keep labels visible
const css = fs.readFileSync(path.join(rootDir, 'css/styles.css'), 'utf8');
assert(css.includes('@media (max-width: 768px)'), 'Expected mobile 768px media query');
assert(css.includes('.mobile-dock'), 'Expected mobile dock styles');
assert(!css.includes('.btn-label-sm {\n    display: none;\n  }'), 'Mobile should keep button labels visible');

// 3. Verify all data-i18n and data-i18n-title keys exist in both ckb & en
const i18nKeys = [
  ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]),
  ...[...html.matchAll(/data-i18n-title="([^"]+)"/g)].map((m) => m[1])
];
for (const key of i18nKeys) {
  assert(translations.ckb[key], `Missing ckb translation for ${key}`);
  assert(translations.en[key], `Missing en translation for ${key}`);
}

// 4. Verify every getElementById in app.js exists in index.html
const idRefs = [...appJs.matchAll(/document\.getElementById\('([^']+)'\)/g)].map((m) => m[1]);
for (const id of idRefs) {
  assert(html.includes(`id="${id}"`), `Missing element id="${id}" in index.html`);
}

// 5. Verify all samples format, minify, detect, validate, diff, and RUN cleanly
const Formatters = require('../js/formatters/web.js');
const Highlighter = require('../js/highlighter.js');
const Runner = require('../js/runner.js');

(async function verifySamples() {
  const expectedLangs = ['vb6', 'html', 'js', 'css', 'json', 'php', 'sql', 'python', 'xml'];
  for (const lang of expectedLangs) {
    assert(starters[lang] && starters[lang].trim().length > 0, `Missing starter template for ${lang}`);
    assert(samples[lang] && samples[lang].trim().length > 0, `Missing sample for ${lang}`);
    const starterFmt = Formatters.formatCode(lang, starters[lang], { indent: '4', keywordCase: 'smart' });
    assert(starterFmt.length > 0, `Empty starter format for ${lang}`);
    const starterRun = await Runner.runCode(lang, starters[lang]);
    assert.strictEqual(starterRun.ok, true, `Starter ${lang} failed to run: ${starterRun.error && starterRun.error.message}`);
  }

  for (const [lang, code] of Object.entries(samples)) {
    const detected = Highlighter.detectLanguage(code);
    assert.strictEqual(detected, lang, `Sample ${lang} auto-detected as ${detected}`);

    const formatted = Formatters.formatCode(lang, code, { indent: '4', keywordCase: 'smart' });
    assert(formatted.length > 0, `Empty formatted output for ${lang}`);
    assert(formatted.includes('\n'), `Expected multi-line formatted output for ${lang}`);

    const minified = Formatters.minifyCode(lang, formatted, {});
    assert(minified.length > 0, `Empty minified output for ${lang}`);

    const highlighted = Highlighter.highlight(formatted, lang);
    assert(highlighted.includes('<span class="tok-'), `Expected syntax tokens for ${lang}`);

    const diff = Formatters.computeLineDiff(code, formatted);
    assert(diff.length > 0, `Expected diff entries for ${lang}`);

    const runRes = await Runner.runCode(lang, formatted);
    assert.strictEqual(runRes.ok, true, `Sample ${lang} failed to run cleanly: ${runRes.error && runRes.error.message}`);
  }

  console.log(`Integration check passed: ${assetRefs.length} assets, ${i18nKeys.length} i18n keys, ${idRefs.length} DOM IDs, ${expectedLangs.length} starters & ${Object.keys(samples).length} language samples formatted & executed.`);
})();
