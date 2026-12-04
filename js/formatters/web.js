(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const vb6 = require('./vb6.js');
    module.exports = factory(vb6);
  } else {
    root.CodeRekFormatters = root.CodeRekFormatters || {};
    const extras = factory(root.CodeRekFormatters.vb6);
    Object.assign(root.CodeRekFormatters, extras);
  }
})(typeof self !== 'undefined' ? self : this, function (vb6Formatter) {
  'use strict';

  /* =========================================================================
   * SHARED UTILITIES
   * ========================================================================= */

  function getIndentUnit(options) {
    if (options && options.indentStr) return options.indentStr;
    const val = options && options.indent;
    if (val === 'tab' || val === '\t') return '\t';
    const num = Number(val);
    if (num === 2) return '  ';
    return '    ';
  }

  function trimTrailingLines(lines, compactBlank = true) {
    const out = [];
    let blankCount = 0;
    for (const line of lines) {
      const cleaned = line.replace(/[ \t]+$/g, '');
      if (cleaned === '') {
        blankCount++;
        if (out.length > 0 && (!compactBlank || blankCount <= 1)) {
          out.push('');
        }
      } else {
        blankCount = 0;
        out.push(cleaned);
      }
    }
    while (out.length > 0 && out[out.length - 1] === '') out.pop();
    return out.join('\n');
  }

  /* =========================================================================
   * CSS / SCSS / LESS FORMATTER & MINIFIER
   * ========================================================================= */

  function tokenizeCSS(code) {
    const tokens = [];
    let i = 0;
    const n = code.length;
    while (i < n) {
      const ch = code[i];
      if (/\s/.test(ch)) {
        let j = i + 1;
        while (j < n && /\s/.test(code[j])) j++;
        tokens.push({ type: 'ws', value: code.slice(i, j) });
        i = j;
        continue;
      }
      if (ch === '/' && code[i + 1] === '*') {
        const end = code.indexOf('*/', i + 2);
        const stop = end === -1 ? n : end + 2;
        tokens.push({ type: 'comment', value: code.slice(i, stop) });
        i = stop;
        continue;
      }
      if (ch === '/' && code[i + 1] === '/') {
        const end = code.indexOf('\n', i + 2);
        const stop = end === -1 ? n : end;
        tokens.push({ type: 'linecomment', value: code.slice(i, stop) });
        i = stop;
        continue;
      }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < n) {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === ch) { j++; break; }
          j++;
        }
        tokens.push({ type: 'string', value: code.slice(i, j) });
        i = j;
        continue;
      }
      if ('{};,:()[]'.includes(ch)) {
        tokens.push({ type: 'punct', value: ch });
        i++;
        continue;
      }
      // Word / value chunk until whitespace, comment, string, or structural punct
      let j = i + 1;
      while (j < n) {
        const c = code[j];
        if (/\s/.test(c) || '{};,:()[]"\''.includes(c)) break;
        if (c === '/' && (code[j + 1] === '*' || code[j + 1] === '/')) break;
        j++;
      }
      tokens.push({ type: 'word', value: code.slice(i, j) });
      i = j;
    }
    return tokens;
  }

  function formatCSS(source, options = {}) {
    const indentStr = getIndentUnit(options);
    const tokens = tokenizeCSS(String(source));
    const lines = [];
    let level = 0;
    let buf = '';
    let parenDepth = 0;
    let bracketDepth = 0;

    function flushLine() {
      const trimmed = buf.trim();
      if (trimmed) {
        lines.push(indentStr.repeat(level) + trimmed);
      }
      buf = '';
    }

    function appendSpaceIfNeeded() {
      if (buf.length > 0 && !buf.endsWith(' ') && !buf.endsWith('(') && !buf.endsWith('[')) {
        buf += ' ';
      }
    }

    // Track whether current buffer looks like a property declaration (inside `{}` and contains a word before `:`)
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const next = tokens[i + 1];
      const prev = i > 0 ? tokens[i - 1] : null;

      if (tok.type === 'ws') {
        if (buf.length > 0 && !buf.endsWith(' ')) {
          // Only keep a single space when appropriate
          if (next && next.type === 'punct' && (next.value === ';' || next.value === ',' || next.value === ')' || next.value === ']')) {
            continue;
          }
          if (prev && prev.type === 'punct' && (prev.value === '(' || prev.value === '[')) {
            continue;
          }
          buf += ' ';
        }
        continue;
      }

      if (tok.type === 'comment' || tok.type === 'linecomment') {
        if (buf.trim()) flushLine();
        lines.push(indentStr.repeat(level) + tok.value.trim());
        continue;
      }

      if (tok.type === 'punct') {
        const v = tok.value;

        function nextStructuralIsOpenBrace(fromIdx) {
          for (let k = fromIdx + 1; k < tokens.length; k++) {
            if (tokens[k].type === 'punct') {
              if (tokens[k].value === '{') return true;
              if (tokens[k].value === ';' || tokens[k].value === '}') return false;
            }
          }
          return false;
        }

        if (v === '(') {
          parenDepth++;
          buf = buf.replace(/ +$/, '');
          // Keep space before `(` after `and`, `or`, `not`, `only`, `when`, `@media`, `@supports`
          if (/(?:^|\s)(and|or|not|only|when|@media|@supports)$/i.test(buf)) {
            buf += ' (';
          } else {
            buf += '(';
          }
          continue;
        }
        if (v === ')') {
          if (parenDepth > 0) parenDepth--;
          buf = buf.replace(/ +$/, '') + ')';
          continue;
        }
        if (v === '[') {
          bracketDepth++;
          buf += '[';
          continue;
        }
        if (v === ']') {
          if (bracketDepth > 0) bracketDepth--;
          buf = buf.replace(/ +$/, '') + ']';
          continue;
        }

        if (v === '{') {
          const sel = buf.trim().replace(/\s+/g, ' ');
          lines.push(indentStr.repeat(level) + (sel ? sel + ' {' : '{'));
          buf = '';
          level++;
          continue;
        }

        if (v === '}') {
          if (buf.trim()) {
            if (!buf.trim().endsWith(';')) buf = buf.replace(/ +$/, '') + ';';
            flushLine();
          }
          if (level > 0) level--;
          lines.push(indentStr.repeat(level) + '}');
          if (level === 0) lines.push('');
          continue;
        }

        if (v === ';') {
          if (parenDepth > 0) {
            buf = buf.replace(/ +$/, '') + '; ';
          } else {
            buf = buf.replace(/ +$/, '') + ';';
            flushLine();
          }
          continue;
        }

        if (v === ',') {
          buf = buf.replace(/ +$/, '') + ',';
          // Break selector lists across lines, keep property value lists & @media args inline
          if (parenDepth === 0 && bracketDepth === 0 && nextStructuralIsOpenBrace(i)) {
            flushLine();
          } else {
            buf += ' ';
          }
          continue;
        }

        if (v === ':') {
          const prevTok = tokens[i - 1];
          const nextTok = tokens[i + 1];
          const isDoubleColon = (prevTok && prevTok.value === ':') || (nextTok && nextTok.value === ':');
          if (parenDepth > 0) {
            // e.g. `(min-width: 768px)`
            buf = buf.replace(/ +$/, '') + ': ';
          } else if (isDoubleColon || nextStructuralIsOpenBrace(i)) {
            buf = buf.replace(/ +$/, '') + ':';
          } else {
            // Property declaration `color: red;`
            buf = buf.replace(/ +$/, '') + ': ';
          }
          continue;
        }
      }

      // Word or string
      if (tok.value.startsWith(':') && prev && prev.type === 'punct' && prev.value === ':') {
        buf += tok.value;
      } else {
        // Avoid space after `:` when pseudo-class had no space
        if (buf.endsWith(':') && prev && prev.type === 'punct' && prev.value === ':') {
          buf += tok.value;
        } else {
          if (prev && prev.type === 'word' && tok.type === 'word') appendSpaceIfNeeded();
          else if (prev && prev.type === 'punct' && prev.value === ')') appendSpaceIfNeeded();
          buf += tok.value;
        }
      }
    }

    if (buf.trim()) flushLine();
    return trimTrailingLines(lines, options.compactBlank !== false);
  }

  function minifyCSS(source) {
    const tokens = tokenizeCSS(String(source));
    let out = '';
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.type === 'comment' || tok.type === 'linecomment') continue;
      if (tok.type === 'ws') {
        const prev = tokens[i - 1];
        const next = tokens[i + 1];
        if (!prev || !next) continue;
        if (prev.type === 'punct' && '{};,:()'.includes(prev.value)) continue;
        if (next.type === 'punct' && '{};,:()'.includes(next.value)) continue;
        if (!out.endsWith(' ')) out += ' ';
        continue;
      }
      if (tok.type === 'punct' && tok.value === '}') {
        if (out.endsWith(';')) out = out.slice(0, -1);
      }
      out += tok.value;
    }
    return out.trim();
  }

  /* =========================================================================
   * JAVASCRIPT / TYPESCRIPT / JSX FORMATTER & MINIFIER
   * ========================================================================= */

  const REGEX_PREV_KEYWORDS = new Set([
    'return', 'throw', 'case', 'typeof', 'void', 'delete', 'in', 'instanceof', 'new', 'await', 'yield', 'else', 'do', 'export', 'default'
  ]);

  function canPrecedeRegex(prevNonWs) {
    if (!prevNonWs) return true;
    if (prevNonWs.type === 'punct') {
      return '([,;:?!{}=+-*/%&|^~<>'.includes(prevNonWs.value) ||
        ['===', '!==', '==', '!=', '<=', '>=', '=>', '&&', '||', '??', '+=', '-=', '*=', '/=', '%=', '??=', '&&=', '||=', '<<', '>>', '>>>'].includes(prevNonWs.value);
    }
    if (prevNonWs.type === 'word' && REGEX_PREV_KEYWORDS.has(prevNonWs.value)) return true;
    return false;
  }

  function tokenizeJS(code, opts = {}) {
    const tokens = [];
    let i = 0;
    const n = code.length;
    let lastSig = null;
    const phpMode = Boolean(opts.phpMode);

    function push(type, value) {
      const tok = { type, value };
      tokens.push(tok);
      if (type !== 'ws' && type !== 'comment' && type !== 'linecomment') {
        lastSig = tok;
      }
    }

    while (i < n) {
      const ch = code[i];

      if (/\s/.test(ch)) {
        let j = i + 1;
        while (j < n && /\s/.test(code[j])) j++;
        push('ws', code.slice(i, j));
        i = j;
        continue;
      }

      // Single-line comment (// or PHP # comment)
      if ((ch === '/' && code[i + 1] === '/') || (phpMode && ch === '#' && code[i + 1] !== '[')) {
        const end = code.indexOf('\n', i + 1);
        const stop = end === -1 ? n : end;
        push('linecomment', code.slice(i, stop));
        i = stop;
        continue;
      }

      // Multi-line comment
      if (ch === '/' && code[i + 1] === '*') {
        const end = code.indexOf('*/', i + 2);
        const stop = end === -1 ? n : end + 2;
        push('comment', code.slice(i, stop));
        i = stop;
        continue;
      }

      // Regex literal
      if (ch === '/' && canPrecedeRegex(lastSig)) {
        let j = i + 1;
        let inClass = false;
        let valid = false;
        while (j < n) {
          const c = code[j];
          if (c === '\n' || c === '\r') break;
          if (c === '\\') { j += 2; continue; }
          if (c === '[') inClass = true;
          else if (c === ']') inClass = false;
          else if (c === '/' && !inClass) {
            j++;
            while (j < n && /[a-z]/i.test(code[j])) j++;
            valid = true;
            break;
          }
          j++;
        }
        if (valid) {
          push('regex', code.slice(i, j));
          i = j;
          continue;
        }
      }

      // Strings
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < n) {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === ch) { j++; break; }
          j++;
        }
        push('string', code.slice(i, j));
        i = j;
        continue;
      }

      // Template literal `...` (handles nested ${...})
      if (ch === '`') {
        let j = i + 1;
        let exprDepth = 0;
        while (j < n) {
          const c = code[j];
          if (c === '\\') { j += 2; continue; }
          if (c === '$' && code[j + 1] === '{') {
            exprDepth++;
            j += 2;
            continue;
          }
          if (exprDepth > 0) {
            if (c === '{') exprDepth++;
            else if (c === '}') exprDepth--;
            j++;
            continue;
          }
          if (c === '`') {
            j++;
            break;
          }
          j++;
        }
        push('template', code.slice(i, j));
        i = j;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(code[i + 1] || ''))) {
        let j = i;
        if (ch === '0' && (code[i + 1] === 'x' || code[i + 1] === 'X' || code[i + 1] === 'b' || code[i + 1] === 'B' || code[i + 1] === 'o' || code[i + 1] === 'O')) {
          j += 2;
          while (j < n && /[0-9A-Fa-f_]/.test(code[j])) j++;
        } else {
          while (j < n && /[0-9._]/.test(code[j])) j++;
          if (j < n && (code[j] === 'e' || code[j] === 'E')) {
            j++;
            if (j < n && (code[j] === '+' || code[j] === '-')) j++;
            while (j < n && /[0-9_]/.test(code[j])) j++;
          }
        }
        if (j < n && code[j] === 'n') j++;
        push('number', code.slice(i, j));
        i = j;
        continue;
      }

      // Identifiers / Keywords ($ and _ allowed)
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_$]/.test(code[j])) j++;
        push('word', code.slice(i, j));
        i = j;
        continue;
      }

      // Multi-char operators
      const three = code.slice(i, i + 3);
      if (['===', '!==', '>>>', '...', '**=', '<<=', '>>=', '&&=', '||=', '??='].includes(three)) {
        push('punct', three);
        i += 3;
        continue;
      }

      const two = code.slice(i, i + 2);
      if (['==', '!=', '<=', '>=', '=>', '&&', '||', '??', '?.', '++', '--', '**', '<<', '>>', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^='].includes(two)) {
        push('punct', two);
        i += 2;
        continue;
      }

      push('punct', ch);
      i++;
    }

    return tokens;
  }

  const JS_SPACE_AFTER_KEYWORD = new Set([
    'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'catch', 'finally', 'try',
    'function', 'return', 'throw', 'await', 'yield', 'typeof', 'void', 'delete',
    'new', 'in', 'of', 'instanceof', 'import', 'export', 'from', 'as', 'const',
    'let', 'var', 'class', 'extends', 'implements', 'interface', 'type', 'enum',
    'async', 'static', 'public', 'private', 'protected', 'readonly', 'default'
  ]);

  const JS_BINARY_OPS = new Set([
    '=', '+=', '-=', '*=', '/=', '%=', '**=', '<<=', '>>=', '&=', '|=', '^=', '&&=', '||=', '??=',
    '==', '===', '!=', '!==', '<', '>', '<=', '>=', '=>', '&&', '||', '??',
    '+', '-', '*', '/', '%', '**', '&', '|', '^', '<<', '>>', '>>>'
  ]);

  function isUnaryPlusMinus(prevSig) {
    if (!prevSig) return true;
    if (prevSig.type === 'punct') {
      if (prevSig.value === ')' || prevSig.value === ']' || prevSig.value === '++' || prevSig.value === '--') return false;
      return true;
    }
    if (prevSig.type === 'word' && JS_SPACE_AFTER_KEYWORD.has(prevSig.value)) return true;
    return false;
  }

  function findMatchingBraceEnd(sig, openIdx) {
    let depth = 0;
    for (let k = openIdx; k < sig.length; k++) {
      if (sig[k].value === '{') depth++;
      else if (sig[k].value === '}') {
        depth--;
        if (depth === 0) return k;
      }
    }
    return -1;
  }

  function shouldExpandBraceBlock(sig, openIdx) {
    const closeIdx = findMatchingBraceEnd(sig, openIdx);
    if (closeIdx === -1) return true;
    // Empty `{}` stays inline
    if (closeIdx === openIdx + 1) return false;
    // Check if there are statements/comments/nested blocks or long content inside
    let charCount = 0;
    for (let k = openIdx + 1; k < closeIdx; k++) {
      const t = sig[k];
      if (t.type === 'linecomment' || t.type === 'comment') return true;
      if (t.value === ';' || t.value === '{') return true;
      charCount += t.value.length + 1;
      if (charCount > 52) return true;
    }
    // Check if `{` opens a control structure or function/class body
    const prev = openIdx > 0 ? sig[openIdx - 1] : null;
    if (prev && (prev.value === ')' || prev.value === '=>' || ['else', 'try', 'finally', 'do'].includes(prev.value))) {
      return true;
    }
    if (prev && prev.type === 'word' && openIdx >= 2 && ['class', 'interface', 'enum', 'namespace', 'function'].includes(sig[openIdx - 2].value)) {
      return true;
    }
    return false;
  }

  function formatJS(source, options = {}) {
    const indentStr = getIndentUnit(options);
    const rawTokens = tokenizeJS(String(source), { phpMode: Boolean(options.phpMode) });

    // Preserve blank lines hint by keeping newline counts on ws tokens
    const sig = [];
    for (const t of rawTokens) {
      if (t.type === 'ws') {
        const nlCount = (t.value.match(/\n/g) || []).length;
        if (nlCount >= 2 && sig.length > 0 && sig[sig.length - 1].type !== 'blankline') {
          sig.push({ type: 'blankline', value: '' });
        }
        continue;
      }
      sig.push(t);
    }

    const lines = [];
    let buf = '';
    let level = 0;
    let parenDepth = 0;
    let forHeaderParenDepth = -1;
    let bracketDepth = 0;
    let ternaryPending = 0;
    const inlineBraceStack = []; // true = expanded multi-line block, false = single-line `{ a: 1 }`
    const switchStack = []; // { depth, inCase }

    function flushLine() {
      const t = buf.replace(/[ \t]+$/g, '');
      if (t.trim().length > 0) {
        lines.push(indentStr.repeat(Math.max(0, level)) + t.trimStart());
      }
      buf = '';
    }

    function prevSigEntry(idx) {
      for (let k = idx - 1; k >= 0; k--) {
        if (sig[k].type !== 'blankline' && sig[k].type !== 'linecomment' && sig[k].type !== 'comment') {
          return { tok: sig[k], idx: k };
        }
      }
      return null;
    }

    function prevSigToken(idx) {
      const e = prevSigEntry(idx);
      return e ? e.tok : null;
    }

    function nextSigToken(idx) {
      for (let k = idx + 1; k < sig.length; k++) {
        if (sig[k].type !== 'blankline') return sig[k];
      }
      return null;
    }

    for (let i = 0; i < sig.length; i++) {
      const tok = sig[i];

      if (tok.type === 'blankline') {
        if (buf.trim()) flushLine();
        if (lines.length > 0 && lines[lines.length - 1] !== '') {
          lines.push('');
        }
        continue;
      }

      if (tok.type === 'linecomment') {
        if (buf.trim()) {
          buf = buf.replace(/ +$/, '') + '  ' + tok.value;
          flushLine();
        } else {
          lines.push(indentStr.repeat(Math.max(0, level)) + tok.value.trim());
        }
        continue;
      }

      if (tok.type === 'comment') {
        if (tok.value.includes('\n')) {
          if (buf.trim()) flushLine();
          const cLines = tok.value.split('\n').map((l) => l.trim());
          cLines.forEach((cl, ci) => {
            const pad = ci === 0 ? '' : ' ';
            lines.push(indentStr.repeat(Math.max(0, level)) + pad + cl);
          });
        } else {
          if (buf.length > 0 && !buf.endsWith(' ')) buf += ' ';
          buf += tok.value + ' ';
        }
        continue;
      }

      const prev = prevSigToken(i);
      const next = nextSigToken(i);
      const v = tok.value;

      if (tok.type === 'word') {
        if (v === 'for' && next && next.value === '(') {
          forHeaderParenDepth = parenDepth + 1;
        }

        // `switch` case / default alignment inside current switch block
        const topSwitch = switchStack[switchStack.length - 1];
        if (
          topSwitch &&
          inlineBraceStack.length === topSwitch.depth &&
          (v === 'case' || v === 'default') &&
          parenDepth === 0 &&
          (!prev || prev.value === '{' || prev.value === ';' || prev.value === '}' || prev.value === ':')
        ) {
          if (buf.trim()) flushLine();
          if (topSwitch.inCase) {
            level = Math.max(0, level - 1);
            topSwitch.inCase = false;
          }
          buf += v;
          if (v === 'case') buf += ' ';
          continue;
        }

        // `else`, `catch`, `finally` after `}`
        if ((v === 'else' || v === 'catch' || v === 'finally') && prev && prev.value === '}') {
          if (lines.length > 0 && lines[lines.length - 1].trimEnd().endsWith('}')) {
            buf = lines.pop().trimStart() + ' ' + v;
            continue;
          }
        }

        if (buf.length > 0) {
          const tail = buf.slice(-1);
          const prevE = prevSigEntry(i);
          const prevWasUnarySign =
            prev &&
            (prev.value === '-' || prev.value === '+') &&
            prevE &&
            isUnaryPlusMinus(prevSigToken(prevE.idx));
          const needsSpace =
            !prevWasUnarySign &&
            (buf.endsWith('=>') ||
              buf.endsWith('...') ||
              (prev && prev.type === 'word') ||
              (prev && prev.type === 'number') ||
              (prev && prev.type === 'string') ||
              (prev && prev.type === 'template') ||
              (prev && prev.value === ')') ||
              (prev && prev.value === ']' && (v === 'in' || v === 'of' || v === 'as' || v === 'implements')) ||
              (prev && prev.value === ',') ||
              (prev && prev.value === ':') ||
              (prev && JS_BINARY_OPS.has(prev.value)));

          if (needsSpace && !buf.endsWith(' ') && tail !== '(' && tail !== '[' && tail !== '.' && !buf.endsWith('?.')) {
            buf += ' ';
          }
        }

        buf += v;
        if (JS_SPACE_AFTER_KEYWORD.has(v) && next && next.value !== ';' && next.value !== '.' && next.value !== ',' && next.value !== ':' && next.value !== ')') {
          if (v !== 'function' || (next.value !== '(' && next.value !== '*')) {
            buf += ' ';
          } else if (v === 'function' && next.value === '(') {
            // keep `function(` or `function (` -> `function (`
            buf += ' ';
          }
        }
        continue;
      }

      if (tok.type === 'punct') {
        if (v === '(') {
          parenDepth++;
          buf = buf.replace(/ +$/, '');
          if (prev && prev.type === 'word' && JS_SPACE_AFTER_KEYWORD.has(prev.value) && prev.value !== 'super' && prev.value !== 'this') {
            buf += ' (';
          } else if (prev && (JS_BINARY_OPS.has(prev.value) || prev.value === ',' || prev.value === ':' || prev.value === '?')) {
            buf += ' (';
          } else {
            buf += '(';
          }
          continue;
        }
        if (v === ')') {
          if (parenDepth === forHeaderParenDepth) forHeaderParenDepth = -1;
          if (parenDepth > 0) parenDepth--;
          buf = buf.replace(/ +$/, '') + ')';
          if (next && (next.value === '{' || next.value === '=>')) buf += ' ';
          continue;
        }
        if (v === '[') {
          bracketDepth++;
          if (prev && (JS_BINARY_OPS.has(prev.value) || prev.value === ',' || prev.value === ':' || prev.value === '?' || (prev.type === 'word' && JS_SPACE_AFTER_KEYWORD.has(prev.value)))) {
            if (!buf.endsWith(' ') && !buf.endsWith('(') && !buf.endsWith('[')) buf += ' ';
          } else {
            buf = buf.replace(/ +$/, '');
          }
          buf += '[';
          continue;
        }
        if (v === ']') {
          if (bracketDepth > 0) bracketDepth--;
          buf = buf.replace(/ +$/, '') + ']';
          continue;
        }
        if (v === '{') {
          const expand = shouldExpandBraceBlock(sig, i);
          inlineBraceStack.push(expand);

          // Check if opening a switch block
          const isSwitchOpen = prev && prev.value === ')' && (() => {
            let p = 0;
            for (let k = i - 1; k >= 0; k--) {
              if (sig[k].value === ')') p++;
              else if (sig[k].value === '(') {
                p--;
                if (p === 0) return k > 0 && sig[k - 1].value === 'switch';
              }
            }
            return false;
          })();
          if (isSwitchOpen) {
            switchStack.push({ depth: inlineBraceStack.length, inCase: false });
          }

          if (prev && prev.value === '$' && buf.endsWith('$')) {
            buf += '{';
          } else {
            if (buf.length > 0 && !buf.endsWith(' ') && !buf.endsWith('(') && !buf.endsWith('[')) {
              buf += ' ';
            }
            buf += '{';
          }

          if (expand) {
            flushLine();
            level++;
          } else if (next && next.value !== '}') {
            buf += ' ';
          }
          continue;
        }
        if (v === '}') {
          const wasExpanded = inlineBraceStack.length > 0 ? inlineBraceStack.pop() : true;
          const topSwitch = switchStack[switchStack.length - 1];
          const closingSwitch = topSwitch && topSwitch.depth === inlineBraceStack.length + 1;

          if (wasExpanded) {
            if (buf.trim()) flushLine();
            if (closingSwitch) {
              if (topSwitch.inCase) {
                level = Math.max(0, level - 1);
              }
              switchStack.pop();
            }
            level = Math.max(0, level - 1);
            buf = '}';
            if (next && (next.value === ',' || next.value === ';' || next.value === ')' || next.value === ']' || next.value === '.')) {
              continue;
            }
            if (next && (next.value === 'else' || next.value === 'catch' || next.value === 'finally' || next.value === 'while')) {
              flushLine();
              continue;
            }
            flushLine();
          } else {
            buf = buf.replace(/ +$/, '');
            if (!buf.endsWith('{')) buf += ' ';
            buf += '}';
          }
          continue;
        }
        if (v === ';') {
          ternaryPending = 0;
          buf = buf.replace(/ +$/, '') + ';';
          if (parenDepth > 0 && parenDepth === forHeaderParenDepth) {
            buf += ' ';
          } else if (parenDepth === 0) {
            flushLine();
          } else {
            buf += ' ';
          }
          continue;
        }
        if (v === ',') {
          buf = buf.replace(/ +$/, '') + ',';
          const topExpanded = inlineBraceStack.length > 0 && inlineBraceStack[inlineBraceStack.length - 1];
          const isSwitchTop = switchStack.some((s) => s.depth === inlineBraceStack.length);
          // In multi-line object literals (`topExpanded` and `parenDepth === 0` and `bracketDepth === 0`), put each property on its own line!
          if (topExpanded && parenDepth === 0 && bracketDepth === 0 && !isSwitchTop) {
            flushLine();
          } else {
            buf += ' ';
          }
          continue;
        }
        if (v === ':') {
          // Check if closing a `case ...:` or `default:` inside switch
          const trimmedBuf = buf.trim();
          const topSwitch = switchStack[switchStack.length - 1];
          if (topSwitch && inlineBraceStack.length === topSwitch.depth && parenDepth === 0 && /^(case\b|default$)/.test(trimmedBuf)) {
            buf = buf.replace(/ +$/, '') + ':';
            flushLine();
            level++;
            topSwitch.inCase = true;
            continue;
          }
          // Ternary `a ? b : c` vs property/type `a: b`
          buf = buf.replace(/ +$/, '');
          if (ternaryPending > 0) {
            ternaryPending--;
            buf += ' : ';
          } else {
            buf += ': ';
          }
          continue;
        }
        if (v === '?' && next && next.value !== '.') {
          // Avoid TypeScript optional parameter `x?: number`
          if (next.value === ':' || next.value === ',' || next.value === ')') {
            buf = buf.replace(/ +$/, '') + '?';
          } else {
            ternaryPending++;
            buf = buf.replace(/ +$/, '') + ' ? ';
          }
          continue;
        }
        if (v === '.' || v === '?.') {
          buf = buf.replace(/ +$/, '') + v;
          continue;
        }
        if (v === '...' || v === '!' || v === '~') {
          if (prev && (JS_BINARY_OPS.has(prev.value) || prev.value === ',' || prev.value === ':')) {
            if (!buf.endsWith(' ')) buf += ' ';
          }
          buf += v;
          continue;
        }
        if (v === '++' || v === '--') {
          const isPostfix = prev && ((prev.type === 'word' && !JS_SPACE_AFTER_KEYWORD.has(prev.value)) || prev.value === ')' || prev.value === ']');
          if (isPostfix) {
            buf = buf.replace(/ +$/, '') + v;
          } else {
            if (prev && (JS_BINARY_OPS.has(prev.value) || (prev.type === 'word' && JS_SPACE_AFTER_KEYWORD.has(prev.value)))) {
              if (!buf.endsWith(' ')) buf += ' ';
            }
            buf += v;
          }
          continue;
        }
        if ((v === '+' || v === '-') && isUnaryPlusMinus(prev)) {
          if (prev && (JS_BINARY_OPS.has(prev.value) || prev.value === ',' || prev.value === ':' || prev.value === '?' || (prev.type === 'word' && JS_SPACE_AFTER_KEYWORD.has(prev.value)))) {
            if (!buf.endsWith(' ') && !buf.endsWith('(') && !buf.endsWith('[')) buf += ' ';
          }
          buf += v;
          continue;
        }
        if (JS_BINARY_OPS.has(v)) {
          buf = buf.replace(/ +$/, '') + ' ' + v + ' ';
          continue;
        }
        buf += v;
        continue;
      }

      // string, number, regex, template
      if (buf.length > 0 && !buf.endsWith(' ') && !buf.endsWith('(') && !buf.endsWith('[') && !buf.endsWith('.') && !buf.endsWith('!') && !buf.endsWith('~') && !buf.endsWith('...')) {
        const lastCh = buf.slice(-1);
        if (lastCh !== '-' && lastCh !== '+') {
          buf += ' ';
        } else if (prev && (prev.value === '+' || prev.value === '-')) {
          const prevE = prevSigEntry(i);
          if (prevE && !isUnaryPlusMinus(prevSigToken(prevE.idx))) buf += ' ';
        }
      }
      buf += tok.value;
    }

    if (buf.trim()) flushLine();
    return trimTrailingLines(lines, options.compactBlank !== false);
  }

  function minifyJS(source) {
    const tokens = tokenizeJS(String(source));
    let out = '';
    let prev = null;
    for (const tok of tokens) {
      if (tok.type === 'ws' || tok.type === 'comment' || tok.type === 'linecomment') continue;
      const isIdChar = (s) => /[A-Za-z0-9_$]/.test(s);
      if (prev && out.length > 0) {
        const lastChar = out[out.length - 1];
        const firstChar = tok.value[0];
        if ((isIdChar(lastChar) && isIdChar(firstChar)) ||
            (lastChar === '+' && firstChar === '+') ||
            (lastChar === '-' && firstChar === '-') ||
            (lastChar === '/' && firstChar === '/')) {
          out += ' ';
        }
      }
      out += tok.value;
      prev = tok;
    }
    return out;
  }

  /* =========================================================================
   * JSON FORMATTER, VALIDATOR & MINIFIER
   * ========================================================================= */

  function sortJsonKeysDeep(val) {
    if (Array.isArray(val)) return val.map(sortJsonKeysDeep);
    if (val && typeof val === 'object') {
      const sorted = {};
      for (const k of Object.keys(val).sort((a, b) => a.localeCompare(b))) {
        sorted[k] = sortJsonKeysDeep(val[k]);
      }
      return sorted;
    }
    return val;
  }

  function formatJSON(source, options = {}) {
    const indentStr = getIndentUnit(options);
    const parsed = JSON.parse(String(source));
    const target = options.sortJson ? sortJsonKeysDeep(parsed) : parsed;
    return JSON.stringify(target, null, indentStr);
  }

  function minifyJSON(source, options = {}) {
    const parsed = JSON.parse(String(source));
    const target = options.sortJson ? sortJsonKeysDeep(parsed) : parsed;
    return JSON.stringify(target);
  }

  /* =========================================================================
   * HTML / XML / SVG FORMATTER & MINIFIER
   * ========================================================================= */

  const VOID_HTML_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'keygen', 'link', 'menuitem', 'meta', 'param', 'source', 'track', 'wbr'
  ]);

  const RAW_CONTENT_TAGS = new Set(['pre', 'textarea', 'code']);
  const INLINE_HTML_TAGS = new Set([
    'a', 'abbr', 'b', 'bdi', 'bdo', 'cite', 'data', 'del', 'dfn', 'em', 'i', 'ins', 'kbd', 'label', 'mark', 'q', 'rp', 'rt', 'ruby', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'title', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'button', 'option', 'li', 'td', 'th', 'dt', 'dd', 'summary', 'legend', 'figcaption', 'caption', 'output', 'meter', 'progress'
  ]);

  function tokenizeMarkup(code) {
    const tokens = [];
    let i = 0;
    const n = code.length;

    while (i < n) {
      if (code[i] === '<') {
        // PHP block <?php ... ?> or <?= ... ?>
        if (code.startsWith('<?php', i) || code.startsWith('<?=', i)) {
          const end = code.indexOf('?>', i + 2);
          const stop = end === -1 ? n : end + 2;
          tokens.push({ type: 'php', value: code.slice(i, stop) });
          i = stop;
          continue;
        }
        // XML processing instruction <?...?>
        if (code.startsWith('<?', i)) {
          const end = code.indexOf('?>', i + 2);
          const stop = end === -1 ? n : end + 2;
          tokens.push({ type: 'pi', value: code.slice(i, stop) });
          i = stop;
          continue;
        }
        // Comment <!-- ... -->
        if (code.startsWith('<!--', i)) {
          const end = code.indexOf('-->', i + 4);
          const stop = end === -1 ? n : end + 3;
          tokens.push({ type: 'comment', value: code.slice(i, stop) });
          i = stop;
          continue;
        }
        // CDATA
        if (code.startsWith('<![CDATA[', i)) {
          const end = code.indexOf(']]>', i + 9);
          const stop = end === -1 ? n : end + 3;
          tokens.push({ type: 'cdata', value: code.slice(i, stop) });
          i = stop;
          continue;
        }
        // DOCTYPE
        if (/^<!DOCTYPE\b/i.test(code.slice(i))) {
          const end = code.indexOf('>', i + 9);
          const stop = end === -1 ? n : end + 1;
          tokens.push({ type: 'doctype', value: code.slice(i, stop) });
          i = stop;
          continue;
        }

        // Regular Tag (respect quotes inside attributes)
        let j = i + 1;
        let quote = null;
        while (j < n) {
          const c = code[j];
          if (quote) {
            if (c === quote) quote = null;
          } else {
            if (c === '"' || c === "'") quote = c;
            else if (c === '>') { j++; break; }
          }
          j++;
        }
        const rawTag = code.slice(i, j);
        const isClosing = /^<\s*\//.test(rawTag);
        const nameMatch = /^<\s*\/?\s*([A-Za-z0-9:_-]+)/.exec(rawTag);
        const tagName = nameMatch ? nameMatch[1] : '';
        const lowerName = tagName.toLowerCase();
        const selfClosing = /\/>\s*$/.test(rawTag);

        tokens.push({ type: isClosing ? 'closeTag' : 'openTag', raw: rawTag, name: tagName, lowerName, selfClosing });
        i = j;

        // Capture raw body for <script>, <style>, <pre>, <textarea>, <code>
        if (!isClosing && !selfClosing && (lowerName === 'script' || lowerName === 'style' || RAW_CONTENT_TAGS.has(lowerName))) {
          const closeRegex = new RegExp('<\\/\\s*' + lowerName + '\\s*>', 'i');
          const rest = code.slice(i);
          const match = closeRegex.exec(rest);
          if (match) {
            const rawContent = rest.slice(0, match.index);
            if (rawContent.length > 0) {
              tokens.push({ type: 'rawBody', tag: lowerName, value: rawContent });
            }
            tokens.push({ type: 'closeTag', raw: match[0], name: tagName, lowerName, selfClosing: false });
            i += match.index + match[0].length;
          }
        }
        continue;
      }

      // Text node
      const nextLt = code.indexOf('<', i);
      const stop = nextLt === -1 ? n : nextLt;
      tokens.push({ type: 'text', value: code.slice(i, stop) });
      i = stop;
    }

    return tokens;
  }

  function cleanTagWhitespace(rawTag) {
    // Collapse excess whitespace outside quotes inside <tag ... >
    let out = '';
    let quote = null;
    let inWs = false;
    for (let i = 0; i < rawTag.length; i++) {
      const c = rawTag[i];
      if (quote) {
        out += c;
        if (c === quote) quote = null;
        continue;
      }
      if (c === '"' || c === "'") {
        quote = c;
        inWs = false;
        out += c;
        continue;
      }
      if (/\s/.test(c)) {
        if (!inWs && out.length > 1 && out[out.length - 1] !== '<') {
          out += ' ';
          inWs = true;
        }
        continue;
      }
      inWs = false;
      if (c === '>' && out.endsWith(' ')) {
        out = out.slice(0, -1);
      }
      out += c;
    }
    return out.replace(/\s+\/>$/, ' />').replace(/^<\s+\//, '</');
  }

  function formatMarkup(source, options = {}, isXML = false) {
    const indentStr = getIndentUnit(options);
    const tokens = tokenizeMarkup(String(source));
    const lines = [];
    let level = 0;

    function pad(l) {
      return indentStr.repeat(Math.max(0, l));
    }

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];

      if (tok.type === 'doctype' || tok.type === 'pi' || tok.type === 'cdata' || tok.type === 'comment') {
        lines.push(pad(level) + tok.value.trim());
        continue;
      }

      if (tok.type === 'php') {
        const formattedPhp = formatPHPBlock(tok.value, options, level);
        lines.push(formattedPhp);
        continue;
      }

      if (tok.type === 'text') {
        const cleaned = tok.value.replace(/\s+/g, ' ').trim();
        if (cleaned) {
          lines.push(pad(level) + cleaned);
        }
        continue;
      }

      if (tok.type === 'openTag') {
        const cleanOpen = cleanTagWhitespace(tok.raw);
        const isVoid = !isXML && VOID_HTML_TAGS.has(tok.lowerName);

        // Keep short inline text inside <tag>text</tag> on one line
        const next1 = tokens[i + 1];
        const next2 = tokens[i + 2];

        if (!tok.selfClosing && !isVoid && RAW_CONTENT_TAGS.has(tok.lowerName)) {
          if (next1 && next1.type === 'rawBody' && next2 && next2.type === 'closeTag') {
            if (!next1.value.includes('\n') && next1.value.length < 80) {
              lines.push(pad(level) + cleanOpen + next1.value + cleanTagWhitespace(next2.raw));
            } else {
              lines.push(pad(level) + cleanOpen + next1.value + cleanTagWhitespace(next2.raw));
            }
            i += 2;
            continue;
          }
        }

        // Empty `<tag></tag>` on single line
        if (!tok.selfClosing && !isVoid && next1 && next1.type === 'closeTag' && next1.lowerName === tok.lowerName) {
          lines.push(pad(level) + cleanOpen + cleanTagWhitespace(next1.raw));
          i += 1;
          continue;
        }

        // Short inline `<tag>short text</tag>` on single line
        if (
          !tok.selfClosing &&
          !isVoid &&
          next1 &&
          next1.type === 'text' &&
          next2 &&
          next2.type === 'closeTag' &&
          next2.lowerName === tok.lowerName
        ) {
          const singleText = next1.value.replace(/\s+/g, ' ').trim();
          if (singleText.length <= 72 && (INLINE_HTML_TAGS.has(tok.lowerName) || isXML || singleText.length <= 48)) {
            lines.push(pad(level) + cleanOpen + singleText + cleanTagWhitespace(next2.raw));
            i += 2;
            continue;
          }
        }

        lines.push(pad(level) + cleanOpen);

        if (!tok.selfClosing && !isVoid) {
          if ((tok.lowerName === 'script' || tok.lowerName === 'style') && next1 && next1.type === 'rawBody') {
            const innerRaw = next1.value.trim();
            if (innerRaw) {
              const formattedInner =
                tok.lowerName === 'style'
                  ? formatCSS(innerRaw, options)
                  : formatJS(innerRaw, options);
              for (const innerLine of formattedInner.split('\n')) {
                lines.push(innerLine === '' ? '' : pad(level + 1) + innerLine);
              }
            }
            if (next2 && next2.type === 'closeTag') {
              lines.push(pad(level) + cleanTagWhitespace(next2.raw));
              i += 2;
            } else {
              i += 1;
            }
            continue;
          }
          level++;
        }
        continue;
      }

      if (tok.type === 'closeTag') {
        level = Math.max(0, level - 1);
        lines.push(pad(level) + cleanTagWhitespace(tok.raw));
      }
    }

    return trimTrailingLines(lines, options.compactBlank !== false);
  }

  function minifyMarkup(source) {
    const tokens = tokenizeMarkup(String(source));
    let out = '';
    for (const tok of tokens) {
      if (tok.type === 'comment') continue;
      if (tok.type === 'text') {
        const t = tok.value.replace(/\s+/g, ' ');
        if (t.trim() === '') continue;
        out += t;
        continue;
      }
      if (tok.type === 'rawBody') {
        if (tok.tag === 'style') out += minifyCSS(tok.value);
        else if (tok.tag === 'script') out += minifyJS(tok.value);
        else out += tok.value;
        continue;
      }
      if (tok.type === 'openTag' || tok.type === 'closeTag') {
        out += cleanTagWhitespace(tok.raw);
        continue;
      }
      out += tok.value.trim();
    }
    return out.trim();
  }

  /* =========================================================================
   * PHP FORMATTER (Handles Mixed HTML + <?php ... ?> Blocks)
   * ========================================================================= */

  function formatPHPBlock(phpChunk, options = {}, baseIndentLevel = 0) {
    const indentStr = getIndentUnit(options);
    const openMatch = /^(<\?(?:php|=)?)\s*/i.exec(phpChunk);
    const closeMatch = /\s*(\?>)$/.exec(phpChunk);
    const openTag = openMatch ? openMatch[1] : '<?php';
    const closeTag = closeMatch ? closeMatch[1] : '';

    let inner = phpChunk.slice(openMatch ? openMatch[0].length : 0, closeMatch ? phpChunk.length - closeMatch[0].length : phpChunk.length).trim();
    if (!inner) {
      return indentStr.repeat(baseIndentLevel) + openTag + (closeTag ? ' ' + closeTag : '');
    }

    const normalizedInner = inner.replace(/\r\n?/g, '\n');

    let formattedBody = formatJS(normalizedInner, { ...options, phpMode: true });
    // Restore PHP-specific spacing conventions: `->` tight (`$this->prop`), `::` tight (`Class::method`), `=>` spaced (`'a' => 1`), `$ var` -> `$var`
    formattedBody = formattedBody
      .replace(/\$ +([A-Za-z_])/g, '$$$1')
      .replace(/\s*-\s*>\s*/g, '->')
      .replace(/\s*:\s*:\s*/g, '::')
      .replace(/\s*=\s*>\s*/g, ' => ')
      .replace(/<\s*=/g, '<=')
      .replace(/>\s*=/g, '>=')
      .replace(/\belseif\s*\(/gi, 'elseif (')
      .replace(/\bforeach\s*\(/gi, 'foreach (');

    const isInlineEcho = openTag === '<?=' && !formattedBody.includes('\n');
    if (isInlineEcho && closeTag) {
      return indentStr.repeat(baseIndentLevel) + openTag + ' ' + formattedBody.replace(/;$/, '') + ' ' + closeTag;
    }

    const out = [indentStr.repeat(baseIndentLevel) + openTag];
    const bodyIndent = closeTag ? baseIndentLevel + 1 : baseIndentLevel;
    for (const line of formattedBody.split('\n')) {
      out.push(line === '' ? '' : indentStr.repeat(bodyIndent) + line);
    }
    if (closeTag) {
      out.push(indentStr.repeat(baseIndentLevel) + closeTag);
    }
    return out.join('\n');
  }

  function formatPHP(source, options = {}) {
    const str = String(source);
    // Pure PHP without closing/HTML outside
    if (/^\s*<\?php/i.test(str) && str.indexOf('?>') === -1) {
      return formatPHPBlock(str, options, 0);
    }
    return formatMarkup(str, options, false);
  }

  /* =========================================================================
   * SQL FORMATTER & MINIFIER
   * ========================================================================= */

  const SQL_MAJOR_CLAUSES = [
    'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT OUTER JOIN', 'RIGHT OUTER JOIN',
    'FULL OUTER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'CROSS JOIN', 'JOIN',
    'ON', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET', 'UNION ALL', 'UNION',
    'INTERSECT', 'EXCEPT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
    'CREATE TABLE', 'ALTER TABLE', 'DROP TABLE', 'WITH', 'RETURNING'
  ];

  const SQL_KEYWORDS = new Set([
    'SELECT', 'DISTINCT', 'ALL', 'TOP', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL',
    'LIKE', 'ILIKE', 'BETWEEN', 'EXISTS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'AS', 'ON',
    'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'GROUP', 'BY', 'HAVING',
    'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'UNION', 'INTERSECT', 'EXCEPT', 'INSERT', 'INTO',
    'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'ALTER', 'DROP', 'PRIMARY', 'KEY',
    'FOREIGN', 'REFERENCES', 'DEFAULT', 'CONSTRAINT', 'INDEX', 'VIEW', 'IF', 'WITH', 'RETURNING',
    'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'CAST', 'TRUE', 'FALSE'
  ]);

  function tokenizeSQL(code) {
    const tokens = [];
    let i = 0;
    const n = code.length;
    while (i < n) {
      const ch = code[i];
      if (/\s/.test(ch)) {
        let j = i + 1;
        while (j < n && /\s/.test(code[j])) j++;
        tokens.push({ type: 'ws', value: code.slice(i, j) });
        i = j;
        continue;
      }
      if (ch === '-' && code[i + 1] === '-') {
        const end = code.indexOf('\n', i + 2);
        const stop = end === -1 ? n : end;
        tokens.push({ type: 'comment', value: code.slice(i, stop) });
        i = stop;
        continue;
      }
      if (ch === '/' && code[i + 1] === '*') {
        const end = code.indexOf('*/', i + 2);
        const stop = end === -1 ? n : end + 2;
        tokens.push({ type: 'comment', value: code.slice(i, stop) });
        i = stop;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') {
        let j = i + 1;
        while (j < n) {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === ch) {
            if (code[j + 1] === ch) { j += 2; continue; }
            j++;
            break;
          }
          j++;
        }
        tokens.push({ type: 'string', value: code.slice(i, j) });
        i = j;
        continue;
      }
      if (ch === '[') {
        const end = code.indexOf(']', i + 1);
        const stop = end === -1 ? n : end + 1;
        tokens.push({ type: 'ident', value: code.slice(i, stop) });
        i = stop;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_$]/.test(code[j])) j++;
        tokens.push({ type: 'word', value: code.slice(i, j) });
        i = j;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9.]/.test(code[j])) j++;
        tokens.push({ type: 'number', value: code.slice(i, j) });
        i = j;
        continue;
      }
      const two = code.slice(i, i + 2);
      if (['<>', '<=', '>=', '!=', '||', '::'].includes(two)) {
        tokens.push({ type: 'op', value: two });
        i += 2;
        continue;
      }
      tokens.push({ type: 'punct', value: ch });
      i++;
    }
    return tokens;
  }

  function formatSQL(source, options = {}) {
    const indentStr = getIndentUnit(options);
    const keywordCase = options.keywordCase || 'smart';
    const raw = tokenizeSQL(String(source)).filter((t) => t.type !== 'ws');
    if (raw.length === 0) return '';

    const tokens = raw.map((t) => {
      if (t.type === 'word' && SQL_KEYWORDS.has(t.value.toUpperCase())) {
        if (keywordCase === 'preserve') return { ...t, upper: t.value.toUpperCase(), isKw: true };
        return { ...t, value: t.value.toUpperCase(), upper: t.value.toUpperCase(), isKw: true };
      }
      return { ...t, upper: t.value.toUpperCase(), isKw: false };
    });

    const lines = [];
    let buf = '';
    let parenDepth = 0;
    const subqueryDepths = [];
    let inSelectList = false;
    let extraIndent = 0;

    function baseIndent() {
      return subqueryDepths.length;
    }

    function flush(overrideExtra = null) {
      const t = buf.trim();
      const ex = overrideExtra !== null ? overrideExtra : extraIndent;
      if (t) lines.push(indentStr.repeat(baseIndent() + ex) + t);
      buf = '';
    }

    function matchMajorClause(idx) {
      const w1 = tokens[idx] && tokens[idx].upper;
      const w2 = tokens[idx + 1] && tokens[idx + 1].upper;
      const w3 = tokens[idx + 2] && tokens[idx + 2].upper;
      if (w1 && w2 && w3) {
        const three = `${w1} ${w2} ${w3}`;
        if (SQL_MAJOR_CLAUSES.includes(three)) return { text: `${tokens[idx].value} ${tokens[idx + 1].value} ${tokens[idx + 2].value}`, upper: three, len: 3 };
      }
      if (w1 && w2) {
        const two = `${w1} ${w2}`;
        if (SQL_MAJOR_CLAUSES.includes(two)) return { text: `${tokens[idx].value} ${tokens[idx + 1].value}`, upper: two, len: 2 };
      }
      if (w1 && SQL_MAJOR_CLAUSES.includes(w1)) {
        return { text: tokens[idx].value, upper: w1, len: 1 };
      }
      return null;
    }

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const prev = i > 0 ? tokens[i - 1] : null;
      const next = i + 1 < tokens.length ? tokens[i + 1] : null;

      if (tok.type === 'comment') {
        if (buf.trim()) flush(inSelectList ? 1 : null);
        lines.push(indentStr.repeat(baseIndent()) + tok.value);
        continue;
      }

      const clause = matchMajorClause(i);
      if (clause) {
        if (buf.trim()) flush(inSelectList ? 1 : null);
        extraIndent = 0;
        inSelectList = clause.upper === 'SELECT';
        if (inSelectList) {
          lines.push(indentStr.repeat(baseIndent()) + clause.text);
        } else {
          buf = clause.text;
        }
        i += clause.len - 1;
        continue;
      }

      if ((tok.upper === 'AND' || tok.upper === 'OR') && !(tok.upper === 'AND' && /\bBETWEEN\b/i.test(buf))) {
        if (buf.trim()) flush(inSelectList ? 1 : null);
        extraIndent = 1;
        buf = tok.value;
        continue;
      }

      if (tok.value === '(') {
        parenDepth++;
        const isSubquery = next && next.upper === 'SELECT';
        if (isSubquery) {
          buf = buf.replace(/ +$/, '') + ' (';
          flush();
          extraIndent = 0;
          subqueryDepths.push(parenDepth);
          inSelectList = false;
        } else {
          const isFuncCall = prev && prev.type === 'word' && !['IN', 'VALUES', 'AND', 'OR', 'ON', 'SET'].includes(prev.upper);
          buf = buf.replace(/ +$/, '') + (isFuncCall ? '(' : ' (');
        }
        continue;
      }

      if (tok.value === ')') {
        const closingSub = subqueryDepths.length > 0 && subqueryDepths[subqueryDepths.length - 1] === parenDepth;
        if (closingSub) {
          if (buf.trim()) flush(inSelectList ? 1 : null);
          extraIndent = 0;
          subqueryDepths.pop();
          inSelectList = false;
          buf = ')';
        } else {
          buf = buf.replace(/ +$/, '') + ')';
        }
        if (parenDepth > 0) parenDepth--;
        continue;
      }

      if (tok.value === ',') {
        buf = buf.replace(/ +$/, '') + ',';
        if (inSelectList && parenDepth === (subqueryDepths[subqueryDepths.length - 1] || 0)) {
          flush(1);
        } else {
          buf += ' ';
        }
        continue;
      }

      if (tok.value === ';') {
        buf = buf.replace(/ +$/, '') + ';';
        flush(inSelectList ? 1 : null);
        extraIndent = 0;
        inSelectList = false;
        lines.push('');
        continue;
      }

      if (tok.value === '.') {
        buf = buf.replace(/ +$/, '') + '.';
        continue;
      }

      if (buf.length > 0 && !buf.endsWith(' ') && !buf.endsWith('(') && !buf.endsWith('.')) {
        buf += ' ';
      }
      buf += tok.value;
    }

    if (buf.trim()) flush(inSelectList ? 1 : null);
    return trimTrailingLines(lines, options.compactBlank !== false);
  }

  function minifySQL(source) {
    const tokens = tokenizeSQL(String(source));
    let out = '';
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.type === 'comment') continue;
      if (tok.type === 'ws') {
        const prev = tokens[i - 1];
        const next = tokens[i + 1];
        if (!prev || !next) continue;
        if ('(),.;'.includes(prev.value) || '(),.;'.includes(next.value)) continue;
        if (!out.endsWith(' ')) out += ' ';
        continue;
      }
      out += tok.value;
    }
    return out.trim();
  }

  /* =========================================================================
   * PYTHON FORMATTER (Indentation-Safe PEP 8 Style Whitespace Cleaner)
   * ========================================================================= */

  function formatPythonLineCode(codePart) {
    // Tokenize single line preserving strings
    const tokens = [];
    let i = 0;
    const n = codePart.length;
    while (i < n) {
      const ch = codePart[i];
      if (/\s/.test(ch)) {
        let j = i + 1;
        while (j < n && /\s/.test(codePart[j])) j++;
        tokens.push({ type: 'ws', value: codePart.slice(i, j) });
        i = j;
        continue;
      }
      if (ch === '#') {
        tokens.push({ type: 'comment', value: codePart.slice(i) });
        break;
      }
      // String prefixes f/r/b/u
      if (/[fFrRbBuU]/.test(ch) && (codePart[i + 1] === '"' || codePart[i + 1] === "'")) {
        const q = codePart[i + 1];
        let j = i + 2;
        while (j < n) {
          if (codePart[j] === '\\') { j += 2; continue; }
          if (codePart[j] === q) { j++; break; }
          j++;
        }
        tokens.push({ type: 'string', value: codePart.slice(i, j) });
        i = j;
        continue;
      }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < n) {
          if (codePart[j] === '\\') { j += 2; continue; }
          if (codePart[j] === ch) { j++; break; }
          j++;
        }
        tokens.push({ type: 'string', value: codePart.slice(i, j) });
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(codePart[j])) j++;
        tokens.push({ type: 'word', value: codePart.slice(i, j) });
        i = j;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9._eExXbBoOjJ]/.test(codePart[j])) j++;
        tokens.push({ type: 'number', value: codePart.slice(i, j) });
        i = j;
        continue;
      }
      const three = codePart.slice(i, i + 3);
      if (['**=', '//=', '>>=', '<<='].includes(three)) {
        tokens.push({ type: 'op', value: three });
        i += 3;
        continue;
      }
      const two = codePart.slice(i, i + 2);
      if (['==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '**', '//', '->', ':=', '<<', '>>'].includes(two)) {
        tokens.push({ type: 'op', value: two });
        i += 2;
        continue;
      }
      tokens.push({ type: 'punct', value: ch });
      i++;
    }

    const sig = tokens.filter((t) => t.type !== 'ws');
    let out = '';
    let parenDepth = 0;
    let bracketDepth = 0;
    const binOps = new Set(['=', '==', '!=', '<=', '>=', '<', '>', '+=', '-=', '*=', '/=', '%=', '//=', '**=', '->', ':=', '+', '-', '*', '/', '//', '%', '**']);

    for (let idx = 0; idx < sig.length; idx++) {
      const curr = sig[idx];
      const prev = idx > 0 ? sig[idx - 1] : null;
      const next = idx + 1 < sig.length ? sig[idx + 1] : null;

      if (curr.type === 'comment') {
        out += (out ? '  ' : '') + curr.value;
        continue;
      }
      if (curr.value === '(' || curr.value === '[' || curr.value === '{') {
        if (curr.value === '(') parenDepth++;
        if (curr.value === '[') bracketDepth++;
        if (prev && ((prev.type === 'op' && binOps.has(prev.value)) || (prev.type === 'word' && ['if', 'elif', 'while', 'for', 'in', 'not', 'and', 'or', 'return', 'yield', 'assert', 'with'].includes(prev.value)) || prev.value === ',' || prev.value === ':')) {
          out += ' ' + curr.value;
        } else {
          out += curr.value;
        }
        continue;
      }
      if (curr.value === ')' || curr.value === ']' || curr.value === '}') {
        if (curr.value === ')' && parenDepth > 0) parenDepth--;
        if (curr.value === ']' && bracketDepth > 0) bracketDepth--;
        out += curr.value;
        continue;
      }
      if (curr.value === ',') {
        out += ',';
        continue;
      }
      if (curr.value === '.') {
        out += '.';
        continue;
      }
      if (curr.value === ':') {
        if (bracketDepth > 0) {
          out += ':'; // slice `[1:3]`
        } else {
          out += ':';
        }
        continue;
      }
      if (curr.value === '=' && parenDepth > 0 && prev && prev.type === 'word') {
        // Keyword argument / default parameter: `foo(a=1)` (PEP 8)
        out += '=';
        continue;
      }
      if (curr.type === 'op' && (curr.value === '-' || curr.value === '+')) {
        const isUnary = !prev || prev.type === 'op' || prev.value === '(' || prev.value === '[' || prev.value === ',' || prev.value === ':' || (prev.type === 'word' && ['return', 'if', 'elif', 'while', 'and', 'or', 'not', 'in', 'is'].includes(prev.value));
        if (isUnary) {
          if (prev && (prev.type === 'op' || prev.value === ',' || prev.value === ':' || prev.type === 'word')) out += ' ';
          out += curr.value;
          continue;
        }
      }
      if (prev && prev.value === '=' && parenDepth > 0) {
        out += curr.value;
        continue;
      }
      if (prev && (prev.value === '(' || prev.value === '[' || prev.value === '{' || prev.value === '.' || prev.value === '@')) {
        out += curr.value;
        continue;
      }
      if (prev && (prev.value === '-' || prev.value === '+')) {
        const prevPrev = idx > 1 ? sig[idx - 2] : null;
        const wasUnary = !prevPrev || prevPrev.type === 'op' || prevPrev.value === '(' || prevPrev.value === '[' || prevPrev.value === ',' || prevPrev.value === ':' || prevPrev.type === 'word';
        if (wasUnary) {
          out += curr.value;
          continue;
        }
      }
      if (prev && prev.value === ':' && bracketDepth > 0) {
        out += curr.value;
        continue;
      }
      if (curr.type === 'op' || (prev && prev.type === 'op') || prev) {
        out += ' ' + curr.value;
        continue;
      }
      out += curr.value;
    }

    return out;
  }

  function formatPython(source, options = {}) {
    const indentStr = getIndentUnit(options);
    const lines = String(source).replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let inTripleQuote = null;
    let detectedUnit = null;

    // Infer original space indentation unit (2 or 4)
    for (const raw of lines) {
      const m = /^( +)\S/.exec(raw);
      if (m && m[1].length >= 2) {
        detectedUnit = detectedUnit ? Math.min(detectedUnit, m[1].length) : m[1].length;
      }
    }
    if (!detectedUnit) detectedUnit = 4;

    for (const raw of lines) {
      if (inTripleQuote) {
        out.push(raw.replace(/[ \t]+$/g, ''));
        if (raw.includes(inTripleQuote)) inTripleQuote = null;
        continue;
      }

      const trimmed = raw.trim();
      if (!trimmed) {
        out.push('');
        continue;
      }

      // Compute normalized leading indentation
      const leadingMatch = /^([ \t]*)/.exec(raw);
      const leading = leadingMatch ? leadingMatch[1] : '';
      let level = 0;
      if (leading.includes('\t')) {
        level = leading.replace(/ {4}/g, '\t').length;
      } else {
        level = Math.round(leading.length / detectedUnit);
      }

      // Detect triple-quoted multi-line strings (rough safe guard)
      const tqMatch = /("""|''')/.exec(trimmed);
      if (tqMatch) {
        const q = tqMatch[1];
        const firstIdx = trimmed.indexOf(q);
        const secondIdx = trimmed.indexOf(q, firstIdx + 3);
        if (secondIdx === -1) {
          inTripleQuote = q;
          out.push(indentStr.repeat(level) + trimmed);
          continue;
        }
        // Single-line triple quote: leave untouched
        out.push(indentStr.repeat(level) + trimmed);
        continue;
      }

      // Top-level blank line spacing before `def` / `class`
      if (level === 0 && /^(def|async def|class)\b/.test(trimmed) && out.length > 0 && out[out.length - 1] !== '') {
        if (!/^(@|#|def|class)/.test(out[out.length - 1].trim())) {
          out.push('');
        }
      }

      out.push(indentStr.repeat(level) + formatPythonLineCode(trimmed));
    }

    return trimTrailingLines(out, options.compactBlank !== false);
  }

  /* =========================================================================
   * LINE DIFF ENGINE (LCS)
   * ========================================================================= */

  function computeLineDiff(beforeText, afterText) {
    const a = String(beforeText).replace(/\r\n?/g, '\n').split('\n');
    const b = String(afterText).replace(/\r\n?/g, '\n').split('\n');

    // Guard for huge files
    if (a.length * b.length > 120000) {
      const res = [];
      const maxLen = Math.max(a.length, b.length);
      for (let i = 0; i < maxLen; i++) {
        if (i < a.length && i < b.length && a[i] === b[i]) {
          res.push({ type: 'same', line: a[i], ln: i + 1 });
        } else {
          if (i < a.length) res.push({ type: 'del', line: a[i], ln: i + 1 });
          if (i < b.length) res.push({ type: 'add', line: b[i], ln: i + 1 });
        }
      }
      return res;
    }

    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));

    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }

    const ops = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        ops.push({ type: 'same', line: b[j], ln: j + 1 });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        ops.push({ type: 'del', line: a[i], ln: i + 1 });
        i++;
      } else {
        ops.push({ type: 'add', line: b[j], ln: j + 1 });
        j++;
      }
    }
    while (i < m) {
      ops.push({ type: 'del', line: a[i], ln: i + 1 });
      i++;
    }
    while (j < n) {
      ops.push({ type: 'add', line: b[j], ln: j + 1 });
      j++;
    }

    return ops;
  }

  /* =========================================================================
   * UNIFIED DISPATCHER & DIAGNOSTICS
   * ========================================================================= */

  function formatCode(lang, source, options = {}) {
    const indentStr = getIndentUnit(options);
    const opts = { ...options, indentStr };

    switch (lang) {
      case 'vb6':
        return vb6Formatter.format(source, opts);
      case 'html':
        return formatMarkup(source, opts, false);
      case 'xml':
        return formatMarkup(source, opts, true);
      case 'css':
        return formatCSS(source, opts);
      case 'js':
        return formatJS(source, opts);
      case 'json':
        return formatJSON(source, opts);
      case 'php':
        return formatPHP(source, opts);
      case 'sql':
        return formatSQL(source, opts);
      case 'python':
        return formatPython(source, opts);
      default:
        return formatJS(source, opts);
    }
  }

  function minifyCode(lang, source, options = {}) {
    switch (lang) {
      case 'html':
      case 'xml':
        return minifyMarkup(source);
      case 'css':
        return minifyCSS(source);
      case 'js':
        return minifyJS(source);
      case 'json':
        return minifyJSON(source, options);
      case 'sql':
        return minifySQL(source);
      default:
        // For VB6 / Python / PHP where newlines are semantic, compact extra blank lines & spaces safely
        return String(source)
          .replace(/\r\n?/g, '\n')
          .split('\n')
          .map((l) => l.trimEnd())
          .filter((l) => l.trim().length > 0)
          .join('\n');
    }
  }

  function validateCode(lang, source) {
    const text = String(source || '');
    if (!text.trim()) return null;

    if (lang === 'json') {
      try {
        JSON.parse(text);
        return { level: 'ok', message: 'Valid JSON' };
      } catch (err) {
        return { level: 'error', message: err.message };
      }
    }

    if (lang === 'js' || lang === 'css' || lang === 'php') {
      const tokens = lang === 'css' ? tokenizeCSS(text) : tokenizeJS(text);
      const stack = [];
      const pairs = { '(': ')', '[': ']', '{': '}' };
      const closers = { ')': '(', ']': '[', '}': '{' };
      for (const tok of tokens) {
        if (tok.type !== 'punct') continue;
        if (pairs[tok.value]) stack.push(tok.value);
        else if (closers[tok.value]) {
          if (stack.length === 0 || stack[stack.length - 1] !== closers[tok.value]) {
            return { level: 'warn', message: `Unmatched "${tok.value}"` };
          }
          stack.pop();
        }
      }
      if (stack.length > 0) {
        return { level: 'warn', message: `Unclosed "${stack[stack.length - 1]}"` };
      }
      return { level: 'ok', message: 'Syntax Balanced' };
    }

    if (lang === 'vb6') {
      // Quick balance check for VB6 block openers/closers
      const lines = text.replace(/\r\n?/g, '\n').split('\n');
      let procBalance = 0;
      let ifBalance = 0;
      for (const raw of lines) {
        const clean = raw.replace(/'.*$/, '').trim();
        if (!clean || /^rem\b/i.test(clean)) continue;
        if (/^(?:(?:Private|Public|Friend|Static)\s+)?(?:Sub|Function|Property)\b/i.test(clean) && !/^\s*(?:Declare|Exit)\b/i.test(clean)) procBalance++;
        else if (/^End\s+(?:Sub|Function|Property)\b/i.test(clean)) procBalance--;
        else if (/^If\b.*\bThen\s*$/i.test(clean)) ifBalance++;
        else if (/^End\s+If\b/i.test(clean)) ifBalance--;
      }
      if (procBalance !== 0 || ifBalance !== 0) {
        return { level: 'warn', message: procBalance !== 0 ? 'Unclosed Sub/Function' : 'Unclosed If block' };
      }
      return { level: 'ok', message: 'VB6 Valid' };
    }

    return null;
  }

  return {
    formatCode,
    minifyCode,
    validateCode,
    computeLineDiff,
    formatVB6: vb6Formatter.format,
    formatCSS,
    minifyCSS,
    formatJS,
    minifyJS,
    formatJSON,
    minifyJSON,
    formatHTML: (src, opts) => formatMarkup(src, opts, false),
    formatXML: (src, opts) => formatMarkup(src, opts, true),
    minifyHTML: minifyMarkup,
    formatPHP,
    formatSQL,
    minifySQL,
    formatPython
  };
});
