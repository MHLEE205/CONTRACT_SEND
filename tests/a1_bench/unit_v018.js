/* a1_bench v0.18 단위 시험 — D-00 R96J6 (미츠나리 M-157 · 결정 #20 · #52) — 가짜 L/C 만 (TESTLC0001 · TESTBUYER · TESTLINE · 번호 = 가짜) · 네트워크 0
   lcSectionText: Amend 46B · 47B 의 변경을 규칙 (amendOps17) 으로 읽지 못함 (unk > 0) = 그 46B · 47B 칸 원문 (lcSections 로 자른 그대로) 을
   「:46B: 이름 (Amend 反映できず · 原文)」 블록으로 46A · 47A 마지막 블록 바로 뒤에 · 여러 개 = 순서대로 「(Amend n)」
   unk 0 (반영됨 · 46B 없음) = v0.17 (e4ae38a) 와 바이트 같음
   node unit_v018.js [a1_bench.html]
   ✦ Powered by LEENAI Automation System */
const fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process');
const HF=process.argv[2]||path.join(__dirname,'../../a1_bench.html'), html=fs.readFileSync(HF,'utf8'), repo=path.join(__dirname,'../..');
const sc=(h,id)=>h.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
const load=h=>{ const ctx={console}; vm.createContext(ctx); vm.runInContext(sc(h,'a1-core')+'\n;this.A1C=A1C;',ctx); return ctx.A1C; };
const A1C=load(html); let pass=0,fail=0; const J=x=>JSON.stringify(x);
const eq=(n,g,e)=>{ if(J(g)===J(e)){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,'\n   got',J(g),'\n   exp',J(e));} };
const ok=(n,c,i)=>{ if(c){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,i===undefined?'':J(i).slice(0,400));} };
let OLD=''; try{ OLD=cp.execFileSync('git',['show','e4ae38a:a1_bench.html'],{cwd:repo,maxBuffer:1<<26}).toString(); }catch(e){}

ok('버전 0.18 · 1 곳 (v0.19 = R99ZB)',/version:'0\.1[89]'/.test(html)&&(html.match(/version:'[\d.]+'/g)||[]).length===1);
ok('푸터 ✦',/✦ Powered by LEENAI Automation System/.test(html));

const BASE=[' SEQUENCE OF TOTAL             :27   1/1',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001',' DOCUMENTS REQUIRED            :46A',
  '        1. SIGNED COMMERCIAL INVOICE IN 2 ORIGINALS.','        + IMPORT LICENCE NUMBER: 00/TEST-A','        2. PACKING LIST IN 2 ORIGINALS.',
  ' ADDITIONAL CONDITIONS         :47A','        1. ALL DOCUMENTS MUST INDICATE L/C NUMBER TESTLC0001.','        2. PARTIAL SHIPMENT: ALLOWED IN MAXIMUM 3 SHIPMENTS.',
  ' CHARGES                       :71D','  ALL CHARGES OUTSIDE ARE FOR BENEFICIARY'];
const H707=[' SEQUENCE OF TOTAL             :27   1/1',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001'];
/* 실제 1 건과 같은 꼴 (줄 안의 /DELETE/ · /ADD/) — 번호는 가짜 */
const U46=[' DOCUMENTS REQUIRED            :46B','        /DELETE/ IN ITEM 1:','        + IMPORT LICENCE NUMBER: 00/TEST-A','        /ADD/ TO ITEM 1:','        + IMPORT LICENCE NUMBER: 11/TEST-B'];
const U46b=[' DOCUMENTS REQUIRED            :46B','        /DELETE/ IN ITEM 1:','        + IMPORT LICENCE NUMBER: 11/TEST-B','        /ADD/ TO ITEM 1:','        + IMPORT LICENCE NUMBER: 22/TEST-C'];
const U47=[' ADDITIONAL CONDITIONS         :47B','        /DELETE/ IN ITEM 2: IN MAXIMUM 3 SHIPMENTS','        /ADD/ TO ITEM 2: IN MAXIMUM 4 SHIPMENTS'];
const OK46=[' DOCUMENTS REQUIRED            :46B','        /ADD/','        3. INSPECTION CERTIFICATE IN 1 ORIGINAL.'];
const blocks=t=>t.split('\n\n'), heads=t=>(t.match(/^:\w+:[^\n]*/gm)||[]);
const RAWB=(lines,lab)=>':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文)'+(lab||'')+'\n'+lines.slice(1).map(l=>l.trim()).join('\n');

console.log('(a) 읽지 못한 46B = 원문 블록');
const LCU=BASE.concat(H707,U46).join('\n'), TU=A1C.lcSectionText(LCU);
eq('(a)-1 칸 순서 = 20 · 46A · 46B(反映できず) · 47A · 71D · 20 (Amend 1)',heads(TU),[':20: DOCUMENTARY CREDIT NUMBER TESTLC0001'.replace(' TESTLC0001',''),':46A: DOCUMENTS REQUIRED',':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文)',':47A: ADDITIONAL CONDITIONS',':71D: CHARGES',':20: DOCUMENTARY CREDIT NUMBER (Amend 1)']);
ok('(a)-2 블록 글 = 46B 원문 줄 그대로 (앞 공백만 정리 · 요약 0)',blocks(TU).indexOf(RAWB(U46))>=0,blocks(TU));
ok('(a)-3 블록 글 = lcSections 의 46B text 와 글자 같음',blocks(TU).some(b=>/反映できず/.test(b)&&b.replace(/^[^\n]*\n/,'')===A1C.lcSections(LCU).find(x=>x.tag==='46B').text));
ok('(a)-4 46A 반영 블록 없음 (ops 0 · 엔진 규칙 그대로)',!/Amend 46B 反映/.test(TU)&&A1C.amendOps17(LCU,'46A').ops.length===0&&A1C.amendOps17(LCU,'46A').unk.length===1);
ok('(a)-5 새 번호 (11/TEST-B) 가 입력에 있음 · 옛 번호 46A 원문도 그대로',TU.indexOf('11/TEST-B')>0&&TU.indexOf('+ IMPORT LICENCE NUMBER: 00/TEST-A')>0);
ok('(a)-6 LC_SEC_TAGS 에 46B · 47B 없음 (그대로)',A1C.LC_SEC_TAGS.indexOf('46B')<0&&A1C.LC_SEC_TAGS.indexOf('47B')<0);
eq('(a)-7 tags [46A] 만 = 46A + 46B 원문',heads(A1C.lcSectionText(LCU,['46A'])),[':46A: DOCUMENTS REQUIRED',':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文)']);
eq('(a)-8 tags [47A] 만 = 46B 원문 안 붙음',heads(A1C.lcSectionText(LCU,['47A'])),[':47A: ADDITIONAL CONDITIONS']);
eq('(a)-9 tags [20] (46A 없음) = 안 붙음',heads(A1C.lcSectionText(LCU,['20'])),[':20: DOCUMENTARY CREDIT NUMBER',':20: DOCUMENTARY CREDIT NUMBER (Amend 1)']);
eq('(a)-10 같은 입력 = 같은 출력',A1C.lcSectionText(LCU),TU);

console.log('(b) 47B 만');
const LC47=BASE.concat(H707,U47).join('\n'), T47=A1C.lcSectionText(LC47);
eq('(b)-1 47A 뒤에 47B 원문 · 46A 쪽 없음',heads(T47).slice(1,5),[':46A: DOCUMENTS REQUIRED',':47A: ADDITIONAL CONDITIONS',':47B: ADDITIONAL CONDITIONS (Amend 反映できず · 原文)',':71D: CHARGES']);
ok('(b)-2 47B 글 그대로',blocks(T47).indexOf(':47B: ADDITIONAL CONDITIONS (Amend 反映できず · 原文)\n/DELETE/ IN ITEM 2: IN MAXIMUM 3 SHIPMENTS\n/ADD/ TO ITEM 2: IN MAXIMUM 4 SHIPMENTS')>=0,blocks(T47));

console.log('(c) 46B 둘 (Amend 2 번)');
const LC2=BASE.concat(H707,U46,H707,U46b).join('\n'), T2=A1C.lcSectionText(LC2);
eq('(c)-1 순서대로 (Amend 1) · (Amend 2) · 46A 바로 뒤',heads(T2).slice(1,5),[':46A: DOCUMENTS REQUIRED',':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文) (Amend 1)',':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文) (Amend 2)',':47A: ADDITIONAL CONDITIONS']);
ok('(c)-2 두 블록 글 = 각 원문',blocks(T2).indexOf(RAWB(U46,' (Amend 1)'))>=0&&blocks(T2).indexOf(RAWB(U46b,' (Amend 2)'))>=0);

console.log('(d) 읽은 것 + 못 읽은 것 섞임 = 반영 블록 + 원문 블록');
const LCM=BASE.concat(H707,OK46,H707,U46).join('\n'), TM=A1C.lcSectionText(LCM), om=A1C.amendOps17(LCM,'46A');
ok('(d)-1 ops 1 · unk 1',om.ops.length===1&&om.unk.length===1,om);
eq('(d)-2 46A(반영) · 46A · 46B 원문 (Amend 1) · (Amend 2) · 47A',heads(TM).slice(1,6),[':46A: DOCUMENTS REQUIRED (Amend 46B 反映)',':46A: DOCUMENTS REQUIRED',':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文) (Amend 1)',':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文) (Amend 2)',':47A: ADDITIONAL CONDITIONS']);

console.log('(e) 자리');
const LCA=BASE.concat(H707,[' DOCUMENTS REQUIRED            :46A','        1. INVOICE IN DUPLICATE'],U46).join('\n');
eq('(e)-1 46A 가 둘 (Amend) = 마지막 46A 바로 뒤',heads(A1C.lcSectionText(LCA)).filter(h=>/:4[67][AB]:/.test(h)),[':46A: DOCUMENTS REQUIRED',':47A: ADDITIONAL CONDITIONS',':46A: DOCUMENTS REQUIRED (Amend 1)',':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文)']);
const LCN=BASE.filter((l,i)=>i<2||i>5).concat(H707,U46).join('\n');
eq('(e)-2 46A 칸이 없는 L/C = 끝에 (원문을 떨어뜨리지 않음)',heads(A1C.lcSectionText(LCN)).pop(),':46B: DOCUMENTS REQUIRED (Amend 反映できず · 原文)');

console.log('(f) 바이트 같음 = v0.17 (e4ae38a)');
if(OLD){ const O=load(OLD), TG=[undefined,['46A','47A'],['46A'],['47A'],['20','71D']];
  const same=[BASE.join('\n'), BASE.concat(H707,OK46).join('\n'), BASE.concat(H707,[' DATE OF AMENDMENT             :30   NOV 17, 2026']).join('\n'), BASE.concat(H707,[' DOCUMENTS REQUIRED            :46B','        ALL OTHER TERMS AND CONDITIONS REMAIN UNCHANGED']).join('\n'), ''];
  ok('(f)-1 46B 없음 · 46B 반영됨 (unk 0) · Amend 46B 없음 · 나머지 조건만 · 빈 글자 '+same.length+' 꼴 × tags '+TG.length+' = v0.17 와 바이트 같음',same.every(r=>TG.every(t=>O.lcSectionText(r,t)===A1C.lcSectionText(r,t))));
  ok('(f)-2 되돌림 — v0.17 은 원문 블록 없음 (이 시험 (a)-1 이 옛 판에서 FAIL)',O.lcSectionText(LCU).indexOf('反映できず')<0&&O.lcSectionText(LCU).indexOf('11/TEST-B')<0);
  ok('(f)-3 원문 블록을 빼면 v0.17 출력과 같음 (a · b · c · d · e)',[LCU,LC47,LC2,LCM,LCA,LCN].every(r=>A1C.lcSectionText(r).split('\n\n').filter(b=>!/^:4[67]B: [^\n]*\(Amend 反映できず · 原文\)/.test(b)).join('\n\n')===O.lcSectionText(r)));
  const oc=sc(OLD,'a1-core'), nc=sc(html,'a1-core'), a0=oc.indexOf("  B.forEach(function(b){ if(b.n===1&&AM[b.tag]"), b0=nc.indexOf("  var RW=lcAmendRaw18(raw, want)"), a1=oc.indexOf('/* 46A · 47A のうち 46B · 47B の変更 (ops) があるものだけ'), b1=nc.indexOf('/* 46A · 47A のうち 46B · 47B の変更 (ops) があるものだけ');
  ok('(g)-1 a1-core 바뀜 = lcSectionText 끝 + lcAmendRaw18 · AMEND18 + 내보내기 이름뿐',a0>0&&b0>0&&oc.slice(0,a0)===nc.slice(0,b0)&&oc.slice(a1).replace('AMEND17:AMEND17,','AMEND17:AMEND17, lcAmendRaw18:lcAmendRaw18, AMEND18:AMEND18,')===nc.slice(b1)&&nc.slice(b0,b1).indexOf('function lcAmendRaw18(')>0);
  const G=/version:'0\.18'/.test(html)?html:cp.execFileSync('git',['show','38f0209:a1_bench.html'],{cwd:repo,maxBuffer:1<<26}).toString();   // R99ZB (v0.19 뒤): (g)-2 · (g)-3 = v0.18 커밋 (38f0209) 의 글로 본다 · a1-d01 의 v0.19 바뀜 = unit_v019 가 봄
  ok('(g)-2 a1-d01 · a1-master 글자 그대로',['a1-d01','a1-master'].every(id=>sc(OLD,id)===sc(G,id)));
  ok('(g)-3 a1-app = 판 줄만 다름',sc(OLD,'a1-app').replace("version:'0.17', date:'2026-12-21'","version:'0.18', date:'2026-12-21'")===sc(G,'a1-app'));
  ok('(g)-4 <script> 밖 (HTML) 글자 그대로',OLD.replace(/<script id="[^"]+">[\s\S]*?<\/script>/g,'')===html.replace(/<script id="[^"]+">[\s\S]*?<\/script>/g,''));
} else { fail++; console.log('FAIL (f) git e4ae38a 없음 — 옛 판 비교 못 함'); }
console.log(`\nunit_v018 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
