/* bl_bench v0.11 (D-00 R85 · 決定 #64 D-47 (가)) — 欄の外に続く文 (はみ出しの続き · 「***」) · 가짜 값만 · 네트워크 0
   ① Notify 꼴 (欄の最後 「***」 → 説明の下 「*** … CO., LTD」) = SAME  ② 揚地 44F 꼴 (POD 「…,****」 → 別の頁 「****CITY,…」) = SAME
   ③ 별표만 (続きの行なし) = DIFF 그대로  ④ 続きの語の順が L/C と違う = DIFF  ⑤ 다른 칸 별표 (数が違う · 同じ印が 2 つの欄 · 続きが 2 つ) = 붙이지 않음
   ⑥ 積地 44E · Consignee 銀行도 같은 함수  ⑦ 「**」 (2 개) = 새 규칙 밖 · Consignee 옛 R1 그대로  ⑧ 옛 판 (git 2a6c0d0 · v0.10) 과 회귀 — 3 개 이상 별표 없는 입력 = 결과 바이트 같음 */
const fs=require('fs'), path=require('path'), cp=require('child_process'); let pass=0, fail=0;
const ok=(c,m)=>{ if(c) pass++; else { fail++; console.log('FAIL',m); } };
const H=fs.readFileSync(process.env.BL_HTML||path.join(__dirname,'../../bl_bench.html'),'utf8'), A=fs.readFileSync(path.join(__dirname,'../../acl_bench.html'),'utf8');
const load=h=>new Function('module',h.match(/<script id="bl-core">([\s\S]*?)<\/script>/)[1]+';return BL;')(undefined);
const ACL=new Function('module',A.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined);
const BL=load(H); BL.useEngine(ACL);
let OLD=null; try{ OLD=load(cp.execSync('git show 2a6c0d0:bl_bench.html',{cwd:path.join(__dirname,'../..'),encoding:'utf8',maxBuffer:1<<26})); OLD.useEngine(ACL); }catch(e){}
const F=require('./fixtures');

ok(['0.11','0.12','0.13'].indexOf(BL.VERSION)>=0&&/version:'0\.1[123]'/.test(H),'version 0.11 이상 (bl-core · LEENAI.init · v0.12 = R92 原本の通数 · v0.13 = R96D Consignee R1 없앰)');
const V13=BL.VERSION>='0.13';   /* v0.13 (R96D · 決定 #79): Consignee 「**」 = ovfCont (2 つから) · R1 없음 → ⑦ ⑧ 의 Consignee 기대는 v13.js */
ok(typeof BL.ovfCont==='function'&&BL.OVF_MIN===3,'ovfCont · OVF_MIN = 3');

/* 가짜 Draft 줄 (linesOf と同じ形 {p,x,y,t} · y = 上から) */
const ln=(p,x,y,t)=>({p,x,y,t});
function draft(o){ o=Object.assign({cons:['TO THE ORDER OF SAMPLE BANK NORTH','BRANCH'], ntf:['SAMPLE PAPER INDUSTRY CO., LTD.'], pol:'TESTPORT, JAPAN', pod:'TEST HARBOR PORT,****', desc:[], p2:[]},o);
  const L=[ln(1,35,138,'Consignee'), ln(1,302,138,'Notify Party')];
  o.cons.forEach((t,i)=>L.push(ln(1,35,151+i*9,t))); o.ntf.forEach((t,i)=>L.push(ln(1,302,151+i*9,t)));
  L.push(ln(1,35,234,'Port of Loading'), ln(1,161,234,'Port of Discharge'), ln(1,303,234,'Place of Delivery'), ln(1,35,241,o.pol), ln(1,161,241,o.pod));
  L.push(ln(1,34,268,'Description of goods'), ln(1,38,285,'WASTE PAPER 99 BALES'), ln(1,38,295,'L/C NO.: TLC0001'));
  o.desc.forEach((t,i)=>L.push(ln(1,38,386+i*10,t))); if(o.p2.length) L.push(ln(2,179,140,'DESCRIPTION OF PACKAGES AND GOODS'));   /* 続きの頁も 欄の名前がある (実際の様式) */
  o.p2.forEach((t,i)=>L.push(ln(2,167,226+i*9,t)));
  return L; }
const rowsOf=L=>{ const g=k=>(L.find(l=>l.p===1&&l.y===241&&l.x===(k==='POL'?35:161))||{}).t||''; return [{field:'POL', draft:g('POL')},{field:'POD', draft:g('POD')}]; };
const lcv=over=>BL.lcView(F.lc(Object.assign({pod:{text:'TESTCITY, VIETNAM', list:['TESTCITY']}},over||{})));
const run=(L,over,E)=>(E||BL).lcCheck(L,rowsOf(L),(E||BL).lcView(F.lc(Object.assign({pod:{text:'TESTCITY, VIETNAM', list:['TESTCITY']}},over||{}))),[],'TEST');
const res=(B,item)=>(B.find(b=>b.item===item)||{});

/* ① NTR 꼴 — Notify 끝 「***」 → Description 아래 「*** PAPER … CO., LTD」 (L/C 申請人 = SAMPLE PAPER INDUSTRY … — 여기서는 끝 낱말 INDUSTRY 가 빠짐 꼴로) */
const NTR={ntf:['SAMPLE ***'], desc:['** NOT THIS','*** PAPER INDUSTRY CO., LTD','1-2 TEST ROAD, TESTCITY']};
let B=run(draft(NTR));
ok(res(B,'Notify (APPLICANT)').result==='SAME'&&/はみ出しの続き/.test(res(B,'Notify (APPLICANT)').note),'① Notify 「***」 続き = SAME + 「はみ出しの続き」');
ok(/「\*\*\*」→「\*\*\* PAPER INDUSTRY CO\., LTD」/.test(res(B,'Notify (APPLICANT)').note),'① 근거 줄 = 印 · 続きの行');
if(OLD) ok(res(run(draft(NTR),null,OLD),'Notify (APPLICANT)').result==='DIFF','① 옛 판 (v0.10) = DIFF (거짓 ✗ 재현)');

/* ② NA 44F 꼴 — POD 「TEST HARBOR PORT,****」 → 2 頁 「****TESTCITY,VIETNAM」 · L/C 44F = TESTCITY, VIETNAM (港の語は 申請人 住所 (Consignee 欄) にもある) */
const NA={cons:['TO THE ORDER OF SAMPLE BANK NORTH','BRANCH','TESTCITY OFFICE'], p2:['**ANOTHER LINE','***OTHER','****TESTCITY,VIETNAM','FREIGHT PREPAID']};
B=run(draft(NA));
ok(res(B,'揚地 (44F)').result==='SAME'&&/はみ出しの続き/.test(res(B,'揚地 (44F)').note),'② 44F 「****」 続き = SAME');
if(OLD) ok(res(run(draft(NA),null,OLD),'揚地 (44F)').result==='DIFF','② 옛 판 = DIFF (別の欄だけ)');

/* ③ 별표만 — 続きの行がない */
B=run(draft({ntf:['SAMPLE ***']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF'&&/足りない語/.test(res(B,'Notify (APPLICANT)').note),'③ Notify 별표만 = DIFF 그대로');
B=run(draft({}));
ok(res(B,'揚地 (44F)').result==='DIFF','③ 44F 별표만 = DIFF 그대로');

/* ④ 続きの語の順が L/C と違う */
B=run(draft({ntf:['SAMPLE ***'], desc:['*** INDUSTRY PAPER CO., LTD']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF','④ 続き 「INDUSTRY PAPER」 (L/C = PAPER INDUSTRY) = DIFF');
B=run(draft({ntf:['SAMPLE ***'], desc:['*** TEST PAPER INDUSTRY CO., LTD']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF','④ 印の直後が 別の語 = DIFF');
B=run(draft({ntf:['PAPER SAMPLE ***'], desc:['*** INDUSTRY CO., LTD']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF','④ 欄の中の順が L/C と違う (PAPER SAMPLE) = DIFF');

/* ⑤ 다른 칸 별표로 잘못 붙이기 0 */
B=run(draft({ntf:['SAMPLE ***'], desc:['** PAPER INDUSTRY CO., LTD']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF','⑤ 印の数が違う (*** ↔ **) = DIFF');
B=run(draft({ntf:['SAMPLE ***'], desc:['**** PAPER INDUSTRY CO., LTD']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF','⑤ 印の数が違う (*** ↔ ****) = DIFF');
B=run(draft({ntf:['SAMPLE ***'], desc:['*** PAPER INDUSTRY CO., LTD','*** PAPER INDUSTRY CO., LTD.']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF','⑤ 同じ印で始まる行が 2 つ = DIFF');
B=run(draft({cons:['TO THE ORDER OF SAMPLE BANK NORTH ***'], ntf:['SAMPLE ***'], desc:['*** PAPER INDUSTRY CO., LTD']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF','⑤ 同じ印 「***」 が 2 つの欄の最後 (あいまい) = DIFF');
ok(res(B,'Consignee bank').result!=='SAME'||!/欄の最後の/.test(res(B,'Consignee bank').note),'⑤ Consignee にも 新しい続きを付けない');
B=run(draft({ntf:['SAMPLE PAPER INDUSTRY'], desc:['*** PAPER INDUSTRY CO., LTD']}));
ok(res(B,'Notify (APPLICANT)').result==='SAME'&&!/はみ出し/.test(res(B,'Notify (APPLICANT)').note),'⑤ 欄に全部ある = 前と同じ SAME (続きを使わない)');
B=run(draft({pod:'TEST HARBOR PORT', p2:['****TESTCITY,VIETNAM']}));
ok(res(B,'揚地 (44F)').result==='DIFF','⑤ 44F 欄の最後に印がない = 続きを使わない (DIFF)');
B=run(draft({ntf:['SAMPLE PAPER INDUSTRY ****'], p2:['****TESTCITY,VIETNAM']}));
ok(res(B,'揚地 (44F)').result==='DIFF','⑤ 44F 同じ印 「****」 が Notify の最後にも = DIFF');

/* ⑥ 積地 44E · Consignee 銀行 */
B=run(draft({pol:'SAMPLE TERMINAL,***', desc:['***TESTPORT B,JAPAN']}),{pol:{text:'TESTPORT B, JAPAN', any_japan:false}});
ok(res(B,'積地 (44E)').result==='SAME'&&/はみ出しの続き/.test(res(B,'積地 (44E)').note),'⑥ 44E 「***」 続き = SAME');
B=run(draft({pol:'SAMPLE TERMINAL,***', desc:['***TESTPORT C,JAPAN']}),{pol:{text:'TESTPORT B, JAPAN', any_japan:false}});
ok(res(B,'積地 (44E)').result==='DIFF','⑥ 44E 続きが別の港 = DIFF');
B=run(draft({cons:['TO THE ORDER OF SAMPLE BANK ***'], desc:['*** NORTH BRANCH']}));
ok(res(B,'Consignee bank').result==='SAME'&&/欄の最後の「\*\*\*」/.test(res(B,'Consignee bank').note),'⑥ Consignee 「***」 = 新しい関数で SAME');
B=run(draft({cons:['TO THE ORDER OF SAMPLE BANK ***'], desc:['*** BRANCH NORTH']}));
ok(!/欄の最後の/.test(res(B,'Consignee bank').note),'⑥ Consignee 続きの順が違う = 新しい関数で一致にしない');

/* ⑦ 「**」 (2 개) — 새 규칙 밖 (OVF_MIN 3) · Consignee 는 옛 R1 그대로 (v0.10 과 같은 결과) */
const R1={cons:['TO THE ORDER OF SAMPLE BANK **'], desc:['** NORTH BRANCH']};
B=run(draft(R1));
if(V13) ok(res(B,'Consignee bank').result==='SAME'&&/欄の最後の「\*\*」/.test(res(B,'Consignee bank').note),'⑦ (v0.13) Consignee 「**」 = 엄격 함수 (2 개부터) 로 SAME');
else ok(!/欄の最後の/.test(res(B,'Consignee bank').note),'⑦ 「**」 = 새 함수 안 씀');
if(OLD&&!V13) ok(JSON.stringify(res(B,'Consignee bank'))===JSON.stringify(res(run(draft(R1),null,OLD),'Consignee bank')),'⑦ Consignee 「**」 = v0.10 과 같은 결과 (R1 그대로)');
B=run(draft({ntf:['SAMPLE **'], desc:['** PAPER INDUSTRY CO., LTD']}));
ok(res(B,'Notify (APPLICANT)').result==='DIFF','⑦ Notify 「**」 = DIFF 그대로 (새 규칙 = 3 개 이상)');

/* ⑧ 회귀 — 3 개 이상 별표가 欄の最後に ない 입력 = v0.10 과 결과 같음 */
if(OLD){ const cases=[{}, {pod:'CAT LAI PORT, VIETNAM'}, {ntf:['SAMPLE PAPER INDUSTRY CO LTD']}, {ntf:['SAMPLE INDUSTRY']}, R1, {cons:['TO THE ORDER OF SAMPLE BANK'], desc:['** NORTH BRANCH']}, {pod:'TEST HARBOR PORT,**', p2:['**TESTCITY,VIETNAM']}, {ntf:['SAMPLE'], desc:['*** PAPER INDUSTRY CO., LTD']}];
  const noCons=B=>V13?B.filter(b=>b.item!=='Consignee bank'):B;   /* v0.13: Consignee R1 꼴 2 개 (R1 · 칸 끝 별표 없음) 는 v13.js 에서 */
  let same=0; cases.forEach(c=>{ const a=JSON.stringify(noCons(run(draft(c)))), b=JSON.stringify(noCons(run(draft(c),null,OLD))); if(a===b) same++; else console.log('  diff', JSON.stringify(c)); });
  ok(same===cases.length,'⑧ 회귀 '+same+'/'+cases.length+' = v0.10 과 같음');
} else console.log('  (git 2a6c0d0 없음 — 옛 판 비교 건너뜀 · 클론에서 돌릴 것)');

console.log((fail?'FAIL':'PASS')+' v11 — pass '+pass+' fail '+fail); process.exit(fail?1:0);
