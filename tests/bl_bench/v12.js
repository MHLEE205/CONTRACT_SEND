/* bl_bench v0.12 (D-00 R92 · 決定 #52 · #20) — 原本の通数 origRead の総通数 (スラッシュの後 · 括弧の中) · 가짜 값만 · 네트워크 0
   ① 「1/THREE」 「2/THREE」 = 3  ② 「THREE/3」 「THREE (3)」 = 3  ③ 「1/ONE」 = 1  ④ 「2/3」 = 3  ⑤ 꼴 밖 (「0/3」 · 「3/1」 · 「TWO (3)」 · 「1/TWO」 · 숫자 1 개) = v0.11 그대로
   ⑥ lcCheck 원본 통수 — need 3 + 「1/THREE」 = SAME (옛 = DIFF 「原本 1 通」)  ⑦ 옛 판 (git 7d1a259 · v0.11) 과 회귀 — 꼴 밖 입력 = 같은 값 */
const fs=require('fs'), path=require('path'), cp=require('child_process'); let pass=0, fail=0;
const ok=(c,m,i)=>{ if(c) pass++; else { fail++; console.log('FAIL',m,i===undefined?'':JSON.stringify(i)); } };
const H=fs.readFileSync(process.env.BL_HTML||path.join(__dirname,'../../bl_bench.html'),'utf8'), A=fs.readFileSync(path.join(__dirname,'../../acl_bench.html'),'utf8');
const load=h=>new Function('module',h.match(/<script id="bl-core">([\s\S]*?)<\/script>/)[1]+';return BL;')(undefined);
const ACL=new Function('module',A.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined);
const BL=load(H); BL.useEngine(ACL);
let OLD=null; try{ OLD=load(cp.execSync('git show 7d1a259:bl_bench.html',{cwd:path.join(__dirname,'../..'),encoding:'utf8',maxBuffer:1<<26}).replace('    useEngine, samePortGroup,','    origRead, useEngine, samePortGroup,')); OLD.useEngine(ACL); }catch(e){}
const F=require('./fixtures');

ok(['0.12','0.13'].indexOf(BL.VERSION)>=0&&/version:'0\.1[23]'/.test(H),'version 0.12 이상 (bl-core · LEENAI.init · v0.13 = R96D)');
ok(typeof BL.origRead==='function'&&typeof BL.origTotal12==='function','origRead · origTotal12 내보냄');
ok(!!OLD&&typeof OLD.origRead==='function','옛 판 7d1a259 읽음');

/* 가짜 B/L 줄 — 欄の名前 (x 36 · y 653) + 下の値 (同じ列 · 14pt 下) */
const ln=(p,x,y,t)=>({p,x,y,t});
const doc=v=>[ln(1,36,100,'BILL OF LADING'), ln(1,36,653,'NUMBER & SEQUENCE OF ORIGINAL B(S)/L'), ln(1,300,655,'TEST CLAUSE LINE ONE'), ln(1,36,667,v)];
const T=[['1/THREE','3'],['2/THREE','3'],['3/THREE','3'],['THREE/3','3'],['THREE (3)','3'],['1/ONE','1'],['2/3','3'],['1 / 3','3'],['3/3','3'],
  ['0/3','0'],['3/1','3'],['TWO (3)','2'],['1/TWO','1'],['THREE','3'],['2','2']];
T.forEach(([v,w])=>ok(BL.origRead(doc(v))===w,'origRead 「'+v+'」 = '+w,BL.origRead(doc(v))));
ok(BL.origRead([ln(1,36,100,'BILL OF LADING')])==='','欄なし = 空');
ok(BL.origRead([ln(1,36,653,'NO. OF ORIGINAL B/L 1/THREE')])==='3','같은 줄 뒤 「1/THREE」 = 3');
/* origTotal12 */
[['1/THREE','3'],['THREE/3','3'],['THREE (3)','3'],['THREE(3)','3'],['1/ONE','1'],['2/3','3'],['0/3',null],['3/1',null],['TWO (3)',null],['3',null],['',null],['A/3',null]].forEach(([v,w])=>ok(BL.origTotal12(v)===w,'origTotal12 「'+v+'」',BL.origTotal12(v)));
/* ⑤ 꼴 밖 = 옛 판과 같음 · 바뀌는 것 = 「k/W」 「k/n」 (k<n) 만 */
if(OLD) T.forEach(([v])=>{ const a=OLD.origRead(doc(v)), b=BL.origRead(doc(v)), moved=/^[12]\s*\/\s*(THREE|3)$/.test(v); ok(moved?(a!==b&&b==='3'):a===b,'옛 ↔ 새 「'+v+'」 '+(moved?'바뀜 → 3':'같음'),[a,b]); });
/* ⑥ lcCheck — L/C 46A FULL SET (need 3) */
const lc=BL.lcView(F.lc({}));
const row=(B)=>(B.find(b=>b.item==='Originals / SWB')||{});
if(lc&&lc.blLine&&/FULL SET|3\/3|THREE ORIGINAL|3 ORIGINAL/i.test(lc.blLine)){
  const L=doc('1/THREE'), rn=row(BL.lcCheck(L,[],lc,[],'TEST')); ok(rn.result==='SAME','need 3 + 「1/THREE」 = SAME',rn);
  if(OLD){ const ro=row(OLD.lcCheck(L,[],OLD.lcView(F.lc({})),[],'TEST')); ok(ro.result==='DIFF'&&/原本 1 通/.test(JSON.stringify(ro)),'옛 판 = DIFF 「原本 1 通」 (재현)',ro); }
  const r2=row(BL.lcCheck(doc('1/TWO'),[],lc,[],'TEST')); ok(r2.result==='DIFF','need 3 + 「1/TWO」 = DIFF 그대로 (엄격)',r2);
  const r3=row(BL.lcCheck(doc('1/ONE'),[],lc,[],'TEST')); ok(r3.result==='DIFF','need 3 + 「1/ONE」 = DIFF (1 통)',r3);
} else ok(false,'fixtures L/C 46A = FULL SET 아님 — 시험 조건 다시 보기',lc&&lc.blLine);
console.log('v12 — pass '+pass+' fail '+fail); process.exit(fail?1:0);
