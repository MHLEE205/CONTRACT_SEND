/* lc_read 1.4 시험 (R48 · 2026-12-10 · 결정 #53 D-28 4) — 날짜 「DD.MM.YYYY」 (日が先) · 유효기한 장소에서 뗌 · redateRecord / redateCheck / redateFiles (AI 0 · 바뀌어도 되는 곳 밖 = ng)
   가짜 데이터만 (TEST · SAMPLE · example.test) · 네트워크 0 · AI 0
   (a) dateOf: 02.12.2026 → 2026-12-02 · 05.02.2027 IN JAPAN → 2027-02-05 · 4.1.2027 → 2027-01-04 · 31.02 / 13 월 = 못 읽음 · 옛 꼴 (MMM DD, YYYY · YYMMDD · DD/MM/YYYY · YYYY-MM-DD) 그대로
   (b) buildRecord: 31C · 31D · 44C 가 DD.MM.YYYY 인 L/C → 윗칸 날짜 · expiry_place = 「IN JAPAN」 · checks 0
   (c) redateRecord: 1.3 이 못 읽은 판 → 날짜 3 칸 · checks · version +1 · redate 기록 · 원문 값 그대로 · 그 밖 바이트 같음 · 요건 tag:31D 줄 expect
   (d) redateCheck: 다른 곳을 바꾸면 ng · 못 읽는 날짜 = null · 이미 읽힌 판 = null
   node lc_read14.js */
const path=require('path'), REPO=path.join(__dirname,'../..');
let pass=0, fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };
const eq=(a,b,m)=>ok(J(a)===J(b),m,{got:a,want:b});
const F=(value,loc,extra)=>Object.assign({value, loc, quote:value, agree:true, agree_basis:'same', quote_check:'ok', check:null, note:null},extra||{});
const NG=v=>({check:'日付を YYYY-MM-DD にできない: '+v});
function rec(){ return {schema:'lc_read/2', contract:'TEST-2612ZZ9', version:1, created_at:'2026-12-08T00:00:00.000Z', source:{run:'test', reads:2},
  lc_no:'TLC0999', issue_date:null, expiry_date:null, expiry_place:null, latest_shipment:null, amount:{text:'USD 1,000.00', currency:'USD', number:1000},
  pol:{text:'ANY PORT IN JAPAN', any_japan:true}, pod:{text:'SAMPLE PORT A', list:['SAMPLE PORT A']}, tolerance:{text:'5/5', pct:5}, payment:{tenor_text:'AT SIGHT', source_tag:':42C'}, applicant:{name:'SAMPLE IMPORT CO', address:'1 SAMPLE ROAD'}, beneficiary:'TEST BENEFICIARY CO', bl:{consignee_text:'TO ORDER', consignee_bank:null, notify_text:'APPLICANT', notify_is_applicant:true, originals:'3/3', freight:null}, image:false,
  fields:{lc_no:F('TLC0999',':20'), issue_date:F('02.12.2026',':31C',NG('02.12.2026')), expiry:F('05.02.2027 IN JAPAN',':31D',Object.assign(NG('05.02.2027 IN JAPAN'),{note:'TEST NOTE'})), latest_shipment:F('15.01.2027',':44C',NG('15.01.2027')),
    port_discharge:F('SAMPLE PORT A',':44F')},
  docs_46A:[], conditions_47A:[], goods:[],
  checks:[{field:'issue_date', reason:'日付を YYYY-MM-DD にできない: 02.12.2026'},{field:'expiry', reason:'日付を YYYY-MM-DD にできない: 05.02.2027 IN JAPAN'},{field:'latest_shipment', reason:'日付を YYYY-MM-DD にできない: 15.01.2027'},{field:'docs_46A[2]', reason:'2回判読が違う (46A 書類 3)'}],
  doc_requirements:{schema:'lc_req/1', rows:[{id:'R001', topic:'tag:31D', expect:'05.02.2027 IN JAPAN', quote:':31D: 05.02.2027 IN JAPAN'},{id:'R002', topic:'tag:44E', expect:'ANY PORT IN JAPAN', quote:':44E: ANY PORT IN JAPAN'}], clauses:[]}}; }
(async()=>{
  const L=await import(require('url').pathToFileURL(path.join(REPO,'tools/lc_read_lib.mjs')).href);
  const A1=L.loadA1(), ctx={A1, now:'2026-12-10T00:00:00.000Z'};
  eq(L.LC_READ_VER,'1.4','0 판 1.4 (R48)');
  /* (a) */
  const D=s=>L.dateOf(A1,s);
  eq(['02.12.2026','05.02.2027 IN JAPAN','15.01.2027','4.1.2027','29.01.2027'].map(D),['2026-12-02','2027-02-05','2027-01-15','2027-01-04','2027-01-29'],'(a)-1 DD.MM.YYYY = 日が先');
  eq(['31.02.2027','12.13.2026','00.01.2027','02.12.26','1.2.3.2027'].map(D),['','','','',''],'(a)-2 없는 날 · 13 월 · 2 자리 해 · 점 4 개 = 못 읽음 (지어내지 않음)');
  eq(['DEC 8, 2026','DEC  8, 2026','260327','26-03-27','08/12/2026','2026-12-08'].map(D),['2026-12-08','2026-12-08','2026-03-27','2026-03-27','2026-12-08','2026-12-08'],'(a)-3 옛 꼴 그대로 (MMM DD, YYYY · YYMMDD · YY-MM-DD · DD/MM/YYYY · ISO)');
  eq(L.dmyDot('02.12.2026'),'2026-12-02','(a)-4 dmyDot');
  /* (b) buildRecord — 2 회 판독이 DD.MM.YYYY */
  { const lcText='﻿:20: CREDIT NUMBER = TLC0999\n:31C: DATE OF ISSUE = 02.12.2026\n:31D: DATE AND PLACE OF EXPIRY = 05.02.2027 IN JAPAN\n:44C: LATEST DATE OF SHIPMENT = 15.01.2027\n\n'+'='.repeat(60)+'\n=== TEST-2612ZZ9_TLC0999.pdf ===\n:20: TLC0999\n:31C: 02.12.2026\n:31D: 05.02.2027 IN JAPAN\n:44C: 15.01.2027';
    const x={lc_no:{value:'TLC0999', loc:':20', quote:':20: TLC0999'}, issue_date:{value:'02.12.2026', loc:':31C', quote:':31C: 02.12.2026'}, expiry:{value:'05.02.2027 IN JAPAN', loc:':31D', quote:':31D: 05.02.2027 IN JAPAN'}, latest_shipment:{value:'15.01.2027', loc:':44C', quote:':44C: 15.01.2027'}};
    const checks=['lc_no','issue_date','expiry','latest_shipment'].map(k=>({item:k, read:'一致', read_basis:'same'}));
    let R=null; try{ R=L.buildRecord({no:'TEST-2612ZZ9', image:false, extract:[x,x], checks},lcText,{A1, ACL:L.loadAcl(), run:'test', now:ctx.now}); }catch(e){ ok(false,'(b) buildRecord',e.message); }
    if(R){ eq([R.issue_date,R.expiry_date,R.expiry_place,R.latest_shipment],['2026-12-02','2027-02-05','IN JAPAN','2027-01-15'],'(b)-1 윗칸 날짜 · 장소 = IN JAPAN');
      eq(R.checks.filter(c=>/日付/.test(c.reason)).length,0,'(b)-2 「日付を YYYY-MM-DD にできない」 0'); } }
  /* (c) redateRecord */
  { const cur=rec(), before=J(cur), r=L.redateRecord(cur,ctx);
    ok(J(cur)===before,'(c)-0 입력 판은 안 바뀜 (복사본에만)');
    eq([r.version,r.created_at,r.issue_date,r.expiry_date,r.expiry_place,r.latest_shipment],[2,ctx.now,'2026-12-02','2027-02-05','IN JAPAN','2027-01-15'],'(c)-1 version +1 · 윗칸 날짜 · 장소');
    eq(['issue_date','expiry','latest_shipment'].map(k=>[r.fields[k].value,r.fields[k].date,r.fields[k].check]),[['02.12.2026','2026-12-02',null],['05.02.2027 IN JAPAN','2027-02-05',null],['15.01.2027','2027-01-15',null]],'(c)-2 원문 값 그대로 · date · check 지움');
    eq(r.fields.expiry.note,'TEST NOTE','(c)-3 note 그대로');
    eq(r.checks,[{field:'docs_46A[2]', reason:'2回判読が違う (46A 書類 3)'}],'(c)-4 checks = 날짜 줄만 빠짐 (다른 줄 그대로)');
    eq([r.doc_requirements.rows[0].expect,r.doc_requirements.rows[1].expect],['2027-02-05','ANY PORT IN JAPAN'],'(c)-5 요건 tag:31D 줄 expect = 날짜 · 다른 줄 그대로');
    eq(r.redate.length,1,'(c)-6 redate 기록 1'); eq(r.redate[0].fixed.map(x=>x.tag),['31C','31D','44C'],'(c)-7 고친 태그');
    const C=L.redateCheck(cur,r,{A1}); ok(C.ok,'(c)-8 redateCheck ok',C.problems);
    const md=L.renderMd(r); ok(/日付の読み直し/.test(md)&&/31C 「02\.12\.2026」 → 2026-12-02/.test(md),'(c)-9 MD 「日付の読み直し」 줄'); ok(md.indexOf(L.FOOTER)>=0,'(c)-10 MD 푸터');
    const F2=L.redateFiles(cur,Object.assign({reqMd:q=>'## 書類別の要件\n'+q.rows.length},ctx)); ok(F2&&F2.check.ok&&/書類別の要件/.test(F2.md),'(c)-11 redateFiles = {rec, md, check ok}',F2&&F2.check.problems);
    const F3=L.redateFiles(cur,ctx); ok(F3&&!F3.check.ok,'(c)-12 요건이 있는데 reqMd 없음 = ng'); }
  /* (d) redateCheck ng · null */
  { const cur=rec(), r=L.redateRecord(cur,ctx), bad=JSON.parse(J(r)); bad.lc_no='TLC0998'; const C=L.redateCheck(cur,bad,{A1}); ok(!C.ok&&C.problems.some(p=>/lc_no/.test(p)),'(d)-1 다른 칸 (lc_no) 이 바뀌면 ng',C.problems);
    const bad2=JSON.parse(J(r)); bad2.fields.issue_date.value='03.12.2026'; ok(!L.redateCheck(cur,bad2,{A1}).ok,'(d)-2 원문 값이 바뀌면 ng');
    const bad3=JSON.parse(J(r)); bad3.version=3; ok(!L.redateCheck(cur,bad3,{A1}).ok,'(d)-3 version +2 = ng');
    const bad4=JSON.parse(J(r)); bad4.doc_requirements.rows[1].expect='X'; ok(!L.redateCheck(cur,bad4,{A1}).ok,'(d)-4 다른 요건 줄이 바뀌면 ng');
    const done=r; eq(L.redateRecord(done,ctx),null,'(d)-5 이미 읽힌 판 = null (다시 안 씀)');
    const odd=rec(); odd.fields.issue_date=F('31.02.2026',':31C',NG('31.02.2026')); odd.fields.expiry=F('X',':31D',NG('X')); odd.fields.latest_shipment=F('Y',':44C',NG('Y')); eq(L.redateRecord(odd,ctx),null,'(d)-6 지금도 못 읽는 날짜만 = null');
    const ok2=rec(); ok2.fields.issue_date=F('DEC 8, 2026',':31C',{date:'2026-12-08'}); ok2.fields.expiry.check='2回判読が違う: A | B'; const r2=L.redateRecord(ok2,ctx); eq(r2&&r2.redate[0].fixed.map(x=>x.field),['latest_shipment'],'(d)-7 「2回判読が違う」 칸은 건드리지 않음 (날짜 못 읽음 칸만)'); }
  console.log('lcread14 pass '+pass+' fail '+fail); process.exit(fail?1:0);
})();
