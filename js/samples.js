(function (root) {
  'use strict';

  const STARTERS = {
    vb6: `Module Program
    Sub Main(args As String())
        Console.WriteLine("Enter your name:")
        Dim name As String = Console.ReadLine()
        Console.WriteLine("Hello " & name & "!")
    End Sub
End Module`,

    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    
</body>
</html>`,

    js: `function main() {
    const message = "Hello World!";
    console.log(message);
}

main();`,

    css: `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: system-ui, sans-serif;
    background: #0f172a;
    color: #f8fafc;
}`,

    json: `{
    "app": "CodeRek Studio",
    "version": "1.0.0",
    "status": "ready",
    "languages": [
        "VB6",
        "HTML",
        "JS",
        "CSS",
        "JSON",
        "PHP",
        "SQL",
        "Python",
        "XML"
    ]
}`,

    php: `<?php
$greeting = "Hello World!";
echo $greeting;
?>`,

    sql: `SELECT
    id,
    full_name,
    status
FROM users
WHERE status = 'active'
ORDER BY id ASC;`,

    python: `def main():
    message = "Hello World!"
    print(message)


main()`,

    xml: `<?xml version="1.0" encoding="UTF-8"?>
<root>
    <app name="CodeRek">
        <message>Hello World!</message>
    </app>
</root>`
  };

  const SAMPLES = {
    vb6: `option explicit
private m_UserCount as long
public sub   Form_Load()
dim i as integer,total as double
dim msg as string
   ' Initialize user counter and check status
if   m_UserCount=0   then
msg="Welcome to CodeRek Studio!"
select case   Month(Now)
case 1,2,12
msg=msg & " - Winter"
case 3 to 5
msg=msg & " - Spring"
case else
msg=msg & " - Active Season"
end select
else
if m_UserCount>100 then MsgBox "Full!",vbinformation
end if
for i=1 to 5 step 1
total=total+CalculateBonus(i,true)
next i
lblStatus.Caption = msg & " | Total: " & _
    CStr(total)
end sub

private function CalculateBonus(byval level as integer,byval active as boolean) as double
if not active then
CalculateBonus=0
exit function
end if
CalculateBonus=level*12.5
end function`,

    html: `<!DOCTYPE html><html lang="ku" dir="rtl"><head><meta charset="UTF-8"><title>CodeRek Preview</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:linear-gradient(135deg,#0f172a,#1e1b4b);font-family:system-ui,sans-serif;color:#f8fafc}.card{padding:28px 34px;border-radius:18px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.18);text-align:center;box-shadow:0 20px 45px rgba(0,0,0,0.4)}button{margin-top:14px;padding:10px 20px;border:0;border-radius:10px;background:#22d3ee;color:#0f172a;font-weight:700;cursor:pointer}</style></head><body><main class="card"><h1>سڵاو لە CodeRek!</h1><p>ئەم کۆدە HTML و CSS و JS بە شێوەیەکی خۆکار ڕێکدەخرێت.</p><button id="demoBtn" type="button">کلیک بکە</button></main><script>const btn=document.getElementById("demoBtn");let clicks=0;btn.addEventListener("click",()=>{clicks++;btn.textContent=\`کلیک کرا (\${clicks})\`;});</script></body></html>`,

    js: `class CodeFormatter{constructor(options={}){this.indent=options.indent||2;this.cache=new Map();}async processBatch(items){const results=[];for(let i=0;i<items.length;i++){const item=items[i];if(!item||!item.code){continue;}switch(item.lang){case "vb6":results.push({id:item.id,status:"ok",formatted:true});break;case "js":results.push({id:item.id,status:"ok",ratio:item.code.length>0?100:0});break;default:results.push({id:item.id,status:"unknown"});}}return results;}}const sample={name:"CodeRek",version:2.0,features:{vb6:true,html:true,javascript:true,diff:true}};`,

    css: `:root{--primary:#6366f1;--accent:#22d3ee}.navbar,.footer-bar{display:flex;align-items:center;justify-content:space-between;padding:14px 24px;background:rgba(15,23,42,0.85);backdrop-filter:blur(12px)}.btn-glow:hover,.btn-glow:focus-visible{transform:translateY(-2px);box-shadow:0 10px 25px rgba(34,211,238,0.35)}@media (max-width:768px){.navbar{flex-direction:column;gap:12px}}`,

    json: `{"studio":"CodeRek","author":"Hama IT","supportedLanguages":["VB6","HTML","JavaScript","CSS","JSON","PHP","SQL","Python","XML"],"settings":{"theme":"dark","indentSize":4,"rtlSupport":true},"metrics":{"fast":true,"offlineReady":true}}`,

    php: `<?php
namespace App\\Services;class FormatterController{private string $defaultLang='vb6';public function render(array $items){$filtered=[];foreach($items as $key=>$item){if($item['active']===true){$filtered[]=['name'=>$item['name'],'lang'=>strtoupper($item['lang'])];}}return $filtered;}}?>
<section class="panel"><h2><?= $title ?></h2><ul><li>PHP + HTML Ready</li></ul></section>`,

    sql: `select u.id, u.full_name, count(o.id) as total_orders, sum(o.amount) as revenue from users u inner join orders o on o.user_id = u.id where u.status = 'active' and o.created_at >= '2026-01-01' and u.id in (select user_id from vip_members where tier >= 2) group by u.id, u.full_name having count(o.id) > 3 order by revenue desc limit 25;`,

    python: `def analyze_snippets(items,min_len=10):
  results=[]
  for idx,item in enumerate(items):
    text=item.strip()
    if len(text)>=min_len and not text.startswith("#"):
      results.append({"index":idx,"length":len(text)})
    else:
      continue
  return results`,

    xml: `<?xml version="1.0" encoding="UTF-8"?><catalog><book id="101" lang="ku"><title>CodeRek Guide</title><author>Hama IT</author><price currency="USD">19.99</price></book><book id="102" lang="en"><title>VB6 &amp; Web</title><author>Studio</author></book></catalog>`
  };

  root.CodeRekSamples = {
    STARTERS,
    SAMPLES
  };
})(typeof self !== 'undefined' ? self : this);
