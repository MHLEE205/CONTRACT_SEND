/* acl_bench v0.30 시험 (지시서 D-00 R96D · 결정 #84 D-67 (나) · #20) — 가짜 데이터만 · 네트워크 없음. node v30.js [html]
   Master B/L No.: COMPASS = 「그 선사의 SCAC 4 字 + ACL 값」 과 정확히 같을 때만 表記差 (△) · 그 밖 = 相違 (✗) 그대로
   (a) 버전 · 주석 한 줄 · 화면 글자 한글 0
   (b) ONE (SCAC ONEY) + 「ONEY」 + ACL 값 = NOTATION · 다른 ✗ 없음 → 表記差のみ
   (c) 다른 번호 · 한 글자 다름 · 그 선사 것이 아닌 SCAC · 선사 이름 없음 · 표에 없는 선사 · ACL 에 SCAC 가 붙고 COMPASS 에 없음 = DIFF 그대로
   (d) 같은 값 = MATCH (그대로) · ACL 빈칸 = 줄 없음 (그대로)
   (e) 옛 판 v0.29 (git d96a4ed) ↔ 새 판: masterBl 밖 항목 바이트 같음 · 바뀜 = SCAC 꼴만
   ✦ Powered by LEENAI Automation System */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const HTML=process.argv[2]||path.join(__dirname,'../../acl_bench.html'), SRC=fs.readFileSync(HTML,'utf8');
const load=src=>new Function('module',src.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined);
const ACL=load(SRC);
let OLD=null; try{ OLD=load(cp.execFileSync('git',['show','d96a4ed:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','ignore']})); }catch(e){}
let pass=0,fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };
const HG=/[ᄀ-ᇿ㄰-㆏가-힯]/;

console.log('(a) 버전');
ok(/version:'0\.30'/.test(SRC)&&(SRC.match(/version:'0\.\d+'/g)||[]).length===1,'version 0.30 (1 곳)');
const head=SRC.split('\n').filter(l=>/^   v0\.30 \(2026-12-17 指示書 R96D/.test(l)); ok(head.length===1,'맨 위 주석 v0.30 한 줄');
ok(/✦ Powered by LEENAI Automation System/.test(SRC),'푸터 ✦');
ok(!!OLD,'옛 판 v0.29 (git d96a4ed) 읽음 — 클론에서 돌릴 것');
ok(typeof ACL.mblScac==='function'&&ACL.SCAC.ONE==='ONEY'&&Object.values(ACL.SCAC).every(v=>/^[A-Z]{4}$/.test(v)),'SCAC 표 (4 字) · mblScac 내보냄');
{ const m=SRC.match(/'ACL に船会社の SCAC（'\+sc\+'）が無い書き方 — 番号は同じ'/), k=SRC.indexOf("'表記差:B/L No. (SCAC)'"); ok(!!m&&k>0&&!HG.test(m[0]),'화면 글자 = 일본어 (한글 0)'); }

/* 가짜 ACL · COMPASS (B/L 번호 = 가짜 꼴 TESTBL…) */
const FK=['shipper','consignee','notify','alsoNotify','booking','masterBl','vessel','voy','receipt','pol','pod','delivery','finalDest','hsMain','description','marks','originals','wayBill','received','freight','agentSign','shipperMail','totalWeight'];
function mk(aclMbl, cpMbl, carrierName){ const fields=FK.reduce((m,k)=>(m[k]={text:'',conf:'SURE'},m),{}); fields.masterBl={text:aclMbl,conf:'SURE'};
  return {acl:{fields, rows:[], totals:{}}, cp:{containers:[], sis:[], booking:{cr49f_bl_number:cpMbl}, meta:carrierName===undefined?{}:{carrier:'9', carrierName}}}; }
const run=(E,x,viaOpts)=>E.compareOne(x.acl,x.cp,viaOpts?{meta:x.cp.meta}:{});
const it=r=>r.items.find(i=>i.key==='masterBl')||null;

console.log('(b) SCAC 꼴 = 表記差');
{ const r=run(ACL, mk('TESTBL0000123','ONEYTESTBL0000123','ONE'), true), i=it(r);
  ok(i&&i.status==='NOTATION'&&i.kind==='表記差:B/L No. (SCAC)'&&/SCAC（ONEY）/.test(i.detail),'ONE · COMPASS ONEY+값 · ACL 값 = NOTATION (近 SCAC 근거)',i);
  ok(ACL.verdictOf([i])==='表記差のみ'&&ACL.verdictOf([Object.assign({},i,{status:'DIFF'})])==='相違あり','다른 ✗ 없음 → 表記差のみ (이 줄만 = 表記差のみ · 옛 판 DIFF = 相違あり)');
  const r2=run(ACL, mk('TESTBL0000123','ONEYTESTBL0000123','ONE'), false); ok(it(r2).status==='NOTATION','cp.meta 로 받아도 같음 (opts.meta 없음)');
  ok(it(run(ACL, mk('TESTBL0000123','HLCUTESTBL0000123','HAPAG(N)'),true)).status==='NOTATION','COMPASS 선사 이름 「HAPAG(N)」 = HLCU');
  ok(it(run(ACL, mk('TESTBL0000123','CMDUTESTBL0000123','CNC'),true)).status==='NOTATION','COMPASS 선사 이름 「CNC」 = CMA CGM = CMDU');
  ok(it(run(ACL, mk(' TESTBL0000123 ','ONEYTESTBL0000123 ','one'),true)).status==='NOTATION','앞뒤 공백 · 선사 이름 소문자 = 같음'); }

console.log('(c) 그 밖 = 相違 그대로');
const D=(a,c,n,m)=>{ const i=it(run(ACL, mk(a,c,n), true)); ok(i&&i.status==='DIFF'&&i.kind==='B/L No. 相違'&&i.detail==='',m,i); };
D('TESTBL0000124','ONEYTESTBL0000123','ONE','다른 번호 = DIFF');
D('TESTBL000012','ONEYTESTBL0000123','ONE','한 글자 빠짐 = DIFF');
D('TESTBL0000123','MAEUTESTBL0000123','ONE','그 선사 것이 아닌 SCAC (ONE 인데 MAEU) = DIFF');
D('TESTBL0000123','ONEYTESTBL0000123',undefined,'선사 이름 없음 = DIFF');
D('TESTBL0000123','ONEYTESTBL0000123','','선사 이름 빈칸 = DIFF');
D('TESTBL0000123','TSTCTESTBL0000123','TEST LINE','표에 없는 선사 = DIFF');
D('ONEYTESTBL0000123','TESTBL0000123','ONE','ACL 에 SCAC · COMPASS 에 없음 = DIFF (지시 꼴 밖)');
D('TESTBL0000123','ONEY TESTBL0000123','ONE','SCAC 뒤 공백 = DIFF (정확히 같을 때만)');
D('TESTBL0000123','XONEYTESTBL0000123','ONE','앞에 다른 글자 = DIFF');

console.log('(d) 그대로');
ok(it(run(ACL, mk('ONEYTESTBL0000123','ONEYTESTBL0000123','ONE'),true)).status==='MATCH','같은 값 = MATCH');
ok(it(run(ACL, mk('','ONEYTESTBL0000123','ONE'),true))===null,'ACL 빈칸 = 줄 없음');
ok(ACL.mblScac('ONEYX1','X1','ONE')==='ONEY'&&ACL.mblScac('ONEYX1','','ONE')===''&&ACL.mblScac('','X1','ONE')==='','mblScac 빈 값 = 없음');

console.log('(e) 옛 판 회귀');
if(OLD){ const cases=[['TESTBL0000123','ONEYTESTBL0000123','ONE'],['TESTBL0000124','ONEYTESTBL0000123','ONE'],['ONEYTESTBL0000123','ONEYTESTBL0000123','ONE'],['TESTBL0000123','MAEUTESTBL0000123','ONE'],['TESTBL0000123','ONEYTESTBL0000123',undefined],['','X','ONE']];
  const ch=[]; let same=0; cases.forEach((c,n)=>{ const a=run(ACL,mk(...c),true), b=run(OLD,mk(...c),true), x=r=>J(r.items.filter(i=>i.key!=='masterBl')); if(x(a)===x(b)) same++; const ia=it(a), ib=it(b); if(J(ia)!==J(ib)) ch.push(n+':'+(ib&&ib.status)+'→'+(ia&&ia.status)); });
  ok(same===cases.length,'masterBl 밖 항목 = v0.29 바이트 같음 ('+same+'/'+cases.length+')');
  ok(J(ch)===J(['0:DIFF→NOTATION']),'masterBl 바뀜 = SCAC 꼴 1 개 (DIFF→NOTATION) 만',ch);
  const strip=s=>String(s).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
  const fns=Object.keys(ACL).filter(k=>typeof ACL[k]==='function'&&typeof OLD[k]==='function'&&strip(ACL[k])!==strip(OLD[k])).sort();
  ok(J(fns)===J(['compareOne']),'바뀐 내보낸 함수 = compareOne 만',fns);
  ok(J(Object.keys(ACL).filter(k=>!(k in OLD)).sort())===J(['SCAC','mblScac','scacOf']),'새 이름 = SCAC · scacOf · mblScac');
  const app=s=>s.replace(/<script id="acl-core">[\s\S]*?<\/script>/,'').replace(/<!--[\s\S]*?-->/g,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/version:'0\.\d+', date:'[\d-]+'/,"version:'X'");
  const OS=cp.execFileSync('git',['show','d96a4ed:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}), da=app(OS).split('\n'), db=app(SRC).split('\n'), dd=db.filter(l=>da.indexOf(l)<0);
  ok(db.length===da.length+1&&dd.length===1&&/crcf9_carriers\(\$\{b\._cr49f_carrier_id_value\}\)\?\$select=crcf9_carrier/.test(dd[0]),'시험 화면 바뀜 = 선사 이름 읽기 1 줄 (GET 만)',dd); }

console.log(`v30 pass ${pass} fail ${fail}`);
process.exit(fail?1:0);
