/* 기본 점검 — 문법 · 버전 · 공통 파일 1회 · confirm/alert 0 · 쓰기 0 · CDN 고정판 · 보안 grep 0 · 실명 0 · 푸터 */
const fs=require('fs'), path=require('path'), T=require('./lib.js'), {ok}=T;
const html=fs.readFileSync(T.HTML,'utf8'), core=T.script('bl-core'), app=T.script('bl-app');
try{ new Function(core); ok(true,''); }catch(e){ ok(false,'bl-core 문법 '+e.message); }
try{ new Function(app); ok(true,''); }catch(e){ ok(false,'bl-app 문법 '+e.message); }
const v1=(core.match(/const VERSION = '([\d.]+)'/)||[])[1], v2=(app.match(/version:'([\d.]+)'/)||[])[1];
ok(v1&&v1===v2,'버전 core '+v1+' = 화면 '+v2);
ok((html.match(/leenai-common\.js/g)||[]).length===1,'공통 JS 1회');
ok(!/\b(window\.)?(confirm|alert|prompt)\s*\(/.test(core+app),'confirm/alert/prompt 0');
ok(!/method:\s*'(PUT|POST|PATCH|DELETE)'/.test(app)&&/書き込み禁止/.test(app),'쓰기 0 (GET 만 · 문지기)');
ok(/pdf\.js\/3\.11\.174\//.test(app)&&/jspdf\/2\.5\.1\/jspdf\.umd\.min\.js/.test(app),'CDN 고정판 (pdf.js 3.11.174 · jsPDF 2.5.1)');
ok(/✦ Powered by LEENAI Automation System/.test(html),'푸터');
ok(/<script id="bl-core">/.test(html)&&/<script id="bl-app">/.test(html),'bl-core / bl-app 나눔');
/* 보안 · 실명 — 레포에 올릴 새 파일 전부 */
const root=path.join(__dirname,'../..'), files=['bl_bench.html','tools/bl_repro.mjs'].concat(fs.readdirSync(__dirname).filter(f=>/\.(js|json|md)$/.test(f)&&f!=='package-lock.json').map(f=>'tests/bl_bench/'+f));
const txt=files.map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]);
const SEC=['ghp'+'_','github'+'_pat_','sk'+'-ant','client'+'_secret'];
txt.forEach(([f,t])=>SEC.forEach(k=>ok(t.indexOf(k)<0,'보안 '+k+' in '+f)));
/* 실제 바이어 · 은행 · L/C · 운임 값 (전수 조사 · 시범의 실례) — 이어 붙여 적음 (이 파일에도 그대로 쓰지 않음) */
const REAL=[[6,1239,"1e384e70cf549fe4"],[7,1520,"e1a90f16f6606cb7"],[8,1849,"f11283dfa6aec242"],[5,2050,"613327ae1fcd7ce3"],[7,3132,"2fd69b077b5a23b2"],[8,3499,"83ae5330d630647e"],[7,3949,"ed440dc9520ab78b"],[12,3318,"6697098d821b3ab3"],[13,3060,"1f9490a0c98e1cdb"],[12,818,"3b565a8aac4d6d5f"],[11,394,"9ece02fabe0ad8bb"],[9,2006,"375ef8b061f9d360"],[7,2526,"9c5d5f57dbfa2320"],[7,2442,"d11e4130d1960dfd"],[6,971,"8d8d02142bf6ac76"],[5,1035,"8ca6d2b225ea7189"],[11,4028,"d5681286e9e7cb41"],[7,886,"e219afdab5809133"],[7,1443,"38919068a3ab9625"],[9,2274,"72ad0aabba98edc6"],[11,1783,"3543cdecf4cd49af"],[9,876,"ab61bdfc33bd41ce"],[7,3797,"f2b2270a81f77663"],[11,16,"a3bf23f77b544b61"],[8,1853,"0335d34e646c8634"],[7,3670,"794afc0ec8c88739"],[7,123,"8f407ad0b77a9d29"],[7,2517,"49719d2e9a0e01d1"],[11,1813,"9094a63b59bef88e"],[9,435,"5ba399f95c73ae39"],[8,242,"141874d6d4ce4085"],[9,271,"81f476e96bb45b31"],[15,1325,"e7266ba805c38c29"],[7,1850,"b7d4755988a199dd"],[6,318,"476c719a9053526f"],[9,2933,"505884eae83161f5"],[9,3703,"9ba674cfc08caec9"]];   /* R69 (決定 #58 D-39 ②): 목록 = 해시만 (대문자 값의 [길이, 12 bit, sha16] · 값은 git 8d5de92 에만) */
const RH=require('../acl_bench/real_hash.js'); txt.forEach(([f,t])=>{ const hit=RH.scanWith(t.toUpperCase(),REAL); ok(hit.length===0,'실명 0 in '+f+' (목록 '+REAL.length+')',hit); });
/* v0.2: 港の別名の試験用固定値 (형님 지시) 은 시험 코드 (lib.js PORT_ALIAS_TEST) 에만 — 레포 본문 (bl_bench.html) 실명 0 */
const TP='TAN'+'JUNG', tp=html.split('\n').filter(l=>l.toUpperCase().indexOf(TP)>=0); ok(tp.length===0,'bl_bench.html 에 실제 항구 별칭 0 (고정값은 시험 코드로)');
ok(/PORT_ALIAS_TEST = /.test(fs.readFileSync(path.join(__dirname,'lib.js'),'utf8')),'시험용 고정값 = tests/bl_bench/lib.js PORT_ALIAS_TEST');
/* v0.2: ACL エンジン = コミット固定 + sha256 (書類ツール と同じ) · cmaps = jsdelivr 同じ版 */
ok(/const ACL_ENGINE = \{commit:'[0-9a-f]{40}', sha256:'[0-9a-f]{64}'/.test(html)&&/raw\.githubusercontent\.com\/MHLEE205\/CONTRACT_SEND\/'\+ACL_ENGINE\.commit/.test(html)&&!/fetch\('acl_bench\.html'/.test(html),'ACL エンジン = コミット + sha256 固定');
ok(/cdn\.jsdelivr\.net\/npm\/pdfjs-dist@3\.11\.174\/cmaps\//.test(html)&&!/cMapUrl:BB_PDFJS/.test(html),'pdf.js cmaps = jsdelivr 3.11.174');
ok(txt.filter(([f])=>f!=='bl_bench.html').every(([f,t])=>t.indexOf('TAN'+'JUNG')<0),'시험 · 도구에는 실제 항구 별칭 없음 (가짜 SAMPLEPORT)');
console.log(JSON.stringify({version:v1, files:files.length}));
T.done('check');
