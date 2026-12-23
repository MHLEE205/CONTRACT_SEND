/* a1_bench v0.19 단위 시험 — D-00 R99ZB (미츠나리 M-235 · 결정 #52) — 가짜 L/C 글만 · 네트워크 0
   L/C 의 HS 머리 = 書類ツール HS_PRE · lcHsList (v0.49.6.104) 와 같은 범위 (H.S CODE NO. · HS CODE NUMBER · HS NO. · H.S. CODE:)
   parseHSCode · parseAllText · parseInvoiceText · parseMultiGoods — 옛 규칙 (v0.18) 이 읽은 글 = v0.18 과 같은 답 · 옛 규칙이 못 읽은 머리만 새로 읽음
   node unit_v019.js [a1_bench.html]
   ✦ Powered by LEENAI Automation System */
const fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process');
const HF=process.argv[2]||path.join(__dirname,'../../a1_bench.html'), html=fs.readFileSync(HF,'utf8'), repo=path.join(__dirname,'../..');
const sc=(h,id)=>h.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
const load=h=>{ const ctx={console,window:{},document:{getElementById:()=>null,addEventListener(){},querySelector:()=>null},LEENAI:{init(){}}}; vm.createContext(ctx);
  vm.runInContext(sc(h,'a1-core')+'\n;'+sc(h,'a1-d01')+'\n;this.F={parseHSCode,parseAllText,parseInvoiceText,parseMultiGoods};',ctx); return ctx.F; };
const N=load(html); let O=null; try{ O=load(cp.execFileSync('git',['show','38f0209:a1_bench.html'],{cwd:repo,maxBuffer:1<<26}).toString()); }catch(e){}
let pass=0,fail=0; const J=x=>JSON.stringify(x);
const eq=(n,g,e)=>{ if(J(g)===J(e)){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,'\n   got',J(g),'\n   exp',J(e));} };
const ok=(n,c,i)=>{ if(c){pass++;console.log('PASS',n);} else {fail++;console.log('FAIL',n,i===undefined?'':J(i).slice(0,400));} };
ok('버전 0.19 · 1 곳',/version:'0\.19'/.test(html)&&(html.match(/version:'[\d.]+'/g)||[]).length===1);
ok('푸터 ✦',/✦ Powered by LEENAI Automation System/.test(html));
ok('옛 판 (38f0209 · v0.18) 읽음',!!O);
/* (1) 새로 읽는 머리 (옛 판 = 빈칸) */
const NEWH=[['H.S CODE NO.      : 4707.20.00','HS CODE: 4707.20.00'],['H.S. CODE: 4707.30.0000','HS CODE: 4707.30.0000'],['HS CODE NO.: 4707.1000','HS CODE: 4707.1000'],['HS CODE NUMBER 4707.10','HS CODE: 4707.10']];
NEWH.forEach(([t,e])=>{ const c='COMMODITY: WASTE PAPER\n'+t+'\nCOUNTRY OF ORIGIN: JAPAN'; eq('parseHSCode 「'+t.split(/[:\d]/)[0].trim()+'」',N.parseHSCode(c),e); if(O) eq('  옛 판 = 빈칸 (고친 까닭)',O.parseHSCode(c),''); });
/* (2) 옛 규칙이 읽던 글 = 같은 답 */
['HS CODE: 4707.1000','H/S CODE: 4707.10.00','HS CODE 4707.20.00','HS: 4707','HSCODE: 4707.9000'].forEach(t=>{ const c='COMMODITY: X\n'+t+'\nPACKING: BALES'; if(O) eq('옛 꼴 같은 답 「'+t+'」',N.parseHSCode(c),O.parseHSCode(c)); });
/* (3) parseInvoiceText — 무역 조건 뒤 「H.S CODE NO.」 줄 = 원문 그대로 · 옛 판 = 없음 */
const L45='COMMODITY: WASTE PAPER\nTRADE TERM: CIF TEST PORT\nH.S CODE NO. : 4707.20.00\nCOUNTRY OF ORIGIN: JAPAN';
const iv=N.parseInvoiceText({commodity45A:L45,addCond47A:''});
ok('parseInvoiceText 「H.S CODE NO.」 줄 = 원문',iv.split('\n').indexOf('H.S CODE NO. : 4707.20.00')>=0,iv);
if(O) ok('  옛 판 = 그 줄 없음',O.parseInvoiceText({commodity45A:L45,addCond47A:''}).indexOf('H.S CODE NO.')<0);
const L45b='COMMODITY: WASTE PAPER\nTRADE TERM: CIF TEST PORT\nHS CODE: 4707.1000\nCOUNTRY OF ORIGIN: JAPAN';
if(O) eq('parseInvoiceText 옛 꼴 (HS CODE:) 같은 답',N.parseInvoiceText({commodity45A:L45b,addCond47A:''}),O.parseInvoiceText({commodity45A:L45b,addCond47A:''}));
/* (4) parseAllText — 47A 「ALL DOCUMENTS … H.S. CODE: …」 · 옛 꼴 (HS CODE 4707) 같은 답 */
eq('parseAllText 47A 「H.S. CODE:」',N.parseAllText({addCond47A:'ALL DOCUMENTS MUST SHOW H.S. CODE: 4707.10.00',lcNo:'TESTLC0001',lcDate:''}),'HS CODE 4707.10.00');
const a47='ALL DOCUMENTS MUST SHOW HS CODE 4707.10.00';
if(O) eq('parseAllText 옛 꼴 같은 답',N.parseAllText({addCond47A:a47,lcNo:'TESTLC0001',lcDate:''}),O.parseAllText({addCond47A:a47,lcNo:'TESTLC0001',lcDate:''}));
/* (5) parseMultiGoods — 옛 꼴 같은 답 · 「H.S CODE NO.」 = 새로 읽음 */
const MG='100 MT OCC U/P: USD 1.00/MT\n200 MT ONP U/P: USD 2.00/MT\n';
if(O) eq('parseMultiGoods 옛 꼴 (HS CODE 4707.20 00) 같은 답',N.parseMultiGoods({commodity45A:MG+'HS CODE 4707.20 00'}),O.parseMultiGoods({commodity45A:MG+'HS CODE 4707.20 00'}));
const mg=N.parseMultiGoods({commodity45A:MG+'H.S CODE NO.: 4707.20 00'});
ok('parseMultiGoods 「H.S CODE NO.」 = HS CODE: 4707.20 00',mg.length===2&&mg[0].hscode==='HS CODE: 4707.20 00',mg);
/* (6) HS 없음 = 빈칸 (지어내지 않음) */
eq('HS 없음 = 빈칸',N.parseHSCode('COMMODITY: WASTE PAPER\nORIGIN: JAPAN\nSHIPMENT: 1 MTS'),'');
console.log(`a1_bench v0.19 unit: ${pass} PASS · ${fail} FAIL`); process.exit(fail?1:0);
