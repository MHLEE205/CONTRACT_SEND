# CLAUDE.md — CONTRACT_SEND (D-00 엔진 · 시험 페이지)

> 어느 PC 의 토르 (회사 Windows · 집 Mac) 든 이 레포를 열면 이 파일을 먼저 읽는다.
> **공개 레포다 — 키 · 토큰 · 비밀번호 · 실제 거래 값 (계약 · Invoice · L/C · 바이어 · 乙仲 실명 …) 을 넣지 않는다.**
> (DOC_TOOL `CLAUDE.md` 를 본떠 2026-11-24 토르_11 이 처음 씀 — 지시서 `THOR_11_지시서_D00_엔진v0.16_書類ツールv0.18` E-7)

✦ Powered by LEENAI Automation System

---

## 1. 이 레포

| 파일 | 내용 |
|---|---|
| `acl_bench.html` | **ACL 대조 엔진** (`<script id="acl-core">` · 순수 로직) + 시험 화면 (acl-app) — 현재 **v0.29** (v0.29 = D-00 R69 · 결정 #58 D-39 ① · 절대 규칙 6 — 주석 2 줄의 실제 Invoice 번호 1 종 → 가짜 꼴 `XXX2609-05` · 주석 뺀 엔진 = v0.28 같음 · 판정 · 읽기 · 화면 바뀜 0 · 시험 `tests/acl_bench/v29.js` · 금지 목록 해시 = a1_bench · bl_bench 도 `real_hash.js` `scanWith` 로 / v0.28 = R57 · D-00 절대 규칙 6 · 이 파일 §3-7 — 주석 안의 실제 씰 번호 2 곳 (v0.26 머리 주석 · readNaccs 주석) → 꼴 글자 「MLJP + 7 桁」 · 판정 · 읽기 · 화면 바뀜 0 · 시험 `tests/acl_bench/v28.js` (옛 판 cf5dd31 과 주석 뺀 엔진 같음) · 규칙: 주석 · 보고 예시에도 실제 씰 · 컨테이너 번호 0 = 꼴 글자로) · v0.27 = R55 · 결정 #55 D-32 — 合計 에 2 줄: 「NET 重量 (KG)」 = 品名 칸의 NET (NET WEIGHT · NET WT · N/W · N.W. 뒤 숫자 + 단위 · MT = × 1000 · `aclNet`) ↔ COMPASS N/W 합 (kg · 반올림 차이도 相違 · #20 · 숫자 못 읽음 · COMPASS N/W 빈칸 = 読取確認) · 「NET と GROSS」 = ACL 안 NET > 総重量 칸 = 相違 (GROSS 못 읽음 = 読取確認) · NET 글자 없는 ACL = 줄 없음 (v0.26 바이트 같음) · 컨테이너 번호 줄의 N/W 는 셈 안 함 · `netItems` · 실제 ACL 記録 94 건 옛 ↔ 새 = 새 줄 9 건 (3 IV) · ✗ 4 건 (1 IV · 반올림 차이) · 그 밖 항목 바뀜 0 · 시험 `tests/acl_bench/v27.js`) · v0.26 = R54 · 결정 D-35 ① — 컨테이너 표의 행 시작 = **컨테이너 칸 (colContainer · D/R cContainer) 의 4 문자 + 7 숫자만** · シール 칸의 하이픈 없는 씰 (같은 꼴) 은 씰로 둠 · 그 頁에서 컨테이너 칸에 0 = v0.25 그대로 (fallback) · `notCntr` = COMPASS 컨테이너에 없고 **COMPASS 씰 번호와 같은 값**도 INFO (안전망 · 씰 대조는 그대로) · 실제 ACL 記録 87 건 옛 ↔ 새 = 바뀜 2 건 (하이픈 없는 씰 2 IV · 거짓 「ACL のみ」 · 読取確認 없어짐) · 시험 `tests/acl_bench/v26.js` · 규칙: 컨테이너 번호 꼴 (`ISO`) 을 쓸 때는 **어느 칸의 낱말인지** 함께 본다) · v0.25 = R52 · 결정 D-34 ② — D/R 양식 (좌표로 읽는 ACL · 줄 간격 11 ~ 16pt) 의 「**」 이어진 단락: 줄 간격 기준 = 그 ACL 의 줄 간격 `ovPitch` (가장 좁은 간격 × 1.5 안의 최빈값 · 0.1pt · 같은 수면 작은 쪽) · 빈 줄 = 그 1.5 배보다 넓음 (그대로) · `ovParas` · `overflowJoin` 에 양식 `fmt` (compareOne 이 `acl.format`) · NACCS · 그 밖 = v0.24 바이트 같음 (9pt) · 실제 ACL 記録 88 건 옛 ↔ 새 = 바뀜 1 곳 (D/R 1 건 Description 「ACLだけ」 相違 → 表記差) · 시험 `tests/acl_bench/v25.js`) · v0.24 = R24F · REQ-12 · REQ-13 — ① `hsMainItem` HS Code(Main) ↔ S/I HS (명세 첫 줄 · 없으면 S/I 문 안의 HS `siHsOf`) 앞 6 자리 · 다르면 相違 · 뒤 자리만 = 表記差 · 빈칸 = 対象外 ② NAHA 의 ACL = **D/R** (B/L INSTRUCTIONS (Container Vessel Only) · 「ACL情報」 없음) `classifyFormat` → 'DR' · `readDr` = 좌표로 칸 읽기 → readNaccs 와 같은 꼴 · `readAcl` (양식 나누기) · `TEXT_FORMATS` · 양식에 없는 칸 (NACCS 表示欄 · HS Code(Main)) = NA → 対象外 · 옛 판 바이트 비교 시험은 `tests/acl_bench/v24util.js` 로 HS 줄만 빼고) · v0.23 = 토르_44 T2 · 시험 화면이 L/C 보관소 lc_read/2 도 읽음 · 판정 변화 0) · v0.21 (42C 결제 조건 부분만 `payTerm` — 앞 「… WILL BE PAID AT」 · 뒤 「AGAINST THE PRESENTATION …」 뗌 · 안은 L/C 글자 그대로 (DAYS DAYS) · 비교는 `payCmp` (앞 「(DRAFTS) AT」 도 뗌) · CP-A04 = L/C 42C 원문 그대로 · 공백 · 대소문자만 表記差 `cx42Diff` · FAX 메일 칸 「?」 밖 같으면 一致 `mailWild` · · 당사자 전화 · FAX 숫자만 · 우편번호 = 表記差 `partyNotation` · CP-A04 표기차 · AI 「読めず」 칸 3 번째 판독 `scanApplyR3` · 화면 `viewHtml(…,{v22:true})` = 書類ツール v0.22 순서) |
| `bl_bench.html` | **B/L Draft 대조 엔진** (`<script id="bl-core">` · ACL 엔진을 `BL.useEngine` 로 받음) + 시험 화면 — 현재 **v0.12** (v0.12 = D-00 R92 · 결정 #52 · #20 — 원본 통수 `origRead`: 칸 아래 「1/THREE」 를 첫 숫자 1 로 읽던 것 → 「k/W」 · 「k/n」 (1 ≤ k ≤ n) · 「W/n」 = 총 통수 n (슬래시 뒤) · 「W (n)」 (W = n 일 때만) = n · 꼴 밖 = v0.11 그대로 · `origTotal12` · staged B/L PDF 62 개 옛 ↔ 새 = OBL 8 개 1 → 3 (L/C 3 통 = DIFF→SAME 8 · SAME→DIFF 0) · Draft 바뀜 0 · 시험 `tests/bl_bench/v12.js` · v0.11 = D-00 R85 · 결정 #64 D-47 (가) · #20 · #52 — 칸 밖으로 이어진 글 `ovfCont` (함수 하나): 칸의 마지막 줄 끝 「*」 3 개 이상 (`OVF_MIN`) + 같은 수의 「*」 로 끝나는 줄은 모두 그 줄과 같은 글자 + 같은 수의 「*」 로 시작하는 줄이 Draft 다른 곳에 딱 1 개 + L/C 낱말을 둘로 나눠 앞 = 칸 안에 L/C 순서 · 뒤 = 이어진 줄 첫 낱말부터 그대로 → SAME (근거 「はみ出しの続き (欄の最後の「***」→「…」)」) · Notify (APPLICANT) · 揚地 (44F) · 積地 (44E) (칸 = S/I 대조가 찾은 POD / POL 줄) · Consignee 銀行 (새 함수 먼저 · 옛 R1 은 뒤에 그대로) · 조건 밖 = v0.10 같은 판정 · 실제 B/L 照合 기록 12/1 뒤 56 건 (L/C 대조 20 건) 옛 ↔ 새 = ✗→✓ 5 기록 (2 IV) 만 · 시험 `tests/bl_bench/v11.js` · v0.10 = 토르_44 T2 · `lcView` · 시험 화면이 lc_read/2 도 lc_read/1 과 같은 판정 · v0.9 = L/C 44B (최종 목적지) 가 있으면 Draft 의 Place of Delivery 칸과 대조 `deliveryOf` · `lc44B` · `fdMatch` — 빈칸 = 相違 「44B 最終仕向地がない（Place of Delivery 空欄）」 · 44B 지명 중 하나 = 一致 · 다르면 相違 · 44B 값 = 보관소 `final_dest` 또는 L/C 판독 구조 `lc_text` (화면은 `source.lc_text` 를 GET) · 44B 없는 L/C = 결과 v0.8 과 같음 — 지시서 THOR_35 · v0.8 = Draft 이름 「_」 도 읽음 `{IV}_FRT_MEMO` · `{IV}_BL_DRAFT` · 제외 `DRAFT_DOC` · `FD_DRAFT` — 지시서 THOR_34 · v0.7 = ACL 엔진 고정만 · v0.6 = 전화 · 우편번호 줄 찾기 = ACL `partyLineKey`) |
| `fd_bench.html` | **FD 확인 엔진** (`<script id="fd-core">` · 순수 로직 · `FD`) + 시험 화면 (fd-app · 읽기만 · AI 0) — 현재 **v0.9** (v0.9 = D-00 R96I · 결정 #94 D-80 (가) · #20 · #52 · 試験 CP 1 개 더함 — 保険 「文言」 `fd:ins:wording`: L/C 원문 (`_text` 구분선 아래) 46A 보험 항목 (書類ツール `insLc46` 과 같은 경계 · `FD.insLc46`) 에서 보험증이 글자 그대로 보여야 할 문언 (`insWordTargets` = ① ICC 판 표기 「(ICC 2009)」 · 「1/1/09」 … ② 「CLAIM(S) (ARE) PAYABLE AT|IN …」 의 쓰는 법 지시 (BY … AGENT · (WITH …) · WHICH …) 앞까지) ↔ 보험증 글자 (글자층 → 없으면 AI 2 회 판독 전 欄) · 공백 · 줄바꿈 · 대소문자만 무시 (낱말 · 기호 엄격) · 2 회 모두 있음 = 一致 · 1 회 = 読取確認 · 없음 = 相違 · ICC 같은 해 다른 쓰는 법 = 注意 · 다른 해 / 없음 = 相違 · 인쇄 약관의 판 목록 (`insBoiler`) 은 판 지정 아님 · AI 欄 값에 장소 낱말만 = 読取確認 · 판독 없음 = 読取確認 · 지정 없음 = 対象外 · 마스터 줄 없으면 (cp rows 있을 때) 안 나옴 = 지금 규칙 그대로 · 다른 항목 = v0.8 바이트 같음 · 판정 함수 `insWording` 하나를 書類ツール 이 그대로 씀 · 시험 v0.9 절 / v0.8 = D-00 R75 · 결정 #20 · #52 · 試験 CP 읽기만 — 품명 줄 `GRE` 에 「RECOVERED PAPER …」 (WASTE PAPER 와 같은 꼴 · 뒤 낱말 다루기 같음) · 그 밖 줄 = v0.7 바이트 같음 · 시험 v0.8 절 / v0.7 = D-00 R69 · 결정 #58 D-44 ① (다) · 試験 CP 읽기만 — v0.6 이 금액으로 확인해 붙인 Invoice 품명 줄 (joined) 에서만 품명 뒤 숫자를 뗌 · 무게 · Bales · 수량 · P/L = v0.6 그대로 · 시험 v0.7 절 / v0.6 = D-00 R67 · 試験 CP 읽기 · 판정만 · 엄격해지는 쪽 — `fd:iv:price` 품명 줄 2 개 이상이면 모든 줄 단가 = L/C 단가 (한 줄 다름 = 相違 · 못 읽음 = 読取確認 · v0.5 一致 아닌 결과 그대로) · Invoice 품명 줄 · TOTAL 줄의 글자층 띄어진 금액 (「40 , 82 4 .00」) = 붙인 후보 중 금액 꼴 · 줄 수량 × 단가 (TOTAL = 줄 금액 합) 와 0.01 안에서 맞는 것이 1 개뿐일 때만 씀 · P/L · 머리 칸 안 붙임 · 띄어짐 없는 서류 = v0.5 와 같음 · v0.5 = D-00 R66 · 試験 CP 읽기만 — Invoice · P/L 이 2 쪽 이상이면 TOTAL 줄 · 품명 줄을 모든 쪽에서 (머리 칸 = 1 쪽만 · TOTAL = 마지막 「TOTAL」 줄 · 품명 줄 = TOTAL 줄 위만 = 아래 비고 안 셈) · 품명 줄 2 개 이상 = 金額 을 줄마다 「수량 × 단가 = 줄 금액」 + 「줄 금액 합 = TOTAL」 (`amountLines` · 숫자 4 개 미만 줄 = 読取確認) · 품명 (`fd:iv:goods` · `fd:pl:goods` · `fd:co:goods`) = 품명 줄 전부 (`linesStricter` · 一致 → 表記差/相違 쪽만) · 1 쪽 · 1 품종 = v0.4 결과 같음 (시험 `tests/fd_bench/run_all.js` v0.5 절 · git `53029c0` 과 비교) · v0.4 = 파일 이름 「_」 도 부품 아님 `TO_BANK` · `FRT_MEMO` · `ED_REV` (`BL_DRAFT` = `BL DRAFT` 와 같은 판정) — 지시서 THOR_34 · v0.3 = 보험 표준 제외 특약 `INS_STD_EXCL` = 一致 · DESTINATION + 같은 나라 = 注意 · 보험증권 앞면 AI 판독 `FD.INS_AI` · 저장본 `_fd_ai/{sha256}.ins.json` · 제출기한 = FD送付日). 부품 PDF 글자 ↔ L/C 보관소 (묶음 Invoice 13 · B/L 5 · P/L 7 · 보험 11 · C/O 4 · BENE/47A/기한 4) + TO BANK AI 쪽 판별 저장본 (`ACL_bench/_fd_ai/{sha256}.json` · 매수 · 원본/사본 · 서명만). 새 판정은 마스터 `master_checkpoint` 의 그 줄 (engine_key `fd:…`) 이 있을 때만 · 有効 만 판정 (지금은 전부 試験) |
| `a1_bench.html` | S/I 추천 (A1 R2) 엔진 · 시험 화면 |
| `compass_write_test.html` | COMPASS 쓰기 시험 |
| `index.html` · `mail/` · `common-test/` | `index.html` · `mail/` = 종료 안내만 (2026-12-14 · D-00 R76 · 결정 #60 · 옛 MAIL 포털 시험 페이지 = git `7360c38`) · `common-test/` = LEENAI_COMMON 동작 확인 (README) |
| `tools/` | node 도구 (PC 에서 실행): `acl_scan_ai.mjs` (스캔 · 乙仲様式 ACL AI 판독 저장) · **`acl_scan_r3.mjs` (v0.19 — 「読めず」 칸만 잘라 3 번째 판독 · `_scan_ai/{sha256}[.other].r3.json` + 잘라낸 그림 png)** · `lc_read_*.mjs` (L/C 보관소) · `cp_trial.mjs` (체크포인트 시험) · `bl_repro.mjs` (B/L 전수 재현) · **`ms_token.mjs` (Microsoft 토큰 · OS 별 한 곳)** |
| `tools/lc_read_lib.mjs` | **lc_read 1.4 (R48 · 2026-12-10)**: 날짜 `DD.MM.YYYY` (은행 화면 「:31C: 02.12.2026」) = 날이 먼저 (`dmyDot` · `DD/MM/YYYY` 와 같음 · 없는 날 · 13 월 = 못 읽음) · 유효기한 장소에서 뗌 · `redateRecord(cur, {A1, now})` = 「日付を YYYY-MM-DD にできない」 칸만 지금 규칙으로 다시 (AI 0 · 원문 값 그대로 · 윗칸 · checks · 요건 tag 줄 expect · version +1 · `redate` 기록) · `redateCheck(prev, next, {A1, md, prevMd})` = 바뀌어도 되는 곳 밖이 하나라도 다르면 ng · `redateFiles` = `{rec, md, check}` · MD 「日付の読み直し」 줄 · 시험 `lc_read14.js` <br> **lc_read 1.3 (R32W2 · 2026-12-09)**: `remergeRecord` 가 고친 칸 (31D · 44C) 에 딸린 것도 함께 — `doc_requirements` 그 태그 줄 (`tag:31D` / `tag:31E` · `tag:44C`) 의 `expect` · quote · 条項 원문 (`remergeReq` · 기록 `merge.remerge.req`) · `remergeCheck(prev, next, {A1, md, prevMd})` = 바뀐 칸과 그 칸을 쓰는 곳 (윗칸 · fields · 요건 줄 · 条項 · .md) 이 모두 새 값 · 옛 값 (YYYY-MM-DD · 원문 꼴) 이 `merge` · `amend_history` 밖에 남으면 ng · 파생 칸 (`DERIVED_FROM`) 이 걸리면 ng · `.md` 요건 절 줄 수 ≥ 이전 판 · `remergeFiles(cur, lcText, {A1, now, reqMd, prevMd})` = `{rec, md, check}` (`.md` = `renderMd(rec) + 빈 줄 + reqMd(doc_requirements)` 통째 · check ng = 쓰지 않음) · MD 「合わせ直し」 줄 · 시험 `lc_read12.js` (g) <br> **lc_read 1.2 (R32 · 2026-12-09)**: Amend 가 원래 태그 그대로 (`:31D: REPLACE …` 은행 화면 꼴 · MT707 의 `:31D` 칸) 여도 대상 — `AMEND_MT707` 에 31D · 45A · 46A · 47A · 40E · 39B · 41A/41D · 42A/42D (머리 태그 `AMEND_HEAD` 는 그대로 뺌) · 태그 뒤 「:」 있어도 덩어리 · `REPLACE` · `ADD` · `DELETE` 를 떼고 `UNCHANGED` · `NO CHANGE` 만 = 안 바꿈 · 31D · 44C = Amend 원문의 날짜 (합친 판이 다르면 원문 값 · `amendDerive`) · 판정용 칸이 keep 인 채 = `amend_unapplied` (+ `merge.unapplied` · MD ⚠️ 줄 · `amendUnapplied`) · `remergeRecord` (지금 `_READ` 를 `_text` 원문만으로 다시 합침 · AI 0 · 바뀜 없으면 null) · `assembleRecord` 의 原文 32B = `p.raw` (1.1 의 정의 안 된 `raw` 고침) · 시험 `tests/acl_bench/lc_read12.js` |
| `tools/lc_req_lib.mjs` | **v1.2 (토르_44 · 2026-11-30)**: `blFormImage` (B/L 형태 不明 → L/C 이미지에서 46A B/L 조항 2 회 · 같은 형 = 確定 basis image_2reads) · `lc_read_lib.amountFromRaw` (32B 가 판독 구조에 없을 때 원문 :32B · 한 글자씩 떨어진 L/C · SWIFT 「,」 = 소수점) <br> **v1.1 (토르_42 · 2026-11-29)**: B/L の形 `bl_form` (`blForm` · `blFormOf` · `blFormLabel` — OBL / SWB / SURRENDERED / ANY · 原本 n/n · 写し · Consignee TO ORDER / NAMED · 1/3 直送 · HOUSE B/L 不可 · 2 回 = 保管所の 46A 引用 ↔ 判読の頭 `[46A-n]` · 違えば 不明 · 判読の頭が無い (スキャン) = 保管所の agree · 引用が途中で切れた = 違いではない · 字が 1 字ずつ離れた L/C = 不明 「画像で読み直す」) · 書類の束の名前 `doc_names.BL` (`B/L (OBL)` · `SWB` · `B/L (Surrendered)` · `B/L (SWB / Surrendered)`) · 保険 「INSTITUTE CARGO CLAUSES: ALL RISKS」 · 「CLAIMS TO BE PAYABLE IN …」 も行に · `lc_read_one.mjs --image` (文字層が崩れた L/C を画像で 2 回) · `--put` = 要件も作って `_READ` (lc_read/2) へ (`addRequirements`) <br> **v1.0**: L/C 「書類別の要件」 (`lc_req/1` · `_READ` の `doc_requirements` = lc_read/2 の中身 · 2026-11-29 토르_41)** — 判読の頭 (lc_text の全タグ) + 保管所 46A / 47A (Amend 反映済み) → 条項 全部 → 要件の行 (規則 = 11/23 fd_full `req_build` の移植 · 45A 規則 · タグ表 `TAG_TABLE` · 残りだけ AI 2 回 `aiRequest` / `aiJudge` · 2 回で書類が違う行 = 不明) → 書類ごと (`by_doc` · 47A 「全書類」 は書類ごとに広げて除外) → **配分率 (未配分 0 で判読 終わり)** · 職員の直し `noteCheck` (L/C 原文に無い = 反映 0) · 純粋 (fs · fetch 0) · 書類ツール は commit + sha256 固定で読む · 試験 `tests/lc_req` |
| `tests/acl_bench` · `tests/bl_bench` · `tests/fd_bench` · `tests/a1_bench` · `tests/compass_write_test` | node 시험 (가짜 데이터만 · 네트워크 0) |

- **書類ツール (DOC_TOOL) 이 이 엔진을 쓴다** — DOC_TOOL 은 `acl_bench.html` · `bl_bench.html` 을 **커밋 + sha256 으로 고정**해서 raw 로 읽는다 (복사하지 않음). 엔진을 고치면 → push → 그 커밋 · sha256 을 DOC_TOOL `CLAUDE.md` §5 와 `index.html` (`ACL_ENGINE` · `BL_ENGINE`) 에 넣는다 (한 토르가 순서대로 · 버전을 다시 맞추는 일 0).
- 엔진 안의 규칙 표는 **한 곳**: 형태 대응 `CNTR_TYPES` · 표시칸 `DISP` · 乙仲様式 `NA_MAP` · `CT_ONLY` · `PRINTED` · 체크포인트 `CP_OPS` · B/L `OTHER_CT` 등. 같은 규칙을 두 군데 쓰지 않는다.

## 2. 시험

```bash
# Windows 는 반드시 줄 끝을 바꾸지 않게 (sha256 · 바이트 비교 시험이 깨짐)
git clone -c core.autocrlf=false https://github.com/MHLEE205/CONTRACT_SEND.git
cd CONTRACT_SEND/tests/acl_bench && npm install && node run_all.js   # ✅ ALL PASS
cd ../bl_bench && npm install && node run_all.js                     # ALL PASS
cd ../fd_bench && node run_all.js                                      # ALL PASS (npm install 필요 없음)
```

- node 18 이상. 일부 시험은 `git show <옛 커밋>:acl_bench.html` 로 **전 판과 바이트 비교**를 하므로 **클론 (git 기록) 에서** 돌린다.
- `tests/bl_bench/mask_browser.js` 는 playwright 가 없으면 건너뜀.
- `tests/a1_bench` · `tests/compass_write_test` 는 각자 `npm install` 필요 (이 PC 에 없으면 그 묶음만 실패 — 엔진 변경과 무관한지 HEAD 에서도 같은지 확인).

## 3. 지켜야 할 규칙

0. **새 체크포인트 (v0.18 · fd v0.1 · 형님 F2)** — 마스터 追加 줄에 `engine_key` 가 있으면 엔진 코드 (`ACL.CP_CODE` · `FD.CHECKS`) 가 판정. 상태가 有効 이 아니면 결과는 `trial:true` · 전체 판정에 0 영향. 有効 전환은 형님 승인 (承認の安全装置 그대로).

1. **버전** — 각 html 의 `LEENAI.init({ … version:'x.y' … })` 1곳 (+ bl-core `VERSION`) · 맨 위 주석에 「vX.Y (날짜 · 지시서 · 형님 결정) 무엇을」 한 줄. 시험의 버전 기대값도 같이.
2. **푸터** 「✦ Powered by LEENAI Automation System」 유지.
3. **직원 화면 = 일본어 · 한글 0** (`tests/bl_bench/hangul.js` 가 bl_bench · acl_bench 를 봄). 판정 값은 코드 (영문) · 화면 글자는 표.
4. **판정을 바꾸는 수정은 전후 비교 필수** — 2026 ACL 전체 (NACCS · 스캔 NACCS · 乙仲様式) · B/L Draft 를 옛 커밋 ↔ 새 판으로 돌려 **판정 변화 목록**을 보고서에. 허용 변화 (지시서) 로 설명되지 않는 변화 0. AI 는 다시 부르지 않고 `ACL_bench/_scan_ai/{sha256}.json` · `{sha256}.other.json` 저장본을 쓴다.
5. **쓰기** — 엔진 · 시험 화면은 COMPASS · MASTER 를 쓰지 않는다 (예외는 지시서에 적힌 것만 · 예: `cp_trial --write`). SharePoint 쓰기 = `古紙/-. AI 活用/D-00/ACL_bench/` 실행 폴더 · `_scan_ai/` (새 파일만 · 덮어쓰기 0).
6. **乙仲별 과거 오기** `ACL_bench/otsunaka_mistakes.json` (schema `otsunaka_mistakes/1` · 乙仲 = 짧은 이름 `otsunaka` · 정식 이름 `otsunaka_full` · 번호 `otsunaka_id` · 바꾸기 전 `ACL_bench/_backup/` 에 사본) = **사람이 확인한 것만** · 엔진은 읽기만 (`pastMistakes`) · 새 「誤字の疑い」 는 summary.md 의 후보 표로만 (자동 추가 0).
7. **실제 값은 레포에 넣지 않는다** — 시험은 가짜 번호 (`TEST…` · `2699` · `SAMPLE` · `example.test`) · GUID 는 `00000000-0000-4000-8000-…` (`tests/acl_bench/run_all.js` 가 확인). **금지 목록도 값을 적지 않는다** (R60 · D-00 결정 #57 ④): 실제 값 금지 목록 = `tests/acl_bench/real_hash.js` 의 [길이 · 굴림 12 bit · sha16 (sha256("REAL:"+값) 앞 16 · 릴레이 push 검사와 같은 함수)] 92 개 · 옛 쪼갠 목록은 git `a09478d` 에만 (그 시험이 거기서 꺼내 「옛 값을 모두 잡음」 확인 · 값 출력 0). 실자료 확인 스크립트 · 결과는 레포 밖 (PC 작업 폴더 → SharePoint 실행 폴더 `scripts/`).
8. **보안 grep** — push 전 `ghp_ · github_pat_ · sk-ant · client_secret · AKIA` 0.

## 4. 키 · 토큰 (출력 금지)

- **Anthropic API 키**: Mac = 키체인 `LEENAI_ANTHROPIC_API_KEY` → 없거나 다른 OS = 환경변수 `LEENAI_ANTHROPIC_API_KEY` (회사 PC 는 사용자 환경변수). `tools/acl_scan_ai.mjs` · `lc_read_one.mjs` 의 `apiKey()`. **값을 화면 · 파일 · 로그 · 오류에 내지 않는다** (있는지 · 형식만).
- **Microsoft 토큰 (Graph · COMPASS)**: `tools/ms_token.mjs` 한 곳 — Mac = `~/thor_work/venv/bin/python` + `~/thor_work/d00_acl_survey/ms.py` · Windows = `~/thor_work/bl_supp/tok.py` (`graph` · `dv` · `write`). 환경변수 `MS_PY` · `MS_DIR` · `MS_TOK` 로 장소 변경. 없으면 분명한 오류 (값 0).
- 브라우저 화면은 LEENAI_COMMON 로그인 (MSAL) — 키는 그 브라우저의 localStorage (`leenai_apikey_v1`) 만.

## 5. AI 비용

- AI 를 부르는 곳 = 스캔 · 乙仲様式 ACL 판독 (`scanReadBrowser` · `acl_scan_ai.mjs`) · **「読めず」 칸 3 번째 판독 (`scanR3For` · `acl_scan_r3.mjs` — 그 칸만 · 300 dpi 잘라 2 회 · 체크 칸은 ☒/☐ 만)** · **보험증권 앞면 (`FD.INS_AI` — 보험 쪽 1 ~ 2 쪽 · 2 회 같은 값만 · 부르는 곳 = 書類ツール 브라우저)** · L/C 판독 (`lc_read_one`) · A1 추천 · **TO BANK 쪽 판별 (`FD.AI` — 프롬프트 · 읽는 법은 fd-core · 부르는 곳은 書類ツール 브라우저 · 2 회 같을 때만 · 회색 150 dpi · 문구 판정 안 함)**.
- **같은 파일은 다시 읽지 않는다** (sha256 저장본) · 실행 전 예상 비용 · 실행 후 실제 비용을 보고서에. 한 번 실행 상한은 지시서 (없으면 **US$10** — 넘을 것 같으면 멈추고 보고).
- 회귀 · 전후 비교는 **AI 0** (저장본만).

## 6. 시작 · 끝 순서

1. Drive `LEENAI(CLAUDE)/1. THOR/THOR_작업현황.md` 를 **먼저 읽는다** (다른 토르가 CONTRACT_SEND · DOC_TOOL 작업 중이면 멈춤).
2. `git clone -c core.autocrlf=false` → HEAD 확인 · 시험 ALL PASS.
3. 작업 → 시험 → 전후 비교 → 보안 grep → `git -c user.name="THOR" -c user.email="…" commit` (`[D-00] acl_bench vX → vY — …`) → `git push origin main`.
4. Pages 크기 · sha256 = raw 확인 → DOC_TOOL 고정 (위 §1).
5. 보고서 (Drive `D-00 D영역통합/`) · 작업 현황 · 작업 폴더 삭제 — **PC 에는 아무것도 남기지 않는다**.

---
✦ Powered by LEENAI Automation System
