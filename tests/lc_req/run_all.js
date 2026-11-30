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
/* v1.1 B/L の形 (bl_form · 토르_42 F1 · F2) */
const F=q=>Q.blFormOf(q);
let f=F('2.FULL SET 3/3 ORIGINAL CLEAN ON BOARD OCEAN BILL OF LADING PLUS 3 COPIES NON NEGOTIABLE BILL OF LADING, MADE OUT TO THE ORDER OF SAMPLE BANK, MARKED FREIGHT PREPAID AND NOTIFY APPLICANT');
ok(f.type==='OBL'&&f.originals===3&&f.set_of===3&&f.copies===3&&f.consignee.kind==='TO_ORDER'&&f.consignee.of==='SAMPLE BANK'&&f.freight==='PREPAID'&&f.on_board,'OBL 3/3 + 写し 3 · TO ORDER OF 銀行',f);
f=F('2. 2/3 ORIGINAL CLEAN ON BOARD OCEAN BILL OF LADING PLUS 3 NON NEGOTIABLE, MADE OUT TO THE ORDER OF SAMPLE BANK'); ok(f.originals===2&&f.set_of===3&&f.copies===3,'2/3 (番号 「2.」 の後の 2/3 を消さない)',f);
f=F('2/3 ORIGINAL CLEAN ON BOARD OCEAN BILL OF LADING PLUS 2 NON NEGOTIABLE'); ok(f.originals===2&&f.set_of===3&&f.copies===2,'先頭の 2/3 = 番号ではない',f);
f=F('2.THREE PHOTOCOPIES OF TELEX RELEASED OR SURRENDERED BILL OF LADING OR NON NEGOTIABLE SEA WAYBILL, MARKED FREIGHT PREPAID, SHOWING CONSIGNEE AND NOTIFY APPLICANT AS FOLLOWING FORMAT: SAMPLE # TEST');
ok(f.type==='ANY'&&f.allow.join()==='SWB,SURRENDERED'&&f.photocopies===3&&f.originals===0&&Q.blFormLabel(f)==='B/L (SWB / Surrendered)','Surrendered か SWB = ANY · 写し 3 · 原本 0',f);
f=F('1. NON-NEGOTIABLE SEA WAYBILL CONSIGNED TO SAMPLE BUYER CO NOTIFY APPLICANT'); ok(f.type==='SWB'&&Q.blFormLabel(f)==='SWB','SWB だけ',f);
f=F('3. COPY OF SURRENDERED BILL OF LADING MARKED FREIGHT PREPAID'); ok(f.type==='SURRENDERED'&&Q.blFormLabel(f)==='B/L (Surrendered)','Surrendered だけ',f);
f=F('+FULL SET OF CLEAN ON BOARD BILL OF LADING / MULTIMODAL TRANSPORT DOCUMENT MADE OUT TO THE ORDER OF SAMPLE BANK'); ok(f.type==='OBL'&&f.originals==='FULL'&&f.mtd_ok,'FULL SET (数なし) · 複合運送書類も可',f);
f=F('+ F U L L S E T O F C L E A N O N B O A R D O C E A N B I L L S O F L A D I N G M A D E O U T T O T H E O R D E R O F S A M P L E B A N K'); let bf; ok(f&&f.type===null&&f.spaced,'1 字ずつ離れた字 = 形を決めない (spaced)',f);
bf=Q.blForm({docs_46A:[{doc_type:'B/L', loc:'46A-2', agree:true, quote:'+ F U L L S E T O F C L E A N O N B O A R D O C E A N B I L L S O F L A D I N G'}]}, ''); ok(/画像で読み直す/.test(bf.status),'離れた字 = 不明 「画像で読み直す」',bf);
ok(F('1.SIGNED COMMERCIAL INVOICE IN 03 ORIGINALS')===null,'B/L でない項目 = null');
const recB=Object.assign({}, rec, {docs_46A:rec.docs_46A.concat([{doc_type:'B/L', loc:'46A-3', agree:true, quote:'3. FULL SET (3/3) OF ORIGINAL CLEAN SHIPPED ON BOARD OCEAN BILL OF LADING MADE OUT TO ORDER OF SAMPLE BANK'}]),
  conditions_47A:rec.conditions_47A.concat([{no:'47A-3', quote:'3. ORIGINAL PACKING LIST, 1/3 SET ORIGINAL B/L SHOULD BE SENT TO APPLICANT BY COURIER'}, {no:'47A-4', quote:'4. HOUSE B/L IS NOT ALLOWED, MUST USE MASTER B/L'}])});
const txtB=txt.replace(":47A: ADDITIONAL CONDITIONS", "  [46A-3] 3. FULL SET (3/3) OF ORIGINAL CLEAN SHIPPED ON BOARD OCEAN BILL OF LADING MADE OUT TO ORDER OF SAMPLE BANK\n:47A: ADDITIONAL CONDITIONS");
bf=Q.blForm(recB, txtB); ok(bf.status==='確定'&&bf.label==='B/L (OBL)'&&bf.counts.OBL.originals===3&&bf.direct&&bf.direct.loc==='47A-3'&&bf.master_only,'2 回 (保管所 · 判読の頭) 同じ = 確定 · 1/3 直送 · HOUSE B/L 不可',bf);
bf=Q.blForm(recB, txtB.replace('FULL SET (3/3) OF ORIGINAL CLEAN SHIPPED','THREE PHOTOCOPIES OF SURRENDERED')); ok(/^不明/.test(bf.status)&&bf.items[0].other,'2 回で形が違う = 不明 (もう片方を残す)',bf);
bf=Q.blForm(Object.assign({}, recB, {docs_46A:[{doc_type:'B/L', loc:'46A-3', agree:false, quote:'3. FULL SET OF CLEAN ON BOARD OCEAN BILLS OF LADING'}]}), ''); ok(/^不明/.test(bf.status)&&bf.items[0].basis==='store_2reads','判読の頭が無い (スキャン) = 保管所の 2 回判読 agree で',bf);
bf=Q.blForm(Object.assign({}, recB, {docs_46A:[{doc_type:'B/L', loc:'46A-3', agree:false, quote:'3. FULL SET (3/3) OF ORIGINAL CLEAN SHIPPED ON BOARD'}]}), txtB); ok(bf.status==='確定'&&/途中まで/.test(bf.items[0].basis),'保管所の引用が途中で切れている = 違いではない (長い方)',bf);
const rB=Q.buildRequirements(recB, txtB, {ai}); ok(rB.bl_form&&rB.doc_names.BL==='B/L (OBL)'&&/B\/L の形\*\*: B\/L \(OBL\)/.test(Q.reqMd(rB))&&/## B\/L \(OBL\) \(BL\)/.test(Q.reqMd(rB)),'要件の結果に bl_form · 書類の束の名前 · 表',Q.reqMd(rB).slice(0,600));
ok(Q.REQ_VER==='1.2','版 1.2');
const src=require('fs').readFileSync(__dirname+'/../../tools/lc_req_lib.mjs','utf8');
ok(!/\b(?:fs|fetch|process|require)\s*[.(]/.test(src.replace(/^\s*\/\/.*$/mg,'')),'純粋 (fs · fetch 0)');
ok(!/@(?!example\.test)[a-z0-9-]+\.(?:com|jp|vn|id)\b/i.test(src),'実際の宛先 0');
/* v1.2 (토르_44 T1 · T3) */
{ const f={type:'OBL', allow:['OBL'], status:'不明 (2回で違う)', originals:'FULL', items:[{type:'OBL', allow:['OBL'], originals:'FULL', status:'不明 (2回で違う)', basis:'store_2reads', loc:'46A-2', quote:'FULL SET OF CLEAN ON BOARD BILLS OF LADING MADE OUT TO THE ORDER OF SAMPLE BANK', consignee:{kind:'TO_ORDER'}}]};
  const q='+FULL SET OF CLEAN ON BOARD OCEAN BILLS OF LADING MADE OUT TO THE ORDER OF SAMPLE BANK MARKED FREIGHT PREPAID AND NOTIFY APPLICANT';
  const a2=Q.blFormImage(f,[q,q],'46A-2'); ok(a2.status==='確定'&&a2.items[0].basis==='image_2reads'&&a2.type==='OBL'&&f.status.indexOf('不明')===0,'画像 2 回 同じ形 = 確定 (元は変えない)',a2.items[0]);
  const b2=Q.blFormImage(f,[q,'3 PHOTOCOPIES OF NON-NEGOTIABLE SEA WAYBILL CONSIGNED TO SAMPLE BANK'],'46A-2'); ok(b2.status.indexOf('不明')===0&&b2.items[0].image&&/画像 2 回で違う/.test(b2.items[0].image.status),'画像 2 回で違う = 不明のまま',b2.items[0]);
  const L=await import('../../tools/lc_read_lib.mjs'); const am=L.amountFromRaw('X\nU S D 1 2 3 4 5 ,\n: 3 2 B : C U R R E N C Y C O D E , A M O U N T\nY'), am2=L.amountFromRaw(':32B: CURRENCY CODE, AMOUNT\nUSD9876,50');
  ok(am&&am.currency==='USD'&&am.number===12345&&am2&&am2.number===9876.5&&L.amountFromRaw('NO AMOUNT HERE')===null,'32B 原文 (字の間の空白 · SWIFT の 「,」 = 小数点)',[am,am2]); }
console.log((fail?'FAIL':'PASS')+' lc_req — pass '+pass+' fail '+fail); process.exit(fail?1:0); })();
