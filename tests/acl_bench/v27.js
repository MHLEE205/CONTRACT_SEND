/* acl_bench v0.27 시험 (지시서 R55 · 결정 #55 D-32 (다)) — 가짜 데이터만 · 네트워크 없음. node v27.js [html]
   품명 칸의 NET 무게 ↔ COMPASS N/W 합 · ACL 안 NET > GROSS
   (a) 버전 · 주석
   (b) NET 같음 = ✓ (MT · KGS · 두 줄로 나뉜 「NET WEIGHT AND GROSS WEIGHT ⏎ 9 MT」 · N/W)
   (c) NET 다름 = ✗ · MT 소수 2 자리 반올림 차이 (가짜 99.12 MT ↔ 99,115 KG) = ✗ (엄격 #20)
   (d) NET > GROSS = ✗ 「NET が GROSS より大きい」 · NET = GROSS = ✓ · GROSS 못 읽음 = 読取確認 (不明)
   (e) NET 글자 없는 ACL = 두 줄 없음 · 옛 판 v0.26 과 판정 바이트 같음 · NET 글자만 있고 숫자 없음 = 読取確認 (不明)
   (f) 컨테이너 번호 줄의 N/W (컨테이너별) 는 합이 아님 = 줄 없음 · COMPASS N/W 빈칸 = 読取確認
   (g) 전체 판정: NET ✗ → 相違あり */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const HTML=process.argv[2]||path.join(__dirname,'../../acl_bench.html'), SRC=fs.readFileSync(HTML,'utf8');
const load=src=>new Function('module',src.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined);
const ACL=load(SRC);
let OLD=null; try{ OLD=load(cp.execFileSync('git',['show','d91ed69:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','ignore']})); }catch(e){}
let pass=0,fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };

console.log('(a) 버전');
ok(/version:'0\.(?:2[789]|30|31)'/.test(SRC)&&(SRC.match(/version:'0\.\d+'/g)||[]).length===1,'version 0.27 (1 곳)');
ok(/v0\.27 \(2026-12-10 指示書 R55/.test(SRC),'맨 위 주석 v0.27 한 줄');
ok(!!OLD,'옛 판 v0.26 (git d91ed69) 읽음 — 클론에서 돌릴 것');

/* 가짜 컨테이너 (체크 디지트 맞는 EXMU…) · 가짜 씰 */
const C=[]; for(let n=1;C.length<3;n++){ const s='EXMU'+String(n).padStart(7,'0'); if(ACL.cntrOk(s)) C.push(s); }
const FK=['shipper','consignee','notify','alsoNotify','booking','masterBl','vessel','voy','receipt','pol','pod','delivery','finalDest','hsMain','description','marks','originals','wayBill','received','freight','agentSign','shipperMail','totalWeight'];
function mk(desc, nws, opt){ const o=opt||{}, fields=FK.reduce((m,k)=>(m[k]={text:'',conf:'SURE'},m),{}); fields.description={text:desc,conf:'SURE'};
  const gwSum=o.gross!==undefined?o.gross:nws.reduce((s,x)=>s+(x||0),0); fields.totalWeight={text:gwSum==null?'':gwSum+' KGS',conf:gwSum==null?'MISSING':'SURE'};
  const rows=nws.map((w,i)=>({container:C[i], seal:'EX-SL'+i, type:'GP', size:'45', bales:20, cargo:w, tare:3700, measure:40, conf:'SURE'}));
  const acl={fields, rows, totals:{containers:nws.length, bales:20*nws.length, weight:gwSum}};
  const cpx={containers:nws.map((w,i)=>({crcf9_container_no:C[i], crcf9_seal_no:'EX-SL'+i, crcf9_quantity:20, crcf9_n_w:o.cpNw?o.cpNw[i]:w, crcf9_g_w:w, crcf9_t_w:3700, crcf9_type:'45GP'})), sis:[], booking:{}};
  return {acl, cp:cpx}; }
const run=(E,x)=>E.compareOne(x.acl,x.cp,{});
const it=(r,k)=>r.items.find(i=>i.key===k);
const st=(r,k)=>(it(r,k)||{}).status;

console.log('(b) NET 같음 = ✓');
{ const r=run(ACL, mk('WASTE PAPER\nTOTAL NET WEIGHT: 99.10 MT', [33000, 33000, 33100]));
  ok(st(r,'total:net')==='MATCH'&&st(r,'acl:netgross')==='MATCH','「TOTAL NET WEIGHT: 99.10 MT」 ↔ COMPASS 99,100 = ✓ · NET ≦ GROSS ✓',r.items.filter(i=>i.group==='合計'));
  const r2=run(ACL, mk('WASTE PAPER\nNET WEIGHT 99,100 KGS', [33000, 33000, 33100])); ok(st(r2,'total:net')==='MATCH','「NET WEIGHT 99,100 KGS」 = ✓');
  const r3=run(ACL, mk('WASTE PAPER\n#NET WEIGHT AND GROSS WEIGHT\n66.24 MT', [33120, 33120])); ok(st(r3,'total:net')==='MATCH'&&st(r3,'acl:netgross')==='MATCH','두 줄로 나뉜 「NET WEIGHT AND GROSS WEIGHT ⏎ 66.24 MT」 = ✓',r3.items.filter(i=>i.group==='合計'));
  const r4=run(ACL, mk('WASTE PAPER\nN/W: 40,000 KGS', [20000, 20000])); ok(st(r4,'total:net')==='MATCH','「N/W: 40,000 KGS」 = ✓');
  const r5=run(ACL, mk('WASTE PAPER\n66.24 MT NET', [33120, 33120])); ok(!it(r5,'total:net'),'「NET」 한 낱말 (WEIGHT 없음) = 줄 없음 (NET WEIGHT · N/W · N.W. 만)'); }

console.log('(c) NET 다름 = ✗ (반올림 차이도)');
{ const r=run(ACL, mk('WASTE PAPER\nTOTAL NET WEIGHT: 99.12 MT', [33000, 33000, 33115], {gross:99120}));
  const n=it(r,'total:net'); ok(n&&n.status==='DIFF'&&n.kind==='合計相違:NET 重量'&&/丸めの差も相違/.test(n.detail)&&n.expected==='99,115'&&n.actual==='99,120','소수 2 자리 반올림 차이 (99.12 MT ↔ 99,115 KG) = ✗ 相違',n);
  const r2=run(ACL, mk('WASTE PAPER\nNET WEIGHT: 98,000 KGS', [33000, 33000, 33100])); ok(st(r2,'total:net')==='DIFF','다른 숫자 = ✗');
  ok(r.verdict==='相違あり','(g) NET ✗ → 전체 「相違あり」',r.verdict); }

console.log('(d) NET > GROSS');
{ const r=run(ACL, mk('WASTE PAPER\nTOTAL NET WEIGHT: 99.12 MT', [33000, 33000, 33115]));   // GROSS 99,115 (컨테이너 합)
  const g=it(r,'acl:netgross'); ok(g&&g.status==='DIFF'&&g.detail==='NET が GROSS より大きい (ACL の中)'&&g.kind==='ACL 内部不整合:NET が GROSS より大きい','NET 99,120 > GROSS 99,115 = ✗ 「NET が GROSS より大きい」',g);
  const r2=run(ACL, mk('WASTE PAPER\nTOTAL NET WEIGHT: 99.12 MT', [33000, 33000, 33115], {gross:99120})); ok(st(r2,'acl:netgross')==='MATCH','NET = GROSS = ✓');
  const r3=run(ACL, mk('WASTE PAPER\nTOTAL NET WEIGHT: 99.10 MT', [33000, 33000, 33100], {gross:null})); const g3=it(r3,'acl:netgross');
  ok(g3&&g3.status==='READ_CHECK'&&/GROSS/.test(g3.detail)&&st(r3,'total:net')==='MATCH','GROSS 못 읽음 = 読取確認 (不明) · NET ↔ COMPASS 는 그대로',g3);
  const r4=run(ACL, mk('WASTE PAPER\nNET WEIGHT: 99.10 MT', [33000, 33000, 33100], {gross:99.2})); r4.items; const x=mk('WASTE PAPER\nNET WEIGHT: 99.10 MT', [33000, 33000, 33100], {gross:99.2}); x.acl.fields.totalWeight.text='99.2 MT';
  ok(st(run(ACL,x),'acl:netgross')==='MATCH','GROSS 칸이 MT 단위 (99.2 MT) = × 1000 으로 비교 (✓)'); }

console.log('(e) NET 글자 없음 = 줄 없음 · 옛 판과 같음 · 숫자 못 읽음 = 不明');
{ const x=mk('WASTE PAPER\n60 BALES\nFREIGHT PREPAID', [33000, 33000]), r=run(ACL,x);
  ok(!it(r,'total:net')&&!it(r,'acl:netgross'),'NET 글자 없음 = 두 줄 없음');
  ok(!!OLD&&J(run(OLD,mk('WASTE PAPER\n60 BALES\nFREIGHT PREPAID', [33000, 33000])))===J(r),'NET 글자 없는 ACL = 옛 판 v0.26 과 결과 바이트 같음');
  const r2=run(ACL, mk('WASTE PAPER\nNET WEIGHT: AS PER ATTACHED', [33000, 33000])); const n=it(r2,'total:net');
  ok(n&&n.status==='READ_CHECK'&&!it(r2,'acl:netgross'),'NET 글자만 · 숫자 없음 = 読取確認 (不明)',n); }

console.log('(f) 컨테이너 줄 N/W · COMPASS 빈칸');
{ const r=run(ACL, mk('WASTE PAPER\n'+C[0]+' N/W 33,000 KGS 20 BALES\n'+C[1]+' N/W 33,000 KGS 20 BALES', [33000, 33000]));
  ok(!it(r,'total:net'),'컨테이너 번호 줄의 N/W = 합 아님 = 줄 없음');
  const r2=run(ACL, mk('WASTE PAPER\nNET WEIGHT: 66.00 MT', [33000, 33000], {cpNw:[33000, null]})); const n=it(r2,'total:net');
  ok(n&&n.status==='READ_CHECK'&&/N\/W が空/.test(n.detail),'COMPASS N/W 빈칸 = 読取確認 (不明)',n);
  const r3=run(ACL, mk('PRODUCT A\nNET WEIGHT: 33.00 MT\nPRODUCT B\nNET WEIGHT: 33.10 MT', [33000, 33100])); ok(st(r3,'total:net')==='MATCH'&&/NET の和/.test(it(r3,'total:net').detail),'품목마다 NET (값 2 개 · TOTAL 없음) = 합으로 비교 ✓');
  const r4=run(ACL, mk('PRODUCT A\nNET WEIGHT: 33.00 MT\nPRODUCT B\nNET WEIGHT: 33.10 MT\nTOTAL NET WEIGHT: 66.20 MT', [33000, 33100])); ok(st(r4,'total:net')==='DIFF'&&/TOTAL の値/.test(it(r4,'total:net').detail),'TOTAL 값이 있으면 그 값 (66.20 ↔ 66,100 = ✗)',it(r4,'total:net')); }

console.log('(h) 화면 이름 · 일본어');
ok(ACL.ITEM_JA['total:net']==='NET 重量 (KG)'&&ACL.ITEM_JA['acl:netgross']==='ACL の中の NET と GROSS','항목 이름 (일본어)');
ok(!/[가-힣]/.test((SRC.match(/\/\* v0\.27[\s\S]*?\*\//g)||[]).join('')+SRC.split('\n').filter(l=>/v0\.27/.test(l)).join('')),'v0.27 주석 한글 0');

console.log(`v27 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
