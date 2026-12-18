/* lc_read 1.5 · lc_req_lib 1.3 시험 (D-00 R96X3 · 2026-12-18 · 결정 #118 · #52 · #20) — MT700 + 701 이어 붙임 · Amend (46B · 47B) 반영 · 요건 행 정리 (AI 0)
   가짜 데이터만 (TEST · SAMPLE · example.test) · 네트워크 0 · AI 0
   (a) lcSecParts: 27 1/2 + 2/2 의 47A 를 순서대로 이어 붙임 · 부분 1 개 = 마지막 칸 · 701 이 잇지 않는 칸 (20 · 44C) = 마지막 칸
   (b) amendOps / amendApply: UNDER FIELD … POINT n, AMENDED TO · PLEASE DELETE 46A POINT n · /DELETE/ n. · /ADD/ UNDER FIELD 47A POINT n + n. · 못 읽는 글 = unk · 결정 문구 = 건너뜀
   (c) reqAmendAudit / reqAmendClean: Amend 로 지운 · 바뀐 문 = drop · 없는 번호 (+ 소항목) + 같은 인용의 바른 행 있음 = drop · 바른 행 없음 = keep · 원문 못 읽음 = keep · Amend 지시문 (info) = drop
       dropped 에 이유와 남김 · clauses · by_doc · coverage 맞춤 · 바뀔 것 없음 = null
   (d) amendCleanFiles: doc_requirements · version 밖 바이트 같음 · md = renderMd + reqMd · check ok
   (e) 옛 함수 그대로: buildRequirements · textClauses · storeClauses = git HEAD~ (b4ae718) 의 lc_req_lib 와 같은 결과 · LC_READ_VER 1.4 · REQ_VER 1.2 (출력 바뀜 0)
   node lc_read15.js */
const path=require('path'), fs=require('fs'), cp=require('child_process'), os=require('os');
let pass=0, fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };
const eq=(a,b,m)=>ok(J(a)===J(b),m,{got:a,want:b});
(async()=>{
const Q=await import('../../tools/lc_req_lib.mjs'), L=await import('../../tools/lc_read_lib.mjs');
const RAW=['=== TEST-2612ZZ9_TLC0999.pdf ===',
 'SEQUENCE OF TOTAL :27','1/2','DOCUMENTARY CREDIT NUMBER :20','TLC0999','LATEST DATE OF SHIPMENT :44C','261215',
 'DOCUMENTS REQUIRED :46A','1. SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS','2. PACKING LIST IN 3 ORIGINALS','3. FULL SET CLEAN ON BOARD BILL OF LADING MADE OUT TO ORDER','4. BENEFICIARY\'S CERTIFICATE CERTIFYING THAT DOCUMENTS HAVE BEEN SENT',
 'ADDITIONAL CONDITIONS :47A','1. ALL DOCUMENTS MUST SHOW L/C NUMBER','2. B/L RELEASE FROM SAMPLE LINE A AND SAMPLE LINE B ARE PROHIBITED','3. TEST CONDITION THREE',
 '--- Page 2 ---',
 'SEQUENCE OF TOTAL :27','2/2','ADDITIONAL CONDITIONS :47A','4. WITHIN 1 DAY BENEFICIARY MUST E-MAIL TO TEST(AT)EXAMPLE.TEST DETAIL SHIPMENT AS FOLLOWS:','+THE VESSEL NAME','+ETA DESTINATION','5. TEST CONDITION FIVE','CHARGES :71D','ALL CHARGES OUTSIDE TEST BANK',
 '=== TEST-2612ZZ9_TLC0999_AMEND1.pdf (AMEND1) ===',
 'SEQUENCE OF TOTAL :27','1/1','NUMBER OF AMENDMENT :26E','1',
 'DOCUMENTS REQUIRED :46B','/ADD/','UNDER FIELD 46A POINT 1, AMENDED TO : SIGNED COMMERCIAL INVOICE IN 2 ORIGINALS','.','PLEASE DELETE 46A POINT 4','.','ALL OTHER TERMS AND CONDITIONS REMAIN UNCHANGED',
 'ADDITIONAL CONDITIONS :47B','/ADD/','UNDER FIELD 47A POINT 2','.','2. B/L RELEASE FROM SAMPLE LINE A ARE PROHIBITED','.','SOMETHING THE TOOL CANNOT READ HERE'].join('\n');
/* (a) */
const p47=Q.lcSecParts(RAW,'47A'); ok(/^1\. ALL DOCUMENTS/.test(p47)&&/5\. TEST CONDITION FIVE$/.test(p47)&&p47.indexOf('3. TEST CONDITION THREE\n4. WITHIN')>=0,'(a) 47A = 1/2 + 2/2 이어 붙임 (순서대로)',p47);
eq(Q.lcSecParts(RAW,'20'),'TLC0999','(a) 20 = 마지막 칸 (701 이 잇지 않는 칸)');
eq(Q.lcSecParts('NOTHING :46A\nX\nNOTHING :46A\nY','46A'),'Y','(a) :27 없음 = 마지막 칸 (옛 동작)');
/* (b) */
const o46=Q.amendOps(RAW,'46A'), o47=Q.amendOps(RAW,'47A');
eq(o46.ops,[{op:'set',n:1,text:'SIGNED COMMERCIAL INVOICE IN 2 ORIGINALS'},{op:'del',n:4}],'(b) 46B: AMENDED TO = set · PLEASE DELETE = del');
eq(o46.unk,[],'(b) 46B: 결정 문구 (ALL OTHER TERMS …) 건너뜀');
eq(o47.ops,[{op:'set',n:2,text:'B/L RELEASE FROM SAMPLE LINE A ARE PROHIBITED'}],'(b) 47B: UNDER FIELD 47A POINT 2 + 「2.」 = set');
eq(o47.unk,['SOMETHING THE TOOL CANNOT READ HERE'],'(b) 못 읽는 글 = unk (조용히 버리지 않음)');
const a46=Q.lcSecAmended(RAW,'46A'); ok(/^1\. SIGNED COMMERCIAL INVOICE IN 2 ORIGINALS/m.test(a46)&&/^4\. DELETED BY AMENDMENT$/m.test(a46)&&a46.indexOf('3 ORIGINALS\n2.')<0,'(b) 46A 반영 = 1 바뀜 · 4 = DELETED BY AMENDMENT (번호 유지)',a46);
eq(Q.amendApply('1. A\n2. B',[{op:'set',n:3,text:'C'}]),'1. A\n2. B\n3. C','(b) 없는 번호의 변경 = 뒤에 더함');
eq(Q.amendOps('NO AMEND :46A\n1. X','46A'),{ops:[],unk:[]},'(b) 46B · 47B 없음 = ops 0');
eq(Q.lcSecAmended(RAW,'44C'),'261215','(b) 46A · 47A 밖 = 그대로');
eq(Object.keys(Q.lcPoints(Q.lcSecAmended(RAW,'47A'))),['1','2','3','4','5'],'(b) 47A 번호 = 1 ~ 5 (+ 소항목은 번호가 아님)');
/* (c) */
const R=(id,source,quote,docs,check)=>({id,source,quote,docs:docs||['IV'],check:check||'has_text',when:'DOC',topic:'',severity:'相違',ja:'',by:'ai'});
const req={schema:'lc_req/1',version:'1.2',lc_no:'TLC0999',contract:'TEST-2612ZZ9',rows:[
  R('R001','46A-1','SIGNED COMMERCIAL INVOICE IN 2 ORIGINALS',['IV'],'count'),
  R('R002','46A-4','BENEFICIARY\'S CERTIFICATE CERTIFYING THAT DOCUMENTS HAVE BEEN SENT',['BENE']),
  R('R003','47A-2','B/L RELEASE FROM SAMPLE LINE A AND SAMPLE LINE B ARE PROHIBITED',['BL'],'value'),
  R('R004','47A-2','B/L RELEASE FROM SAMPLE LINE A ARE PROHIBITED',['BL'],'value'),
  R('R005','47A-4','DETAIL SHIPMENT AS FOLLOWS: +THE VESSEL NAME +ETA DESTINATION',['MAIL']),
  R('R006','47A-6','+THE VESSEL NAME',['ALL']),
  R('R007','47A-7','+SOMETHING NOT IN TEXT',['ALL']),
  R('R008','46A-0','PLEASE DELETE 46A POINT 4',['NONE'],'info'),
  R('R009','46A-0','PACKING LIST IN 3 ORIGINALS',['PL'],'count'),
  R('R010',':20','TLC0999',['NONE'],'value')],
 clauses:[{key:':20',sec:'TAG',quote:'TLC0999',rows:['R010']},{key:'46A-1',sec:'46A',quote:'X',rows:['R001']},{key:'46A-4',sec:'46A',quote:'X',rows:['R002']},{key:'47A-2',sec:'47A',quote:'X',rows:['R003','R004']},{key:'47A-4',sec:'47A',quote:'X',rows:['R005']},{key:'47A-6',sec:'47A',quote:'+THE VESSEL NAME',rows:['R006'],from_text:true},{key:'47A-7',sec:'47A',quote:'X',rows:['R007']},{key:'46A-0',sec:'46A',quote:'X',rows:['R008','R009']}],
 coverage:{total:8,assigned:8,rate:100,unassigned:[]},unclear:['R006'],by_doc:{},done:true};
const au=Q.reqAmendAudit(req,RAW), v=Object.fromEntries(au.rows.map(x=>[x.id,x.v]));
eq(v,{R001:'ok',R002:'drop',R003:'drop',R004:'ok',R005:'ok',R006:'drop',R007:'keep',R008:'drop',R009:'amend',R010:'na'},'(c) 판정: 지운 문 · 바뀐 옛 문 · 없는 번호 (덮임) · Amend 지시문 = drop / 덮이지 않음 = keep / Amend 문이 반영 원문에 있음 = amend');
eq(au.amended,['46A','47A'],'(c) Amend 가 바꾼 칸');
const rec={schema:'lc_read/2',contract:'TEST-2612ZZ9',lc_no:'TLC0999',version:2,docs_46A:[{doc_type:'IV',loc:'46A-1'},{doc_type:'PL',loc:'46A-2'}],doc_requirements:req,fields:{},checks:[],source:{amends:[{no:1}]}};
const c=Q.reqAmendClean(req,rec,RAW,'2026-12-18T00:00:00.000Z');
eq(c.rows.map(r=>r.id),['R001','R004','R005','R007','R009','R010'],'(c) 남은 행');
eq(c.dropped.map(r=>[r.id,!!r.dropped_why]),[['R002',true],['R003',true],['R006',true],['R008',true]],'(c) 외한 행 = dropped (이유와 · 지우기 0)');
ok(!c.clauses.some(x=>x.key==='46A-4'||x.key==='47A-6')&&c.clauses.find(x=>x.key==='47A-2').rows.join()==='R004'&&c.clauses.find(x=>x.key==='46A-0').rows.join()==='R009','(c) 행이 0 이 된 조항 = 뺌 · 남은 조항 rows 맞춤',c.clauses);
eq(c.coverage,{total:6,assigned:6,rate:100,unassigned:[]},'(c) 배분율 다시 셈');
eq(c.unclear,[],'(c) unclear 에서도 뺌');
ok(!Object.values(c.by_doc).some(a=>a.some(x=>/R00[2368]/.test(x))),'(c) by_doc 에 외한 행 0',c.by_doc);
eq(Q.reqAmendClean(c,rec,RAW,'x'),null,'(c) 두 번째 = 바뀔 것 없음 (null)');
eq(Q.reqAmendAudit(req,'NO SECTIONS').rows.filter(x=>x.v==='drop').length,0,'(c) 원문 46A · 47A 못 읽음 = 외하지 않음 (keep)');
const plain=RAW.split('=== TEST-2612ZZ9_TLC0999_AMEND1.pdf')[0];
eq(Q.reqAmendAudit({rows:[R('R001','46A-4','BENEFICIARY\'S CERTIFICATE CERTIFYING THAT DOCUMENTS HAVE BEEN SENT')]},plain).rows[0].v,'ok','(c) Amend 없는 L/C = 같은 행 ok (옛 판과 같음)');
/* (d) */
const txt=':20: DOCUMENTARY CREDIT NUMBER = TLC0999\n'+'='.repeat(60)+'\n'+RAW;
const cur=Object.assign({},rec,{created_at:'2026-12-01T00:00:00.000Z',source:{run:'test',reads:2,amends:[{no:1}]},issue_date:null,expiry_date:null,expiry_place:null,latest_shipment:null,amount:{text:'USD 1,000.00',currency:'USD',number:1000},
  pol:{text:'ANY PORT IN JAPAN',any_japan:true},pod:{text:'SAMPLE PORT A',list:['SAMPLE PORT A']},tolerance:{text:'5/5',pct:5},payment:{tenor_text:'AT SIGHT',source_tag:':42C'},applicant:{name:'SAMPLE IMPORT CO',address:'1 SAMPLE ROAD'},beneficiary:'TEST BENEFICIARY CO',
  bl:{consignee_text:'TO ORDER',consignee_bank:null,notify_text:'APPLICANT',notify_is_applicant:true,originals:'3/3',freight:null},image:false,goods:[],conditions_47A:[]});
const f=L.amendCleanFiles(cur,txt,{Q,now:'2026-12-18T00:00:00.000Z'});
ok(f&&f.check.ok&&f.rec.version===3&&f.rec.doc_requirements.rows.length===6,'(d) amendCleanFiles = check ok · version +1',f&&f.check);
eq(J(Object.assign({},f.rec,{doc_requirements:null,version:null})),J(Object.assign({},cur,{doc_requirements:null,version:null})),'(d) doc_requirements · version 밖 바이트 같음');
eq(f.md,L.renderMd(f.rec)+'\n\n'+Q.reqMd(f.rec.doc_requirements),'(d) md = renderMd + reqMd');
eq(L.amendCleanFiles(f.rec,txt,{Q,now:'x'}),null,'(d) 두 번째 = null');
eq(L.amendCleanFiles(cur,txt,{now:'x'}),null,'(d) Q 없음 = null (쓰지 않음)');
/* (e) */
eq([L.LC_READ_VER,Q.REQ_VER,L.LC_READ_AMEND_VER,Q.REQ_AMEND_VER],['1.4','1.2','1.5','1.3'],'(e) 옛 판 문자 그대로 (출력 안 바뀜) · 새 판 = 1.5 / 1.3');
let old=null; try{ old=cp.execFileSync('git',['show','b4ae718:tools/lc_req_lib.mjs'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}
if(!old){ ok(false,'(e) git b4ae718 을 못 읽음 (클론에서 돌릴 것)'); }
else { const fo=path.join(os.tmpdir(),'lc_req_b4ae718_'+process.pid+'.mjs'); fs.writeFileSync(fo,old); const O=await import('file:///'+fo.replace(/\\/g,'/'));
  const cur13=fs.readFileSync(path.join(__dirname,'../../tools/lc_req_lib.mjs'),'utf8'); ok(cur13.startsWith(old.replace(/\s+$/,'')),'(e) lc_req_lib = b4ae718 의 글자 + 뒤에 더한 것만');
  const lrOld=cp.execFileSync('git',['show','b4ae718:tools/lc_read_lib.mjs'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}), lrNew=fs.readFileSync(path.join(__dirname,'../../tools/lc_read_lib.mjs'),'utf8');
  ok(lrNew.startsWith(lrOld.replace(/\s+$/,'')),'(e) lc_read_lib = b4ae718 의 글자 + 뒤에 더한 것만');
  const t2=[':20: DOCUMENTARY CREDIT NUMBER = TLC0999',':46A: DOCUMENTS REQUIRED','  [46A-1] 1. SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS',':47A: ADDITIONAL CONDITIONS','  [47A-1] 1. ALL DOCUMENTS MUST SHOW L/C NUMBER'].join('\n');
  const r2={contract:'TEST-2612ZZ9',lc_no:'TLC0999',docs_46A:[{doc_type:'IV',loc:'46A-1',quote:'1. SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS'}],conditions_47A:[{no:'47A-1',quote:'1. ALL DOCUMENTS MUST SHOW L/C NUMBER'}]};
  eq(J(Q.buildRequirements(r2,t2,{})),J(O.buildRequirements(r2,t2,{})),'(e) buildRequirements = b4ae718 과 같은 결과');
  eq(Q.reqMd(Q.buildRequirements(r2,t2,{})),O.reqMd(O.buildRequirements(r2,t2,{})),'(e) reqMd = b4ae718 과 같은 글');
  try{ fs.unlinkSync(fo); }catch(e){} }
console.log('lcread15 pass '+pass+' fail '+fail); process.exit(fail?1:0); })();
