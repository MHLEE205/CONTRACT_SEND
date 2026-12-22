/* acl_bench v0.26 시험 (지시서 R54 · 결정 D-35 ①) — 가짜 데이터만 · 네트워크 없음. node v26.js [html]
   하이픈 없는 씰 (영문 4 + 숫자 7 = 컨테이너 번호와 같은 꼴) 이 シール 칸에 있는 ACL
   (a) 버전 · 주석
   (b) NACCS 가짜 PDF 19 줄 — 하이픈 없는 씰 11 (그중 체크 디지트가 맞는 것 2) · 하이픈 씰 8 → 행 19 · 씰 19 읽힘 · 「ACL のみ」 0 · 読取確認 0 · 합계 Bales 442 · 본수 19
       옛 판 v0.25 (1d18a6c) = 행 30 · 「ACL のみ」 2 · 読取確認 (재현)
   (c) 진짜 ACL 에만 있는 컨테이너 1 개 → 「ACL のみ」 ADD 1 그대로 (엄격)
   (d) 씰이 읽혀 대조가 생김: COMPASS 씰과 다르면 セット 相違 (시ール) — 옛 판 = 読取確認
   (e) 하이픈 씰만 있는 보통 ACL = 옛 판과 readNaccs 바이트 같음 · 컨테이너가 컨테이너 칸에 없는 頁 = 옛 판과 같음 (fallback)
   (f) notCntr 안전망: COMPASS 씰 번호와 같은 「컨테이너」 = INFO (ADD 아님) · COMPASS 씰에 없으면 ADD 그대로
   (g) D/R (readDr) 도 같음 — 하이픈 없는 씰 = 행 아님 · 씰로 남음 */
const fs=require('fs'),path=require('path'),cp=require('child_process'),FX=require('./fixtures'),N=require('./fake_naccs'),R=require('./pdfread');
const HTML=process.argv[2]||path.join(__dirname,'../../acl_bench.html'), SRC=fs.readFileSync(HTML,'utf8');
const load=src=>new Function('module',src.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined);
const ACL=load(SRC);
let OLD=null; try{ OLD=load(cp.execFileSync('git',['show','1d18a6c:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','ignore']})); }catch(e){}
let pass=0,fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };
const item=(r,k)=>r.items.find(i=>i.key===k);
const grp=(r,g)=>r.items.filter(i=>i.group===g);

console.log('(a) 버전');
ok(/version:'0\.(?:2[6789]|30|31)'/.test(SRC)&&(SRC.match(/version:'0\.\d+'/g)||[]).length===1,'version 0.26 (1 곳)');
ok(/v0\.26 \(2026-12-10 指示書 R54/.test(SRC),'맨 위 주석 v0.26 한 줄');
ok(!!OLD,'옛 판 v0.25 (git 1d18a6c) 읽음 — 클론에서 돌릴 것');

/* 가짜 씰 — 「EXSL」 + 7 자리 · 체크 디지트가 맞는 것 2 · 안 맞는 것 9 (하이픈 없음) + 「EX-SL」 하이픈 씰 8 */
const good=[], bad=[]; for(let n=1;good.length<2||bad.length<9;n++){ const s='EXSL'+String(n).padStart(7,'0'); if(ACL.cntrOk(s)){ if(good.length<2) good.push(s); } else if(bad.length<9) bad.push(s); }
ok(good.every(s=>ACL.cntrOk(s))&&bad.every(s=>!ACL.cntrOk(s)),'가짜 씰: 체크 디지트 맞음 2 · 안 맞음 9',{good,bad});
const noHy=good.concat(bad);   // 11
function mkCp(n, k){ const c=FX.compass(n,{containers:k}); return c; }
function setSeals(c){ c.containers.forEach((x,i)=>{ x.crcf9_seal_no=i<11?noHy[i]:'EX-SL'+String(9000+i).padStart(7,'0'); x.crcf9_quantity=i<18?23:442-23*18; x.crcf9_n_w=23000+i; }); return c; }
async function readPdf(spec){ return R.readItems(await N.build(spec)); }

(async()=>{
console.log('(b) NACCS 19 줄 · 하이픈 없는 씰 11');
const c19=setSeals(mkCp(5,19)), s19=FX.perfectSpec(ACL,c19), p19=await readPdf(s19);
const a19=ACL.readNaccs(p19), r19=ACL.compareOne(a19,c19);
ok(a19.rows.length===19,'(b1) 행 = 19 (씰 행 0)',a19.rows.length);
ok(a19.rows.every((x,i)=>x.seal===c19.containers[i].crcf9_seal_no),'(b2) 씰 19 개 모두 씰로 읽힘 (하이픈 없는 11 포함)',a19.rows.map(x=>x.seal));
ok(!r19.items.some(i=>i.key.startsWith('aclOnly:')),'(b3) 「ACL のみのコンテナ」 0',r19.items.filter(i=>i.key.startsWith('aclOnly:')).map(i=>i.key));
ok(!grp(r19,'コンテナ').concat(grp(r19,'合計')).some(i=>i.status==='READ_CHECK'),'(b4) コンテナ · 合計 読取確認 0',grp(r19,'コンテナ').concat(grp(r19,'合計')).filter(i=>i.status!=='MATCH').map(i=>[i.key,i.status]));
ok(a19.totals.bales===442&&a19.rows.reduce((s,x)=>s+x.bales,0)===442&&a19.totals.containers===19&&item(r19,'total:bales').status==='MATCH'&&item(r19,'total:containers').status==='MATCH','(b5) 합계 Bales 442 · 본수 19 = MATCH',[a19.totals,item(r19,'total:bales')]);
ok(r19.sets.sets.length===19&&r19.sets.sets.every(s=>s.ok),'(b6) 세트 19 모두 一致 (씰 대조 포함)');
ok(!item(r19,'notCntr'),'(b7) 「コンテナ番号でない行」 없음 (씰 행이 생기지 않음)');
ok(r19.verdict==='完全一致','(b8) 전체 = 完全一致',[r19.verdict,r19.kinds]);
if(OLD){ const o=OLD.readNaccs(p19), ro=OLD.compareOne(o,c19);
  ok(o.rows.length===30&&ro.items.filter(i=>i.key.startsWith('aclOnly:')).length===2&&item(ro,'acl:count')&&item(ro,'acl:count').status==='READ_CHECK'&&ro.verdict==='相違あり','(b9) 옛 판 v0.25 = 행 30 · 「ACL のみ」 2 · 행 수 読取確認 · 相違あり (R53 거짓 ✗ 재현)',[o.rows.length,ro.verdict,ro.items.filter(i=>i.key.startsWith('aclOnly:')).map(i=>i.key)]); }

console.log('(c) 진짜 ACL 에만 있는 컨테이너 1 개');
const sC=JSON.parse(J(s19)); let extra=null; for(let n=1;!extra;n++){ const s='EXMU'+String(n).padStart(7,'0'); if(ACL.cntrOk(s)) extra=s; }
sC.rows.push({container:extra, seal:'EX-SL0009999', type:'GP', size:'45', bales:20, cargo:20000, tare:3700, measure:40}); FX.retotal(sC);
const rC=ACL.compareOne(ACL.readNaccs(await readPdf(sC)),c19);
ok(rC.items.filter(i=>i.status==='ADD'&&i.key.startsWith('aclOnly:')).map(i=>i.key).join()==='aclOnly:'+extra&&rC.verdict==='相違あり','(c1) 「ACL のみのコンテナ」 ADD 1 그대로 · 相違あり',rC.items.filter(i=>i.key.startsWith('aclOnly:')).map(i=>[i.key,i.status]));

console.log('(d) 씰이 읽혀 대조가 생김 (더 엄격)');
const cD=JSON.parse(J(c19)); cD.containers[3].crcf9_seal_no='EXSL0000000';
const rD=ACL.compareOne(ACL.readNaccs(p19),cD), sD=item(rD,'set:'+cD.containers[3].crcf9_container_no);
ok(sD&&sD.status==='DIFF'&&/シール/.test(sD.detail)&&rD.verdict==='相違あり','(d1) COMPASS 씰과 다름 = セット 相違 (シール)',sD&&[sD.status,sD.detail]);
if(OLD){ const oD=OLD.compareOne(OLD.readNaccs(p19),cD), so=item(oD,'set:'+cD.containers[3].crcf9_container_no); ok(so&&so.status==='READ_CHECK','(d2) 옛 판 = 씰 빈칸 · 読取確認 (씰을 대조하지 못함)',so&&so.status); }

console.log('(e) 보통 ACL · fallback = 옛 판과 같음');
const cE=mkCp(6,20), pE=await readPdf(FX.perfectSpec(ACL,cE));
if(OLD) ok(J(ACL.readNaccs(pE))===J(OLD.readNaccs(pE)),'(e1) 하이픈 없는 씰 없음 (20 줄 · 4 쪽) = readNaccs 옛 판과 바이트 같음');
const pF=JSON.parse(J(pE)); let moved=0; pF[3].items.forEach(it=>{ if(/^TSTU\d{7}$/.test(String(it.s).trim())){ it.x=250; moved++; } });   // 4 쪽의 컨테이너 7 개를 모두 Type 칸 위치로
if(OLD) ok(moved>0&&J(ACL.readNaccs(pF))===J(OLD.readNaccs(pF))&&ACL.readNaccs(pF).rows.length===20,'(e2) 컨테이너가 컨테이너 칸에 없는 頁 (칸 위치가 안 맞음) = 옛 판과 같음 (fallback)',moved);

console.log('(f) notCntr 안전망 (COMPASS 씰 번호)');
const cF=mkCp(7,3); cF.containers[0].crcf9_seal_no=good[0];
const aF=ACL.readNaccs(await readPdf(FX.perfectSpec(ACL,cF)));
aF.rows.push(Object.assign({},aF.rows[0],{container:good[0], seal:'', bales:0, cargo:0}));
const rF=ACL.compareOne(aF,cF), nf=item(rF,'notCntr');
ok(nf&&nf.status==='INFO'&&nf.actual===good[0]&&/COMPASS のシール番号と同じ/.test(nf.detail)&&!item(rF,'aclOnly:'+good[0]),'(f1) COMPASS 씰과 같은 값 (체크 디지트 맞음) = コンテナ番号でない行 INFO · ADD 0',nf);
const cF2=JSON.parse(J(cF)); cF2.containers[0].crcf9_seal_no='EX-SL0000001';
const rF2=ACL.compareOne(aF,cF2);
ok(item(rF2,'aclOnly:'+good[0])&&item(rF2,'aclOnly:'+good[0]).status==='ADD'&&!item(rF2,'notCntr'),'(f2) COMPASS 씰에 없는 값 = 「ACL のみ」 ADD 그대로 (엄격)');
ok(item(rF,'set:'+cF.containers[0].crcf9_container_no).status==='MATCH'&&rF.sets.sets.length===3,'(f3) 진짜 컨테이너 3 세트 대조는 그대로 (씰 '+'포함 一致)',item(rF,'set:'+cF.containers[0].crcf9_container_no));
const cF4=JSON.parse(J(cF)); cF4.containers[0].crcf9_seal_no=good[0]; const aF4=JSON.parse(J(aF)); aF4.rows[0].seal='EX-SL0000077'; const rF4=ACL.compareOne(aF4,cF4);
ok(item(rF4,'set:'+cF.containers[0].crcf9_container_no).status==='DIFF'&&!item(rF4,'aclOnly:'+good[0]),'(f3b) 안전망이 있어도 씰 대조는 엄격 (ACL 씰 ≠ COMPASS 씰 = 相違)',item(rF4,'set:'+cF.containers[0].crcf9_container_no).status);
if(OLD){ const rO=OLD.compareOne(aF,cF); ok(item(rO,'aclOnly:'+good[0])&&item(rO,'aclOnly:'+good[0]).status==='ADD','(f4) 옛 판 = ADD (안전망 없음)'); }

console.log('(g) D/R (readDr)');
const v24=fs.readFileSync(path.join(__dirname,'v24.js'),'utf8'), dsrc=v24.slice(v24.indexOf('function drPages'), v24.indexOf("return [{page:1, w:595.3, items:sh}]; }")+"return [{page:1, w:595.3, items:sh}]; }".length);
const drPages=new Function('FX', dsrc+';return drPages;')(FX);
const rowsG=[0,1,2,3,4,5].map(i=>({no:'TSTU00002'+(10+i), seal:i<4?noHy[i]:'EX-SL000020'+i, bales:10+i, cargo:10000+i, tare:3800}));
const pgG=drPages({rows:rowsG}), dG=ACL.readDr(pgG);
ok(dG.rows.length===6&&dG.rows.every((x,i)=>x.container===rowsG[i].no&&x.seal===rowsG[i].seal),'(g1) D/R 하이픈 없는 씰 4 → 행 6 · 씰 그대로',dG.rows.map(x=>[x.container,x.seal]));
if(OLD){ const oG=OLD.readDr(pgG); ok(oG.rows.length===10,'(g2) 옛 판 = 씰 행 4 더 (행 10)',oG.rows.length);
  const pgH=drPages({rows:rowsG.map((r,i)=>Object.assign({},r,{seal:'EX-SL000020'+i}))}); ok(J(ACL.readDr(pgH))===J(OLD.readDr(pgH)),'(g3) 하이픈 씰만 = readDr 옛 판과 바이트 같음'); }

console.log(`\nv26 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
})();
