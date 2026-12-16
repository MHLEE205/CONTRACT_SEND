/* fd_bench v0.2 시험 (지시서 THOR_15 ①-1 ~ ①-7 · v0.2 THOR_17 E-K3 보험 AI · E-K4 FD送付日) — 가짜 데이터 · 가짜 거래처 (SAMPLE · TEST · 2699) · 네트워크 없음 · AI 0
   쪽 판별 (v3 + 새 종류 6 · 手形 종류 없음) · 읽는 곳 순서 (FD_DATA > 文字版 > DRAFT DOC > 단품 > 通関 [通関版] · FD.pdf · TO BANK 안 읽음) ·
   묶음별 판정 (一致 · 相違 · 読取確認 · 対象外) · 試験 = trial (전체 판정 영향 0) · 有効 만 판정 · 마스터에 없는 줄 = 실행 안 함 ·
   TO BANK AI (2 회 같음/다름 · THIRD ORIGINAL = TRIPLICATE · 1 쪽째만 셈 · Sea Waybill 사본 · Free Time 증명) · 저장본 다시 안 읽음 · 화면 한글 0 · 버전 · 푸터
   node run_all.js [fd_bench.html] */
const fs=require('fs'), path=require('path');
const HTML_P=process.argv[2]||path.join(__dirname,'../../fd_bench.html'), HTML=fs.readFileSync(HTML_P,'utf8');
const FD=new Function('module',HTML.match(/<script id="fd-core">([\s\S]*?)<\/script>/)[1]+';return FD;')(undefined);
/* v0.9 (R96I): 옛 판 비교 = 새 항목 「fd:ins:wording」 (保険 文言 · 試験) 만 빼고 (그 밖 바이트 같음) */
const FDV8=Object.assign({},FD,{check:c=>{ const r=FD.check(c); r.items=r.items.filter(i=>i.key!=='fd:ins:wording'); const cnt={}; r.items.forEach(i=>{ const s=i.trial?i.would:i.status; cnt[s]=(cnt[s]||0)+1; }); r.counts=cnt; r.trialDiff=r.items.filter(i=>i.trial&&i.would==='DIFF').length; return r; }});
let pass=0,fail=0; const J=JSON.stringify, rows=[];
const ok=(c,m,info)=>{ if(c){pass++;} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,700));} };
const eq=(a,b,m)=>ok(J(a)===J(b),m,{got:a,want:b});
const sect=(name,fn)=>{ const p0=pass,f0=fail; fn(); rows.push([fail===f0?'PASS':'FAIL',name,'pass '+(pass-p0)+' fail '+(fail-f0)]); };
const pg=(n,lines)=>({page:n, lines});
const cls=t=>FD.classifyPage(t).type;

/* ── 가짜 서류 (D-03 모양) ── */
const IV='NTST2699-01';
const ivLines=(o)=>{ o=o||{}; return ['COMMERCIAL INVOICE','Seller Date 2026/11/05','SAMPLE EXPORT CORPORATION','2-6-99 SAMPLE-CHO, TOKYO, JAPAN Invoice No '+IV,'Payment Term AT 90 DAYS AFTER B/L DATE FOR 100PCT OF','INVOICE VALUE',
  'SAMPLE BUYER PAPER CO., LTD Shipped per SAMPLE STAR 2699S','Buyer','99 SAMPLE ROAD, SAMPLE CITY, SAMPLELAND','On or about 2026/11/05','From TOKYO, JAPAN','Trade Term CIF SAMPLE PORT, SAMPLELAND','To SAMPLE PORT, SAMPLELAND',
  'L/C No. TESTLC2699001 DATED ON OCT 09, 2026','Shipping Mark NO MARK',(o.grade||'WASTE PAPER SAMPLE OCC')+' 117 119.47 '+(o.price||205)+' 24,491.35','TOTAL 117 119.47 24,491.35'].concat(o.noOrigin?[]:['COUNTRY OF ORIGIN : JAPAN'],['SAMPLE EXPORT CORPORATION']); };
const plLines=(o)=>{ o=o||{}; return ['PACKING LIST','Seller Date 2026/11/05','SAMPLE EXPORT CORPORATION Invoice No '+IV,'SAMPLE BUYER PAPER CO., LTD Shipped per SAMPLE STAR 2699S','From TOKYO, JAPAN','To SAMPLE PORT, SAMPLELAND',
  'L/C No. TESTLC2699001 DATED ON OCT 09, 2026','Shipping Mark NO MARK','1 WASTE PAPER SAMPLE OCC TSTU2699001 SEAL2699 117 119.47 119.47 45GP','TOTAL 1 Containers 117 119.47 '+(o.gross||119.47)].concat(o.noOrigin?[]:['COUNTRY OF ORIGIN : JAPAN']); };
const blLines=['SHIPPER SAMPLE EXPORT CORPORATION','CONSIGNEE TO ORDER OF SAMPLE BANK','OCEAN VESSEL SAMPLE STAR 2699S','PORT OF LOADING TOKYO, JAPAN','PORT OF DISCHARGE SAMPLE PORT, SAMPLELAND','FCL/FCL CY/CY SHIPPER\'S LOAD, COUNT & SEAL','SHIPPED ON BOARD NOV 05, 2026','BILL OF LADING NO TESTBL2699'];
const beneLines=['BENEFICIARY\'S CERTIFICATE','Date : 2026/11/05','WE HEREBY CERTIFY THAT SHIPMENT ADVICE INDICATING CONTRACT NUMBER, GOODS, TOTAL WEIGHT, VALUE OF SHIPMENT HAS BEEN SENT TO APPLICANT','L/C NO.: TESTLC2699001','SAMPLE EXPORT CORPORATION'];
const LC=o=>Object.assign({schema:'lc_read/1', lc_no:'TESTLC2699001', issue_date:'2026-10-09', expiry_date:'2026-12-20', latest_shipment:'2026-11-30', price_term:'CIF SAMPLE PORT, SAMPLELAND',
  amount:{number:102500, currency:'USD'}, tolerance:{pct:5}, payment:{tenor_text:'AT 090 DAYS AFTER B/L DATE FOR 100 PERCENT INVOICE VALUE'}, applicant:{name:'SAMPLE BUYER PAPER CO., LTD', address:'99 SAMPLE ROAD, SAMPLE CITY, SAMPLELAND'},
  beneficiary:'SAMPLE EXPORT CORPORATION 2-6-99 SAMPLE-CHO, TOKYO, JAPAN', pod:{text:'SAMPLE PORT IN SAMPLELAND'}, pol:{text:'ANY PORT IN JAPAN'}, bl:{originals:'3'},
  goods:[{grade:'WASTE PAPER SAMPLE OCC', quantity:'500MT', unit_price:'USD205/MT'}],
  docs_46A:[{doc_type:'IV', quote:'SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS'},{doc_type:'PL', quote:'PACKING LIST IN 3 COPIES'},{doc_type:'B/L', quote:'FULL SET OF CLEAN ON BOARD OCEAN BILLS OF LADING MADE OUT TO THE ORDER OF SAMPLE BANK'},
    {doc_type:'INS', quote:'FULL SET OF INSURANCE POLICY FOR 110 PERCENT OF INVOICE VALUE COVERING INSTITUTE CARGO CLAUSES (A), CLAIMS PAYABLE IN SAMPLELAND'},
    {doc_type:'BENE_CERT', quote:"BENEFICIARY'S CERTIFICATE CERTIFYING THAT SHIPMENT ADVICE INDICATING CONTRACT NUMBER, GOODS, TOTAL WEIGHT, VALUE OF SHIPMENT HAS BEEN SENT TO APPLICANT"}],
  conditions_47A:[{quote:'ALL DOCUMENTS MUST SHOW THIS CREDIT NUMBER.'}]}, o||{});
const files=(o)=>{ o=o||{}; return [{name:IV+'_.pdf', modified:'2026-11-05T01:00:00Z', pages:[pg(1,ivLines(o.iv)),pg(2,plLines(o.pl)),pg(3,beneLines)]}, {name:IV+'_DRAFT.pdf', pages:[pg(1,blLines)]},
  {name:'通関/'+IV+'_IV_PL.pdf', pages:[pg(1,ivLines({grade:'OLD GRADE'})),pg(2,plLines())]}, {name:IV+'_FD.pdf', pages:[pg(1,['scan'])]}, {name:IV+'_TO BANK.pdf', pages:[pg(1,['scan'])]}].concat(o.extra||[]); };
const run=(o)=>FD.check(Object.assign({iv:IV, files:files(o), lc:LC(o&&o.lc), lcText:':43P: PARTIAL SHIPMENTS = ALLOWED\n:43T: TRANSHIPMENT = ALLOWED\n:48: PERIOD FOR PRE IN DAYS = 21', meta:{country:'SAMPLELAND', blDate:'2026-11-05'}, today:'2026-11-10'}, (o&&o.ctx)||{}));
const it=(r,k)=>r.items.find(i=>i.key===k)||{};
const W=i=>i.trial?i.would:i.status;

sect('기본 (버전 0.10 · LEENAI.init 1곳 · 푸터 · confirm/alert 0 · 한글 0 · 쓰기 0)', ()=>{
  eq(FD.VERSION,'0.10','fd-core VERSION'); eq((HTML.match(/version:'0\.10'/g)||[]).length,1,'LEENAI.init version 1곳');
  /* v0.4 (THOR_34 · N66): 「_」 이름도 부품이 아님 */
  eq([IV+'_TO_BANK.pdf',IV+'_TO_BANK_REV.pdf',IV+'_FRT_MEMO.pdf',IV+'_ED_REV.pdf',IV+'_FD_REV.pdf',IV+'_FD_DATA.pdf'].map(n=>FD.fileTier(n,IV).tier),[0,0,0,0,0,1],'v0.4 「_」 이름 (TO_BANK · FRT_MEMO · ED_REV · FD_REV = 0 · FD_DATA = 1)');
  eq([FD.fileTier(IV+'_BL_DRAFT.pdf',IV),FD.fileTier(IV+'_ED_REV2.pdf',IV)],[FD.fileTier(IV+'_BL DRAFT.pdf',IV),FD.fileTier(IV+'_ED REV2.pdf',IV)],'v0.4 _BL_DRAFT · _ED_REV2 = 옛 이름 (띄어쓰기) 과 같은 판정');
  eq(FD.fileTier(IV+'_TO_BANK.pdf',IV).why,'TO BANK (スキャン · AI で枚数だけ)','v0.4 TO_BANK 이유');
  ok(/✦ Powered by LEENAI Automation System/.test(HTML),'푸터'); ok(!/\b(confirm|alert)\(/.test(HTML),'confirm/alert 0');
  ok(!/[가-힣]/.test(HTML),'화면 · 코드 한글 0'); ok(/書き込み禁止/.test(HTML)&&!/method:'(PUT|POST|PATCH|DELETE)'/.test(HTML),'Graph 쓰기 0 (GET 만)');
  ok(!/ghp_|github_pat_|sk-ant|client_secret|AKIA/.test(HTML),'보안 grep 0');
});
sect('쪽 판별 (v3 + 새 종류 6 · 手形 종류 없음)', ()=>{
  eq([cls(ivLines().join('\n')),cls(plLines().join('\n')),cls(beneLines.join('\n')),cls(blLines.join('\n'))],['IV','PL','BENE','BL'],'IV · PL · BENE · BL');
  const pad='\nSAMPLE TEXT LINE FOR LENGTH 2699 SAMPLE SAMPLE SAMPLE';
  eq(cls('CERTIFICATE OF ORIGIN'+pad),'CO','C/O'); eq(cls('MARINE CARGO POLICY'+pad),'INS','保険'); eq(cls('SECURITY LABEL ISSUE DATE'+pad),'LABEL','라벨');
  eq(cls('SHIPPER SAMPLE EXPORT CONSIGNEE TO ORDER OF SAMPLE BANK NOTIFY SAMPLE BUYER'+pad),'SI','새 종류: S/I 사본 (제목 없는 S/I 양식)');
  eq(cls('COTECNA INSPECTION SAMPLE ASSIGNMENT LETTER DEAR SIR BEST REGARDS'+pad),'PIR_LETTER','새 종류: COTECNA 배정 편지');
  eq(cls('T H E S G S T E R M S A N D C O N D I T I O N S R E L I E V E L I A B I L I T Y'+pad),'LABEL_TERMS','새 종류: 보안 라벨 약관 (글자 사이 공백)');
  eq(cls('OCEAN NETWORK EXPRESS TO WHOM IT MAY CONCERN WE CERTIFY THE VESSEL'+pad),'CARRIER_CERT','새 종류: 선사 증명 (TO WHOM IT MAY CONCERN + 선사 머리글)');
  eq(cls('From: sample@example.test Sent: NOV 05 Subject: SHIPPING ADVICE PARTICULARS OF SHIPMENT'+pad),'SHIP_ADVICE','새 종류: 선적 통지 사본');
  eq(cls('TO WHOM IT MAY CONCERN THIS IS TO CERTIFY THAT THE GOODS'+pad),'CERT_GEN','새 종류: 일반 증명서');
  eq(FD.NEW_TYPES,['SI','PIR_LETTER','LABEL_TERMS','CARRIER_CERT','SHIP_ADVICE','CERT_GEN'],'새 종류 6');
  ok(!Object.keys(FD.TYPES).some(k=>/BOE|DRAFT_BILL|手形/.test(k+FD.TYPES[k])),'手形 종류 없음 (형님: 은행 사이트에서 만듦 → 대상 아님)');
  ok(cls('BILL OF EXCHANGE AT 90 DAYS SIGHT OF THIS FIRST'+pad)!=='DRAFT_BOE','手形 쪽은 手形 으로 판별하지 않음');
  eq(cls('scan'),'SCAN','글자 없는 쪽 = 스캔');
});
sect('읽는 곳 순서 (FD_DATA > 文字版 > DRAFT DOC > 단품 > 通関 · FD.pdf · TO BANK 안 읽음)', ()=>{
  eq([IV+'_FD_DATA.pdf',IV+'_.pdf',IV+'_DRAFT DOC REV.pdf',IV+'_IV,PL.pdf','通関/'+IV+'_IV_PL.pdf',IV+'_FD.pdf',IV+'_TO BANK.pdf',IV+'_FRT MEMO.pdf'].map(n=>FD.fileTier(n,IV).tier),[1,2,3,4,5,0,0,0],'단 1 ~ 5 · 0 = 안 읽음');
  const r=run(); const ivr=r.read.find(x=>x.type==='IV'); eq([ivr.file,ivr.src],[IV+'_.pdf','文字版'],'IV = 文字版 (通関版 보다 먼저)');
  const r2=FD.check({iv:IV, files:[{name:'通関/'+IV+'_IV_PL.pdf', pages:[pg(1,ivLines()),pg(2,plLines())]}], lc:LC(), meta:{}}); ok(/通関版/.test(r2.read.find(x=>x.type==='IV').src)&&it(r2,'fd:iv:goods').tsukan,'通関 만 있으면 [通関版] 표시');
  const r3=FD.check({iv:IV, files:files({extra:[{name:IV+'_FD_DATA.pdf', pages:[pg(1,ivLines({grade:'WASTE PAPER SAMPLE OCC'})),pg(2,plLines())]}]}), lc:LC(), meta:{}}); eq(r3.read.find(x=>x.type==='IV').file,IV+'_FD_DATA.pdf','FD_DATA 가 맨 앞');
  ok(!r.read.some(x=>/_FD\.pdf$|TO BANK/.test(x.file)),'FD.pdf · TO BANK 은 문구 확인에 안 씀');
});
sect('묶음별 판정 (一致 · 相違 · 読取確認 · 対象外)', ()=>{
  const r=run(); const keys=['fd:iv:42c','fd:iv:goods','fd:iv:price','fd:iv:qty','fd:iv:amount','fd:iv:incoterms','fd:iv:origin','fd:iv:bene','fd:iv:applicant','fd:iv:date','fd:iv:47a','fd:iv:english','fd:iv:port','fd:pl:goods','fd:pl:qty','fd:pl:gross','fd:pl:origin','fd:pl:lcno','fd:pl:port','fd:bl:onboard','fd:bl:partial','fd:bl:tranship','fd:bene:text','fd:bene:form','fd:47a:lang'];
  const bad=keys.filter(k=>W(it(r,k))!=='MATCH'); eq(bad.map(k=>[k,W(it(r,k)),it(r,k).detail]),[],'맞는 서류 = 一致');
  eq(W(it(run({iv:{grade:'WASTE PAPER SAMPLE OCCC'}}),'fd:iv:goods')),'DIFF','품명 1 글자 다름 = 相違 (誤字の疑い)');
  eq(W(it(run({iv:{price:210}}),'fd:iv:price')),'DIFF','단가 다름 = 相違');
  eq(W(it(run({pl:{noOrigin:true}}),'fd:pl:origin')),'DIFF','P/L 原産国 없음 = 相違');
  eq(W(it(run({pl:{gross:100}}),'fd:pl:gross')),'DIFF','Gross < Net = 相違');
  eq(W(it(run({lc:{expiry_date:'2026-11-01'}}),'fd:iv:date')),'DIFF','IV 날짜 > 有効期限 = 相違');
  eq(W(it(run({lc:{latest_shipment:'2026-11-01'}}),'fd:bl:onboard')),'DIFF','ON BOARD > 44C = 相違');
  ['fd:ins:amount','fd:ins:cond','fd:ins:claims'].forEach(k=>eq(W(it(r,k)),'READ_CHECK',k+' 보험 표면 글자 없음 = 読取確認'));
  eq(W(it(r,'fd:pl:mark')),'NA','タイ 아님 = 対象外'); eq(W(it(r,'fd:co:issuer')),'NA','46A 에 C/O 없음 = 対象外');
  eq(W(it(run({ctx:{today:'2026-11-10'}}),'fd:due:present')),'INFO','提出期限 — FD送付日 없음 = 参考 (期限 표시)'); eq(W(it(run({ctx:{today:'2026-11-28'}}),'fd:due:present')),'INFO','v0.2 (K4): 지나도 FD送付日 없음 = 参考 (注意 아님)');
  ok(/2026-11-26/.test(it(r,'fd:due:present').expected),'提出期限 = 船積 + 21 日',it(r,'fd:due:present'));
  const t=run({extra:[{name:'通関/'+IV+'_IV.pdf', pages:[]}]}); ok(t.items.length>=44,'FD 항목 44 + TO BANK',t.items.length);
});
sect('試験 = trial (전체 판정 영향 0) · 有効 만 판정 · 마스터에 없는 줄 실행 안 함 · 停止', ()=>{
  const bad=run({iv:{price:210}}); ok(bad.items.every(i=>i.trial&&i.status==='INFO'),'마스터 없음 → 전부 試験'); eq([bad.verdict,bad.trialDiff>0],['NONE',true],'試験 相違 → 전체 판정 NONE · trialDiff 만');
  const mk=(st)=>({rows:FD.CHECKS.map((k,i)=>({id:'CP-T'+i, engine_key:k.key, stages:['FD'], state:k.key==='fd:iv:price'?st:'試験', why:''})).filter(r=>r.engine_key!=='fd:iv:goods')});
  const r1=run({iv:{price:210},ctx:{cp:mk('試験')}}); eq([r1.verdict, W(it(r1,'fd:iv:price')), it(r1,'fd:iv:price').cp],['NONE','DIFF','CP-T2'],'試験 줄 → 판정 영향 0 · CP 번호');
  ok(!r1.items.some(i=>i.key==='fd:iv:goods'),'마스터에 없는 줄 = 실행 안 함');
  const r2=run({iv:{price:210},ctx:{cp:mk('有効')}}); eq([r2.verdict, it(r2,'fd:iv:price').status, it(r2,'fd:iv:price').trial],['DIFF','DIFF',false],'有効 줄만 판정');
  const r3=run({iv:{price:210},ctx:{cp:mk('停止')}}); ok(!r3.items.some(i=>i.key==='fd:iv:price'),'停止 = 실행 안 함');
  const fx=run({ctx:{cp:{rows:[{id:'CP-T9', engine_key:'fd:iv:origin', stages:['FD'], state:'試験', left:'text:COUNTRY OF ORIGIN : SAMPLELAND'}]}}}); eq(W(it(fx,'fd:iv:origin')),'DIFF','고정값 = 마스터 그 줄의 기대값 (left text:)');
});
sect('TO BANK AI (2 회 같음/다름 · THIRD ORIGINAL · 1 쪽째 · Sea Waybill · Free Time · 서명) · 저장본 재사용', ()=>{
  const P=(page,a,b)=>({page, r1:a, r2:b||a});
  const D=(t,m,s,f)=>({doc_type:t, mark:m, signed:s!==false, first:f!==false});
  const ai={pages:[P(1,D('COVER','NONE',false)),P(2,D('IV','NONE')),P(3,D('IV','NONE')),P(4,D('IV','NONE')),P(5,D('PL','NONE')),P(6,D('PL','NONE')),P(7,D('PL','NONE')),
    P(8,D('BL','ORIGINAL')),P(9,D('BL','ORIGINAL',true,false)),P(10,D('BL','ORIGINAL'),D('BL','TRIPLICATE')),P(11,D('BL','DUPLICATE')),P(12,D('INS','ORIGINAL')),P(13,D('BENE','NONE'))]};
  const t=FD.tbTally(ai); eq([t.unsure,t.t.BL.count,t.t.BL.orig,t.t.IV.count],[[],3,3,3],'ORIGINAL ↔ TRIPLICATE = 같음 · 2 쪽째 (first=false) 안 셈');
  const r=run({ctx:{ai, toBank:{name:IV+'_TO BANK.pdf', modified:'2026-11-08T00:00:00Z'}}}); eq(['IV','PL','BL','BENE'].map(k=>W(it(r,'fd:tb:count:'+k))),['MATCH','MATCH','MATCH','MATCH'],'TO BANK 매수 一致');
  const ai2={pages:ai.pages.map(p=>p.page===3?P(3,D('IV','NONE'),D('PL','NONE')):p)}; eq(FD.tbTally(ai2).unsure,[3],'2 회 다름 → 그 쪽은 안 셈 (unsure)');
  const ai3={pages:ai.pages.filter(p=>p.page!==3&&p.page!==4)}; eq(W(it(run({ctx:{ai:ai3,toBank:{name:'x'}}}),'fd:tb:count:IV')),'DIFF','IV 원본 3 → 1 통 = 相違');
  const ai4={pages:ai.pages.map(p=>p.page===2?P(2,D('IV','NONE',false)):p)}; eq(W(it(run({ctx:{ai:ai4,toBank:{name:'x'}}}),'fd:tb:count:IV')),'DIFF','SIGNED INVOICE 인데 서명 없는 통 = 相違');
  const swb=LC({docs_46A:[{doc_type:'B/L', quote:'THREE PHOTOCOPIES OF TELEX RELEASED BILL OF LADING OR NON NEGOTIABLE SEA WAYBILL'}], bl:{originals:'1'}});
  const ai5={pages:[P(1,D('BL','NON-NEGOTIABLE',false,false)),P(2,D('BL','NON-NEGOTIABLE',false,false)),P(3,D('BL','COPY',false,false))]};
  eq(W(it(FD.check({iv:IV, files:files(), lc:swb, meta:{}, ai:ai5, toBank:{name:'x'}}),'fd:tb:count:BL')),'MATCH','Sea Waybill 사본 3 = 원본 요구 없음');
  const ft=LC({docs_46A:LC().docs_46A.concat([{doc_type:'FREE_TIME_CERT', quote:'14 DAYS FREE TIME SHOULD BE MENTIONED ON B/L OR ON A SHIPPING CERTIFICATE'}])});
  eq(W(it(FD.check({iv:IV, files:files(), lc:ft, meta:{}, ai:{pages:ai.pages.concat([P(14,D('CERT','NONE'))])}, toBank:{name:'x'}}),'fd:tb:count:FT')),'MATCH','Free Time = 선사 증명 (CERT) 도 됨');
  eq(W(it(FD.check({iv:IV, files:files(), lc:ft, meta:{}, ai:{pages:ai.pages.filter(p=>p.page!==13)}, toBank:{name:'x'}}),'fd:tb:count:FT')),'NOTATION','증명 없음 + 「B/L 기재도 가」 = 注意');
  eq(W(it(run(),'fd:tb:count:IV')),'READ_CHECK','AI 없음 = 読取確認 (화면: 未実行)');
  const cache={schema:'fd_ai/1', sha256:'AB'+'0'.repeat(62), pages:[1,2,3].map(n=>P(n,D('IV','NONE')))};
  eq([FD.AI.pending(cache,3), FD.AI.pending(cache,4), FD.AI.usable(cache,'ab'+'0'.repeat(62)), FD.AI.usable(cache,'cd'+'0'.repeat(62))],[[],[4],true,false],'저장본 = 다시 안 읽음 (빠진 쪽만) · sha256 다르면 안 씀');
  ok(/claude-opus-5-5/.test(FD.AI.model)&&FD.AI.dpi===150&&FD.AI.gray&&FD.AI.effort==='low','AI 설정 (opus 5.5 · 150 dpi 회색 · effort low)');
  ok(/doc_type/.test(FD.AI.prompt)&&!/wording|quote/i.test(FD.AI.prompt.replace(/doc_type|mark|signed|first/g,'')),'AI 는 쪽 판별 (종류 · 원본/사본 · 서명) 만 — 문구 판정 안 함');
  eq(FD.AI.parse('x {"doc_type":"iv","mark":"original","signed":1,"first":false} y'),{doc_type:'IV',mark:'ORIGINAL',signed:true,first:false},'AI 답 읽기');
});
sect('v0.2 — K4 提出期限 = FD送付日 · K3 보험증권 AI (2 회 같은 값 · 코드 판정 · 읽는 쪽 · 저장본)', ()=>{
  eq([W(it(run({ctx:{fdSent:'2026-11-20'}}),'fd:due:present')), W(it(run({ctx:{fdSent:'2026-11-27'}}),'fd:due:present')), W(it(run({ctx:{fdSent:'2026-11-26'}}),'fd:due:present'))],['MATCH','DIFF','MATCH'],'FD送付日 ≤ 船積 + 21 日 = 一致 · 넘으면 相違 (그날까지 一致)');
  eq(W(it(run({ctx:{fdSent:'2026-12-21'}, lc:{expiry_date:'2026-11-20'}}),'fd:due:present')),'DIFF','有効期限이 더 빠르면 그날이 기한');
  eq(W(it(run({ctx:{fdSent:'', toBank:{name:'x', modified:'2026-12-30T00:00:00Z'}}}),'fd:due:present')),'INFO','TO BANK 파일 날짜는 안 씀 (FD送付日 없음 = 参考)');
  const rd={is_insurance:true, currency:'USD', amount:'26,940.49', conditions:'INSTITUTE CARGO CLAUSES (A) 1/1/82', exclusions:'', vessel:'SAMPLE STAR 2699S', sailing:'ON OR ABOUT NOV. 05, 2026', voyage_from:'TOKYO, JAPAN', voyage_to:'SAMPLE PORT, SAMPLELAND',
    claims_payable_at:'SAMPLELAND', claims_currency:'USD', agent:'SAMPLE SURVEY CO., SAMPLE CITY, SAMPLELAND', assured:'SAMPLE EXPORT CORPORATION', originals:'ISSUED IN 2 ORIGINALS'};
  const ins=(a,b)=>({schema:'fd_ins_ai/1', sha256:'0'.repeat(64), by:'TB_AI', pages:[12], reads:[Object.assign({},rd,a||{}),Object.assign({},rd,b||a||{})]});
  const R0=run({ctx:{insAi:ins()}}), K=['amount','cond','claims','originals','assured','currency','sailing','voyage','vessel'];
  eq(K.map(k=>W(it(R0,'fd:ins:'+k))),K.map(()=>'MATCH'),'보험 AI 2 회 같음 → 9 줄 一致 (코드 판정)');
  eq(W(it(run(),'fd:ins:amount')),'READ_CHECK','AI 없음 = 지금처럼 読取確認');
  eq(W(it(run({ctx:{insAi:ins({amount:'20,000.00'})}}),'fd:ins:amount')),'DIFF','금액 < Invoice × 110 % = 相違');
  eq(W(it(run({ctx:{insAi:ins({amount:'26,940.49'},{amount:'28,940.49'})}}),'fd:ins:amount')),'READ_CHECK','2 회 다름 = 読取確認');
  eq(W(it(run({ctx:{insAi:ins({exclusions:'EXCLUDING RUST'})}}),'fd:ins:cond')),'NOTATION','표준이 아닌 제외 특약 = 注意');
  eq(FD.INS_STD_EXCL.map(x=>W(it(run({ctx:{insAi:ins({exclusions:x.toLowerCase().replace(/ /g,'  ')})}}),'fd:ins:cond'))),['MATCH','MATCH'],'v0.3 (형님 P2) 회사 표준 제외 특약 2 문구 = 一致 (공백 · 대소문자 무시)');
  eq(W(it(run({ctx:{insAi:ins({exclusions:FD.INS_STD_EXCL[0]+' EXCLUDING RUST'})}}),'fd:ins:cond')),'NOTATION','v0.3 표준 + 다른 문구 = 注意');
  eq([W(it(run({ctx:{insAi:ins({claims_payable_at:'DESTINATION', voyage_to:'INLAND DEPOT, SAMPLELAND'})}}),'fd:ins:claims')), W(it(run({ctx:{insAi:ins({claims_payable_at:'DESTINATION', voyage_to:'OTHERLAND PORT'})}}),'fd:ins:claims'))],['NOTATION','DIFF'],'v0.3 (형님 P3) DESTINATION + 仕向地 같은 나라 = 注意 · 다른 나라 = 相違');
  eq(W(it(run({ctx:{insAi:ins({conditions:'INSTITUTE CARGO CLAUSES (C)'})}}),'fd:ins:cond')),'DIFF','(A) 아님 = 相違');
  eq(W(it(run({ctx:{insAi:ins({sailing:'ON OR ABOUT NOV. 07, 2026'})}}),'fd:ins:sailing')),'DIFF','Sailing ≠ B/L ON BOARD = 相違');
  eq(W(it(run({ctx:{insAi:ins({sailing:'AS PER B/L'})}}),'fd:ins:sailing')),'NOTATION','AS PER B/L = 注意');
  eq(W(it(run({ctx:{insAi:ins({vessel:'OTHER SHIP'})}}),'fd:ins:vessel')),'DIFF','선명 다름 = 相違');
  eq(W(it(run({ctx:{insAi:ins({originals:''})}}),'fd:ins:originals')),'DIFF','ORIGINALS 기재 없음 = 相違');
  eq(W(it(run({ctx:{insAi:ins({claims_payable_at:'TOKYO'})}}),'fd:ins:claims')),'DIFF','支払地 다름 = 相違');
  eq(W(it(run({ctx:{insAi:ins({voyage_to:'OTHER PORT'})}}),'fd:ins:voyage')),'DIFF','VOYAGE 에 44F 없음 = 相違');
  eq(W(it(run({ctx:{insAi:{schema:'fd_ins_ai/1', pages:[3], reads:[{is_insurance:false},{is_insurance:false}]}}}),'fd:ins:amount')),'READ_CHECK','보험 쪽이 아님 = 読取確認');
  ok(/保険 AI \(TB_AI p\.12\)/.test(it(R0,'fd:ins:amount').detail),'detail 에 읽은 쪽',it(R0,'fd:ins:amount').detail);
  eq(W(it(R0,'fd:ins:count')),'READ_CHECK','枚数 = TO BANK AI 그대로 (보험 AI 안 씀)');
  const P=(page,t)=>({page, r1:{doc_type:t}, r2:{doc_type:t}});
  eq(FD.insPick([{name:'X_1POL.pdf'}],null,'TB.pdf'),{by:'POL',file:'X_1POL.pdf',pages:[1,2]},'읽는 쪽 ① 보험 파일 (_1POL)');
  eq(FD.insPick([],{pages:[P(11,'BL'),P(12,'INS'),P(13,'INS'),P(15,'INS')]},'TB.pdf'),{by:'TB_AI',file:'TB.pdf',pages:[12,13]},'② TO BANK AI 의 INS 첫 쪽 + 이어진 1 쪽');
  eq(FD.insPick([],null,'TB.pdf'),{by:'LOCATE',file:'TB.pdf',pages:null},'③ 없으면 축소 그림으로 찾기');
  ok(FD.INS_AI.usable({schema:'fd_ins_ai/1',sha256:'AB'+'0'.repeat(62),reads:[{},{}]},'ab'+'0'.repeat(62))&&!FD.INS_AI.usable({schema:'fd_ins_ai/1',sha256:'AB',reads:[{}]},'ab'),'저장본 = 같은 파일 다시 안 읽음');
  ok(/claude-opus-5-5/.test(FD.INS_AI.model)&&FD.INS_AI.maxPages===2&&/\.ins\.json$/.test(FD.INS_AI.cachePath('ab')),'설정 (opus 5.5 · 1 ~ 2 쪽 · .ins.json)');
});
sect('v0.5 (R66) 여러 쪽 P/L · 여러 품종 金額 · 품명 행 (가짜 값만 · 試験 CP 읽기만)', ()=>{
  const FD=FDV8;
  /* 옛 판 (v0.4 = git 53029c0) 과 1 쪽 · 1 품종 결과 같음 (판 글자 빼고) */
  let OLD=null; try{ OLD=new Function('module',require('child_process').execFileSync('git',['-C',path.join(__dirname,'../..'),'show','53029c0:fd_bench.html'],{maxBuffer:1<<26}).toString('utf8').match(/<script id="fd-core">([\s\S]*?)<\/script>/)[1]+';return FD;')(undefined); }catch(e){}
  ok(!!OLD&&OLD.VERSION==='0.4','옛 판 v0.4 (git 53029c0) 를 읽음');
  const same=(o)=>{ const ctx=Object.assign({iv:IV, files:files(o), lc:LC(o&&o.lc), lcText:':43P: PARTIAL SHIPMENTS = ALLOWED\n:43T: TRANSHIPMENT = ALLOWED\n:48: PERIOD FOR PRE IN DAYS = 21', meta:{country:'SAMPLELAND', blDate:'2026-11-05'}, today:'2026-11-10'});
    const a=OLD.check(JSON.parse(J(ctx))), b=FD.check(JSON.parse(J(ctx))); delete a.version; delete b.version; return J(a)===J(b); };
  if(OLD) ok([undefined,{iv:{price:210}},{pl:{gross:119.0}},{iv:{grade:'WASTE PAPER SAMPLE ONP'}},{lc:{goods:[{grade:'WASTE PAPER SAMPLE OCC'},{grade:'WASTE PAPER SAMPLE ONP'}]}}].every(same),'1 쪽 · 1 품종 = v0.4 와 결과 같음 (5 가지)');
  /* 2 품종 Invoice (OCC 119.47 × 205 = 24,491.35 · ONP 23.55 × 230 = 5,416.50 · 합 29,907.85) */
  const iv2=(o)=>{ o=o||{}; const L=ivLines(); const gi=L.findIndex(l=>/^WASTE PAPER SAMPLE OCC/.test(l));
    L.splice(gi,2,'WASTE PAPER SAMPLE OCC HS CODE 4707 10 00 117 119.47 205 24,491.35', o.l2||'WASTE PAPER SAMPLE ONP HS CODE 4707 30 00 20 23.55 230 '+(o.a2||'5,416.50'), 'TOTAL 137 143.02 '+(o.tot||'29,907.85'));
    if(o.remark) L.push('WASTE PAPER SAMPLE OCC SPECIFICATION: MOISTURE 12 PCT MAX'); return L; };
  const LC2=o=>Object.assign({goods:[{grade:'WASTE PAPER SAMPLE OCC', quantity:'500MT', unit_price:'USD205/MT'},{grade:'WASTE PAPER SAMPLE ONP', quantity:'100MT', unit_price:'USD230/MT'}]}, o||{});
  const run2=(o)=>{ o=o||{}; const f=[{name:IV+'_.pdf', modified:'2026-11-05T01:00:00Z', pages:[pg(1,iv2(o)),pg(2,plLines())]}];
    return FD.check({iv:IV, files:f, lc:LC(LC2(o.lc)), lcText:'', meta:{country:'SAMPLELAND'}, today:'2026-11-10'}); };
  const A=it(run2(),'fd:iv:amount'); eq([W(A),A.trial],['MATCH',true],'2 품종 · 행마다 맞음 · 합 = TOTAL → 一致 (試験)');
  const A2=it(run2({a2:'5,416.60', tot:'29,907.95'}),'fd:iv:amount'); ok(W(A2)==='DIFF'&&/2 行目/.test(A2.detail),'한 행의 금액이 틀림 → 相違 (2 行目)',A2);
  const A3=it(run2({tot:'29,900.00'}),'fd:iv:amount'); ok(W(A3)==='DIFF'&&/合計 29907\.85/.test(A3.detail),'행 금액의 합 ≠ TOTAL → 相違',A3);
  const A4=it(run2({l2:'WASTE PAPER SAMPLE ONP 23.55'}),'fd:iv:amount'); ok(W(A4)==='READ_CHECK'&&/2 行目/.test(A4.detail),'단가를 못 읽는 행 → 読取確認 (一致 아님)',A4);
  eq(W(it(run2({remark:true}),'fd:iv:amount')),'MATCH','TOTAL 아래 비고의 품명 줄 = 품명 행으로 안 셈');
  eq(W(it(run2({lc:{amount:{number:20000, currency:'USD'}}}),'fd:iv:amount')),'DIFF','L/C 금액 상한 검사 그대로 (2 품종도)');
  /* 품명 (Invoice ↔ L/C 45A) — 2 품종이면 두 행 모두 L/C 품명에 */
  eq(W(it(run2(),'fd:iv:goods')),'MATCH','두 품명 모두 L/C 에 있음 → 一致');
  const G=it(run2({lc:{goods:[{grade:'WASTE PAPER SAMPLE OCC', quantity:'500MT', unit_price:'USD205/MT'}]}}),'fd:iv:goods'); ok(W(G)!=='MATCH'&&/2 行目/.test(G.detail),'L/C 에 없는 품명 행 (ONP) → 一致 아님 (v0.4 = 一致)',G);
  /* 2 쪽 P/L — TOTAL 이 둘째 쪽 · 둘째 쪽 「To」 줄은 머리 칸을 바꾸지 않음 */
  const plA=['PACKING LIST','Seller Date 2026/11/05','SAMPLE EXPORT CORPORATION Invoice No '+IV,'SAMPLE BUYER PAPER CO., LTD Shipped per SAMPLE STAR 2699S','From TOKYO, JAPAN','To SAMPLE PORT, SAMPLELAND','L/C No. TESTLC2699001 DATED ON OCT 09, 2026','Shipping Mark NO MARK',
    '1 WASTE PAPER SAMPLE OCC TSTU2699001 SEAL2699 60 60.00 60.00 45GP'];
  const plB=(t)=>['PACKING LIST','To OTHER PORT, OTHERLAND','2 WASTE PAPER SAMPLE OCC TSTU2699002 SEAL2700 57 59.47 59.52 45GP'].concat(t===false?[]:['TOTAL 2 Containers 117 119.47 '+(t||'119.52')],['COUNTRY OF ORIGIN : JAPAN']);
  const run3=(t)=>FD.check({iv:IV, files:[{name:IV+'_.pdf', modified:'2026-11-05T01:00:00Z', pages:[pg(1,ivLines()),pg(2,plA),pg(3,plB(t))]}, {name:IV+'_DRAFT.pdf', pages:[pg(1,blLines)]}], lc:LC(), lcText:'', meta:{country:'SAMPLELAND'}, today:'2026-11-10'});
  const R3=run3(); eq(R3.read.find(x=>x.type==='PL').pages,[2,3],'P/L = 2 쪽');
  eq([W(it(R3,'fd:pl:qty')),W(it(R3,'fd:pl:gross'))],['MATCH','MATCH'],'TOTAL 둘째 쪽 → 읽힘 · Net = Invoice → 一致 (v0.4 = 読取確認)');
  eq(W(it(run3('119.00'),'fd:pl:gross')),'DIFF','둘째 쪽 TOTAL 의 Gross < Net → 相違');
  eq(W(it(run3(false),'fd:pl:qty')),'READ_CHECK','TOTAL 이 어느 쪽에도 없음 → 読取確認 그대로');
  const PL3=FD.readIvPl(FD.collect([{name:IV+'_.pdf', pages:[pg(1,ivLines()),pg(2,plA),pg(3,plB())]}],IV).docs.PL); eq([PL3.to,PL3.totals],['SAMPLE PORT, SAMPLELAND',[2,117,119.47,119.52]],'머리 칸 To = 1 쪽 (둘째 쪽 「To」 줄 무시) · TOTAL = 둘째 쪽');
  eq([W(it(run3(),'fd:pl:port')),W(it(run(),'fd:pl:port'))],['MATCH','MATCH'],'P/L 항구 = 1 쪽 머리 칸 (둘째 쪽 「To OTHER PORT」 무시) → 一致 · 1 쪽 P/L 과 같음');
});
sect('v0.6 (R67) 단가 = 모든 품명 행 · 띄어진 금액 붙여 읽기 (가짜 값만 · 試験 CP · 엄격해지는 쪽만)', ()=>{
  const FD=FDV8;
  let OLD=null; try{ OLD=new Function('module',require('child_process').execFileSync('git',['-C',path.join(__dirname,'../..'),'show','f27f454:fd_bench.html'],{maxBuffer:1<<26}).toString('utf8').match(/<script id="fd-core">([\s\S]*?)<\/script>/)[1]+';return FD;')(undefined); }catch(e){}
  ok(!!OLD&&OLD.VERSION==='0.5','옛 판 v0.5 (git f27f454) 를 읽음');
  const ctx1=(o)=>Object.assign({iv:IV, files:files(o), lc:LC(o&&o.lc), lcText:':43P: PARTIAL SHIPMENTS = ALLOWED\n:43T: TRANSHIPMENT = ALLOWED\n:48: PERIOD FOR PRE IN DAYS = 21', meta:{country:'SAMPLELAND', blDate:'2026-11-05'}, today:'2026-11-10'});
  const same=(ctx)=>{ const a=OLD.check(JSON.parse(J(ctx))), b=FD.check(JSON.parse(J(ctx))); delete a.version; delete b.version; return J(a)===J(b); };
  if(OLD) ok([undefined,{iv:{price:210}},{pl:{gross:119.0}},{iv:{grade:'WASTE PAPER SAMPLE ONP'}},{lc:{goods:[{grade:'WASTE PAPER SAMPLE OCC'},{grade:'WASTE PAPER SAMPLE ONP'}]}}].every(o=>same(ctx1(o))),'품명 1 행 · 띄어짐 없음 = v0.5 와 결과 같음 (5 가지)');
  /* 2 품종 Invoice · L/C 단가 1 개 (USD205) */
  const iv2=(o)=>{ o=o||{}; const L=ivLines(); const gi=L.findIndex(l=>/^WASTE PAPER SAMPLE OCC/.test(l));
    L.splice(gi,2,'WASTE PAPER SAMPLE OCC 117 119.47 205 24,491.35', o.l2||'WASTE PAPER SAMPLE OCC 20 23.55 205 4,827.75', 'TOTAL 137 143.02 '+(o.tot||'29,319.10')); return L; };
  const ctx2=(o)=>({iv:IV, files:[{name:IV+'_.pdf', modified:'2026-11-05T01:00:00Z', pages:[pg(1,iv2(o)),pg(2,plLines())]}], lc:LC(), lcText:'', meta:{country:'SAMPLELAND'}, today:'2026-11-10'});
  const P=o=>it(FD.check(ctx2(o)),'fd:iv:price'), PO=o=>OLD?it(OLD.check(ctx2(o)),'fd:iv:price'):{};
  const p1=P(); eq([W(p1),p1.trial],['MATCH',true],'품명 2 행 · 두 행 단가 = L/C 205 → 一致 (試験)');
  const v2={l2:'WASTE PAPER SAMPLE OCC 20 23.55 230 5,416.50', tot:'29,907.85'}, p2=P(v2);
  ok(W(p2)==='DIFF'&&/2 行目/.test(p2.detail)&&/230/.test(p2.detail),'2 행 단가 230 ≠ L/C 205 → 相違 (2 行目) · 일본어 이유',p2);
  eq(W(PO(v2)),'MATCH','같은 서류 v0.5 = 一致 (한 행만 맞아도 지나감 = 고친 느슨함)');
  const v3={l2:'WASTE PAPER SAMPLE OCC 23.55'}, p3=P(v3); ok(W(p3)==='READ_CHECK'&&/2 行目/.test(p3.detail),'2 행 단가 못 읽음 → 読取確認 (一致 아님)',p3);
  const v4={l2:'WASTE PAPER SAMPLE OCC 20 23.55 210 4,945.50', tot:'29,436.85'}; ok(W(P(Object.assign({},v4)))==='DIFF','2 행 단가 210 → 相違');
  /* 엄격해지는 쪽만: v0.5 가 一致 아님 → v0.6 도 一致 아님 */
  const vs=[undefined,v2,v3,v4,{l2:'WASTE PAPER SAMPLE OCC 20 23.55 230 5,416.50'}];
  if(OLD){ ok(vs.every(o=>W(PO(o))==='MATCH'||W(P(o))!=='MATCH'),'v0.5 一致 아님 → v0.6 一致 0 (단가)'); ok(vs.every(o=>{ const a=OLD.check(ctx2(o)), b=FD.check(ctx2(o)); return b.items.every(i=>{ const x=a.items.find(y=>y.key===i.key); return !x||W(x)==='MATCH'||W(i)!=='MATCH'; }); }),'2 품종 가짜 5 가지 · 모든 항목 v0.5 一致 아님 → 一致 0'); }
  ok(W(it(FD.check(Object.assign(ctx2(),{lc:LC({goods:[{grade:'WASTE PAPER SAMPLE OCC'},{grade:'WASTE PAPER SAMPLE ONP'}]})})),'fd:iv:price'))==='INFO','L/C 단가 2 개 이상 = 参考 그대로');
  /* 띄어진 금액 (글자층 「24 , 49 1 .35」 꼴 · 117 × … 아님: 수량 119.47 × 205 = 24,491.35) */
  const ivS=(a,t)=>ivLines().map(l=>/^WASTE PAPER SAMPLE OCC/.test(l)?'WASTE PAPER SAMPLE OCC 117 119.47 205 '+a:/^TOTAL/.test(l)?'TOTAL 117 119.47 '+(t||a):l);
  const ctxS=(a,t)=>Object.assign(ctx1(),{files:[{name:IV+'_.pdf', modified:'2026-11-05T01:00:00Z', pages:[pg(1,ivS(a,t)),pg(2,plLines()),pg(3,beneLines)]}, {name:IV+'_DRAFT.pdf', pages:[pg(1,blLines)]}]});
  const rd=a=>FD.readIvPl(FD.collect(ctxS(a).files,IV).docs.IV,true);
  const s1=rd('24 , 49 1 .35'); eq([s1.nums,s1.totals,!!s1.goodsLines[0].joined,!!s1.totalJoined],[[117,119.47,205,24491.35],[117,119.47,24491.35],true,true],'띄어진 금액 = 줄 수량 × 단가와 맞음 → 붙여 읽음 (품명 행 · TOTAL)');
  const A1=it(FD.check(ctxS('24 , 49 1 .35')),'fd:iv:amount'); eq([W(A1),A1.actual],['MATCH','24491.35'],'띄어진 금액 맞음 → 一致');
  if(OLD) ok(W(it(OLD.check(ctxS('24 , 49 1 .35')),'fd:iv:amount'))!=='MATCH','같은 서류 v0.5 = 一致 아님 (숫자가 쪼개져 읽힘)');
  const s2=rd('24 , 49 1 .36'); eq([s2.nums.slice(-2),s2.totals.slice(-2),!!s2.goodsLines[0].joined],[[1,36],[1,36],false],'띄어진 금액이 수량 × 단가와 안 맞음 → 붙이지 않음');
  if(OLD) ok(same(ctxS('24 , 49 1 .36')),'안 맞음 → v0.5 와 결과 같음 (그대로)');
  eq(W(it(FD.check(ctxS('24 , 49 1 .36')),'fd:iv:amount')),W(it(OLD?OLD.check(ctxS('24 , 49 1 .36')):FD.check(ctxS('24 , 49 1 .36')),'fd:iv:amount')),'안 맞음 → fd:iv:amount v0.5 결과 그대로');
  const s3=rd('24 , 49 1 .35').totals, s4=FD.readIvPl(FD.collect(ctxS('24,491.35','24 , 49 1 .30').files,IV).docs.IV,true); eq([s3.length,s4.totals.slice(-2),!!s4.totalJoined],[3,[1,30],false],'TOTAL 이 행 금액 합과 안 맞음 → TOTAL 붙이지 않음');
  const s5=FD.readIvPl(FD.collect(ctxS('24491 .35').files,IV).docs.IV,true); eq([s5.nums.slice(-1),!!s5.goodsLines[0].joined],[[24491.35],true],'소수점 앞 공백 꼴도 같은 규칙');
  const pS=FD.readIvPl(FD.collect([{name:IV+'_.pdf', pages:[pg(1,ivLines()),pg(2,plLines().map(l=>/^TOTAL/.test(l)?'TOTAL 1 Containers 117 119.47 11 9.47':l))]}],IV).docs.PL); eq(pS.totals,[1,117,119.47,11,9.47],'P/L 은 붙이지 않음 (Invoice 만)');
  const hS=FD.readIvPl(FD.collect(ctxS('24 , 49 1 .35').files,IV).docs.IV,true); ok(hS.date==='2026-11-05'&&hS.lc.indexOf('TESTLC2699001')===0,'머리 칸 그대로',hS.date);
});
sect('v0.7 (R69 · D-44 ① (다)) 품명 = 금액으로 붙인 줄 (joined) 만 뒤 숫자 뗌 · 무게 · Bales · 수량 · P/L 그대로 (가짜 값만 · 試験 CP)', ()=>{
  const FD=FDV8;
  let O6=null; try{ O6=new Function('module',require('child_process').execFileSync('git',['-C',path.join(__dirname,'../..'),'show','8d5de92:fd_bench.html'],{maxBuffer:1<<26}).toString('utf8').match(/<script id="fd-core">([\s\S]*?)<\/script>/)[1]+';return FD;')(undefined); }catch(e){}
  ok(!!O6&&O6.VERSION==='0.6','옛 판 v0.6 (git 8d5de92) 를 읽음');
  const ivS=(g,a)=>ivLines().map(l=>/^WASTE PAPER SAMPLE OCC/.test(l)?g+' 117 119.47 205 '+a:/^TOTAL/.test(l)?'TOTAL 117 119.47 '+a:l);
  const plS=g=>plLines().map(l=>/^1 WASTE PAPER SAMPLE OCC/.test(l)?'1 '+g+' TSTU2699001 SEAL2699 117 119.47 119.47 45GP':l);
  const ctxS=(g,a)=>({iv:IV, files:[{name:IV+'_.pdf', modified:'2026-11-05T01:00:00Z', pages:[pg(1,ivS(g,a)),pg(2,plS(g)),pg(3,beneLines)]}, {name:IV+'_DRAFT.pdf', pages:[pg(1,blLines)]}], lc:LC(), lcText:':43P: PARTIAL SHIPMENTS = ALLOWED\n:43T: TRANSHIPMENT = ALLOWED\n:48: PERIOD FOR PRE IN DAYS = 21', meta:{country:'SAMPLELAND', blDate:'2026-11-05'}, today:'2026-11-10'});
  const rd=(F,g,a)=>F.readIvPl(F.collect(ctxS(g,a).files,IV).docs.IV,true);
  const G='WASTE PAPER , SAMPLE OCC';   /* 글자층의 「WASTE PAPER , …」 꼴 (실제 꼴 · 가짜 품명) */
  const n7=rd(FD,G,'24 , 49 1 .35'); eq([n7.grade,n7.goodsLines[0].grade,!!n7.goodsLines[0].joined],[G,G,true],'붙인 줄 → 품명 = 뒤 숫자 앞만');
  if(O6){ const n6=rd(O6,G,'24 , 49 1 .35'); ok(n6.grade!==G&&/\d/.test(n6.grade),'같은 서류 v0.6 = 품명에 숫자가 남음 (고친 증상 재현)',n6.grade);
    eq([n7.nums,n7.totals],[n6.nums,n6.totals],'붙인 줄의 숫자 · TOTAL = v0.6 그대로'); }
  const m7=rd(FD,G,'24 , 49 1 .36'); eq([!!m7.goodsLines[0].joined],[false],'안 맞는 띄어진 금액 → 붙이지 않음');
  if(O6) eq([m7.grade,m7.goodsLines[0].grade],[rd(O6,G,'24 , 49 1 .36').grade,rd(O6,G,'24 , 49 1 .36').goodsLines[0].grade],'붙이지 않은 줄 → 품명 v0.6 그대로 (떼지 않음)');
  if(O6) ok(['24,491.35','24491.35'].every(a=>J(rd(FD,'WASTE PAPER SAMPLE OCC',a))===J(rd(O6,'WASTE PAPER SAMPLE OCC',a))),'띄어짐 없는 줄 → 읽기 결과 v0.6 와 바이트 같음');
  const pl7=FD.readIvPl(FD.collect(ctxS(G,'24 , 49 1 .35').files,IV).docs.PL), pl6=O6?O6.readIvPl(O6.collect(ctxS(G,'24 , 49 1 .35').files,IV).docs.PL):pl7; eq(J(pl7),J(pl6),'P/L 읽기 = v0.6 그대로');
  if(O6){ const a=O6.check(ctxS(G,'24 , 49 1 .35')), b=FD.check(ctxS(G,'24 , 49 1 .35')), GK=['fd:iv:goods','fd:pl:goods','fd:co:goods'];
    ok(b.items.filter(i=>GK.indexOf(i.key)<0).every(i=>{ const x=a.items.find(y=>y.key===i.key); return x&&W(x)===W(i)&&String(x.expected)===String(i.expected)&&String(x.actual)===String(i.actual)&&x.detail===i.detail; }),'품명 밖 항목 (무게 · Bales · 수량 · 금액 · 단가) = v0.6 와 같음');
    eq(a.verdict,b.verdict,'전체 판정 같음 (試験 줄만)');
    const pg7=it(b,'fd:pl:goods'), pg6=it(a,'fd:pl:goods'); ok(pg7.trial&&W(pg7)==='MATCH'&&W(pg6)!=='MATCH','P/L 품명 거짓 相違 → 一致 (試験 · 실제 꼴 재현)',[W(pg6),W(pg7)]);
    ok([undefined,{iv:{price:210}},{pl:{gross:119.0}},{iv:{grade:'WASTE PAPER SAMPLE ONP'}},{lc:{goods:[{grade:'WASTE PAPER SAMPLE OCC'},{grade:'WASTE PAPER SAMPLE ONP'}]}}].every(o=>{ const c=Object.assign({iv:IV, files:files(o), lc:LC(o&&o.lc), lcText:'', meta:{country:'SAMPLELAND'}, today:'2026-11-10'}); const x=O6.check(JSON.parse(J(c))), y=FD.check(JSON.parse(J(c))); delete x.version; delete y.version; return J(x)===J(y); }),'띄어짐 없는 서류 5 가지 = v0.6 와 결과 같음'); }
  /* 품명이 다르면 (붙인 줄이라도) 그대로 相違 — 느슨해짐 0 */
  if(O6){ const c=ctxS('WASTE PAPER , SAMPLE ONP','24 , 49 1 .35'), b=FD.check(c); ok(W(it(b,'fd:iv:goods'))!=='MATCH','붙인 줄이라도 L/C 와 다른 품명 = 一致 아님'); }
});
sect('v0.8 (R75) 품명 줄 = 「RECOVERED PAPER …」 도 (WASTE PAPER 와 같은 꼴 · 다른 줄 v0.7 그대로 · 가짜 값만 · 試験 CP)', ()=>{
  const FD=FDV8;
  let O7=null; try{ O7=new Function('module',require('child_process').execFileSync('git',['-C',path.join(__dirname,'../..'),'show','d96a4ed:fd_bench.html'],{maxBuffer:1<<26}).toString('utf8').match(/<script id="fd-core">([\s\S]*?)<\/script>/)[1]+';return FD;')(undefined); }catch(e){}
  ok(!!O7&&O7.VERSION==='0.7','옛 판 v0.7 (git d96a4ed) 를 읽음');
  const ctxR=(g,pg2)=>({iv:IV, files:[{name:IV+'_.pdf', modified:'2026-11-05T01:00:00Z', pages:[pg(1,ivLines({grade:g})),pg(2,plLines().map(l=>/^1 WASTE PAPER SAMPLE OCC/.test(l)?'1 '+(pg2||g)+' TSTU2699001 SEAL2699 117 119.47 119.47 45GP':l)),pg(3,beneLines)]}, {name:IV+'_DRAFT.pdf', pages:[pg(1,blLines)]}], lc:null, lcText:'', meta:{country:'SAMPLELAND', blDate:'2026-11-05'}, today:'2026-11-10'});
  const R='RECOVERED PAPER SAMPLE JONP';
  const r8=FD.readIvPl(FD.collect(ctxR(R).files,IV).docs.IV,true); eq([r8.grade,r8.goodsLines.length],[R,1],'「RECOVERED PAPER …」 줄 = 품명 줄 (품명 = 뒤 숫자 앞)');
  const b=FD.check(ctxR(R)); ok(W(it(b,'fd:pl:goods'))==='MATCH'&&it(b,'fd:pl:goods').trial,'P/L 品名 = Invoice → 一致 (試験)',it(b,'fd:pl:goods'));
  if(O7){ const a=O7.check(ctxR(R)); ok(W(it(a,'fd:pl:goods'))==='READ_CHECK'&&/Invoice の品名を読めない/.test(it(a,'fd:pl:goods').detail),'같은 서류 v0.7 = 「Invoice の品名を読めない」 (고친 증상 재현)',it(a,'fd:pl:goods'));
    ok(b.items.filter(i=>i.key!=='fd:pl:goods').every(i=>{ const x=a.items.find(y=>y.key===i.key); return x&&J(x)===J(i); }),'P/L 品名 밖 항목 = v0.7 와 바이트 같음');
    eq(a.verdict,b.verdict,'전체 판정 같음 (試験 줄만)');
    const NV=r=>J(Object.assign({},r,{version:''}));   /* 판 번호 (0.7 → 0.8) 만 뺌 */
    ok(['WASTE PAPER SAMPLE OCC','SAMPLE OCC','OCC SAMPLE','DESCRIPTION: RECOVERED PAPER SAMPLE JONP'].every(g=>NV(FD.check(ctxR(g)))===NV(O7.check(ctxR(g)))),'「RECOVERED PAPER」 로 시작하지 않는 줄 (WASTE PAPER · OCC · 앞에 다른 낱말) = v0.7 와 바이트 같음');
    ok(NV(FD.check(Object.assign(ctxR('WASTE PAPER SAMPLE OCC'),{lc:LC()})))===NV(O7.check(Object.assign(ctxR('WASTE PAPER SAMPLE OCC'),{lc:LC()}))),'L/C 있는 WASTE PAPER 꼴 = v0.7 와 바이트 같음 (판 번호 밖)'); }
  /* 엄격 그대로 — P/L 품명이 다르면 一致 아님 */
  ok(W(it(FD.check(ctxR(R,'RECOVERED PAPER SAMPLE KOCC')),'fd:pl:goods'))!=='MATCH','P/L 의 품명이 다르면 (JONP ↔ KOCC) 一致 아님 (느슨해짐 0)');
});
sect('v0.9 (R96I · D-80) 保険 「文言」 fd:ins:wording — L/C 46A 의 ICC 판 · CLAIM PAYABLE 이 보험증에 글자 그대로 (가짜 값만 · 試験 CP)', ()=>{
  const SEP='='.repeat(40), LT=ins46=>['ISSUED BY SAMPLE BANK (header)',SEP,'Documentary Credit Number :20','TESTLC2699001','Documents Required :46A','1. SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS','2. PACKING LIST IN 3 COPIES'].concat(ins46,['4. BENEFICIARY\'S CERTIFICATE','Additional Conditions :47A','ALL DOCUMENTS MUST SHOW THIS CREDIT NUMBER.']).join('\n');
  const I1=['3. FULL SET OF INSURANCE POLICY FOR 110 PERCENT OF INVOICE VALUE BLANK ENDORSED, COVERING','INSTITUTE CARGO CLAUSES (A) (ICC 2009), SHOWING CLAIM PAYABLE IN THE CURRENCY OF CREDIT BY A','NAMED AGENT IN SAMPLELAND (WITH NAME AND ADDRESS).'];
  const L1=LT(I1), r46=FD.insLc46(L1,[]);
  ok(r46.ok&&r46.how==='num'&&/^FULL SET OF INSURANCE/.test(r46.chunk)&&!/BENEFICIARY/.test(r46.chunk),'46A 보험 항목 = 번호 3 한 덩어리 (번호 · 다른 항목 뺌)',r46);
  eq(FD.insWordTargets(r46.chunk).map(x=>[x.kind,x.text]),[['icc','(ICC 2009)'],['claim','CLAIM PAYABLE IN THE CURRENCY OF CREDIT']],'대상 = ICC 판 「(ICC 2009)」 + 「CLAIM PAYABLE IN THE CURRENCY OF CREDIT」 (BY … AGENT 앞까지)');
  const rd={is_insurance:true, currency:'USD', amount:'26,940.49', conditions:'INSTITUTE CARGO CLAUSES (A)', exclusions:'', vessel:'SAMPLE STAR 2699S', sailing:'NOV. 05, 2026', voyage_from:'TOKYO, JAPAN', voyage_to:'SAMPLE PORT, SAMPLELAND',
    claims_payable_at:'DESTINATION', claims_currency:'', agent:'SAMPLE SURVEY CO., SAMPLE CITY, SAMPLELAND', assured:'SAMPLE EXPORT CORPORATION', originals:'', remarks:'L/C NO. TESTLC2699001 IN THE CURRENCY OF CREDIT TO SAMPLE WAREHOUSE'};
  const ins=(a,b)=>({schema:'fd_ins_ai/1', sha256:'0'.repeat(64), by:'TB_AI', pages:[14], reads:[Object.assign({},rd,a||{}),Object.assign({},rd,b||a||{})]});
  /* ① 실제 상위 꼴 2 가지 (재현) — 版 없음 · CLAIM PAYABLE 문 없음 = 相違 2 */
  const w1=FD.insWording({lcText:L1, insAi:ins()});
  eq([w1.st, w1.rows.map(r=>r.kind+':'+r.st)],['DIFF',['icc:DIFF','claim:DIFF']],'보험증 「INSTITUTE CARGO CLAUSES (A)」 만 · 「IN THE CURRENCY OF CREDIT」 만 = 相違 2 (ICC 판 · CLAIM PAYABLE)');
  ok(/ICC の版の表記がない/.test(w1.rows[0].why)&&/保険証に L\/C の文言がない/.test(w1.rows[1].why)&&/INSTITUTE CARGO CLAUSES/.test(w1.rows[0].got),'이유 = 빠진 문 · got = 보험증의 가장 가까운 글',w1.rows);
  /* ② L/C 대로 다시 낸 보험증 = 一致 */
  const fixed={conditions:'INSTITUTE CARGO CLAUSES (A)', remarks:'COVERING INSTITUTE CARGO CLAUSES A (ICC 2009) SHOWING CLAIM PAYABLE IN THE CURRENCY OF CREDIT BY SAMPLE AGENT'};
  eq(FD.insWording({lcText:L1, insAi:ins(fixed)}).st,'MATCH','L/C 문언이 그대로 있는 보험증 = 一致 (거짓 ✗ 0)');
  eq(FD.insWording({lcText:L1, insAi:ins({remarks:fixed.remarks.toLowerCase().replace(/ /g,'\n ')})}).st,'MATCH','공백 · 줄바꿈 · 대소문자만 다름 = 一致');
  eq(FD.insWording({lcText:L1, insAi:ins({remarks:fixed.remarks.replace('CLAIM PAYABLE','CLAIMS PAYABLE')})}).rows[1].st,'DIFF','낱말 다름 (CLAIM → CLAIMS) = 相違 (엄격 · 낱말 · 기호 그대로)');
  /* ③ 판 표기 */
  eq(FD.insWording({lcText:L1, insAi:ins({conditions:'INSTITUTE CARGO CLAUSES (A) 1/1/09', remarks:'CLAIM PAYABLE IN THE CURRENCY OF CREDIT'})}).rows[0].st,'DIFF','같은 해 다른 쓰는 법 (1/1/09 ↔ (ICC 2009)) = v0.9 注意 → v0.10 相違 (M-13 · 書類ツール ✗ 와 같음)');
  const w3=FD.insWording({lcText:L1, insAi:ins({conditions:'INSTITUTE CARGO CLAUSES (A) (ICC 1982)', remarks:'CLAIM PAYABLE IN THE CURRENCY OF CREDIT'})});
  ok(w3.rows[0].st==='DIFF'&&/ICC の版が L\/C と違う/.test(w3.rows[0].why),'다른 해 (ICC 1982) = 相違',w3.rows);
  const L2=LT(['3. INSURANCE POLICY COVERING INSTITUTE CARGO CLAUSES (A) DATED 1/1/09, CLAIM PAYABLE AT SAMPLE CITY, SAMPLELAND.']);
  eq(FD.insWordTargets(FD.insLc46(L2,[]).chunk).map(x=>x.text),['1/1/09','CLAIM PAYABLE AT SAMPLE CITY, SAMPLELAND'],'「1/1/09」 꼴 · 「CLAIM PAYABLE AT 도시, 나라」 (끝 마침표 뺌)');
  /* ④ 읽지 못함 = 読取確認 (✓ 0) */
  const w4=FD.insWording({lcText:L1});
  ok(w4.st==='READ_CHECK'&&w4.rows.every(r=>r.st==='READ_CHECK'),'보험증 글자 · AI 판독 없음 = 読取確認',w4);
  eq(FD.insWording({lcText:L1, insAi:ins(fixed,{})}).rows.map(r=>r.st),['READ_CHECK','READ_CHECK'],'AI 2 회 중 1 회만 있음 = 読取確認');
  eq(FD.insWording({lcText:L1, insAi:{schema:'fd_ins_ai/1', reads:[rd]}}).st,'READ_CHECK','AI 1 회뿐 = 読取確認');
  eq(FD.insWording({lcText:'no separator\n:46A: INSURANCE COVERING (ICC 2009)'}).err,'raw','L/C 원문 (구분선 아래) 없음 = 読取確認 (raw)');
  eq(FD.insWording({lcText:LT(['3. INSURANCE POLICY FOR 110 PERCENT COVERING ALL RISKS.']), insAi:ins()}).st,'NA','ICC 판 · CLAIM PAYABLE 지정 없음 = 対象外');
  eq(FD.insWording({lcText:LT(['3. INSURANCE POLICY FOR 110 PERCENT COVERING ALL RISKS.'])}).st,'NA','지정 없음 = 보험증 없어도 対象外');
  /* ⑤ 글자층 보험증 — 인쇄 약관 「(A), (B) OR (C) 1/1/63, 1/1/82 OR 1/1/09 RESPECTIVELY」 로 판을 맞추지 않음 */
  const TL='MARINE CARGO POLICY AMOUNT INSURED USD 26,940.49 CONDITIONS INSTITUTE CARGO CLAUSES (A) IN CASE THE NOTATION IS (A), (B) OR (C) 1/1/63, 1/1/82 OR 1/1/09 RESPECTIVELY. CLAIMS PAYABLE AT DESTINATION';
  const L3=LT(['3. INSURANCE POLICY COVERING INSTITUTE CARGO CLAUSES (A) 1/1/09 CLAIM PAYABLE AT SAMPLE CITY.']);
  eq(FD.insWording({lcText:L3, insText:TL}).rows[0].st,'DIFF','약관의 판 목록 (1/1/63, 1/1/82 OR 1/1/09) = 판 지정 아님 → 相違');
  eq(FD.insWording({lcText:L3, insText:TL+' INSTITUTE CARGO CLAUSES (A) 1/1/09 CLAIM PAYABLE AT SAMPLE CITY.'}).st,'MATCH','글자층에 L/C 문언 그대로 = 一致');
  eq(FD.insBoiler('X (ICC 1982) OR (ICC 2009) Y 1/1/09 Z').replace(/\s+/g,' '),'X Y 1/1/09 Z','insBoiler = 판 2 개 이상 이어진 목록만 뗌 (1 개 = 그대로)');
  /* ⑥ AI = 欄 값만 (인쇄 「CLAIMS PAYABLE AT」 머리 없음) · 장소 낱말이 2 회 모두 그 欄 = 読取確認 · 통화만 지정 = 相違 그대로 */
  const L4=LT(['3. INSURANCE POLICY COVERING INSTITUTE CARGO CLAUSES (A) (ICC 2009) CLAIMS PAYABLE AT SAMPLECITY IN SAMPLELAND.']);
  const w6=FD.insWording({lcText:L4, insAi:ins({conditions:'INSTITUTE CARGO CLAUSES (A) (ICC 2009)', claims_payable_at:'SAMPLECITY, SAMPLELAND', remarks:''})});
  ok(w6.rows[1].st==='READ_CHECK'&&/目で確認/.test(w6.rows[1].why),'AI 欄 값에 장소 낱말 (SAMPLECITY · SAMPLELAND) = 読取確認 (✓ 0 · ✗ 0)',w6.rows);
  eq(FD.insWording({lcText:L4, insAi:ins({conditions:'INSTITUTE CARGO CLAUSES (A) (ICC 2009)', claims_payable_at:'DESTINATION', remarks:''})}).rows[1].st,'DIFF','欄 = DESTINATION (장소 낱말 없음) = 相違');
  /* ⑦ 書類ツール 이 자른 덩어리 (chunk) 를 받으면 그것 · check() 의 試験 항목 */
  eq(FD.insWording({chunk:I1.join(' ').replace(/^3\. /,''), insAi:ins()}).st,'DIFF','chunk 받음 = 같은 판정');
  const R=FD.check({iv:IV, files:files(), lc:LC(), lcText:L1, insAi:ins(), meta:{country:'SAMPLELAND', blDate:'2026-11-05'}, today:'2026-11-10'}), x=it(R,'fd:ins:wording');
  ok(x.trial&&x.would==='DIFF'&&x.group==='保険'&&/ICC 2009/.test(x.expected),'check() 의 fd:ins:wording = 試験 · would 相違',x);
  const R2=FD.check({iv:IV, files:files(), lc:LC(), lcText:L1, insAi:ins(), meta:{country:'SAMPLELAND'}, today:'2026-11-10', cp:{rows:[]}});
  ok(!R2.items.some(i=>i.key==='fd:ins:wording'),'마스터 줄 없음 (cp rows 있음) = 항목 안 나옴 (지금 규칙 그대로)');
  eq(W(it(FD.check({iv:IV, files:files(), lc:LC({docs_46A:LC().docs_46A.filter(d=>d.doc_type!=='INS')}), lcText:L1, insAi:ins(), today:'2026-11-10'}),'fd:ins:wording')),'NA','46A 에 보험 없음 = 対象外');
});
sect('v0.10 (R96I1 · M-10 · M-13) 다시 낸 보험증 _IP.pdf · 보험 파일 + TO BANK 둘 다 = 나쁜 쪽 · ICC 같은 해 다른 쓰는 법 = 相違 (가짜 값만 · 옛 판 v0.9 git ff7b210 과 비교)', ()=>{
  let O9=null; try{ O9=new Function('module',require('child_process').execFileSync('git',['-C',path.join(__dirname,'../..'),'show','ff7b210:fd_bench.html'],{maxBuffer:1<<26}).toString('utf8').match(/<script id="fd-core">([\s\S]*?)<\/script>/)[1]+';return FD;')(undefined); }catch(e){}
  ok(!!O9&&O9.VERSION==='0.9','옛 판 v0.9 (git ff7b210) 를 읽음');
  /* ① _IP.pdf 인식 */
  eq(FD.insPick([{name:'NTST2699-01_IP.pdf'}],null,'TB.pdf',{ip:true}),{by:'POL',file:'NTST2699-01_IP.pdf',pages:[1,2]},'_IP.pdf = 보험 파일 (opt.ip · POL 길)');
  eq(FD.insPick([{name:'NTST2699-01_1IP.pdf'}],null,'TB.pdf',{ip:true}).file,'NTST2699-01_1IP.pdf','_1IP.pdf 도');
  eq(FD.insPick([{name:'NTST2699-01_IP.pdf'}],null,'TB.pdf').by,'LOCATE','insPick 1 개 (opt.ip 없음 = 書類ツール) = v0.9 그대로 (TO BANK 을 계속 읽음 · 느슨해짐 0)');
  if(O9){ const FL=[[{name:'X_1POL.pdf'}],[{name:'X_IP.pdf'},{name:'X_1POL.pdf'}],[{name:'X_IP.pdf'}],[{name:'X_INSURANCE.pdf'}],[]];
    ok(FL.every(f=>[false,true].every(np=>J(FD.insPick(f,null,'TB.pdf',{noPol:np}))===J(O9.insPick(f,null,'TB.pdf',{noPol:np})))),'insPick (opt.ip 없음) = v0.9 와 바이트 같음 (5 꼴 × noPol)'); }
  if(O9) eq(O9.insPick([{name:'NTST2699-01_IP.pdf'}],null,'TB.pdf').by,'LOCATE','v0.9 = _IP.pdf 를 못 봄 (TO BANK 로 감 · 고친 증상 재현)');
  eq(FD.insPick([{name:'NTST2699-01_TO BANK_IP.pdf'}],null,'TB.pdf',{ip:true}).by,'LOCATE','TO BANK 이름 = 그대로 제외');
  eq(['NTST2699-01_SHIP.pdf','NTST2699-01_ZIP.pdf','NTST2699-01_IP.xlsx','NTST2699-01_IV_PL.pdf'].map(n=>FD.insPick([{name:n}],null,'TB.pdf',{ip:true}).by),['LOCATE','LOCATE','LOCATE','LOCATE'],'_SHIP · _ZIP · xlsx · _IV_PL = 보험 파일 아님');
  const tbAi={pages:[{page:14, r1:{doc_type:'INS'}, r2:{doc_type:'INS'}}]};
  eq(FD.insPicks([{name:'NTST2699-01_IP.pdf'}],tbAi,'TB.pdf'),[{by:'POL',file:'NTST2699-01_IP.pdf',pages:[1,2]},{by:'TB_AI',file:'TB.pdf',pages:[14]}],'insPicks = 보험 파일 + TO BANK 保険 頁 둘 다');
  eq(FD.insPicks([],tbAi,'TB.pdf'),[{by:'TB_AI',file:'TB.pdf',pages:[14]}],'보험 파일 없음 = TO BANK 하나');
  eq(FD.insPicks([],null,null),[],'아무것도 없음 = []');
  /* ② 둘 다 판정 = 나쁜 쪽 */
  const SEP='='.repeat(40), L1=['ISSUED BY SAMPLE BANK (header)',SEP,'Documents Required :46A','1. SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS','2. FULL SET OF INSURANCE POLICY COVERING INSTITUTE CARGO CLAUSES (A) (ICC 2009), SHOWING CLAIM PAYABLE IN THE CURRENCY OF CREDIT BY A NAMED AGENT.','3. PACKING LIST IN 3 COPIES'].join('\n');
  const rd={is_insurance:true, currency:'USD', amount:'26,940.49', conditions:'INSTITUTE CARGO CLAUSES (A)', exclusions:'', vessel:'SAMPLE STAR 2699S', sailing:'NOV. 05, 2026', voyage_from:'TOKYO, JAPAN', voyage_to:'SAMPLE PORT, SAMPLELAND', claims_payable_at:'DESTINATION', claims_currency:'', agent:'SAMPLE SURVEY CO.', assured:'SAMPLE EXPORT CORPORATION', originals:'', remarks:''};
  const A=(file,by,pages,o)=>({schema:'fd_ins_ai/1', sha256:'0'.repeat(64), file, by, pages, reads:[Object.assign({},rd,o||{}),Object.assign({},rd,o||{})]});
  const good=A('NTST2699-01_IP.pdf','POL',[1],{remarks:'INSTITUTE CARGO CLAUSES (A) (ICC 2009) CLAIM PAYABLE IN THE CURRENCY OF CREDIT'}), bad=A('NTST2699-01_TO BANK.pdf','TB_AI',[14]);
  const half=A('NTST2699-01_TO BANK.pdf','TB_AI',[14],{remarks:'INSTITUTE CARGO CLAUSES (A) (ICC 2009) CLAIM PAYABLE IN THE CURRENCY OF CREDIT'}); half.reads[1]=Object.assign({},rd);
  eq(FD.insWording({lcText:L1, insAi:good}).st,'MATCH','보험 파일 (다시 낸 것) 하나만 = 一致');
  const w2=FD.insWording({lcText:L1, insAis:[good,bad]});
  ok(w2.st==='DIFF'&&w2.rows.every(r=>r.st==='DIFF'&&/TO BANK/.test(r.file)&&/TO BANK/.test(r.why))&&/保険証 2 つ/.test(w2.d)&&/_IP\.pdf/.test(w2.d),'보험 파일 一致 + TO BANK 相違 = 相違 (나쁜 쪽 · 근거 = 어느 파일)',w2);
  eq(FD.insWording({lcText:L1, insAis:[bad,good]}).st,'DIFF','순서 바꿔도 相違');
  eq(FD.insWording({lcText:L1, insAis:[good,half]}).rows.map(r=>r.st),['READ_CHECK','READ_CHECK'],'一致 + 読取確認 = 読取確認');
  eq(FD.insWording({lcText:L1, insAis:[good,good]}).st,'MATCH','둘 다 一致 = 一致');
  const NV=r=>J(Object.assign({},r,{version:''}));
  eq(J(FD.insWording({lcText:L1, insAis:[good]})),J(FD.insWording({lcText:L1, insAi:good})),'insAis 1 개 = insAi 와 같음');
  if(O9){ ok([good,bad,half].every(a=>J(FD.insWording({lcText:L1, insAi:a}))===J(O9.insWording({lcText:L1, insAi:a}))),'insAis 없음 = v0.9 와 바이트 같음 (ICC 같은 해 꼴 밖)');
    ok([good,bad].every(a=>J(FD.insWording({lcText:L1, insAi:a, insAis:[a]}))===J(O9.insWording({lcText:L1, insAi:a}))),'insAis 1 개 = v0.9 와 같음');
    eq(FD.insWording({lcText:L1, insAis:[good,bad], insText:'X'}).st,'DIFF','글자층 + AI 2 = 나쁜 쪽'); }
  const R=FD.check({iv:IV, files:files(), lc:LC(), lcText:L1, insAi:good, insAis:[good,bad], meta:{country:'SAMPLELAND', blDate:'2026-11-05'}, today:'2026-11-10'}), x=it(R,'fd:ins:wording');
  ok(x.trial&&x.would==='DIFF'&&/TO BANK/.test(x.detail),'check() insAis = 試験 · would 相違 · 근거에 TO BANK',x);
  if(O9){ const base={iv:IV, files:files(), lc:LC(), lcText:L1, insAi:good, meta:{country:'SAMPLELAND', blDate:'2026-11-05'}, today:'2026-11-10'};
    ok(NV(FD.check(base))===NV(O9.check(base)),'check() insAis 없음 = v0.9 와 바이트 같음 (판 번호 밖)');
    const a=FD.check(Object.assign({},base,{insAis:[good,bad]})), b=O9.check(base);
    ok(a.items.filter(i=>i.key!=='fd:ins:wording').every(i=>J(i)===J(b.items.find(y=>y.key===i.key))),'insAis 있어도 문언 밖 항목 = v0.9 와 바이트 같음'); }
  /* ③ ICC 같은 해 다른 쓰는 법 = 相違 (M-13) · 그 밖 v0.9 그대로 */
  const icc=A('X_IP.pdf','POL',[1],{conditions:'INSTITUTE CARGO CLAUSES (A) 1/1/09', remarks:'CLAIM PAYABLE IN THE CURRENCY OF CREDIT'}), w3=FD.insWording({lcText:L1, insAi:icc});
  ok(w3.rows[0].st==='DIFF'&&w3.rows[0].why==='ICC の版の書き方が L/C と違う'&&w3.rows[0].got==='1/1/09','1/1/09 ↔ (ICC 2009) = 相違 「ICC の版の書き方が L/C と違う」',w3.rows);
  if(O9){ const o=O9.insWording({lcText:L1, insAi:icc}); eq([o.rows[0].st, w3.rows[1].st===o.rows[1].st],['NOTATION',true],'v0.9 = 注意 (고친 꼴 재현) · CLAIM 행 같음'); }
  const ok2=A('X_IP.pdf','POL',[1],{conditions:'INSTITUTE CARGO CLAUSES (A) 1/1/09'}); ok2.reads[1]=Object.assign({},rd,{conditions:'INSTITUTE CARGO CLAUSES (A)'});
  eq(FD.insWording({lcText:L1, insAi:ok2}).rows[0].st,'READ_CHECK','1 회만 같은 해 다른 꼴 = 読取確認 그대로');
});
sect('가짜 데이터 (시험 파일에 실제 거래 값 0)', ()=>{
  const me=fs.readFileSync(__filename,'utf8'); ok(!/\b(LRS-\d{4}[A-Z]{1,3}\d|N[A-Z]{1,3}\d{4}-\d{2})\b/.test(me.replace(/NTST2699-01/g,'')),'실제 모양의 계약 · Invoice 번호 0');
  ok(!/@(?!example\.test)[a-z0-9.-]+\.(com|jp|vn|kr)/i.test(me),'실제 메일 주소 0');
});
rows.forEach(r=>console.log(r[0]+'  '+r[1]+'  — '+r[2]));
console.log(fail?'FAIL '+fail:'ALL PASS '+rows.length); process.exit(fail?1:0);
