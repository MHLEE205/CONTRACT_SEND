/* acl_bench 시험 — 「실제 값 금지 목록」 = 해시만 (R60 · 결정 #57 ④ · 절대 규칙 6) · node real_hash.js
   목록 = [길이, 굴림 해시 12 bit (먼저 거르기), sha16] — sha16 = sha256("REAL:"+값) 앞 16 자 (릴레이 push 검사 real_values 와 같은 함수) · 값 자체는 이 레포에 없음
   옛 목록 (v0.3 ~ v0.28 · 값을 쪼개 적음) = git a09478d 의 tests/acl_bench/run_all.js 에만 (기록 다시 쓰기 0) — 이 시험이 거기서 꺼내 「옛 값을 그대로 잡음」 을 확인 (값 출력 0)
   ✦ Powered by LEENAI Automation System */
const crypto=require('crypto');
const LIST=[[14,860,"67351f0b38b9fe0a"],[10,1595,"5c8745d467fe2925"],[12,1293,"24544fc9115e367a"],[8,201,"293734052375ceaa"],[6,971,"8d8d02142bf6ac76"],[10,2635,"34b137a588d663a4"],[11,3474,"f88d6ef54a5aeba7"],[13,3060,"1f9490a0c98e1cdb"],[11,16,"a3bf23f77b544b61"],[10,968,"1317b320cf64f176"],[13,844,"8c31f850352f09fc"],[8,2547,"425a6d54da3c6141"],[11,2427,"05c5d1528df851e1"],[11,1803,"2fa7ca57f78ba1b3"],[11,3465,"a93ddfb408650f27"],[11,298,"83688996c1fda41a"],[10,3071,"21ed079973e49058"],[9,3568,"a772f078b11a8c95"],[8,42,"844d1b191c5d8888"],[9,1978,"6298353407d6db9e"],[13,32,"77ac6d3549ef26f0"],[13,1751,"c7d5f5a830d51372"],[13,955,"fa145386f4298578"],[10,2772,"f00f2731c2b20ae4"],[11,2508,"6c97c11e4281e42d"],[10,951,"c00a3478f59e8396"],[11,2070,"0164bb4c88bfa1fd"],[11,1848,"bcc30847c647e585"],[12,3318,"6697098d821b3ab3"],[14,2805,"22c6fcfe6fcdfea1"],[10,269,"9832718ead136ba7"],[15,708,"783252a10bfd5f40"],[8,3453,"9532079ade338c32"],[9,3615,"c9477100a99f9572"],[7,132,"ea414025e23337ff"],[4,170,"263c014947daa2aa"],[6,754,"22851dd3f8a5eff8"],[10,402,"9e095cc755905faf"],[10,2183,"8f1b968fbc7e3bfb"],[5,1035,"8ca6d2b225ea7189"],[11,2511,"b0006371f9502aaa"],[9,1849,"14cf15f585445517"],[9,705,"26d3fee64743f19a"],[8,1524,"eec25d809c812e45"],[9,2998,"17620a2c231160f2"],[10,2464,"4dc634b94883a846"],[9,747,"032386a8bd542ce7"],[11,1949,"d8f79ad7c3bed989"],[11,3732,"f0340368dc51e9ca"],[9,2006,"375ef8b061f9d360"],[7,2442,"d11e4130d1960dfd"],[13,3810,"f9d88b5249a6aa8a"],[11,1678,"e506887992457a48"],[12,3165,"453b28c7f5d47a9c"],[10,3966,"b9a891d7ceaf49f3"],[10,1315,"0e626faecaba3a03"],[12,1994,"5e761bca5f207e81"],[10,2554,"45fc4070194a798b"],[13,3307,"752091bebe7cbccc"],[12,2760,"f54c12e837226e9b"],[12,73,"4d3193f70da04cd7"],[13,2750,"6ce6cc05c06b074c"],[13,3597,"cc797752bf8dc6df"],[5,2050,"613327ae1fcd7ce3"],[7,3132,"2fd69b077b5a23b2"],[7,886,"e219afdab5809133"],[7,1443,"38919068a3ab9625"],[13,1223,"a3b796705726a3f3"],[11,3192,"2cb31315e9160d60"],[9,3640,"fb63aa616d84a504"],[12,2063,"2520edf04290c238"],[13,568,"fda1156b7973c120"],[8,145,"965b0e294c39b0a7"],[9,2424,"b35a7a53abf1cc8f"],[9,2546,"6f3bb9c55e83170d"],[7,493,"651312387813d9fa"],[23,1527,"1e26b7763792ab3a"],[5,3212,"da897967ebd01274"],[7,2726,"f7c76ad8cd167fb7"],[5,2980,"f1291c9c9bfd2bf3"],[4,2375,"608574aa95e8a579"],[4,2922,"08947fc1ef5695bf"],[5,1807,"0389c1b9524de32b"],[4,3113,"cc811c99e2b6c57f"],[5,3569,"e139204f854437a5"],[6,2359,"35a0c113fb789530"],[13,1657,"c990b177a689df42"],[10,3601,"dada1491a76557a5"],[10,2377,"324af784d679fa41"],[15,20,"5b7beb1286abd964"],[10,3397,"9a45dfe673de4696"],[15,2368,"65107e374aeeb242"]];
const sha16=v=>crypto.createHash('sha256').update('REAL:'+v,'utf8').digest('hex').slice(0,16);
const B=131, P={}; const powOf=L=>{ if(P[L]==null){ let p=1; for(let i=0;i<L-1;i++) p=Math.imul(p,B)>>>0; P[L]=p; } return P[L]; }; LIST.forEach(([L])=>powOf(L));
const roll=s=>{ let h=0; for(let i=0;i<s.length;i++) h=(Math.imul(h,B)+s.charCodeAt(i))>>>0; return h>>>20; };
/* R69 (決定 #58 D-39 ②): 다른 시험의 금지 목록도 같은 함수 — entry(값) = [길이, 12 bit, sha16] (목록 만들 때만 · 값은 파일에 두지 않음) · scanWith(글, 목록) */
const entry=v=>[String(v).length, roll(String(v)), sha16(String(v))];
function scan(text){ return scanWith(text, LIST); }
/* 글 안에 목록 값이 있으면 그 sha16 (겹침 없이 1 번씩) — 값은 돌려주지 않음 */
function scanWith(text, LIST){ const t=String(text||''), out=new Set(), byL={};
  LIST.forEach(([L,b,h])=>{ (byL[L]=byL[L]||{b:new Set(), h:new Set()}); byL[L].b.add(b); byL[L].h.add(h); });
  for(const L of Object.keys(byL).map(Number)){ if(t.length<L) continue; const G=byL[L], p=powOf(L); let h=0;
    for(let i=0;i<L;i++) h=(Math.imul(h,B)+t.charCodeAt(i))>>>0;
    for(let i=0;;i++){ if(G.b.has(h>>>20)){ const s=sha16(t.substr(i,L)); if(G.h.has(s)) out.add(s); }
      if(i+L>=t.length) break; h=(Math.imul((h-Math.imul(t.charCodeAt(i),p))>>>0,B)+t.charCodeAt(i+L))>>>0; } }
  return [...out]; }
module.exports={LIST, scan, scanWith, entry, sha16, roll};
if(require.main===module){ const fs=require('fs'),path=require('path'),cp=require('child_process');
  let pass=0,fail=0; const ok=(c,m,info)=>{ if(c) pass++; else { fail++; console.log('FAIL',m,info===undefined?'':JSON.stringify(info)); } };
  ok(LIST.length===92&&LIST.every(x=>x.length===3&&/^[0-9a-f]{16}$/.test(x[2])&&x[1]>=0&&x[1]<4096),'목록 92 (옛 목록 93 줄 · 같은 값 1 겹침) · [길이, 12 bit, sha16] 꼴');
  ok(new Set(LIST.map(x=>x[2])).size===92,'sha16 겹침 0');
  let old=null; try{ const s=cp.execFileSync('git',['-C',path.join(__dirname,'../..'),'show','a09478d:tests/acl_bench/run_all.js'],{maxBuffer:1<<26}).toString(); old=(new Function('return '+s.match(/const REAL=(\[[\s\S]*?\]);\n/)[1]))(); }catch(e){ old=null; }
  ok(Array.isArray(old)&&old.length===93,'옛 목록 (git a09478d) 꺼냄 · 93');
  if(old){ ok(old.every(v=>LIST.some(x=>x[0]===v.length&&x[2]===sha16(v))),'옛 값 93 = 목록의 해시와 하나씩 맞음');
    const miss=old.filter(v=>scan('앞 글 '+v+' 뒤 글').length!==1); ok(miss.length===0,'옛 값 하나씩 글 가운데 넣음 = 모두 잡음 (93)',{miss:miss.length});
    ok(old.filter(v=>scan(v).length===1).length===93,'글 = 값만 (앞뒤 0) = 모두 잡음');
    ok(scan(old.join(' | ')).length===92,'한 글에 93 줄 = 92 가지 (같은 값 1)');
    ok(old.filter(v=>scan('x'+v+'y').length===1).length===93,'단어 안에 붙어도 잡음 (옛 indexOf 와 같음)');
    const me=fs.readFileSync(__filename,'utf8')+fs.readFileSync(path.join(__dirname,'run_all.js'),'utf8'); ok(old.every(v=>me.indexOf(v)<0),'real_hash.js · run_all.js 에 옛 값 0 (값 자체 없음)');
    const outTxt=JSON.stringify(scan(old.join(' '))); ok(old.every(v=>outTxt.indexOf(v)<0),'scan 결과 = sha16 만 (값 출력 0)'); }
  ok(scan('TSTU1234567 XTRU7654321 TEST SHIPPER CO example.test 00000000-0000-4000-8000-000000000001 LEENAI').length===0,'가짜 꼴 = 안 잡음');
  ok(scan('').length===0&&scan('ab').length===0,'빈 글 · 짧은 글 = 0');
  { const t=Date.now(); scan('A'.repeat(900000)+'\n'+'あ'.repeat(10000)); ok(Date.now()-t<5000,'90 만 자 = 5 초 안',Date.now()-t); }
  /* R69 (決定 #58 D-39 ②): a1_bench · bl_bench の 금지 목록도 해시 — 옛 목록 (git 8d5de92 · 값을 쪼개 적음) 의 값을 새 해시 목록이 모두 잡음 (값 출력 0) */
  { const root=path.join(__dirname,'../..'), gs=(f,re)=>{ try{ const t=cp.execFileSync('git',['-C',root,'show','8d5de92:'+f],{maxBuffer:1<<26}).toString('utf8'); const m=t.match(re); return m?(new Function('return '+m[1]))():null; }catch(e){ return null; } };
    const cur=(f,re)=>{ const m=fs.readFileSync(path.join(root,f),'utf8').match(re); return m?JSON.parse(m[1]):null; };
    const sets=[['a1 NPWP','tests/a1_bench/run_all.js',/const bad=(\[[^\]]*\])/,/bad=(\[\[[^;]*?\]\]), hits/,false],['a1 legacy','tests/a1_bench/run_all.js',/const real=(\[[^\]]*\]);/,/const real=(\[\[[^;]*?\]\]);/,false],['bl 실명','tests/bl_bench/check.js',/const REAL=(\[[^\]]*\]);/,/const REAL=(\[\[[^;]*?\]\]);/,true]];
    sets.forEach(([nm,f,reOld,reNew,upper])=>{ const old=gs(f,reOld), L=cur(f,reNew);
      ok(Array.isArray(old)&&old.length>0&&Array.isArray(L)&&L.length===old.length,nm+' 옛 목록 (git 8d5de92) 꺼냄 · 해시 목록 같은 수',[old&&old.length,L&&L.length]);
      if(!old||!L) return; const vs=old.map(v=>upper?v.toUpperCase():v);
      ok(vs.every(v=>scanWith('앞 '+v+' 뒤',L).length===1),nm+' 옛 값 하나씩 글 가운데 = 모두 잡음 ('+vs.length+')');
      ok(vs.every(v=>scanWith('x'+v+'y',L).length===1),nm+' 단어 안에 붙어도 잡음 (옛 indexOf 와 같음)');
      const txt=fs.readFileSync(path.join(root,f),'utf8'); ok(vs.every(v=>txt.indexOf(v)<0&&(!upper||txt.toUpperCase().indexOf(v)<0||scanWith(txt.toUpperCase(),L).length===0)),nm+' 시험 파일에 값 자체 0');
      ok(scanWith('TEST SHIPPER CO SAMPLE BUYER example.test TSTU1234567',L).length===0,nm+' 가짜 꼴 = 안 잡음'); }); }
  console.log('realhash pass '+pass+' fail '+fail); process.exit(fail?1:0); }
