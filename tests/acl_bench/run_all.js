/* acl_bench 시험 전부 — node run_all.js [html]   (필요: node 18+ · 이 폴더에서 npm install — jsdom 30.1.2 · pdf-lib 1.17.1 · pdfjs-dist 3.11.174) */
const cp=require('child_process'),path=require('path'),fs=require('fs');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../../acl_bench.html'));
const ver=(fs.readFileSync(html,'utf8').match(/version:'(\d+(?:\.\d+)+)'/)||[])[1]||'?';
const rows=[]; let bad=0;
function node(label, file, args, pat){
  const r=cp.spawnSync(process.execPath,[path.join(__dirname,file)].concat(args),{encoding:'utf8',cwd:__dirname,maxBuffer:1<<26});
  const out=(r.stdout||'')+(r.stderr||''), m=out.match(pat), ok=r.status===0;
  if(!ok){ bad++; console.log(out.split('\n').filter(l=>/FAIL|Error/.test(l)).join('\n')); }
  rows.push([ok?'PASS':'FAIL',label,m?m[0]:'']);
}
node('기본 점검 (문법 · 버전 '+ver+' 1곳 · 공통 파일 1회 · confirm/alert 0 · 보안 grep 0 · 푸터)','check.js',[html,ver],/\{.*\}/);
node('단위 (대상 모으기 · 좌표 셀 · 형식 · D-03 기대 문면 · 문면 비교 · 세트 비교 · 가짜 PDF 읽기 · 저장 문지기 · CSV · summary)','unit.js',[html],/unit pass \d+ fail \d+/);
node('통합 jsdom (ACL 一覧 · 13건 照合 · 차이 종류 · 결과 표 · 保存 · 경로 문지기 · COMPASS 는 GET 만 · v0.3 표시 칸 · ③ 担当者実績 · 끌어다 놓기 · _input 控え)','e2e.js',[html],/e2e pass \d+ fail \d+/);
node('v0.3 담당자 실적 (CSV 파서 · 메일 종류 · 연결 · 실적 · 訂正 쌍 · 표시 칸 · 규칙 후보 · 実績表記 · 공백 둘로 · 저장 파일)','staff.js',[html],/staff pass \d+ fail \d+/);
/* v0.2 회귀: 실제 NACCS 위치 관계의 가짜 PDF — v0.1 (60c2909) 규칙은 실패 · 지금 규칙은 통과 */
{ const os=require('os'); let old=null; try{ old=cp.execFileSync('git',['show','60c2909:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}
  if(old){ const f=path.join(os.tmpdir(),'acl_v0_1_'+process.pid+'.html'); fs.writeFileSync(f,old); node('회귀 — v0.1 (60c2909) 규칙은 실제 모양에서 실패 · v0.2 는 통과','regress.js',[f,html],/regress pass \d+ fail \d+/); }
  else rows.push(['PASS','회귀 — (git 기록 없음 · 생략)','']);
  /* v0.3 회귀: CSV · 규칙 없음 → v0.2 (3e1b99f) 와 같은 결과 (Step 4 · 표시 칸 그룹만 다름) */
  let v2=null; try{ v2=cp.execFileSync('git',['show','3e1b99f:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}
  if(v2){ const f=path.join(os.tmpdir(),'acl_v0_2_'+process.pid+'.html'); fs.writeFileSync(f,v2); node('회귀 — CSV 안 읽음 → v0.2 (3e1b99f) 와 같은 결과 (Step 4 · 표시 칸만 다름)','same_v02.js',[f,html],/same pass \d+ fail \d+/); }
  else rows.push(['PASS','회귀 v0.2 — (git 기록 없음 · 생략)','']);
  /* v0.3.1: readPdf 가 다 읽은 PDF 를 닫음 — 실제 pdf.js 의 pages 는 v0.3 (a8c6199) 과 바이트까지 같아야 함 */
  let v3=null; try{ v3=cp.execFileSync('git',['show','a8c6199:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}
  if(v3){ const f=path.join(os.tmpdir(),'acl_v0_3_'+process.pid+'.html'); fs.writeFileSync(f,v3); node('v0.3.1 PDF 닫기 (정상 · 열기 실패 · 페이지 실패 → destroy 1번 · 400개 mapLimit(4) 열린 문서 끝 0 · 최대 4 · 실제 pdf.js pages = v0.3 (a8c6199))','pdfclose.js',[html,f],/pdfclose pass \d+ fail \d+/); }
  else rows.push(['PASS','v0.3.1 PDF 닫기 — (git 기록 없음 · 생략)','']);
  /* v0.4: 범위 all · forwarder · Agent = S/I · Way Bill/원본 조합 · 揚地 = S/I · 표기 정리 · 유지 확인 · 부킹 옆 칸 (v0.3.1 e0c2199 와 비교) · REV · 본선 라벨 */
  let v31=null; try{ v31=cp.execFileSync('git',['show','e0c2199:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}
  const f31=v31?path.join(os.tmpdir(),'acl_v0_3_1_'+process.pid+'.html'):null; if(v31) fs.writeFileSync(f31,v31);
  node('v0.4 (범위 all·forwarder · Agent=S/I · Way Bill/원본 조합 · 揚地=S/I · 표기 정리 · 유지 확인 · 부킹 옆 칸 · REV 판 · 본선 라벨)','v04.js',f31?[html,f31]:[html],/v04 pass \d+ fail \d+/);
  /* v0.5: 넘침 표시 이어 붙이기 · 컨테이너 형태 (세트) · ACL 이름 = 書類ツール v0.2 (7af227d) 와 같은 결과 · 결과 화면 — v0.4 (243897d) 와 비교 */
  let v4=null; try{ v4=cp.execFileSync('git',['show','243897d:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}
  const f4=v4?path.join(os.tmpdir(),'acl_v0_4_'+process.pid+'.html'):null; if(v4) fs.writeFileSync(f4,v4);
  let d2=null; try{ d2=cp.execFileSync('git',['show','7af227d:index.html'],{cwd:process.env.DOC_REPO||path.join(__dirname,'../../../DOC_TOOL'),encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','ignore']}); }catch(e){}   /* 書類ツール 클론이 없으면 그 비교만 생략 */
  const fd2=d2?path.join(os.tmpdir(),'doc_v0_2_'+process.pid+'.html'):null; if(d2) fs.writeFileSync(fd2,d2);
  node('v0.5 (넘침 * ~ **** 이어 붙이기 · 컨테이너 형태 세트 · ACL 이름 = 書類ツール v0.2 · 仮 · 결과 화면)'+(d2?'':' — 書類ツール 클론 없음: 이름 비교 생략'),'v05.js',[html,f4||'',fd2||''],/v05 pass \d+ fail \d+/);
  /* v0.6: 최종 분석 (S/I 내용 항목이 ACL 어딘가에) · Description 내용 항목 비교 · 화면 — 컨테이너 세트는 v0.5 (903d923) 와 같은 결과 */
  let v5=null; try{ v5=cp.execFileSync('git',['show','903d923:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}
  const f5=v5?path.join(os.tmpdir(),'acl_v0_5_'+process.pid+'.html'):null; if(v5) fs.writeFileSync(f5,v5);
  node('v0.6 (내용 항목 · 최종 분석 · Description 항목 비교 · 가짜 F3 실례 = 表記差 · 세트 회귀 = v0.5 · 最終確認 화면)','v06.js',[html,f5||''],/v06 pass \d+ fail \d+/);
  /* v0.7: 하이픈 = 表記差 · S/I 일본어 줄 = 乙仲への指示 · コンテナ別記載の指示 확인 */
  node('v0.7 (하이픈 表記差 · 乙仲への指示 · コンテナ別記載の指示 ✓/✗)','v07.js',[html],/v07 pass \d+ fail \d+/);
  /* v0.8: コンテナ別記載の指示 ✓ → 컨테이너 줄 있음 · （仮） = 미확정 (판정은 v0.7 (5de554e) 과 같음) */
  let v7=null; try{ v7=cp.execFileSync('git',['show','5de554e:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}
  const f7=v7?path.join(os.tmpdir(),'acl_v0_7_'+process.pid+'.html'):null; if(v7) fs.writeFileSync(f7,v7);
  node('v0.8 (컨테이너별 지시 ✓ → 컨테이너 줄 있음 · ✗ / 지시 없음 = v0.7 · （仮） 미확정 · 판정 = v0.7)','v08.js',f7?[html,f7]:[html],/v08 pass \d+ fail \d+/);
  /* v0.9: 메일 판단 · P1 표기 · P2 읽기 · Shipper's Mail 빈칸 参考 · 本船変更 문구 · L/C JSON 대조 · ACL 이 더 적은 것 参考 · * 줄 이어 붙이기 */
  node('v0.9 (메일 판단 · P1 · P2 · Shipper\'s Mail · 本船変更 · 하지 않음 · L/C ① ~ ⑤ (v0.10: 보관소 모양으로) · 더 적은 것 参考 · * 줄)','v09.js',[html],/v09 pass \d+ fail \d+/);
  /* v0.10: L/C 보관소 (lc_read/1) · Consignee 은행 · 선적기한 ↔ ETD · 판독 확인요 · 보관소 만들기 규칙 (tools/lc_read_lib.mjs) */
  node('v0.10 (Consignee 은행 · 선적기한 ↔ ETD · L/C 判読 要確認 · 保管所に未登録 · 揚地 ANY · 보관소 만들기 규칙)','v10.js',[html],/v10 pass \d+ fail \d+/);
  /* v0.11: 체크포인트 (비교 부품 8 · 값 출처 · 追加 실행 · 승인 안전장치 · 基本 CP 번호 · 停止 · 항구 별칭 · 마스터 없음 = v0.10 · 화면 · cp_trial) */
  node('v0.11 (체크포인트 — 비교 부품 8 · 값 출처 · 追加 有効/試験/停止 · 승인 안전장치 · 基本 CP · 항구 별칭 · 마스터 없음 = v0.10 · 화면 · cp_trial)','v11.js',[html],/v11 pass \d+ fail \d+/);
  /* v0.12: CP-A01 보완 (끝 구두점 옵션) · bl_bench 와 함께 쓰는 부품 · v0.11 과 결과 같음 */
  node('v0.12 (CP-A01 보완 — 끝 구두점 옵션 trim_end_punct · 공용 부품 cpStageRows · cpAliasSame · v0.11 과 결과 · 화면 같음)','v12.js',[html],/v12 pass \d+ fail \d+/); }
node('v0.14 (스캔 ACL AI 2 회 — 프롬프트 · 2 회 같음/다름 · 행 · 합계 · 照合 · NACCS = v0.13 · tools/acl_scan_ai 저장본 · 화면 체크/저장/다시 읽지 않음)','v14.js',[html],/v14 pass \d+ fail \d+/);
node('v0.15 (乙仲様式 ACL — 프롬프트 v0.14 와 같음/乙仲様式 · 欄なし = NA · 한쪽만 = 読取確認 · 対象外 은 相違 아님 · 진짜 차이는 相違 · 컨테이너 표 없음 · NACCS/스캔 NACCS = v0.14 · --other 저장본 · 화면)','v15.js',[html],/v15 pass d+ fail d+/);
node('v0.16 (E-1 하이큐브 6 표기 = 45GP · 45R 별도 / E-2 Combined Transport 빈칸 = 参考 · CNC 「*」 / E-3 RECIEVED BY CARRIER = 対象外 / E-4 乙仲별 과거 오기 · 誤字の疑い 후보 / 그 밖 = v0.15 와 같음)','v16.js',[html],/v16 pass \d+ fail \d+/);
node('v0.18 (새 체크포인트 試験 — CP_CODE S/I 5 · ACL 7 · B/L Draft 3 · siCheck · 試験 = trial · 마스터 없음 = v0.17 바이트 같음 · 試験 줄 = verdict 같음)','v18.js',[html],/v18 pass \d+ fail \d+/);
node('v0.19 (V6 당사자 전화 · FAX 숫자만 · 우편번호 = 表記差 · K6 CP-A04 BL ↔ B/L = 表記差 · V3 読めず 칸 3 번째 판독 · 칸 이름 · 도구 (가짜 AI))','v19.js',[html],/v19 pass \d+ fail \d+/);
node('v0.20 (형님 P1 CP-A04 = L/C 42C 원문 그대로 · 공백 · 대소문자만 表記差 · 書き換え · 足した · 抜けた = 相違 / 리나이 Q4 메일 칸 「?」 밖 전부 같으면 一致)','v20.js',[html],/v20 pass \d+ fail \d+/);
node('v0.21 (지시서 THOR_22 N11 · 형님 — 42C 결제 조건 부분만 payTerm · 앞 「… WILL BE PAID AT」 · 뒤 「AGAINST THE PRESENTATION …」 뗌 · 안은 L/C 글자 그대로 (DAYS DAYS))','v21.js',[html],/v21 pass \d+ fail \d+/);
node('v0.22 (지시서 THOR_25 N28 「**」 이어쓰기 = 그 칸 안 · ACL 의 연락처 줄 = 表記差 · 주요 칸 못 비교 = 読取確認 / N29 D-03 기본값 = D-03 원문 · 기본값 글 = 一致 · Description 조립 = D-03 코드와 같은 글)','v22.js',[html],/v22 pass \d+ fail \d+/);
node('v0.24 (지시서 R24F · REQ-12 HS Code(Main) ↔ S/I HS 앞 6 자리 · REQ-13 NAHA 의 ACL = D/R (B/L Instructions 様式) 좌표 판독 · 表示欄 対象外 · 못 읽은 칸만 読取確認)','v24.js',[html],/v24 pass \d+ fail \d+/);
node('v0.25 (지시서 R52 · 결정 D-34 ② D/R 의 「**」 단락 줄 간격 = 그 ACL 의 줄 간격 (최빈값 ovPitch) · 13.6pt 이어짐 · 진짜 다음 단락 18pt · 26.4pt 끊김 · NACCS = v0.24 바이트 같음)','v25.js',[html],/v25 pass \d+ fail \d+/);
node('v0.27 (지시서 R55 · 결정 #55 D-32 品名 欄 NET ↔ COMPASS N/W 합 (반올림 차이도 ✗) · ACL 안 NET > GROSS ✗ · GROSS 못 읽음 = 読取確認 · NET 글자 없음 = 줄 없음 (v0.26 과 같음))','v27.js',[html],/v27 pass \d+ fail \d+/);
node('v0.26 (지시서 R54 · 결정 D-35 ① 컨테이너 표의 행 시작 = 컨테이너 칸만 · 하이픈 없는 씰 = 씰 · notCntr 가 COMPASS 씰 번호도 · readDr 도 같음 · 보통 ACL = v0.25 바이트 같음)','v26.js',[html],/v26 pass \d+ fail \d+/);
{ let v28=null; try{ v28=cp.execFileSync('git',['show','a09478d:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}   /* v0.29 (R69): v0.28 의 시험 = v0.28 판 (git a09478d) 으로 */
  const f28=v28?path.join(require('os').tmpdir(),'acl_v0_28_'+process.pid+'.html'):html; if(v28) fs.writeFileSync(f28,v28);
  node('v0.28 (지시서 R57 · 규칙 6 주석 안의 실제 씰 번호 → 꼴 글자 · 옛 판 v0.27 과 주석 뺀 엔진 같음 · 판정 바뀜 0)','v28.js',[f28],/v28 pass \d+ fail \d+/); }
{ let v29=null; try{ v29=cp.execFileSync('git',['show','d96a4ed:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}   /* v0.30 (R96D): v0.29 의 시험 = v0.29 판 (git d96a4ed) 으로 */
  const f29=v29?path.join(require('os').tmpdir(),'acl_v0_29_'+process.pid+'.html'):html; if(v29) fs.writeFileSync(f29,v29);
  node('v0.29 (지시서 R69 · 결정 #58 D-39 ① · 규칙 6 주석 안의 실제 Invoice 번호 → 가짜 꼴 · 옛 판 v0.28 과 주석 뺀 엔진 같음 · 판정 바뀜 0)','v29.js',[f29],/v29 pass \d+ fail \d+/); }
{ let v30=null; try{ v30=cp.execFileSync('git',['show','b4ae718:acl_bench.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:1<<26}); }catch(e){}   /* v0.31 (R99M): v0.30 의 시험 = v0.30 판 (git b4ae718) 으로 */
  const f30=v30?path.join(require('os').tmpdir(),'acl_v0_30_'+process.pid+'.html'):html; if(v30) fs.writeFileSync(f30,v30);
  node('v0.30 (지시서 R96D · 결정 #84 D-67 (나) Master B/L — COMPASS = その船会社の SCAC 4 字 + ACL の値 の時だけ 表記差 · 別の番号 · 1 字違い · 別の SCAC · 船会社なし = 相違 그대로 · masterBl 밖 = v0.29 그대로)','v30.js',[f30],/v30 pass \d+ fail \d+/); }
node('v0.31 (지시서 D-00 R99M · 형님 #128 · 미츠나리 M-201 — L/C 「LICENCE NO. A … OR … NO. B」 = 번호의 OR 묶음 · acl:id_il · bl:id_hsil = 어느 하나 · 묶음 아님 = v0.30 바이트 같음)','v31.js',[html],/v31 pass \d+ fail \d+/);
node('금지 목록 해시 (지시서 R60 · 결정 #57 ④ 실제 값 금지 목록 = sha16 해시 92 · 옛 목록 (git a09478d) 의 값을 모두 잡음 · 가짜 꼴 통과 · 값 출력 0)','real_hash.js',[],/realhash pass \d+ fail \d+/);
node('lc_read 1.1 (C1 「Amend 칸만 교체」 amend / fill / keep · 46A 삭제 · 訂正前 버림 · 파생 칸 · since · C3 UNCHANGED のみ · Amend 없는 판독 = e18253a)','lc_merge.js',[],/lcmerge pass \d+ fail \d+/);
node('lc_read 1.3 (R32W2 — 合わせ直しで 直した欄に付いたもの (要件の行 expect · quote · 条項) も一緒 · .md = renderMd + reqMd まるごと · remergeCheck 古い値が残れば書かない) / 1.2 (R32 — Amend が 元のタグ :31D: · :46A: · :47A: (REPLACE · ADD) も対象 · :31E: は今と同じ · UNCHANGED = 変えない · 31D · 44C = Amend 原文の日付 · 反映できない欄 amend_unapplied · remergeRecord (AI 0) · Amend なし = 変化 0)','lc_read12.js',[],/lcread12 pass \d+ fail \d+/);
node('lc_read 1.4 (R48 · 決定 #53 D-28 4 — 日付 DD.MM.YYYY = 日が先 · 有効期限の場所から外す · redateRecord / redateCheck / redateFiles = 読めなかった日付の欄だけ AI 0 · 他の所は同じ)','lc_read14.js',[],/lcread14 pass \d+ fail \d+/);
node('lc_read 1.5 · lc_req_lib 1.3 (D-00 R96X3 · 決定 #118 — MT700 + 701 をつなぐ lcSecParts · Amend 46B · 47B 反映 amendOps / amendApply / lcSecAmended (書類ツール v0.49.6.64 · 58 と同じ) · 要件の行 reqAmendAudit / reqAmendClean (Amend で消えた · 原文に無い番号 = dropped に理由と · 消さない) · amendCleanFiles · 옛 함수 = b4ae718 글자 그대로)','lc_read15.js',[],/lcread15 pass \d+ fail \d+/);
/* 가짜 데이터: 시험 파일 GUID 는 모두 00000000-0000-4000-8000-… · 실제 ACL (리나이 F6 · 토르가 읽은 실례) 의 값이 시험 파일 · 도구에 없음 */
{ const files=['real_hash.js','fixtures.js','unit.js','e2e.js','fake_naccs.js','pdfread.js','regress.js','same_v02.js','staff.js','pdfclose.js','v04.js','v05.js','v06.js','v07.js','v08.js','v09.js','v10.js','v11.js','v12.js','../../tools/cp_trial.mjs','../../tools/lc_read_lib.mjs','../../tools/lc_read_build.mjs','../../tools/lc_read_one.mjs','../../tools/lc_read_merge.mjs','lc_merge.js','v14.js','v15.js','v16.js','v18.js','v19.js','v20.js','v21.js','v22.js','../../tools/acl_scan_r3.mjs','../bl_bench/v06.js','../../fd_bench.html','../fd_bench/run_all.js','../../tools/ms_token.mjs','../../tools/acl_scan_ai.mjs','v24.js','v24util.js','lc_read15.js'], txt=files.map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
  const guids=txt.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi)||[], realG=guids.filter(g=>!/^00000000-0000-4000-8000-/.test(g));
  const RH=require('./real_hash');   /* v0.28 시험 (R60 · 결정 #57 ④ · 규칙 6): 실제 값 금지 목록 = 해시만 (real_hash.js · 값은 이 레포에 없음 · 옛 목록 = git a09478d) */
  const all=txt+'\n'+fs.readFileSync(html,'utf8'), hits=RH.scan(all);
  if(realG.length||hits.length) bad++;
  rows.push([realG.length||hits.length?'FAIL':'PASS','가짜 데이터 — GUID 가짜 모양 · 실제 ACL 값 0건 (시험 파일 + acl_bench.html)',`GUID ${guids.length}개 · 가짜 아닌 것 ${realG.length} · 실제 값 ${hits.length}${hits.length?' (sha16 '+hits.join(' ')+')':''} · 금지 목록 해시 ${RH.LIST.length}`]); }
rows.forEach(r=>console.log(r[0]+'  '+r[1]+'  — '+r[2]));
console.log(bad?`\n❌ FAIL ${bad} 항목`:`\n✅ ALL PASS (${rows.length} 항목)`); process.exitCode=bad?1:0;
