(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const hl = require('./highlighter.js');
    module.exports = factory(hl);
  } else {
    root.CodeRekRunner = factory(root.CodeRekHighlighter);
  }
})(typeof self !== 'undefined' ? self : this, function (Highlighter) {
  'use strict';

  const MAX_STEPS = 10000;

  /* =========================================================================
   * 1. JAVASCRIPT SANDBOX RUNNER
   * ========================================================================= */

  function analyzeJSSymbols(code) {
    const found = [];
    const patterns = [
      { kind: 'class', re: /\bclass\s+([A-Za-z_$][\w$]*)/g },
      { kind: 'function', re: /\b(?:async\s+)?function\*?\s+([A-Za-z_$][\w$]*)/g },
      { kind: 'const/let', re: /^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm }
    ];
    for (const p of patterns) {
      let m;
      while ((m = p.re.exec(code)) !== null) {
        found.push(`${p.kind} ${m[1]}`);
      }
    }
    return found.slice(0, 8);
  }

  function runJSInBrowser(code, timeoutMs = 2500) {
    return new Promise((resolve) => {
      const runId = 'rk_' + Math.random().toString(36).slice(2);
      const start = performance.now();
      const iframe = document.createElement('iframe');
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.style.display = 'none';

      let settled = false;
      let timer = null;

      function cleanup() {
        window.removeEventListener('message', onMsg);
        clearTimeout(timer);
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }

      function finish(result) {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      }

      function onMsg(ev) {
        if (ev.source !== iframe.contentWindow) return;
        const data = ev.data;
        if (!data || data.runId !== runId) return;
        finish({
          lang: 'js',
          ok: !data.error,
          durationMs: Number((performance.now() - start).toFixed(2)),
          mode: 'console',
          logs: data.logs || [],
          symbols: analyzeJSSymbols(code),
          returnValue: data.hasReturn ? data.returnValue : undefined,
          hasReturn: Boolean(data.hasReturn),
          error: data.error || null
        });
      }

      window.addEventListener('message', onMsg);
      timer = setTimeout(() => {
        finish({
          lang: 'js',
          ok: false,
          durationMs: timeoutMs,
          mode: 'console',
          logs: [],
          symbols: analyzeJSSymbols(code),
          error: { message: 'Execution timed out (possible infinite loop)' }
        });
      }, timeoutMs);

      const safeCodeJson = JSON.stringify(String(code));
      iframe.srcdoc = `<!DOCTYPE html><html><body><script>
(async function() {
  const RUN_ID = ${JSON.stringify(runId)};
  const logs = [];
  function fmt(v) {
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (typeof v === 'string') return v;
    if (typeof v === 'function') return '[Function: ' + (v.name || 'anonymous') + ']';
    if (v instanceof Error) return v.name + ': ' + v.message;
    try { return JSON.stringify(v, null, 2); } catch (_) { return String(v); }
  }
  const origConsole = window.console;
  window.console = {
    log: (...a) => logs.push({ type: 'log', value: a.map(fmt).join(' ') }),
    info: (...a) => logs.push({ type: 'info', value: a.map(fmt).join(' ') }),
    warn: (...a) => logs.push({ type: 'warn', value: a.map(fmt).join(' ') }),
    error: (...a) => logs.push({ type: 'error', value: a.map(fmt).join(' ') }),
    table: (d) => logs.push({ type: 'log', label: 'table', value: fmt(d) })
  };
  window.alert = (m) => logs.push({ type: 'info', label: 'alert', value: fmt(m) });

  let error = null;
  let hasReturn = false;
  let returnValue = undefined;
  try {
    const source = ${safeCodeJson};
    const AsyncFn = Object.getPrototypeOf(async function(){}).constructor;
    let fn;
    try {
      // Try expression return if single expression without declarations
      const trimmed = source.trim();
      if (trimmed && !/[;{}]/.test(trimmed) && !/^(const|let|var|class|function|if|for|while|switch|try|import|export)\b/.test(trimmed)) {
        fn = new AsyncFn('return (' + trimmed + ');');
      } else {
        fn = new AsyncFn(source);
      }
    } catch (_) {
      fn = new AsyncFn(source);
    }
    const res = await fn();
    if (res !== undefined) {
      hasReturn = true;
      returnValue = fmt(res);
    }
  } catch (err) {
    error = { message: err && err.message ? err.message : String(err) };
  }
  parent.postMessage({ runId: RUN_ID, logs, hasReturn, returnValue, error }, '*');
})();
<\/script></body></html>`;

      document.body.appendChild(iframe);
    });
  }

  function runJSInNode(code) {
    const start = Date.now();
    const vm = require('vm');
    const logs = [];
    const fmt = (v) => {
      if (v === undefined) return 'undefined';
      if (v === null) return 'null';
      if (typeof v === 'string') return v;
      try { return JSON.stringify(v, null, 2); } catch (_) { return String(v); }
    };
    const ctx = {
      console: {
        log: (...a) => logs.push({ type: 'log', value: a.map(fmt).join(' ') }),
        info: (...a) => logs.push({ type: 'info', value: a.map(fmt).join(' ') }),
        warn: (...a) => logs.push({ type: 'warn', value: a.map(fmt).join(' ') }),
        error: (...a) => logs.push({ type: 'error', value: a.map(fmt).join(' ') })
      }
    };
    vm.createContext(ctx);
    try {
      const val = vm.runInContext(code, ctx, { timeout: 1000 });
      return Promise.resolve({
        lang: 'js',
        ok: true,
        durationMs: Date.now() - start,
        mode: 'console',
        logs,
        symbols: analyzeJSSymbols(code),
        hasReturn: val !== undefined,
        returnValue: val !== undefined ? fmt(val) : undefined
      });
    } catch (err) {
      return Promise.resolve({
        lang: 'js',
        ok: false,
        durationMs: Date.now() - start,
        mode: 'console',
        logs,
        symbols: analyzeJSSymbols(code),
        error: { message: err.message }
      });
    }
  }

  /* =========================================================================
   * 2. HTML / XML / CSS / JSON RUNNERS
   * ========================================================================= */

  function runHTML(code, lang) {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tagCount = (String(code).match(/<[A-Za-z][A-Za-z0-9:-]*/g) || []).length;
    const hasScript = /<script\b/i.test(code);
    const hasStyle = /<style\b/i.test(code);
    const dur = typeof performance !== 'undefined' ? Number((performance.now() - start).toFixed(2)) : 1;

    return {
      lang,
      ok: true,
      durationMs: dur,
      mode: 'preview',
      previewHtml: String(code),
      logs: [
        { type: 'info', label: 'DOM', value: `${tagCount} elements • ${hasStyle ? 'CSS ✓' : 'No CSS'} • ${hasScript ? 'JS ✓' : 'Static'}` }
      ]
    };
  }

  function runCSS(code) {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const src = String(code);
    // Extract CSS variables and class selectors to generate a smart live showcase
    const varMatches = [...src.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;}\n]+)/g)];
    const classMatches = [...new Set([...src.matchAll(/\.([A-Za-z_-][A-Za-z0-9_-]*)/g)].map((m) => m[1]))].slice(0, 8);
    const ruleCount = (src.match(/\{/g) || []).length;

    const swatchesHtml = varMatches.length
      ? `<div class="rk-swatches">${varMatches.map(([_, name, val]) => `<div class="rk-swatch"><span class="rk-dot" style="background:${val.trim()}"></span><code>${name}: ${val.trim()}</code></div>`).join('')}</div>`
      : '';

    const elementsHtml = classMatches.length
      ? classMatches.map((cls) => {
          if (/btn|button/i.test(cls)) return `<button type="button" class="${cls}">.${cls} Button</button>`;
          if (/nav|header|footer|bar/i.test(cls)) return `<div class="${cls}"><span>.${cls}</span><span>CodeRek Preview</span></div>`;
          return `<div class="${cls}" style="padding:14px 18px;border-radius:10px;border:1px solid rgba(148,163,184,0.25);">.${cls} Preview Block</div>`;
        }).join('\n')
      : `<div class="card"><h2>CSS Live Showcase</h2><p>Styles applied cleanly (${ruleCount} rule blocks).</p><button type="button">Sample Button</button></div>`;

    const showcaseDoc = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
      body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #0b1120; color: #f1f5f9; display: flex; flex-direction: column; gap: 14px; }
      .rk-swatches { display: flex; flex-wrap: wrap; gap: 8px; }
      .rk-swatch { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); font-size: 12px; }
      .rk-dot { width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.3); }
    </style><style>${src}</style></head><body>${swatchesHtml}${elementsHtml}</body></html>`;

    const dur = typeof performance !== 'undefined' ? Number((performance.now() - start).toFixed(2)) : 1;
    return {
      lang: 'css',
      ok: true,
      durationMs: dur,
      mode: 'preview',
      previewHtml: showcaseDoc,
      logs: [
        { type: 'info', label: 'CSS', value: `${ruleCount} rule blocks • ${classMatches.length} classes • ${varMatches.length} variables` }
      ]
    };
  }

  function runJSON(code) {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    try {
      const parsed = JSON.parse(String(code));
      let keys = 0;
      let arrays = 0;
      let maxDepth = 0;
      function walk(node, depth) {
        if (depth > maxDepth) maxDepth = depth;
        if (Array.isArray(node)) {
          arrays++;
          node.forEach((n) => walk(n, depth + 1));
        } else if (node && typeof node === 'object') {
          const ks = Object.keys(node);
          keys += ks.length;
          ks.forEach((k) => walk(node[k], depth + 1));
        }
      }
      walk(parsed, 1);
      const dur = typeof performance !== 'undefined' ? Number((performance.now() - start).toFixed(2)) : 1;
      return {
        lang: 'json',
        ok: true,
        durationMs: dur,
        mode: 'json',
        jsonData: parsed,
        logs: [{ type: 'info', label: 'JSON', value: `Valid JSON • ${keys} keys • ${arrays} arrays • Depth ${maxDepth}` }]
      };
    } catch (err) {
      return {
        lang: 'json',
        ok: false,
        durationMs: 0,
        mode: 'console',
        logs: [],
        error: { message: err.message }
      };
    }
  }

  /* =========================================================================
   * 3. SMART VB6 MINI-INTERPRETER & FORM SIMULATOR
   * ========================================================================= */

  function splitVB6Args(str) {
    const args = [];
    let cur = '';
    let depth = 0;
    let inStr = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '"') {
        inStr = !inStr;
        cur += ch;
        continue;
      }
      if (!inStr) {
        if (ch === '(') depth++;
        else if (ch === ')' && depth > 0) depth--;
        else if (ch === ',' && depth === 0) {
          args.push(cur.trim());
          cur = '';
          continue;
        }
      }
      cur += ch;
    }
    if (cur.trim()) args.push(cur.trim());
    return args;
  }

  function stripVB6Comment(line) {
    let inStr = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (inStr && line[i + 1] === '"') { i++; continue; }
        inStr = !inStr;
      } else if (!inStr && c === "'") {
        return line.slice(0, i);
      }
    }
    return line;
  }

  function tokenizeVB6Expr(expr) {
    const toks = [];
    let i = 0;
    const n = expr.length;
    while (i < n) {
      const ch = expr[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"') {
        let j = i + 1;
        let val = '';
        while (j < n) {
          if (expr[j] === '"') {
            if (expr[j + 1] === '"') { val += '"'; j += 2; continue; }
            j++;
            break;
          }
          val += expr[j];
          j++;
        }
        toks.push({ t: 'str', v: val });
        i = j;
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(expr[i + 1] || ''))) {
        let j = i + 1;
        while (j < n && /[0-9.]/.test(expr[j])) j++;
        toks.push({ t: 'num', v: Number(expr.slice(i, j)) });
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_.]/.test(expr[j])) j++;
        const word = expr.slice(i, j);
        const low = word.toLowerCase();
        if (low === 'true') toks.push({ t: 'bool', v: true });
        else if (low === 'false') toks.push({ t: 'bool', v: false });
        else if (low === 'nothing' || low === 'null' || low === 'empty') toks.push({ t: 'null', v: null });
        else if (['and', 'or', 'not', 'xor', 'mod'].includes(low)) toks.push({ t: 'op', v: low });
        else toks.push({ t: 'id', v: word });
        i = j;
        continue;
      }
      const two = expr.slice(i, i + 2);
      if (['<>', '<=', '>='].includes(two)) {
        toks.push({ t: 'op', v: two });
        i += 2;
        continue;
      }
      if ('=<>+-*/\\^&'.includes(ch)) {
        toks.push({ t: 'op', v: ch });
        i++;
        continue;
      }
      if ('(),'.includes(ch)) {
        toks.push({ t: 'punct', v: ch });
        i++;
        continue;
      }
      i++;
    }
    return toks;
  }

  async function runVB6(source, options = {}) {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const rawLines = String(source).replace(/\r\n?/g, '\n').split('\n');
    const inputQueue = Array.isArray(options.inputs) ? [...options.inputs] : [];
    const onPrompt = typeof options.onPrompt === 'function' ? options.onPrompt : null;
    let lastPromptHint = '';

    // Merge VB6 line continuations ` _`
    const logicalLines = [];
    for (let i = 0; i < rawLines.length; i++) {
      let line = stripVB6Comment(rawLines[i]).trim();
      if (!line || /^rem\b/i.test(line)) continue;
      while (/ _$/.test(line) && i + 1 < rawLines.length) {
        i++;
        line = line.slice(0, -1).trimEnd() + ' ' + stripVB6Comment(rawLines[i]).trim();
      }
      logicalLines.push(line);
    }

    const logs = [];
    const controls = new Map(); // name -> { name, props: {} }
    const globals = Object.create(null);
    const procs = new Map(); // lowerName -> { name, isFunc, params, body }
    const topStatements = [];

    // Built-in constants
    const VB_CONSTANTS = {
      vbcrlf: '\n',
      vbnewline: '\n',
      vbtab: '\t',
      vbnullstring: '',
      vbinformation: 'info',
      vbexclamation: 'warn',
      vbcritical: 'error',
      vbokonly: 'ok',
      vbyesno: 'yesno'
    };

    // Parse Designer Begin/End blocks, global Dim/Const, Sub/Function bodies, and top-level lines
    let beginDepth = 0;
    let currentProc = null;
    for (const line of logicalLines) {
      if (/^VERSION\s+\d/i.test(line) || /^Attribute\s+VB_/i.test(line) || /^Option\s+/i.test(line) || /^(?:Module|Class)\s+[A-Za-z_]\w*$/i.test(line) || /^End\s+(?:Module|Class)\b/i.test(line)) {
        continue;
      }
      if (/^Begin\b/i.test(line)) {
        beginDepth++;
        const bm = /^Begin\s+([A-Za-z0-9_.]+)\s+([A-Za-z0-9_]+)/i.exec(line);
        if (bm) {
          controls.set(bm[2].toLowerCase(), { name: bm[2], type: bm[1], props: {} });
        }
        continue;
      }
      if (beginDepth > 0) {
        if (/^End$/i.test(line)) {
          beginDepth--;
          continue;
        }
        const propMatch = /^([A-Za-z_]\w*)\s*=\s*(.+)$/.exec(line);
        if (propMatch && controls.size > 0) {
          const lastCtrl = [...controls.values()].pop();
          lastCtrl.props[propMatch[1]] = propMatch[2].replace(/^"|"$/g, '');
        }
        continue;
      }

      const procOpen = /^(?:(?:Private|Public|Friend|Static)\s+)?(Sub|Function)\s+([A-Za-z_]\w*)\s*\((.*)\)(?:\s+As\s+.*)?$/i.exec(line);
      if (procOpen && !currentProc) {
        const isFunc = procOpen[1].toLowerCase() === 'function';
        const name = procOpen[2];
        const params = procOpen[3].trim()
          ? splitVB6Args(procOpen[3]).map((p) => {
              const cleaned = p.replace(/^(?:Optional|ByVal|ByRef|ParamArray)\s+/gi, '');
              const nm = /^([A-Za-z_]\w*)/.exec(cleaned);
              return nm ? nm[1].toLowerCase() : '';
            }).filter(Boolean)
          : [];
        currentProc = { name, isFunc, params, body: [] };
        continue;
      }

      if (currentProc && /^End\s+(Sub|Function)\b/i.test(line)) {
        procs.set(currentProc.name.toLowerCase(), currentProc);
        currentProc = null;
        continue;
      }

      if (currentProc) {
        currentProc.body.push(line);
      } else {
        topStatements.push(line);
      }
    }

    if (currentProc) {
      procs.set(currentProc.name.toLowerCase(), currentProc);
    }

    let stepCount = 0;

    function resolveVar(scope, name) {
      const low = name.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(VB_CONSTANTS, low)) return VB_CONSTANTS[low];
      if (low.includes('.')) {
        const [obj, prop] = low.split('.');
        if (controls.has(obj)) {
          const props = controls.get(obj).props;
          const matchKey = Object.keys(props).find((k) => k.toLowerCase() === prop);
          return matchKey ? props[matchKey] : '';
        }
      }
      if (scope && Object.prototype.hasOwnProperty.call(scope, low)) return scope[low];
      if (Object.prototype.hasOwnProperty.call(globals, low)) return globals[low];
      return 0;
    }

    function setVar(scope, name, val) {
      const low = name.toLowerCase();
      if (low.includes('.')) {
        const dotIdx = name.indexOf('.');
        const objName = name.slice(0, dotIdx);
        const propName = name.slice(dotIdx + 1);
        const objLow = objName.toLowerCase();
        if (!controls.has(objLow)) {
          controls.set(objLow, { name: objName, type: 'Control', props: {} });
        }
        const props = controls.get(objLow).props;
        const existingKey = Object.keys(props).find((k) => k.toLowerCase() === propName.toLowerCase());
        props[existingKey || propName] = val;
        return;
      }
      if (scope && Object.prototype.hasOwnProperty.call(scope, low)) {
        scope[low] = val;
      } else if (Object.prototype.hasOwnProperty.call(globals, low) && (!scope || !Object.prototype.hasOwnProperty.call(scope, low))) {
        globals[low] = val;
      } else if (scope) {
        scope[low] = val;
      } else {
        globals[low] = val;
      }
    }

    async function requestUserInput(promptText, titleText, defaultValue) {
      if (inputQueue.length > 0) {
        const val = String(inputQueue.shift());
        logs.push({ type: 'input', label: 'Input', value: val });
        return val;
      }
      if (onPrompt) {
        const entered = await onPrompt({
          prompt: promptText || lastPromptHint || 'Enter value:',
          title: titleText || 'VB6 Input',
          defaultValue: defaultValue !== undefined ? String(defaultValue) : '',
          logs: [...logs],
          controls: [...controls.values()]
        });
        if (entered === null) {
          const cancelErr = new Error('Execution cancelled');
          cancelErr.isCancelled = true;
          throw cancelErr;
        }
        const strVal = String(entered);
        logs.push({ type: 'input', label: 'Input', value: strVal });
        lastPromptHint = '';
        return strVal;
      }
      const fallback = defaultValue !== undefined ? String(defaultValue) : '';
      logs.push({ type: 'input', label: 'Input', value: fallback || '(empty)' });
      return fallback;
    }

    async function callBuiltinOrProc(name, args, scope) {
      const low = name.toLowerCase();
      if (procs.has(low)) {
        return await execProc(procs.get(low), args);
      }
      const now = new Date();
      switch (low) {
        case 'cstr': return String(args[0] ?? '');
        case 'cint':
        case 'clng': return Math.trunc(Number(args[0] ?? 0));
        case 'cdbl':
        case 'csng':
        case 'val': return Number(args[0] ?? 0) || 0;
        case 'cbool': return Boolean(args[0]);
        case 'len': return String(args[0] ?? '').length;
        case 'left': return String(args[0] ?? '').slice(0, Number(args[1] ?? 0));
        case 'right': {
          const s = String(args[0] ?? '');
          const n = Number(args[1] ?? 0);
          return n <= 0 ? '' : s.slice(-n);
        }
        case 'mid': {
          const s = String(args[0] ?? '');
          const startIdx = Math.max(0, Number(args[1] ?? 1) - 1);
          return args.length >= 3 ? s.slice(startIdx, startIdx + Number(args[2])) : s.slice(startIdx);
        }
        case 'trim': return String(args[0] ?? '').trim();
        case 'ltrim': return String(args[0] ?? '').trimStart();
        case 'rtrim': return String(args[0] ?? '').trimEnd();
        case 'ucase': return String(args[0] ?? '').toUpperCase();
        case 'lcase': return String(args[0] ?? '').toLowerCase();
        case 'instr': {
          const hasStart = typeof args[0] === 'number';
          const startPos = hasStart ? Math.max(0, args[0] - 1) : 0;
          const hay = String(hasStart ? args[1] : args[0] ?? '');
          const needle = String(hasStart ? args[2] : args[1] ?? '');
          const found = hay.indexOf(needle, startPos);
          return found === -1 ? 0 : found + 1;
        }
        case 'replace': return String(args[0] ?? '').split(String(args[1] ?? '')).join(String(args[2] ?? ''));
        case 'space': return ' '.repeat(Math.max(0, Number(args[0] ?? 0)));
        case 'string': return String(args[1] ?? ' ').charAt(0).repeat(Math.max(0, Number(args[0] ?? 0)));
        case 'abs': return Math.abs(Number(args[0] ?? 0));
        case 'int': return Math.floor(Number(args[0] ?? 0));
        case 'round': return Number(Number(args[0] ?? 0).toFixed(Number(args[1] ?? 0)));
        case 'sqr': return Math.sqrt(Number(args[0] ?? 0));
        case 'isnumeric': return !isNaN(Number(args[0])) && String(args[0]).trim() !== '';
        case 'iif': return args[0] ? args[1] : args[2];
        case 'now': return now;
        case 'date': return now.toLocaleDateString();
        case 'time': return now.toLocaleTimeString();
        case 'month': return (args[0] instanceof Date ? args[0] : now).getMonth() + 1;
        case 'year': return (args[0] instanceof Date ? args[0] : now).getFullYear();
        case 'day': return (args[0] instanceof Date ? args[0] : now).getDate();
        case 'msgbox': {
          logs.push({ type: 'msgbox', label: 'MsgBox', value: String(args[0] ?? '') });
          return 1; // vbOK
        }
        case 'debug.print':
        case 'console.writeline':
        case 'console.write':
        case 'print': {
          const text = args.map((a) => String(a ?? '')).join(' ');
          lastPromptHint = text;
          logs.push({ type: 'log', label: 'Print', value: text });
          return undefined;
        }
        case 'console.readline':
        case 'console.read':
        case 'console.readkey': {
          return await requestUserInput(lastPromptHint || 'Console.ReadLine:', 'VB6 Console Input', '');
        }
        case 'inputbox': {
          return await requestUserInput(args[0] ? String(args[0]) : 'Enter value:', args[1] ? String(args[1]) : 'InputBox', args[2]);
        }
        default:
          return resolveVar(scope, name);
      }
    }

    async function evalExpr(exprStr, scope) {
      const toks = tokenizeVB6Expr(exprStr);
      let pos = 0;

      function peek() { return toks[pos] || null; }
      function consume() { return toks[pos++] || null; }

      async function parseOr() {
        let left = await parseAnd();
        while (peek() && peek().t === 'op' && (peek().v === 'or' || peek().v === 'xor')) {
          const op = consume().v;
          const right = await parseAnd();
          left = op === 'or' ? (Boolean(left) || Boolean(right)) : (Boolean(left) !== Boolean(right));
        }
        return left;
      }
      async function parseAnd() {
        let left = await parseNot();
        while (peek() && peek().t === 'op' && peek().v === 'and') {
          consume();
          const right = await parseNot();
          left = Boolean(left) && Boolean(right);
        }
        return left;
      }
      async function parseNot() {
        if (peek() && peek().t === 'op' && peek().v === 'not') {
          consume();
          return !Boolean(await parseNot());
        }
        return await parseCmp();
      }
      async function parseCmp() {
        let left = await parseConcat();
        while (peek() && peek().t === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(peek().v)) {
          const op = consume().v;
          const right = await parseConcat();
          if (op === '=') left = left == right; // eslint-disable-line eqeqeq
          else if (op === '<>') left = left != right; // eslint-disable-line eqeqeq
          else if (op === '<') left = left < right;
          else if (op === '>') left = left > right;
          else if (op === '<=') left = left <= right;
          else if (op === '>=') left = left >= right;
        }
        return left;
      }
      async function parseConcat() {
        let left = await parseAdd();
        while (peek() && peek().t === 'op' && peek().v === '&') {
          consume();
          const right = await parseAdd();
          left = String(left ?? '') + String(right ?? '');
        }
        return left;
      }
      async function parseAdd() {
        let left = await parseMod();
        while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
          const op = consume().v;
          const right = await parseMod();
          if (op === '+') {
            left = (typeof left === 'string' && typeof right === 'string') ? left + right : Number(left || 0) + Number(right || 0);
          } else {
            left = Number(left || 0) - Number(right || 0);
          }
        }
        return left;
      }
      async function parseMod() {
        let left = await parseMul();
        while (peek() && peek().t === 'op' && peek().v === 'mod') {
          consume();
          const right = await parseMul();
          left = Number(left || 0) % Number(right || 1);
        }
        return left;
      }
      async function parseMul() {
        let left = await parseUnary();
        while (peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/' || peek().v === '\\')) {
          const op = consume().v;
          const right = await parseUnary();
          if (op === '*') left = Number(left || 0) * Number(right || 0);
          else if (op === '/') left = Number(left || 0) / Number(right || 1);
          else left = Math.trunc(Number(left || 0) / Number(right || 1));
        }
        return left;
      }
      async function parseUnary() {
        if (peek() && peek().t === 'op' && (peek().v === '-' || peek().v === '+')) {
          const op = consume().v;
          const val = Number((await parseUnary()) || 0);
          return op === '-' ? -val : val;
        }
        return await parsePow();
      }
      async function parsePow() {
        let left = await parseAtom();
        if (peek() && peek().t === 'op' && peek().v === '^') {
          consume();
          const right = await parseUnary();
          left = Math.pow(Number(left || 0), Number(right || 0));
        }
        return left;
      }
      async function parseAtom() {
        const tk = peek();
        if (!tk) return 0;
        if (tk.t === 'num' || tk.t === 'str' || tk.t === 'bool' || tk.t === 'null') {
          consume();
          return tk.v;
        }
        if (tk.t === 'punct' && tk.v === '(') {
          consume();
          const val = await parseOr();
          if (peek() && peek().v === ')') consume();
          return val;
        }
        if (tk.t === 'id') {
          consume();
          if (peek() && peek().v === '(') {
            consume(); // '('
            const args = [];
            if (!(peek() && peek().v === ')')) {
              while (pos < toks.length) {
                args.push(await parseOr());
                if (peek() && peek().v === ',') { consume(); continue; }
                break;
              }
            }
            if (peek() && peek().v === ')') consume();
            return await callBuiltinOrProc(tk.v, args, scope);
          }
          if (['now', 'date', 'time', 'console.readline', 'console.read', 'console.readkey'].includes(tk.v.toLowerCase())) {
            return await callBuiltinOrProc(tk.v, [], scope);
          }
          return resolveVar(scope, tk.v);
        }
        consume();
        return 0;
      }

      return await parseOr();
    }

    async function matchCaseExpr(caseExpr, testVal, scope) {
      const clauses = splitVB6Args(caseExpr);
      for (const c of clauses) {
        const toMatch = /^(.+?)\s+To\s+(.+)$/i.exec(c);
        if (toMatch) {
          const low = await evalExpr(toMatch[1], scope);
          const high = await evalExpr(toMatch[2], scope);
          if (testVal >= low && testVal <= high) return true;
          continue;
        }
        const isMatch = /^Is\s*(<=|>=|<>|=|<|>)\s*(.+)$/i.exec(c);
        if (isMatch) {
          const rhs = await evalExpr(isMatch[2], scope);
          const op = isMatch[1];
          if ((op === '=' && testVal == rhs) || (op === '<>' && testVal != rhs) || // eslint-disable-line eqeqeq
              (op === '<' && testVal < rhs) || (op === '>' && testVal > rhs) ||
              (op === '<=' && testVal <= rhs) || (op === '>=' && testVal >= rhs)) {
            return true;
          }
          continue;
        }
        if (testVal == (await evalExpr(c, scope))) return true; // eslint-disable-line eqeqeq
      }
      return false;
    }

    function findMatchingEnd(lines, startIdx, openRe, closeRe) {
      let depth = 1;
      for (let k = startIdx + 1; k < lines.length; k++) {
        if (openRe.test(lines[k])) depth++;
        else if (closeRe.test(lines[k])) {
          depth--;
          if (depth === 0) return k;
        }
      }
      return lines.length - 1;
    }

    async function execBlock(lines, scope, returnControl) {
      for (let i = 0; i < lines.length; i++) {
        if (++stepCount > MAX_STEPS) throw new Error('VB6 execution limit reached (possible infinite loop)');
        if (returnControl.exitProc || returnControl.exitFor || returnControl.exitDo) break;

        const line = lines[i];
        if (!line) continue;

        // Dim / Private / Public declarations (supports optional `= initializer`)
        const dimM = /^(?:Dim|Private|Public|Static)\s+(.+)$/i.exec(line);
        if (dimM) {
          const parts = splitVB6Args(dimM[1]);
          for (const p of parts) {
            const vm = /^([A-Za-z_]\w*)(?:\s+As\s+([A-Za-z_]\w*(?:\(\))?))?(?:\s*=\s*(.+))?$/i.exec(p.trim());
            if (vm) {
              if (vm[3] !== undefined) {
                const initVal = await evalExpr(vm[3], scope);
                setVar(scope, vm[1], initVal);
              } else {
                const type = (vm[2] || '').toLowerCase();
                const defVal = type === 'string' ? '' : type === 'boolean' ? false : 0;
                setVar(scope, vm[1], defVal);
              }
            }
          }
          continue;
        }

        // Const
        const constM = /^(?:(?:Private|Public)\s+)?Const\s+([A-Za-z_]\w*)(?:\s+As\s+\w+)?\s*=\s*(.+)$/i.exec(line);
        if (constM) {
          setVar(scope, constM[1], await evalExpr(constM[2], scope));
          continue;
        }

        // Exit statements
        if (/^Exit\s+(Sub|Function)\b/i.test(line)) { returnControl.exitProc = true; break; }
        if (/^Exit\s+For\b/i.test(line)) { returnControl.exitFor = true; break; }
        if (/^Exit\s+Do\b/i.test(line)) { returnControl.exitDo = true; break; }

        // If ... Then ...
        if (/^If\b/i.test(line)) {
          const singleM = /^If\s+(.+?)\s+Then\s+(.+)$/i.exec(line);
          if (singleM && !/^\s*$/.test(singleM[2])) {
            const cond = await evalExpr(singleM[1], scope);
            const parts = singleM[2].split(/\s+Else\s+/i);
            if (cond) {
              await execBlock([parts[0].trim()], scope, returnControl);
            } else if (parts[1]) {
              await execBlock([parts[1].trim()], scope, returnControl);
            }
            continue;
          }

          const endIfIdx = findMatchingEnd(
            lines,
            i,
            /^If\b.*\bThen\s*$/i,
            /^End\s+If\b/i
          );
          const branches = [];
          let curCond = /^If\s+(.+?)\s+Then\s*$/i.exec(line)[1];
          let curStart = i + 1;
          let depth = 0;
          for (let k = i + 1; k <= endIfIdx; k++) {
            const l = lines[k];
            if (/^If\b.*\bThen\s*$/i.test(l)) depth++;
            else if (/^End\s+If\b/i.test(l)) {
              if (depth === 0) {
                branches.push({ cond: curCond, body: lines.slice(curStart, k) });
                break;
              }
              depth--;
            } else if (depth === 0 && /^ElseIf\b/i.test(l)) {
              branches.push({ cond: curCond, body: lines.slice(curStart, k) });
              curCond = /^ElseIf\s+(.+?)\s+Then\s*$/i.exec(l)[1];
              curStart = k + 1;
            } else if (depth === 0 && /^Else\b/i.test(l)) {
              branches.push({ cond: curCond, body: lines.slice(curStart, k) });
              curCond = null;
              curStart = k + 1;
            }
          }
          for (const br of branches) {
            if (br.cond === null || (await evalExpr(br.cond, scope))) {
              await execBlock(br.body, scope, returnControl);
              break;
            }
          }
          i = endIfIdx;
          continue;
        }

        // Select Case
        const selM = /^Select\s+Case\s+(.+)$/i.exec(line);
        if (selM) {
          const endSelIdx = findMatchingEnd(lines, i, /^Select\s+Case\b/i, /^End\s+Select\b/i);
          const testVal = await evalExpr(selM[1], scope);
          const cases = [];
          let depth = 0;
          let activeCase = null;
          for (let k = i + 1; k < endSelIdx; k++) {
            const l = lines[k];
            if (/^Select\s+Case\b/i.test(l)) depth++;
            else if (/^End\s+Select\b/i.test(l)) depth--;
            else if (depth === 0 && /^Case\b/i.test(l)) {
              if (activeCase) cases.push(activeCase);
              const expr = l.replace(/^Case\s+/i, '').trim();
              activeCase = { isElse: /^Else$/i.test(expr), expr, body: [] };
              continue;
            }
            if (activeCase) activeCase.body.push(l);
          }
          if (activeCase) cases.push(activeCase);
          for (const c of cases) {
            if (c.isElse || (await matchCaseExpr(c.expr, testVal, scope))) {
              await execBlock(c.body, scope, returnControl);
              break;
            }
          }
          i = endSelIdx;
          continue;
        }

        // For ... To ... [Step ...] ... Next
        const forM = /^For\s+([A-Za-z_]\w*)\s*=\s*(.+?)\s+To\s+(.+?)(?:\s+Step\s+(.+))?$/i.exec(line);
        if (forM) {
          const endForIdx = findMatchingEnd(lines, i, /^For\b/i, /^Next\b/i);
          const varName = forM[1];
          const fromVal = Number(await evalExpr(forM[2], scope));
          const toVal = Number(await evalExpr(forM[3], scope));
          const stepVal = forM[4] ? Number(await evalExpr(forM[4], scope)) : 1;
          const body = lines.slice(i + 1, endForIdx);
          for (let v = fromVal; stepVal >= 0 ? v <= toVal : v >= toVal; v += stepVal) {
            if (++stepCount > MAX_STEPS) throw new Error('VB6 For loop limit reached');
            setVar(scope, varName, v);
            await execBlock(body, scope, returnControl);
            if (returnControl.exitFor) { returnControl.exitFor = false; break; }
            if (returnControl.exitProc) break;
          }
          i = endForIdx;
          continue;
        }

        // While ... Wend / End While
        const whileM = /^While\s+(.+)$/i.exec(line);
        if (whileM) {
          const endWIdx = findMatchingEnd(lines, i, /^While\b/i, /^(?:Wend|End\s+While)\b/i);
          const body = lines.slice(i + 1, endWIdx);
          while (await evalExpr(whileM[1], scope)) {
            if (++stepCount > MAX_STEPS) throw new Error('VB6 While loop limit reached');
            await execBlock(body, scope, returnControl);
            if (returnControl.exitProc) break;
          }
          i = endWIdx;
          continue;
        }

        // Do [While|Until] ... Loop [While|Until]
        if (/^Do\b/i.test(line)) {
          const endDoIdx = findMatchingEnd(lines, i, /^Do\b/i, /^Loop\b/i);
          const headWhile = /^Do\s+While\s+(.+)$/i.exec(line);
          const headUntil = /^Do\s+Until\s+(.+)$/i.exec(line);
          const tailLine = lines[endDoIdx] || '';
          const tailWhile = /^Loop\s+While\s+(.+)$/i.exec(tailLine);
          const tailUntil = /^Loop\s+Until\s+(.+)$/i.exec(tailLine);
          const body = lines.slice(i + 1, endDoIdx);
          while (true) {
            if (++stepCount > MAX_STEPS) throw new Error('VB6 Do loop limit reached');
            if (headWhile && !(await evalExpr(headWhile[1], scope))) break;
            if (headUntil && (await evalExpr(headUntil[1], scope))) break;
            await execBlock(body, scope, returnControl);
            if (returnControl.exitDo) { returnControl.exitDo = false; break; }
            if (returnControl.exitProc) break;
            if (tailWhile && !(await evalExpr(tailWhile[1], scope))) break;
            if (tailUntil && (await evalExpr(tailUntil[1], scope))) break;
          }
          i = endDoIdx;
          continue;
        }

        // Debug.Print / Print / MsgBox statement without parens
        const dbgM = /^(?:Debug\.Print|Print)\s+(.+)$/i.exec(line);
        if (dbgM) {
          const vals = [];
          for (const a of splitVB6Args(dbgM[1])) vals.push(await evalExpr(a, scope));
          await callBuiltinOrProc('Debug.Print', vals, scope);
          continue;
        }
        const msgM = /^MsgBox\s+(.+)$/i.exec(line);
        if (msgM && !line.startsWith('MsgBox(')) {
          const vals = [];
          for (const a of splitVB6Args(msgM[1])) vals.push(await evalExpr(a, scope));
          await callBuiltinOrProc('MsgBox', vals, scope);
          continue;
        }

        // Assignment `[Set|Let] lhs = rhs`
        const assignM = /^(?:(?:Set|Let)\s+)?([A-Za-z_][A-Za-z0-9_.]*)\s*=\s*(.+)$/i.exec(line);
        if (assignM) {
          const val = await evalExpr(assignM[2], scope);
          setVar(scope, assignM[1], val);
          continue;
        }

        // Call statement `Call Foo(1, 2)`, `Console.WriteLine("Hi")`, or `Foo 1, 2`
        const callM = /^Call\s+([A-Za-z_][A-Za-z0-9_.]*)\s*\((.*)\)$/i.exec(line);
        if (callM) {
          const args = [];
          if (callM[2].trim()) {
            for (const a of splitVB6Args(callM[2])) args.push(await evalExpr(a, scope));
          }
          await callBuiltinOrProc(callM[1], args, scope);
          continue;
        }
        const parenProcM = /^([A-Za-z_][A-Za-z0-9_.]*)\s*\((.*)\)$/.exec(line);
        if (parenProcM) {
          const args = [];
          if (parenProcM[2].trim()) {
            for (const a of splitVB6Args(parenProcM[2])) args.push(await evalExpr(a, scope));
          }
          await callBuiltinOrProc(parenProcM[1], args, scope);
          continue;
        }
        const bareProcM = /^([A-Za-z_][A-Za-z0-9_.]*)(?:\s+(.*))?$/.exec(line);
        if (bareProcM) {
          const pname = bareProcM[1];
          const argPart = (bareProcM[2] || '').trim();
          const args = [];
          if (argPart) {
            for (const a of splitVB6Args(argPart.replace(/^\((.*)\)$/, '$1'))) args.push(await evalExpr(a, scope));
          }
          await callBuiltinOrProc(pname, args, scope);
        }
      }
    }

    async function execProc(proc, args) {
      const scope = Object.create(null);
      if (proc.isFunc) scope[proc.name.toLowerCase()] = 0;
      proc.params.forEach((p, idx) => {
        scope[p] = idx < args.length ? args[idx] : 0;
      });
      const ctrl = { exitProc: false, exitFor: false, exitDo: false };
      await execBlock(proc.body, scope, ctrl);
      return proc.isFunc ? scope[proc.name.toLowerCase()] : undefined;
    }

    try {
      if (topStatements.length > 0) {
        await execBlock(topStatements, null, { exitProc: false, exitFor: false, exitDo: false });
      }
      let entry = procs.get('main') || procs.get('form_load');
      if (!entry && procs.size > 0 && topStatements.every((l) => /^(?:Dim|Private|Public|Const)\b/i.test(l))) {
        entry = [...procs.values()][0];
      }
      let entryResult;
      if (entry) {
        entryResult = await execProc(entry, []);
        logs.unshift({
          type: 'info',
          label: 'VB6',
          value: `Executed ${entry.isFunc ? 'Function' : 'Sub'} ${entry.name}()`
        });
        if (entry.isFunc && entryResult !== undefined) {
          logs.push({ type: 'result', label: 'Return', value: String(entryResult) });
        }
      }

      const controlList = [...controls.values()];
      for (const c of controlList) {
        for (const [prop, val] of Object.entries(c.props)) {
          logs.push({ type: 'result', label: `${c.name}.${prop}`, value: String(val) });
        }
      }

      const dur = typeof performance !== 'undefined' ? Number((performance.now() - start).toFixed(2)) : 1;
      return {
        lang: 'vb6',
        ok: true,
        durationMs: dur,
        mode: 'vb6',
        logs,
        controls: controlList
      };
    } catch (err) {
      if (err && err.isCancelled) {
        return {
          lang: 'vb6',
          ok: true,
          cancelled: true,
          durationMs: 0,
          mode: 'vb6',
          logs,
          controls: [...controls.values()]
        };
      }
      return {
        lang: 'vb6',
        ok: false,
        durationMs: 0,
        mode: 'vb6',
        logs,
        controls: [...controls.values()],
        error: { message: err.message }
      };
    }
  }

  /* =========================================================================
   * 4. SMART MINI SQL ENGINE & MOCK DATA SYNTHESIZER
   * ========================================================================= */

  function splitSqlStatements(sql) {
    const stmts = [];
    let cur = '';
    let inQ = null;
    for (let i = 0; i < sql.length; i++) {
      const ch = sql[i];
      if (inQ) {
        cur += ch;
        if (ch === inQ) {
          if (sql[i + 1] === inQ) { cur += sql[i + 1]; i++; }
          else inQ = null;
        }
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') { inQ = ch; cur += ch; continue; }
      if (ch === '-' && sql[i + 1] === '-') {
        const nl = sql.indexOf('\n', i);
        i = nl === -1 ? sql.length : nl;
        continue;
      }
      if (ch === ';') {
        if (cur.trim()) stmts.push(cur.trim());
        cur = '';
        continue;
      }
      cur += ch;
    }
    if (cur.trim()) stmts.push(cur.trim());
    return stmts;
  }

  function runSQL(source) {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const stmts = splitSqlStatements(String(source));
    const db = new Map();
    const logs = [];
    let lastTable = null;

    function seedSampleDatabase(sqlText) {
      // Seed rich sample tables if referenced without CREATE TABLE
      db.set('users', [
        { id: 1, full_name: 'Aram Azad', status: 'active', email: 'aram@coderek.dev' },
        { id: 2, full_name: 'Sara Karwan', status: 'active', email: 'sara@coderek.dev' },
        { id: 3, full_name: 'Dara Sherko', status: 'active', email: 'dara@coderek.dev' },
        { id: 4, full_name: 'Naza Rebwar', status: 'inactive', email: 'naza@coderek.dev' }
      ]);
      db.set('vip_members', [
        { user_id: 1, tier: 3 },
        { user_id: 2, tier: 2 },
        { user_id: 3, tier: 1 }
      ]);
      db.set('orders', [
        { id: 101, user_id: 1, amount: 120.5, created_at: '2026-02-10' },
        { id: 102, user_id: 1, amount: 95.0, created_at: '2026-03-14' },
        { id: 103, user_id: 1, amount: 140.0, created_at: '2026-04-02' },
        { id: 104, user_id: 1, amount: 125.0, created_at: '2026-05-19' },
        { id: 105, user_id: 2, amount: 88.0, created_at: '2026-02-22' },
        { id: 106, user_id: 2, amount: 112.0, created_at: '2026-03-28' },
        { id: 107, user_id: 2, amount: 74.5, created_at: '2026-04-15' },
        { id: 108, user_id: 2, amount: 121.0, created_at: '2026-06-01' },
        { id: 109, user_id: 3, amount: 65.0, created_at: '2026-01-12' }
      ]);

      // Auto-synthesize any custom table names referenced in FROM / JOIN
      const tblRefs = [...sqlText.matchAll(/\b(?:FROM|JOIN)\s+([A-Za-z_]\w*)/gi)].map((m) => m[1].toLowerCase());
      for (const tbl of tblRefs) {
        if (!db.has(tbl)) {
          db.set(tbl, [
            { id: 1, name: `${tbl}_row_1`, status: 'active', value: 100, created_at: '2026-02-01' },
            { id: 2, name: `${tbl}_row_2`, status: 'active', value: 220, created_at: '2026-03-15' },
            { id: 3, name: `${tbl}_row_3`, status: 'pending', value: 75, created_at: '2026-04-20' }
          ]);
        }
      }
    }

    function splitTopLevelSqlLogic(condStr, kw) {
      const parts = [];
      let cur = '';
      let depth = 0;
      let inQ = null;
      let betweenOpen = false;
      const reKw = new RegExp(`^\\s+${kw}\\s+`, 'i');
      for (let i = 0; i < condStr.length; i++) {
        const ch = condStr[i];
        if (inQ) {
          cur += ch;
          if (ch === inQ) inQ = null;
          continue;
        }
        if (ch === "'" || ch === '"') { inQ = ch; cur += ch; continue; }
        if (ch === '(') { depth++; cur += ch; continue; }
        if (ch === ')' && depth > 0) { depth--; cur += ch; continue; }
        if (depth === 0) {
          if (kw.toUpperCase() === 'AND' && /^\s+BETWEEN\s+/i.test(condStr.slice(i))) {
            betweenOpen = true;
          }
          const m = reKw.exec(condStr.slice(i));
          if (m) {
            if (betweenOpen && kw.toUpperCase() === 'AND') {
              betweenOpen = false;
              cur += m[0];
              i += m[0].length - 1;
              continue;
            }
            if (cur.trim()) parts.push(cur.trim());
            cur = '';
            i += m[0].length - 1;
            continue;
          }
        }
        cur += ch;
      }
      if (cur.trim()) parts.push(cur.trim());
      return parts;
    }

    function evalSqlCond(row, condStr) {
      if (!condStr) return true;
      const orParts = splitTopLevelSqlLogic(condStr, 'OR');
      if (orParts.length > 1) return orParts.some((p) => evalSqlCond(row, p));
      const andParts = splitTopLevelSqlLogic(condStr, 'AND');
      if (andParts.length > 1) return andParts.every((p) => evalSqlCond(row, p));

      const cleaned = condStr.trim().replace(/^\((.*)\)$/, '$1');
      const lookup = (col) => {
        const k = col.trim();
        if (Object.prototype.hasOwnProperty.call(row, k)) return row[k];
        const bare = k.includes('.') ? k.split('.').pop() : k;
        for (const rk of Object.keys(row)) {
          if (rk === k || rk.endsWith('.' + bare) || rk === bare) return row[rk];
        }
        return undefined;
      };
      const parseVal = (v) => {
        const t = v.trim();
        if (/^'.*'$/.test(t)) return t.slice(1, -1);
        if (!isNaN(Number(t))) return Number(t);
        return lookup(t);
      };

      const inSub = /^([A-Za-z0-9_.]+)\s+IN\s*\(\s*(SELECT[\s\S]+)\s*\)$/i.exec(cleaned);
      if (inSub) {
        const subRes = executeSelect(inSub[2]);
        const colVals = subRes.rows.map((r) => Object.values(r)[0]);
        return colVals.includes(lookup(inSub[1]));
      }

      const inList = /^([A-Za-z0-9_.]+)\s+IN\s*\(([^)]+)\)$/i.exec(cleaned);
      if (inList) {
        const vals = inList[2].split(',').map(parseVal);
        return vals.includes(lookup(inList[1]));
      }

      const btwn = /^([A-Za-z0-9_.]+)\s+BETWEEN\s+(.+?)\s+AND\s+(.+)$/i.exec(cleaned);
      if (btwn) {
        const lv = lookup(btwn[1]);
        return lv >= parseVal(btwn[2]) && lv <= parseVal(btwn[3]);
      }

      const cmp = /^([A-Za-z0-9_.]+)\s*(<=|>=|<>|!=|=|<|>)\s*(.+)$/.exec(cleaned);
      if (cmp) {
        const lv = lookup(cmp[1]);
        const rv = parseVal(cmp[3]);
        const op = cmp[2];
        if (op === '=') return lv == rv; // eslint-disable-line eqeqeq
        if (op === '<>' || op === '!=') return lv != rv; // eslint-disable-line eqeqeq
        if (op === '<') return lv < rv;
        if (op === '>') return lv > rv;
        if (op === '<=') return lv <= rv;
        if (op === '>=') return lv >= rv;
      }
      return true;
    }

    function executeSelect(stmt) {
      const m = /^SELECT\s+([\s\S]+?)\s+FROM\s+([A-Za-z_]\w*)(?:\s+(?:AS\s+)?([A-Za-z_]\w*))?([\s\S]*)$/i.exec(stmt);
      if (!m) throw new Error('Invalid SELECT query syntax');
      const selectColsRaw = m[1].trim();
      const baseTableName = m[2].toLowerCase();
      const baseAlias = (m[3] && !['WHERE', 'INNER', 'LEFT', 'RIGHT', 'JOIN', 'GROUP', 'ORDER', 'LIMIT'].includes(m[3].toUpperCase())) ? m[3] : baseTableName;
      let rest = m[4] || '';

      const baseRows = db.get(baseTableName) || [];
      let rows = baseRows.map((r) => {
        const obj = {};
        for (const [k, v] of Object.entries(r)) {
          obj[`${baseAlias}.${k}`] = v;
          if (!Object.prototype.hasOwnProperty.call(obj, k)) obj[k] = v;
        }
        return obj;
      });

      // Extract JOINs
      const joinRe = /\b(?:INNER|LEFT|RIGHT|CROSS)?\s*JOIN\s+([A-Za-z_]\w*)(?:\s+(?:AS\s+)?([A-Za-z_]\w*))?\s+ON\s+([\s\S]+?)(?=\b(?:INNER|LEFT|RIGHT|CROSS)?\s*JOIN\b|\bWHERE\b|\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/gi;
      let jm;
      let lastJoinEnd = 0;
      while ((jm = joinRe.exec(rest)) !== null) {
        lastJoinEnd = jm.index + jm[0].length;
        const jTable = jm[1].toLowerCase();
        const jAlias = jm[2] || jTable;
        const onCond = jm[3].trim();
        const rightRows = db.get(jTable) || [];
        const joined = [];
        for (const lr of rows) {
          for (const rr of rightRows) {
            const combined = { ...lr };
            for (const [k, v] of Object.entries(rr)) {
              combined[`${jAlias}.${k}`] = v;
              if (!Object.prototype.hasOwnProperty.call(combined, k)) combined[k] = v;
            }
            if (evalSqlCond(combined, onCond)) joined.push(combined);
          }
        }
        rows = joined;
      }
      const afterJoins = rest.slice(lastJoinEnd);

      const whereM = /\bWHERE\s+([\s\S]+?)(?=\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/i.exec(afterJoins);
      if (whereM) {
        rows = rows.filter((r) => evalSqlCond(r, whereM[1].trim()));
      }

      const groupM = /\bGROUP\s+BY\s+([\s\S]+?)(?=\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/i.exec(afterJoins);
      const havingM = /\bHAVING\s+([\s\S]+?)(?=\bORDER\s+BY\b|\bLIMIT\b|$)/i.exec(afterJoins);
      const orderM = /\bORDER\s+BY\s+([\s\S]+?)(?=\bLIMIT\b|$)/i.exec(afterJoins);
      const limitM = /\bLIMIT\s+(\d+)/i.exec(afterJoins);

      const selItems = splitVB6Args(selectColsRaw);
      const hasAggregate = selItems.some((s) => /\b(?:COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(s));

      function evalAgg(groupRows, expr) {
        const aggM = /^(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*([^)]+)\s*\)$/i.exec(expr.trim());
        if (!aggM) {
          const r = groupRows[0] || {};
          return r[expr.trim()] ?? r[expr.trim().split('.').pop()];
        }
        const fn = aggM[1].toUpperCase();
        const col = aggM[2].trim();
        if (fn === 'COUNT') return col === '*' ? groupRows.length : groupRows.filter((r) => (r[col] ?? r[col.split('.').pop()]) !== undefined).length;
        const nums = groupRows.map((r) => Number(r[col] ?? r[col.split('.').pop()] ?? 0));
        if (fn === 'SUM') return nums.reduce((a, b) => a + b, 0);
        if (fn === 'AVG') return nums.length ? Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2)) : 0;
        if (fn === 'MIN') return Math.min(...nums);
        if (fn === 'MAX') return Math.max(...nums);
        return null;
      }

      let outRows = [];
      let columns = [];

      if (groupM || hasAggregate) {
        const groupKeys = groupM ? groupM[1].split(',').map((s) => s.trim()) : [];
        const groups = new Map();
        for (const r of rows) {
          const gKey = groupKeys.map((gk) => String(r[gk] ?? r[gk.split('.').pop()] ?? '')).join('|');
          if (!groups.has(gKey)) groups.set(gKey, []);
          groups.get(gKey).push(r);
        }
        let filteredGroups = [...groups.values()];
        if (havingM) {
          filteredGroups = filteredGroups.filter((grp) => {
            const hCmp = /^(.+?)\s*(<=|>=|<>|!=|=|<|>)\s*(.+)$/.exec(havingM[1].trim());
            if (!hCmp) return true;
            const lv = evalAgg(grp, hCmp[1]);
            const rv = Number(hCmp[3]);
            const op = hCmp[2];
            if (op === '>') return lv > rv;
            if (op === '<') return lv < rv;
            if (op === '>=') return lv >= rv;
            if (op === '<=') return lv <= rv;
            if (op === '=') return lv == rv; // eslint-disable-line eqeqeq
            return true;
          });
        }

        const parsedCols = selItems.map((item) => {
          const asM = /^([\s\S]+?)\s+AS\s+([A-Za-z_]\w*)$/i.exec(item);
          return asM ? { expr: asM[1].trim(), label: asM[2] } : { expr: item.trim(), label: item.trim() };
        });
        columns = parsedCols.map((c) => c.label);
        outRows = filteredGroups.map((grp) => {
          const rowObj = {};
          for (const c of parsedCols) {
            rowObj[c.label] = evalAgg(grp, c.expr);
          }
          return rowObj;
        });
      } else {
        if (selectColsRaw === '*') {
          const first = rows[0] || {};
          columns = Object.keys(first).filter((k) => !k.includes('.'));
          if (columns.length === 0) columns = Object.keys(first);
          outRows = rows.map((r) => {
            const o = {};
            columns.forEach((c) => { o[c] = r[c]; });
            return o;
          });
        } else {
          const parsedCols = selItems.map((item) => {
            const asM = /^([\s\S]+?)\s+AS\s+([A-Za-z_]\w*)$/i.exec(item);
            return asM ? { expr: asM[1].trim(), label: asM[2] } : { expr: item.trim(), label: item.trim() };
          });
          columns = parsedCols.map((c) => c.label);
          outRows = rows.map((r) => {
            const o = {};
            for (const c of parsedCols) {
              o[c.label] = r[c.expr] ?? r[c.expr.split('.').pop()];
            }
            return o;
          });
        }
      }

      if (orderM) {
        const orderSpec = orderM[1].split(',')[0].trim().split(/\s+/);
        const col = orderSpec[0];
        const desc = (orderSpec[1] || '').toUpperCase() === 'DESC';
        outRows.sort((a, b) => {
          const av = a[col] ?? a[col.split('.').pop()];
          const bv = b[col] ?? b[col.split('.').pop()];
          if (av === bv) return 0;
          return (av > bv ? 1 : -1) * (desc ? -1 : 1);
        });
      }

      if (limitM) {
        outRows = outRows.slice(0, Number(limitM[1]));
      }

      return { columns, rows: outRows };
    }

    try {
      seedSampleDatabase(String(source));
      for (const stmt of stmts) {
        if (/^CREATE\s+TABLE\s+([A-Za-z_]\w*)/i.test(stmt)) {
          const cm = /^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z_]\w*)/i.exec(stmt);
          if (cm) {
            db.set(cm[1].toLowerCase(), []);
            logs.push({ type: 'info', label: 'SQL', value: `Created table ${cm[1]}` });
          }
        } else if (/^INSERT\s+INTO\b/i.test(stmt)) {
          const im = /^INSERT\s+INTO\s+([A-Za-z_]\w*)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i.exec(stmt);
          if (im) {
            const tbl = im[1].toLowerCase();
            const cols = im[2].split(',').map((s) => s.trim());
            const vals = splitVB6Args(im[3]).map((v) => (/^'.*'$/.test(v) ? v.slice(1, -1) : !isNaN(Number(v)) ? Number(v) : v));
            const row = {};
            cols.forEach((c, idx) => { row[c] = vals[idx]; });
            if (!db.has(tbl)) db.set(tbl, []);
            db.get(tbl).push(row);
            logs.push({ type: 'info', label: 'SQL', value: `Inserted 1 row into ${im[1]}` });
          }
        } else if (/^SELECT\b/i.test(stmt)) {
          lastTable = executeSelect(stmt);
          logs.push({ type: 'info', label: 'SQL', value: `Returned ${lastTable.rows.length} rows` });
        }
      }

      const dur = typeof performance !== 'undefined' ? Number((performance.now() - start).toFixed(2)) : 1;
      return {
        lang: 'sql',
        ok: true,
        durationMs: dur,
        mode: lastTable ? 'table' : 'console',
        table: lastTable,
        logs
      };
    } catch (err) {
      return {
        lang: 'sql',
        ok: false,
        durationMs: 0,
        mode: 'console',
        logs,
        error: { message: err.message }
      };
    }
  }

  /* =========================================================================
   * 5. SMART MINI PYTHON RUNNER
   * ========================================================================= */

  function runPython(source) {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const rawLines = String(source).replace(/\r\n?/g, '\n').split('\n');
    const logs = [];
    const funcs = new Map();
    const globals = Object.create(null);
    let stepCount = 0;

    function getIndent(line) {
      let c = 0;
      for (const ch of line) {
        if (ch === ' ') c++;
        else if (ch === '\t') c += 4;
        else break;
      }
      return c;
    }

    function splitArgs(s) {
      return splitVB6Args(s);
    }

    function pyStripComment(line) {
      let q = null;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (q) {
          if (ch === '\\') { i++; continue; }
          if (ch === q) q = null;
        } else {
          if (ch === '"' || ch === "'") q = ch;
          else if (ch === '#') return line.slice(0, i);
        }
      }
      return line;
    }

    // Translate safe Python expression to JS expression evaluated against scope + builtins
    function evalPyExpr(expr, scope) {
      const trimmed = expr.trim();
      if (!trimmed) return undefined;

      // Convert Python constructs (`True/False/None`, `and/or/not`, `f"..."`, `.strip()`, `.startswith()`, etc.)
      // Tokenize safely so strings aren't mutated
      let jsExpr = '';
      let i = 0;
      const n = trimmed.length;
      while (i < n) {
        const ch = trimmed[i];
        if ((ch === 'f' || ch === 'F') && (trimmed[i + 1] === '"' || trimmed[i + 1] === "'")) {
          const q = trimmed[i + 1];
          let j = i + 2;
          let inner = '';
          while (j < n) {
            if (trimmed[j] === '\\') { inner += trimmed.slice(j, j + 2); j += 2; continue; }
            if (trimmed[j] === q) { j++; break; }
            inner += trimmed[j];
            j++;
          }
          const tmpl = inner.replace(/\{([^}]+)\}/g, (_, e) => '${' + e + '}');
          jsExpr += '`' + tmpl + '`';
          i = j;
          continue;
        }
        if (ch === '"' || ch === "'") {
          let j = i + 1;
          while (j < n) {
            if (trimmed[j] === '\\') { j += 2; continue; }
            if (trimmed[j] === ch) { j++; break; }
            j++;
          }
          jsExpr += trimmed.slice(i, j);
          i = j;
          continue;
        }
        if (/[A-Za-z_]/.test(ch)) {
          let j = i + 1;
          while (j < n && /[A-Za-z0-9_]/.test(trimmed[j])) j++;
          const w = trimmed.slice(i, j);
          if (w === 'True') jsExpr += 'true';
          else if (w === 'False') jsExpr += 'false';
          else if (w === 'None') jsExpr += 'null';
          else if (w === 'and') jsExpr += '&&';
          else if (w === 'or') jsExpr += '||';
          else if (w === 'not') jsExpr += '!';
          else if (w === 'startswith' && trimmed[i - 1] === '.') jsExpr += 'startsWith';
          else if (w === 'endswith' && trimmed[i - 1] === '.') jsExpr += 'endsWith';
          else if (w === 'strip' && trimmed[i - 1] === '.') jsExpr += 'trim';
          else if (w === 'lower' && trimmed[i - 1] === '.') jsExpr += 'toLowerCase';
          else if (w === 'upper' && trimmed[i - 1] === '.') jsExpr += 'toUpperCase';
          else if (w === 'append' && trimmed[i - 1] === '.') jsExpr += 'push';
          else jsExpr += w;
          i = j;
          continue;
        }
        if (trimmed.slice(i, i + 2) === '//') {
          // integer division approx handled via /
          jsExpr += '/';
          i += 2;
          continue;
        }
        jsExpr += ch;
        i++;
      }

      const env = {
        ...globals,
        ...scope,
        len: (x) => (x && typeof x.length === 'number' ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0),
        range: (a, b, step = 1) => {
          const startN = b === undefined ? 0 : a;
          const endN = b === undefined ? a : b;
          const res = [];
          for (let k = startN; step > 0 ? k < endN : k > endN; k += step) res.push(k);
          return res;
        },
        enumerate: (arr) => Array.from(arr || []).map((v, idx) => [idx, v]),
        sum: (arr) => (arr || []).reduce((a, b) => a + b, 0),
        min: (...a) => (a.length === 1 && Array.isArray(a[0]) ? Math.min(...a[0]) : Math.min(...a)),
        max: (...a) => (a.length === 1 && Array.isArray(a[0]) ? Math.max(...a[0]) : Math.max(...a)),
        sorted: (arr) => [...(arr || [])].sort(),
        abs: Math.abs,
        round: (v, d = 0) => Number(Number(v).toFixed(d)),
        str: String,
        int: (v) => parseInt(v, 10),
        float: Number,
        bool: Boolean,
        print: (...args) => {
          logs.push({ type: 'log', value: args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ') });
          return null;
        }
      };

      for (const [fnName, fnDef] of funcs.entries()) {
        env[fnName] = (...callArgs) => execPyFunc(fnDef, callArgs);
      }

      const keys = Object.keys(env);
      const vals = keys.map((k) => env[k]);
      const runner = new Function(...keys, `return (${jsExpr});`);
      return runner(...vals);
    }

    function execPyLines(lines, startIdx, baseIndent, scope) {
      let i = startIdx;
      while (i < lines.length) {
        if (++stepCount > MAX_STEPS) throw new Error('Python execution limit reached');
        const clean = pyStripComment(lines[i]);
        if (!clean.trim()) { i++; continue; }
        const ind = getIndent(clean);
        if (ind < baseIndent) return { nextIdx: i, returned: false };

        const stmt = clean.trim();

        // def
        const defM = /^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:\s*$/.exec(stmt);
        if (defM) {
          const fnName = defM[1];
          const params = defM[2].trim() ? splitArgs(defM[2]).map((p) => {
            const [pname, defV] = p.split('=').map((s) => s.trim());
            return { name: pname.split(':')[0].trim(), defaultExpr: defV };
          }) : [];
          let bodyEnd = i + 1;
          while (bodyEnd < lines.length) {
            const c = pyStripComment(lines[bodyEnd]);
            if (c.trim() && getIndent(c) <= ind) break;
            bodyEnd++;
          }
          funcs.set(fnName, { name: fnName, params, lines: lines.slice(i + 1, bodyEnd), indent: ind + 1 });
          i = bodyEnd;
          continue;
        }

        // return
        if (stmt === 'return' || stmt.startsWith('return ')) {
          const val = stmt === 'return' ? null : evalPyExpr(stmt.slice(7), scope);
          return { nextIdx: i + 1, returned: true, value: val };
        }
        if (stmt === 'continue') return { nextIdx: i + 1, cont: true };
        if (stmt === 'break') return { nextIdx: i + 1, brk: true };
        if (stmt === 'pass') { i++; continue; }

        // if / elif / else
        if (/^if\s+(.+):$/.test(stmt)) {
          let matched = false;
          let curIdx = i;
          while (curIdx < lines.length) {
            const curClean = pyStripComment(lines[curIdx]).trim();
            const curInd = getIndent(pyStripComment(lines[curIdx]));
            if (curInd !== ind) break;
            const ifM = /^(?:if|elif)\s+(.+):$/.exec(curClean);
            const isElse = curClean === 'else:';
            if (!ifM && !isElse) break;

            let bodyEnd = curIdx + 1;
            while (bodyEnd < lines.length) {
              const c = pyStripComment(lines[bodyEnd]);
              if (c.trim() && getIndent(c) <= ind) break;
              bodyEnd++;
            }
            if (!matched && (isElse || evalPyExpr(ifM[1], scope))) {
              matched = true;
              const childInd = lines[curIdx + 1] ? getIndent(pyStripComment(lines[curIdx + 1])) : ind + 2;
              const res = execPyLines(lines.slice(curIdx + 1, bodyEnd), 0, childInd, scope);
              if (res.returned || res.cont || res.brk) return res;
            }
            curIdx = bodyEnd;
            if (isElse) break;
            const peekNext = curIdx < lines.length ? pyStripComment(lines[curIdx]).trim() : '';
            if (!/^(?:elif\b|else:)/.test(peekNext)) break;
          }
          i = curIdx;
          continue;
        }

        // for ... in ...:
        const forM = /^for\s+([A-Za-z_,\s]+)\s+in\s+(.+):$/.exec(stmt);
        if (forM) {
          let bodyEnd = i + 1;
          while (bodyEnd < lines.length) {
            const c = pyStripComment(lines[bodyEnd]);
            if (c.trim() && getIndent(c) <= ind) break;
            bodyEnd++;
          }
          const iterVal = evalPyExpr(forM[2], scope) || [];
          const vars = forM[1].split(',').map((s) => s.trim());
          const bodyLines = lines.slice(i + 1, bodyEnd);
          const childInd = bodyLines.find((l) => pyStripComment(l).trim()) ? getIndent(pyStripComment(bodyLines.find((l) => pyStripComment(l).trim()))) : ind + 2;
          for (const item of iterVal) {
            if (++stepCount > MAX_STEPS) throw new Error('Python loop limit reached');
            if (vars.length > 1 && Array.isArray(item)) {
              vars.forEach((vn, idx) => { scope[vn] = item[idx]; });
            } else {
              scope[vars[0]] = item;
            }
            const res = execPyLines(bodyLines, 0, childInd, scope);
            if (res.returned) return res;
            if (res.brk) break;
          }
          i = bodyEnd;
          continue;
        }

        // while ...:
        const whileM = /^while\s+(.+):$/.exec(stmt);
        if (whileM) {
          let bodyEnd = i + 1;
          while (bodyEnd < lines.length) {
            const c = pyStripComment(lines[bodyEnd]);
            if (c.trim() && getIndent(c) <= ind) break;
            bodyEnd++;
          }
          const bodyLines = lines.slice(i + 1, bodyEnd);
          const childInd = bodyLines.find((l) => pyStripComment(l).trim()) ? getIndent(pyStripComment(bodyLines.find((l) => pyStripComment(l).trim()))) : ind + 2;
          while (evalPyExpr(whileM[1], scope)) {
            if (++stepCount > MAX_STEPS) throw new Error('Python while loop limit reached');
            const res = execPyLines(bodyLines, 0, childInd, scope);
            if (res.returned) return res;
            if (res.brk) break;
          }
          i = bodyEnd;
          continue;
        }

        // Augmented assignment `x += expr`
        const augM = /^([A-Za-z_]\w*)\s*(\+=|-=|\*=|\/=)\s*(.+)$/.exec(stmt);
        if (augM) {
          const curVal = scope[augM[1]] ?? 0;
          const rhs = evalPyExpr(augM[3], scope);
          if (augM[2] === '+=') scope[augM[1]] = curVal + rhs;
          else if (augM[2] === '-=') scope[augM[1]] = curVal - rhs;
          else if (augM[2] === '*=') scope[augM[1]] = curVal * rhs;
          else if (augM[2] === '/=') scope[augM[1]] = curVal / rhs;
          i++;
          continue;
        }

        // Assignment `x = expr` (avoid `==`, `!=`, `<=`, `>=`)
        const assignM = /^([A-Za-z_]\w*)\s*=\s*([^=].*)$/.exec(stmt);
        if (assignM) {
          scope[assignM[1]] = evalPyExpr(assignM[2], scope);
          i++;
          continue;
        }

        // Expression statement (e.g. `print(...)`, `results.append(...)`)
        evalPyExpr(stmt, scope);
        i++;
      }
      return { nextIdx: i, returned: false };
    }

    function execPyFunc(fnDef, callArgs) {
      const fnScope = Object.create(null);
      fnDef.params.forEach((p, idx) => {
        fnScope[p.name] = idx < callArgs.length ? callArgs[idx] : p.defaultExpr ? evalPyExpr(p.defaultExpr, fnScope) : null;
      });
      const res = execPyLines(fnDef.lines, 0, fnDef.indent, fnScope);
      return res.returned ? res.value : null;
    }

    try {
      execPyLines(rawLines, 0, 0, globals);

      // Smart auto-run if user only defined functions without top-level print
      if (logs.length === 0 && funcs.size > 0) {
        const firstFn = [...funcs.values()][0];
        const sampleArgs = firstFn.params.map((p) => {
          if (p.defaultExpr) return evalPyExpr(p.defaultExpr, globals);
          if (/items|list|arr|data|lines|words/i.test(p.name)) return ['CodeRek Studio', 'hi', '# comment', 'Python Runner'];
          if (/num|count|n|len|min|max|age/i.test(p.name)) return 5;
          return 'CodeRek';
        });
        const ret = execPyFunc(firstFn, sampleArgs);
        logs.push({
          type: 'info',
          label: 'Auto-Call',
          value: `${firstFn.name}(${sampleArgs.map((a) => JSON.stringify(a)).join(', ')})`
        });
        logs.push({
          type: 'result',
          label: 'Return',
          value: JSON.stringify(ret, null, 2)
        });
      }

      const dur = typeof performance !== 'undefined' ? Number((performance.now() - start).toFixed(2)) : 1;
      return { lang: 'python', ok: true, durationMs: dur, mode: 'console', logs };
    } catch (err) {
      return { lang: 'python', ok: false, durationMs: 0, mode: 'console', logs, error: { message: err.message } };
    }
  }

  /* =========================================================================
   * 6. SMART MINI PHP RUNNER
   * ========================================================================= */

  function runPHP(source) {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const logs = [];
    const vars = Object.create(null);
    vars.title = 'CodeRek PHP Preview';

    let rendered = String(source).replace(/<\?=\s*([\s\S]+?)\s*\?>/g, (_, expr) => {
      const clean = expr.trim().replace(/;$/, '');
      if (clean.startsWith('$')) {
        const val = vars[clean.slice(1)];
        return val !== undefined ? String(val) : clean;
      }
      return clean;
    });

    rendered = rendered.replace(/<\?php\b([\s\S]*?)(?:\?>|$)/gi, (_, body) => {
      let out = '';
      const echoMatches = [...body.matchAll(/\becho\s+([^;]+);/gi)];
      for (const em of echoMatches) {
        let expr = em[1].trim();
        if ((expr.startsWith("'") && expr.endsWith("'")) || (expr.startsWith('"') && expr.endsWith('"'))) {
          expr = expr.slice(1, -1);
        }
        out += expr + '\n';
        logs.push({ type: 'log', label: 'echo', value: expr });
      }
      const assignMatches = [...body.matchAll(/\$([A-Za-z_]\w*)\s*=\s*([^;]+);/g)];
      for (const am of assignMatches) {
        const rawV = am[2].trim();
        vars[am[1]] = (rawV.startsWith("'") && rawV.endsWith("'")) || (rawV.startsWith('"') && rawV.endsWith('"'))
          ? rawV.slice(1, -1)
          : rawV;
      }
      if (logs.length === 0) {
        logs.push({ type: 'info', label: 'PHP', value: `Parsed ${assignMatches.length} assignments` });
      }
      return out;
    });

    const dur = typeof performance !== 'undefined' ? Number((performance.now() - start).toFixed(2)) : 1;
    const hasHtml = /<[A-Za-z]/.test(rendered);
    return {
      lang: 'php',
      ok: true,
      durationMs: dur,
      mode: hasHtml ? 'preview' : 'console',
      previewHtml: hasHtml ? rendered : undefined,
      logs
    };
  }

  /* =========================================================================
   * UNIFIED DISPATCHER
   * ========================================================================= */

  async function runCode(lang, source, options = {}) {
    const code = String(source || '');
    const resolvedLang = (!lang || lang === 'auto') && Highlighter ? Highlighter.detectLanguage(code) : lang;

    switch (resolvedLang) {
      case 'js':
        if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
          return runJSInBrowser(code);
        }
        return runJSInNode(code);
      case 'html':
      case 'xml':
        return runHTML(code, resolvedLang);
      case 'css':
        return runCSS(code);
      case 'json':
        return runJSON(code);
      case 'vb6':
        return runVB6(code, options);
      case 'sql':
        return runSQL(code);
      case 'python':
        return runPython(code);
      case 'php':
        return runPHP(code);
      default:
        return runJSInNode(code);
    }
  }

  return {
    runCode
  };
});
