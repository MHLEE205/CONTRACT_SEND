/* acl_bench v0.31 · fd_bench v0.11 시험 (지시서 D-00 R99M · 형님 #128 · 미츠나리 M-201 · #20) — 가짜 데이터만 (TESTLC2699001 · 번호 04.TS-01.25.2699 / 04.TS-02.26.2699 · TS-2699-0001) · 네트워크 없음 · AI 0
   acl:id_il · bl:id_hsil = L/C OR 묶음의 어느 하나 = MATCH · 둘 다 없음 = DIFF · 묶음 아님 (번호 1 개 · 「COPY OR ORIGINAL」 · LICENCE OR PERMIT · 한쪽만 날짜) = v0.30 (git b4ae718) 과 바이트 같음
   fd_bench req47 Import Licence = 「A / B」 (alt) · fd:iv:47a = 어느 하나 · 묶음 아님 = v0.10 (git b18b66a) 과 같음
   node v31.js [acl_bench.html] */
const fs=require('fs'), path=require('path'), cp=require('child_process');
const HTML_P=process.argv[2]||path.join(__dirname,'../../acl_bench.html'), HTML=fs.readFileSync(HTML_P,'utf8');
const FD_P=path.join(path.dirname(HTML_P),'fd_bench.html'), FDH=fs.existsSync(FD_P)?fs.readFileSync(FD_P,'utf8'):fs.readFileSync(path.join(__dirname,'../../fd_bench.html'),'utf8');
const core=(h,id,n)=>new Function('module',h.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1]+';return '+n+';')(undefined);
const show=(rev,f)=>{ try{ return cp.execFileSync('git',['show',rev+':'+f],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){ return ''; } };
const A1=core(HTML,'acl-core','ACL'), O30=show('b4ae718','acl_bench.html'), A0=O30?core(O30,'acl-core','ACL'):null;
const F1=core(FDH,'fd-core','FD'), O10=show('b18b66a','fd_bench.html'), F0=O10?core(O10,'fd-core','FD'):null;
let pass=0,fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };
const eq=(a,b,m)=>ok(J(a)===J(b),m,{got:a,want:b});
const A='04.TS-01.25.2699', B='04.TS-02.26.2699', ID={country:'INDONESIA'};
const LC=q=>({schema:'lc_read/1', lc_no:'TESTLC2699001', hs:null, docs_46A:[{doc_type:'B/L', quote:'FULL SET OF CLEAN ON BOARD OCEAN BILLS OF LADING'}], conditions_47A:[{quote:q}]});
const QQ="ALL DOCUMENTS EXCEPT SHIPPING LINE CERTIFICATE MUST MENTION 'IMPORT LICENCE' NO."+A+" DATED ON DECEMBER 18, 2025. OR 'IMPORT LICENCE' NO "+B+" DATED ON DECEMBER 8.2026";
const QU="ALL DOCUMENTS MUST SHOW IMPORT LICENCE NO. "+A+" DATED ON DECEMBER 18, 2025 OR IMPORT LICENCE NO. "+B+" DATED ON DECEMBER 8, 2026.";
const C=(E,k,q,t)=>E.CP_CODE[k]({lc:LC(q), lcText:'', meta:ID, acl:{fullText:t}, text:t});

console.log('acl:id_il · bl:id_hsil — OR 묶음 = 어느 하나');
for(const [nm,q] of [['따옴표 꼴',QQ],['따옴표 없는 꼴',QU]]){
  eq(C(A1,'acl:id_il',q,'IMPORT LICENCE NO '+B), {st:'MATCH', e:A+' / '+B, a:B, d:''}, nm+': 2 번째 = MATCH (기대 「A / B」 · 찾은 번호)');
  eq(C(A1,'acl:id_il',q,'IMPORT LICENCE NO '+A).st, 'MATCH', nm+': 1 번째 = MATCH');
  eq(C(A1,'acl:id_il',q,'WASTE PAPER'), {st:'DIFF', e:A+' / '+B, a:'(なし)', d:'書類に 輸入許可 (Import Licence) 番号がない'}, nm+': 둘 다 없음 = DIFF (문구 그대로)');
  eq(C(A1,'acl:id_il',q,'IMPORT LICENCE NO 04.TS-02.26.2690').st, 'DIFF', nm+': 1 자 다름 = DIFF');
  eq(C(A1,'bl:id_hsil',q,'IMPORT LICENCE NO '+B).st, 'MATCH', nm+': B/L Draft 2 번째 = MATCH');
  eq(C(A1,'bl:id_hsil',q,'NOTHING').d, 'Draft に ない: Import Licence '+A+' / '+B, nm+': B/L Draft 둘 다 없음 = DIFF (번호 둘 다 보임)'); }
console.log('묶음 아님 = v0.30 과 바이트 같음');
const NOG=["ALL DOCUMENTS MUST MENTION 'IMPORT LICENCE' NO."+A+" DATED ON DECEMBER 18, 2025.", "ALL DOCUMENTS MUST SHOW IMPORT LICENCE NO. "+A+" IN COPY OR ORIGINAL.",
  "ALL DOCUMENTS MUST SHOW IMPORT LICENCE NO. "+A+" OR IMPORT PERMIT NO. "+B+".", "ALL DOCUMENTS MUST SHOW IMPORT LICENCE NO. "+A+" DATED ON DECEMBER 18, 2025 OR IMPORT LICENCE NO. "+B+".", "ALL DOCUMENTS MUST SHOW TAX CODE 0100000001.", ""];
ok(!!A0,'git b4ae718 (v0.30) 을 읽음');
if(A0) NOG.forEach((q,i)=>['IMPORT LICENCE NO '+A,'IMPORT LICENCE NO '+B,'NONE',''].forEach(t=>['acl:id_il','bl:id_hsil'].forEach(k=>{ const c0={lc:LC(q), lcText:'', meta:ID, acl:{fullText:t}, text:t}, c1=JSON.parse(J(c0)); eq(A1.CP_CODE[k](c1), A0.CP_CODE[k](c0), '묶음 아님 #'+(i+1)+' · '+k+' · 「'+t.slice(-12)+'」 = v0.30 과 같음'); })));
if(A0) ['VIETNAM','JAPAN'].forEach(cn=>{ const c={lc:LC(QU), lcText:'', meta:{country:cn}, acl:{fullText:'X'}, text:'X'}; eq(A1.CP_CODE['acl:id_il'](c).st, A0.CP_CODE['acl:id_il'](c).st==='NA'?'NA':A1.CP_CODE['acl:id_il'](c).st, cn+' 나라 조건 그대로'); });
ok(/version:'0\.31'/.test(HTML)&&(HTML.match(/version:'0\.\d+'/g)||[]).length===1,'acl_bench version 0.31 (1 곳)');
ok(HTML.split('\n').filter(l=>/^   v0\.31 \(2026-12-23 指示書 D-00 R99M/.test(l)).length===1,'맨 위 주석 v0.31 한 줄');

console.log('fd_bench req47 · fd:iv:47a');
const FQ="ALL DOCUMENTS MUST SHOW IMPORT LICENCE NO TS-2699-0001 DATED ON DECEMBER 18, 2025 OR IMPORT LICENCE NO TS-2699-0002 DATED ON DECEMBER 8, 2026";
{ const lc=LC(FQ), r=F1.req47(lc, F1.lcBits(lc,'')); eq(r,[{k:'Import Licence', v:'TS-2699-0001 / TS-2699-0002', alt:['TS-2699-0001','TS-2699-0002']}],'req47 = 「A / B」 · alt 2'); }
{ const ck=F1.CHECKS.find(x=>x.key==='fd:iv:47a'), lc=LC(FQ), req=F1.req47(lc, F1.lcBits(lc,''));
  const run=t=>ck.fn({req47:req, docs:{IV:{U:t}}});
  ok(!!ck,'fd:iv:47a 있음'); if(ck){ eq(run('COMMERCIAL INVOICE IMPORT LICENCE NO TS-2699-0002').st,'MATCH','Invoice 2 번째 = MATCH'); eq(run('COMMERCIAL INVOICE').st,'DIFF','Invoice 둘 다 없음 = DIFF'); } }
ok(!!F0,'git b18b66a (fd v0.10) 을 읽음');
if(F0) ["ALL DOCUMENTS MUST SHOW IMPORT LICENCE NO TS-2699-0001", "ALL DOCUMENTS MUST SHOW IMPORT LICENCE NO TS-2699-0001 IN COPY OR ORIGINAL", QQ, "ALL DOCUMENTS MUST SHOW L/C NO TESTLC2699001"].forEach((q,i)=>{ const lc=LC(q); eq(F1.req47(lc,F1.lcBits(lc,'')), F0.req47(lc,F0.lcBits(lc,'')), 'fd 묶음 아님 #'+(i+1)+' = v0.10 과 같음'); });
eq(F1.VERSION,'0.11','fd-core VERSION 0.11');
console.log(`v31 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
