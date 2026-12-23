/* a1_bench v0.17 단위 시험 — D-00 R96J5 (미츠나리 M-154 · 결정 #52 · #20) — 가짜 L/C 만 (TESTLC0001 · TESTBUYER · TESTLINE) · 네트워크 0
   lcSectionText: Amend (MT707) 의 46B · 47B 변경 (ops) 이 있으면 46A · 47A 의 「Amend 반영본」 블록 「:46A: 이름 (Amend 46B 反映)」 을 원문 블록 앞에
   반영본 = tools/lc_req_lib.mjs 1.3 lcSecAmended 와 글자 같음 (이 시험에서 대조) · 46B · 47B 가 없거나 변경을 읽지 못함 (unk 만) = v0.16 (cf20d7c) 와 바이트 같음
   node unit_v017.js [a1_bench.html]
   ✦ Powered by LEENAI Automation System */
const fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process'),url=require('url');
const HF=process.argv[2]||path.join(__dirname,'../../a1_bench.html'), html=fs.readFileSync(HF,'utf8'), repo=path.join(__dirname,'../..');
const sc=(h,id)=>h.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
const load=h=>{ const ctx={console}; vm.createContext(ctx); vm.runInContext(sc(h,'a1-core')+'\n;this.A1C=A1C;',ctx); return ctx.A1C; };
const A1C=load(html); let pass=0,fail=0; const J=x=>JSON.stringify(x);
const eq=(n,g,e)=>{ if(J(g)===J(e)){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,'\n   got',J(g),'\n   exp',J(e));} };
const ok=(n,c,i)=>{ if(c){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,i===undefined?'':J(i).slice(0,400));} };
/* v0.18 (R96J6 · M-157) 뒤: (b)-1 · (c) (v0.17 의 바뀐 곳 한정 · 읽지 못하는 46B = v0.16 와 같음) = v0.17 판 (e4ae38a) 으로 · 기능 시험 (a) · (b)-2 ~ 4 · (d) = 지금 판 그대로 */
let H17=html; if(!/version:'0\.17'/.test(html)){ try{ H17=cp.execFileSync('git',['show','e4ae38a:a1_bench.html'],{cwd:repo,maxBuffer:1<<26}).toString(); }catch(e){ H17=''; } }
let OLD=''; try{ OLD=cp.execFileSync('git',['show','cf20d7c:a1_bench.html'],{cwd:repo,maxBuffer:1<<26}).toString(); }catch(e){}

ok('버전 0.17 · 1 곳 (v0.18 = R96J6)',/version:'0\.1[789]'/.test(html)&&(html.match(/version:'[\d.]+'/g)||[]).length===1);
ok('푸터 ✦',/✦ Powered by LEENAI Automation System/.test(html));

/* 가짜 L/C — 46A 5 · 47A 5 · Amend 46B (1 바꿈 · 4 지움) · 47B (/DELETE/ 5 · /ADD/ 5) — DOC_TOOL tests/v49658.js 와 같은 꼴 */
const BASE=[' SEQUENCE OF TOTAL             :27   1/1',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001',' DOCUMENTS REQUIRED            :46A',
  '        1. SIGNED COMMERCIAL INVOICE IN 2 ORIGINALS.','        2. PACKING LIST IN 2 ORIGINALS.',
  "        3. FULL SET OF CLEAN ON BOARD OCEAN BILLS OF LADING MADE OUT TO ORDER OF TEST BANK, MARKED 'FREIGHT PREPAID', NOTIFY APPLICANT.",
  "        4. BENEFICIARY'S CERTIFICATE CERTIFYING THAT 1 ORIGINAL INVOICE HAVE BEEN SENT DIRECTLY TO TESTBUYER.",'        5. CERTIFICATE OF ORIGIN IN 1 ORIGINAL.',
  ' ADDITIONAL CONDITIONS         :47A','        1. ALL DOCUMENTS MUST INDICATE L/C NUMBER TESTLC0001.','        2. B/L ISSUED BY: TESTLINE A, TESTLINE B PROHIBITED',
  '        3. PACKING: BALED OR BULKED.','        4. ALL CARGO HAVE TO BE INSPECTED BEFORE SHIPMENT.','        5. PARTIAL SHIPMENT: ALLOWED IN MAXIMUM 3 SHIPMENTS.',
  ' CHARGES                       :71D','  ALL CHARGES OUTSIDE ARE FOR BENEFICIARY'];
const AMD=[' SEQUENCE OF TOTAL             :27   1/1',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001',' DATE OF AMENDMENT             :30   NOV 17, 2026',
  ' DOCUMENTS REQUIRED            :46B','        /REPALL/','        .','        UNDER FIELD 46A POINT 1, AMENDED TO :','        SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS AND 3 COPIES','        .','        PLEASE DELETE 46A POINT 4',
  ' ADDITIONAL CONDITIONS         :47B','        /DELETE/','        5. PARTIAL SHIPMENT: ALLOWED IN MAXIMUM 3 SHIPMENTS.','        /ADD/','        5. PARTIAL SHIPMENT: ALLOWED.','        .','        ALL OTHER TERMS AND CONDITIONS REMAIN UNCHANGED'];
/* 변경을 읽지 못하는 46B 꼴 (줄 안의 /DELETE/ · /ADD/ — 실제 1 건과 같은 꼴 · 번호는 가짜) */
const AMD_UNK=[' SEQUENCE OF TOTAL             :27   1/1',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001',' DOCUMENTS REQUIRED            :46B','        /DELETE/ IN ITEM 1:','        + IMPORT LICENCE NUMBER: 00/TEST-A','        /ADD/ TO ITEM 1:','        + IMPORT LICENCE NUMBER: 11/TEST-B'];
const LC=BASE.concat(AMD).join('\n'), LC0=BASE.join('\n'), LCU=BASE.concat(AMD_UNK).join('\n');
/* 700 + 701 (:27 1/2 · 2/2) + 707 47B — 이음 뒤에 반영 */
const MT700=BASE.slice(0,9).concat(['        1. ALL DOCUMENTS MUST INDICATE L/C NUMBER TESTLC0001.','        2. B/L ISSUED BY: TESTLINE A, TESTLINE B PROHIBITED']).map(l=>l.replace('1/1','1/2'));
const MT701=[' --- Page 3 ---',' SEQUENCE OF TOTAL             :27   2/2',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001',' ADDITIONAL CONDITIONS         :47A','        3. PACKING: BALED OR BULKED.','        4. ALL CARGO HAVE TO BE INSPECTED BEFORE SHIPMENT.','        5. PARTIAL SHIPMENT: ALLOWED IN MAXIMUM 3 SHIPMENTS.'];
const LC701=MT700.concat(MT701).concat(AMD).join('\n');

console.log('(a) 46B · 47B 반영 블록');
const T=A1C.lcSectionText(LC);
ok('(a)-1 「:46A: DOCUMENTS REQUIRED (Amend 46B 反映)」 = 1 · 4 DELETED · 5 그대로',/:46A: DOCUMENTS REQUIRED \(Amend 46B 反映\)\n1\. SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS AND 3 COPIES\n2\. PACKING LIST IN 2 ORIGINALS\.\n3\. [^\n]+\n4\. DELETED BY AMENDMENT\n5\. CERTIFICATE OF ORIGIN IN 1 ORIGINAL\.\n\n:46A: DOCUMENTS REQUIRED\n1\. SIGNED COMMERCIAL INVOICE IN 2 ORIGINALS\./.test(T),T);
ok('(a)-2 「:47A: ADDITIONAL CONDITIONS (Amend 47B 反映)」 5 = /ADD/ 글 · 원문 47A 그 뒤',/:47A: ADDITIONAL CONDITIONS \(Amend 47B 反映\)\n1\.[^]*?\n5\. PARTIAL SHIPMENT: ALLOWED\.\n\n:47A: ADDITIONAL CONDITIONS\n1\.[^]*?5\. PARTIAL SHIPMENT: ALLOWED IN MAXIMUM 3 SHIPMENTS\./.test(T),T);
ok('(a)-3 원문 46A · 47A 글자 잃음 0 (반영본 + 원문)',BASE.filter(l=>/^\s+\d\./.test(l)).every(l=>T.indexOf(l.trim())>=0));
ok('(a)-4 칸 순서 = 20 · 46A(반영) · 46A · 47A(반영) · 47A · 71D · 20 (Amend 1)',J(T.match(/^:(\w+):[^\n]*/gm).map(x=>x.replace(/^(:\w+:)\s.*?(\(.*\))?$/,'$1$2')))===J([':20:',':46A:(Amend 46B 反映)',':46A:',':47A:(Amend 47B 反映)',':47A:',':71D:',':20:(Amend 1)']),T.match(/^:(\w+):[^\n]*/gm));
ok('(a)-5 46B · 47B 자체 블록 = 없음 (LC_SEC_TAGS 그대로)',!/:4[67]B:/.test(T)&&A1C.LC_SEC_TAGS.indexOf('46B')<0);
eq('(a)-6 tags [46A] 만 = 반영 + 원문 2 블록',(A1C.lcSectionText(LC,['46A']).match(/^:46A:[^\n]*/gm)||[]),[':46A: DOCUMENTS REQUIRED (Amend 46B 反映)',':46A: DOCUMENTS REQUIRED']);
eq('(a)-7 tags [47A] 만 = 47A 만 (46A 반영 없음)',(A1C.lcSectionText(LC,['47A']).match(/^:\w+:[^\n]*/gm)||[]),[':47A: ADDITIONAL CONDITIONS (Amend 47B 反映)',':47A: ADDITIONAL CONDITIONS']);
const T7=A1C.lcSectionText(LC701);
ok('(a)-8 700 + 701 + 707 47B = 이음 (1 ~ 5) 에 반영 · 원문 47A 도 이음 그대로 · 「(Amend」 = 20 만',/:47A: ADDITIONAL CONDITIONS \(Amend 47B 反映\)\n1\.[^]*?\n3\. PACKING: BALED OR BULKED\.\n4\.[^\n]*\n5\. PARTIAL SHIPMENT: ALLOWED\.\n\n:47A: ADDITIONAL CONDITIONS\n1\.[^]*?\n5\. PARTIAL SHIPMENT: ALLOWED IN MAXIMUM 3 SHIPMENTS\./.test(T7)&&(T7.match(/\(Amend \d+\)/g)||[]).length===1,T7);
eq('(a)-9 같은 입력 = 같은 출력',A1C.lcSectionText(LC),T);

console.log('(b) 반영 없음 = v0.16 (cf20d7c) 와 바이트 같음');
if(OLD&&H17){ const O=load(OLD), A17=load(H17);
  const same=[LC0, LCU, LC0+'\n'+AMD.slice(0,3).join('\n'), MT700.concat(MT701).join('\n'), BASE.concat([' AMENDMENT',' DOCUMENTS REQUIRED            :46A','  1. INVOICE IN DUPLICATE']).join('\n'), ''];
  ok('(b)-1 46B · 47B 없음 · 읽지 못하는 46B (unk 만) · 701 이음 · :27 없는 46A Amend · 빈 글자 '+same.length+' 꼴 = v0.16 와 같음',same.every(r=>O.lcSectionText(r)===A17.lcSectionText(r)&&O.lcSectionText(r,['46A','47A'])===A17.lcSectionText(r,['46A','47A'])));
  eq('(b)-2 읽지 못하는 46B = ops 0 · unk 1 (반영 안 함 · 엔진과 같음)',(A1C.amendOps17?[A1C.amendOps17(LCU,'46A').ops.length,A1C.amendOps17(LCU,'46A').unk.length]:null),[0,1]);
  ok('(b)-3 되돌림 — v0.16 은 반영 블록 없음 (이 시험 (a)-1 이 옛 판에서 FAIL)',O.lcSectionText(LC).indexOf('反映')<0&&!/IN 3 ORIGINALS AND 3 COPIES/.test(O.lcSectionText(LC)));
  ok('(b)-4 반영 블록을 빼면 v0.16 출력과 같음',A1C.lcSectionText(LC).split('\n\n').filter(b=>!/^:4[67]A: [^\n]*\(Amend 4[67]B 反映\)/.test(b)).join('\n\n')===O.lcSectionText(LC));
  const oc=sc(OLD,'a1-core'), nc=sc(H17,'a1-core'), i1=oc.indexOf("  B.forEach(function(b){ L.push(':'+b.tag"), j1=nc.indexOf("  var AM=lcAmendBlocks17(raw, want);"), r0=oc.indexOf('return {lcSections:lcSections, lcSectionText:lcSectionText,'), r1=nc.indexOf('return {lcSections:lcSections, lcSectionText:lcSectionText,');
  ok('(c)-1 a1-core 바뀜 = lcSectionText 끝 (반영 블록 2 줄) + v0.17 함수 + 내보내기 이름뿐',i1>0&&j1>0&&oc.slice(0,i1)===nc.slice(0,j1)&&oc.slice(r0).replace('LC_CONT16:LC_CONT16,','LC_CONT16:LC_CONT16, lcSections17:lcSections17, lcSecParts17:lcSecParts17, amendOps17:amendOps17, amendApply17:amendApply17, lcSecAmended17:lcSecAmended17, lcAmendBlocks17:lcAmendBlocks17, AMEND17:AMEND17,')===nc.slice(r1));
  ok('(c)-2 a1-d01 · a1-master 글자 그대로',['a1-d01','a1-master'].every(id=>sc(OLD,id)===sc(H17,id)));
  ok('(c)-3 a1-app = 판 줄만 다름',sc(OLD,'a1-app').replace("version:'0.16', date:'2026-12-21'","version:'0.17', date:'2026-12-21'")===sc(H17,'a1-app'));
  ok('(c)-4 <script> 밖 (HTML) 글자 그대로',OLD.replace(/<script id="[^"]+">[\s\S]*?<\/script>/g,'')===H17.replace(/<script id="[^"]+">[\s\S]*?<\/script>/g,''));
} else console.log('  (git cf20d7c 없음 — 옛 판 비교 건너뜀)');

(async()=>{
  console.log('(d) 엔진 (lc_req_lib 1.3) 과 같은 결과');
  const E=await import(url.pathToFileURL(path.join(repo,'tools/lc_req_lib.mjs')).href);
  if(!A1C.lcSecAmended17){ fail++; console.log('FAIL (d) v0.17 함수 없음 (옛 판)'); console.log(`\nunit_v017 pass ${pass} fail ${fail}`); process.exitCode=1; return; }
  const X=BASE.concat([' ADDITIONAL CONDITIONS         :47B','        /DELETE/','        .','        UNDER FIELD 47A POINT 3','        .','        3. PACKING: BALED OR BULKED.','        /ADD/','        .','        UNDER FIELD 47A POINT 3','        .','        3. PACKING: BALED, BUNDLED OR BULKED.']).join('\n');
  const Y=BASE.concat([' ADDITIONAL CONDITIONS         :47B','        /REPALL/','        .','        UNDER FIELD 47A ADDITIONAL CONDITIONS POINT 2, PLEASE AMENDED','        TO :','        2.B/L RELEASE FROM TESTLINE C ARE PROHIBITED','        .','        ADD','        ALL OTHER TERMS AND CONDITIONS REMAIN UNCHANGED','        .','        BEST REGARDS']).join('\n');
  const Z=BASE.concat([' DOCUMENTS REQUIRED            :46B','        /ADD/','        7. INSPECTION CERTIFICATE IN 1 ORIGINAL.']).join('\n');
  const cases=[LC, LC0, LCU, LC701, X, Y, Z, ''], tags=['20','45A','46A','47A','49G','71D'];
  ok('(d)-1 lcSecAmended17 = lcSecAmended ('+cases.length+' 꼴 × '+tags.length+' 칸)',cases.every(r=>tags.every(t=>A1C.lcSecAmended17(r,t)===E.lcSecAmended(r,t))));
  ok('(d)-2 amendOps17 = amendOps (ops · unk)',cases.every(r=>['46A','47A'].every(t=>J(A1C.amendOps17(r,t))===J(E.amendOps(r,t)))));
  ok('(d)-3 lcSections17 = lcSections · lcSecParts17 = lcSecParts',cases.every(r=>J(A1C.lcSections17(r))===J(E.lcSections(r))&&tags.every(t=>A1C.lcSecParts17(r,t)===E.lcSecParts(r,t))));
  ok('(d)-4 반영 블록 글 = lcSecAmended 글 그대로',cases.every(r=>['46A','47A'].every(t=>{ const b=A1C.lcSectionText(r,[t]).split('\n\n').find(x=>x.indexOf('(Amend '+t.replace('A','B')+' 反映)')>0); return b?b.replace(/^[^\n]*\n/,'')===E.lcSecAmended(r,t):!E.amendOps(r,t).ops.length; })));
  ok('(d)-5 amendApply17 = amendApply (번호 없는 머리 · 없는 번호 더함 · 지움)',[['HEAD\n1. A\n2. B',[{op:'set',n:3,text:'C'},{op:'del',n:1}]],['1. A',[]],['',[{op:'set',n:1,text:'X'}]]].every(([t,o])=>A1C.amendApply17(t,o)===E.amendApply(t,o)));
  console.log(`\nunit_v017 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
})();
