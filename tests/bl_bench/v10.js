/* bl_bench v0.10 · acl_bench v0.23 (지시서 THOR_44 T2) — L/C 保管所 lc_read/2 (要件付き) も lc_read/1 と同じ判定 · 가짜 L/C (TEST) */
const fs=require('fs'),path=require('path'); let pass=0,fail=0; const ok=(c,m)=>{ if(c) pass++; else { fail++; console.log('FAIL',m); } };
const H=fs.readFileSync(path.join(__dirname,'../../bl_bench.html'),'utf8'), A=fs.readFileSync(path.join(__dirname,'../../acl_bench.html'),'utf8');
const BL=new Function('module',H.match(/<script id="bl-core">([\s\S]*?)<\/script>/)[1]+';return BL;')(undefined);
ok(['0.10','0.11','0.12','0.13'].indexOf(BL.VERSION)>=0&&/version:'0\.1[0123]'/.test(H)&&/version:'0\.(?:2[3456789]|30|31)'/.test(A),'version bl 0.10 · acl 0.23 이상 (v0.24 = R24F)');
const st={schema:'lc_read/1', contract:'LRS-2699TS1', lc_no:'TESTLC0001', bl:{consignee_text:'TO THE ORDER OF SAMPLE BANK', notify_text:'SAMPLE TRADING', freight:'PREPAID'}, docs_46A:[{doc_type:'B/L', quote:'FULL SET OF CLEAN ON BOARD BILLS OF LADING MADE OUT TO THE ORDER OF SAMPLE BANK'}], conditions_47A:[], pod:{list:['TEST PORT']}, checks:[]};
const v1=BL.lcView?BL.lcView(st,''):null, v2=BL.lcView?BL.lcView(Object.assign({},st,{schema:'lc_read/2', doc_requirements:{rows:[]}}),''):null, v3=BL.lcView?BL.lcView(Object.assign({},st,{schema:'lc_read/9'}),''):null;
ok(!BL.lcView||(v1&&JSON.stringify(v1)===JSON.stringify(v2)&&v3===null),'lcView: lc_read/2 = lc_read/1 と同じ · 知らない形 = null');
ok(/!\/\^lc_read\\\/\[12\]\$\/\.test\(j\.schema/.test(H)&&/!\/\^lc_read\\\/\[12\]\$\/\.test\(j\.schema/.test(A),'試験画面の読み込み = lc_read/1 · /2');
console.log((fail?'FAIL':'PASS')+' v10 — pass '+pass+' fail '+fail); process.exit(fail?1:0);
