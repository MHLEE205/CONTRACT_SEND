// lc_req_lib (書類別の要件 · lc_read/2) — 偽のデータだけ · ネットワーク 0
(async()=>{ const Q=await import('../../tools/lc_req_lib.mjs'); let pass=0, fail=0; const ok=(c,m,x)=>{ if(c){ pass++; } else { fail++; console.log('FAIL', m, x!==undefined?JSON.stringify(x).slice(0,400):''); } };
const txt=[':40A: FORM OF DOCUMENTARY CREDIT = IRREVOCABLE', ':20: DOCUMENTARY CREDIT NUMBER = TESTLC2699', ':31C: DATE OF ISSUE = OCT  8, 2026', ':31D: DATE AND PLACE OF EXPIRY = DEC 30, 2026,JAPAN',
 ':50: APPLICANT = SAMPLE BUYER CO / 1 TEST ROAD / TEST CITY', ':59: BENEFICIARY = SAMPLE SELLER', ':32B: CURRENCY CODE, AMOUNT = USD 1,000.', ':42C: DRAFTS AT ... = AT SIGHT', ':44E: PORT OF LOADING/AIRPORT OF DEPARTURE = ANY PORT IN JAPAN', ':44C: LATEST DATE OF SHIPMENT = DEC 15, 2026',
 ':45A: DESCRIPTION OF GOODS AND/OR SERVICES', '  [45A-1] + COMMODITY: WASTE PAPER TEST GRADE', '  [45A-2] 2. QUANTITY: 10 MT (+/-10%)', '  [45A-3] + WEIRD UNKNOWN THING: X',
 ':46A: DOCUMENTS REQUIRED', '  [46A-1] 1.SIGNED COMMERCIAL INVOICE IN 03 ORIGINALS ISSUED BY THE BENEFICIARY.',
 '  [46A-2] 2.FULL SET OF INSURANCE POLICY /CERTIFICATE COVERING INSTITUTE CARGO CLAUSES A (ICC 2009) INCLUDING INSTITUTE WAR CLAUSES TO SAMPLE BUYER CO\'S WAREHOUSE (ADDRESS: 1 TEST ROAD) FOR FULL CIF VALUE PLUS 10PCT, IRRESPECTIVE OF PERCENTAGE, BLANK ENDORSED AND SHOWING THE CLAIM PAYABLE AGENCY OR SURVEY AGENT OR SETTLEMENT AGENT (WITH NAME AND FULL ADDRESS STATED) WHICH IS LOCATED IN TEST CITY IN THE CURRENCY OF CREDIT.',
 ':47A: ADDITIONAL CONDITIONS', '  [47A-1] 1. ALL REQUIRED DOCUMENTS MUST INDICATE OUR LC NUMBER, EXCEPT FOR BILL OF LADING AND POLICY/CERTIFICATE OF INSURANCE.', '  [47A-2] 2. +/-10PCT IN TOTAL QUANTITY AND AMOUNT ARE ACCEPTABLE.',
 ':71D: CHARGES = ALL CHARGES OUTSIDE ISSUING BANK ARE FOR BENEFICIARY', ':99Z: UNKNOWN TAG = SOMETHING', '【태그 넘김·덮어쓰기】', ':47A: SHOULD NOT BE READ'].join('\n');
const rec={schema:'lc_read/1', contract:'LRS-2699TS1', lc_no:'TESTLC2699', issue_date:'2026-10-08', applicant:{name:'SAMPLE BUYER CO'}, beneficiary:{name:'SAMPLE SELLER'}, amount:{currency:'USD', number:1000},
 docs_46A:[{doc_type:'IV', loc:'46A-1', quote:'1.SIGNED COMMERCIAL INVOICE IN 03 ORIGINALS ISSUED BY THE BENEFICIARY.'}, {doc_type:'INS', loc:'46A-2', quote:txt.split('\n').find(l=>/\[46A-2\]/.test(l)).replace(/^\s*\[46A-2\]\s*/,'')}],
 conditions_47A:[{no:'47A-1', quote:'1. ALL REQUIRED DOCUMENTS MUST INDICATE OUR LC NUMBER, EXCEPT FOR BILL OF LADING AND POLICY/CERTIFICATE OF INSURANCE.'}, {no:'47A-2', quote:'2. +/-10PCT IN TOTAL QUANTITY AND AMOUNT ARE ACCEPTABLE.'}]};
const T=Q.textClauses(txt); ok(T.head.some(h=>h.key===':71D')&&!T.head.some(h=>h.key===':47A')&&T.items['45A-3'],'頭 = 全タグ · 45A 項目 · 「태그 넘김」 の後は読まない',T);
let r=Q.buildRequirements(rec, txt, {});
ok(r.coverage.total>0&&r.left.map(l=>l.key).sort().join()==='45A-3,:99Z','規則で配れない条項 = left (AI へ) · 他は全部配分',r.left);
ok(!r.done&&r.coverage.unassigned.length===2,'未配分がある = 判読 終わらない',r.coverage);
const ai={}; r.left.forEach(l=>{ ai[l.dkey]=Q.aiJudge({key:l.key, quote:l.quote}, [{when:'INFO',docs:['NONE'],docs_any_of:false,check:'info',expect:'x',except_docs:[],severity:'参考',quote:l.quote,reason:'info'}], [{when:'INFO',docs:['NONE'],docs_any_of:false,check:'info',expect:'x',except_docs:[],severity:'参考',quote:l.quote,reason:'info'}]); });
r=Q.buildRequirements(rec, txt, {ai}); ok(r.done&&r.coverage.rate===100&&!r.left.length,'AI の結果を入れると 配分率 100 %',r.coverage);
const R=Object.fromEntries(r.rows.map(x=>[x.id,x])), has=(doc,f)=>(r.by_doc[doc]||[]).some(x=>f(R[x.split(':')[0]]));
ok(has('IV',x=>x.topic==='all_docs_lc')&&!has('INS',x=>x.topic==='all_docs_lc')&&!has('BL',x=>x.topic==='all_docs_lc'),'47A 「全書類 · B/L と保険は除く」 = 書類ごとに広げて除外');
ok(has('INS',x=>x.topic==='ins_route'&&/WAREHOUSE/.test(x.quote))&&has('INS',x=>x.topic==='ins_iop')&&has('INS',x=>x.topic==='ins_agent'),'保険の要素 (倉庫まで · 免責歩合なし · 代理店) = 原文の引用つき');
ok(has('INS',x=>x.topic==='ins_amount'&&x.allow&&x.allow.indexOf('±10%')>=0),'許容 ±10% を関係する行に');
ok(r.rows.every(x=>Q.quoteIn(x.quote, x.source.startsWith(':')?txt:x.quote)),'引用 = 原文の字');
ok(has('DRAFT',x=>x.topic==='tag:42C'),'42C → 手形');
const two=Q.aiJudge({key:'k',quote:'A B C'}, [{when:'DOC',docs:['IV'],check:'has_text',quote:'A B'}], [{when:'DOC',docs:['PL'],check:'has_text',quote:'A B'}]); ok(two.status==='分類保留 (2回違う)','2 回違う = 分類保留');
const r2=Q.buildRequirements(rec, txt, {ai:Object.assign({}, ai, {[r.left.length?'':Q.dkey('+ WEIRD UNKNOWN THING: X')]: {run1:[{when:'DOC',docs:['IV'],check:'has_text',quote:'WEIRD UNKNOWN THING',severity:'相違',reason:'r'}], run2:[{when:'DOC',docs:['PL'],check:'has_text',quote:'WEIRD UNKNOWN THING',severity:'相違',reason:'r'}], status:'分類保留 (2回違う)'}})});
ok(r2.rows.filter(x=>x.source==='45A-3').every(x=>/不明/.test(x.status||''))&&r2.rows.filter(x=>x.source==='45A-3').length===2,'2 回で書類が違う行 = 不明 (両方の書類を出す)');
const iv=r.rows.find(x=>x.topic==='goods_name');
ok(Q.noteCheck(r, txt, {row:iv.id, kind:'fix', value:'WASTE PAPER TEST GRADE'}).apply===true,'職員の直し = L/C の字にある → 反映可');
ok(Q.noteCheck(r, txt, {row:iv.id, kind:'fix', value:'SOMETHING ELSE ENTIRELY'}).why==='L/C 原文と違う','職員の直し = L/C 原文と違う → 反映 0');
ok(Q.compareReads(r, r).same&&!Q.compareReads(r, r2).same,'2 回の判読の比べ');
ok(/配分率 \*\*100 %\*\*/.test(Q.reqMd(r))&&/✦ Powered by LEENAI Automation System/.test(Q.reqMd(r)),'表 (md) · 足');
const src=require('fs').readFileSync(__dirname+'/../../tools/lc_req_lib.mjs','utf8');
ok(!/\b(?:fs|fetch|process|require)\s*[.(]/.test(src.replace(/^\s*\/\/.*$/mg,'')),'純粋 (fs · fetch 0)');
ok(!/@(?!example\.test)[a-z0-9-]+\.(?:com|jp|vn|id)\b/i.test(src),'実際の宛先 0');
console.log((fail?'FAIL':'PASS')+' lc_req — pass '+pass+' fail '+fail); process.exit(fail?1:0); })();
