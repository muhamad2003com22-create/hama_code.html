(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CodeRekHighlighter = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function span(cls, text) {
    return `<span class="tok-${cls}">${escapeHtml(text)}</span>`;
  }

  /* =========================================================================
   * LANGUAGE AUTO-DETECTOR
   * ========================================================================= */

  const EXT_MAP = {
    vb: 'vb6', bas: 'vb6', cls: 'vb6', frm: 'vb6', vbs: 'vb6',
    html: 'html', htm: 'html',
    js: 'js', mjs: 'js', cjs: 'js', jsx: 'js', ts: 'js', tsx: 'js',
    css: 'css', scss: 'css', less: 'css',
    json: 'json',
    php: 'php', phtml: 'php',
    sql: 'sql',
    py: 'python',
    xml: 'xml', svg: 'xml', xaml: 'xml', csproj: 'xml', config: 'xml'
  };

  function detectLanguage(code, filename) {
    if (filename && filename.includes('.')) {
      const ext = filename.split('.').pop().toLowerCase();
      if (EXT_MAP[ext]) return EXT_MAP[ext];
    }

    const text = String(code || '').trim();
    if (!text) return 'vb6';

    // 1. PHP
    if (/<\?(php|=)/i.test(text)) return 'php';

    // 2. Valid JSON
    if ((text.startsWith('{') || text.startsWith('['))) {
      try {
        JSON.parse(text);
        return 'json';
      } catch (_) {
        // Might still be malformed JSON vs JS object
        if (/^\s*[\[{]\s*"[^"]+"\s*:/.test(text) && !/\b(const|let|var|function|return)\b/.test(text)) {
          return 'json';
        }
      }
    }

    // 3. VB6 strong signatures
    let vb6Score = 0;
    if (/^\s*VERSION\s+\d+\.\d+/im.test(text)) vb6Score += 5;
    if (/^\s*Begin\s+VB\./im.test(text)) vb6Score += 5;
    if (/^\s*Attribute\s+VB_/im.test(text)) vb6Score += 5;
    if (/^\s*Option\s+Explicit\b/im.test(text)) vb6Score += 4;
    if (/^\s*Module\s+[A-Za-z_]\w*/im.test(text) || /\bEnd\s+Module\b/i.test(text)) vb6Score += 5;
    if (/\bConsole\.Write(?:Line)?\s*\(/i.test(text) && !/;/.test(text)) vb6Score += 3;
    if (/\b(?:Private|Public|Friend|Static)?\s*(?:Sub|Function|Property)\s+[A-Za-z_]\w*\s*\(/i.test(text)) vb6Score += 3;
    if (/\bEnd\s+(?:Sub|Function|Property|If|Select|With|Type|Enum|Module)\b/i.test(text)) vb6Score += 4;
    if (/\bDim\s+[A-Za-z_]\w*\s+As\s+(?:String|Integer|Long|Boolean|Double|Variant|Object|Byte|Date|Currency)\b/i.test(text)) vb6Score += 4;
    if (/\b(?:Select\s+Case|MsgBox|DoEvents|vbCrLf|On\s+Error\s+(?:GoTo|Resume))\b/i.test(text)) vb6Score += 3;
    if (/\bIf\b[^\n]+\bThen\b/i.test(text) && !/[{}]/.test(text)) vb6Score += 2;
    if (vb6Score >= 4) return 'vb6';

    // 4. XML declaration takes precedence over tag-name heuristics
    if (/^\s*<\?xml\b/i.test(text)) {
      return 'xml';
    }

    // 5. HTML / XML / SVG
    if (
      /<!DOCTYPE\s+html/i.test(text) ||
      /<(?:html|head|body|div|span|p|a|script|style|section|article|aside|main|nav|header|footer|hgroup|button|input|form|label|select|textarea|fieldset|legend|ul|ol|li|dl|dt|dd|table|thead|tbody|tfoot|tr|td|th|img|picture|video|audio|canvas|iframe|details|summary|dialog|figure|figcaption|blockquote|strong|br|hr|h[1-6])\b[^>]*>/i.test(text)
    ) {
      return 'html';
    }
    if (/<(?:svg|[A-Za-z_][\w:-]*)\b[^>]*>[\s\S]*<\/\s*[A-Za-z_][\w:-]*\s*>/i.test(text)) {
      return 'xml';
    }

    // 5. SQL
    let sqlScore = 0;
    if (/\bSELECT\b[\s\S]+\bFROM\b/i.test(text)) sqlScore += 4;
    if (/\b(?:INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE)\b/i.test(text)) sqlScore += 4;
    if (/\b(?:INNER|LEFT|RIGHT|FULL|CROSS)\s+JOIN\b/i.test(text)) sqlScore += 3;
    if (/\b(?:GROUP\s+BY|ORDER\s+BY|HAVING)\b/i.test(text)) sqlScore += 2;
    if (sqlScore >= 4 && !/[{}]/.test(text)) return 'sql';

    // 6. Python
    let pyScore = 0;
    if (/^\s*(?:async\s+)?def\s+[A-Za-z_]\w*\s*\([^)]*\)\s*(?:->\s*[\w\[\], ]+)?\s*:/m.test(text)) pyScore += 4;
    if (/^\s*class\s+[A-Za-z_]\w*(?:\([^)]*\))?\s*:/m.test(text)) pyScore += 3;
    if (/^\s*(?:from\s+\S+\s+import|import\s+\S+)/m.test(text) && !/;/.test(text)) pyScore += 3;
    if (/^\s*elif\b.*:/m.test(text)) pyScore += 3;
    if (/^\s*if\s+__name__\s*==\s*['"]__main__['"]\s*:/m.test(text)) pyScore += 5;
    const hasJsBlockSyntax = /\)\s*\{|^\s*\}\s*;?$/m.test(text) || /\b(?:function|const|let|var)\b/.test(text);
    if (pyScore >= 4 && !hasJsBlockSyntax) return 'python';

    // 7. CSS vs JS
    const hasJsTokens = /\b(?:const|let|var|function|return|await|async|import|export|class|console|document|window)\b|=>/.test(text);
    const hasCssTokens = /(?:@media|@keyframes|@import|@supports|@root|:root|\b(?:display|color|background|background-color|margin|padding|border-radius|font-size|flex|grid-template|align-items|justify-content)\s*:)/i.test(text);
    if (hasCssTokens && !hasJsTokens) return 'css';
    if (hasJsTokens) return 'js';
    if (/[.#]?[a-zA-Z_-][\w-]*\s*\{[^}]*:[^{};]+;/.test(text)) return 'css';

    // Early starter-prefix detection while typing first line in Auto mode
    if (/^\s*(?:msgb|msgbox|option\s+|dim\s+|private\s+(?:sub|func)|public\s+(?:sub|func)|select\s+case|debug\.print)\b/i.test(text) || /^msgb$/i.test(text)) {
      return 'vb6';
    }
    if (/^\s*<[a-z!]/i.test(text)) return 'html';
    if (/^\s*(?:select|insert|update|delete|create\s+table)\b/i.test(text)) return 'sql';
    if (/^\s*(?:def\s+|print\()/i.test(text) && !/;/.test(text)) return 'python';

    return 'js';
  }

  /* =========================================================================
   * HIGHLIGHTERS (Exact Character-Preserving)
   * ========================================================================= */

  const VB6_KW_SET = new Set([
    'private', 'public', 'friend', 'static', 'global', 'dim', 'redim', 'preserve', 'const',
    'declare', 'lib', 'alias', 'as', 'new', 'withevents', 'optional', 'byval', 'byref', 'paramarray',
    'module', 'class', 'sub', 'function', 'property', 'get', 'let', 'set', 'end', 'type', 'enum', 'with',
    'option', 'explicit', 'base', 'compare', 'attribute', 'begin', 'beginproperty', 'endproperty',
    'implements', 'event', 'raiseevent', 'call', 'me', 'true', 'false', 'nothing', 'null', 'empty', 'console'
  ]);

  const VB6_CTRL_SET = new Set([
    'if', 'then', 'elseif', 'else', 'select', 'case', 'for', 'each', 'in', 'to', 'step', 'next',
    'do', 'while', 'until', 'loop', 'wend', 'exit', 'on', 'error', 'goto', 'gosub', 'return', 'resume', 'stop'
  ]);

  const VB6_TYPE_SET = new Set([
    'boolean', 'byte', 'integer', 'long', 'single', 'double', 'currency', 'decimal', 'date',
    'string', 'object', 'variant', 'any', 'and', 'or', 'not', 'xor', 'eqv', 'imp', 'mod', 'is', 'like', 'typeof'
  ]);

  function highlightVB6(code) {
    let out = '';
    let i = 0;
    const n = code.length;

    while (i < n) {
      const ch = code[i];

      if (ch === '\n' || ch === '\r' || ch === ' ' || ch === '\t') {
        out += ch;
        i++;
        continue;
      }

      // Comment '
      if (ch === "'") {
        let j = i;
        while (j < n && code[j] !== '\n') j++;
        out += span('comment', code.slice(i, j));
        i = j;
        continue;
      }

      // String "..."
      if (ch === '"') {
        let j = i + 1;
        while (j < n && code[j] !== '\n') {
          if (code[j] === '"') {
            if (code[j + 1] === '"') { j += 2; continue; }
            j++;
            break;
          }
          j++;
        }
        out += span('string', code.slice(i, j));
        i = j;
        continue;
      }

      // Preprocessor #If / Date #...#
      if (ch === '#') {
        const rest = code.slice(i);
        const pre = /^#(If|ElseIf|Else|End|Const)\b/i.exec(rest);
        if (pre) {
          out += span('control', pre[0]);
          i += pre[0].length;
          continue;
        }
        const closeHash = code.indexOf('#', i + 1);
        if (closeHash !== -1 && closeHash - i <= 35 && !code.slice(i + 1, closeHash).includes('\n')) {
          out += span('number', code.slice(i, closeHash + 1));
          i = closeHash + 1;
          continue;
        }
      }

      // Hex &H / &O
      if (ch === '&' && (code[i + 1] === 'H' || code[i + 1] === 'h' || code[i + 1] === 'O' || code[i + 1] === 'o')) {
        let j = i + 2;
        while (j < n && /[0-9A-Fa-f&]/.test(code[j])) j++;
        out += span('number', code.slice(i, j));
        i = j;
        continue;
      }

      // Words
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        const word = code.slice(i, j);
        const lower = word.toLowerCase();
        if (lower === 'rem' && (i === 0 || /[\s:]/.test(code[i - 1])) && (j === n || /\s/.test(code[j]))) {
          let k = j;
          while (k < n && code[k] !== '\n') k++;
          out += span('comment', code.slice(i, k));
          i = k;
          continue;
        }
        if (VB6_CTRL_SET.has(lower)) out += span('control', word);
        else if (VB6_KW_SET.has(lower)) out += span('keyword', word);
        else if (VB6_TYPE_SET.has(lower)) out += span('type', word);
        else if (code[j] === '(') out += span('function', word);
        else out += escapeHtml(word);
        i = j;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9.eEdD]/.test(code[j])) j++;
        out += span('number', code.slice(i, j));
        i = j;
        continue;
      }

      if ('=<>+-*/\\^&'.includes(ch)) {
        out += span('operator', ch);
        i++;
        continue;
      }

      out += span('punct', ch);
      i++;
    }

    return out;
  }

  const JS_KW = new Set([
    'const', 'let', 'var', 'function', 'class', 'extends', 'implements', 'interface', 'type', 'enum',
    'async', 'static', 'public', 'private', 'protected', 'readonly', 'new', 'this', 'super',
    'true', 'false', 'null', 'undefined', 'NaN', 'Infinity', 'void', 'typeof', 'instanceof', 'delete', 'in', 'of'
  ]);
  const JS_CTRL = new Set([
    'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
    'return', 'throw', 'try', 'catch', 'finally', 'await', 'yield', 'import', 'export', 'from', 'as'
  ]);

  function highlightCStyle(code, options = {}) {
    let out = '';
    let i = 0;
    const n = code.length;
    const kwSet = options.kwSet || JS_KW;
    const ctrlSet = options.ctrlSet || JS_CTRL;
    const hashComment = Boolean(options.hashComment);

    while (i < n) {
      const ch = code[i];

      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
        out += ch;
        i++;
        continue;
      }

      if (ch === '/' && code[i + 1] === '/') {
        let j = i;
        while (j < n && code[j] !== '\n') j++;
        out += span('comment', code.slice(i, j));
        i = j;
        continue;
      }

      if (hashComment && ch === '#') {
        let j = i;
        while (j < n && code[j] !== '\n') j++;
        out += span('comment', code.slice(i, j));
        i = j;
        continue;
      }

      if (ch === '/' && code[i + 1] === '*') {
        const end = code.indexOf('*/', i + 2);
        const stop = end === -1 ? n : end + 2;
        out += span('comment', code.slice(i, stop));
        i = stop;
        continue;
      }

      if (ch === '"' || ch === "'" || ch === '`') {
        let j = i + 1;
        while (j < n) {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === ch) { j++; break; }
          j++;
        }
        out += span('string', code.slice(i, j));
        i = j;
        continue;
      }

      // PHP variable `$foo`
      if (ch === '$' && /[A-Za-z_]/.test(code[i + 1] || '')) {
        let j = i + 2;
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        out += span('var', code.slice(i, j));
        i = j;
        continue;
      }

      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        const word = code.slice(i, j);
        const cmp = options.caseInsensitive ? word.toLowerCase() : word;
        if (ctrlSet.has(cmp)) out += span('control', word);
        else if (kwSet.has(cmp)) out += span('keyword', word);
        else if (code[j] === '(') out += span('function', word);
        else if (/^[A-Z]/.test(word) && !options.caseInsensitive) out += span('type', word);
        else out += escapeHtml(word);
        i = j;
        continue;
      }

      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9.xXbBoOa-fA-FeE_n]/.test(code[j])) j++;
        out += span('number', code.slice(i, j));
        i = j;
        continue;
      }

      if ('=+-*/%<>!&|?:~^'.includes(ch)) {
        out += span('operator', ch);
        i++;
        continue;
      }

      out += span('punct', ch);
      i++;
    }

    return out;
  }

  function highlightJSON(code) {
    let out = '';
    let i = 0;
    const n = code.length;
    while (i < n) {
      const ch = code[i];
      if (ch === '"') {
        let j = i + 1;
        while (j < n) {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === '"') { j++; break; }
          j++;
        }
        // Check if followed by whitespace + `:` -> key vs value
        let k = j;
        while (k < n && (code[k] === ' ' || code[k] === '\t')) k++;
        const isKey = code[k] === ':';
        out += span(isKey ? 'prop' : 'string', code.slice(i, j));
        i = j;
        continue;
      }
      if (ch === '-' || /[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9.eE+-]/.test(code[j])) j++;
        out += span('number', code.slice(i, j));
        i = j;
        continue;
      }
      if (/[a-z]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[a-z]/.test(code[j])) j++;
        const w = code.slice(i, j);
        if (w === 'true' || w === 'false' || w === 'null') out += span('keyword', w);
        else out += escapeHtml(w);
        i = j;
        continue;
      }
      if ('{}[]:,'.includes(ch)) {
        out += span('punct', ch);
        i++;
        continue;
      }
      out += escapeHtml(ch);
      i++;
    }
    return out;
  }

  function highlightCSS(code) {
    let out = '';
    let i = 0;
    const n = code.length;
    let braceDepth = 0;

    while (i < n) {
      const ch = code[i];
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
        out += ch;
        i++;
        continue;
      }
      if (ch === '/' && code[i + 1] === '*') {
        const end = code.indexOf('*/', i + 2);
        const stop = end === -1 ? n : end + 2;
        out += span('comment', code.slice(i, stop));
        i = stop;
        continue;
      }
      if (ch === '/' && code[i + 1] === '/') {
        let j = i;
        while (j < n && code[j] !== '\n') j++;
        out += span('comment', code.slice(i, j));
        i = j;
        continue;
      }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < n) {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === ch) { j++; break; }
          j++;
        }
        out += span('string', code.slice(i, j));
        i = j;
        continue;
      }
      if (ch === '{') { braceDepth++; out += span('punct', ch); i++; continue; }
      if (ch === '}') { if (braceDepth > 0) braceDepth--; out += span('punct', ch); i++; continue; }
      if (ch === '@') {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_-]/.test(code[j])) j++;
        out += span('control', code.slice(i, j));
        i = j;
        continue;
      }
      if (ch === '#' && /[0-9A-Fa-f]{3,8}\b/.test(code.slice(i + 1)) && braceDepth > 0) {
        let j = i + 1;
        while (j < n && /[0-9A-Fa-f]/.test(code[j])) j++;
        out += span('number', code.slice(i, j));
        i = j;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9.%a-zA-Z]/.test(code[j])) j++;
        out += span('number', code.slice(i, j));
        i = j;
        continue;
      }
      if (/[A-Za-z_.-]/.test(ch) || ch === '#') {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_-]/.test(code[j])) j++;
        const word = code.slice(i, j);
        // Check if property name (followed by `:` before `;` or `{`)
        let k = j;
        while (k < n && (code[k] === ' ' || code[k] === '\t')) k++;
        if (braceDepth > 0 && code[k] === ':') {
          out += span('prop', word);
        } else if (braceDepth === 0) {
          out += span('tag', word);
        } else if (code[j] === '(') {
          out += span('function', word);
        } else {
          out += escapeHtml(word);
        }
        i = j;
        continue;
      }
      out += span('punct', ch);
      i++;
    }
    return out;
  }

  function highlightTagAttributes(inner) {
    let out = '';
    let i = 0;
    const n = inner.length;
    while (i < n) {
      const ch = inner[i];
      if (/\s/.test(ch)) { out += ch; i++; continue; }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < n && inner[j] !== ch) j++;
        if (j < n) j++;
        out += span('string', inner.slice(i, j));
        i = j;
        continue;
      }
      if (ch === '=') { out += span('operator', '='); i++; continue; }
      if (/[A-Za-z0-9_:@.-]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_:@.-]/.test(inner[j])) j++;
        out += span('attr', inner.slice(i, j));
        i = j;
        continue;
      }
      out += escapeHtml(ch);
      i++;
    }
    return out;
  }

  function highlightMarkup(code) {
    let out = '';
    let i = 0;
    const n = code.length;

    while (i < n) {
      if (code[i] === '<') {
        // PHP block
        if (code.startsWith('<?php', i) || code.startsWith('<?=', i)) {
          const end = code.indexOf('?>', i + 2);
          const stop = end === -1 ? n : end + 2;
          const block = code.slice(i, stop);
          const openLen = block.startsWith('<?php') ? 5 : 3;
          const hasClose = block.endsWith('?>');
          const inner = hasClose ? block.slice(openLen, -2) : block.slice(openLen);
          out += span('control', block.slice(0, openLen));
          out += highlightCStyle(inner, { kwSet: PHP_KW, ctrlSet: PHP_CTRL, hashComment: true });
          if (hasClose) out += span('control', '?>');
          i = stop;
          continue;
        }
        // Comment <!-- ... -->
        if (code.startsWith('<!--', i)) {
          const end = code.indexOf('-->', i + 4);
          const stop = end === -1 ? n : end + 3;
          out += span('comment', code.slice(i, stop));
          i = stop;
          continue;
        }
        // DOCTYPE / PI
        if (code.startsWith('<!', i) || code.startsWith('<?', i)) {
          const end = code.indexOf('>', i + 2);
          const stop = end === -1 ? n : end + 1;
          out += span('keyword', code.slice(i, stop));
          i = stop;
          continue;
        }
        // Tag <name attrs>
        let j = i + 1;
        let q = null;
        while (j < n) {
          if (q) { if (code[j] === q) q = null; }
          else {
            if (code[j] === '"' || code[j] === "'") q = code[j];
            else if (code[j] === '>') { j++; break; }
          }
          j++;
        }
        const tag = code.slice(i, j);
        const m = /^(<\/?)([A-Za-z0-9:_-]+)([\s\S]*?)(\/?>)$/.exec(tag);
        if (m) {
          const [, openBr, tagName, attrs, closeBr] = m;
          out += span('punct', openBr) + span('tag', tagName) + highlightTagAttributes(attrs) + span('punct', closeBr);
          i = j;

          // Inline highlight <style> and <script>
          const lower = tagName.toLowerCase();
          if (openBr === '<' && !closeBr.startsWith('/') && (lower === 'style' || lower === 'script')) {
            const closeRe = new RegExp('<\\/\\s*' + lower + '\\s*>', 'i');
            const rest = code.slice(i);
            const cm = closeRe.exec(rest);
            if (cm) {
              const body = rest.slice(0, cm.index);
              out += lower === 'style' ? highlightCSS(body) : highlightCStyle(body);
              const closeMatch = /^(<\/\s*)([A-Za-z0-9:_-]+)(\s*>)$/.exec(cm[0]);
              if (closeMatch) {
                out += span('punct', closeMatch[1]) + span('tag', closeMatch[2]) + span('punct', closeMatch[3]);
              } else {
                out += escapeHtml(cm[0]);
              }
              i += cm.index + cm[0].length;
            }
          }
          continue;
        }
      }

      const nextLt = code.indexOf('<', i + 1);
      const stop = nextLt === -1 ? n : nextLt;
      out += escapeHtml(code.slice(i, stop));
      i = stop;
    }

    return out;
  }

  const PHP_KW = new Set([
    'function', 'class', 'extends', 'implements', 'interface', 'trait', 'namespace', 'use',
    'public', 'private', 'protected', 'static', 'const', 'var', 'new', 'echo', 'print',
    'array', 'true', 'false', 'null', 'self', 'parent', 'isset', 'empty', 'unset', 'die', 'exit'
  ]);
  const PHP_CTRL = new Set([
    'if', 'elseif', 'else', 'endif', 'for', 'foreach', 'as', 'while', 'do', 'switch',
    'case', 'default', 'break', 'continue', 'return', 'try', 'catch', 'finally', 'throw',
    'require', 'require_once', 'include', 'include_once'
  ]);

  const SQL_KW = new Set([
    'select', 'distinct', 'all', 'top', 'from', 'where', 'and', 'or', 'not', 'in', 'is', 'null',
    'like', 'ilike', 'between', 'exists', 'case', 'when', 'then', 'else', 'end', 'as', 'on',
    'join', 'inner', 'left', 'right', 'full', 'outer', 'cross', 'group', 'by', 'having',
    'order', 'asc', 'desc', 'limit', 'offset', 'union', 'intersect', 'except', 'insert', 'into',
    'values', 'update', 'set', 'delete', 'create', 'table', 'alter', 'drop', 'primary', 'key',
    'foreign', 'references', 'default', 'constraint', 'index', 'view', 'with', 'returning', 'true', 'false'
  ]);

  const PY_KW = new Set([
    'def', 'class', 'lambda', 'True', 'False', 'None', 'and', 'or', 'not', 'is', 'in',
    'async', 'global', 'nonlocal', 'self', 'cls'
  ]);
  const PY_CTRL = new Set([
    'if', 'elif', 'else', 'for', 'while', 'break', 'continue', 'return', 'yield',
    'try', 'except', 'finally', 'raise', 'with', 'as', 'import', 'from', 'pass', 'assert', 'await', 'del'
  ]);

  function highlightSQL(code) {
    let out = '';
    let i = 0;
    const n = code.length;
    while (i < n) {
      const ch = code[i];
      if (ch === '-' && code[i + 1] === '-') {
        let j = i;
        while (j < n && code[j] !== '\n') j++;
        out += span('comment', code.slice(i, j));
        i = j;
        continue;
      }
      if (ch === '/' && code[i + 1] === '*') {
        const end = code.indexOf('*/', i + 2);
        const stop = end === -1 ? n : end + 2;
        out += span('comment', code.slice(i, stop));
        i = stop;
        continue;
      }
      if (ch === "'") {
        let j = i + 1;
        while (j < n) {
          if (code[j] === "'" && code[j + 1] === "'") { j += 2; continue; }
          if (code[j] === "'") { j++; break; }
          j++;
        }
        out += span('string', code.slice(i, j));
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        const word = code.slice(i, j);
        if (SQL_KW.has(word.toLowerCase())) out += span('keyword', word);
        else if (code[j] === '(') out += span('function', word);
        else out += escapeHtml(word);
        i = j;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9.]/.test(code[j])) j++;
        out += span('number', code.slice(i, j));
        i = j;
        continue;
      }
      if ('=<>+-*/!'.includes(ch)) { out += span('operator', ch); i++; continue; }
      if ('(),.;'.includes(ch)) { out += span('punct', ch); i++; continue; }
      out += escapeHtml(ch);
      i++;
    }
    return out;
  }

  function highlight(code, lang) {
    const text = String(code || '');
    if (!text) return '';

    let html = '';
    switch (lang) {
      case 'vb6':
        html = highlightVB6(text);
        break;
      case 'html':
      case 'xml':
      case 'php':
        html = highlightMarkup(text);
        break;
      case 'css':
        html = highlightCSS(text);
        break;
      case 'json':
        html = highlightJSON(text);
        break;
      case 'sql':
        html = highlightSQL(text);
        break;
      case 'python':
        html = highlightCStyle(text, { kwSet: PY_KW, ctrlSet: PY_CTRL, hashComment: true });
        break;
      case 'js':
      default:
        html = highlightCStyle(text);
        break;
    }

    // Preserve trailing empty line visual alignment with textarea
    if (text.endsWith('\n')) {
      html += ' ';
    }
    return html;
  }

  return {
    detectLanguage,
    highlight
  };
});
