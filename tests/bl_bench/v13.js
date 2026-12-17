/* bl_bench v0.13 (D-00 R96D · 決定 #79 D-58 (가) · #20 · #52) — Consignee 銀行の 前の R1 (「**」 + 足りない語が頁のどこかに = SAME · ゆるい) を なくす · 가짜 값만 · 네트워크 0
   ① 「**」 欄の最後 + 「**」 で始まる続き 1 つ + L/C の順 = SAME (ovfCont · 2 つから · 근거 「はみ出しの続き」)
   ② 欄の最後に印なし · 頁の別の所に 「** NORTH BRANCH」 = DIFF (옛 = R1 で SAME · 이번에 엄격해진 꼴)
   ③ 「**」 続きの語の順が違う · 続きが 2 つ · 別の欄も 「**」 で終わる = DIFF  ④ Notify · 44F 「**」 = DIFF 그대로 (3 つから)
   ⑤ 옛 판 (git fba7442 · v0.12) 과 회귀 — Consignee 밖 항목 = 바이트 같음 · Consignee 바뀜 = R1 꼴만
   ✦ Powered by LEENAI Automation System */
const fs=require('fs'), path=require('path'), cp=require('child_process'); let pass=0, fail=0;
const ok=(c,m,i)=>{ if(c) pass++; else { fail++; console.log('FAIL',m,i===undefined?'':JSON.stringify(i).slice(0,400)); } };
const H=fs.readFileSync(process.env.BL_HTML||path.join(__dirname,'../../bl_bench.html'),'utf8'), A=fs.readFileSync(path.join(__dirname,'../../acl_bench.html'),'utf8');
const load=h=>new Function('module',h.match(/<script id="bl-core">([\s\S]*?)<\/script>/)[1]+';return BL;')(undefined);
const ACL=new Function('module',A.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined);
const BL=load(H); BL.useEngine(ACL);
let OLD=null; try{ OLD=load(cp.execSync('git show fba7442:bl_bench.html',{cwd:path.join(__dirname,'../..'),encoding:'utf8',maxBuffer:1<<26})); OLD.useEngine(ACL); }catch(e){}
const F=require('./fixtures');

ok(BL.VERSION==='0.13'&&/version:'0\.13'/.test(H)&&(H.match(/version:'[\d.]+'/g)||[]).length===1,'version 0.13 (bl-core · LEENAI.init 1 곳)');
ok(/✦ Powered by LEENAI Automation System/.test(H),'푸터 ✦');
ok(BL.OVF_MIN===3&&BL.CONS_OVF_MIN===2,'OVF_MIN 3 (Notify · 44E · 44F) · CONS_OVF_MIN 2 (Consignee)');
ok(!/R1 はみ出しの続き/.test(H),'R1 근거 글 「R1 はみ出しの続き」 없음 (규칙 없앰)');
ok(!!OLD,'옛 판 fba7442 (v0.12) 읽음');

const ln=(p,x,y,t)=>({p,x,y,t});
function draft(o){ o=Object.assign({cons:['TO THE ORDER OF SAMPLE BANK NORTH','BRANCH'], ntf:['SAMPLE PAPER INDUSTRY CO., LTD.'], pol:'TESTPORT, JAPAN', pod:'TESTCITY, VIETNAM', desc:[]},o);
  const L=[ln(1,35,138,'Consignee'), ln(1,302,138,'Notify Party')];
  o.cons.forEach((t,i)=>L.push(ln(1,35,151+i*9,t))); o.ntf.forEach((t,i)=>L.push(ln(1,302,151+i*9,t)));
  L.push(ln(1,35,234,'Port of Loading'), ln(1,161,234,'Port of Discharge'), ln(1,303,234,'Place of Delivery'), ln(1,35,241,o.pol), ln(1,161,241,o.pod));
  L.push(ln(1,34,268,'Description of goods'), ln(1,38,285,'WASTE PAPER 99 BALES'), ln(1,38,295,'L/C NO.: TLC0001'));
  o.desc.forEach((t,i)=>L.push(ln(1,38,386+i*10,t)));
  return L; }
const rowsOf=L=>{ const g=k=>(L.find(l=>l.p===1&&l.y===241&&l.x===(k==='POL'?35:161))||{}).t||''; return [{field:'POL', draft:g('POL')},{field:'POD', draft:g('POD')}]; };
const run=(L,E)=>(E||BL).lcCheck(L,rowsOf(L),(E||BL).lcView(F.lc({pod:{text:'TESTCITY, VIETNAM', list:['TESTCITY']}})),[],'TEST');
const res=(B,item)=>(B.find(b=>b.item===item)||{});
const cons=(o,E)=>res(run(draft(o),E),'Consignee bank');

/* ① 「**」 続き = SAME (ovfCont) */
{ const o={cons:['TO THE ORDER OF SAMPLE BANK **'], desc:['** NORTH BRANCH']}, n=cons(o);
  ok(n.result==='SAME'&&/はみ出しの続き \(欄の最後の「\*\*」→「\*\* NORTH BRANCH」\)/.test(n.note),'① 「**」 → 「** NORTH BRANCH」 = SAME (근거 = はみ出しの続き)',n);
  if(OLD) ok(cons(o,OLD).result==='SAME'&&/R1 はみ出しの続き/.test(cons(o,OLD).note),'① 옛 판 = R1 で SAME (같은 결과 · 근거만 바뀜)'); }
/* ② 欄の最後に印なし = DIFF (옛 = R1 SAME) */
{ const o={cons:['TO THE ORDER OF SAMPLE BANK'], desc:['** NORTH BRANCH']}, n=cons(o);
  ok(n.result==='DIFF'&&/足りない語: NORTH BRANCH/.test(n.note),'② 欄の最後に 「**」 なし = DIFF (足りない語)',n);
  if(OLD) ok(cons(o,OLD).result==='SAME','② 옛 판 = R1 で SAME (ゆるい · 이번에 엄격)'); }
/* ②-2 頁のどこかの 「SH>」 「++」 印 · 語は別の所 = DIFF (옛 = R1 SAME) */
{ const o={cons:['TO THE ORDER OF SAMPLE BANK'], desc:['++ REMARK','NORTH BRANCH OFFICE']}, n=cons(o);
  ok(n.result==='DIFF','②-2 「++」 + 語が頁のどこか = DIFF',n); if(OLD) ok(cons(o,OLD).result==='SAME','②-2 옛 판 = R1 SAME'); }
/* ③ 엄격 반례 */
ok(cons({cons:['TO THE ORDER OF SAMPLE BANK **'], desc:['** BRANCH NORTH']}).result==='DIFF','③ 続きの語の順が違う = DIFF');
ok(cons({cons:['TO THE ORDER OF SAMPLE BANK **'], desc:['** NORTH BRANCH','** NORTH BRANCH']}).result==='DIFF','③ 「**」 で始まる行が 2 つ = DIFF');
ok(cons({cons:['TO THE ORDER OF SAMPLE BANK **'], ntf:['SAMPLE PAPER INDUSTRY CO., LTD. **'], desc:['** NORTH BRANCH']}).result==='DIFF','③ 別の欄も 「**」 で終わる (あいまい) = DIFF');
ok(cons({cons:['TO THE ORDER OF SAMPLE BANK **'], desc:['** NORTH']}).result==='DIFF','③ 続きに語が足りない = DIFF');
ok(cons({cons:['TO THE ORDER OF SAMPLE BANK *'], desc:['* NORTH BRANCH']}).result==='DIFF','③ 「*」 1 つ = DIFF (2 つから)');
ok(cons({cons:['TO THE ORDER OF SAMPLE BANK ***'], desc:['*** NORTH BRANCH']}).result==='SAME','③ 「***」 = SAME (v0.11 と同じ)');
ok(cons({cons:['TO THE ORDER OF SAMPLE BANK NORTH','BRANCH']}).result==='SAME','③ 欄の中に全部 = SAME (そのまま)');
/* ④ Notify · 44F 「**」 = DIFF 그대로 */
{ const B=run(draft({ntf:['SAMPLE **'], desc:['** PAPER INDUSTRY CO., LTD']})); ok(res(B,'Notify (APPLICANT)').result==='DIFF','④ Notify 「**」 = DIFF 그대로 (3 つから)'); }
/* ⑤ 회귀 — Consignee 밖 = 옛 판 바이트 같음 · Consignee 바뀜 = R1 꼴 (②) 만 */
if(OLD){ const cases=[{}, {pod:'CAT LAI PORT, VIETNAM'}, {ntf:['SAMPLE PAPER INDUSTRY CO LTD']}, {ntf:['SAMPLE INDUSTRY']}, {cons:['TO THE ORDER OF SAMPLE BANK **'], desc:['** NORTH BRANCH']}, {cons:['TO THE ORDER OF SAMPLE BANK'], desc:['** NORTH BRANCH']},
    {cons:['TO THE ORDER OF SAMPLE BANK'], desc:['++ REMARK','NORTH BRANCH OFFICE']}, {cons:['TO THE ORDER OF OTHER BANK']}, {cons:['TO THE ORDER OF SAMPLE BANK ***'], desc:['*** NORTH BRANCH']}, {ntf:['SAMPLE ***'], desc:['*** PAPER INDUSTRY CO., LTD']}, {pod:'TEST HARBOR PORT,****', desc:['****TESTCITY,VIETNAM']}];
  let same=0, cres=[]; cases.forEach((c,i)=>{ const a=run(draft(c)), b=run(draft(c),OLD), x=B=>JSON.stringify(B.filter(r=>r.item!=='Consignee bank')); if(x(a)===x(b)) same++; else console.log('  diff',JSON.stringify(c));
    const ca=res(a,'Consignee bank'), cb=res(b,'Consignee bank'); if(ca.result!==cb.result) cres.push(i+':'+cb.result+'→'+ca.result); });
  ok(same===cases.length,'⑤ Consignee 밖 항목 '+same+'/'+cases.length+' = v0.12 바이트 같음');
  ok(JSON.stringify(cres)===JSON.stringify(['5:SAME→DIFF','6:SAME→DIFF']),'⑤ Consignee 판정 바뀜 = R1 꼴 2 개 (SAME→DIFF) 만',cres); }
console.log((fail?'FAIL':'PASS')+' v13 — pass '+pass+' fail '+fail); process.exit(fail?1:0);
