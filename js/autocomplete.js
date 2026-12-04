(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CodeRekAutocomplete = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* =========================================================================
   * CATALOGS PER LANGUAGE
   * item: { label, insert, kind, detail, triggerDot?, htmlAttr?, cssValFor? }
   * kind: 'kw' | 'fn' | 'snip' | 'prop' | 'tag' | 'attr' | 'var' | 'type'
   * ========================================================================= */

  const VB6_ITEMS = [
    { label: 'Module', insert: 'Module $0\n    Sub Main(args As String())\n        \n    End Sub\nEnd Module', kind: 'snip', detail: 'Console Module template' },
    { label: 'Option Explicit', insert: 'Option Explicit', kind: 'kw', detail: 'Require variable declarations' },
    { label: 'Console.WriteLine', insert: 'Console.WriteLine("$0")', kind: 'fn', detail: 'Print line to console' },
    { label: 'Console.ReadLine', insert: 'Console.ReadLine()', kind: 'fn', detail: 'Read input from user' },
    { label: 'InputBox', insert: 'InputBox("$0")', kind: 'fn', detail: 'Prompt user for input' },
    { label: 'Private Sub', insert: 'Private Sub $0()\n    \nEnd Sub', kind: 'snip', detail: 'Private procedure block' },
    { label: 'Public Sub', insert: 'Public Sub $0()\n    \nEnd Sub', kind: 'snip', detail: 'Public procedure block' },
    { label: 'Private Function', insert: 'Private Function $0() As String\n    \nEnd Function', kind: 'snip', detail: 'Private function block' },
    { label: 'Public Function', insert: 'Public Function $0() As Variant\n    \nEnd Function', kind: 'snip', detail: 'Public function block' },
    { label: 'Dim ... As', insert: 'Dim $0 As ', kind: 'snip', detail: 'Declare local variable' },
    { label: 'If ... Then ... End If', insert: 'If $0 Then\n    \nEnd If', kind: 'snip', detail: 'Conditional block' },
    { label: 'If ... Else ... End If', insert: 'If $0 Then\n    \nElse\n    \nEnd If', kind: 'snip', detail: 'If / Else block' },
    { label: 'ElseIf ... Then', insert: 'ElseIf $0 Then', kind: 'kw', detail: 'Branch condition' },
    { label: 'Select Case', insert: 'Select Case $0\n    Case \n        \n    Case Else\n        \nEnd Select', kind: 'snip', detail: 'Multi-branch select' },
    { label: 'For ... Next', insert: 'For i = 1 To $0\n    \nNext i', kind: 'snip', detail: 'Counter loop' },
    { label: 'For Each ... Next', insert: 'For Each item In $0\n    \nNext item', kind: 'snip', detail: 'Collection loop' },
    { label: 'Do While ... Loop', insert: 'Do While $0\n    \nLoop', kind: 'snip', detail: 'While loop' },
    { label: 'With ... End With', insert: 'With $0\n    \nEnd With', kind: 'snip', detail: 'Object property scope' },
    { label: 'On Error GoTo', insert: 'On Error GoTo $0', kind: 'kw', detail: 'Error handler' },
    { label: 'MsgBox', insert: 'MsgBox "$0", vbInformation', kind: 'fn', detail: 'Display message dialog' },
    { label: 'Debug.Print', insert: 'Debug.Print $0', kind: 'fn', detail: 'Print to Immediate console' },
    { label: 'Exit Sub', insert: 'Exit Sub', kind: 'kw', detail: 'Exit current Sub' },
    { label: 'Exit Function', insert: 'Exit Function', kind: 'kw', detail: 'Exit current Function' },
    { label: 'CStr()', insert: 'CStr($0)', kind: 'fn', detail: 'Convert to String' },
    { label: 'CInt()', insert: 'CInt($0)', kind: 'fn', detail: 'Convert to Integer' },
    { label: 'CLng()', insert: 'CLng($0)', kind: 'fn', detail: 'Convert to Long' },
    { label: 'CDbl()', insert: 'CDbl($0)', kind: 'fn', detail: 'Convert to Double' },
    { label: 'CBool()', insert: 'CBool($0)', kind: 'fn', detail: 'Convert to Boolean' },
    { label: 'Val()', insert: 'Val($0)', kind: 'fn', detail: 'Numeric value of string' },
    { label: 'Len()', insert: 'Len($0)', kind: 'fn', detail: 'String length' },
    { label: 'Left()', insert: 'Left($0, 1)', kind: 'fn', detail: 'Left characters' },
    { label: 'Right()', insert: 'Right($0, 1)', kind: 'fn', detail: 'Right characters' },
    { label: 'Mid()', insert: 'Mid($0, 1, 1)', kind: 'fn', detail: 'Substring extraction' },
    { label: 'InStr()', insert: 'InStr(1, $0, "")', kind: 'fn', detail: 'Find substring index' },
    { label: 'Replace()', insert: 'Replace($0, "", "")', kind: 'fn', detail: 'Replace text' },
    { label: 'Trim()', insert: 'Trim($0)', kind: 'fn', detail: 'Trim spaces' },
    { label: 'UCase()', insert: 'UCase($0)', kind: 'fn', detail: 'Uppercase string' },
    { label: 'LCase()', insert: 'LCase($0)', kind: 'fn', detail: 'Lowercase string' },
    { label: 'String', insert: 'String', kind: 'type', detail: 'Text type' },
    { label: 'Integer', insert: 'Integer', kind: 'type', detail: '16-bit integer' },
    { label: 'Long', insert: 'Long', kind: 'type', detail: '32-bit integer' },
    { label: 'Double', insert: 'Double', kind: 'type', detail: '64-bit float' },
    { label: 'Boolean', insert: 'Boolean', kind: 'type', detail: 'True / False' },
    { label: 'Variant', insert: 'Variant', kind: 'type', detail: 'Dynamic type' },
    { label: 'Date', insert: 'Date', kind: 'type', detail: 'Date / Time type' },
    { label: 'ByVal', insert: 'ByVal ', kind: 'kw', detail: 'Pass by value' },
    { label: 'ByRef', insert: 'ByRef ', kind: 'kw', detail: 'Pass by reference' },
    { label: 'True', insert: 'True', kind: 'kw', detail: 'Boolean true' },
    { label: 'False', insert: 'False', kind: 'kw', detail: 'Boolean false' },
    { label: 'Nothing', insert: 'Nothing', kind: 'kw', detail: 'Null object reference' },
    { label: 'vbCrLf', insert: 'vbCrLf', kind: 'kw', detail: 'Newline constant' },
    { label: 'vbInformation', insert: 'vbInformation', kind: 'kw', detail: 'Info icon flag' },
    { label: 'vbYesNo', insert: 'vbYesNo', kind: 'kw', detail: 'Yes / No buttons' }
  ];

  const VB6_DOT_PROPS = {
    console: [
      { label: 'WriteLine', insert: 'WriteLine("$0")', kind: 'fn', detail: 'Print line to console' },
      { label: 'Write', insert: 'Write("$0")', kind: 'fn', detail: 'Print text without newline' },
      { label: 'ReadLine', insert: 'ReadLine()', kind: 'fn', detail: 'Read input line' }
    ],
    debug: [
      { label: 'Print', insert: 'Print $0', kind: 'fn', detail: 'Print to console' },
      { label: 'Assert', insert: 'Assert $0', kind: 'fn', detail: 'Assert condition' }
    ],
    err: [
      { label: 'Number', insert: 'Number', kind: 'prop', detail: 'Error code' },
      { label: 'Description', insert: 'Description', kind: 'prop', detail: 'Error description' },
      { label: 'Source', insert: 'Source', kind: 'prop', detail: 'Error source' },
      { label: 'Clear', insert: 'Clear', kind: 'fn', detail: 'Reset Err object' },
      { label: 'Raise', insert: 'Raise $0', kind: 'fn', detail: 'Raise custom error' }
    ],
    _control: [
      { label: 'Caption', insert: 'Caption = "$0"', kind: 'prop', detail: 'Control display caption' },
      { label: 'Text', insert: 'Text = "$0"', kind: 'prop', detail: 'Control text content' },
      { label: 'Value', insert: 'Value', kind: 'prop', detail: 'Control value' },
      { label: 'Visible', insert: 'Visible = True', kind: 'prop', detail: 'Visibility boolean' },
      { label: 'Enabled', insert: 'Enabled = True', kind: 'prop', detail: 'Interactive state' },
      { label: 'BackColor', insert: 'BackColor', kind: 'prop', detail: 'Background color' },
      { label: 'ForeColor', insert: 'ForeColor', kind: 'prop', detail: 'Text foreground color' },
      { label: 'SetFocus', insert: 'SetFocus', kind: 'fn', detail: 'Focus control' },
      { label: 'Refresh', insert: 'Refresh', kind: 'fn', detail: 'Repaint control' },
      { label: 'Show', insert: 'Show', kind: 'fn', detail: 'Show form' },
      { label: 'Hide', insert: 'Hide', kind: 'fn', detail: 'Hide form' },
      { label: 'AddItem', insert: 'AddItem "$0"', kind: 'fn', detail: 'Add item to list' },
      { label: 'Clear', insert: 'Clear', kind: 'fn', detail: 'Clear items' }
    ]
  };

  const JS_ITEMS = [
    { label: 'const', insert: 'const $0 = ', kind: 'kw', detail: 'Constant binding' },
    { label: 'let', insert: 'let $0 = ', kind: 'kw', detail: 'Mutable variable' },
    { label: 'function', insert: 'function $0() {\n  \n}', kind: 'snip', detail: 'Function declaration' },
    { label: 'async function', insert: 'async function $0() {\n  \n}', kind: 'snip', detail: 'Async function' },
    { label: 'arrow function', insert: '($0) => {\n  \n}', kind: 'snip', detail: 'Arrow function' },
    { label: 'if', insert: 'if ($0) {\n  \n}', kind: 'snip', detail: 'If statement' },
    { label: 'if / else', insert: 'if ($0) {\n  \n} else {\n  \n}', kind: 'snip', detail: 'If / else block' },
    { label: 'for loop', insert: 'for (let i = 0; i < $0.length; i++) {\n  \n}', kind: 'snip', detail: 'Indexed for loop' },
    { label: 'for...of', insert: 'for (const item of $0) {\n  \n}', kind: 'snip', detail: 'Iterate values' },
    { label: 'switch', insert: 'switch ($0) {\n  case :\n    break;\n  default:\n    break;\n}', kind: 'snip', detail: 'Switch branch' },
    { label: 'try / catch', insert: 'try {\n  $0\n} catch (err) {\n  console.error(err);\n}', kind: 'snip', detail: 'Error handling' },
    { label: 'class', insert: 'class $0 {\n  constructor() {\n    \n  }\n}', kind: 'snip', detail: 'ES6 class' },
    { label: 'console.log', insert: 'console.log($0);', kind: 'fn', detail: 'Log to console' },
    { label: 'console.error', insert: 'console.error($0);', kind: 'fn', detail: 'Log error' },
    { label: 'console.table', insert: 'console.table($0);', kind: 'fn', detail: 'Display table' },
    { label: 'document.getElementById', insert: 'document.getElementById("$0")', kind: 'fn', detail: 'Find element by ID' },
    { label: 'document.querySelector', insert: 'document.querySelector("$0")', kind: 'fn', detail: 'Query single element' },
    { label: 'document.querySelectorAll', insert: 'document.querySelectorAll("$0")', kind: 'fn', detail: 'Query element list' },
    { label: 'document.createElement', insert: 'document.createElement("$0")', kind: 'fn', detail: 'Create DOM element' },
    { label: 'addEventListener', insert: 'addEventListener("$0", (e) => {\n  \n});', kind: 'fn', detail: 'Attach DOM event' },
    { label: 'fetch', insert: 'const res = await fetch("$0");\nconst data = await res.json();', kind: 'snip', detail: 'HTTP fetch request' },
    { label: 'JSON.parse', insert: 'JSON.parse($0)', kind: 'fn', detail: 'Parse JSON string' },
    { label: 'JSON.stringify', insert: 'JSON.stringify($0, null, 2)', kind: 'fn', detail: 'Serialize to JSON' },
    { label: 'setTimeout', insert: 'setTimeout(() => {\n  $0\n}, 1000);', kind: 'fn', detail: 'Delayed timer' },
    { label: 'Promise', insert: 'new Promise((resolve, reject) => {\n  $0\n})', kind: 'type', detail: 'Async promise' },
    { label: 'return', insert: 'return $0;', kind: 'kw', detail: 'Return value' },
    { label: 'await', insert: 'await $0', kind: 'kw', detail: 'Await promise' },
    { label: 'export default', insert: 'export default $0;', kind: 'kw', detail: 'ES module export' },
    { label: 'import', insert: 'import { $0 } from "";', kind: 'kw', detail: 'ES module import' },
    { label: 'typeof', insert: 'typeof $0', kind: 'kw', detail: 'Type check operator' },
    { label: 'true', insert: 'true', kind: 'kw', detail: 'Boolean true' },
    { label: 'false', insert: 'false', kind: 'kw', detail: 'Boolean false' },
    { label: 'null', insert: 'null', kind: 'kw', detail: 'Null literal' },
    { label: 'undefined', insert: 'undefined', kind: 'kw', detail: 'Undefined value' }
  ];

  const JS_DOT_PROPS = {
    console: [
      { label: 'log', insert: 'log($0);', kind: 'fn', detail: 'Log message' },
      { label: 'warn', insert: 'warn($0);', kind: 'fn', detail: 'Warning message' },
      { label: 'error', insert: 'error($0);', kind: 'fn', detail: 'Error message' },
      { label: 'info', insert: 'info($0);', kind: 'fn', detail: 'Info message' },
      { label: 'table', insert: 'table($0);', kind: 'fn', detail: 'Tabular display' }
    ],
    document: [
      { label: 'getElementById', insert: 'getElementById("$0")', kind: 'fn', detail: 'Get element by ID' },
      { label: 'querySelector', insert: 'querySelector("$0")', kind: 'fn', detail: 'Select first match' },
      { label: 'querySelectorAll', insert: 'querySelectorAll("$0")', kind: 'fn', detail: 'Select all matches' },
      { label: 'createElement', insert: 'createElement("$0")', kind: 'fn', detail: 'Create HTML node' },
      { label: 'addEventListener', insert: 'addEventListener("$0", (e) => {\n  \n});', kind: 'fn', detail: 'Listen to document event' },
      { label: 'body', insert: 'body', kind: 'prop', detail: 'Document body' }
    ],
    math: [
      { label: 'round', insert: 'round($0)', kind: 'fn', detail: 'Round nearest integer' },
      { label: 'floor', insert: 'floor($0)', kind: 'fn', detail: 'Round down' },
      { label: 'ceil', insert: 'ceil($0)', kind: 'fn', detail: 'Round up' },
      { label: 'random', insert: 'random()', kind: 'fn', detail: 'Random 0..1' },
      { label: 'max', insert: 'max($0)', kind: 'fn', detail: 'Maximum value' },
      { label: 'min', insert: 'min($0)', kind: 'fn', detail: 'Minimum value' },
      { label: 'abs', insert: 'abs($0)', kind: 'fn', detail: 'Absolute value' },
      { label: 'sqrt', insert: 'sqrt($0)', kind: 'fn', detail: 'Square root' }
    ],
    json: [
      { label: 'parse', insert: 'parse($0)', kind: 'fn', detail: 'Parse JSON string' },
      { label: 'stringify', insert: 'stringify($0, null, 2)', kind: 'fn', detail: 'Convert to JSON' }
    ],
    _member: [
      { label: 'map', insert: 'map(($0) => )', kind: 'fn', detail: 'Transform array items' },
      { label: 'filter', insert: 'filter(($0) => )', kind: 'fn', detail: 'Filter array items' },
      { label: 'forEach', insert: 'forEach(($0) => {\n  \n});', kind: 'fn', detail: 'Iterate array' },
      { label: 'find', insert: 'find(($0) => )', kind: 'fn', detail: 'Find matching item' },
      { label: 'reduce', insert: 'reduce((acc, cur) => acc + cur, 0)', kind: 'fn', detail: 'Reduce array' },
      { label: 'includes', insert: 'includes($0)', kind: 'fn', detail: 'Check membership' },
      { label: 'push', insert: 'push($0)', kind: 'fn', detail: 'Append to array' },
      { label: 'length', insert: 'length', kind: 'prop', detail: 'Item / character count' },
      { label: 'trim', insert: 'trim()', kind: 'fn', detail: 'Trim whitespace' },
      { label: 'split', insert: 'split("$0")', kind: 'fn', detail: 'Split string' },
      { label: 'join', insert: 'join("$0")', kind: 'fn', detail: 'Join array to string' },
      { label: 'addEventListener', insert: 'addEventListener("$0", (e) => {\n  \n});', kind: 'fn', detail: 'Bind event handler' },
      { label: 'textContent', insert: 'textContent = "$0";', kind: 'prop', detail: 'Element text' },
      { label: 'innerHTML', insert: 'innerHTML = "$0";', kind: 'prop', detail: 'Element HTML' },
      { label: 'classList', insert: 'classList', kind: 'prop', detail: 'CSS class list' }
    ]
  };

  const HTML_VOID_TAG_SET = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'
  ]);

  const HTML_MULTILINE_TAG_SET = new Set([
    'html', 'head', 'body', 'article', 'aside', 'blockquote', 'colgroup', 'datalist', 'details',
    'dialog', 'dl', 'fieldset', 'figure', 'footer', 'form', 'header', 'hgroup', 'main', 'map',
    'menu', 'nav', 'ol', 'optgroup', 'picture', 'script', 'search', 'section', 'select', 'style',
    'svg', 'table', 'tbody', 'template', 'tfoot', 'thead', 'tr', 'ul', 'video', 'defs', 'g'
  ]);

  const HTML_CUSTOM_SNIPPETS = {
    'html5 (!)': ['snip', '<!DOCTYPE html>\n<html lang="ku" dir="rtl">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>$0</title>\n</head>\n<body>\n  \n</body>\n</html>', 'Full HTML5 page template'],
    '!DOCTYPE': ['snip', '<!DOCTYPE html>', 'HTML5 DOCTYPE declaration'],
    '!--': ['snip', '<!-- $0 -->', 'HTML comment'],
    'html': ['tag', '<html lang="en">\n  $0\n</html>', 'HTML root element'],
    'div': ['tag', '<div class="$0"></div>', 'Container block'],
    'section': ['tag', '<section class="$0">\n  \n</section>', 'Page section'],
    'a': ['tag', '<a href="$0"></a>', 'Hyperlink'],
    'button': ['tag', '<button type="button">$0</button>', 'Interactive button'],
    'input': ['tag', '<input type="text" placeholder="$0" />', 'Input field'],
    'form': ['tag', '<form action="$0" method="post">\n  \n</form>', 'HTML form'],
    'label': ['tag', '<label for="$0"></label>', 'Input label'],
    'select': ['tag', '<select name="$0">\n  <option value=""></option>\n</select>', 'Dropdown select'],
    'optgroup': ['tag', '<optgroup label="$0">\n  <option value=""></option>\n</optgroup>', 'Option group'],
    'option': ['tag', '<option value="$0"></option>', 'Select option'],
    'datalist': ['tag', '<datalist id="$0">\n  <option value=""></option>\n</datalist>', 'Autocomplete datalist'],
    'fieldset': ['tag', '<fieldset>\n  <legend>$0</legend>\n  \n</fieldset>', 'Grouped form controls'],
    'textarea': ['tag', '<textarea rows="4">$0</textarea>', 'Multi-line text input'],
    'img': ['tag', '<img src="$0" alt="" />', 'Image element'],
    'picture': ['tag', '<picture>\n  <source srcset="$0" media="(min-width: 768px)" />\n  <img src="" alt="" />\n</picture>', 'Responsive picture'],
    'audio': ['tag', '<audio controls src="$0"></audio>', 'Audio player'],
    'video': ['tag', '<video controls width="100%">\n  <source src="$0" type="video/mp4" />\n</video>', 'Video player'],
    'source': ['tag', '<source src="$0" type="" />', 'Media source'],
    'track': ['tag', '<track kind="subtitles" src="$0" srclang="ku" />', 'Media text track'],
    'iframe': ['tag', '<iframe src="$0" title="" loading="lazy"></iframe>', 'Embedded inline frame'],
    'canvas': ['tag', '<canvas id="$0" width="320" height="200"></canvas>', '2D/WebGL drawing canvas'],
    'ul': ['tag', '<ul>\n  <li>$0</li>\n</ul>', 'Unordered list'],
    'ol': ['tag', '<ol>\n  <li>$0</li>\n</ol>', 'Ordered list'],
    'dl': ['tag', '<dl>\n  <dt>$0</dt>\n  <dd></dd>\n</dl>', 'Description list'],
    'menu': ['tag', '<menu>\n  <li>$0</li>\n</menu>', 'Toolbar or context menu'],
    'table': ['tag', '<table>\n  <thead>\n    <tr><th>$0</th></tr>\n  </thead>\n  <tbody>\n    <tr><td></td></tr>\n  </tbody>\n</table>', 'Data table'],
    'thead': ['tag', '<thead>\n  <tr><th>$0</th></tr>\n</thead>', 'Table header group'],
    'tr': ['tag', '<tr>\n  <td>$0</td>\n</tr>', 'Table row'],
    'col': ['tag', '<col span="1" style="$0" />', 'Table column'],
    'colgroup': ['tag', '<colgroup>\n  <col span="$0" />\n</colgroup>', 'Table column group'],
    'details': ['tag', '<details>\n  <summary>$0</summary>\n  \n</details>', 'Disclosure widget'],
    'dialog': ['tag', '<dialog id="$0">\n  \n</dialog>', 'Modal/non-modal dialog'],
    'figure': ['tag', '<figure>\n  $0\n  <figcaption></figcaption>\n</figure>', 'Self-contained figure'],
    'blockquote': ['tag', '<blockquote cite="$0">\n  \n</blockquote>', 'Block quotation'],
    'style': ['tag', '<style>\n  $0\n</style>', 'Embedded CSS block'],
    'script': ['tag', '<script>\n  $0\n</script>', 'Embedded JavaScript block'],
    'link': ['tag', '<link rel="stylesheet" href="$0" />', 'External resource link'],
    'meta': ['tag', '<meta name="$0" content="" />', 'Document metadata'],
    'base': ['tag', '<base href="$0" />', 'Document base URL'],
    'br': ['tag', '<br />', 'Line break'],
    'hr': ['tag', '<hr />', 'Horizontal divider'],
    'wbr': ['tag', '<wbr />', 'Word break opportunity'],
    'svg': ['tag', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor">$0</svg>', 'Inline SVG vector'],
    'path': ['tag', '<path d="$0" />', 'SVG path geometry'],
    'circle': ['tag', '<circle cx="$0" cy="12" r="6" />', 'SVG circle'],
    'rect': ['tag', '<rect x="$0" y="0" width="24" height="24" rx="4" />', 'SVG rectangle'],
    'progress': ['tag', '<progress value="$0" max="100"></progress>', 'Progress indicator'],
    'meter': ['tag', '<meter value="$0" min="0" max="100"></meter>', 'Scalar measurement gauge'],
    'time': ['tag', '<time datetime="$0"></time>', 'Date/time value'],
    'abbr': ['tag', '<abbr title="$0"></abbr>', 'Abbreviation'],
    'data': ['tag', '<data value="$0"></data>', 'Machine-readable value'],
    'ruby': ['tag', '<ruby>$0<rt></rt></ruby>', 'Ruby annotation container'],
    'area': ['tag', '<area shape="rect" coords="$0" href="" alt="" />', 'Image map area'],
    'map': ['tag', '<map name="$0">\n  \n</map>', 'Image map container'],
    'embed': ['tag', '<embed type="$0" src="" />', 'External plugin content'],
    'object': ['tag', '<object data="$0" type=""></object>', 'Embedded external resource'],
    'param': ['tag', '<param name="$0" value="" />', 'Object parameter'],
    'bdo': ['tag', '<bdo dir="ltr">$0</bdo>', 'Bidirectional text override'],
    'template': ['tag', '<template id="$0">\n  \n</template>', 'HTML template fragment'],
    'slot': ['tag', '<slot name="$0"></slot>', 'Web component slot']
  };

  // Complete HTML5 standard element catalog + essential SVG elements
  const HTML_TAG_SPECS = [
    ['html5 (!)', 'Full HTML5 page template'],
    ['!DOCTYPE', 'HTML5 DOCTYPE declaration'],
    ['!--', 'HTML comment'],
    ['html', 'HTML root element'],
    ['head', 'Document metadata container'],
    ['body', 'Document body'],
    ['base', 'Document base URL'],
    ['link', 'External resource link'],
    ['meta', 'Document metadata'],
    ['style', 'Embedded CSS block'],
    ['title', 'Document title'],
    ['address', 'Contact information'],
    ['article', 'Self-contained article'],
    ['aside', 'Sidebar / tangential content'],
    ['footer', 'Footer section'],
    ['header', 'Header section'],
    ['h1', 'Heading level 1'],
    ['h2', 'Heading level 2'],
    ['h3', 'Heading level 3'],
    ['h4', 'Heading level 4'],
    ['h5', 'Heading level 5'],
    ['h6', 'Heading level 6'],
    ['hgroup', 'Heading group'],
    ['main', 'Main content area'],
    ['nav', 'Navigation links'],
    ['search', 'Search/filtering region'],
    ['section', 'Thematic section'],
    ['blockquote', 'Block quotation'],
    ['dd', 'Description details'],
    ['div', 'Container block'],
    ['dl', 'Description list'],
    ['dt', 'Description term'],
    ['figcaption', 'Figure caption'],
    ['figure', 'Figure container'],
    ['hr', 'Horizontal divider'],
    ['li', 'List item'],
    ['menu', 'Menu list'],
    ['ol', 'Ordered list'],
    ['p', 'Paragraph text'],
    ['pre', 'Preformatted text'],
    ['ul', 'Unordered list'],
    ['a', 'Hyperlink'],
    ['abbr', 'Abbreviation'],
    ['b', 'Bring attention to text'],
    ['bdi', 'Bidirectional isolate'],
    ['bdo', 'Bidirectional override'],
    ['br', 'Line break'],
    ['cite', 'Work title citation'],
    ['code', 'Inline code fragment'],
    ['data', 'Machine-readable value'],
    ['dfn', 'Defining instance of term'],
    ['em', 'Stressed emphasis'],
    ['i', 'Idiomatic / italic text'],
    ['kbd', 'Keyboard user input'],
    ['mark', 'Highlighted text'],
    ['q', 'Short inline quotation'],
    ['rp', 'Ruby fallback parenthesis'],
    ['rt', 'Ruby annotation text'],
    ['ruby', 'Ruby annotation container'],
    ['s', 'Strikethrough text'],
    ['samp', 'Sample program output'],
    ['small', 'Side-comment / small print'],
    ['span', 'Inline container'],
    ['strong', 'Strong importance'],
    ['sub', 'Subscript text'],
    ['sup', 'Superscript text'],
    ['time', 'Date or time value'],
    ['u', 'Unarticulated underline'],
    ['var', 'Math or code variable'],
    ['wbr', 'Word break opportunity'],
    ['area', 'Image map clickable area'],
    ['audio', 'Audio player'],
    ['img', 'Image element'],
    ['map', 'Image map container'],
    ['track', 'Media text track'],
    ['video', 'Video player'],
    ['embed', 'External embedded resource'],
    ['iframe', 'Inline nested browsing frame'],
    ['object', 'Embedded external object'],
    ['param', 'Object parameter'],
    ['picture', 'Responsive image sources'],
    ['portal', 'Embedded portal frame'],
    ['source', 'Media source'],
    ['svg', 'Inline vector graphic'],
    ['math', 'MathML expression'],
    ['canvas', '2D/WebGL graphics canvas'],
    ['noscript', 'Fallback when JS is disabled'],
    ['script', 'JavaScript code block'],
    ['del', 'Deleted text range'],
    ['ins', 'Inserted text range'],
    ['caption', 'Table caption'],
    ['col', 'Table column properties'],
    ['colgroup', 'Table column group'],
    ['table', 'Data table'],
    ['tbody', 'Table body section'],
    ['td', 'Table data cell'],
    ['tfoot', 'Table footer section'],
    ['th', 'Table header cell'],
    ['thead', 'Table header section'],
    ['tr', 'Table row'],
    ['button', 'Interactive button'],
    ['datalist', 'Suggested input options'],
    ['fieldset', 'Grouped form controls'],
    ['form', 'Interactive form'],
    ['input', 'Form input control'],
    ['label', 'Control caption label'],
    ['legend', 'Fieldset caption'],
    ['meter', 'Scalar gauge'],
    ['optgroup', 'Option group'],
    ['option', 'Dropdown option'],
    ['output', 'Calculation result output'],
    ['progress', 'Task progress bar'],
    ['select', 'Dropdown menu'],
    ['textarea', 'Multi-line text area'],
    ['details', 'Expandable details widget'],
    ['dialog', 'Interactive dialog modal'],
    ['summary', 'Disclosure summary toggle'],
    ['slot', 'Shadow DOM slot'],
    ['template', 'Reusable HTML template'],
    ['path', 'SVG path'],
    ['circle', 'SVG circle'],
    ['rect', 'SVG rectangle'],
    ['line', 'SVG line'],
    ['polyline', 'SVG polyline'],
    ['polygon', 'SVG polygon'],
    ['ellipse', 'SVG ellipse'],
    ['g', 'SVG group'],
    ['defs', 'SVG definitions'],
    ['use', 'SVG symbol instance'],
    ['text', 'SVG text node'],
    ['tspan', 'SVG text span']
  ];

  const HTML_TAGS = HTML_TAG_SPECS.map(([label, detail]) => {
    const custom = HTML_CUSTOM_SNIPPETS[label];
    if (custom) {
      return { label, insert: custom[1], kind: custom[0], detail: custom[2] || detail };
    }
    if (HTML_VOID_TAG_SET.has(label)) {
      return { label, insert: `<${label} $0 />`, kind: 'tag', detail };
    }
    if (HTML_MULTILINE_TAG_SET.has(label)) {
      return { label, insert: `<${label}>\n  $0\n</${label}>`, kind: 'tag', detail };
    }
    return { label, insert: `<${label}>$0</${label}>`, kind: 'tag', detail };
  });

  const HTML_ATTR_SPECS = [
    ['class', 'class="$0"', 'CSS class names'],
    ['id', 'id="$0"', 'Unique element ID'],
    ['style', 'style="$0"', 'Inline CSS styles'],
    ['type', 'type="$0"', 'Input / button / media type'],
    ['name', 'name="$0"', 'Form field or meta name'],
    ['value', 'value="$0"', 'Element value'],
    ['href', 'href="$0"', 'Destination URL'],
    ['src', 'src="$0"', 'Media or script URL'],
    ['srcset', 'srcset="$0"', 'Responsive image URLs'],
    ['alt', 'alt="$0"', 'Alternative description text'],
    ['title', 'title="$0"', 'Advisory tooltip text'],
    ['placeholder', 'placeholder="$0"', 'Input hint text'],
    ['for', 'for="$0"', 'Target input ID for label'],
    ['action', 'action="$0"', 'Form submission URL'],
    ['method', 'method="post"', 'Form HTTP method'],
    ['target', 'target="_blank"', 'Link or form browsing context'],
    ['rel', 'rel="noopener noreferrer"', 'Relationship to linked document'],
    ['download', 'download="$0"', 'Download target filename'],
    ['dir', 'dir="rtl"', 'Text direction (rtl/ltr/auto)'],
    ['lang', 'lang="ckb"', 'Language code'],
    ['role', 'role="$0"', 'WAI-ARIA landmark role'],
    ['tabindex', 'tabindex="0"', 'Keyboard focus order'],
    ['hidden', 'hidden', 'Hide element'],
    ['disabled', 'disabled', 'Disable interactive control'],
    ['required', 'required', 'Required form input'],
    ['readonly', 'readonly', 'Read-only input field'],
    ['checked', 'checked', 'Checked checkbox/radio state'],
    ['selected', 'selected', 'Selected option state'],
    ['multiple', 'multiple', 'Allow multiple values/files'],
    ['autofocus', 'autofocus', 'Auto-focus on load'],
    ['autocomplete', 'autocomplete="$0"', 'Browser autofill hint'],
    ['pattern', 'pattern="$0"', 'Validation regex pattern'],
    ['min', 'min="$0"', 'Minimum numeric/date value'],
    ['max', 'max="$0"', 'Maximum numeric/date value'],
    ['step', 'step="$0"', 'Numeric step interval'],
    ['minlength', 'minlength="$0"', 'Minimum character count'],
    ['maxlength', 'maxlength="$0"', 'Maximum character count'],
    ['rows', 'rows="4"', 'Visible textarea rows'],
    ['cols', 'cols="40"', 'Visible textarea columns'],
    ['accept', 'accept="$0"', 'Accepted file types'],
    ['enctype', 'enctype="multipart/form-data"', 'Form encoding type'],
    ['novalidate', 'novalidate', 'Skip native form validation'],
    ['width', 'width="$0"', 'Element width'],
    ['height', 'height="$0"', 'Element height'],
    ['controls', 'controls', 'Show audio/video controls'],
    ['autoplay', 'autoplay', 'Autoplay media'],
    ['loop', 'loop', 'Loop media playback'],
    ['muted', 'muted', 'Mute media audio'],
    ['poster', 'poster="$0"', 'Video preview thumbnail URL'],
    ['preload', 'preload="metadata"', 'Media preloading mode'],
    ['loading', 'loading="lazy"', 'Image/iframe loading strategy'],
    ['decoding', 'decoding="async"', 'Image decoding hint'],
    ['colspan', 'colspan="$0"', 'Columns spanned by cell'],
    ['rowspan', 'rowspan="$0"', 'Rows spanned by cell'],
    ['scope', 'scope="col"', 'Header cell scope'],
    ['open', 'open', 'Expanded details/dialog state'],
    ['datetime', 'datetime="$0"', 'ISO date/time value'],
    ['cite', 'cite="$0"', 'Source quote URL'],
    ['charset', 'charset="UTF-8"', 'Document character encoding'],
    ['content', 'content="$0"', 'Meta tag content value'],
    ['http-equiv', 'http-equiv="$0"', 'Meta pragma directive'],
    ['defer', 'defer', 'Defer script execution'],
    ['async', 'async', 'Execute script asynchronously'],
    ['data-', 'data-$0=""', 'Custom data attribute'],
    ['aria-label', 'aria-label="$0"', 'Accessible label'],
    ['aria-hidden', 'aria-hidden="true"', 'Hide from screen readers'],
    ['contenteditable', 'contenteditable="true"', 'Editable HTML content'],
    ['draggable', 'draggable="true"', 'Enable drag-and-drop'],
    ['spellcheck', 'spellcheck="false"', 'Toggle spell checking'],
    ['viewBox', 'viewBox="0 0 24 24"', 'SVG coordinate box'],
    ['fill', 'fill="$0"', 'SVG fill color'],
    ['stroke', 'stroke="$0"', 'SVG stroke color'],
    ['onclick', 'onclick="$0"', 'Click event handler'],
    ['onchange', 'onchange="$0"', 'Change event handler'],
    ['oninput', 'oninput="$0"', 'Input event handler'],
    ['onsubmit', 'onsubmit="$0"', 'Form submit event handler']
  ];

  const HTML_ATTRS = HTML_ATTR_SPECS.map(([label, insert, detail]) => ({
    label,
    insert,
    kind: 'attr',
    detail
  }));

  const HTML_ATTR_VALUES = {
    type: ['text', 'email', 'password', 'number', 'tel', 'url', 'search', 'date', 'time', 'datetime-local', 'checkbox', 'radio', 'file', 'submit', 'button', 'reset', 'hidden', 'color', 'range', 'module', 'text/javascript', 'text/css'],
    method: ['post', 'get', 'dialog'],
    target: ['_blank', '_self', '_parent', '_top'],
    dir: ['rtl', 'ltr', 'auto'],
    rel: ['stylesheet', 'noopener noreferrer', 'icon', 'preconnect', 'canonical', 'nofollow'],
    loading: ['lazy', 'eager'],
    decoding: ['async', 'sync', 'auto'],
    preload: ['metadata', 'auto', 'none'],
    autocomplete: ['on', 'off', 'name', 'email', 'username', 'current-password', 'new-password'],
    scope: ['col', 'row', 'colgroup', 'rowgroup'],
    charset: ['UTF-8'],
    enctype: ['multipart/form-data', 'application/x-www-form-urlencoded', 'text/plain'],
    kind: ['subtitles', 'captions', 'descriptions', 'chapters', 'metadata'],
    shape: ['rect', 'circle', 'poly', 'default'],
    role: ['button', 'dialog', 'alert', 'navigation', 'main', 'banner', 'contentinfo', 'search', 'tablist', 'tab', 'tabpanel'],
    'aria-hidden': ['true', 'false'],
    contenteditable: ['true', 'false']
  };

  const CSS_PROPS = [
    { label: 'display', insert: 'display: $0;', kind: 'prop', detail: 'Layout display mode' },
    { label: 'flex-direction', insert: 'flex-direction: $0;', kind: 'prop', detail: 'Flex main axis' },
    { label: 'justify-content', insert: 'justify-content: $0;', kind: 'prop', detail: 'Main axis alignment' },
    { label: 'align-items', insert: 'align-items: $0;', kind: 'prop', detail: 'Cross axis alignment' },
    { label: 'grid-template-columns', insert: 'grid-template-columns: repeat($0, minmax(0, 1fr));', kind: 'prop', detail: 'Grid columns' },
    { label: 'gap', insert: 'gap: $0;', kind: 'prop', detail: 'Spacing between items' },
    { label: 'padding', insert: 'padding: $0;', kind: 'prop', detail: 'Inner spacing' },
    { label: 'margin', insert: 'margin: $0;', kind: 'prop', detail: 'Outer spacing' },
    { label: 'background', insert: 'background: $0;', kind: 'prop', detail: 'Background fill/gradient' },
    { label: 'background-color', insert: 'background-color: $0;', kind: 'prop', detail: 'Solid background' },
    { label: 'color', insert: 'color: $0;', kind: 'prop', detail: 'Text color' },
    { label: 'border', insert: 'border: 1px solid $0;', kind: 'prop', detail: 'Element border' },
    { label: 'border-radius', insert: 'border-radius: $0;', kind: 'prop', detail: 'Corner rounding' },
    { label: 'box-shadow', insert: 'box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);', kind: 'prop', detail: 'Drop shadow' },
    { label: 'font-size', insert: 'font-size: $0;', kind: 'prop', detail: 'Text size' },
    { label: 'font-weight', insert: 'font-weight: $0;', kind: 'prop', detail: 'Text weight' },
    { label: 'font-family', insert: 'font-family: $0;', kind: 'prop', detail: 'Typeface family' },
    { label: 'line-height', insert: 'line-height: $0;', kind: 'prop', detail: 'Line spacing' },
    { label: 'width', insert: 'width: $0;', kind: 'prop', detail: 'Element width' },
    { label: 'height', insert: 'height: $0;', kind: 'prop', detail: 'Element height' },
    { label: 'min-height', insert: 'min-height: $0;', kind: 'prop', detail: 'Minimum height' },
    { label: 'max-width', insert: 'max-width: $0;', kind: 'prop', detail: 'Maximum width' },
    { label: 'position', insert: 'position: $0;', kind: 'prop', detail: 'Positioning scheme' },
    { label: 'z-index', insert: 'z-index: $0;', kind: 'prop', detail: 'Stacking order' },
    { label: 'overflow', insert: 'overflow: $0;', kind: 'prop', detail: 'Overflow handling' },
    { label: 'transform', insert: 'transform: $0;', kind: 'prop', detail: '2D / 3D transform' },
    { label: 'transition', insert: 'transition: all 200ms ease;', kind: 'prop', detail: 'Smooth transition' },
    { label: 'backdrop-filter', insert: 'backdrop-filter: blur(14px);', kind: 'prop', detail: 'Glassmorphism blur' },
    { label: 'opacity', insert: 'opacity: $0;', kind: 'prop', detail: 'Transparency 0..1' },
    { label: 'cursor', insert: 'cursor: pointer;', kind: 'prop', detail: 'Mouse cursor' },
    { label: '@media', insert: '@media (max-width: 768px) {\n  $0\n}', kind: 'snip', detail: 'Responsive breakpoint' },
    { label: '@keyframes', insert: '@keyframes $0 {\n  from { opacity: 0; }\n  to { opacity: 1; }\n}', kind: 'snip', detail: 'CSS animation frames' }
  ];

  const CSS_VALUES = {
    display: ['flex', 'grid', 'block', 'inline-flex', 'inline-block', 'none'],
    position: ['relative', 'absolute', 'fixed', 'sticky', 'static'],
    'flex-direction': ['column', 'row', 'column-reverse', 'row-reverse'],
    'justify-content': ['center', 'space-between', 'space-around', 'flex-start', 'flex-end'],
    'align-items': ['center', 'stretch', 'flex-start', 'flex-end', 'baseline'],
    overflow: ['hidden', 'auto', 'scroll', 'visible'],
    cursor: ['pointer', 'default', 'not-allowed', 'grab'],
    'font-weight': ['400', '500', '600', '700', '800']
  };

  const SQL_ITEMS = [
    { label: 'SELECT ... FROM', insert: 'SELECT $0\nFROM ', kind: 'snip', detail: 'Query columns from table' },
    { label: 'SELECT', insert: 'SELECT ', kind: 'kw', detail: 'Select columns' },
    { label: 'FROM', insert: 'FROM ', kind: 'kw', detail: 'Source table' },
    { label: 'WHERE', insert: 'WHERE ', kind: 'kw', detail: 'Filter rows' },
    { label: 'INNER JOIN', insert: 'INNER JOIN $0 ON ', kind: 'kw', detail: 'Inner table join' },
    { label: 'LEFT JOIN', insert: 'LEFT JOIN $0 ON ', kind: 'kw', detail: 'Left outer join' },
    { label: 'GROUP BY', insert: 'GROUP BY ', kind: 'kw', detail: 'Group aggregate rows' },
    { label: 'HAVING', insert: 'HAVING ', kind: 'kw', detail: 'Filter grouped rows' },
    { label: 'ORDER BY', insert: 'ORDER BY $0 DESC', kind: 'kw', detail: 'Sort query results' },
    { label: 'LIMIT', insert: 'LIMIT $0', kind: 'kw', detail: 'Limit row count' },
    { label: 'INSERT INTO', insert: 'INSERT INTO $0 () VALUES ();', kind: 'snip', detail: 'Insert new row' },
    { label: 'UPDATE ... SET', insert: 'UPDATE $0\nSET \nWHERE ;', kind: 'snip', detail: 'Update existing rows' },
    { label: 'DELETE FROM', insert: 'DELETE FROM $0 WHERE ;', kind: 'snip', detail: 'Delete rows' },
    { label: 'CREATE TABLE', insert: 'CREATE TABLE $0 (\n  id INT PRIMARY KEY,\n  name VARCHAR(100)\n);', kind: 'snip', detail: 'Create new table' },
    { label: 'COUNT()', insert: 'COUNT($0)', kind: 'fn', detail: 'Row count aggregate' },
    { label: 'SUM()', insert: 'SUM($0)', kind: 'fn', detail: 'Sum aggregate' },
    { label: 'AVG()', insert: 'AVG($0)', kind: 'fn', detail: 'Average aggregate' },
    { label: 'COALESCE()', insert: 'COALESCE($0, 0)', kind: 'fn', detail: 'Fallback non-null value' },
    { label: 'CASE WHEN', insert: 'CASE WHEN $0 THEN  ELSE  END', kind: 'snip', detail: 'Conditional expression' },
    { label: 'DISTINCT', insert: 'DISTINCT ', kind: 'kw', detail: 'Unique values' },
    { label: 'BETWEEN', insert: 'BETWEEN $0 AND ', kind: 'kw', detail: 'Range filter' }
  ];

  const PYTHON_ITEMS = [
    { label: 'def', insert: 'def $0():\n    ', kind: 'snip', detail: 'Define function' },
    { label: 'class', insert: 'class $0:\n    def __init__(self):\n        ', kind: 'snip', detail: 'Define class' },
    { label: 'if', insert: 'if $0:\n    ', kind: 'snip', detail: 'If condition' },
    { label: 'elif', insert: 'elif $0:\n    ', kind: 'kw', detail: 'Else-if branch' },
    { label: 'else', insert: 'else:\n    ', kind: 'kw', detail: 'Else branch' },
    { label: 'for ... in', insert: 'for item in $0:\n    ', kind: 'snip', detail: 'For-in loop' },
    { label: 'for enumerate', insert: 'for idx, item in enumerate($0):\n    ', kind: 'snip', detail: 'Loop with index' },
    { label: 'while', insert: 'while $0:\n    ', kind: 'snip', detail: 'While loop' },
    { label: 'try / except', insert: 'try:\n    $0\nexcept Exception as err:\n    print(err)', kind: 'snip', detail: 'Exception handling' },
    { label: 'print()', insert: 'print($0)', kind: 'fn', detail: 'Print to stdout' },
    { label: 'len()', insert: 'len($0)', kind: 'fn', detail: 'Length of collection' },
    { label: 'range()', insert: 'range($0)', kind: 'fn', detail: 'Numeric range' },
    { label: 'enumerate()', insert: 'enumerate($0)', kind: 'fn', detail: 'Index-value pairs' },
    { label: 'sorted()', insert: 'sorted($0)', kind: 'fn', detail: 'Return sorted list' },
    { label: 'isinstance()', insert: 'isinstance($0, str)', kind: 'fn', detail: 'Type check' },
    { label: 'return', insert: 'return $0', kind: 'kw', detail: 'Return value' },
    { label: 'import', insert: 'import $0', kind: 'kw', detail: 'Import module' },
    { label: 'from ... import', insert: 'from $0 import ', kind: 'kw', detail: 'Import symbol' },
    { label: 'True', insert: 'True', kind: 'kw', detail: 'Boolean true' },
    { label: 'False', insert: 'False', kind: 'kw', detail: 'Boolean false' },
    { label: 'None', insert: 'None', kind: 'kw', detail: 'Null literal' }
  ];

  const PHP_ITEMS = [
    { label: '<?php', insert: '<?php\n$0\n?>', kind: 'snip', detail: 'PHP script block' },
    { label: 'echo', insert: 'echo $0;', kind: 'kw', detail: 'Output string' },
    { label: 'function', insert: 'function $0() {\n    \n}', kind: 'snip', detail: 'Define PHP function' },
    { label: 'class', insert: 'class $0 {\n    public function __construct() {\n        \n    }\n}', kind: 'snip', detail: 'Define PHP class' },
    { label: 'foreach', insert: 'foreach ($0 as $key => $value) {\n    \n}', kind: 'snip', detail: 'Iterate array' },
    { label: 'if', insert: 'if ($0) {\n    \n}', kind: 'snip', detail: 'Conditional block' },
    { label: 'elseif', insert: 'elseif ($0) {\n    \n}', kind: 'kw', detail: 'Else-if branch' },
    { label: 'return', insert: 'return $0;', kind: 'kw', detail: 'Return from function' },
    { label: 'strtoupper()', insert: 'strtoupper($0)', kind: 'fn', detail: 'Uppercase string' },
    { label: 'strtolower()', insert: 'strtolower($0)', kind: 'fn', detail: 'Lowercase string' },
    { label: 'strlen()', insert: 'strlen($0)', kind: 'fn', detail: 'String length' },
    { label: 'count()', insert: 'count($0)', kind: 'fn', detail: 'Array count' },
    { label: 'json_encode()', insert: 'json_encode($0)', kind: 'fn', detail: 'Convert to JSON' },
    { label: 'isset()', insert: 'isset($0)', kind: 'fn', detail: 'Check if variable is set' }
  ];

  /* =========================================================================
   * CONTEXT & SCORING ENGINE
   * ========================================================================= */

  function extractLocalSymbols(code, currentWord) {
    const seen = new Set();
    const out = [];
    // Include $vars (PHP), --css-vars, and normal identifiers >= 2 chars
    const re = /(?:--[A-Za-z0-9_-]+|\$[A-Za-z_]\w*|[A-Za-z_][A-Za-z0-9_]{1,36})/g;
    let m;
    while ((m = re.exec(code)) !== null) {
      const w = m[0];
      if (w === currentWord || seen.has(w)) continue;
      seen.add(w);
      out.push({ label: w, insert: w, kind: 'var', detail: 'In current file' });
      if (out.length >= 60) break;
    }
    return out;
  }

  function scoreMatch(query, target, allowExact = false) {
    if (!query) return 1;
    const q = query.toLowerCase();
    const t = target.toLowerCase();
    if (t === q) return allowExact ? 115 : 0; // Allow exact match for tag expansions
    if (t.startsWith(q)) return 100 - (t.length - q.length) * 0.1;

    // CamelCase / word-boundary acronym or subsequence match (e.g. "gbi" -> "getElementById")
    let qi = 0;
    let boundaryHits = 0;
    for (let ti = 0; ti < t.length && qi < q.length; ti++) {
      if (t[ti] === q[qi]) {
        const isBoundary = ti === 0 || !/[a-z0-9]/i.test(target[ti - 1]) || (target[ti] >= 'A' && target[ti] <= 'Z');
        if (isBoundary) boundaryHits++;
        qi++;
      }
    }
    if (qi === q.length) {
      return 45 + boundaryHits * 6 - t.length * 0.05;
    }
    return -1;
  }

  function findOpenHtmlTags(beforeMarkup) {
    const cleaned = beforeMarkup
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
      .replace(/<style\b[\s\S]*?<\/style\s*>/gi, '');
    const stack = [];
    const tagRe = /<(\/?)([A-Za-z][A-Za-z0-9:-]*)\b([^>]*)>/g;
    let m;
    while ((m = tagRe.exec(cleaned)) !== null) {
      const isClose = m[1] === '/';
      const rawName = m[2];
      const lower = rawName.toLowerCase();
      const attrs = m[3] || '';
      if (isClose) {
        for (let idx = stack.length - 1; idx >= 0; idx--) {
          if (stack[idx].lower === lower) {
            stack.splice(idx);
            break;
          }
        }
      } else if (!HTML_VOID_TAG_SET.has(lower) && !/\/\s*$/.test(attrs)) {
        stack.push({ name: rawName, lower });
      }
    }
    const seen = new Set();
    const open = [];
    for (let i = stack.length - 1; i >= 0; i--) {
      if (seen.has(stack[i].lower)) continue;
      seen.add(stack[i].lower);
      open.push(stack[i].name);
    }
    return open;
  }

  function getTagQuoteState(tagFragment) {
    let q = null;
    for (let i = 0; i < tagFragment.length; i++) {
      const c = tagFragment[i];
      if (q) {
        if (c === q) q = null;
      } else if (c === '"' || c === "'") {
        q = c;
      }
    }
    return q;
  }

  function isInsideCommentOrString(beforeCursor, lang) {
    const lineStart = beforeCursor.lastIndexOf('\n') + 1;
    const curLine = beforeCursor.slice(lineStart);
    if (lang === 'vb6') {
      // Count quotes on line
      let inStr = false;
      for (let i = 0; i < curLine.length; i++) {
        if (curLine[i] === '"') inStr = !inStr;
        else if (!inStr && curLine[i] === "'") return 'comment';
      }
      if (inStr) return 'string';
    } else if (lang === 'js' || lang === 'css' || lang === 'php') {
      const lastOpenBlock = beforeCursor.lastIndexOf('/*');
      const lastCloseBlock = beforeCursor.lastIndexOf('*/');
      if (lastOpenBlock > lastCloseBlock) return 'comment';
      if (lang !== 'css') {
        let q = null;
        for (let i = 0; i < curLine.length; i++) {
          const ch = curLine[i];
          if (q) {
            if (ch === '\\') { i++; continue; }
            if (ch === q) q = null;
          } else {
            if (ch === '"' || ch === "'" || ch === '`') q = ch;
            else if (ch === '/' && curLine[i + 1] === '/') return 'comment';
          }
        }
        if (q) return 'string';
      }
    } else if (lang === 'python') {
      let q = null;
      for (let i = 0; i < curLine.length; i++) {
        const ch = curLine[i];
        if (q) {
          if (ch === '\\') { i++; continue; }
          if (ch === q) q = null;
        } else {
          if (ch === '"' || ch === "'") q = ch;
          else if (ch === '#') return 'comment';
        }
      }
      if (q) return 'string';
    } else if (lang === 'sql') {
      if (/--[^\n]*$/.test(curLine)) return 'comment';
    }
    return null;
  }

  function resolveEffectiveContextLang(lang, beforeCursor) {
    if (lang === 'html') {
      const openStyle = beforeCursor.toLowerCase().lastIndexOf('<style');
      const closeStyle = beforeCursor.toLowerCase().lastIndexOf('</style');
      if (openStyle > closeStyle) {
        const gtAfter = beforeCursor.indexOf('>', openStyle);
        if (gtAfter !== -1) return 'css';
      }
      const openScript = beforeCursor.toLowerCase().lastIndexOf('<script');
      const closeScript = beforeCursor.toLowerCase().lastIndexOf('</script');
      if (openScript > closeScript) {
        const gtAfter = beforeCursor.indexOf('>', openScript);
        if (gtAfter !== -1) return 'js';
      }
    }
    if (lang === 'php') {
      const openPhp = beforeCursor.lastIndexOf('<?');
      const closePhp = beforeCursor.lastIndexOf('?>');
      if (openPhp <= closePhp) return 'html';
    }
    return lang;
  }

  /**
   * Compute ranked autocomplete suggestions for current editor text & caret offset.
   * Returns { replaceStart, replaceEnd, query, items: [...] } or null if none.
   */
  function getSuggestions(fullCode, cursorPos, baseLang) {
    const code = String(fullCode || '');
    const before = code.slice(0, cursorPos);
    const ctxLang = resolveEffectiveContextLang(baseLang || 'js', before);

    // Skip if typing inside comments or normal code strings
    const skipState = isInsideCommentOrString(before, ctxLang);
    if (skipState === 'comment') return null;
    if (skipState === 'string' && ctxLang !== 'html' && ctxLang !== 'css') return null;

    // 1. HTML / XML Context (`</close`, `<tag`, `<tag attr="val"`, `<tag attr`, or bare tag)
    if (ctxLang === 'html' || ctxLang === 'xml') {
      // Closing tag `</` or `</prefix`
      const tagCloseM = /<\/([A-Za-z0-9:-]*)$/.exec(before);
      if (tagCloseM) {
        const q = tagCloseM[1];
        const replaceStart = cursorPos - tagCloseM[0].length;
        const openTags = findOpenHtmlTags(before);
        const openSet = new Set(openTags.map((t) => t.toLowerCase()));
        const pool = [...openTags];
        if (ctxLang === 'html') {
          for (const item of HTML_TAGS) {
            if (item.kind !== 'tag' || HTML_VOID_TAG_SET.has(item.label) || openSet.has(item.label)) continue;
            pool.push(item.label);
          }
        }
        const ranked = pool
          .map((tagName) => {
            const isOpen = openSet.has(tagName.toLowerCase());
            const openBoost = isOpen ? Math.max(20, 60 - openTags.indexOf(tagName) * 5) : 0;
            const s = q ? scoreMatch(q, tagName, true) : (isOpen ? 50 : 10);
            if (s <= 0) return null;
            return {
              label: `</${tagName}>`,
              insert: `</${tagName}>`,
              kind: 'tag',
              detail: isOpen ? `Close open <${tagName}>` : 'Closing tag',
              _score: s + openBoost
            };
          })
          .filter(Boolean)
          .sort((a, b) => b._score - a._score)
          .slice(0, 10);
        return ranked.length ? { replaceStart, replaceEnd: cursorPos, query: q, items: ranked } : null;
      }

      // Opening tag `<` or `<prefix`
      const tagOpenM = /<([A-Za-z0-9!-]*)$/.exec(before);
      if (tagOpenM) {
        const q = tagOpenM[1];
        const replaceStart = cursorPos - tagOpenM[0].length;
        const ranked = HTML_TAGS
          .map((item) => ({ ...item, _score: q ? scoreMatch(q, item.label, true) : 50 }))
          .filter((item) => item._score > 0)
          .sort((a, b) => b._score - a._score)
          .slice(0, 12);
        return ranked.length ? { replaceStart, replaceEnd: cursorPos, query: q, items: ranked } : null;
      }

      // Inside open tag `<div attr="val"` or `<div cla`
      const lastLt = before.lastIndexOf('<');
      const lastGt = before.lastIndexOf('>');
      if (lastLt > lastGt && !/^<\s*[\/!]/.test(before.slice(lastLt))) {
        const tagFrag = before.slice(lastLt);
        const insideQuote = getTagQuoteState(tagFrag);
        if (insideQuote) {
          const valM = /([A-Za-z0-9:-]+)\s*=\s*["']([^"']*)$/.exec(tagFrag);
          if (valM) {
            const attrName = valM[1].toLowerCase();
            const q = valM[2];
            const values = HTML_ATTR_VALUES[attrName];
            if (values) {
              const replaceStart = cursorPos - q.length;
              const ranked = values
                .map((v) => ({
                  label: v,
                  insert: v,
                  kind: 'kw',
                  detail: `${attrName} value`,
                  _score: q ? scoreMatch(q, v, false) : 60
                }))
                .filter((x) => x._score > 0)
                .sort((a, b) => b._score - a._score)
                .slice(0, 10);
              if (ranked.length) return { replaceStart, replaceEnd: cursorPos, query: q, items: ranked };
            }
          }
          return null;
        }

        const attrM = /\s([A-Za-z0-9:-]*)$/.exec(tagFrag);
        if (attrM) {
          const q = attrM[1];
          const replaceStart = cursorPos - q.length;
          const ranked = HTML_ATTRS
            .map((item) => ({ ...item, _score: q ? scoreMatch(q, item.label, false) : 40 }))
            .filter((item) => item._score > 0)
            .sort((a, b) => b._score - a._score)
            .slice(0, 10);
          return ranked.length ? { replaceStart, replaceEnd: cursorPos, query: q, items: ranked } : null;
        }
      }

      // Bare Emmet shortcut `!` or tag word like `div`, `video`, `section`
      const bareM = /(?:^|[\s>])([!A-Za-z][A-Za-z0-9]*)$/.exec(before);
      if (bareM) {
        const q = bareM[1];
        const lineStart = before.lastIndexOf('\n') + 1;
        const prefixBeforeWord = before.slice(lineStart, cursorPos - q.length).trim();
        const atBoundary = prefixBeforeWord === '' || prefixBeforeWord.endsWith('>');
        if (q === '!' || atBoundary || q.length >= 2) {
          const replaceStart = cursorPos - q.length;
          const ranked = HTML_TAGS
            .map((item) => ({
              ...item,
              _score: q === '!' && item.label.includes('!') ? 120 : scoreMatch(q, item.label, true)
            }))
            .filter((item) => item._score > 0)
            .sort((a, b) => b._score - a._score)
            .slice(0, 12);
          return ranked.length ? { replaceStart, replaceEnd: cursorPos, query: q, items: ranked } : null;
        }
      }
      return null;
    }

    // 2. CSS Context (`property: value` vs property name)
    if (ctxLang === 'css') {
      const valM = /([A-Za-z-]+)\s*:\s*([A-Za-z0-9-]*)$/.exec(before);
      if (valM) {
        const propName = valM[1].toLowerCase();
        const q = valM[2];
        const candidates = CSS_VALUES[propName];
        if (candidates) {
          const replaceStart = cursorPos - q.length;
          const ranked = candidates
            .map((v) => ({ label: v, insert: v, kind: 'kw', detail: `${propName} value`, _score: q ? scoreMatch(q, v) : 60 }))
            .filter((x) => x._score > 0)
            .sort((a, b) => b._score - a._score)
            .slice(0, 8);
          if (ranked.length) return { replaceStart, replaceEnd: cursorPos, query: q, items: ranked };
        }
      }
    }

    // 3. Dot Member Access (`obj.prefix`) for JS & VB6
    if (ctxLang === 'js' || ctxLang === 'vb6') {
      const dotM = /([A-Za-z_$][\w$]*)\.([A-Za-z0-9_$]*)$/.exec(before);
      if (dotM) {
        const objName = dotM[1].toLowerCase();
        const q = dotM[2];
        const replaceStart = cursorPos - q.length;
        const table = ctxLang === 'vb6' ? VB6_DOT_PROPS : JS_DOT_PROPS;
        const pool = table[objName] || (ctxLang === 'vb6' ? VB6_DOT_PROPS._control : JS_DOT_PROPS._member);
        const ranked = pool
          .map((item) => ({ ...item, _score: q ? scoreMatch(q, item.label) : 60 }))
          .filter((item) => item._score > 0)
          .sort((a, b) => b._score - a._score)
          .slice(0, 8);
        return ranked.length ? { replaceStart, replaceEnd: cursorPos, query: q, items: ranked } : null;
      }
    }

    // 4. General Prefix / Word Match
    const wordM = /([@$A-Za-z_-][A-Za-z0-9_$-]*)$/.exec(before);
    if (!wordM) return null;
    const q = wordM[1];
    // Require at least 1 character (2 for SQL/Python unless `@` or `$`)
    if (q.length < 1) return null;

    const replaceStart = cursorPos - q.length;
    let catalog = JS_ITEMS;
    if (ctxLang === 'vb6') catalog = VB6_ITEMS;
    else if (ctxLang === 'css') catalog = CSS_PROPS;
    else if (ctxLang === 'sql') catalog = SQL_ITEMS;
    else if (ctxLang === 'python') catalog = PYTHON_ITEMS;
    else if (ctxLang === 'php') catalog = PHP_ITEMS;

    const locals = extractLocalSymbols(code, q);
    const seenLabels = new Set();
    const candidates = [];

    for (const item of catalog) {
      const s = scoreMatch(q, item.label);
      if (s > 0) {
        seenLabels.add(item.label.toLowerCase());
        candidates.push({ ...item, _score: s + 10 });
      }
    }
    for (const loc of locals) {
      if (seenLabels.has(loc.label.toLowerCase())) continue;
      const s = scoreMatch(q, loc.label);
      if (s > 0) {
        candidates.push({ ...loc, _score: s });
      }
    }

    candidates.sort((a, b) => b._score - a._score);
    const top = candidates.slice(0, 8);
    return top.length ? { replaceStart, replaceEnd: cursorPos, query: q, items: top } : null;
  }

  /**
   * Apply chosen completion item cleanly, respecting current line indentation and `$0` cursor marker.
   * Returns { text, cursorPos }.
   */
  function applyCompletion(fullCode, replaceStart, replaceEnd, item) {
    const code = String(fullCode || '');
    const before = code.slice(0, replaceStart);
    const after = code.slice(replaceEnd);

    // Current line leading indentation
    const lineStart = before.lastIndexOf('\n') + 1;
    const linePrefix = before.slice(lineStart);
    const indentMatch = /^([ \t]*)/.exec(linePrefix);
    const baseIndent = indentMatch ? indentMatch[1] : '';

    // Indent multi-line snippet lines cleanly
    let rawInsert = item.insert;
    if (rawInsert.includes('\n')) {
      const lines = rawInsert.split('\n');
      rawInsert = lines.map((l, idx) => (idx === 0 ? l : baseIndent + l)).join('\n');
    }

    const markerIdx = rawInsert.indexOf('$0');
    const cleanInsert = markerIdx !== -1 ? rawInsert.replace('$0', '') : rawInsert;
    const finalCursor = replaceStart + (markerIdx !== -1 ? markerIdx : cleanInsert.length);

    return {
      text: before + cleanInsert + after,
      cursorPos: finalCursor
    };
  }

  return {
    getSuggestions,
    applyCompletion
  };
});
