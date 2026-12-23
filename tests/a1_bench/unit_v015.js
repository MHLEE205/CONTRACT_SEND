/* a1_bench v0.15 단위 시험 — D-00 R96D (결정 #78 D-57 ③ (가) · #69 · #52) — 가짜 이름만 (LRS-2699TS1 · TESTLC0001) · 네트워크 0
   電文の保管 「{契約}_{L/C}_MT799_{n}.pdf」 (+ _MT{nnn}_{n}) = 本 L/C · Amend に数えない (parseLcFileName = null) · 書類ツール lcOrigOf (R84B) と同じ規則 1 つ
   node unit_v015.js [a1_bench.html]
   ✦ Powered by LEENAI Automation System */
const fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process');
const HF=process.argv[2]||path.join(__dirname,'../../a1_bench.html'), html=fs.readFileSync(HF,'utf8');
const sc=(h,id)=>h.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
const load=h=>{ const ctx={console}; vm.createContext(ctx); vm.runInContext(sc(h,'a1-core')+'\n;this.A1C=A1C;',ctx); return ctx.A1C; };
const A1C=load(html); let pass=0,fail=0; const J=x=>JSON.stringify(x);
const eq=(n,g,e)=>{ if(J(g)===J(e)){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,'\n   got',J(g),'\n   exp',J(e));} };
const ok=(n,c)=>{ if(c){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n);} };
let OLD=''; try{ OLD=cp.execFileSync('git',['show','a1d01c3:a1_bench.html'],{cwd:path.join(__dirname,'../..'),maxBuffer:1<<26}).toString(); }catch(e){}

ok('버전 0.15 (v0.16 = R96X5)',/version:'0\.1[56789]'/.test(html)&&(html.match(/version:'[\d.]+'/g)||[]).length===1);
ok('푸터 ✦',/✦ Powered by LEENAI Automation System/.test(html));
eq('LC_MSG_FILE = 書類ツール R84B 와 같은 꼴 (_MT 3 숫자 _ 번호 .pdf)',String(A1C.LC_MSG_FILE),'/_MT\\d{3}_\\d+\\.pdf$/i');

const P=A1C.parseLcFileName;
eq('본 L/C',P('LRS-2699TS1_TESTLC0001.pdf'),{contract:'LRS-2699TS1',amend:0,lcPart:'TESTLC0001'});
eq('Amend 2',P('LRS-2699TS1_TESTLC0001_AMEND2.pdf'),{contract:'LRS-2699TS1',amend:2,lcPart:'TESTLC0001'});
eq('MT799 1 = null (본 L/C 아님)',P('LRS-2699TS1_TESTLC0001_MT799_1.pdf'),null);
eq('MT799 2 = null',P('LRS-2699TS1_TESTLC0001_MT799_2.pdf'),null);
eq('앞으로의 MT730 · 752 = null (같은 규칙)',[P('LRS-2699TS1_TESTLC0001_MT730_1.pdf'),P('lrs-2699ts1_testlc0001_mt752_3.PDF')],[null,null]);
eq('L/C 번호 안의 「MT」 글자 = 그대로 본 L/C',P('LRS-2699TS1_MT7990001.pdf'),{contract:'LRS-2699TS1',amend:0,lcPart:'MT7990001'});
eq('「_MT799.pdf」 (번호 없음) = 지금 규칙 그대로 (본 L/C · 이 꼴은 TOOL 이 만들지 않음)',P('LRS-2699TS1_TESTLC0001_MT799.pdf'),{contract:'LRS-2699TS1',amend:0,lcPart:'TESTLC0001_MT799'});
eq('lcMsgFile = 보관 파일 정보',A1C.lcMsgFile('LRS-2699TS1_TESTLC0001_MT799_2.pdf'),{contract:'LRS-2699TS1',mt:'799',n:2});
eq('lcMsgFile — 본 L/C · Amend = null',[A1C.lcMsgFile('LRS-2699TS1_TESTLC0001.pdf'),A1C.lcMsgFile('LRS-2699TS1_TESTLC0001_AMEND1.pdf')],[null,null]);

/* 옛 판 (v0.14) 과 비교: 바뀐 것 = MT 보관 이름뿐 */
if(OLD){ const O=load(OLD), names=['LRS-2699TS1_TESTLC0001.pdf','LRS-2699TS1_TESTLC0001_AMEND1.pdf','LRS-2699TS1_TESTLC0001_AMEND12.pdf','LRS-2699TS1_TESTLC0001_MT799_1.pdf','LRS-2699TS1_TESTLC0001_MT730_1.pdf','LRS-2699TS1_MT7990001.pdf','LRS-2699TS1_TESTLC0001_MT799.pdf','TEST.pdf','LRS-2699TS1.pdf','LRS-2699TS1_A B.pdf','x.txt'];
  const ch=names.filter(n=>J(O.parseLcFileName(n))!==J(P(n)));
  eq('옛 판과 다른 이름 = _MT{nnn}_{n} 뿐',ch,['LRS-2699TS1_TESTLC0001_MT799_1.pdf','LRS-2699TS1_TESTLC0001_MT730_1.pdf']);
  ok('옛 판 = MT799 을 본 L/C (amend 0) 로 셈 (이번에 고친 꼴)',J(O.parseLcFileName('LRS-2699TS1_TESTLC0001_MT799_1.pdf'))===J({contract:'LRS-2699TS1',amend:0,lcPart:'TESTLC0001_MT799_1'}));
} else { fail++; console.log('FAIL 옛 판 (a1d01c3) 을 git 에서 못 읽음'); }

/* a1-app buildTargets: MT 보관 = base · amends 에 없음 · 「파일명 해석 불가」 에도 없음 */
{ const app=sc(html,'a1-app'), m=app.match(/files\.forEach\(f=>\{\n    const p=A1C\.parseLcFileName\(f\.name\);[\s\S]*?\n  \}\);/);
  ok('a1-app 목록 코드 찾음',!!m);
  if(m){ const S={lcFiles:{}, fileIssues:[]}, files=['LRS-2699TS1_TESTLC0001.pdf','LRS-2699TS1_TESTLC0001_AMEND1.pdf','LRS-2699TS1_TESTLC0001_MT799_1.pdf','TEST-BAD.pdf'].map(n=>({name:n,size:1}));
    new Function('files','S','A1C',m[0])(files,S,A1C);
    eq('a1-app — base 1 · amends 1 (MT799 0)',S.lcFiles,{'LRS-2699TS1':{base:[{name:'LRS-2699TS1_TESTLC0001.pdf',amend:0,size:1}],amends:[{name:'LRS-2699TS1_TESTLC0001_AMEND1.pdf',amend:1,size:1}]}});
    eq('a1-app — 해석 불가 = 진짜 모르는 이름만 (MT799 = 문제 아님)',S.fileIssues.map(x=>x.name),['TEST-BAD.pdf']); } }

/* tools/lc_read_one.mjs prepareLc: 같은 parseLcFileName 으로 고름 → MT799 = 본 L/C 아님 */
{ const src=fs.readFileSync(path.join(__dirname,'../../tools/lc_read_one.mjs'),'utf8'), m=src.match(/files\.filter\(f=>f\.file&&\/\\\.pdf\$\/i\.test\(f\.name\)\)\.forEach\(f=>\{ const p=A1\.parseLcFileName\(f\.name\); if\(p&&p\.contract===contract\) mine\.push\(\{name:f\.name, amend:p\.amend\}\); \}\);/);
  ok('lc_read_one — parseLcFileName 하나로 고름 (같은 규칙)',!!m);
  if(m){ const files=['LRS-2699TS1_TESTLC0001.pdf','LRS-2699TS1_TESTLC0001_MT799_1.pdf','LRS-2699TS1_TESTLC0001_AMEND1.pdf'].map(n=>({name:n,file:{}})), mine=[];
    new Function('files','A1','contract','mine',m[0])(files,{parseLcFileName:P},'LRS-2699TS1',mine);
    eq('lc_read_one — 본 L/C 1 · Amend 1 · MT799 0',mine,[{name:'LRS-2699TS1_TESTLC0001.pdf',amend:0},{name:'LRS-2699TS1_TESTLC0001_AMEND1.pdf',amend:1}]);
    const only=[{name:'LRS-2699TS1_TESTLC0001_MT799_1.pdf',file:{}}], m2=[]; new Function('files','A1','contract','mine',m[0])(only,{parseLcFileName:P},'LRS-2699TS1',m2);
    eq('MT799 만 있음 = 본 L/C 없음 (「本 L/C の PDF がない」 · 옛 = MT799 를 본 L/C 로 읽음)',m2,[]); } }
console.log(`\nunit_v015 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
