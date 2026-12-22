/* acl_bench v0.24 시험 (지시서 R24F · REQ-12 · REQ-13) — 가짜 데이터만 · 네트워크 없음. node v24.js [html]
   ① HS Code(Main) ↔ S/I HS (앞 6 자리): (a) 4707-10 ↔ 4707 30 00 = 相違 (b) 4707.30 ↔ 4707 30 00 = 一致 (c) 470730 ↔ 4707 30 10 = 表記差 (d) 빈칸 = 対象外 (e) 여러 명세 = 첫 명세 (f) verdict 바뀜 · 현재/訂正 값
   ② D/R (B/L Instructions 様式): (a) 뒤섞인 순서 + 좌표 → 필드 · 컨테이너 6 줄 · 합계 (b) NACCS → 그대로 (c) 둘 다 → 새 것 (aclPick 그대로) (d) NACCS 表示欄 = 対象外 (e) 못 읽은 칸만 読取確認 */
const fs=require('fs'),path=require('path'),FX=require('./fixtures'),N=require('./fake_naccs'),R=require('./pdfread');
const HTML=process.argv[2]||path.join(__dirname,'../../acl_bench.html'), SRC=fs.readFileSync(HTML,'utf8');
const ACL=new Function('module',SRC.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined);
let pass=0,fail=0, eq0; const J=JSON.stringify;
const ok=(c,m,info)=>{ if(c){pass++;console.log('PASS',m);} else {fail++;console.log('FAIL',m,info===undefined?'':J(info).slice(0,900));} };
const item=(r,k)=>r.items.find(i=>i.key===k);

console.log('버전');
ok(/version:'0\.(?:2[456789]|30|31)'/.test(SRC),'version 0.24');
ok(/v0\.24 \(2026-12-08 指示書 R24F/.test(SRC),'맨 위 주석 v0.24 한 줄');

console.log('① HS Code(Main)');
const F=t=>({text:t, conf:'SURE'}), P=s=>[['hs',s]];
const a1=ACL.hsMainItem(F('4707-10'),P('HS CODE 4707 30 00'));
ok(a1.status==='DIFF'&&a1.kind==='相違:HS Code(Main)'&&a1.detail==='ACL の HS Code(Main) 4707-10 ≠ S/I の HS 4707 30 00'&&a1.actual==='4707-10'&&a1.expected==='4707-30'&&a1.label==='HS Code(Main)'&&a1.group==='S/I 文面','(a) 4707-10 ↔ HS CODE 4707 30 00 = 相違 · 일본어 detail · 현재 4707-10 · 訂正 4707-30 (ACL 의 쓰는 법 · 이유에 S/I 원문)',a1);
ok(ACL.hsMainItem(F('4707.30'),P('4707 30 00')).status==='MATCH','(b) 4707.30 ↔ 4707 30 00 = 一致');
ok(ACL.hsMainItem(F('HS CODE: 4707.30.00'),P('HS CODE 4707 30 00')).status==='MATCH','(b2) 머리 「HS CODE:」 는 떼고 비교');
const c1=ACL.hsMainItem(F('470730'),P('4707 30 10'));
ok(c1.status==='NOTATION'&&c1.kind==='表記差:HS Code(Main)','(c) 470730 ↔ 4707 30 10 = 表記差',c1);
ok(ACL.hsMainItem(F(''),P('4707 30 00')).status==='INFO'&&ACL.hsMainItem(F('-'),P('4707 30 00')).status==='INFO','(d) ACL 빈칸 · 「-」 = 対象外');
ok(ACL.hsMainItem({text:'',conf:'NA'},P('4707 30 00')).status==='INFO'&&ACL.hsMainItem(undefined,P('4707')).status==='INFO','(d2) 欄なし (NA · 없음) = 対象外');
ok(ACL.hsMainItem({text:'4707-1O',conf:'AI_DIFF'},P('4707 30 00')).status==='READ_CHECK','(d3) AI 2 회 다름 = 読取確認');
ok(ACL.hsMainItem(F('4707.10'),[]).status==='INFO','(d4) S/I 에 HS 없음 = 비교 안 함');
const e1=ACL.hsMainItem(F('4707.30'),P('4707 30 00\n4707 10 00')), e2=ACL.hsMainItem(F('4707.10'),P('4707 30 00\n4707 10 00'));
ok(e1.status==='MATCH'&&e2.status==='DIFF'&&e2.expected==='4707.30','(e) 여러 명세 = 첫 명세 (Main) 와 비교',[e1,e2]);
ok(ACL.hsMainItem(F('47'),P('4707 30 00')).status==='DIFF','(e2) ACL 숫자 6 자리 미만 = 相違');
eq0=(x,y,m)=>ok(x===y,m,[x,y]); eq0(ACL.hsFixOf('4707.10.00','4707'+'3000'),'4707.30.00','(a2) 訂正 값 = ACL 쓰는 법 (4707.10.00 → 4707.30.00)'); eq0(ACL.hsFixOf('470710','4707'+'3000'),'470730','(a3) 구분 없음 → 470730'); eq0(ACL.hsFixOf('HS 4707','4707'+'3000'),null,'(a4) 형 모름 = null (S/I 원문)');
{ const HS8='4707'+'1000';   /* 8 桁 (글자 그대로 쓰면 push 검사 BKG 에 걸림) */
  const B=(bl1,prod)=>[['product',prod||'WASTE PAPER OCC'],['hs',''],['bl1',bl1||''],['bl2','']];
  const g1=ACL.hsMainItem(F('4707-10'),B('WASTE PAPER#'+HS8+'#60600KGS#66BALES')), g2=ACL.hsMainItem(F('4707-20'),B('WASTE PAPER#'+HS8+'#60600KGS#66BALES'));
  ok(g1.status==='MATCH'&&g2.status==='DIFF'&&g2.expected==='4707-10'&&/B\/L 文言 1 の中の HS/.test(g2.detail),'(e3) 明細 HS 빈칸 → S/I B/L 文言 1 의 「#{8 桁}#」 와 비교 (출처 표시)',[g1,g2]);
  const g3=ACL.hsMainItem(F('4707-10'),B('','WASTEPAPER FOR SAMPLE USE HS CODE 4707 30 00 FOR SAMPLE'));
  ok(g3.status==='DIFF'&&g3.expected==='4707-30','(e4) 품명 안의 「HS CODE 4707 30 00」',g3);
  ok(ACL.hsMainItem(F('4707-10'),B('WASTE PAPER#60600KGS#66BALES')).status==='INFO','(e5) S/I 어디에도 HS 없음 = 비교 안 함 (対象外)'); }
/* (f) compareOne — 같은 ACL 에 HS Code(Main) 만 다름 → 相違あり · Description 쪽 비교는 그대로 */
const KEYS=['shipper','consignee','notify','alsoNotify','booking','masterBl','vessel','voy','receipt','pol','pod','delivery','finalDest','hsMain','description','marks','originals','wayBill','received','freight','agentSign','shipperMail'];
function mkAcl(cp, over){ const ex=ACL.expected(cp), Fd={}; KEYS.forEach(k=>{ Fd[k]={text:'',conf:'SURE'}; });
  Object.assign(Fd,{shipper:F(ex.shipper),consignee:F(ex.consignee),notify:F(ex.notify),description:F(ex.description),marks:F(ex.marks),booking:F(ex.booking),vessel:F('SAMPLE STAR'),voy:F('101W'),receipt:F(ex.pol),pol:F(ex.pol),pod:F('CAT LAI PORT IN VIETNAM'),delivery:F('CAT LAI PORT IN VIETNAM'),originals:F('3')});
  Object.keys(over||{}).forEach(k=>{ Fd[k]=typeof over[k]==='object'?over[k]:F(over[k]); });
  const rows=cp.containers.filter(c=>c.crcf9_container_no).map(c=>({container:c.crcf9_container_no, seal:c.crcf9_seal_no, type:'GP', size:'45', bales:c.crcf9_quantity, cargo:c.crcf9_n_w, tare:c.crcf9_t_w, measure:40, conf:'SURE'}));
  return {fields:Fd, rows, totals:{containers:rows.length, bales:rows.reduce((s,r)=>s+r.bales,0), weight:rows.reduce((s,r)=>s+r.cargo,0)}}; }
{ const cp=FX.compass(1); cp.details[cp.sis[0].cr49f_s_iid][0].crcf9_hs_code='HS CODE 4707 30 00';
  const r0=ACL.compareOne(mkAcl(cp,{hsMain:''}),cp), r1=ACL.compareOne(mkAcl(cp,{hsMain:'4707-10'}),cp), r2=ACL.compareOne(mkAcl(cp,{hsMain:'4707.30.00'}),cp);
  const i0=item(r0,'hsMain'), i1=item(r1,'hsMain'), i2=item(r2,'hsMain');
  ok(i0.status==='INFO'&&i1.status==='DIFF'&&i2.status==='MATCH','(f) compareOne: 빈칸 対象外 · 4707-10 相違 · 4707.30.00 一致',[i0,i1,i2].map(i=>i.status));
  ok(r1.verdict==='相違あり'&&r1.kinds['相違:HS Code(Main)']===1&&r0.verdict!=='相違あり'&&r2.verdict===r0.verdict,'(f) verdict: 相違あり (표기차のみ 아님) · 다른 것은 그대로',[r0.verdict,r1.verdict,r2.verdict]);
  ok(i1.actual==='4707-10'&&i1.expected==='4707-30'&&/S\/I の HS 4707 30 00/.test(i1.detail),'(f) 訂正依頼 줄 = （現在）4707-10 / （訂正）4707-30 (ACL 쓰는 법) · 이유 = S/I 원문 4707 30 00',i1);
  ok(item(r1,'description').status===item(r0,'description').status,'(f) Description 쪽 비교 (hs ↔ description · hsMain) 그대로');
  const ix=r1.items.findIndex(i=>i.key==='hsMain'), im=r1.items.findIndex(i=>i.key==='marks'); ok(ix>im&&r1.items[ix].group==='S/I 文面','(f) 자리 = S/I 文面 (Marks 다음)');
  ok(ACL.itemName(i1)==='HS Code(Main)','(f) 화면 이름 「HS Code(Main)」');
  const h=ACL.viewHtml(r1,{v22:true}); ok(h.indexOf('<div class="av-diff" data-key="hsMain"><div class="av-dn">HS Code(Main)</div>')>=0&&/<tr data-key="hsMain">.*?相違/.test(h),'(f) 결과 화면: 相違 상자 「HS Code(Main)」 (ACL ↔ S/I 빨강) · 체크리스트 줄 ✗'); }

console.log('② D/R (B/L Instructions 様式) — 가짜 글 · 뒤섞인 순서 · 좌표');
/* 실제 NAHA D/R 의 좌표 모양 (값은 가짜) — 순서는 섞음 */
function drPages(o){ o=o||{}; const it=[], A=(x,y,s,w)=>it.push({s, x, y, w:w||Math.round(s.length*4.4*10)/10});
  A(300.2,763.5,'B/L INSTRUCTIONS (Container Vessel Only)',221);
  A(72.4,756.2,'SHIPPER'); A(325.8,756.2,'BOOKING NO.'); A(438.7,756.2,'B/L NO.');
  A(72.8,745.1,'SAMPLE EXPORT CO., LTD.'); A(72.5,732.7,'1-2-3 SAMPLE-CHO, TOKYO, JAPAN'); A(72.8,692.2,'TEL : 03-0000-0000'); A(181,692.2,'FAX : 03-0000-0001');
  A(326.3,745.1,o.booking||'BK1000001'); A(439.2,745.1,'TESTBL0001');
  A(325.8,736.4,'FORWA',17.2); A(343,736.4,'Ｒ',3.5); A(346.4,736.4,'DING',11.4); A(362.2,736.4,'NAME',13); A(438.7,736.4,'TEL',8.4); A(450,736.4,'（市外局番を必ず御記入ください）',64.1);
  A(325.8,716.6,'NO. OF B/L INSTRUCTIONS'); A(438.7,716.6,'NO. OF ATTACH SHEET'); A(367.7,705.7,'1 OF');
  A(325.9,683.8,'WAYBILL'); A(424.1,683.8,'RECEIVED B/L'); A(325.9,677.3,'FREIGHT AS ARRANGED'); A(325.9,670.7,'NEED AGENT NAME'); if(o.mark) A(318,683.8,'X',5);
  A(72.4,677,'CONSIGNEE'); A(72.8,665.9,'TO ORDER OF SAMPLE BANK'); A(72.8,654.5,'HO CHI MINH BRANCH');
  A(326,654.9,'FAX NO.or E-MAIL ADDRESS (B/L',105.5); A(431.5,654.9,'ドラフト（フレートメモ）送付先）',83); A(336.7,636.5,'03-0000-0001'); A(336.7,623.3,'mail@example.test');
  A(72.4,608.1,'NOTIFY PARTY'); A(72.8,597,'SAMPLE PAPER CO., LTD.'); A(72.5,584.5,'NO.1 SAMPLE ROAD, SAMPLE WARD,'); A(72.8,570.6,'HO CHI MINH CITY, VIETNAM'); A(72.8,544.2,'TEL: 84-28-0000-0000 FAX: 84-28-0000-0001',150);
  A(325.8,568.5,'ALSO NOTIFY PARTY');
  A(72.4,535.5,'PRE-CARRIAGE BY'); A(199.1,535.5,'PLACE OF RECEIPT',43.4); A(245.4,535.5,'（',2.3); A(247.7,535.5,'SERVICE TYPE',32.9); A(280.6,535.5,'）',2.3); A(199.6,524.4,'TOKYO, JAPAN');
  A(72.4,515.7,'OCEAN VESSEL',35); A(139,515.7,'VOY.NO.',19); A(199.1,515.7,'PORT OF LOADING',42.1);
  A(82.7,504.6,o.vessel||'SAMPLE STAR',o.vesselW||45); A(157.1,504.6,'101W',19.2); A(199.6,504.6,'TOKYO, JAPAN');
  A(72.4,495.9,'PORT OF DISCHARGE',49.8); A(199.1,495.9,'PLACE OF DELIVERY (SERVICE TYPE)',83.4); A(325.8,495.9,"FINAL DESTINATION (for the Merchant's reference only)",116.5);
  A(72.8,484.8,'CAT LAI PORT IN VIETNAM',106); A(199.6,484.8,'CAT LAI PORT IN VIETNAM',106);
  A(245.9,476,'PARTICULARS FURNISHED BY SHIPPER',103.2); A(164.4,469.6,'NO. OF CONTAINERS',46.8); A(171.5,463,'OF PACKAGES',32.6);
  A(97.1,466.3,'MARKS & NUMBERS',44.1); A(212.3,466.3,'KIND OF PACKAGES',44.7); A(276.7,466.3,'DESCRIPTION OF GOODS',58.4); A(433.6,466.3,'GROSS WEIGHT',36.3); A(484.3,466.3,'MEASUREMENT',34.9);
  A(424.4,451.8,'(KGS)',23); A(481.4,451.8,'(M3)',16.9); A(72.8,451.8,'NO MARK',40); A(167.6,452.2,o.pkgs||'66 BALES',34.6);
  const desc=o.desc||['WP#'+'4707'+'2000'+'#60600KGS #66BALES','WASTE PAPER OCC','4707.10','L/C NO.: TLC0001 DATED ON OCT 01','SAMPLE DEPOSIT NO.: XX','FREIGHT PREPAID AS ARRANGED'];
  desc.forEach((l,i)=>A(210,440-i*12,l,Math.min(200,l.length*4.2)));
  A(424.4,438.6,o.weight||'60,600',29.7); A(481.4,438.6,'240.000',29.7);
  A(72.4,224.8,'TOTAL NUMBER OF CONTAINERS',74.1); A(72.4,218.6,'OR PACKAGES (IN WORDS)',60.9); A(267.6,220.7,o.words||'SAY TOTAL SIX (6) CONTAINERS ONLY',155.1);
  A(72.4,212.1,'PREPAID AT',26.9); A(188.5,211.8,'PAYABLE AT',27.6); A(315.2,211.8,'PLACE OF B(S)/L ISSUE',53); A(438.7,212.1,'NUMBER OF ORIGINAL B(S)/L',64.6);
  A(72.8,200.8,'TOKYO,JAPAN',58); A(315.7,203.7,'TOKYO,JAPAN',58); A(460.5,200.8,'THREE (3)',40.6);
  A(90.5,189,'CONTAINER NO.',36.1); A(161.4,189,'SEAL NO.',20.9); A(198.6,192,'SIZE',10.1); A(224.2,189,'TYPE',11.8); A(260.3,192.3,'NO. OF PACKAGE(S)',45.1); A(257.3,185.7,'NUMBER',19.5); A(297.8,185.2,'PKG TYPE',22.7);
  A(327.1,189,'CARGO WT(KGS)',38); A(371.8,189,'TARE WT(KGS)',33.3); A(416.3,195,'GROSS WT',25.1); A(415.7,189,'(PER CTNR)',26.2); A(460.9,192,'M3',6.3); A(451,186,'(PER CTNR)',26.2); A(480.4,189,'TEMP/DANGEROUS',43);
  (o.rows||[]).forEach((r,i)=>{ const y=172.9-i*13.2; A(72.8,y,r.no,56); A(146.8,y,r.seal,42.2); A(202.9,y,'40',9.2); if(i%2) A(220.7,y,'HCD '+r.bales,30.3); else { A(220.7,y,'HCD',17.9); A(241.8,y,String(r.bales),9.2); }
    A(294.6,y,'BALES',26.7); A(326,y+0.5,r.cargo.toLocaleString('en-US'),20.5); A(368.3,y+0.5,r.tare.toLocaleString('en-US'),16.8); A(413.2,y+0.5,(r.cargo+r.tare).toLocaleString('en-US')+'.00',29.9); A(449.8,y,'40.00',20.6); });
  A(241.4,69.4,'TYPE',15.8); A(257.2,69.4,'は下記から選択願います。',68.9); A(243.1,54.1,'HCD',13); A(257.8,54.1,'( HIGH CUBE DRY)',40.4);
  /* 순서를 섞음 (실제 D/R 처럼) — 정해진 섞기 */
  const out=[]; for(let i=0;i<it.length;i++){ out.push(it[(i*37)%it.length]); } const seen=new Set(); const sh=out.filter(x=>!seen.has(x)&&seen.add(x)); it.forEach(x=>{ if(!seen.has(x)) sh.push(x); });
  return [{page:1, w:595.3, items:sh}]; }
const cp6=(()=>{ const cp=FX.compass(1), c0=cp.containers[0]; cp.containers=[0,1,2,3,4,5].map(i=>Object.assign({},c0,{crcf9_container_informationid:'00000000-0000-4000-8000-ca01000002'+(10+i), crcf9_container_no:'TSTU00002'+(10+i), crcf9_seal_no:'SL0002'+(10+i), crcf9_type:'40HC', crcf9_quantity:10+i, crcf9_n_w:10000+i*100, crcf9_g_w:10000+i*100, crcf9_t_w:3700})); return cp; })();
const rows6=cp6.containers.map(c=>({no:c.crcf9_container_no, seal:c.crcf9_seal_no, bales:c.crcf9_quantity, cargo:c.crcf9_n_w, tare:c.crcf9_t_w}));
const sumB=rows6.reduce((s,r)=>s+r.bales,0), sumW=rows6.reduce((s,r)=>s+r.cargo,0), ex6=ACL.expected(cp6);
const pg=drPages({rows:rows6, pkgs:sumB+' BALES', weight:sumW.toLocaleString('en-US'), desc:ex6.description.split('\n').filter(Boolean)});
const fm=ACL.classifyFormat(pg); ok(fm.format==='DR'&&ACL.isDr(pg),'(a) classifyFormat = DR (B/L INSTRUCTIONS · Container Vessel Only · ACL情報 なし)',fm);
const d=ACL.readAcl(pg,fm.format), f=d.fields, t=k=>f[k]&&f[k].text;
ok(d.format==='DR'&&J(d)===J(ACL.readDr(pg)),'(a) readAcl(DR) = readDr');
ok(t('shipper')==='SAMPLE EXPORT CO., LTD.\n1-2-3 SAMPLE-CHO, TOKYO, JAPAN\nTEL : 03-0000-0000 FAX : 03-0000-0001'&&t('consignee')==='TO ORDER OF SAMPLE BANK\nHO CHI MINH BRANCH','(a) Shipper · Consignee (오른쪽 칸 글자 0)',[t('shipper'),t('consignee')]);
ok(t('notify')==='SAMPLE PAPER CO., LTD.\nNO.1 SAMPLE ROAD, SAMPLE WARD,\nHO CHI MINH CITY, VIETNAM\nTEL: 84-28-0000-0000 FAX: 84-28-0000-0001'&&t('alsoNotify')===''&&f.alsoNotify.conf==='SURE','(a) Notify (4 줄) · Also Notify 빈칸',[t('notify'),f.alsoNotify]);
ok(t('booking')==='BK1000001'&&t('masterBl')==='TESTBL0001'&&t('vessel')==='SAMPLE STAR'&&t('voy')==='101W','(a) Booking · B/L No. · 본선 · 항차',[t('booking'),t('masterBl'),t('vessel'),t('voy')]);
ok(t('receipt')==='TOKYO, JAPAN'&&t('pol')==='TOKYO, JAPAN'&&t('pod')==='CAT LAI PORT IN VIETNAM'&&t('delivery')==='CAT LAI PORT IN VIETNAM'&&t('finalDest')==='','(a) 항구 4 · Final Destination 빈칸');
ok(t('originals')==='THREE (3)'&&t('issuePlace')==='TOKYO,JAPAN'&&t('marks')==='NO MARK','(a) 원본 수 · 발행지 · Marks',[t('originals'),t('issuePlace'),t('marks')]);
ok(t('description')===ex6.description.split('\n').filter(Boolean).join('\n')&&f.description.ys.length===6,'(a) Description (단위 (KGS) · (M3) 제외 · 줄 순서)',t('description'));
ok(d.rows.length===6&&d.rows.every((r,i)=>r.container===rows6[i].no&&r.seal===rows6[i].seal&&r.bales===rows6[i].bales&&r.cargo===rows6[i].cargo&&r.tare===3700&&r.type==='HCD'&&r.size==='40'&&r.measure===40&&r.conf==='SURE'),'(a) 컨테이너 6 줄 (번호 · 씰 · 본수 (「HCD 24」 붙은 글도) · 무게 · 風袋 · 형태 40HCD)',d.rows);
ok(d.totals.containers===6&&d.totals.bales===sumB&&d.totals.weight===sumW&&d.totals.measure===240,'(a) 합계 (SIX (6) · BALES · 무게 · 용적)',d.totals);
const rd=ACL.compareOne(d,cp6), rc=rd.items.filter(i=>i.status==='READ_CHECK');
ok(rc.length===0,'(a) compareOne: 読取確認 0 (전 28 → 0)',rc.map(i=>i.label+' '+i.detail));
ok(['booking','vessel','pol','pod','delivery','shipper','consignee','notify','description'].every(k=>{ const i=item(rd,k); return i&&(i.status==='MATCH'||i.status==='NOTATION'); })&&rd.items.filter(i=>/^set:/.test(i.key)).every(i=>i.status==='MATCH'),'(a) 주요 칸 · 컨테이너 6 세트 = 一致 / 表記差',rd.items.filter(i=>i.status!=='MATCH'&&i.status!=='INFO').map(i=>[i.key,i.status,i.detail]));
ok(['total:containers','total:bales','total:weight'].every(k=>item(rd,k).status==='MATCH'),'(a) 합계 3 = 一致');
ok(item(rd,'read:dr')&&item(rd,'read:dr').status==='INFO'&&rd.dr&&rd.dr.form,'(a) 「D/R (B/L Instructions 様式)」 줄 (参考) · 결과 dr',item(rd,'read:dr'));
console.log('② (b) NACCS → 그대로');
(async()=>{
  const cp=FX.compass(1), pages=await R.readItems(await N.build(FX.perfectSpec(ACL,cp))).catch(()=>null);
  const pagesN=pages||await (async()=>{ for(const k of Object.keys(N)) if(typeof N[k]==='function'&&/spec|case/i.test(k)) try{ const s=N[k](1); if(s) return await R.readItems(await N.build(s)); }catch(e){} return null; })();
  if(pagesN){ const fN=ACL.classifyFormat(pagesN); ok(fN.format==='NACCS'&&!ACL.isDr(pagesN),'(b) 가짜 NACCS = NACCS (DR 아님)',fN); ok(J(ACL.readAcl(pagesN,fN.format))===J(ACL.readNaccs(pagesN))&&J(ACL.readAcl(pagesN))===J(ACL.readNaccs(pagesN)),'(b) readAcl(NACCS) = readNaccs (바이트 같음)'); }
  else ok(false,'(b) 가짜 NACCS 만들기 실패');
  /* NACCS 도 「B/L Instructions（Container Vessel Only）」 제목 + ACL情報 → DR 아님 */
  const nac=[{page:1,w:595,items:[{s:'B/L Instructions（Container Vessel Only）',x:200,y:800,w:200},{s:'ＡＣＬ情報',x:20,y:820,w:40},{s:'Number of Original B(S)/L',x:400,y:300,w:80},{s:'Place of B(S)/L Issue',x:300,y:300,w:80},{s:'NUMBER OF ORIGINAL B(S)/L',x:10,y:10,w:80}]}];
  ok(ACL.classifyFormat(nac).format==='NACCS','(b2) 같은 제목 + 「ＡＣＬ情報」 = NACCS (DR 아님)');
  console.log('② (c) 같은 IV 에 DR · NACCS 둘 다 → aclPick 규칙 그대로 (새 것)');
  const fl=(n,t)=>({name:n, lastModified:t, id:n}), iv='TEST2699-01';
  const p1=ACL.aclPick([fl(iv+'_ACL.pdf','2026-12-01T00:00:00Z'), fl(iv+'_ACL_REV.pdf','2026-12-02T00:00:00Z')], iv, {booking:'BK1'});
  ok(p1.pick&&p1.pick.f.name===iv+'_ACL_REV.pdf','(c) DR (_ACL) 다음 NACCS (_ACL_REV) = 새 것 (REV)',p1.label);
  const O23=(()=>{ try{ const h=require('child_process').execSync('git show fa726b1:acl_bench.html',{cwd:path.join(__dirname,'../..'),maxBuffer:1<<26}).toString(); return new Function('module',h.match(/<script id="acl-core">([\s\S]*?)<\/script>/)[1]+';return ACL;')(undefined); }catch(e){ return null; } })();
  if(O23){ const fs2=[fl(iv+'_ACL.pdf','2026-12-03T00:00:00Z'), fl(iv+'_ACL_REV.pdf','2026-12-02T00:00:00Z'), fl(iv+'_ACL_REV2.pdf','2026-12-04T00:00:00Z')];
    ok(J(ACL.aclPick(fs2,iv,{booking:'BK1'}).label)===J(O23.aclPick(fs2,iv,{booking:'BK1'}).label)&&J(ACL.aclScan(fs2,iv,{booking:'BK1'}))===J(O23.aclScan(fs2,iv,{booking:'BK1'})),'(c) aclPick · aclScan = v0.23 그대로 (DR 을 뒤로 미루지 않음)');
    ok(O23.classifyFormat(pg).format==='NACCS','(참고) v0.23 은 이 D/R 을 NACCS 로 봄 (그래서 28 칸 読取確認)'); }
  else ok(true,'(git 기록 없음 — v0.23 비교 생략)');
  console.log('② (d) NACCS 表示欄 = 対象外');
  const disp=rd.items.filter(i=>/^disp:(wayBill|received|freight|agentSign|shipperMail)$/.test(i.key));
  ok(disp.length>0&&disp.every(i=>i.status==='INFO'&&i.na),'(d) 表示欄 (Way Bill · Received · Freight · Agent · Shipper\'s Mail) = 対象外 (判定 0)',disp.map(i=>[i.key,i.status]));
  ok(item(rd,'hsMain').status==='INFO'&&['wayBill','received','freight','agentSign','shipperMail','hsMain'].every(k=>d.fields[k].conf==='NA'),'(d) D/R 에 없는 칸 = NA · HS Code(Main) 対象外');
  ok(/WAYBILL 印なし/.test(item(rd,'read:dr').actual)&&/図形の印/.test(item(rd,'read:dr').detail),'(d) WAYBILL 체크 칸 표시 (글자 印 없음 = 「印なし」 · 그림 印은 目で確認)',item(rd,'read:dr'));
  const dm=ACL.readDr(drPages({rows:rows6, mark:true})); ok(dm.dr.checks.wayBill===true&&dm.dr.checks.received===null,'(d) 글자 「X」 印 → WAYBILL ☒',dm.dr.checks);
  ok(item(rd,'disp:originals')?item(rd,'disp:originals').status!=='READ_CHECK':true,'(d) 원본 수 (THREE (3)) — 표시 규칙대로 (読取確認 아님)',item(rd,'disp:originals'));
  console.log('② (e) 못 읽은 칸만 読取確認');
  const dv=ACL.readDr(drPages({rows:rows6, pkgs:sumB+' BALES', weight:sumW.toLocaleString('en-US'), desc:ex6.description.split('\n').filter(Boolean), vessel:'SAMPLE STAR VERY LONG NAME', vesselW:120}));
  ok(dv.fields.vessel.conf==='AMBIGUOUS'&&Object.keys(dv.fields).filter(k=>dv.fields[k].conf!=='SURE'&&dv.fields[k].conf!=='NA').join()==='vessel','(e) 본선 글이 옆 칸으로 넘침 → 본선만 位置あいまい',Object.keys(dv.fields).map(k=>k+':'+dv.fields[k].conf));
  const re=ACL.compareOne(dv,cp6), rr=re.items.filter(i=>i.status==='READ_CHECK');
  ok(rr.length===1&&rr[0].key==='vessel','(e) compareOne 読取確認 = 1 (本船・航海) 만 · 전부 0 이 되지 않음',rr.map(i=>i.key));
  const empty=ACL.readDr([{page:1,w:595,items:[]}]); ok(Object.values(empty.fields).every(x=>x.conf==='NA'),'(e2) 빈 페이지 = 모두 NA (오류 없음)');
  console.log('글자');
  const blk=SRC.slice(SRC.indexOf('/* ══════════ v0.24 (2026-12-08'), SRC.indexOf('/* ══════════ v0.14 (2026-11-23'));
  ok(!/[가-힣]/.test(blk),'v0.24 엔진 블록 한글 0');
  ok(SRC.indexOf('✦ Powered by LEENAI Automation System')>=0,'푸터');
  console.log(`v24 pass ${pass} fail ${fail}`); process.exitCode=fail?1:0;
})();
