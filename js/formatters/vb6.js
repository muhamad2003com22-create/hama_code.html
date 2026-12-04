(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CodeRekFormatters = root.CodeRekFormatters || {};
    root.CodeRekFormatters.vb6 = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VB6_KEYWORDS = new Map([
    ['addressof', 'AddressOf'],
    ['alias', 'Alias'],
    ['and', 'And'],
    ['any', 'Any'],
    ['as', 'As'],
    ['attribute', 'Attribute'],
    ['base', 'Base'],
    ['begin', 'Begin'],
    ['binary', 'Binary'],
    ['boolean', 'Boolean'],
    ['byref', 'ByRef'],
    ['byte', 'Byte'],
    ['byval', 'ByVal'],
    ['call', 'Call'],
    ['case', 'Case'],
    ['cbool', 'CBool'],
    ['cbyte', 'CByte'],
    ['ccur', 'CCur'],
    ['cdate', 'CDate'],
    ['cdbl', 'CDbl'],
    ['cdec', 'CDec'],
    ['cint', 'CInt'],
    ['clng', 'CLng'],
    ['close', 'Close'],
    ['compare', 'Compare'],
    ['console', 'Console'],
    ['const', 'Const'],
    ['csng', 'CSng'],
    ['cstr', 'CStr'],
    ['currency', 'Currency'],
    ['cvar', 'CVar'],
    ['date', 'Date'],
    ['debug', 'Debug'],
    ['decimal', 'Decimal'],
    ['declare', 'Declare'],
    ['dim', 'Dim'],
    ['do', 'Do'],
    ['doevents', 'DoEvents'],
    ['double', 'Double'],
    ['each', 'Each'],
    ['else', 'Else'],
    ['elseif', 'ElseIf'],
    ['empty', 'Empty'],
    ['end', 'End'],
    ['enum', 'Enum'],
    ['eqv', 'Eqv'],
    ['erase', 'Erase'],
    ['err', 'Err'],
    ['error', 'Error'],
    ['event', 'Event'],
    ['exit', 'Exit'],
    ['explicit', 'Explicit'],
    ['false', 'False'],
    ['for', 'For'],
    ['friend', 'Friend'],
    ['function', 'Function'],
    ['get', 'Get'],
    ['global', 'Global'],
    ['gosub', 'GoSub'],
    ['goto', 'GoTo'],
    ['if', 'If'],
    ['imp', 'Imp'],
    ['implements', 'Implements'],
    ['in', 'In'],
    ['input', 'Input'],
    ['inputbox', 'InputBox'],
    ['instr', 'InStr'],
    ['integer', 'Integer'],
    ['is', 'Is'],
    ['isempty', 'IsEmpty'],
    ['isnull', 'IsNull'],
    ['isnumeric', 'IsNumeric'],
    ['join', 'Join'],
    ['lbound', 'LBound'],
    ['lcase', 'LCase'],
    ['left', 'Left'],
    ['len', 'Len'],
    ['let', 'Let'],
    ['lib', 'Lib'],
    ['like', 'Like'],
    ['line', 'Line'],
    ['long', 'Long'],
    ['loop', 'Loop'],
    ['ltrim', 'LTrim'],
    ['me', 'Me'],
    ['mid', 'Mid'],
    ['mod', 'Mod'],
    ['module', 'Module'],
    ['msgbox', 'MsgBox'],
    ['new', 'New'],
    ['next', 'Next'],
    ['not', 'Not'],
    ['nothing', 'Nothing'],
    ['null', 'Null'],
    ['object', 'Object'],
    ['on', 'On'],
    ['open', 'Open'],
    ['option', 'Option'],
    ['optional', 'Optional'],
    ['or', 'Or'],
    ['output', 'Output'],
    ['paramarray', 'ParamArray'],
    ['preserve', 'Preserve'],
    ['print', 'Print'],
    ['private', 'Private'],
    ['property', 'Property'],
    ['public', 'Public'],
    ['raiseevent', 'RaiseEvent'],
    ['readline', 'ReadLine'],
    ['redim', 'ReDim'],
    ['rem', 'Rem'],
    ['replace', 'Replace'],
    ['resume', 'Resume'],
    ['return', 'Return'],
    ['right', 'Right'],
    ['rtrim', 'RTrim'],
    ['select', 'Select'],
    ['set', 'Set'],
    ['single', 'Single'],
    ['split', 'Split'],
    ['static', 'Static'],
    ['step', 'Step'],
    ['stop', 'Stop'],
    ['string', 'String'],
    ['sub', 'Sub'],
    ['then', 'Then'],
    ['to', 'To'],
    ['trim', 'Trim'],
    ['true', 'True'],
    ['type', 'Type'],
    ['typeof', 'TypeOf'],
    ['ubound', 'UBound'],
    ['ucase', 'UCase'],
    ['until', 'Until'],
    ['val', 'Val'],
    ['variant', 'Variant'],
    ['vbcrlf', 'vbCrLf'],
    ['vbexclamation', 'vbExclamation'],
    ['vbinformation', 'vbInformation'],
    ['vbcritical', 'vbCritical'],
    ['vbnewline', 'vbNewLine'],
    ['vbnullstring', 'vbNullString'],
    ['vbokonly', 'vbOKOnly'],
    ['vbtab', 'vbTab'],
    ['vbyesno', 'vbYesNo'],
    ['wend', 'Wend'],
    ['while', 'While'],
    ['with', 'With'],
    ['withevents', 'WithEvents'],
    ['write', 'Write'],
    ['writeline', 'WriteLine'],
    ['xor', 'Xor']
  ]);

  const PREPROCESSOR_KEYWORDS = new Map([
    ['#if', '#If'],
    ['#elseif', '#ElseIf'],
    ['#else', '#Else'],
    ['#end', '#End'],
    ['#const', '#Const']
  ]);

  /**
   * Tokenize a single physical VB6 line (preserving strings, date literals, comments, numbers, identifiers, operators).
   */
  function tokenizeLine(line) {
    const tokens = [];
    let i = 0;
    const n = line.length;

    while (i < n) {
      const ch = line[i];

      // Whitespace
      if (ch === ' ' || ch === '\t') {
        let j = i + 1;
        while (j < n && (line[j] === ' ' || line[j] === '\t')) j++;
        tokens.push({ type: 'ws', value: line.slice(i, j) });
        i = j;
        continue;
      }

      // Single-quote comment
      if (ch === "'") {
        tokens.push({ type: 'comment', value: line.slice(i) });
        break;
      }

      // String literal ("..." with "" escape)
      if (ch === '"') {
        let j = i + 1;
        while (j < n) {
          if (line[j] === '"') {
            if (j + 1 < n && line[j + 1] === '"') {
              j += 2;
              continue;
            }
            j++;
            break;
          }
          j++;
        }
        tokens.push({ type: 'string', value: line.slice(i, j) });
        i = j;
        continue;
      }

      // Preprocessor directive at line start (#If, #Else, etc.) vs Date/File #literal#
      if (ch === '#') {
        const rest = line.slice(i);
        const preMatch = /^#(If|ElseIf|Else|End|Const)\b/i.exec(rest);
        if (preMatch && tokens.every((t) => t.type === 'ws')) {
          tokens.push({ type: 'preproc', value: preMatch[0] });
          i += preMatch[0].length;
          continue;
        }
        // Check if file number (#1) or date literal (#2026-01-01#)
        const closeIdx = line.indexOf('#', i + 1);
        if (closeIdx !== -1 && closeIdx - i <= 40 && !/[\r\n]/.test(line.slice(i + 1, closeIdx))) {
          const inner = line.slice(i + 1, closeIdx);
          if (/^[0-9/:.\-\sAMPamp]+$/.test(inner) && inner.trim().length > 0) {
            tokens.push({ type: 'date', value: line.slice(i, closeIdx + 1) });
            i = closeIdx + 1;
            continue;
          }
        }
        // File handle like #1 or #intFile
        tokens.push({ type: 'punct', value: '#' });
        i++;
        continue;
      }

      // Hex / Octal literal (&H... or &O...)
      if (ch === '&' && i + 1 < n && (line[i + 1] === 'H' || line[i + 1] === 'h' || line[i + 1] === 'O' || line[i + 1] === 'o')) {
        let j = i + 2;
        while (j < n && /[0-9A-Fa-f&]/.test(line[j])) j++;
        tokens.push({ type: 'number', value: line.slice(i, j) });
        i = j;
        continue;
      }

      // Identifier or keyword (or Rem comment)
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(line[j])) j++;
        // Optional VB6 type-declaration suffix (%, &, !, #, @, $)
        if (j < n && '%&!#@$'.includes(line[j])) {
          // Only attach $ / % / ! / @ / # if not followed by space+expr or hex
          if (!(line[j] === '&' && j + 1 < n && /[HhOo]/.test(line[j + 1]))) {
            // Keep suffix attached only for type suffix except '&' when spacing concat
            if (line[j] !== '&') {
              j++;
            }
          }
        }
        const word = line.slice(i, j);
        // Check Rem comment when at start of statement
        const nonWsBefore = tokens.filter((t) => t.type !== 'ws');
        const prevTok = nonWsBefore[nonWsBefore.length - 1];
        if (word.toLowerCase() === 'rem' && (!prevTok || prevTok.value === ':') && (j === n || /\s/.test(line[j]))) {
          tokens.push({ type: 'comment', value: line.slice(i) });
          break;
        }
        tokens.push({ type: 'word', value: word });
        i = j;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < n && /[0-9]/.test(line[i + 1]))) {
        let j = i;
        while (j < n && /[0-9.]/.test(line[j])) j++;
        if (j < n && (line[j] === 'E' || line[j] === 'e' || line[j] === 'D' || line[j] === 'd')) {
          j++;
          if (j < n && (line[j] === '+' || line[j] === '-')) j++;
          while (j < n && /[0-9]/.test(line[j])) j++;
        }
        if (j < n && '%&!#@'.includes(line[j])) j++;
        tokens.push({ type: 'number', value: line.slice(i, j) });
        i = j;
        continue;
      }

      // Two-char relational / assignment operators
      const two = line.slice(i, i + 2);
      if (two === '<>' || two === '<=' || two === '>=' || two === ':=') {
        tokens.push({ type: 'op', value: two });
        i += 2;
        continue;
      }

      // Single-char operators
      if ('=<>+-*/\\^&'.includes(ch)) {
        tokens.push({ type: 'op', value: ch });
        i++;
        continue;
      }

      // Punctuation
      tokens.push({ type: 'punct', value: ch });
      i++;
    }

    return tokens;
  }

  /**
   * Normalize keyword casing and spacing inside a single physical VB6 line.
   */
  function formatLineTokens(tokens, keywordCase) {
    // Strip leading & trailing whitespace tokens
    let start = 0;
    let end = tokens.length;
    while (start < end && tokens[start].type === 'ws') start++;
    while (end > start && tokens[end - 1].type === 'ws') end--;
    const core = tokens.slice(start, end);
    if (core.length === 0) return { text: '', codeWords: [], endsWithContinuation: false, hasCommentOnly: false };

    // Remove raw ws tokens so we reconstruct clean spacing
    const sig = core.filter((t) => t.type !== 'ws');
    if (sig.length === 1 && sig[0].type === 'comment') {
      return {
        text: sig[0].value.trimEnd(),
        codeWords: [],
        endsWithContinuation: false,
        hasCommentOnly: true
      };
    }

    // Check line continuation `_` at end of code tokens (before optional trailing comment? In VB6 trailing comment cannot follow `_` on same line, `_` must be the last non-ws char)
    let endsWithContinuation = false;
    if (sig.length > 0 && sig[sig.length - 1].type === 'word' && sig[sig.length - 1].value === '_') {
      endsWithContinuation = true;
    }

    // Normalize keyword case when not preceded by `.` (member access)
    const normalized = sig.map((tok, idx) => {
      if (tok.type === 'preproc') {
        const lower = tok.value.toLowerCase();
        if (keywordCase === 'upper') return { ...tok, value: lower.toUpperCase() };
        if (keywordCase === 'smart' && PREPROCESSOR_KEYWORDS.has(lower)) {
          return { ...tok, value: PREPROCESSOR_KEYWORDS.get(lower) };
        }
        return tok;
      }
      if (tok.type !== 'word') return tok;
      if (tok.value === '_') return tok;
      const prev = idx > 0 ? sig[idx - 1] : null;
      const afterDot = prev && prev.type === 'punct' && prev.value === '.';
      if (afterDot) return tok;

      const lower = tok.value.toLowerCase();
      if (VB6_KEYWORDS.has(lower)) {
        if (keywordCase === 'upper') return { ...tok, value: lower.toUpperCase() };
        if (keywordCase === 'smart') return { ...tok, value: VB6_KEYWORDS.get(lower) };
      }
      return tok;
    });

    // Reconstruct clean spacing between significant tokens
    let out = '';
    for (let idx = 0; idx < normalized.length; idx++) {
      const curr = normalized[idx];
      const prev = idx > 0 ? normalized[idx - 1] : null;
      const prevPrev = idx > 1 ? normalized[idx - 2] : null;

      if (!prev) {
        out += curr.value;
        continue;
      }

      if (curr.type === 'comment') {
        out += '  ' + curr.value.trimEnd();
        continue;
      }

      // No space around dot `.` or `!` (recordset/collection bang)
      if (curr.value === '.' || prev.value === '.' || curr.value === '!' || prev.value === '!') {
        out += curr.value;
        continue;
      }

      // Line label at statement start: e.g. `ErrHandler:`
      if (curr.value === ':' && idx === 1 && prev.type === 'word' && normalized.length === 2) {
        out += ':';
        continue;
      }

      // Statement separator `:`
      if (curr.value === ':') {
        out += ' : ';
        continue;
      }
      if (prev.value === ':') {
        out += curr.value;
        continue;
      }

      // Comma `,` or semicolon `;` (Print)
      if (curr.value === ',' || curr.value === ';') {
        out += curr.value;
        continue;
      }
      if (prev.value === ',' || prev.value === ';') {
        out += ' ' + curr.value;
        continue;
      }

      // Parentheses
      if (curr.value === ')') {
        out += ')';
        continue;
      }
      if (prev.value === '(') {
        out += curr.value;
        continue;
      }
      if (curr.value === '(') {
        // Space before `(` after operators, commas, keywords like If, While, Until, Return, Case, And, Or, Not, To, Step, Set, Call?
        const kwSpaceBeforeParen = new Set([
          'if', 'elseif', 'while', 'until', 'and', 'or', 'xor', 'not', 'to', 'step', 'case', 'in', 'is', 'like', 'eqv', 'imp', 'mod', 'return', 'then', 'else'
        ]);
        if (prev.type === 'op' || (prev.type === 'word' && kwSpaceBeforeParen.has(prev.value.toLowerCase()))) {
          out += ' (';
        } else {
          out += '(';
        }
        continue;
      }

      // File handle `#1` after `#`
      if (prev.value === '#') {
        out += curr.value;
        continue;
      }

      // Unary + or - (when preceded by op, `(`, `,`, `:`, or keyword like Then/Else/Case/To/Step/Return)
      const isUnarySign =
        (curr.value === '-' || curr.value === '+') &&
        (prev.type === 'op' ||
          prev.value === '(' ||
          prev.value === ',' ||
          prev.value === ':' ||
          (prev.type === 'word' && ['to', 'step', 'case', 'then', 'else', 'return', 'and', 'or', 'not', 'is'].includes(prev.value.toLowerCase())));

      if (isUnarySign) {
        out += ' ' + curr.value;
        continue;
      }

      // Value following unary sign
      const prevWasUnary =
        (prev.value === '-' || prev.value === '+') &&
        (!prevPrev ||
          prevPrev.type === 'op' ||
          prevPrev.value === '(' ||
          prevPrev.value === ',' ||
          prevPrev.value === ':' ||
          (prevPrev.type === 'word' && ['to', 'step', 'case', 'then', 'else', 'return', 'and', 'or', 'not', 'is'].includes(prevPrev.value.toLowerCase())));

      if (prevWasUnary) {
        out += curr.value;
        continue;
      }

      // `:=` named argument operator: no extra awkward spacing or compact `:= `
      if (curr.value === ':=' || prev.value === ':=') {
        out += curr.value === ':=' ? ' := ' : curr.value;
        continue;
      }

      // Default single space between tokens
      out += ' ' + curr.value;
    }

    // Collect code tokens (excluding comments & trailing _) for structural analysis
    const codeTokens = normalized.filter((t) => t.type !== 'comment' && !(t.type === 'word' && t.value === '_'));
    return {
      text: out.trimEnd(),
      codeTokens,
      endsWithContinuation,
      hasCommentOnly: false
    };
  }

  /**
   * Determine structural action of a logical VB6 statement.
   */
  function analyzeLogicalStatement(codeTokens, beginDepth) {
    if (!codeTokens || codeTokens.length === 0) {
      return { type: 'empty' };
    }

    const words = codeTokens.map((t) => (t.type === 'word' || t.type === 'preproc' ? t.value.toLowerCase() : t.value));
    const first = words[0];
    const second = words[1] || '';

    // Preprocessor
    if (first === '#if') return { type: 'open', kind: 'preif' };
    if (first === '#elseif' || first === '#else') return { type: 'middle', kind: 'preif' };
    if (first === '#end' && second === 'if') return { type: 'close', kind: 'preif' };
    if (first === '#const') return { type: 'neutral' };

    // Line label e.g. `ErrHandler:`
    if (codeTokens.length === 2 && codeTokens[0].type === 'word' && words[1] === ':') {
      return { type: 'label' };
    }

    // Designer Begin / End blocks (.frm)
    if (first === 'begin' || (first === 'beginproperty')) {
      return { type: 'open', kind: 'begin' };
    }
    if (first === 'endproperty') {
      return { type: 'close', kind: 'begin' };
    }
    if (first === 'end' && words.length === 1) {
      if (beginDepth > 0) return { type: 'close', kind: 'begin' };
      return { type: 'neutral' }; // Standalone `End` statement inside procedure
    }

    // Attribute / Option / VERSION
    if (first === 'attribute' || first === 'option' || first === 'version') {
      return { type: 'toplevel' };
    }

    // Closers
    if (first === 'end') {
      if (second === 'sub' || second === 'function' || second === 'property') return { type: 'close', kind: 'proc' };
      if (second === 'module') return { type: 'close', kind: 'module' };
      if (second === 'class') return { type: 'close', kind: 'class' };
      if (second === 'if') return { type: 'close', kind: 'if' };
      if (second === 'select') return { type: 'close', kind: 'select' };
      if (second === 'with') return { type: 'close', kind: 'with' };
      if (second === 'type') return { type: 'close', kind: 'type' };
      if (second === 'enum') return { type: 'close', kind: 'enum' };
      if (second === 'while') return { type: 'close', kind: 'while' };
    }
    if (first === 'next') return { type: 'close', kind: 'for' };
    if (first === 'loop') return { type: 'close', kind: 'do' };
    if (first === 'wend') return { type: 'close', kind: 'while' };

    // Middle clauses
    if (first === 'else' || first === 'elseif') return { type: 'middle', kind: 'if' };
    if (first === 'case') return { type: 'case' };

    // Declarations / procedure openers (check optional Private/Public/Friend/Static prefix)
    let idx = 0;
    while (idx < words.length && ['private', 'public', 'friend', 'static', 'global'].includes(words[idx])) {
      idx++;
    }
    const declWord = words[idx] || '';

    // `Declare Sub` / `Declare Function` / `Event` / `Exit Sub` / `Exit Function` are single-line
    if (declWord === 'declare' || declWord === 'event' || declWord === 'exit' || declWord === 'implements') {
      return { type: 'neutral' };
    }
    if (declWord === 'module') {
      return { type: 'open', kind: 'module' };
    }
    if (declWord === 'class') {
      return { type: 'open', kind: 'class' };
    }
    if (declWord === 'sub' || declWord === 'function' || declWord === 'property') {
      return { type: 'open', kind: 'proc' };
    }
    if (declWord === 'type') {
      // Avoid `Type` inside `Type ...` declaration vs variable? At statement start with modifier or Type Name
      return { type: 'open', kind: 'type' };
    }
    if (declWord === 'enum') {
      return { type: 'open', kind: 'enum' };
    }

    // Control flow openers
    if (first === 'if') {
      // Single-line If check: find `then`; if anything follows `then` on the logical line, it is single-line!
      const thenIdx = words.indexOf('then');
      if (thenIdx !== -1 && thenIdx < words.length - 1) {
        return { type: 'neutral' };
      }
      return { type: 'open', kind: 'if' };
    }
    if (first === 'select' && second === 'case') {
      return { type: 'open', kind: 'select' };
    }
    if (first === 'for') {
      return { type: 'open', kind: 'for' };
    }
    if (first === 'do') {
      return { type: 'open', kind: 'do' };
    }
    if (first === 'while') {
      return { type: 'open', kind: 'while' };
    }
    if (first === 'with') {
      return { type: 'open', kind: 'with' };
    }

    return { type: 'neutral' };
  }

  /**
   * Format VB6 / VBA / VBScript source code.
   * @param {string} source
   * @param {object} options
   * @returns {string}
   */
  function formatVB6(source, options = {}) {
    const indentStr = options.indentStr || '    ';
    const keywordCase = options.keywordCase || 'smart';
    const compactBlank = options.compactBlank !== false;

    const rawLines = String(source).replace(/\r\n?/g, '\n').split('\n');
    const parsedLines = rawLines.map((raw) => formatLineTokens(tokenizeLine(raw), keywordCase));

    // Group physical lines by line continuation (` _`)
    const groups = [];
    let i = 0;
    while (i < parsedLines.length) {
      const startLine = parsedLines[i];
      if (startLine.text === '') {
        groups.push({ lines: [startLine], isBlank: true, codeTokens: [] });
        i++;
        continue;
      }
      if (startLine.hasCommentOnly) {
        groups.push({ lines: [startLine], isCommentOnly: true, codeTokens: [] });
        i++;
        continue;
      }

      const groupLines = [startLine];
      const combinedTokens = [...startLine.codeTokens];
      let cur = startLine;
      while (cur.endsWithContinuation && i + 1 < parsedLines.length) {
        i++;
        cur = parsedLines[i];
        groupLines.push(cur);
        combinedTokens.push(...cur.codeTokens);
      }
      groups.push({ lines: groupLines, codeTokens: combinedTokens });
      i++;
    }

    const outLines = [];
    const blockStack = []; // entries: { kind, indent }
    let beginDepth = 0;
    let consecutiveBlank = 0;

    function currentIndent() {
      return blockStack.length;
    }

    for (const group of groups) {
      if (group.isBlank) {
        consecutiveBlank++;
        if (!compactBlank || consecutiveBlank <= 1) {
          if (outLines.length > 0) outLines.push('');
        }
        continue;
      }
      consecutiveBlank = 0;

      if (group.isCommentOnly) {
        const level = currentIndent();
        outLines.push(indentStr.repeat(level) + group.lines[0].text);
        continue;
      }

      const action = analyzeLogicalStatement(group.codeTokens, beginDepth);
      let lineLevel = currentIndent();

      if (action.type === 'toplevel') {
        lineLevel = 0;
      } else if (action.type === 'label') {
        // Classic VB6 places line labels at column 0
        lineLevel = 0;
      } else if (action.type === 'close') {
        if (action.kind === 'select') {
          if (blockStack.length > 0 && blockStack[blockStack.length - 1].kind === 'case') {
            blockStack.pop();
          }
        }
        // Pop matching kind (or top if mismatched gracefully)
        const matchIdx = blockStack.map((b) => b.kind).lastIndexOf(action.kind);
        if (matchIdx !== -1) {
          blockStack.length = matchIdx;
          if (action.kind === 'begin' && beginDepth > 0) beginDepth--;
        } else if (blockStack.length > 0) {
          blockStack.pop();
        }
        lineLevel = currentIndent();
      } else if (action.type === 'middle') {
        const matchIdx = blockStack.map((b) => b.kind).lastIndexOf(action.kind);
        if (matchIdx !== -1) {
          lineLevel = matchIdx;
        }
      } else if (action.type === 'case') {
        if (blockStack.length > 0 && blockStack[blockStack.length - 1].kind === 'case') {
          blockStack.pop();
        }
        lineLevel = currentIndent();
      }

      // Emit physical lines of the logical group (first at lineLevel, continuations at lineLevel + 1)
      group.lines.forEach((phys, idx) => {
        const lvl = idx === 0 ? lineLevel : lineLevel + 1;
        outLines.push(indentStr.repeat(lvl) + phys.text);
      });

      // Push opened block for subsequent lines
      if (action.type === 'open') {
        blockStack.push({ kind: action.kind, indent: lineLevel });
        if (action.kind === 'begin') beginDepth++;
      } else if (action.type === 'case') {
        blockStack.push({ kind: 'case', indent: lineLevel });
      }
    }

    // Trim trailing blank lines
    while (outLines.length > 0 && outLines[outLines.length - 1] === '') {
      outLines.pop();
    }

    return outLines.join('\n');
  }

  return {
    format: formatVB6
  };
});
