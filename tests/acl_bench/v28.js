/* acl_bench v0.28 시험 (지시서 R57 · 규칙 6) — 가짜 데이터만 · 네트워크 없음. node v28.js [html]
   주석 안의 실제 씰 번호 2 곳 → 꼴 글자 (MLJP + 7 桁) · 판정 · 읽기 · 화면 바뀜 0
   (a) 버전 · 맨 위 주석 v0.28 한 줄 · 한글 0
   (b) 옛 판 v0.27 (git cf5dd31) ↔ 새 판: 바뀐 줄 = 주석 2 줄 + 판 문자 1 줄 + 맨 위 주석 1 줄 (더함) 만
   (c) 주석을 뺀 acl-core = 옛 판과 같음 (판 문자 빼고) · 내보낸 함수 이름 같음
   (d) acl_bench.html 에 「MLJP + 7 숫자」 꼴 0 (씰 꼴의 값은 시험 · 주석에 두지 않음) */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const HTML=process.argv[2]||path.join(__dirname,'../../acl_bench.html'), SRC=fs.readFileSync(HTML,'utf8');
const core=src=>src.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1];
const load=src=>new Function('module',core(src)+';return ACL;')(undefined);
const ACL=load(SRC);
let OLDSRC=null; try{ OLDSRC=cp.execFileSync('git',['show','cf5dd31:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','ignore']}); }catch(e){}
let pass=0,fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,600));} };

console.log('(a) 버전');
ok(/version:'0\.28'/.test(SRC)&&(SRC.match(/version:'0\.\d+'/g)||[]).length===1,'version 0.28 (1 곳)');
const head=SRC.split('\n').filter(l=>/^   v0\.28 \(2026-12-10 指示書 R57/.test(l));
ok(head.length===1,'맨 위 주석 v0.28 한 줄');
ok(head.length===1&&!/[가-힣]/.test(head[0]),'v0.28 주석 한글 0');
ok(!!OLDSRC,'옛 판 v0.27 (git cf5dd31) 읽음 — 클론에서 돌릴 것');

console.log('(b) 바뀐 줄');
if(OLDSRC){ const a=OLDSRC.split('\n'), b=SRC.split('\n');
  ok(b.length===a.length+1,'줄 수 = 옛 판 + 1 (맨 위 주석 v0.28)',[a.length,b.length]);
  const bi=b.findIndex(l=>/^   v0\.28 \(/.test(l)), b2=b.slice(0,bi).concat(b.slice(bi+1));
  const diff=[]; for(let i=0;i<a.length;i++) if(a[i]!==b2[i]) diff.push(i);
  const kinds=diff.map(i=>/version:'0\.27'/.test(a[i])&&b2[i]===a[i].replace("version:'0.27'","version:'0.28'")?'ver':(/MLJP\d{7}/.test(a[i])&&/MLJP \+ 7 桁/.test(b2[i])&&!/MLJP\d{7}/.test(b2[i])?'seal':'other'));
  ok(diff.length===3&&kinds.filter(k=>k==='seal').length===2&&kinds.filter(k=>k==='ver').length===1,'바뀐 줄 = 씰 주석 2 + 판 1 (그 밖 0)',kinds);
  diff.forEach(i=>{ if(kinds[diff.indexOf(i)]==='seal'){ const strip=s=>s.replace(/MLJP\d{7}|MLJP \+ 7 桁 の形|MLJP \+ 7 桁/g,'#'); ok(strip(a[i])===strip(b2[i]),'씰 주석 줄 '+(i+1)+' = 번호 자리만 바뀜'); } });
}

console.log('(c) 주석을 뺀 엔진');
const noCmt=s=>core(s).replace(/\/\*[\s\S]*?\*\//g,'').replace(/version:'0\.\d+'/,"version:'X'");
if(OLDSRC){ ok(noCmt(SRC)===noCmt(OLDSRC),'acl-core (주석 · 판 문자 빼고) = 옛 판과 같음');
  const O=load(OLDSRC); ok(J(Object.keys(O).sort())===J(Object.keys(ACL).sort()),'내보낸 이름 같음 ('+Object.keys(ACL).length+')');
  const fns=Object.keys(ACL).filter(k=>typeof ACL[k]==='function'); const strip=f=>String(f).replace(/\/\*[\s\S]*?\*\//g,'');
  ok(fns.every(k=>strip(ACL[k])===strip(O[k])),'함수 '+fns.length+' 개 본문 (주석 빼고) 같음 (readNaccs 포함)');
  const app=s=>s.replace(/<script id="acl-core">[\s\S]*?<\/script>/,'').replace(/<!--[\s\S]*?-->/g,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/version:'0\.\d+'/,"version:'X'");
  ok(app(SRC)===app(OLDSRC),'시험 화면 (acl-app · 엔진 밖 · 주석 · 판 문자 빼고) 바뀜 0'); }

console.log('(d) 씰 꼴 값 0');
ok(!/\bMLJP\d{7}\b/.test(SRC),'acl_bench.html 에 MLJP + 7 숫자 0');
ok(!/\bMLJP\d{7}\b/.test(fs.readFileSync(__filename,'utf8').replace(/\\d\{7\}/g,'')),'이 시험 파일에도 0');

console.log(`v28 pass ${pass} fail ${fail}`);
process.exit(fail?1:0);
