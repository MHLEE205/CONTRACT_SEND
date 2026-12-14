/* acl_bench v0.29 시험 (지시서 R69 · 결정 #58 D-39 ① · 규칙 6) — 가짜 데이터만 · 네트워크 없음. node v29.js [html]
   주석 안의 실제 Invoice 번호 2 곳 → 가짜 꼴 (XXX2609-05) · 판정 · 읽기 · 화면 바뀜 0
   (a) 버전 · 맨 위 주석 v0.29 한 줄 · 한글 0
   (b) 옛 판 v0.28 (git a09478d) ↔ 새 판: 바뀐 줄 = 주석 2 줄 + 판 문자 1 줄 + 맨 위 주석 1 줄 (더함) 만 · 바뀐 주석 줄 = 번호 자리만
   (c) 주석을 뺀 acl-core = 옛 판과 같음 (판 문자 빼고) · 내보낸 함수 이름 · 본문 같음 · 시험 화면 바뀜 0
   (d) 주석의 Invoice 번호 = 가짜 꼴만 (XXX · TST 머리)
   ✦ Powered by LEENAI Automation System */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const HTML=process.argv[2]||path.join(__dirname,'../../acl_bench.html'), SRC=fs.readFileSync(HTML,'utf8');
const core=src=>src.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1];
const load=src=>new Function('module',core(src)+';return ACL;')(undefined);
const ACL=load(SRC);
let OLDSRC=null; try{ OLDSRC=cp.execFileSync('git',['show','a09478d:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','ignore']}); }catch(e){}
let pass=0,fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,600));} };
const IVRE=/\b[A-Z]{2,4}\d{4}-\d{2}\b/g, fakeIv=v=>/^(XXX|TST|NTST)/.test(v);

console.log('(a) 버전');
ok(/version:'0\.29'/.test(SRC)&&(SRC.match(/version:'0\.\d+'/g)||[]).length===1,'version 0.29 (1 곳)');
const head=SRC.split('\n').filter(l=>/^   v0\.29 \(2026-12-14 指示書 R69/.test(l));
ok(head.length===1,'맨 위 주석 v0.29 한 줄');
ok(head.length===1&&!/[가-힣]/.test(head[0]),'v0.29 주석 한글 0');
ok(!!OLDSRC,'옛 판 v0.28 (git a09478d) 읽음 — 클론에서 돌릴 것');

console.log('(b) 바뀐 줄');
if(OLDSRC){ const a=OLDSRC.split('\n'), b=SRC.split('\n');
  ok(b.length===a.length+1,'줄 수 = 옛 판 + 1 (맨 위 주석 v0.29)',[a.length,b.length]);
  const bi=b.findIndex(l=>/^   v0\.29 \(/.test(l)), b2=b.slice(0,bi).concat(b.slice(bi+1));
  const diff=[]; for(let i=0;i<a.length;i++) if(a[i]!==b2[i]) diff.push(i);
  const kinds=diff.map(i=>/version:'0\.28'/.test(a[i])&&b2[i]===a[i].replace("version:'0.28', date:'2026-12-10'","version:'0.29', date:'2026-12-14'")?'ver':((a[i].match(IVRE)||[]).some(v=>!fakeIv(v))&&(b2[i].match(IVRE)||[]).every(fakeIv)?'iv':'other'));
  ok(diff.length===3&&kinds.filter(k=>k==='iv').length===2&&kinds.filter(k=>k==='ver').length===1,'바뀐 줄 = Invoice 주석 2 + 판 1 (그 밖 0)',kinds);
  diff.forEach((i,n)=>{ if(kinds[n]==='iv'){ const strip=s=>s.replace(IVRE,'#'); ok(strip(a[i])===strip(b2[i])&&/^\s*(\/\*|.*\/\/)/.test(a[i]),'Invoice 주석 줄 '+(i+1)+' = 번호 자리만 바뀜 (주석 줄)'); } });
}

console.log('(c) 주석을 뺀 엔진');
const noCmt=s=>core(s).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/version:'0\.\d+'/,"version:'X'");
if(OLDSRC){ ok(noCmt(SRC)===noCmt(OLDSRC),'acl-core (주석 · 판 문자 빼고) = 옛 판과 같음');
  const O=load(OLDSRC); ok(J(Object.keys(O).sort())===J(Object.keys(ACL).sort()),'내보낸 이름 같음 ('+Object.keys(ACL).length+')');
  const fns=Object.keys(ACL).filter(k=>typeof ACL[k]==='function'); const strip=f=>String(f).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
  ok(fns.every(k=>strip(ACL[k])===strip(O[k])),'함수 '+fns.length+' 개 본문 (주석 빼고) 같음');
  const app=s=>s.replace(/<script id="acl-core">[\s\S]*?<\/script>/,'').replace(/<!--[\s\S]*?-->/g,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/version:'0\.\d+', date:'[\d-]+'/,"version:'X'");
  ok(app(SRC)===app(OLDSRC),'시험 화면 (acl-app · 엔진 밖 · 주석 · 판 문자 빼고) 바뀜 0'); }

console.log('(d) 주석의 Invoice 꼴');
const ivs=SRC.match(IVRE)||[]; ok(ivs.every(fakeIv),'acl_bench.html 의 Invoice 꼴 = 가짜 머리만 ('+ivs.length+')',ivs.filter(v=>!fakeIv(v)).length);

console.log(`v29 pass ${pass} fail ${fail}`);
process.exit(fail?1:0);
