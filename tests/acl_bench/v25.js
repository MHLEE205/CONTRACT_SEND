/* acl_bench v0.25 시험 (지시서 R52 · 결정 D-34 ②) — 가짜 데이터만 · 네트워크 없음. node v25.js [html]
   D/R 様式 (좌표로 읽는 ACL · 줄 간격 11 ~ 16pt) 의 「**」 이어진 단락 — 줄 간격 기준 = 그 ACL 의 줄 간격 (최빈값 · ovPitch)
   (a) ovPitch: 모두 다른 간격 = 가장 좁은 묶음의 작은 값 · 같은 간격이 많으면 그 값 · 넓은 빈 줄 간격이 많아도 줄 간격을 잡음
   (b) D/R: 둘째 줄이 13.6pt 아래 = 이어짐 (v0.24 = 끊겨서 Description 「ACLだけ」 相違) · compareOne 으로 옛 판 (f403abf) ↔ 새 판
   (c) D/R: 진짜 다음 단락 (줄 간격 11pt 인 ACL 에서 18pt · 실제 꼴 26.4pt) = 끊김 그대로 · 남은 줄은 相違 그대로
   (d) NACCS (9pt): 18pt = 빈 줄 = 끊김 · 9pt 의 18pt 빈 줄이 더 많은 ACL 도 v0.24 와 같음 (판 비교) */
const fs=require('fs'),path=require('path'),cp=require('child_process'),FX=require('./fixtures');
const HTML=process.argv[2]||path.join(__dirname,'../../acl_bench.html'), SRC=fs.readFileSync(HTML,'utf8');
const load=src=>new Function('module',src.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined);
const ACL=load(SRC);
let OLD=null; try{ OLD=load(cp.execFileSync('git',['show','f403abf:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','ignore']})); }catch(e){}
let pass=0,fail=0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };
const item=(r,k)=>r.items.find(i=>i.key===k);

console.log('버전');
ok(/version:'0\.(?:2[56789]|30|31)'/.test(SRC)&&(SRC.match(/version:'0\.\d+'/g)||[]).length===1,'version 0.25 (1 곳)');
ok(/v0\.25 \(2026-12-10 指示書 R52/.test(SRC),'맨 위 주석 v0.25 한 줄');
ok(typeof ACL.ovPitch==='function','ovPitch 내보냄');

console.log('(a) ovPitch');
ok(ACL.ovPitch([13.7,12.7,16.0,10.9,12.8,13.2,13.6,26.4])===10.9,'(a1) 모두 다른 간격 (D/R 실제 꼴) = 가장 좁은 묶음의 작은 값 10.9');
ok(ACL.ovPitch([27.6,12.9,24.0,14.9,13.0])===12.9,'(a2) 넓은 빈 줄 간격 (24 · 27.6) 은 세지 않음 = 12.9');
ok(ACL.ovPitch([12.0,12.0,12.04,13.0,24.0,24.0,24.0])===12,'(a3) 0.1pt 로 묶어 가장 많은 값 12.0 (빈 줄 24 가 3 번이어도)');
ok(ACL.ovPitch([9,9,9,18,18,18,18,27])===9,'(a4) 9pt 줄 + 18pt 빈 줄이 더 많음 = 9');

console.log('(b) D/R · 「**」 단락 둘째 줄 13.6pt = 이어짐');
/* S/I: Consignee 가 길어서 乙仲 가 「**」 로 Description 아래에 이어 씀 (값은 가짜) */
function mk(fmt, gaps, tail){
  const c=FX.compass(1), si=c.sis[0];
  si.crcf9_consignee='TO ORDER OF SAMPLE BANK\nHO CHI MINH BRANCH, 1 SAMPLE STREET, TEL: 00-0000-0000, TAX ID NUMBER 0000 1111 2222 3333';
  const ex=ACL.expected(c), F=t=>({text:t, conf:'SURE'}), K=['shipper','consignee','notify','alsoNotify','booking','masterBl','vessel','voy','receipt','pol','pod','delivery','finalDest','hsMain','description','marks','originals','wayBill','received','freight','agentSign','shipperMail'], Fd={};
  K.forEach(k=>{ Fd[k]={text:'',conf:'SURE'}; });
  const dl=String(ex.description).split('\n').filter(l=>l.trim()).concat(['**1 SAMPLE STREET, TEL: 00-0000-0000, TAX ID','NUMBER 0000 1111 2222 3333']).concat(tail||[]);
  let y=500; const ys=dl.map((_,i)=>{ if(i) y-=gaps(i, dl); return Math.round(y*10)/10; });
  Object.assign(Fd,{shipper:F(ex.shipper),consignee:F('TO ORDER OF SAMPLE BANK\nHO CHI MINH BRANCH, **'),notify:F(ex.notify),description:{text:dl.join('\n'), ys, conf:'SURE'},marks:F(ex.marks),booking:F(ex.booking),vessel:F('SAMPLE STAR'),voy:F('101W'),receipt:F(ex.pol),pol:F(ex.pol),pod:F('CAT LAI PORT IN VIETNAM'),delivery:F('CAT LAI PORT IN VIETNAM'),originals:F('3')});
  const rows=c.containers.filter(x=>x.crcf9_container_no).map(x=>({container:x.crcf9_container_no, seal:x.crcf9_seal_no, type:'GP', size:'45', bales:x.crcf9_quantity, cargo:x.crcf9_n_w, tare:x.crcf9_t_w, measure:40, conf:'SURE'}));
  return {acl:{format:fmt, fields:Fd, rows, totals:{containers:rows.length, bales:rows.reduce((s,r)=>s+r.bales,0), weight:rows.reduce((s,r)=>s+r.cargo,0)}}, cp:c, dl};
}
/* D/R 의 줄 간격 (실제 꼴: 13.7 · 12.7 · 16.0 · 10.9 · 12.8 · 13.2 → 이어진 둘째 줄 13.6) */
const DRG=[13.7,12.7,16.0,10.9,12.8,13.2,12.4,11.8,13.1,12.6];
{ const T=mk('DR', (i,dl)=>dl[i]==='NUMBER 0000 1111 2222 3333'?13.6:DRG[i%DRG.length]);
  const p=ACL.ovParas(T.acl.fields.description.text, T.acl.fields.description.ys, null, 'DR').find(x=>x.m==='**');
  ok(p&&p.text.split('\n').length===2&&/NUMBER 0000 1111 2222 3333$/.test(p.text),'(b1) ovParas (DR): 「**」 단락 = 2 줄 (13.6pt 이어짐)',p);
  const p0=ACL.ovParas(T.acl.fields.description.text, T.acl.fields.description.ys).find(x=>x.m==='**');
  ok(p0&&p0.text.split('\n').length===1,'(b2) 양식을 안 주면 (NACCS · 그 밖) = v0.24 와 같음 (9pt × 1.5 = 13.5 → 끊김)',p0);
  const r=ACL.compareOne(T.acl, T.cp), d=item(r,'description'), c=item(r,'consignee');
  ok(d&&d.status!=='DIFF'&&!r.kinds['相違:Description:ACLだけ'],'(b3) compareOne 새 판: Description 「ACLだけ」 相違 없음',d&&[d.status,d.kind,d.detail]);
  ok(c&&c.status!=='DIFF'&&c.status!=='DROP','(b4) Consignee = 一致 · 表記差 (끝 「TAX ID NUMBER …」 까지 이어짐)',c&&[c.status,c.kind]);
  if(OLD){ const r0=OLD.compareOne(T.acl, T.cp), d0=item(r0,'description');
    ok(d0&&d0.status==='DIFF'&&r0.kinds['相違:Description:ACLだけ']===1&&/NUMBER 0000 1111 2222 3333/.test(d0.detail),'(b5) 옛 판 v0.24 (f403abf) = 「追加 NUMBER … ACLだけ」 相違 (R51 의 거짓 ✗ 재현)',d0&&[d0.status,d0.kind,d0.detail]);
    const keep=r.items.filter(i=>i.key!=='description'&&i.key!=='consignee').map(i=>[i.key,i.status,i.kind]), keep0=r0.items.filter(i=>i.key!=='description'&&i.key!=='consignee').map(i=>[i.key,i.status,i.kind]);
    ok(J(keep)===J(keep0),'(b6) 그 밖의 칸 = 옛 판과 같음'); }
  else ok(true,'(b5 · b6) git 기록 없음 — 옛 판 비교 생략'); }

console.log('(c) D/R · 진짜 다음 단락 = 끊김');
{ const T=mk('DR', (i,dl)=>dl[i]==='NUMBER 0000 1111 2222 3333'?18.0:[11.0,11.2,10.9,11.1][i%4]);
  const p=ACL.ovParas(T.acl.fields.description.text, T.acl.fields.description.ys, null, 'DR').find(x=>x.m==='**');
  ok(p&&p.text.split('\n').length===1,'(c1) 줄 간격 11pt 인 D/R 에서 18pt = 빈 줄 (11 × 1.5 = 16.5 보다 넓음) → 끊김',p);
  const r=ACL.compareOne(T.acl, T.cp);
  ok(item(r,'description').status==='DIFF'&&r.kinds['相違:Description:ACLだけ']===1,'(c2) 끊긴 뒤 남은 줄 = Description 相違 그대로 (엄격 그대로)',[item(r,'description').status,item(r,'description').kind]);
  const T2=mk('DR', (i,dl)=>dl[i]==='FREIGHT PREPAID AS ARRANGED'?26.4:dl[i]==='NUMBER 0000 1111 2222 3333'?13.6:DRG[i%DRG.length], ['FREIGHT PREPAID AS ARRANGED']);
  const p2=ACL.ovParas(T2.acl.fields.description.text, T2.acl.fields.description.ys, null, 'DR').find(x=>x.m==='**');
  ok(p2&&p2.text.split('\n').length===2&&!/FREIGHT/.test(p2.text),'(c3) 실제 꼴: 13.6pt 이어짐 · 다음 단락 「FREIGHT PREPAID AS ARRANGED」 26.4pt = 끊김',p2); }

console.log('(d) NACCS (9pt) = v0.24 와 같음');
{ const T=mk('NACCS', (i,dl)=>dl[i]==='NUMBER 0000 1111 2222 3333'?18.0:9.0);
  const p=ACL.ovParas(T.acl.fields.description.text, T.acl.fields.description.ys, null, 'NACCS').find(x=>x.m==='**');
  ok(p&&p.text.split('\n').length===1,'(d1) NACCS 18pt = 빈 줄 → 끊김',p);
  const T2=mk('NACCS', (i,dl)=>dl[i]==='NUMBER 0000 1111 2222 3333'?9.0:(i%2?18.0:9.0));
  const pp=ACL.ovParas(T2.acl.fields.description.text, T2.acl.fields.description.ys, null, 'NACCS');
  ok(pp.find(x=>x.m==='**').text.split('\n').length===2,'(d2) NACCS 9pt = 이어짐');
  if(OLD){ const a=OLD.compareOne(T.acl, T.cp), b=ACL.compareOne(T.acl, T.cp), a2=OLD.compareOne(T2.acl, T2.cp), b2=ACL.compareOne(T2.acl, T2.cp);
    ok(J(a.items)===J(b.items)&&a.verdict===b.verdict&&J(a2.items)===J(b2.items),'(d3) NACCS 결과 = 옛 판 v0.24 와 바이트 같음 (18pt 빈 줄이 많은 ACL 포함)'); }
  else ok(true,'(d3) git 기록 없음 — 생략'); }

console.log(`\nv25 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
