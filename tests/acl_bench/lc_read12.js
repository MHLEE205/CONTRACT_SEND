/* lc_read 1.2 시험 (R32 · 2026-12-09) — Amend 가 원래 태그 (:31D: REPLACE … 은행 화면 꼴 · MT707 의 31D 칸) 로 적혀 있어도 반영 · 반영 못한 칸 = amend_unapplied
   가짜 데이터만 (TEST · SAMPLE · example.test) · 네트워크 0 · AI 0
   (a) :31D: REPLACE DEC 25 → expiry 12/25   (b) :31E: (MT707) → 1.1 과 같음   (c) :46A: REPLACE · :47A: ADD → 46A · 47A 대상
   (d) :31D: UNCHANGED → 안 바꿈   (e) 반영 못한 태그 → amend_unapplied (+ MD 줄)   (f) Amend 없는 L/C → 바뀜 0 · remergeRecord null
   node lc_read12.js */
const fs=require('fs'), path=require('path'), cp=require('child_process');
const REPO=path.join(__dirname,'../..');
let pass=0, fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };
const eq=(a,b,m)=>ok(J(a)===J(b),m,{got:a,want:b});

const VIEW=[':20: CREDIT NUMBER = TLC0099',':31D: DATE AND PLACE OF EXPIRY = DEC 17, 2026,JAPAN',':44C: LATEST DATE OF SHIPMENT = DEC 10, 2026'].join('\n');
const RAW_BASE=['=== TEST-2612ZZ1_TLC0099.pdf ===','--- Page 1 ---',' DATE AND PLACE OF EXPIRY      :31D  DEC 17, 2026,JAPAN',' LATEST DATE OF SHIPMENT       :44C  DEC 10, 2026',
  ':46A: 1. COMMERCIAL INVOICE IN 2 ORIGINALS','2. FULL SET OF CLEAN ON BOARD BILL OF LADING',':47A: 1. ALL DOCUMENTS IN ENGLISH'].join('\n');
const am=(n, lines)=>['=== TEST-2612ZZ1_TLC0099_AMEND'+n+'.pdf (AMEND'+n+') ===','--- Page 2 ---','707  AMENDMENT TO A DOCUMENTARY CREDIT',
  ' SENDER\'S REFERENCE            :20   TLC0099',' DATE OF ISSUE                 :31C  NOV  6, 2026',' NUMBER OF AMENDMENT           :26E  '+n,' DATE OF AMENDMENT             :30   DEC  8, 2026'].concat(lines,['TRAILER     -MAC:00000000']).join('\n');
const lcText=(...a)=>'\uFEFF'+VIEW+'\n\n'+'='.repeat(60)+'\n'+[RAW_BASE].concat(a).join('\n\n');
const A_SCREEN=am(1,[':31D: REPLACE DEC 25, 2026,JAPAN',':44C: REPLACE DEC 18, 2026']);            /* 은행 화면 꼴 */
const A_MT707=am(1,[' DATE AND PLACE OF EXPIRY      :31D  DEC 25, 2026,JAPAN',' LATEST DATE OF SHIPMENT       :44C  DEC 18, 2026']);   /* MT707 이 31D 를 그대로 */
const A_31E=am(1,[' NEW DATE OF EXPIRY            :31E  DEC 25, 2026',' LATEST DATE OF SHIPMENT       :44C  DEC 18, 2026']);
const A_DOCS=am(1,[':46A: REPLACE 1. COMMERCIAL INVOICE IN 3 ORIGINALS',':47A: ADD 2. ALL DOCUMENTS MUST SHOW L/C NUMBER']);
const A_UNCH=am(1,[':31D: UNCHANGED',':44C: REPLACE DEC 18, 2026']);
const A_NOCH=am(1,[':31D: REPLACE NO CHANGE',':47A: /ADD/ ALL OTHER TERMS AND CONDITIONS REMAIN UNCHANGED']);
const A_PORT=am(1,[':44F: REPLACE SAMPLE PORT B',':44C: REPLACE DEC 18, 2026']);

const F=(value,loc,extra)=>Object.assign({value, loc, quote:value, agree:true, quote_check:'ok', check:null, note:null},extra||{});
function rec(ver, f, amends, extra){
  const fields={lc_no:F('TLC0099',':20'), issue_date:F('NOV 6, 2026',':31C',{date:'2026-11-06'}), expiry:F('DEC 17, 2026,JAPAN',':31D',{date:'2026-12-17'}), latest_shipment:F('DEC 10, 2026',':44C',{date:'2026-12-10'}),
    port_loading:F('ANY PORT IN JAPAN',':44E'), port_discharge:F('SAMPLE PORT A',':44F'), tolerance:F('5/5',':39A'), payment_term:F('AT SIGHT',':42C'),
    applicant_name:F('SAMPLE IMPORT CO',':50'), applicant_address:F('1 SAMPLE ROAD',':50'), beneficiary:F('TEST BENEFICIARY CO',':59'),
    bl_consignee:F('TO ORDER','46A-2'), bl_notify:F('APPLICANT','46A-2'), po:F(null,null), hs:F('470730','45A-1'), price_term:F('CFR SAMPLE PORT','45A-2'), port_45A:F('SAMPLE PORT A','45A-2'), included_costs:F(null,null),
    bl_originals:{value:'3/3', loc:'46A', quote:null, agree:true, derived:'x', check:null}, bl_consignee_bank:{value:null, derived:'x', agree:true, check:null}, bl_notify_name:{value:{is_applicant:true, words:['SAMPLE','IMPORT']}, derived:'x', agree:true, check:null}};
  Object.keys(f||{}).forEach(k=>{ fields[k]=Object.assign({},fields[k],f[k]); });
  return Object.assign({schema:'lc_read/1', contract:'TEST-2612ZZ1', version:ver, created_at:'2026-12-01T00:00:00Z', source:{run:'test v'+ver, reads:2, image:false, retried:[false,false], lc_pdf:['TEST-2612ZZ1_TLC0099.pdf'], lc_text:'x', amends:amends||[]},
    image:false, fields, docs_46A:[{doc_type:'IV', originals:'2', copies:null, set_fraction:null, alt_group:null, loc:'46A-1', quote:'1. COMMERCIAL INVOICE IN 2 ORIGINALS', agree:true, quote_check:'ok', check:null},
      {doc_type:'B/L', originals:'3', copies:null, set_fraction:'3/3', alt_group:null, loc:'46A-2', quote:'2. FULL SET OF CLEAN ON BOARD BILL OF LADING', agree:true, quote_check:'ok', check:null}],
    conditions_47A:[{no:'47A-1', quote:'1. ALL DOCUMENTS IN ENGLISH', agree:true, quote_check:'ok', check:null}], goods:[], bl:{freight:null}, checks:[]}, extra||{});
}
const AM1=[{no:1, file:'TEST-2612ZZ1_TLC0099_AMEND1.pdf', date:'2026-12-08'}];

(async()=>{
  const L=await import(require('url').pathToFileURL(path.join(REPO,'tools/lc_read_lib.mjs')).href);
  const A1=L.loadA1(), ACL=L.loadAcl(), ctx={A1, ACL, now:'2026-12-09T00:00:00Z'};
  /* 1.1 (書類ツール が今 고정한 판 2cc68da) — 있으면 (b) · (f) 비교 */
  let O11=null; try{ const t=cp.execFileSync('git',['show','2cc68da:tools/lc_read_lib.mjs'],{cwd:REPO,encoding:'utf8',stdio:['ignore','pipe','ignore']}); const f=path.join(require('os').tmpdir(),'lc11_'+process.pid+'.mjs');
    fs.writeFileSync(f, t.replace("import { fileURLToPath } from 'node:url';","import { fileURLToPath } from 'node:url';").replace(/path\.resolve\(HERE, '\.\.'\)/, J(REPO))); O11=await import(require('url').pathToFileURL(f).href); }catch(e){ console.log('(1.1 비교 건너뜀: git 없음)'); }
  eq(L.LC_READ_VER,'1.2','0 판 1.2');

  /* (a) 은행 화면 꼴 :31D: REPLACE */
  { const T=L.amendTargets(lcText(A_SCREEN),0); ok(!!T.tags['31D']&&!!T.tags['44C'],'(a)-1 :31D: REPLACE · :44C: REPLACE → 31D · 44C 대상',T.tags);
    eq(T.vals['31D'][0].text,'DEC 25, 2026,JAPAN','(a)-2 REPLACE 뗀 값');
    const O=rec(1,{}), N=rec(2,{}, AM1);   /* N (새 판독) 이 31D 를 원 L/C 값 (12/17) 으로 읽은 경우도 */
    const M=L.mergeRecords(O,N,lcText(A_SCREEN),ctx);
    eq([M.expiry_date, M.latest_shipment, M.fields.expiry.from, M.fields.expiry.loc],['2026-12-25','2026-12-18','amend','AMEND 1 :31D'],'(a)-3 mergeRecords → expiry 12/25 · 44C 12/18 (Amend 원문)');
    eq(M.expiry_place,'JAPAN','(a)-4 expiry_place'); ok(!M.amend_unapplied,'(a)-5 반영 못한 칸 0 → amend_unapplied 없음',M.amend_unapplied);
    const T2=L.amendTargets(lcText(A_MT707),0), M2=L.mergeRecords(O,N,lcText(A_MT707),ctx);
    ok(!!T2.tags['31D'],'(a)-6 MT707 의 「:31D  DEC 25」 (콜론 하나 · 띄어쓰기) 도 31D 대상'); eq(M2.expiry_date,'2026-12-25','(a)-7 → 12/25');
    const N3=rec(2,{expiry:{value:'DEC 25, 2026,JAPAN', loc:'AMEND 1 :31D', date:'2026-12-25'}}, AM1), M3=L.mergeRecords(O,N3,lcText(A_SCREEN),ctx);
    eq([M3.expiry_date, M3.fields.expiry.loc],['2026-12-25','AMEND 1 :31D'],'(a)-8 N 이 이미 12/25 = N 값 그대로 (덮지 않음)');
    ok(M3.fields.expiry.derived===undefined,'(a)-9 N 이 맞으면 코드 값으로 바꾸지 않음');
    /* remerge (AI 0) — 1.1 이 31D 를 놓친 판 (keep 12/17) */
    const cur=rec(3,{expiry:{from:'keep'}, latest_shipment:{value:'DEC 18, 2026', loc:'AMEND 1 :44C', date:'2026-12-18', from:'amend'}}, AM1, {merge:{tool:'lc_read 1.1', targets:{'44C':'all'}, fields:{expiry:'keep', latest_shipment:'amend'}}});
    const R=L.remergeRecord(cur, lcText(A_SCREEN), ctx);
    eq([R.expiry_date, R.fields.latest_shipment.date, R.version, R.merge.remerge.fixed.length, R.merge.fields.expiry],['2026-12-25','2026-12-18',4,1,'amend'],'(a)-10 remergeRecord → 12/25 · v+1 · 고친 칸 1');
    eq(R.merge.remerge.fixed[0],{field:'expiry', tag:'31D', amend:1, before:'2026-12-17', after:'2026-12-25'},'(a)-11 고친 칸 기록 (전 → 후)');
    ok(R.doc_requirements===cur.doc_requirements&&R.docs_46A.length===2&&R.conditions_47A.length===1,'(a)-12 다른 칸 · 46A · 47A 그대로');
    ok(L.remergeRecord(R, lcText(A_SCREEN), ctx)===null,'(a)-13 다시 돌리면 null (바뀜 0)'); }

  /* (b) MT707 :31E: → 1.1 과 같음 */
  { const O=rec(1,{}), N=rec(2,{expiry:{value:'DEC 25, 2026', loc:'AMEND 1 :31E', date:'2026-12-25'}, latest_shipment:{value:'DEC 18, 2026', loc:'AMEND 1 :44C', date:'2026-12-18'}}, AM1);
    const T=L.amendTargets(lcText(A_31E),0); eq(Object.keys(T.tags).sort(),['31D','44C'],'(b)-1 :31E → 31D');
    const M=L.mergeRecords(O,N,lcText(A_31E),ctx); eq([M.expiry_date,M.latest_shipment],['2026-12-25','2026-12-18'],'(b)-2 12/25 · 12/18');
    if(O11){ const T11=O11.amendTargets(lcText(A_31E),0), M11=O11.mergeRecords(O,N,lcText(A_31E),ctx);
      eq(T.tags,T11.tags,'(b)-3 대상 = 1.1 과 같음');
      const strip=r=>{ const x=JSON.parse(J(r)); delete x.source.run; delete x.merge; return x; }; eq(strip(M),strip(M11),'(b)-4 합친 판 = 1.1 과 같음 (판 기록 빼고)'); } }

  /* (c) :46A: REPLACE · :47A: ADD → 46A · 47A 대상 */
  { const T=L.amendTargets(lcText(A_DOCS),0); eq(Object.keys(T.tags).sort(),['46A','47A'],'(c)-1 46A · 47A 대상');
    eq([T.vals['46A'][0].text, T.vals['47A'][0].text],['1. COMMERCIAL INVOICE IN 3 ORIGINALS','2. ALL DOCUMENTS MUST SHOW L/C NUMBER'],'(c)-2 REPLACE · ADD 뗀 값');
    const O=rec(1,{}), N=rec(2,{}, AM1); N.docs_46A[0]=Object.assign({},N.docs_46A[0],{originals:'3', quote:'1. COMMERCIAL INVOICE IN 3 ORIGINALS', loc:'AMEND 1 :46A → 46A-1'});
    N.conditions_47A.push({no:'47A-2', quote:'2. ALL DOCUMENTS MUST SHOW L/C NUMBER', agree:true, quote_check:'ok', check:null});
    const M=L.mergeRecords(O,N,lcText(A_DOCS),ctx);
    eq([M.docs_46A[0].originals, M.conditions_47A.length, M.docs_46A[0].from],['3',2,'amend'],'(c)-3 46A · 47A = N (Amend)'); ok(!(M.amend_unapplied||[]).length,'(c)-4 반영 못한 칸 0',M.amend_unapplied);
    ok(!!L.amendTargets(lcText(am(1,[':45A: REPLACE 1. 100 MT SAMPLE GRADE'])),0).tags['45A'],'(c)-5 :45A: 도 대상');
    ok(!L.amendTargets(lcText(am(1,[':31C: REPLACE NOV 7, 2026',':20: TLC0099'])),0).tags['31C'],'(c)-6 머리 태그 (31C · 20) 는 대상 아님'); }

  /* (d) :31D: UNCHANGED → 안 바꿈 */
  { const T=L.amendTargets(lcText(A_UNCH),0); ok(!T.tags['31D']&&!!T.tags['44C'],'(d)-1 :31D: UNCHANGED → 31D 대상 아님 · 44C 대상',T.tags);
    ok(T.skipped.some(s=>s.tag==='31D'),'(d)-2 amend_history 쪽 기록 (skipped)');
    const M=L.mergeRecords(rec(1,{}),rec(2,{},AM1),lcText(A_UNCH),ctx); eq([M.expiry_date,M.latest_shipment],['2026-12-17','2026-12-18'],'(d)-3 31D 그대로 · 44C 12/18');
    const T2=L.amendTargets(lcText(A_NOCH),0); ok(!T2.tags['31D']&&!T2.tags['47A'],'(d)-4 REPLACE NO CHANGE · /ADD/ ALL OTHER TERMS … UNCHANGED → 안 바꿈',T2.tags); }

  /* (e) 반영 못한 태그 → amend_unapplied */
  { const O=rec(1,{}), N=rec(2,{port_discharge:{value:'SAMPLE PORT A', loc:':44F'}}, AM1); delete N.fields.port_discharge;   /* N 에 44F 칸 없음 → keep */
    const M=L.mergeRecords(O,N,lcText(A_PORT),ctx);
    eq(M.amend_unapplied,['44F'],'(e)-1 44F (Amend 에 있음 · 합친 판 keep) → amend_unapplied [44F]');
    eq(M.merge.unapplied,[{tag:'44F', amend:[1]}],'(e)-2 merge.unapplied (Amend 번호)');
    ok(/Amend を反映できない欄: 44F/.test(L.renderMd(M)),'(e)-3 MD 에 ⚠️ 줄');
    const cur=rec(3,{port_discharge:{from:'keep'}}, AM1, {merge:{tool:'lc_read 1.1', targets:{'44C':'all'}, fields:{}}});
    const R=L.remergeRecord(cur, lcText(A_PORT), ctx); eq(R&&R.amend_unapplied,['44F'],'(e)-4 remerge — 새로 대상이 된 44F 가 keep → amend_unapplied');
    const cur2=rec(3,{port_discharge:{from:'keep'}, latest_shipment:{value:'DEC 18, 2026', date:'2026-12-18', from:'amend'}}, AM1, {merge:{tool:'lc_read 1.1', targets:{'44C':'all','44F':'all'}, fields:{}}});
    ok(L.remergeRecord(cur2, lcText(A_PORT), ctx)===null,'(e)-5 앞 합치기에서 이미 대상이던 칸 = 그때 판단 (바뀜 0)');
    const N2=rec(2,{expiry:{check:'2回判読が違う: A | B', value:null}}, AM1), M2=L.mergeRecords(rec(1,{}),N2,lcText(am(1,[':31D: REPLACE SOMETIME LATER'])),ctx);
    eq(M2.amend_unapplied,undefined,'(e)-6 날짜를 못 읽는 31D (N 값 = amend) — 숨기지 않고 N 의 확인요 그대로'); ok(M2.checks.some(c=>c.field==='expiry'),'(e)-7 확인요 checks 에 남음'); }

  /* (f) Amend 없는 L/C → 바뀜 0 */
  { const cur=rec(1,{}), t=lcText(); eq(L.amendTargets(t,0).amends,[],'(f)-1 Amend 없음'); ok(L.remergeRecord(cur,t,ctx)===null,'(f)-2 remergeRecord null');
    if(O11){ const r2={no:'TEST-2612ZZ1', image:false, retried:[false,false], extract:[{},{}], checks:[]};
      eq(L.buildRecord(r2,t,Object.assign({run:'t'},ctx)), O11.buildRecord(r2,t,Object.assign({run:'t'},ctx)),'(f)-3 buildRecord = 1.1 과 같음'); }
    const s=fs.readFileSync(path.join(REPO,'tools/lc_read_lib.mjs'),'utf8'); ok(/amountFromRaw\(p\.raw\)/.test(s),'(f)-4 assembleRecord 의 原文 32B = p.raw (정의 안 된 raw 를 쓰지 않음)');
    const r3={no:'TEST-2612ZZ1', image:false, retried:[false,false], extract:[{},{}], checks:[]}, t3='\uFEFF:20: X = TLC0099\n\n'+'='.repeat(60)+'\n=== a.pdf ===\n:32B: USD100000,00';
    eq(L.buildRecord(r3,t3,Object.assign({run:'t'},ctx)).amount&&L.buildRecord(r3,t3,Object.assign({run:'t'},ctx)).amount.number,100000,'(f)-5 view 에 32B 없음 → 原文 :32B (ReferenceError 0)'); }

  /* 가짜 데이터 */
  { const me=fs.readFileSync(__filename,'utf8'); ok(!new RegExp('LR'+'S-\\d{4}|leen'+'ear|sumi'+'tomo','i').test(me),'가짜 데이터만 (실제 계약 · 회사 0)'); }
  console.log('lcread12 pass '+pass+' fail '+fail); process.exitCode=fail?1:0;
})();
