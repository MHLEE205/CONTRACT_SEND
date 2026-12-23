/* a1_bench v0.16 단위 시험 — D-00 R96X5 (미츠나리 M-135 · 결정 #119 · #52 · #20) — 가짜 L/C 만 (TESTLC0001 · SAMPLE BUYER) · 네트워크 0
   lcSectionText: MT700 + MT701 = 「SEQUENCE OF TOTAL :27 k/n」 으로 같은 전문의 부분 → 45A · 46A · 47A · 49G · 49H 는 부분 순서로 이음 (라벨 없음) · 701 의 :20 (같은 글자) = 1 번
   Amend (MT707 = :27 이 1 부터 · :27 없이 같은 부분에 또 · 글자 다름) = 옛 판처럼 「(Amend n)」 · :27 없는 L/C = v0.15 (b4ae718) 와 바이트 같음
   규칙 = tools/lc_req_lib.mjs lcSecParts (1.3) 와 같은 묶음 (이 시험에서 대조)
   node unit_v016.js [a1_bench.html]
   ✦ Powered by LEENAI Automation System */
const fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process'),url=require('url');
const HF=process.argv[2]||path.join(__dirname,'../../a1_bench.html'), html=fs.readFileSync(HF,'utf8'), repo=path.join(__dirname,'../..');
const sc=(h,id)=>h.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
const load=h=>{ const ctx={console}; vm.createContext(ctx); vm.runInContext(sc(h,'a1-core')+'\n;this.A1C=A1C;',ctx); return ctx.A1C; };
const A1C=load(html); let pass=0,fail=0; const J=x=>JSON.stringify(x);
const eq=(n,g,e)=>{ if(J(g)===J(e)){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,'\n   got',J(g),'\n   exp',J(e));} };
const ok=(n,c,i)=>{ if(c){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,i===undefined?'':J(i).slice(0,400));} };
let OLD=''; try{ OLD=cp.execFileSync('git',['show','b4ae718:a1_bench.html'],{cwd:repo,maxBuffer:1<<26}).toString(); }catch(e){}
/* v0.17 (R96J5 · M-154) 뒤: (d)-4 ~ (d)-7 (v0.16 의 바뀐 곳 한정) = v0.16 판 (cf20d7c) 으로 · 기능 시험 (a) ~ (e) = 지금 판 그대로 */
let H16=html; if(!/version:'0\.16'/.test(html)){ try{ H16=cp.execFileSync('git',['show','cf20d7c:a1_bench.html'],{cwd:repo,maxBuffer:1<<26}).toString(); }catch(e){ H16=''; } }

ok('버전 0.16 · 1 곳 (v0.17 = R96J5)',/version:'0\.1[6789]'/.test(html)&&(html.match(/version:'[\d.]+'/g)||[]).length===1);
ok('푸터 ✦',/✦ Powered by LEENAI Automation System/.test(html));
eq('LC_CONT16 = lc_req_lib LC_CONT13 과 같은 5 칸',A1C.LC_CONT16,['45A','46A','47A','49G','49H']);

const MT700=[' SEQUENCE OF TOTAL             :27   1/2',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001',' APPLICANT                     :50',' SAMPLE BUYER CO., LTD.',
 ' DESCRIPTION OF GOODS AND/OR SERVICES:45A','  + HS CODE: 4707.10.00',' DOCUMENTS REQUIRED            :46A','  1. SIGNED COMMERCIAL INVOICE IN 3 COPIES',
 ' ADDITIONAL CONDITIONS         :47A','  1. ALL DOCUMENTS MUST SHOW L/C NUMBER.','  2. TEST CONDITION TWO.',' CHARGES                       :71D','  ALL CHARGES OUTSIDE ARE FOR BENEFICIARY'];
const MT701=[' --- Page 4 ---',' SEQUENCE OF TOTAL             :27   2/2',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001',' ADDITIONAL CONDITIONS         :47A','  3. TEST CONDITION THREE.','  4. TEST CONDITION FOUR.'];
const MT707=[' SEQUENCE OF TOTAL             :27   1/1',' DOCUMENTARY CREDIT NUMBER     :20   TESTLC0001',' DOCUMENTS REQUIRED            :46A','  1. SIGNED COMMERCIAL INVOICE IN 2 COPIES'];
const RAW1=MT700.concat(MT701).join('\n');
const T1=A1C.lcSectionText(RAW1);
console.log('(a) 700 + 701 = 이음');
ok('(a)-1 「(Amend」 0',T1.indexOf('(Amend')<0,T1);
ok('(a)-2 47A = 700 의 1 · 2 + 701 의 3 · 4 (부분 순서 · 한 칸)',T1.indexOf(':47A: ADDITIONAL CONDITIONS\n1. ALL DOCUMENTS MUST SHOW L/C NUMBER.\n2. TEST CONDITION TWO.\n3. TEST CONDITION THREE.\n4. TEST CONDITION FOUR.')>=0&&(T1.match(/:47A:/g)||[]).length===1,T1);
ok('(a)-3 :20 = 1 번 (701 의 같은 번호)',(T1.match(/:20:/g)||[]).length===1&&/:20: DOCUMENTARY CREDIT NUMBER\nTESTLC0001/.test(T1));
ok('(a)-4 칸 순서 = 처음 나온 자리 (20 · 50 · 45A · 46A · 47A · 71D)',J((T1.match(/^:(\w+):/gm)||[]))===J([':20:',':50:',':45A:',':46A:',':47A:',':71D:']),T1.match(/^:(\w+):/gm));
ok('(a)-5 원문 글자 잃음 0 (701 47A 두 줄 · 71D 그대로)',['3. TEST CONDITION THREE.','4. TEST CONDITION FOUR.','ALL CHARGES OUTSIDE ARE FOR BENEFICIARY'].every(l=>T1.indexOf(l)>=0));

console.log('(b) MT707 = Amend 그대로');
const T2=A1C.lcSectionText(RAW1+'\n'+MT707.join('\n'));
ok('(b)-1 707 의 46A = 「(Amend 1)」 · 700 46A 그대로',/:46A: DOCUMENTS REQUIRED\n1\. SIGNED COMMERCIAL INVOICE IN 3 COPIES/.test(T2)&&/:46A: DOCUMENTS REQUIRED \(Amend 1\)\n1\. SIGNED COMMERCIAL INVOICE IN 2 COPIES/.test(T2),T2);
ok('(b)-2 707 의 :20 = 「(Amend 1)」 (다른 전문) · 47A 는 이음 그대로',/:20: DOCUMENTARY CREDIT NUMBER \(Amend 1\)/.test(T2)&&(T2.match(/:47A:/g)||[]).length===1);
const RAW3=[' SEQUENCE OF TOTAL             :27   1/1'].concat(MT700.slice(1)).concat([' AMENDMENT',' ADDITIONAL CONDITIONS         :47A','  2. TEST CONDITION TWO AMENDED.']).join('\n');
ok('(b)-3 :27 없이 같은 부분에 또 47A (Amend 꼴) = 「(Amend 1)」 (잇지 않음)',/:47A: ADDITIONAL CONDITIONS \(Amend 1\)\n2\. TEST CONDITION TWO AMENDED\./.test(A1C.lcSectionText(RAW3)));
const RAW4=MT700.concat(MT701.map(l=>l.replace('TESTLC0001','TESTLC0002'))).join('\n');
ok('(b)-4 701 의 :20 글자가 다름 = 옛 판처럼 「(Amend 1)」 (버리지 않음)',/:20: DOCUMENTARY CREDIT NUMBER \(Amend 1\)\nTESTLC0002/.test(A1C.lcSectionText(RAW4)));
const RAW5=MT701.concat(MT700).join('\n');
ok('(b)-5 701 이 700 보다 앞 (순서 뒤집힘) = 잇지 않음 · 옛 판처럼 (Amend)',/:47A: ADDITIONAL CONDITIONS \(Amend 1\)/.test(A1C.lcSectionText(RAW5)));

console.log('(c) 같은 입력 = 같은 출력 · tags 고르기');
eq('(c)-1 두 번 = 같음',A1C.lcSectionText(RAW1),T1);
eq('(c)-2 tags [47A] 만',A1C.lcSectionText(RAW1,['47A']),':47A: ADDITIONAL CONDITIONS\n1. ALL DOCUMENTS MUST SHOW L/C NUMBER.\n2. TEST CONDITION TWO.\n3. TEST CONDITION THREE.\n4. TEST CONDITION FOUR.');
eq('(c)-3 빈 글자',A1C.lcSectionText(''),'');
eq('(c)-4 lcSecGroups — 27 = null · 700 부분 1 · 701 부분 2 (같은 묶음)',A1C.lcSecGroups(A1C.lcSections(RAW1)).map(x=>x&&[x.g,x.k]),[null,[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],null,[0,2],[0,2]]);

console.log('(d) 옛 판 (v0.15 b4ae718) 과 비교');
if(OLD){ const O=load(OLD);
  const V013=[' DOCUMENTARY CREDIT NUMBER     :20  TESTLC0001',' APPLICANT                     :50',' SAMPLE BUYER CO., LTD.',' DESCRIPTION OF GOODS AND/OR SERVICES:45A','  + HS CODE: 4707.10.00',' DOCUMENTS REQUIRED            :46A','  1/ INVOICE IN TRIPLICATE',' AMENDMENT',' DOCUMENTS REQUIRED            :46A','  1/ INVOICE IN DUPLICATE'].join('\n');
  const noSeq=[V013, MT700.slice(1).join('\n'), RAW3.replace(/ SEQUENCE OF TOTAL[^\n]*\n/,''), MT700.slice(1).concat(MT707.slice(1)).join('\n'), ''];
  ok('(d)-1 :27 없는 L/C '+noSeq.length+' 꼴 = v0.15 와 바이트 같음',noSeq.every(r=>O.lcSectionText(r)===A1C.lcSectionText(r)&&O.lcSectionText(r,['46A','47A'])===A1C.lcSectionText(r,['46A','47A'])));
  ok('(d)-2 700 1/1 만 (701 없음) + 707 1/1 = v0.15 와 바이트 같음',(()=>{ const r=[' SEQUENCE OF TOTAL             :27   1/1'].concat(MT700.slice(1)).concat(MT707).join('\n'); return O.lcSectionText(r)===A1C.lcSectionText(r); })());
  ok('(d)-3 700 + 701 = 옛 판은 「(Amend 1)」 (고친 버그) · 새 판은 없음',/:47A: ADDITIONAL CONDITIONS \(Amend 1\)/.test(O.lcSectionText(RAW1))&&T1.indexOf('(Amend')<0);
  const oc=sc(OLD,'a1-core'), nc=sc(H16,'a1-core'), i0=oc.indexOf('function lcSectionText('), i1=oc.indexOf('return {lcSections:lcSections, lcSectionText:lcSectionText,');
  const j0=nc.indexOf('/* v0.16 (D-00 R96X5'), j1=nc.indexOf('return {lcSections:lcSections, lcSectionText:lcSectionText,');
  ok('(d)-4 a1-core 바뀜 = lcSectionText 자리 (v0.16 블록) + 내보내기 2 이름뿐',oc.slice(0,i0)===nc.slice(0,j0)&&oc.slice(i1).replace('lcSectionText:lcSectionText, LC_SEC_TAGS','lcSectionText:lcSectionText, lcSecGroups:lcSecGroups, LC_CONT16:LC_CONT16, LC_SEC_TAGS')===nc.slice(j1));
  ok('(d)-5 a1-d01 · a1-master 글자 그대로',['a1-d01','a1-master'].every(id=>sc(OLD,id)===sc(H16,id)));
  ok('(d)-6 a1-app = 판 줄만 다름',sc(OLD,'a1-app').replace("version:'0.15', date:'2026-12-17'","version:'0.16', date:'2026-12-21'")===sc(H16,'a1-app'));
  ok('(d)-7 <script> 밖 (HTML) 글자 그대로',OLD.replace(/<script id="[^"]+">[\s\S]*?<\/script>/g,'')===H16.replace(/<script id="[^"]+">[\s\S]*?<\/script>/g,''));
} else console.log('  (git b4ae718 없음 — 옛 판 비교 건너뜀)');

(async()=>{
  console.log('(e) 엔진 lcSecParts (lc_req_lib 1.3) 와 같은 묶음');
  const L=await import(url.pathToFileURL(path.join(repo,'tools/lc_req_lib.mjs')).href); const T=s=>String(s).split('\n').map(x=>x.trim()).filter(Boolean).join('\n');
  const body=(r,tag)=>{ const t=A1C.lcSectionText(r,[tag]); const b=t?t.split(/\n\n(?=:\d{2}[A-Z]?: )/):[]; return b.length?b[b.length-1].replace(/^[^\n]*\n/,''):''; };
  const cases=[RAW1, RAW1+'\n'+MT707.join('\n'), MT700.join('\n')];
  ok('(e)-1 45A · 46A · 47A 마지막 묶음 = lcSecParts ('+cases.length+' 꼴)',cases.every(r=>['45A','46A','47A'].every(tag=>T(body(r,tag))===T(L.lcSecParts(r,tag)))));
  console.log(`\nunit_v016 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
})();
