const assert = require('assert');
const Formatters = require('../js/formatters/web.js');
const Highlighter = require('../js/highlighter.js');
const Runner = require('../js/runner.js');
const Autocomplete = require('../js/autocomplete.js');
const PT = require('../js/packet-tracer.js');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

function stripHtmlToPlain(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

// 1. VB6 Tests
test('VB6 formats Sub, If/ElseIf/Else/End If, Select Case, single-line If, continuations, strings, comments', () => {
  const messy = `option explicit
private sub Foo()
dim x as integer
x=-1
if x=1 then y=2
if x<0 then
select case x
case -1
msgbox "He said ""Hi If Then""",vbinformation
case else
x=0
end select
elseif x=2 then
x=3
else
x=4
end if
lbl.Caption="A" & _
"B"
' keep if then inside comment lowercase
end sub`;

  const out = Formatters.formatCode('vb6', messy, { indent: '4', keywordCase: 'smart' });
  const expected = [
    'Option Explicit',
    'Private Sub Foo()',
    '    Dim x As Integer',
    '    x = -1',
    '    If x = 1 Then y = 2',
    '    If x < 0 Then',
    '        Select Case x',
    '            Case -1',
    '                MsgBox "He said ""Hi If Then""", vbInformation',
    '            Case Else',
    '                x = 0',
    '        End Select',
    '    ElseIf x = 2 Then',
    '        x = 3',
    '    Else',
    '        x = 4',
    '    End If',
    '    lbl.Caption = "A" & _',
    '        "B"',
    "    ' keep if then inside comment lowercase",
    'End Sub'
  ].join('\n');

  assert.strictEqual(out, expected);
});

test('VB6 .frm Begin/End designer block vs standalone End statement', () => {
  const frm = `VERSION 5.00
Begin VB.Form Form1
Caption="Hello"
Begin VB.CommandButton cmdOk
Caption="OK"
End
End
Private Sub cmdOk_Click()
If True Then
End
End If
End Sub`;
  const out = Formatters.formatCode('vb6', frm, { indent: '2' });
  const lines = out.split('\n');
  assert.strictEqual(lines[0], 'VERSION 5.00');
  assert.strictEqual(lines[1], 'Begin VB.Form Form1');
  assert.strictEqual(lines[2], '  Caption = "Hello"');
  assert.strictEqual(lines[3], '  Begin VB.CommandButton cmdOk');
  assert.strictEqual(lines[4], '    Caption = "OK"');
  assert.strictEqual(lines[5], '  End');
  assert.strictEqual(lines[6], 'End');
  assert.strictEqual(lines[7], 'Private Sub cmdOk_Click()');
  assert.strictEqual(lines[8], '  If True Then');
  assert.strictEqual(lines[9], '    End');
  assert.strictEqual(lines[10], '  End If');
  assert.strictEqual(lines[11], 'End Sub');
});

// 2. HTML + embedded CSS + JS Tests
test('HTML formats nested markup, embedded style & script, void tags, and inline text', () => {
  const messy = `<!DOCTYPE html><html><head><title>App</title><style>body{margin:0;color:#fff}.a:hover{opacity:.8}</style></head><body><div class="box"><img src="a.png" alt="pic"><p>Hello</p></div><script>const x=1+2;function go(){return x>0?x:-x;}</script></body></html>`;
  const out = Formatters.formatCode('html', messy, { indent: '2' });
  assert(out.includes('<!DOCTYPE html>'));
  assert(out.includes('  <head>\n    <title>App</title>'));
  assert(out.includes('      body {\n        margin: 0;\n        color: #fff;\n      }'));
  assert(out.includes('      .a:hover {'));
  assert(out.includes('      <img src="a.png" alt="pic">\n      <p>Hello</p>'));
  assert(out.includes('      const x = 1 + 2;\n      function go() {\n        return x > 0 ? x : -x;\n      }'));
});

test('HTML minify shrinks whitespace while preserving text/attributes', () => {
  const html = `<div>\n  <!-- comment -->\n  <p class="hi">Hello World</p>\n</div>`;
  const mini = Formatters.minifyCode('html', html);
  assert.strictEqual(mini, '<div><p class="hi">Hello World</p></div>');
});

// 3. JavaScript Tests
test('JS handles regex literals, template literals, switch/case, for headers, objects, ternary, ++', () => {
  const messy = `const re=/^[a-z]+\\/$/gi;const msg=\`hi \${user.name}\`;function test(arr){switch(arr.length){case 0:return++count;default:for(let i=0;i<arr.length;i++){console.log(arr[i]);}}const obj={a:1,b:2,nested:{ok:true}};return obj.a?obj.b:0;}`;
  const out = Formatters.formatCode('js', messy, { indent: '2' });
  assert(out.includes('const re = /^[a-z]+\\/$/gi;'));
  assert(out.includes('const msg = `hi ${user.name}`;'));
  assert(out.includes('  switch (arr.length) {\n    case 0:\n      return ++count;\n    default:\n      for (let i = 0; i < arr.length; i++) {'));
  assert(out.includes('const obj = {\n    a: 1,\n    b: 2,\n    nested: { ok: true }\n  };'));
  assert(out.includes('return obj.a ? obj.b : 0;'));
});

test('JS minify handles adjacent identifiers and ++ safely', () => {
  const js = `function add(a, b) { // comment\n  return a + b;\n}`;
  const mini = Formatters.minifyCode('js', js);
  assert.strictEqual(mini, 'function add(a,b){return a+b;}');
});

// 4. CSS Tests
test('CSS preserves pseudo-classes, @media, and declarations', () => {
  const css = `.btn:hover,.btn:focus{color:red;background:url("a:b.png")}@media (min-width:600px){.btn{padding:8px 12px}}`;
  const out = Formatters.formatCode('css', css, { indent: '2' });
  assert(out.includes('.btn:hover,\n.btn:focus {\n  color: red;\n  background: url("a:b.png");\n}'));
  assert(out.includes('@media (min-width: 600px) {\n  .btn {\n    padding: 8px 12px;\n  }\n}'));
});

// 5. JSON Tests
test('JSON formats & sorts keys and detects invalid JSON', () => {
  const raw = `{"z":1,"a":{"d":4,"b":2}}`;
  const out = Formatters.formatCode('json', raw, { indent: '2', sortJson: true });
  assert.strictEqual(out, '{\n  "a": {\n    "b": 2,\n    "d": 4\n  },\n  "z": 1\n}');
  const diag = Formatters.validateCode('json', '{"a": }');
  assert.strictEqual(diag.level, 'error');
});

// 6. SQL Tests
test('SQL formats SELECT, JOIN, WHERE, AND, subqueries cleanly', () => {
  const sql = `select u.id, u.name from users u inner join orders o on o.user_id = u.id where u.active = 1 and o.total between 10 and 50 and u.id in (select id from vips where level >= 2) order by u.id desc;`;
  const out = Formatters.formatCode('sql', sql, { indent: '2' });
  assert(out.startsWith('SELECT\n  u.id,\n  u.name\nFROM users u'));
  assert(out.includes('WHERE u.active = 1\n  AND o.total BETWEEN 10 AND 50'));
  assert(out.includes('SELECT\n    id\n  FROM vips'));
});

// 7. PHP Tests
test('PHP formats mixed PHP and HTML cleanly', () => {
  const php = `<?php\n$user=['name'=>'Hama','role'=>'admin'];if($user['role']==='admin'){echo $user['name'];}?><p>Done</p>`;
  const out = Formatters.formatCode('php', php, { indent: '2' });
  assert(out.includes('<?php'));
  assert(out.includes("  $user = ['name' => 'Hama', 'role' => 'admin'];"));
  assert(out.includes('<p>Done</p>'));
});

// 8. Python Tests
test('Python cleans operator spacing while keeping indentation and keyword args', () => {
  const py = `def greet(name,count=1):\n  if count>0:\n    return name*count`;
  const out = Formatters.formatCode('python', py, { indent: '4' });
  assert.strictEqual(out, 'def greet(name, count=1):\n    if count > 0:\n        return name * count');
});

// 9. Auto-Detection Tests
test('Auto-detector identifies VB6, HTML, JS, CSS, JSON, PHP, SQL, Python accurately', () => {
  assert.strictEqual(Highlighter.detectLanguage('Private Sub Form_Load()\nDim x As Long\nEnd Sub'), 'vb6');
  assert.strictEqual(Highlighter.detectLanguage('<!DOCTYPE html><html><body>Hi</body></html>'), 'html');
  assert.strictEqual(Highlighter.detectLanguage('const fn = (a) => a * 2;'), 'js');
  assert.strictEqual(Highlighter.detectLanguage('body { display: flex; color: #fff; }'), 'css');
  assert.strictEqual(Highlighter.detectLanguage('{"ok": true, "count": 3}'), 'json');
  assert.strictEqual(Highlighter.detectLanguage('<?php echo "hi"; ?>'), 'php');
  assert.strictEqual(Highlighter.detectLanguage('SELECT id, name FROM users WHERE active = 1'), 'sql');
  assert.strictEqual(Highlighter.detectLanguage('def add(a, b):\n    return a + b'), 'python');
  assert.strictEqual(Highlighter.detectLanguage('', 'Module1.bas'), 'vb6');
});

// 10. Highlighter Character Preservation (Crucial for zero cursor drift!)
test('Syntax highlighter preserves exact characters without shifting text', () => {
  const samples = [
    { lang: 'vb6', code: 'Private Sub Foo()\n    MsgBox "a & b <> c"\nEnd Sub' },
    { lang: 'html', code: '<div class="a & b" data-x="1">Text < 5\n  <span>ok</span>\n</div>' },
    { lang: 'js', code: 'const x = a < b && c > d ? `ok ${1}` : "no";\n' },
    { lang: 'css', code: '.a:hover { content: "<hi>"; color: #22d3ee; }' },
    { lang: 'json', code: '{\n  "k": "v & <1>"\n}' },
    { lang: 'sql', code: "SELECT * FROM users WHERE name <> 'A & B';" },
    { lang: 'python', code: 'def f(x):\n    return x < 10 and "ok" # note' }
  ];
  for (const s of samples) {
    const html = Highlighter.highlight(s.code, s.lang);
    const plain = stripHtmlToPlain(html);
    const expectedPlain = s.code.endsWith('\n') ? s.code + ' ' : s.code;
    assert.strictEqual(plain, expectedPlain, `Mismatch for ${s.lang}`);
  }
});

// 11. Diff Engine
test('Line diff engine detects additions and deletions', () => {
  const ops = Formatters.computeLineDiff('a\nb\nc', 'a\nb2\nc\nd');
  assert(ops.some((o) => o.type === 'del' && o.line === 'b'));
  assert(ops.some((o) => o.type === 'add' && o.line === 'b2'));
  assert(ops.some((o) => o.type === 'add' && o.line === 'd'));
});

// 12. Smart Autocomplete Tests
test('Autocomplete provides VB6 dot props, local symbols, HTML/CSS/JS embedded contexts, and camelCase matches', () => {
  // VB6 dot completion
  const vbDot = Autocomplete.getSuggestions('lblStatus.Ca', 12, 'vb6');
  assert(vbDot && vbDot.items.some((i) => i.label === 'Caption'));

  // VB6 local variable symbol extraction
  const vbLocal = Autocomplete.getSuggestions('Dim m_UserCount As Long\nm_Us', 28, 'vb6');
  assert(vbLocal && vbLocal.items.some((i) => i.label === 'm_UserCount' && i.kind === 'var'));

  // JS camelCase / subsequence matching (gbi -> getElementById)
  const jsDot = Autocomplete.getSuggestions('document.gbi', 12, 'js');
  assert(jsDot && jsDot.items.some((i) => i.label === 'getElementById'));

  // HTML tag & attribute completion
  const htmlTag = Autocomplete.getSuggestions('<bu', 3, 'html');
  assert(htmlTag && htmlTag.items[0].label === 'button');
  const htmlAttr = Autocomplete.getSuggestions('<div cla', 8, 'html');
  assert(htmlAttr && htmlAttr.items[0].label === 'class');

  // Embedded <style> inside HTML switches to CSS values
  const embCss = Autocomplete.getSuggestions('<style>body{display: fl', 23, 'html');
  assert(embCss && embCss.items.some((i) => i.label === 'flex'));

  // Embedded <script> inside HTML switches to JS
  const embJs = Autocomplete.getSuggestions('<script>console.l', 17, 'html');
  assert(embJs && embJs.items.some((i) => i.label === 'log'));

  // Does not suggest inside comments
  const inComment = Autocomplete.getSuggestions("// console.l", 12, 'js');
  assert.strictEqual(inComment, null);

  // Applies snippet with indentation and `$0` caret placement
  const applied = Autocomplete.applyCompletion('    If', 4, 6, { insert: 'If $0 Then\n    \nEnd If' });
  assert.strictEqual(applied.text, '    If  Then\n        \n    End If');
  assert.strictEqual(applied.cursorPos, 7);
});

test('HTML includes all standard HTML5 tags, exact tag expansion, closing tags, attr values, and formatter tags', () => {
  const allHtmlTags = [
    'html', 'head', 'body', 'base', 'link', 'meta', 'style', 'title',
    'address', 'article', 'aside', 'footer', 'header', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hgroup', 'main', 'nav', 'search', 'section',
    'blockquote', 'dd', 'div', 'dl', 'dt', 'figcaption', 'figure', 'hr', 'li', 'menu', 'ol', 'p', 'pre', 'ul',
    'a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'cite', 'code', 'data', 'dfn', 'em', 'i', 'kbd', 'mark', 'q', 'rp', 'rt', 'ruby', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'wbr',
    'area', 'audio', 'img', 'map', 'track', 'video',
    'embed', 'iframe', 'object', 'param', 'picture', 'portal', 'source',
    'svg', 'math', 'canvas', 'noscript', 'script',
    'del', 'ins',
    'caption', 'col', 'colgroup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr',
    'button', 'datalist', 'fieldset', 'form', 'input', 'label', 'legend', 'meter', 'optgroup', 'option', 'output', 'progress', 'select', 'textarea',
    'details', 'dialog', 'summary', 'slot', 'template'
  ];
  for (const tag of allHtmlTags) {
    const query = `<${tag}`;
    const res = Autocomplete.getSuggestions(query, query.length, 'html');
    assert(res && res.items.some((i) => i.label === tag), `Missing HTML tag suggestion for <${tag}>`);
    assert.strictEqual(res.items[0].label, tag, `Exact match <${tag}> should rank first`);
  }

  // Bare word exact match expands cleanly
  const bareDiv = Autocomplete.getSuggestions('div', 3, 'html');
  assert(bareDiv && bareDiv.items[0].label === 'div' && bareDiv.items[0].insert.includes('</div>'));

  // Closing tag completion suggests unclosed tags LIFO
  const closeSug = Autocomplete.getSuggestions('<div><section><p>hi</', 21, 'html');
  assert(closeSug && closeSug.items[0].label === '</p>');
  assert(closeSug.items.some((i) => i.label === '</section>'));

  // Attribute value completion inside quotes
  const attrVal = Autocomplete.getSuggestions('<input type="em', 15, 'html');
  assert(attrVal && attrVal.items.some((i) => i.label === 'email'));

  // Formatting void/inline modern HTML5 tags
  const formatted = Formatters.formatCode('html', '<details><summary>Info</summary><p>Hello<wbr>World <mark>ok</mark></p></details>', { indent: '2' });
  assert(formatted.includes('<summary>Info</summary>') && formatted.includes('<wbr>'));
  assert.strictEqual(Highlighter.detectLanguage('<dialog open><p>Hi</p></dialog>'), 'html');
});

// 13. Smart Runner Tests (Async)
async function runRunnerTests() {
  const asyncTests = [
    ['VB6 runner supports interactive Console.ReadLine(), InputBox(), Dim initializers, and End While', async () => {
      const interactiveVb = `
Module Program
    Sub Main(args As String())
        Console.WriteLine("Enter name:")
        Dim name As String = Console.ReadLine()
        Dim count As Integer = CInt(InputBox("Repeat count:"))
        Dim i As Integer = 1
        While i <= count
            Console.WriteLine(CStr(i) & ": Hello " & name)
            i = i + 1
        End While
    End Sub
End Module`;
      const answers = ['Hama', '2'];
      const promptsSeen = [];
      const res = await Runner.runCode('vb6', interactiveVb, {
        onPrompt: async (ctx) => {
          promptsSeen.push(ctx.prompt);
          return answers.shift();
        }
      });
      assert.strictEqual(res.ok, true);
      assert.deepStrictEqual(promptsSeen, ['Enter name:', 'Repeat count:']);
      assert(res.logs.some((l) => l.type === 'input' && l.value === 'Hama'));
      assert(res.logs.some((l) => l.type === 'log' && l.value === '1: Hello Hama'));
      assert(res.logs.some((l) => l.type === 'log' && l.value === '2: Hello Hama'));
    }],
    ['VB6 runner executes Module Program + Console.WriteLine("Hello World!") and Form_Load', async () => {
      const mod = `Module Program\n    Sub Main(args As String())\n        Console.WriteLine("Hello World!")\n    End Sub\nEnd Module`;
      assert.strictEqual(Highlighter.detectLanguage(mod), 'vb6');
      assert.strictEqual(Formatters.formatCode('vb6', mod, { indent: '4' }), mod);
      const modRes = await Runner.runCode('vb6', mod);
      assert.strictEqual(modRes.ok, true);
      assert(modRes.logs.some((l) => l.value === 'Hello World!'));

      const vb = `
Private m_Count As Long
Public Sub Form_Load()
  Dim i As Integer, total As Double
  For i = 1 To 4 Step 1
    total = total + Calc(i)
  Next i
  lblStatus.Caption = "Total: " & CStr(total)
  MsgBox "Done!"
  Debug.Print total
End Sub
Private Function Calc(ByVal n As Integer) As Double
  Calc = n * 10
End Function`;
      const res = await Runner.runCode('vb6', vb);
      assert.strictEqual(res.ok, true);
      assert.strictEqual(res.mode, 'vb6');
      assert(res.controls.some((c) => c.name === 'lblStatus' && c.props.Caption === 'Total: 100'));
      assert(res.logs.some((l) => l.type === 'msgbox' && l.value === 'Done!'));
      assert(res.logs.some((l) => l.type === 'log' && l.value === '100'));
    }],
    ['JS runner captures console.log, return values, and errors', async () => {
      const okRes = await Runner.runCode('js', 'console.log("hello", 42);');
      assert.strictEqual(okRes.ok, true);
      assert(okRes.logs.some((l) => l.value === 'hello 42'));
      const errRes = await Runner.runCode('js', 'throw new Error("boom");');
      assert.strictEqual(errRes.ok, false);
      assert(errRes.error.message.includes('boom'));
    }],
    ['SQL runner executes JOIN + IN subquery + GROUP BY + HAVING + ORDER BY', async () => {
      const sql = `select u.id, u.full_name, count(o.id) as total_orders, sum(o.amount) as revenue from users u inner join orders o on o.user_id = u.id where u.status = 'active' and o.created_at >= '2026-01-01' and u.id in (select user_id from vip_members where tier >= 2) group by u.id, u.full_name having count(o.id) > 3 order by revenue desc limit 25;`;
      const res = await Runner.runCode('sql', sql);
      assert.strictEqual(res.ok, true);
      assert.strictEqual(res.mode, 'table');
      assert.strictEqual(res.table.rows.length, 2);
      assert.strictEqual(res.table.rows[0]['u.full_name'], 'Aram Azad');
      assert.strictEqual(res.table.rows[0].total_orders, 4);
    }],
    ['Python runner executes top-level print and auto-calls defined function', async () => {
      const res1 = await Runner.runCode('python', 'x = 2\nx += 3\nprint("sum =", x)');
      assert.strictEqual(res1.ok, true);
      assert(res1.logs.some((l) => l.value === 'sum = 5'));

      const res2 = await Runner.runCode('python', `def analyze_snippets(items, min_len=10):\n  results = []\n  for idx, item in enumerate(items):\n    text = item.strip()\n    if len(text) >= min_len and not text.startswith("#"):\n      results.append({"index": idx, "length": len(text)})\n  return results`);
      assert.strictEqual(res2.ok, true);
      assert(res2.logs.some((l) => l.label === 'Auto-Call'));
      assert(res2.logs.some((l) => l.label === 'Return' && l.value.includes('"index": 0')));
    }],
    ['CSS, HTML, JSON, and PHP runners produce valid output', async () => {
      const cssRes = await Runner.runCode('css', ':root{--p:#22d3ee}.btn{color:var(--p)}');
      assert.strictEqual(cssRes.ok, true);
      assert.strictEqual(cssRes.mode, 'preview');
      assert(cssRes.previewHtml.includes('class="btn"'));

      const htmlRes = await Runner.runCode('html', '<div><h1>Hi</h1></div>');
      assert.strictEqual(htmlRes.ok, true);
      assert.strictEqual(htmlRes.mode, 'preview');

      const jsonRes = await Runner.runCode('json', '{"a":[1,2]}');
      assert.strictEqual(jsonRes.ok, true);
      assert.strictEqual(jsonRes.mode, 'json');
      assert.deepStrictEqual(jsonRes.jsonData, { a: [1, 2] });

      const phpRes = await Runner.runCode('php', '<?php echo "Hello PHP"; ?><p>OK</p>');
      assert.strictEqual(phpRes.ok, true);
      assert(phpRes.logs.some((l) => l.value === 'Hello PHP'));
    }],
    ['Cisco Packet Tracer simulates LAN switching, IOS CLI routing, VLAN isolation, DHCP, and troubleshooting', async () => {
      // 1. Simple LAN Ping populates Switch MAC table
      const lan = PT.loadPresetLab('lan');
      const lanPing = PT.simulatePing(lan, 'PC0', '192.168.1.20');
      assert.strictEqual(lanPing.ok, true);
      assert(Object.keys(PT.getDevice(lan, 'Switch0').macTable).length >= 1, 'Expected Switch0 MAC table populated');

      // 2. Two-Router Topology configured purely with Cisco IOS CLI commands
      const net = PT.createNetwork();
      const r1 = PT.addDevice(net, 'router-1941', 200, 100, 'R1');
      const r2 = PT.addDevice(net, 'router-1941', 400, 100, 'R2');
      const pcA = PT.addDevice(net, 'pc', 100, 260, 'PCA');
      const pcB = PT.addDevice(net, 'pc', 500, 260, 'PCB');
      pcA.interfaces.FastEthernet0.ip = '192.168.1.10';
      pcA.interfaces.FastEthernet0.mask = '255.255.255.0';
      pcA.interfaces.FastEthernet0.gateway = '192.168.1.1';
      pcB.interfaces.FastEthernet0.ip = '172.16.1.10';
      pcB.interfaces.FastEthernet0.mask = '255.255.255.0';
      pcB.interfaces.FastEthernet0.gateway = '172.16.1.1';
      PT.connectDevices(net, pcA.id, r1.id, 'crossover', 'FastEthernet0', 'GigabitEthernet0/0');
      PT.connectDevices(net, r1.id, r2.id, 'crossover', 'GigabitEthernet0/1', 'GigabitEthernet0/0');
      PT.connectDevices(net, pcB.id, r2.id, 'crossover', 'FastEthernet0', 'GigabitEthernet0/1');

      for (const cmd of [
        'enable', 'conf t',
        'int g0/0', 'ip add 192.168.1.1 255.255.255.0', 'no sh', 'exit',
        'int g0/1', 'ip add 10.0.0.1 255.255.255.252', 'no sh', 'exit',
        'ip route 172.16.1.0 255.255.255.0 10.0.0.2', 'end'
      ]) {
        PT.execIOSCommand(net, r1.id, cmd);
      }
      for (const cmd of [
        'enable', 'conf t',
        'int g0/0', 'ip add 10.0.0.2 255.255.255.252', 'no sh', 'exit',
        'int g0/1', 'ip add 172.16.1.1 255.255.255.0', 'no sh', 'exit',
        'ip route 192.168.1.0 255.255.255.0 10.0.0.1', 'end'
      ]) {
        PT.execIOSCommand(net, r2.id, cmd);
      }
      const routeOut = PT.execIOSCommand(net, r1.id, 'show ip route').output;
      assert(routeOut.includes('S    172.16.1.0/24 [1/0] via 10.0.0.2'));
      const multiHop = PT.execEndDeviceCommand(net, pcA.id, 'ping 172.16.1.10');
      assert.strictEqual(multiHop.simulation.ok, true);
      assert(multiHop.output.includes('Lost = 0'));

      // 3. VLAN isolation
      const vlanLab = PT.loadPresetLab('vlan');
      assert.strictEqual(PT.simulatePing(vlanLab, 'PC0 (V10)', '10.0.0.2').ok, true);
      assert.strictEqual(PT.simulatePing(vlanLab, 'PC0 (V10)', '10.0.0.3').ok, false);

      // 4. DHCP Server Auto IP + Troubleshoot Lab Fix
      const dhcpLab = PT.loadPresetLab('dhcp');
      const renewRes = PT.execEndDeviceCommand(dhcpLab, 'PC0', 'ipconfig /renew');
      assert(renewRes.output.includes('192.168.50.10'), 'Expected DHCP lease from Server');

      const broken = PT.loadPresetLab('troubleshoot');
      assert.strictEqual(PT.simulatePing(broken, 'PC0', 'Laptop0').ok, false);
      PT.execIOSCommand(broken, 'Router0', 'en');
      PT.execIOSCommand(broken, 'Router0', 'conf t');
      PT.execIOSCommand(broken, 'Router0', 'int g0/1');
      PT.execIOSCommand(broken, 'Router0', 'no sh');
      PT.getDevice(broken, 'Laptop0').interfaces.FastEthernet0.gateway = '192.168.2.1';
      assert.strictEqual(PT.simulatePing(broken, 'PC0', 'Laptop0').ok, true);
    }]
  ];

  for (const [name, fn] of asyncTests) {
    try {
      await fn();
      passed++;
      console.log(`PASS: ${name}`);
    } catch (err) {
      console.error(`FAIL: ${name}`);
      console.error(err);
      process.exitCode = 1;
    }
  }
  console.log(`\nAll ${passed} tests passed!`);
}

runRunnerTests();
