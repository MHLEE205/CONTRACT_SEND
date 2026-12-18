// lc_req_lib.mjs — L/C 「書類別の要件」 (doc_requirements) · lc_read/2 (토르_41 · 2026-11-29)
// v1.1 (토르_42 · 2026-11-29 · 형님 N101 「SWB 인지 OBL 인지」): B/L の形 bl_form (OBL / SWB / SURRENDERED / ANY) · 書類の束の名前 doc_names.BL · 形ごとの通数
// L/C を一度だけ読む: 判読の頭 (lc_text の構造部分 · 全タグ) と 保管所 (_READ · Amend 反映済みの 46A / 47A) から
//   条項 (全部) → 要件の行 (規則 = 11/23 fd_full req_build の移植 · 残りだけ AI 2 回) → 書類ごと → 配分率 (未配分 0 で 判読 終わり)
// 純粋な関数だけ (fs · fetch なし) — 書類ツール (ブラウザ) も node も同じものを import して使う。AI は呼ぶ側が実行する。
// 実際の取引の値はここに書かない (公開レポ)。

export const REQ_SCHEMA = 'lc_req/1';
export const REQ_VER = '1.2';
export const FOOTER = '✦ Powered by LEENAI Automation System';

/* 書類の コード → 表示 (順 = 画面の順) */
export const DOCS = [
  ['IV', 'Commercial Invoice'], ['PL', 'Packing List'], ['BL', 'B/L · SWB'], ['INS', 'Insurance'], ['CO', 'Certificate of Origin'],
  ['QQ', 'Quantity & Quality Certificate'], ['BENE', "Beneficiary's Certificate"], ['CERT', 'Free Time / Shipping Line Certificate'],
  ['DRAFT', 'Draft (手形)'], ['LABEL', 'Label · その他の書類'], ['MAIL', 'メール · 送付 (行動)'], ['BOOKING', 'ブッキング (船 · コンテナ)'],
  ['SET', '銀行提出セット'], ['NONE', '参考 · 該当なし'],
];
export const DOC_JA = Object.fromEntries(DOCS);
export const WHEN_JA = {BOOKING: 'ブッキング', DOC: '当社書類', BL: 'B/L · SWB', BANK: '銀行提出セット', ACTION: '行動 (メール等)', INFO: '情報'};

/* ─── 文字 ───────────────────────────────────────────── */
export function fixCodes(s){ return String(s || '').replace(/(?<![A-Z0-9])HEX(?![A-Z0-9])/g, '#').replace(/\(AT\)/g, '@'); }
export function norm(s){ let t = String(s || '').toUpperCase().replace(/　/g, ' '); t = t.replace(/--- PAGE \d+ ---/g, ' ').replace(/\s*CHK:[0-9A-F]{12}\s*$/, ''); return fixCodes(t).replace(/\s+/g, ' ').trim(); }
export function compact(s){ return norm(s).replace(/[^A-Z0-9#@/]/g, ''); }
export function quoteIn(q, text){ return compact(text).indexOf(compact(q)) >= 0; }
/* 同じ文の条項 (番号だけ違う) = 同じ鍵 (AI の結果を使い回す) — 11/23 ai_split の dkey と同じ */
export function dkey(q){ return compact(String(q || '').replace(/^\s*(\+{1,3}|\d{1,2}\s*[.)/:\-]|\(\d{1,2}\)|[A-Z]\))\s*/, '')); }

/* ─── 条項を集める ──────────────────────────────────── */
const HEAD_END = /^(?:【태그 넘김|={5,})/;
const ITEM_RE = /^\s*\[(4[5-7]A)-(\d+)\]\s*(.*)$/;
const TAG_RE = /^:([0-9]{2}[A-Z]?):\s*([^=]*?)\s*=\s*(.*)$/;
const TAG_HEAD = /^:([0-9]{2}[A-Z]?):\s*(.*)$/;
/* lc_text の頭 (構造の判読) — 全タグの行 · 45A / 46A / 47A の番号付きの項目 */
export function textClauses(txt){ const head = [], items = {}; let cur = null;
  for(const line of String(txt || '').split('\n')){
    if(HEAD_END.test(line)) break;
    const it = line.match(ITEM_RE);
    if(it){ const body = it[3].replace(/\s*CHK:[0-9A-F]{12}\s*$/, '').trim(); if(body && body !== '.') items[it[1] + '-' + (+it[2])] = body; cur = null; continue; }
    const m = line.match(TAG_RE);
    if(m){ if(/^4[5-7]A$/.test(m[1])){ cur = null; continue; } cur = {key: ':' + m[1], tag: m[1], label: m[2].trim(), quote: m[3].trim()}; head.push(cur); continue; }
    const h = line.match(TAG_HEAD); if(h){ cur = /^4[5-7]A$/.test(h[1]) ? null : {key: ':' + h[1], tag: h[1], label: h[2].trim(), quote: ''}; if(cur) head.push(cur); continue; }
    if(cur && /^\s+\S/.test(line)) cur.quote = (cur.quote ? cur.quote + ' / ' : '') + line.trim();
  }
  return {head, items}; }
/* 保管所 (_READ) の 46A · 47A (Amend 反映済み) — 47A が 46A の一覧に混ざったものは 1 回だけ (req_build の store_clauses) */
export function storeClauses(rec){ const cl = [], mixed = [];
  for(const d of rec.docs_46A || []){ const m = String(d.loc || '').match(/(46A|47A)-(\d+)/), key = m ? m[1] + '-' + (+m[2]) : (d.loc || '?');
    if(key.startsWith('47A')){ mixed.push(key); continue; }
    cl.push({key, sec: '46A', quote: d.quote || '', doc_type: d.doc_type, originals: d.originals, copies: d.copies, loc: d.loc}); }
  const seen = {};
  for(const d of rec.conditions_47A || []){ const m = String(d.no || '').match(/47A-(\d+)/); let key = m ? '47A-' + (+m[1]) : d.no;
    if(seen[key]){ seen[key]++; key = key + String.fromCharCode(96 + seen[key]); } else seen[key] = 1;
    cl.push({key, sec: '47A', quote: d.quote || '', loc: d.no}); }
  return {cl, mixed}; }

/* ─── 行 ──────────────────────────────────────────── */
const NUMW = {ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5, SIX: 6, TRIPLICATE: 3, DUPLICATE: 2};
const num = s => { if(s == null) return null; const t = String(s).trim().toUpperCase(); return /^\d+$/.test(t) ? +t : (NUMW[t] || null); };
function mkCtx(rec){ const ap = rec.applicant || {}, bl = rec.bl || {};
  return {rec, lc_no: rec.lc_no || '', po: rec.po || '', issue: rec.issue_date || '', app_name: String(ap.name || '').trim(), app_addr: String(ap.address || '').trim(),
    goods: (rec.goods || [{}])[0] || {}, cons_text: bl.consignee_text, cons_bank: bl.consignee_bank, currency: (rec.amount && rec.amount.currency) || 'USD', rows: [], bad: []}; }
function row(ctx, cl, part, when, docs, check, expect, o){ o = o || {}; if(typeof docs === 'string') docs = [docs]; const q = norm(cl.quote), p = part ? norm(part) : q;
  if(part && q.indexOf(p) < 0){ ctx.bad.push({source: cl.key, part: p.slice(0, 80)}); return; }
  const r = {source: cl.key, quote: p, when, docs, check, expect: expect === undefined ? null : expect, topic: o.topic || '', severity: o.sev || '相違', ja: o.ja || '', by: o.by || 'code'};
  if(o.except) r.except = o.except; if(o.note) r.note = o.note; if(o.status) r.status = o.status; ctx.rows.push(r); }
const grab = (re, q) => q.match(re);
const DOCMAP = {'IV': 'IV', 'PL': 'PL', 'B/L': 'BL', 'INS': 'INS', 'Q&Q': 'QQ', 'C/O': 'CO', 'BENE_CERT': 'BENE', 'FREE_TIME_CERT': 'CERT'};
const W = '(\\d+|ONE|TWO|THREE|FOUR|FIVE|SIX)';
export function countExpect(q){ const e = {}; let m;
  m = q.match(new RegExp('IN\\s+' + W + '\\s+ORIGINALS?')); e.original = m ? num(m[1]) : null;
  if(/IN TRIPLICATE/.test(q)) e.original = 3;
  m = q.match(new RegExp(W + '\\s+COPIES')); if(m && !/NON[- ]NEGOTIABLE COPIES/.test(q.slice(m.index, m.index + m[0].length + 20))) e.copy = num(m[1]);
  m = q.match(new RegExp('(?:PLUS|AND)\\s+' + W + '\\s+NON[- ]?NEGOTIABLE')); e.non_negotiable = m ? num(m[1]) : null;
  m = q.match(new RegExp(W + '\\s+NON[- ]NEGOTIABLE COP')); if(m) e.non_negotiable = num(m[1]);
  m = q.match(/\b(\d)\/(\d)\s+ORIGINAL/); if(m){ e.original = +m[1]; e.set_of = +m[2]; }
  if(/FULL SET/.test(q)) e.full_set = true;
  m = q.match(new RegExp('IN\\s+' + W + '\\s+ORIGINAL AND\\s+' + W + '\\s+DUPLICATE')); if(m){ e.original = num(m[1]); e.duplicate = num(m[2]); }
  m = q.match(new RegExp(W + '\\s+PHOTO\\s*COPIES')); if(m) e.copy = num(m[1]);
  m = q.match(new RegExp('IN\\s+' + W + '\\s+ORIGINAL\\b')); if(m && e.original == null) e.original = num(m[1]);
  if(/^\d*\.?\s*ORIGINAL MARINE/.test(q)) e.original = e.original || 1;
  return Object.fromEntries(Object.entries(e).filter(([, v]) => v != null)); }

/* 46A (req_build r46 の移植) */
function r46(ctx, cl){ const q = norm(cl.quote), dt = cl.doc_type, d = DOCMAP[dt] || 'OTHER'; let m;
  let ce = countExpect(q.replace(/TOGETHER WITH .*$/, '')); if(d === 'OTHER' && q.indexOf('SECURITY LABEL') >= 0) ce = {copy: 1};
  let alt = null;
  if(/POLICY\s*\/?\s*(OR\s+)?CERTIFICATE/.test(q)) alt = ['INS_POLICY', 'INS_CERT'].concat(q.indexOf('DECLARATION') >= 0 ? ['INS_DECL'] : []);
  if(/BILLS? OF LADING OR MULTIMODAL/.test(q)) alt = ['BL', 'MTD'];
  if(/TELEX RELEASED OR SURRENDERED BILL OF LADING OR NON NEGOTIABLE SEA WAYBILL/.test(q)) alt = ['BL_SURRENDERED', 'SWB'];
  if(d === 'CERT') alt = ['CERT_LINE', 'BENE', 'BL_CLAUSE'];
  if(d === 'OTHER' && q.indexOf('SECURITY LABEL') >= 0) alt = ['IV_LABEL', 'LABEL', 'INSP_REPORT', 'PIR'];
  const first = q.split(/,|\bMADE OUT\b|\bINDICATING\b|\bMUST\b|\bFOR\b|\bISSUED\b|\bCOVERING\b|\bSHOWING\b|\bCERTIFYING\b|\bEVIDENCING\b/)[0];
  const dd = d === 'OTHER' ? 'LABEL' : d;
  row(ctx, cl, first, 'BANK', alt ? {any_of: alt, doc: dd} : [dd], 'count', Object.keys(ce).length ? ce : {present: true}, {topic: 'count:' + dd, ja: (dt || d) + ' を L/C の通数どおり銀行に出す' + (alt ? ' (いずれか)' : '')});
  if(/(?<!NOT )\bSIGNED\b/.test(q)){ const s = q.match(/SIGNED [A-Z ]+?(?=IN |$|,)/); row(ctx, cl, s ? s[0] : 'SIGNED', 'BANK', [dd], 'format', 'signed', {topic: 'signed', ja: '署名があること (目で確認)'}); }
  m = q.match(/ISSUED BY (?:THE )?([A-Z ]+?(?: OR (?:THE )?[A-Z ]+?)?)(?=\.|,|$| SHOWING| CERTIFYING| FREE)/);
  if(m && d !== 'INS') row(ctx, cl, m[0], 'DOC', [dd], 'issuer', m[1].trim(), {topic: 'issuer', ja: '発行者 = ' + m[1].trim()});
  if(d === 'IV'){
    m = q.match(/MUST SHOW (.+)$/);
    if(m) for(let it of m[1].split(/,\s*|\s+AND\s+(?!DATE)/)){ it = it.trim().replace(/\.$/, ''); if(!it) continue;
      const exp = {'NAME OF GOODS': [ctx.goods.grade], 'QUANTITY': [ctx.goods.quantity], 'UNIT PRICE': [ctx.goods.unit_price], 'LC NO AND DATE': [ctx.lc_no, ctx.issue]}[it] || [it];
      row(ctx, cl, it, 'DOC', ['IV'], 'has_text', exp, {topic: 'iv_show:' + it, ja: 'Invoice に ' + it}); }
    if(/F\.O\.B\. VALUE/.test(q)){ const p = q.match(/INDICATING F\.O\.B\. VALUE.*SEPARATELY/); if(p) for(const [k, e] of [['FOB', ['FOB', 'F.O.B.', 'FREE ON BOARD']], ['FREIGHT', ['FREIGHT']], ['INSURANCE', ['INSURANCE PREMIUM', 'INSURANCE']]]) row(ctx, cl, p[0], 'DOC', ['IV'], 'has_text', e, {topic: 'iv_split:' + k, ja: 'Invoice に ' + k + ' 金額を別に書く'}); }
  }
  if(d === 'IV' || d === 'PL') for(const mm of q.matchAll(/(PURCHASE ORDER NUMBER|CONTRACT NUMBER)\s*\(([^)]+)\)/g)) row(ctx, cl, mm[0], 'DOC', [d], 'has_text', [mm[2]], {topic: 'po_contract_no', ja: mm[1] + ' ' + mm[2] + ' を記載'});
  if(d === 'PL'){ m = q.match(/SHOWING THE TOTAL GROSS WEIGHT, NET WEIGHT AND NUMBER OF BALES IN EACH CONTAINER/); if(m) row(ctx, cl, m[0], 'DOC', ['PL'], 'format', 'per_container:GROSS,NET,BALES', {topic: 'pl_per_container', ja: 'コンテナごとに総重量・正味重量・梱包数'}); }
  if(d === 'BL'){
    m = q.match(/(?:MADE OUT )?TO (?:THE )?ORDER OF (.+?)(?= MARKED|,? SPECIFYING| NOTIFY|$)/);
    if(m){ const tgt = m[1].trim().replace(/,$/, '').trim(); row(ctx, cl, m[0], 'BL', ['BL'], 'value', {field: 'consignee', text: m[0].replace('MADE OUT ', '').trim(), name: tgt === 'APPLICANT' ? [ctx.app_name] : [tgt]}, {topic: 'bl_consignee', ja: 'B/L Consignee を L/C の文言どおり'}); }
    m = q.match(/MARKED\s+'?FREIGHT PREPAID'?/); if(m) row(ctx, cl, m[0], 'BL', ['BL'], 'has_text', ['FREIGHT PREPAID'], {topic: 'bl_freight', ja: 'B/L に FREIGHT PREPAID'});
    m = q.match(/NOTIFY PARTY\s*:\s*(.+)$/); if(m) row(ctx, cl, m[0], 'BL', ['BL'], 'value', {field: 'notify', text: m[1]}, {topic: 'bl_notify', ja: 'Notify を L/C の文言どおり (TAX ID 含む)'});
    m = q.match(/SPECIFYING THE APPLICANT AS NOTIFY PARTY WITH (TEL[^ ]* ?[\d\- ]+EXT\.? ?\d+)/); if(m) row(ctx, cl, m[0], 'BL', ['BL'], 'value', {field: 'notify', name: [ctx.app_name], extra: [m[1]]}, {topic: 'bl_notify', ja: 'Notify = Applicant + 電話番号'});
    m = q.match(/NOTIFY APPLICANT(?: WITH FULL NAME AND ADDRESS)?/); if(m && q.indexOf('AS FOLLOWING FORMAT') < 0) row(ctx, cl, m[0], 'BL', ['BL'], 'value', {field: 'notify', name: [ctx.app_name], address: m[0].indexOf('FULL NAME AND ADDRESS') >= 0}, {topic: 'bl_notify', ja: 'Notify = Applicant' + (m[0].indexOf('ADDRESS') >= 0 ? ' (名前と住所)' : '')});
    m = q.match(/SHOWING CONSIGNEE AND NOTIFY APPLICANT AS FOLLOWING FORMAT:\s*(.+?)(?=, SHOWING THE NAME|$)/); if(m) row(ctx, cl, m[0], 'BL', ['BL'], 'format', {field: 'consignee+notify', segments: m[1].split('#').map(s => s.trim())}, {topic: 'bl_vn_format', ja: 'Consignee / Notify をベトナム形式 (#区切り) で'});
    m = q.match(/(?:AND )?(?:INDICATING THE CREDIT NUMBER|MENTIONING THIS LC NO)/); if(m) row(ctx, cl, m[0], 'BL', ['BL'], 'has_text', [ctx.lc_no], {topic: 'lc_no', ja: 'B/L に L/C 番号'});
    m = q.match(/SHOWING THE NAME AND ADDRESS OF SHIPPING AGENT AT \(PLACE\) ([A-Z ,]+?)(?=\.|$)/); if(m) row(ctx, cl, m[0], 'BL', ['BL'], 'agent', {place: m[1].trim(), need: ['NAME', 'ADDRESS']}, {topic: 'bl_agent', ja: '揚地代理店 (' + m[1].trim() + ') の名前・住所'});
    m = q.match(/CLEAN ON BOARD|CLEAN 'ON BOARD'/); if(m) row(ctx, cl, m[0], 'BL', ['BL'], 'has_text', ['ON BOARD'], {topic: 'bl_onboard', ja: 'ON BOARD の表示 (原本で日付)'});
    m = q.match(/IF MULTIMODAL TRANSPORT DOCUMENT IS PRESENTED.+?PORT OF LOADING\.?/); if(m) row(ctx, cl, m[0], 'INFO', ['MTD'], 'conditional', 'MTD の時だけ', {topic: 'mtd_onboard', ja: '複合運送書類の時だけ On board 表記', sev: '参考'});
    m = q.match(/THE ON BOARD DATE WILL BE DEEMED AS SHIPMENT DATE.*$/); if(m) row(ctx, cl, m[0], 'INFO', ['BL'], 'info', null, {topic: 'shipment_date_rule', ja: '船積日の見なし方 (情報)', sev: '参考'});
  }
  if(d === 'INS'){
    m = q.match(/(?:FOR )?(110 ?PCT OF (?:THE )?(?:CIF |INVOICE )?VALUE|110PCT (?:OF )?INVOICE VALUE|FULL INVOICE VALUE PLUS 10 PER ?CENT|FULL CIF VALUE PLUS 10 ?(?:PERCENT|PCT))/); if(m) row(ctx, cl, m[0], 'DOC', ['INS'], 'value', {insured_pct_min: 110}, {topic: 'ins_amount', ja: '保険金額 ≥ Invoice 金額 × 110%'});
    for(const mm of q.matchAll(/(ICC\s*\((?:A|B|C)\)|INSTITUTE CARGO CLAUSES\s*(?:\((?:A|B|C|ALL RISKS)\)|A \(ICC 2009\)|:?\s*ICC\s*\((?:A|B|C)\))|INSTITUTE WAR CLAUSES(?: \(CARGO\))?|INSTITUTE STRIKES?,? RIOTS? AND CIVIL COMMOTIONS? CLAUSES|INSTITUTE STRIKES CLAUSES \(CARGO\)|INSTITUTE \(TPND\)|MARINE AND WAR RISK|INSTITUTE CARGO CLAUSES\s*:\s*ALL RISKS)/g)) row(ctx, cl, mm[0], 'DOC', ['INS'], 'has_text', [mm[0]], {topic: 'ins_clause', ja: '担保条件 ' + mm[0]});
    m = q.match(/CLAIMS? (?:TO BE )?PAYABLE (?:IN|AT) ([A-Z ]+?)(?=,| IN THE| WITH|$)/);   /* v1.1: 「CLAIMS TO BE PAYABLE IN KOREA」 も */ if(m && m[1].trim() !== 'DESTINATION') row(ctx, cl, m[0], 'DOC', ['INS'], 'has_text', [m[1].trim()], {topic: 'ins_claims', ja: '保険金支払地 ' + m[1].trim()});
    m = q.match(/IN THE (?:SAME )?CURRENCY (?:OF|AS THAT OF) (?:THE )?(CREDIT|DRAFT)|IN THE CURRENCY OF (?:THE )?(?:CREDIT|DRAFT)/); if(m) row(ctx, cl, m[0], 'DOC', ['INS'], 'has_text', [ctx.currency], {topic: 'ins_currency', ja: '保険の通貨 = L/C 通貨'});
    m = q.match(/ENDORSED IN BLANK|BLANK ENDORSED/); if(m) row(ctx, cl, m[0], 'BANK', ['INS'], 'format', 'blank_endorsed', {topic: 'ins_endorse', ja: '白地裏書 (裏面 · 目で確認)'});
    m = q.match(/MADE OUT OR ENDORSED TO THE ORDER OF ([^,]+)/); if(m) row(ctx, cl, m[0], 'DOC', ['INS'], 'has_text', [m[1].trim()], {topic: 'ins_assured', ja: '被保険者 / 裏書先 = L/C の銀行'});
    m = q.match(/INDICATING (?:THE )?NUMBER OF ORIGINAL(?: FOLDS)?(?: ISSUED)?/); if(m) row(ctx, cl, m[0], 'DOC', ['INS'], 'has_text', ['ORIGINAL'], {topic: 'ins_orig_count', ja: '発行通数を記載'});
    m = q.match(/SHOWING THE CLAIM PAYABLE AGENCY OR SURVEY AGENT OR SETTLEMENT AGENT \(WITH NAME AND FULL ADDRESS STATED\) WHICH IS LOCATED IN ([A-Z ,]+?)(?= IN THE|$)/); if(m) row(ctx, cl, m[0], 'DOC', ['INS'], 'has_text', [m[1].trim().replace(/,$/, '')], {topic: 'ins_agent', ja: m[1].trim() + ' の保険代理店 (名前・住所)'});
    m = q.match(/(?:COVERED BY BENEFICIARY )?UP TO ([A-Z ,]+PORT[A-Z ,]*)$|TO ([A-Z ]+)'S WAREHOUSE \(ADDRESS:[^)]+\)|FROM POINT OF ORIGIN TO BUYER'S WAREHOUSE IN ([A-Z]+)/);
    if(m){ const dest = String(m[1] || m[2] || m[3] || '').trim().replace(/,$/, ''); row(ctx, cl, m[0], 'DOC', ['INS'], 'has_text', [dest.split(',')[0]], {topic: 'ins_route', ja: '保険区間の終点 ' + dest}); }
    m = q.match(/IN NEGOTIABLE FORM/); if(m) row(ctx, cl, m[0], 'DOC', ['INS'], 'format', 'negotiable', {topic: 'ins_negotiable', ja: '流通性のある形式'});
    m = q.match(/IRRESPECTIVE OF PERCENTAGE/); if(m) row(ctx, cl, m[0], 'INFO', ['INS'], 'info', null, {topic: 'ins_iop', ja: '免責歩合なし (情報)', sev: '参考'});
    m = q.match(/EVIDENCING CLAIMS PAYABLE AT DESTINATION/); if(m) row(ctx, cl, m[0], 'DOC', ['INS'], 'has_text', ['DESTINATION'], {topic: 'ins_claims', ja: '保険金支払地 = 仕向地'});
  }
  if(d === 'BENE'){ m = q.match(/BENEFICIARY'S CERTIFICATE (CERTIFYING|EVIDENCING|STATING) THAT (.+)$/);
    if(m){ const body = m[2]; row(ctx, cl, m[0], 'DOC', ['BENE'], 'has_text', {certify: body}, {topic: 'bene_wording', ja: '受益者証明書の文言 (L/C どおり)'});
      const w = body.match(/WITHIN (\d+) WORKING DAYS AFTER SHIPMENT DATE/);
      if(/MAIL|FAX|SENT|COURIER/.test(body)) row(ctx, cl, w ? w[0] : body.slice(-60), 'ACTION', ['MAIL'], 'action', {to: 'APPLICANT', days: w ? +w[1] : null, what: body.indexOf('ADVICE') >= 0 ? 'shipment advice' : 'documents'}, {topic: 'action_mail', ja: '実際に Applicant へ送る (期限内) — 証明書の裏付け'}); } }
  if(d === 'CERT'){ const mft = q.match(/CERTIFICATE FOR FREE TIME.+?DESTINATION PORT/) || q.match(/[^.]*FREE TIME[^.]*/);
    row(ctx, cl, mft ? mft[0] : q.slice(0, 80), 'DOC', {any_of: ['CERT_LINE', 'BENE', 'BL'], doc: 'CERT'}, 'has_text', ['FREE TIME'], {topic: 'free_time', ja: '揚地フリータイム (船会社か受益者の証明 · B/L の記載でも可)'});
    m = q.match(/FREE TIME CLAUSE ON B\/L IS ACCEPTABLE/); if(m) row(ctx, cl, m[0], 'INFO', ['BL'], 'allow', 'BL_CLAUSE', {topic: 'allow_alt_doc', ja: 'B/L 上の記載で代替可', sev: '参考'}); }
  if(d === 'OTHER' && q.indexOf('SECURITY LABEL') >= 0){ m = q.match(/TOGETHER WITH 2\/3 ORIGINAL DOCUMENTS/); if(m) row(ctx, cl, m[0], 'BANK', ['LABEL'], 'info', '原本書類と一緒に提出', {topic: 'label_with_set', ja: '原本セットと一緒に出す', sev: '参考'}); }
}

/* 47A (req_build RULES47 の移植) — [topic, re, when, docs, check, expect, ja, sev, except] */
const R = (topic, re, when, docs, check, expect, ja, sev, exc) => ({topic, re, when, docs, check, expect, ja, sev: sev || '相違', exc});
const RULES47 = [
  R('all_docs_lc_po', /ALL SHIPPING DOCUMENTS MUST SHOW THE PURCHASE ORDER NUMBER AND L\/C NUMBER/, 'DOC', 'ALL', 'has_text', c => [c.po, c.lc_no], '全船積書類に PO 番号と L/C 番号'),
  R('all_docs_lc', /ALL (?:REQUIRED )?DOCUMENTS (?:INCLUDING DRAFTS )?MUST (?:INDICATE|BEAR) OUR (?:LC|CREDIT) NUMBER(?:, EXCEPT FOR BILL OF LADING AND POLICY\/CERTIFICATE OF INSURANCE)?/, 'DOC', 'ALL', 'has_text', c => [c.lc_no], '全書類に L/C 番号'),
  R('all_docs_order_no', /ALL SHIPPING DOCUMENTS MUST INDICATE ORDER NO\.\s*([\d/]+)/, 'DOC', 'ALL', 'has_text', (c, m) => ['ORDER NO. ' + m[1]], '全船積書類に ORDER NO.'),
  R('english', /(?:ALL (?:DRAFT\(S\) AND |REQUIRED )?DOCUMENTS.*?MUST BE (?:ISSUED|MADE(?: OUT)?) IN ENGLISH|ALL DOCUMENTS (?:INCLUDING DRAFTS )?MUST BE ISSUED IN ENGLISH|UNLESS OTHERWISE STIPULATED IN THE CREDIT, ALL DOCUMENTS MUST BE ISSUED IN ENGLISH)/, 'DOC', 'ALL', 'format', 'english', '英語で作成 (当社書類は英語 → 自動 OK)', '参考'),
  R('preprinted_en', /PRE-PRINTED WORDING .*? ENGLISH/, 'DOC', 'ALL', 'format', 'english_preprinted', '印刷済み文言も英語 (併記可)', '参考'),
  R('signed_all', /ALL REQUIRED DOCUMENTS AND ITS ATTACHED LIST \(IF ANY\) MUST BE SIGNED AND\/OR STAMPED BY ISSUER/, 'BANK', 'ALL', 'format', 'signed_or_stamped', '全書類 (別紙含む) に発行者の署名か印', '相違', ['BL_SURRENDERED', 'SWB_COPY']),
  R('alteration_auth', /ANY ALTERATION OR CORRECTION OR DELETION OR INSERTION ON DOCUMENTS MUST BE AUTHENTICATED BY THE ISSUER/, 'BANK', 'ALL', 'format', 'no_unauthenticated_correction', '訂正は発行者の認証が必要', '注意'),
  R('present_via_bank', /(?:ALL REQUIRED )?DOCUMENTS MUST BE PRESENTED THROUGH (?:BENEFICIARY'S )?BANK/, 'BANK', ['SET'], 'info', null, '銀行経由で提出', '参考'),
  R('extra_copy_issuing', /(?:BENEFICIARY MUST PRESENT AN ADDITIONAL PHOTOCOPY OF EACH DOCUMENTS FOR OUR FILE|AN ADDITIONAL COPY\/PHOTOCOPY EACH OF DOCUMENTS PRESENTED ARE TO BE SUBMITTED FOR LC ISSUING BANK'S FILE)/, 'BANK', 'ALL', 'count', {issuing_bank_copy: 1}, '発行銀行用に全書類のコピーを 1 部ずつ追加'),
  R('disc_fee', /DISCREPANCY FEE|FEE OF USD ?\d+.*?(?:WAIVER|DISCREPAN)|FOR EACH PRESENTATION OF DISCREPANT/, 'INFO', ['NONE'], 'info', null, 'ディスクレ手数料 (情報)', '参考'),
  R('refusal_hold', /NOTICE OF REFUSAL|NOTWITHSTANDING THE PROVISIONS OF UCP600/, 'INFO', ['NONE'], 'info', null, '拒絶時の書類の扱い (情報)', '参考'),
  R('advising', /ADVISING BANK IS AUTHORIZED|ADVISE THIS CREDIT RECEIVED FROM/, 'INFO', ['NONE'], 'info', null, '通知銀行の情報', '参考'),
  R('sanctions', /SANCTIONS|ANTI-MONEY LAUNDERING|WE MUST COMPLY WITH ALL SANCTIONS/, 'INFO', ['NONE'], 'info', null, '制裁条項 (情報)', '参考'),
  R('pay_holiday', /PAYMENT DUE DATE FALLS ON/, 'INFO', ['NONE'], 'info', null, '支払日が休日の時 (情報)', '参考'),
  R('reimb', /MAY CLAIM REIMBURSEMENT|DRAFT NOT REQUIRED FOR NEGOTIATION/, 'INFO', ['SET'], 'info', null, '補償請求 / 手形不要 (情報)', '参考'),
  R('bl_agent', /BILL OF LADING MUST INDICATE NAME, ADDRESS AND TELEPHONE NUMBER OF SHIPPING AGENT IN ([A-Z]+)/, 'BL', ['BL'], 'agent', (c, m) => ({place: m[1], need: ['NAME', 'ADDRESS', 'TEL']}), '揚地代理店の名前・住所・電話'),
  R('thc_seller', /THC ARE BORNE BY SELLER/, 'BOOKING', ['BOOKING'], 'info', 'THC 売手負担', 'THC は売手負担 (ブッキング · 運賃)', '参考'),
  R('thc_prepaid', /THC PREPAID SHOULD BE MENTIONED ON B\/L OR SEPARATE CERTIFICATE ISSUED BY SHIPPING COMPANY/, 'BL', {any_of: ['BL', 'CERT_LINE'], doc: 'BL'}, 'has_text', ['THC PREPAID'], 'B/L か船会社証明に THC PREPAID'),
  R('mail_docs_3d', /WITHIN (\d+) WORKING DAYS AFTER B\/L DATE, BENEFICIARY MUST: A\. EMAIL TO/, 'ACTION', ['MAIL'], 'action', (c, m) => ({days: +m[1], what: 'copies of documents'}), 'B/L 日から n 営業日以内に書類コピーをメール'),
  R('courier_docs', /B\. SEND: .+? BY COURIER SERVICE/, 'ACTION', ['MAIL'], 'action', {what: 'courier'}, '書類を買手へクーリエ'),
  R('mail_advice_1d', /WITHIN (\d+) WORKING DAY AFTER SHIPMENT DATE, BENEFICIARY SHOULD E-MAIL/, 'ACTION', ['MAIL'], 'action', (c, m) => ({days: +m[1], what: 'shipment detail'}), '船積後 n 営業日以内に船積明細をメール'),
  R('max_cntr', /MAXIMUM AGGREGATE OF (\d+) CONTAINERS ON EACH B\/L/, 'BOOKING', ['BL'], 'value', (c, m) => ({max_containers: +m[1]}), 'B/L 1 本あたりコンテナの上限'),
  R('terminal', /MUST ARRIVE AT ICT/, 'BOOKING', ['BOOKING'], 'info', 'terminal', '揚地ターミナル指定 (ブッキング)', '注意'),
  R('no_reefer', /REEFER CONTAINER AND\/OR CONTAINER 45' ARE NOT ALLOWED/, 'BOOKING', ['BL'], 'value', {not_types: ['REEFER', "45'"]}, 'リーファー・45 フィート不可'),
  R('blocked_lines', /SHIPPING LINES ARE NOT ALLOWED/, 'BOOKING', ['BOOKING'], 'value', c => ({not_carriers: c._blocked}), '使えない船会社 (L/C の一覧)'),
  R('inspect_100', /CARGO TO BE INSPECTED 100PCT/, 'ACTION', ['BOOKING'], 'action', {what: 'inspection 100%'}, '全コンテナ検査'),
  R('free_time', /(\d+) DAYS FREE TIME DEMURRAGE AND DETENTION COMBINED AT DESTINATION PORT SHOULD BE MENTIONED ON B\/L OR ON A SHIPPING CERTIFICATE/, 'BL', {any_of: ['BL', 'CERT_LINE'], doc: 'BL'}, 'has_text', (c, m) => [m[1] + ' DAYS', 'FREE TIME'], '揚地フリータイム (B/L か船会社証明)'),
  R('one_ls', /ONE BL IS ONLY CONTAINS ONE LS/, 'BOOKING', ['BL', 'LABEL'], 'value', {ls_per_bl: 1}, 'B/L 1 本に LS 1 つ'),
  R('tolerance', /(?:TOLERANCE PLUS OR MINUS|\+\/-|PLUS OR MINUS|MORE OR LESS)\s*(?:IN )?(\d+)\s*(?:PCT|PERCENT)?|(\d+) PCT MORE OR LESS|DIFFERENCE OF (\d+) PCT/, 'INFO', ['NONE'], 'allow', (c, m) => ({tolerance_pct: +(m[1] || m[2] || m[3])}), '数量・金額の過不足許容', '参考'),
  R('field50', /FIELD 50 PLEASE ADD/, 'INFO', ['IV', 'PL'], 'info', null, 'Applicant 住所の追記 (50 欄)', '参考'),
  R('tax_id', /SHIPPER'S TAX ID NUMBER SHOULD BE MENTION ON INVOICE AND ON COLUMN SHIPPER ON B\/L/, 'DOC', ['IV', 'BL'], 'has_text', ['TAX ID'], 'Invoice と B/L Shipper 欄に輸出者の税番号'),
  R('bank_promo', /BILL DISCOUNTING/, 'INFO', ['NONE'], 'info', null, '銀行の宣伝 (情報)', '参考'),
  R('vessel_flag', /VESSEL FLAG SHOULD BE MENTION ON INVOICE OR PACKING LIST OR SHIPPING CERTIFICATE/, 'DOC', {any_of: ['IV', 'PL', 'CERT_LINE'], doc: 'IV'}, 'has_text', ['VESSEL FLAG'], '本船の国籍 (Invoice · PL · 船会社証明のどれか)'),
  R('prior_shipment', /SHIPMENT (?:DATE )?PRIOR TO LC ISSUANCE DATE IS (?:ALLOWED|ACCEPTABLE)/, 'INFO', ['NONE'], 'allow', 'shipment_before_issue', 'L/C 発行前の船積 可', '参考'),
  R('expired_fee', /LC EXPIRED FEE/, 'INFO', ['NONE'], 'info', null, '期限切れ手数料 (情報)', '参考'),
  R('pl_bl_same', /GROSS WEIGHT \(TOTAL GROSS WEIGHT\), TOTAL NET WEIGHT, TOTAL NUMBER OF BALES SHOWS ON PACKING LIST MUST BE SAME AS SHOW ON BILL OF LADING/, 'BL', ['PL', 'BL'], 'value', {same: ['GROSS', 'NET', 'BALES']}, 'PL と B/L の総重量・正味・梱包数が同じ'),
  R('third_party', /THIRD PARTY DOCUMENTS EXCEPT COMMERCIAL INVOICE AND THE DRAFT ARE ACCEPTABLE/, 'INFO', ['NONE'], 'allow', 'third_party_docs', '第三者書類 可 (Invoice · 手形を除く)', '参考'),
  R('typo_ok', /SPELLING MISTAKES\/TYPING ERRORS/, 'INFO', ['NONE'], 'allow', 'typo', '意味が変わらない綴り間違い 可', '参考'),
  R('deposit_full', /SECURITY DEPOSIT NUMBER ON B\/L MUST BE SHOWN FULL INFORMATION/, 'BL', ['BL'], 'has_text', ['DEPOSIT'], 'B/L に Security Deposit 番号 (全部)'),
  R('ins_warehouse_ok', /INSURANCE COVERING TO APPLICANT'S WAREHOUSE IS ACCEPTABLE/, 'INFO', ['INS'], 'allow', 'ins_to_warehouse', '保険は買手倉庫まで 可', '参考'),
  R('field57', /CONTINUE FIELD 57/, 'INFO', ['NONE'], 'info', null, '57 欄の続き (情報)', '参考'),
  R('same_marks', /INVOICE, PACKING LIST, B\/L MUST SHOW THE SAME SHIPPING MARKS/, 'BL', ['IV', 'PL', 'BL'], 'value', {same: ['SHIPPING MARK']}, 'Invoice · PL · B/L の荷印が同じ'),
  R('late_pres', /LATE PRESENTATION B\/L ACCEPTABLE/, 'INFO', ['NONE'], 'allow', 'late_presentation', '提示期間経過 B/L 可', '参考'),
  R('korea', /REGARD THE WORD 'KOREA' AS 'SOUTH KOREA'/, 'INFO', ['NONE'], 'allow', 'korea=south korea', "'KOREA' = 'SOUTH KOREA'", '参考'),
];
function blocked(q){ const m = q.match(/^(?:\d+\.\s*)?(.+?)\s+SHIPPING LINES ARE NOT ALLOWED/); if(!m) return [];
  return m[1].split(/,\s*(?:AND\s+)?|\s+AND\s+/).map(x => x.replace(/\s*\(.*?\)/g, '').replace(' SHIPPING', '').replace('-SUD', '').trim()).filter(Boolean); }
function r47(ctx, cl){ const q = norm(cl.quote); let hit = 0; ctx._blocked = blocked(q);
  for(const r of RULES47){ const m = q.match(r.re); if(!m) continue;
    if(r.topic === 'tolerance' && ctx.rows.some(x => x.topic === 'tolerance' && x.source === cl.key)) continue;
    const e = typeof r.expect === 'function' ? r.expect(ctx, m) : r.expect;
    const ex = r.topic === 'all_docs_lc' && m[0].indexOf('EXCEPT FOR BILL OF LADING') >= 0 ? ['BL', 'INS'] : r.exc;
    row(ctx, cl, m[0], r.when, r.docs, r.check, e, {topic: r.topic, ja: r.ja, sev: r.sev, except: ex}); hit++; }
  return hit; }

/* 45A の項目 (品名 · 数量 · 単価 · 金額 · 原産地 · 条件 · PO …) — 当てはまらない項目は AI へ */
const R45 = [
  [/^(?:TOTAL )?(?:QUANTITY|QTY)\b/, 'DOC', ['IV', 'PL'], 'value', 'goods_qty', 'Invoice · PL の数量 (許容範囲内)'],
  [/^(?:\d+\s*(?:PERCENT|PCT|%)\s*)?(?:MORE OR LESS|\+\/-)|(?:MORE OR LESS|\+\/-)\s*\d+\s*(?:%|PCT|PERCENT).*ACCEPTABLE|TOLERANCE/, 'INFO', ['NONE'], 'allow', 'tolerance', '数量・金額の過不足許容'],
  [/^(?:TERMS? OF (?:PRICE|DELIVERY)|PRICE TERMS?)\b/, 'DOC', ['IV'], 'has_text', 'trade_term', 'Invoice に価格条件 (L/C どおり)'],
  [/^(?:TAX (?:CODE|ID)|MST|IMPORT LICEN[CS]E|IMPORT PERMIT|LICEN[CS]E NO)\b/, 'DOC', ['IV', 'BL'], 'has_text', 'license', '税番号 · 輸入許可番号 (L/C どおり)'],
  [/^(?:OUT-?THROW|PROHIBITIVE|MOISTURE)/, 'DOC', ['QQ'], 'has_text', 'spec', '品質 · 仕様 (Q&Q)'],
  [/^(?:COMMODITY|DESCRIPTION(?: OF GOODS)?|GOODS|NAME OF (?:COMMODITY|GOODS)|ITEM|PRODUCT)\s*:/, 'DOC', ['IV', 'PL'], 'has_text', 'goods_name', 'Invoice · PL に品名 (L/C どおり)'],
  [/^\+?\s*(?:QUANTITY|QTY)\b/, 'DOC', ['IV', 'PL'], 'value', 'goods_qty', 'Invoice · PL の数量 (許容範囲内)'],
  [/^\+?\s*(?:UNIT PRICE|PRICE)\b/, 'DOC', ['IV'], 'value', 'goods_price', 'Invoice の単価'],
  [/^\+?\s*(?:TOTAL (?:VALUE|AMOUNT)|AMOUNT)\b/, 'DOC', ['IV'], 'value', 'goods_amount', 'Invoice の金額'],
  [/^\+?\s*(?:ORIGIN|COUNTRY OF ORIGIN)\b/, 'DOC', ['IV', 'CO'], 'has_text', 'origin', '原産地 (Invoice · C/O)'],
  [/^\+?\s*(?:TRADE TERMS?|PRICE TERMS?|DELIVERY TERMS?|INCOTERMS?)\b|\b(?:CIF|CFR|CNF|FOB)\b.*\bINCOTERMS?\b/, 'DOC', ['IV'], 'has_text', 'trade_term', 'Invoice に価格条件 (L/C どおり)'],
  [/\b(?:PURCHASE ORDER|ORDER NO|P\/O NO|PO NO|CONTRACT NO|SALES CONTRACT|PROFORMA INVOICE|SALES ORDER)\b/, 'DOC', ['IV'], 'has_text', 'po_ref', 'Invoice に注文 / 契約の番号'],
  [/\bH\.?S\.? ?CODE\b/, 'DOC', ['IV'], 'has_text', 'hs', 'Invoice に HS コード'],
  [/^\+?\s*(?:ACCEPTANCE|TOLERANCE)\b|\+\/-\s*\d+\s*PCT/, 'INFO', ['NONE'], 'allow', 'tolerance', '数量・金額の過不足許容'],
  [/^\+?\s*(?:PACKING|PACKAGE)\b/, 'INFO', ['PL'], 'info', 'packing', '梱包 (情報 · PL)'],
  [/^\+?\s*(?:SPECIFICATION|QUALITY|MOISTURE|PROHIBITIVE|OUT\s?THROW)/, 'DOC', ['QQ', 'IV'], 'has_text', 'spec', '品質 · 仕様 (Q&Q · Invoice)'],
  [/^\+?\s*(?:SHIPPING MARKS?|MARKS)\b/, 'DOC', ['IV', 'PL', 'BL'], 'has_text', 'marks', '荷印'],
];
function r45(ctx, cl){ const q0 = norm(cl.quote), q = q0.replace(/^\s*(?:\+{1,3}|\d{1,2}\s*[.)]|\.)?\s*/, ''); for(const [re, when, docs, check, topic, ja] of R45){ if(re.test(q)){ row(ctx, cl, null, when, docs, check, q.replace(/^\+?\s*[A-Z /()]+:\s*/, '').slice(0, 200), {topic, ja, sev: when === 'INFO' ? '参考' : '相違'}); return 1; } }
  /* 番号なしの 品名 · 数量 · 単価 のかたまり (45A-0) = Invoice · PL に L/C どおり */
  if(/\bWASTE PAPER\b|\bMT\b.*\bU\/P\b|\bUNIT PRICE\b/.test(q)){ row(ctx, cl, null, 'DOC', ['IV', 'PL'], 'has_text', q.slice(0, 200), {topic: 'goods_block', ja: 'Invoice · PL の品名 · 数量 · 単価 (L/C どおり)'}); return 1; }
  return 0; }

/* 頭のタグ (L/C の欄) の表 — 欄そのものの意味 → 書類 / 参考 */
export const TAG_TABLE = {
  '27': ['INFO', ['NONE'], 'info', '電文の順番 (情報)', '参考'], '40A': ['INFO', ['NONE'], 'info', '信用状の形式 (情報)', '参考'], '40E': ['INFO', ['NONE'], 'info', '準拠規則 (情報)', '参考'],
  '20': ['INFO', ['NONE'], 'value', 'L/C 番号 (書類に書く時はこの番号 · 47A の指定で)', '参考', r => r.lc_no], '23': ['INFO', ['NONE'], 'info', '参照番号 (情報)', '参考'],
  '31C': ['INFO', ['NONE'], 'value', 'L/C 発行日 (書類に L/C 日付を書く時)', '参考', r => r.issue_date],
  '31D': ['BANK', ['SET'], 'value', '有効期限 · 場所 (この日までに提示)', '相違', r => r.expiry_date], '51A': ['INFO', ['NONE'], 'info', '発行依頼人の銀行 (情報)', '参考'], '51D': ['INFO', ['NONE'], 'info', '発行依頼人の銀行 (情報)', '参考'],
  '50': ['DOC', ['IV', 'PL'], 'value', 'Applicant (Invoice の宛先 · Notify の元)', '相違', r => r.applicant && r.applicant.name],
  '59': ['DOC', ['IV', 'DRAFT'], 'issuer', 'Beneficiary (Invoice · 手形の発行者 = 当社)', '相違', r => r.beneficiary && r.beneficiary.name],
  '32B': ['DOC', ['IV', 'DRAFT'], 'value', 'L/C 金額 (Invoice · 手形 ≤ 金額 + 許容)', '相違', r => r.amount], '39A': ['INFO', ['NONE'], 'allow', '金額の過不足許容', '参考', r => r.tolerance],
  '39B': ['INFO', ['NONE'], 'allow', '金額の上限', '参考'], '39C': ['INFO', ['NONE'], 'info', '追加の金額 (情報)', '参考'],
  '41A': ['INFO', ['SET'], 'info', '利用できる銀行 · 方法 (情報)', '参考'], '41D': ['INFO', ['SET'], 'info', '利用できる銀行 · 方法 (情報)', '参考'],
  '42C': ['DOC', ['DRAFT'], 'has_text', '手形の期間 (DRAFTS AT …)', '相違', r => r.payment && r.payment.term], '42A': ['DOC', ['DRAFT'], 'value', '手形の名宛人 (DRAWEE)', '相違'], '42D': ['DOC', ['DRAFT'], 'value', '手形の名宛人 (DRAWEE)', '相違'],
  '42P': ['DOC', ['DRAFT'], 'info', '延払いの条件', '参考'], '42M': ['DOC', ['DRAFT'], 'info', '混合払いの条件', '参考'],
  '43P': ['BOOKING', ['BL'], 'value', '分割船積', '相違'], '43T': ['BOOKING', ['BL'], 'value', '積替え', '相違'],
  '44A': ['BL', ['BL'], 'value', '受取地 / 積地', '相違'], '44E': ['BL', ['BL', 'INS'], 'value', '積地 (Port of Loading)', '相違', r => r.pol], '44F': ['BL', ['BL', 'INS'], 'value', '揚地 (Port of Discharge)', '相違', r => r.pod],
  '44B': ['BL', ['BL', 'INS'], 'value', '最終仕向地 (Place of Delivery)', '相違'], '44C': ['BL', ['BL', 'INS'], 'value', '船積期限 (On board ≤ この日)', '相違', r => r.latest_shipment], '44D': ['BL', ['BL'], 'info', '船積の期間', '参考'],
  '48': ['BANK', ['SET'], 'value', '提示期間 (船積後 n 日以内)', '相違'], '49': ['INFO', ['NONE'], 'info', '確認 (情報)', '参考'],
  '53A': ['INFO', ['NONE'], 'info', '補償銀行 (情報)', '参考'], '53D': ['INFO', ['NONE'], 'info', '補償銀行 (情報)', '参考'], '57A': ['INFO', ['NONE'], 'info', '通知経由銀行 (情報)', '参考'], '57D': ['INFO', ['NONE'], 'info', '通知経由銀行 (情報)', '参考'],
  '58A': ['INFO', ['NONE'], 'info', '確認銀行 (情報)', '参考'], '71B': ['INFO', ['NONE'], 'info', '手数料の負担 (情報)', '参考'], '71D': ['INFO', ['NONE'], 'info', '手数料の負担 (情報)', '参考'],
  '72': ['INFO', ['NONE'], 'info', '銀行間の連絡 (情報)', '参考'], '72Z': ['INFO', ['NONE'], 'info', '銀行間の連絡 (情報)', '参考'], '78': ['INFO', ['SET'], 'info', '支払銀行への指示 (情報)', '参考'],
  '52A': ['INFO', ['NONE'], 'info', '発行銀行 (情報)', '参考'], '52D': ['INFO', ['NONE'], 'info', '発行銀行 (情報)', '参考'], '26E': ['INFO', ['NONE'], 'info', '条件変更の回数 (情報)', '参考'], '30': ['INFO', ['NONE'], 'info', '条件変更の日 (情報)', '参考'],
  '22A': ['INFO', ['NONE'], 'info', '条件変更の種類 (情報)', '参考'], '79': ['INFO', ['NONE'], 'info', '条件変更の説明 (情報)', '参考'], '21': ['INFO', ['NONE'], 'info', '参照番号 (情報)', '参考'],
  '31E': ['BANK', ['SET'], 'value', '新しい有効期限', '相違'], '40B': ['INFO', ['NONE'], 'info', '信用状の形式 · 確認 (情報)', '参考'], '58D': ['INFO', ['NONE'], 'info', '確認銀行 (情報)', '参考'], '41F': ['INFO', ['SET'], 'info', '利用できる銀行 (情報)', '参考'],
};
function rHead(ctx, cl){ const t = TAG_TABLE[cl.tag]; if(!t) return 0; const [when, docs, check, ja, sev, f] = t;
  let e = f ? f(ctx.rec) : null; if(e && typeof e === 'object' && !Array.isArray(e)) e = JSON.parse(JSON.stringify(e));
  if(e == null || e === '') e = cl.quote;
  if((cl.tag === '43P' || cl.tag === '43T') && /NOT ALLOWED|PROHIBITED/.test(norm(cl.quote))) e = 'NOT ALLOWED';
  row(ctx, cl, null, when, docs, check, e, {topic: 'tag:' + cl.tag, ja, sev}); return 1; }

/* ─── AI (残りの条項だけ · 2 回 · 引用の字を機械で確認) ─────────────── */
export const AI_MODEL = 'claude-opus-5-5';
export const AI_PRICE = {in: 4 / 1e6, out: 20 / 1e6};
const AI_WHEN = ['BOOKING', 'DOC', 'BL', 'BANK', 'ACTION', 'INFO'];
const AI_DOCS = ['IV', 'PL', 'BL', 'INS', 'CO', 'QQ', 'BENE', 'CERT', 'LABEL', 'DRAFT', 'MAIL', 'BOOKING', 'SET', 'ALL', 'NONE'];
const AI_CHECK = ['has_text', 'count', 'value', 'format', 'action', 'allow', 'info', 'issuer'];
export const AI_SCHEMA = {type: 'object', properties: {requirements: {type: 'array', items: {type: 'object', properties: {
  when: {type: 'string', enum: AI_WHEN}, docs: {type: 'array', items: {type: 'string', enum: AI_DOCS}}, docs_any_of: {type: 'boolean'},
  check: {type: 'string', enum: AI_CHECK}, expect: {type: 'string'}, except_docs: {type: 'array', items: {type: 'string', enum: AI_DOCS}},
  severity: {type: 'string', enum: ['相違', '注意', '参考']}, quote: {type: 'string'}, reason: {type: 'string'}},
  required: ['when', 'docs', 'docs_any_of', 'check', 'expect', 'except_docs', 'severity', 'quote', 'reason'], additionalProperties: false}}},
  required: ['requirements'], additionalProperties: false};
export const AI_SYSTEM = `You split ONE clause of a documentary credit (any field: 45A goods, 46A documents, 47A additional conditions, or another field) into requirements for a Japanese waste-paper exporter (beneficiary).
One requirement = one thing to check or do. For each give:
- when: BOOKING (vessel/carrier/container choice), DOC (documents we make: invoice, packing list, certificates, draft), BL (bill of lading / sea waybill wording), BANK (the presentation set: number of originals/copies, signatures, extra copies, presentation period), ACTION (something we must do, e.g. email/courier to applicant), INFO (information only: bank fees, sanctions, reimbursement, bank instructions).
- docs: which documents (IV invoice, PL packing list, BL, INS insurance, CO origin, QQ quantity/quality, BENE beneficiary's certificate, CERT free time / shipping line certificate, LABEL other documents, DRAFT bill of exchange, MAIL sending/emailing, BOOKING, SET whole presentation, ALL every document, NONE information only); docs_any_of=true if the clause says "A or B".
- check: has_text / count / value / format / action / allow (a tolerance or something the L/C allows) / info / issuer.
- expect: the words, number or condition to find.
- except_docs: documents the clause excludes.
- severity: 相違 (must, discrepancy if missing), 注意 (risky but tolerated), 参考 (information / allowance).
- quote: the exact words of the clause that state this requirement — copy them character for character from the clause.
- reason: one short sentence why.
Every clause must give at least one requirement (use INFO / NONE / 参考 if it is only information). Return JSON only.`;
export function aiRequest(cl){ return {model: AI_MODEL, max_tokens: 6000, system: AI_SYSTEM, output_config: {effort: 'medium', format: {type: 'json_schema', schema: AI_SCHEMA}}, messages: [{role: 'user', content: 'Clause ' + cl.key + ':\n' + norm(cl.quote)}]}; }
export function aiSig(reqs){ return (reqs || []).map(q => [q.when, q.check, (q.docs || []).slice().sort().join('+')].join('|')).sort().join(';'); }
/* 2 回の結果 → 判定 (11/23 ai_split と同じ: 同じ形 + 引用が全部 条項の字 = OK) */
export function aiJudge(cl, run1, run2){ const qs = (run1 || []).concat(run2 || []).map(q => quoteIn(q.quote, cl.quote)), agree = aiSig(run1) === aiSig(run2);
  return {quote: norm(cl.quote), run1, run2, quote_ok: qs.filter(Boolean).length, quote_n: qs.length, agree, status: agree && qs.every(Boolean) ? 'OK' : (!agree ? '分類保留 (2回違う)' : '引用不一致')}; }
/* 2 回の比べ方 = 書類ごと (分け方の細かさは問わない) — 片方の回にしか出ない書類の行だけ 不明 · 引用が条項の字に無い行も 不明 */
function rAi(ctx, cl, a){ if(!a) return 0; const r1 = a.run1 || [], r2 = a.run2 || [];
  const ds = rs => new Set(rs.flatMap(q => (q.docs && q.docs.length ? q.docs : ['NONE']))), A = ds(r1), B = ds(r2);
  const put = (q, onlyOne) => { const docs = q.docs_any_of ? {any_of: q.docs, doc: q.docs[0]} : (q.docs && q.docs.length ? q.docs : ['NONE']);
    const qok = quoteIn(q.quote, cl.quote), st = onlyOne ? '不明 (2回で書類が違う)' : (!qok ? '不明 (引用が原文に無い)' : undefined);
    row(ctx, cl, null, q.when, docs, q.check, q.expect, {topic: 'ai', ja: q.reason, sev: q.severity, except: q.except_docs && q.except_docs.length ? q.except_docs : undefined, by: 'ai', status: st});
    if(qok) ctx.rows[ctx.rows.length - 1].quote = norm(q.quote); };
  r1.forEach(q => put(q, (q.docs && q.docs.length ? q.docs : ['NONE']).some(d => !B.has(d))));
  r2.filter(q => (q.docs && q.docs.length ? q.docs : ['NONE']).some(d => !A.has(d))).forEach(q => put(q, true));
  return r1.length; }

/* ─── B/L の形 (bl_form · v1.1 토르_42 · N101 「SWB 인지 OBL 인지」) ─────────────
   46A の B/L 項目 (+ 47A の 1/3 直送 · HOUSE B/L · :48) から OBL / SWB / SURRENDERED / ANY (いずれか) を決める。
   2 回の判読 = 保管所 (_READ の 46A 引用) と 判読の頭 (lc_text の [46A-n]) を 別々に判定し、違えば 不明。
   字が 1 字ずつ離れた L/C (「M A R K E D」) = 語の切れ目が無いので 形を決めない (不明 · 画像で読み直す)。 */
export const BL_FORM_NAME = {OBL: 'OBL', SWB: 'SWB', SURRENDERED: 'Surrendered'};
const BL_FORM_ORDER = ['OBL', 'SWB', 'SURRENDERED'];
/* 書類の束の名前 (F2): B/L (OBL) · SWB · B/L (Surrendered) · 許すものが複数 = B/L (Surrendered / SWB) */
export function blFormLabel(f){ if(!f || !f.allow || !f.allow.length) return 'B/L · SWB';
  if(f.allow.length === 1) return f.allow[0] === 'SWB' ? 'SWB' : 'B/L (' + BL_FORM_NAME[f.allow[0]] + ')';
  return 'B/L (' + f.allow.map(a => BL_FORM_NAME[a]).join(' / ') + ')'; }
const SPACED_RE = /(?:\b[A-Z] ){6,}[A-Z]\b/;
const isBlDoc = q => /BILLS?\(?S?\)? OF LADING|B\/L\b|SEA ?WAY ?BILL|WAYBILL|MULTIMODAL TRANSPORT DOC/.test(q);
const NUMS = '(\\d+|ONE|TWO|THREE|FOUR|FIVE|SIX)';
/* 一つの引用 → 形 (純粋) */
export function blFormOf(quote){ const q0 = norm(quote);
  /* 字が 1 字ずつ離れている = 語の切れ目が無い → 形は決めない (不明 · 画像で読み直す) */
  if(SPACED_RE.test(q0)) return /BILLS?OFLADING|SEAWAYBILL|WAYBILL|B\/L/.test(compact(q0)) ? {type: null, allow: [], spaced: true, originals: null, set_of: null, copies: null, photocopies: null, consignee: null, notify: null, on_board: null, freight: null} : null;
  let q = q0; if(!q || !isBlDoc(q)) return null;
  q = q.replace(/^\s*(?:\+{1,3}|\d{1,2}\s*[.)/:\-](?!\s*\d)|\(\d{1,2}\))\s*/, '');
  const head = q.split(/\bMADE OUT\b|\bSHOWING\b|\bMARKED\b|\bNOTIFY(?:ING)?\b|\bCONSIGNED\b/)[0];
  const has = {SURRENDERED: /SURRENDER|TELEX[- ]?RELEASE/.test(head), SWB: /SEA ?WAY ?BILL|\bSWB\b/.test(head),
    OBL: /\bORIGINALS?\b|FULL SET|\b[1-3] ?\/ ?[1-3]\b|\bOCEAN BILLS?|\bMARINE BILLS?|\bBILLS?\(?S?\)? OF LADING\b/.test(head)};
  /* 「TELEX RELEASED OR SURRENDERED BILL OF LADING」 の BILL OF LADING は OBL ではない · 「NON NEGOTIABLE SEA WAYBILL」 = SWB */
  if(has.SURRENDERED && !/\bORIGINALS?\b|FULL SET/.test(head) && !/\bOR (?:CLEAN )?(?:SHIPPED )?(?:ON BOARD )?(?:OCEAN |MARINE )?BILLS? OF LADING\b/.test(head.replace(/(?:TELEX[- ]?RELEASED?|SURRENDERED) (?:OR (?:TELEX[- ]?RELEASED?|SURRENDERED) )?BILLS? OF LADING/g, ''))) has.OBL = false;
  if(has.SWB && !/\bORIGINALS?\b|FULL SET/.test(head) && !/BILLS? OF LADING/.test(head.replace(/(?:TELEX[- ]?RELEASED?|SURRENDERED) (?:OR (?:TELEX[- ]?RELEASED?|SURRENDERED) )?BILLS? OF LADING/g, ''))) has.OBL = false;
  const allow = BL_FORM_ORDER.filter(k => has[k]); if(!allow.length) allow.push('OBL');
  const f = {type: allow.length > 1 ? 'ANY' : allow[0], allow, originals: null, set_of: null, full_set: /FULL SET|FULL \(?\d\/\d\)? ?SET/.test(head) || undefined, copies: null, photocopies: null,
    consignee: null, notify: null, on_board: /ON BOARD|SHIPPED ON BOARD|'ON BOARD'/.test(q), freight: (q.match(/FREIGHT (PREPAID|COLLECT)/) || [])[1] || null, mtd_ok: /MULTIMODAL TRANSPORT DOC/.test(head) || undefined, spaced: SPACED_RE.test(norm(quote)) || undefined};
  let m = head.match(/\(?0?(\d)\s*\/\s*0?(\d)\)?\s*(?:SETS? )?(?:OF )?(?:ORIGINAL|CLEAN|SET)/) || head.match(/(?:FULL SET|ORIGINALS?)\s*(?:OF )?\(?0?(\d)\s*\/\s*0?(\d)\)?/) || head.match(/^\(?0?(\d)\s*\/\s*0?(\d)\)?/);
  if(m){ f.originals = +m[1]; f.set_of = +m[2]; }
  else if((m = head.match(new RegExp('\\b' + NUMS + '\\s+ORIGINALS?\\b')))) f.originals = num(m[1]);
  else if(f.full_set) f.originals = 'FULL';
  if(!allow.includes('OBL')) { f.originals = 0; f.set_of = null; f.full_set = undefined; }
  m = head.match(new RegExp('(?:PLUS|AND)\\s+' + NUMS + '\\s+(?:COP(?:Y|IES)\\s+)?(?:OF\\s+)?NON[- ]?NEGOTIABLE')) || head.match(new RegExp(NUMS + '\\s+NON[- ]?NEGOTIABLE\\s+COP')) || head.match(new RegExp('AND\\s+0?' + NUMS + '\\s+COP(?:Y|IES)\\b'));
  if(m && allow.includes('OBL')) f.copies = num(m[1].replace(/^0+/, '')) ;
  m = head.match(new RegExp('\\b' + NUMS + '\\s+PHOTO ?COP(?:Y|IES)')) || (!allow.includes('OBL') ? head.match(new RegExp('\\b' + NUMS + '\\s+(?:NON[- ]?NEGOTIABLE\\s+)?COP(?:Y|IES)')) : null);
  if(m) f.photocopies = num(m[1]);
  m = q.match(/(?:MADE OUT|ISSUED|CONSIGNED)?\s*(?:OR ENDORSED )?TO (?:THE )?ORDER(?: OF (.+?))?(?= MARKED|,| NOTIFY| SHOWING| AND NOTIFY|$)/);
  if(m && /ORDER/.test(m[0])) f.consignee = {kind: 'TO_ORDER', of: m[1] ? m[1].trim().replace(/[,.]$/, '') : null};
  else if((m = q.match(/MADE OUT TO (?!(?:THE )?ORDER)([A-Z][A-Z .,&()'-]+?)(?= MARKED|,| NOTIFY|$)/))) f.consignee = {kind: 'NAMED', of: m[1].trim()};
  else if(/SHOWING CONSIGNEE/.test(q)) f.consignee = {kind: 'NAMED', of: 'L/C の形式 (46A)'};
  m = q.match(/NOTIFY(?:ING)?(?: PARTY)?\s*:?\s*(APPLICANT[^,.]*|[A-Z][^.]{3,120}?)(?=\.|, (?:MARKED|SHOWING|INDICATING)|$)/); if(m) f.notify = m[1].trim();
  return f; }
/* 2 つの形が同じか (判定に効くところだけ) */
const formSig = f => f ? [f.spaced ? 'SPACED' : '', f.type, f.allow.join('+'), f.originals, f.set_of, f.copies, f.photocopies, f.consignee && f.consignee.kind].join('|') : '';
/* 本体: rec (_READ) + txt (lc_text) → bl_form */
export function blForm(rec, txt){ const T = textClauses(txt || ''), out = [];
  const store = (rec.docs_46A || []).filter(d => d.doc_type === 'B/L' || isBlDoc(norm(d.quote)) && /^\s*\S{0,4}\s*(?:\d\/\d|FULL SET|ORIGINAL|CLEAN|THREE PHOTO|\d+ PHOTO|TELEX|SURRENDER|NON[- ]NEGOTIABLE SEA)/.test(norm(d.quote).replace(/^\s*(?:\+{1,3}|\d{1,2}\s*[.)/:\-](?!\s*\d))\s*/, '')));
  const used = new Set();
  for(const d of store){ const loc = (String(d.loc || '').match(/46A-\d+/) || [d.loc])[0]; used.add(loc);
    const tq = T.items[loc] || '', ca = compact(d.quote), cb = compact(tq);
    /* 片方が もう片方の 途中まで (引用の切れ) = 違いではない → 長い方で判定 */
    const cut = cb && ca && ca !== cb && (cb.startsWith(ca.slice(0, -2)) || ca.startsWith(cb.slice(0, -2)));
    const qa = cut && cb.length > ca.length ? tq : d.quote;
    const a = blFormOf(qa), b = tq ? blFormOf(tq) : null;
    if(!a) continue;
    /* 判読の頭が無い (スキャンの L/C) = 保管所の 2 回判読 (agree) で決める */
    const st = a.spaced || (b && b.spaced) ? '不明 (字が 1 字ずつ離れている — 画像で読み直す)' : !b ? (d.agree === true ? '確定' : '不明 (2回で違う)') : formSig(a) === formSig(b) ? '確定' : '不明 (2回で違う)';
    const basis = !b ? 'store_2reads' : cut ? 'text (保管所の引用が途中まで)' : 'store+text';
    out.push(Object.assign({}, a, {status: st, basis, loc, quote: norm(qa).slice(0, 400), other: st.startsWith('不明') && b ? {type: b.type, allow: b.allow, originals: b.originals, copies: b.copies, photocopies: b.photocopies, consignee: b.consignee && b.consignee.kind} : undefined})); }
  /* 判読の頭にだけある B/L 項目 (保管所で 落ちた) */
  Object.keys(T.items).filter(k => k.startsWith('46A') && !used.has(k)).forEach(k => { const q = norm(T.items[k]);
    if(!/^\s*\S{0,4}\s*(?:\(?\d\/\d|FULL|ORIGINAL|CLEAN|THREE PHOTO|\d+ PHOTO|TELEX|SURRENDER)/.test(q.replace(/^\s*(?:\+{1,3}|\d{1,2}\s*[.)/:\-](?!\s*\d))\s*/, '')) || !isBlDoc(q)) return;
    const a = blFormOf(T.items[k]); if(a) out.push(Object.assign({}, a, {status: '不明 (保管所に無い)', loc: k, quote: norm(T.items[k]).slice(0, 400)})); });
  if(!out.length) return {type: null, allow: [], label: 'B/L · SWB', status: '不明 (B/L の項目なし)', items: []};
  const main = out[0], f = {type: main.type, allow: main.allow.slice(), label: blFormLabel(main), status: out.every(o => o.status === '確定') ? '確定' : out.find(o => o.status !== '確定').status,
    originals: main.originals, set_of: main.set_of, full_set: main.full_set, copies: main.copies, photocopies: main.photocopies,
    consignee: main.consignee, notify: main.notify || (rec.bl && rec.bl.notify_text) || null, on_board: main.on_board, freight: main.freight || (rec.bl && rec.bl.freight) || null,
    mtd_ok: main.mtd_ok, spaced: out.some(o => o.spaced) || undefined, loc: main.loc, quote: main.quote, items: out};
  /* 形ごとの通数 (F2) — OBL = 原本 n/n + 写し · SWB / Surrendered = 写し n */
  f.counts = {}; f.allow.forEach(k => { f.counts[k] = k === 'OBL' ? {originals: f.originals, set_of: f.set_of, copies: f.copies} : {photocopies: f.photocopies}; });
  /* 47A: 1/3 原本を 買手へ直送 · HOUSE B/L 不可 · 46A の他の項目に 原本 1/3 直送 */
  const all47 = (rec.conditions_47A || []).map(c => ({loc: c.no, q: norm(c.quote)}));
  for(const c of all47){ let m = c.q.match(/(1\/3|ONE THIRD|ONE \(1\) ORIGINAL)\s*(?:SET\s*)?(?:OF\s*)?ORIGINAL\s*(?:B\/L|BILLS? OF LADING)/) || c.q.match(/1\/3 SET ORIGINAL B\/L/);
    if(m && /SENT|SEND|DISPATCH|COURIER|FORWARD/.test(c.q)) f.direct = {part: '1/3', to: 'APPLICANT', loc: c.loc, quote: m[0]};
    if(/HOUSE B\/L IS NOT ALLOWED|MUST USE MASTER B\/L/.test(c.q)) f.master_only = {loc: c.loc};
    if(/STALE (?:B\/L|BILLS? OF LADING|DOCUMENTS?) (?:IS |ARE )?ACCEPTABLE/.test(c.q)) f.stale_ok = {loc: c.loc}; }
  const t48 = T.head.find(h => h.tag === '48'); if(t48){ const m = norm(t48.quote).match(/(\d+)\s*DAYS/); if(m) f.presentation_days = +m[1]; }
  if(f.direct && f.originals === 2 && f.set_of === 3) f.note = '原本 2/3 = 銀行 · 1/3 = 買手へ直送 (' + f.direct.loc + ')';
  return f; }
/* v1.2 (토르_44 · T1): 画像で読み直した B/L 条項 (2 回 · 字の引用) → 2 回が同じ形 = 確定 (basis image_2reads · 形は画像の読み) · 違えば 不明のまま (読みは other に) */
export function blFormImage(f, quotes, loc){ if(!f || !f.items || !f.items.length) return f; const out = JSON.parse(JSON.stringify(f)), i = Math.max(0, out.items.findIndex(x => !loc || x.loc === loc)), it = out.items[i];
  const rd = (quotes || []).map(q => blFormOf(q)), ok = rd.length >= 2 && rd.every(x => x && !x.spaced) && rd.every(x => formSig(x) === formSig(rd[0]));
  if(!ok){ it.image = {status: '不明 (画像 2 回で違う)', reads: rd.map(x => x ? formSig(x) : '')}; return out; }
  const was = formSig(it), nw = Object.assign({}, it, rd[0], {status: '確定', basis: 'image_2reads', loc: it.loc, quote: norm(quotes[0]).slice(0, 400), image: {reads: 2, same_as_store: formSig(rd[0]) === was, store: was}});
  delete nw.other; out.items[i] = nw;
  if(i === 0){ ['type', 'originals', 'set_of', 'full_set', 'copies', 'photocopies', 'consignee', 'on_board', 'mtd_ok'].forEach(k => { out[k] = nw[k]; }); out.allow = nw.allow.slice(); out.label = blFormLabel(nw); out.quote = nw.quote; if(nw.notify) out.notify = nw.notify; if(nw.freight) out.freight = nw.freight;
    out.counts = {}; out.allow.forEach(k => { out.counts[k] = k === 'OBL' ? {originals: out.originals, set_of: out.set_of, copies: out.copies} : {photocopies: out.photocopies}; }); }
  out.status = out.items.every(o => o.status === '確定') ? '確定' : out.items.find(o => o.status !== '確定').status; if(out.spaced && !out.items.some(o => o.spaced)) delete out.spaced; return out; }

/* ─── 本体 ─────────────────────────────────────────── */
/* rec = _READ の記録 (lc_read/1 · Amend 反映済み) · txt = lc_text · ai = {dkey: aiJudge の結果} (無ければ その条項は left = AI を呼ぶ側へ) */
export function buildRequirements(rec, txt, opt){ opt = opt || {}; const ai = opt.ai || {}, ctx = mkCtx(rec);
  const T = textClauses(txt), S = storeClauses(rec), clauses = [];
  T.head.forEach(h => clauses.push({key: h.key, sec: 'TAG', tag: h.tag, label: h.label, quote: h.quote}));
  Object.keys(T.items).filter(k => k.startsWith('45A')).forEach(k => clauses.push({key: k, sec: '45A', quote: T.items[k]}));
  S.cl.forEach(c => clauses.push(c));
  /* 判読の頭にあるのに 保管所に無い 46A / 47A (Amend で消えた以外) = 条項として足す (漏れ 0) */
  const have = new Set(S.cl.map(c => c.key.replace(/[a-z]$/, '')));
  Object.keys(T.items).filter(k => /^4[67]A/.test(k) && !have.has(k)).forEach(k => clauses.push({key: k, sec: k.slice(0, 3), quote: T.items[k], from_text: true}));
  const left = [];
  for(const cl of clauses){ const n0 = ctx.rows.length;
    if(cl.sec === 'TAG') rHead(ctx, cl); else if(cl.sec === '45A') r45(ctx, cl); else if(cl.sec === '46A' && !cl.from_text) r46(ctx, cl); else if(cl.sec === '47A' || cl.from_text) r47(ctx, cl);
    if(ctx.rows.length === n0){ const a = ai[dkey(cl.quote)]; if(a) rAi(ctx, cl, a); }
    if(ctx.rows.length === n0 && norm(cl.quote)) left.push({key: cl.key, quote: norm(cl.quote), dkey: dkey(cl.quote)}); }
  /* 許容 (allow) を関係する行に付ける (req_build と同じ) */
  const allows = ctx.rows.filter(r => r.check === 'allow'), typo = allows.some(a => a.expect === 'typo');
  ctx.rows.forEach(r => { const al = [];
    if(typo && (r.when === 'DOC' || r.when === 'BL') && ['has_text', 'value', 'format'].includes(r.check)) al.push('typo');
    allows.forEach(a => { const e = a.expect;
      if(e && typeof e === 'object' && e.tolerance_pct != null && /^(iv_show:QUANTITY|ins_amount|goods_qty|goods_amount|tag:32B)/.test(r.topic)) al.push('±' + e.tolerance_pct + '%');
      if(e === 'third_party_docs' && r.check === 'issuer' && JSON.stringify(r.docs) !== '["IV"]') al.push('third_party_docs');
      if(e === 'shipment_before_issue' && r.topic === 'bl_onboard') al.push('shipment_before_issue');
      if(e === 'late_presentation' && r.when === 'BANK' && /^count:BL/.test(r.topic)) al.push('late_presentation');
      if(e === 'ins_to_warehouse' && r.topic === 'ins_route') al.push('ins_to_warehouse');
      if(e === 'BL_CLAUSE' && r.topic === 'free_time') al.push('BL_CLAUSE'); });
    if(al.length) r.allow = [...new Set(al)]; });
  ctx.rows.forEach((r, i) => { r.id = 'R' + String(i + 1).padStart(3, '0'); });
  /* 条項 → 行 (配分) */
  const byKey = {}; ctx.rows.forEach(r => (byKey[r.source] = byKey[r.source] || []).push(r.id));
  const cls = clauses.map(c => ({key: c.key, sec: c.sec, label: c.label || undefined, quote: norm(c.quote), rows: byKey[c.key] || [], from_text: c.from_text || undefined}));
  const counted = cls.filter(c => c.quote), unassigned = counted.filter(c => !c.rows.length).map(c => c.key);
  const coverage = {total: counted.length, assigned: counted.length - unassigned.length, rate: counted.length ? Math.round((counted.length - unassigned.length) / counted.length * 1000) / 10 : 100, unassigned};
  const unclear = ctx.rows.filter(r => r.status).map(r => r.id);
  const bl_form = blForm(rec, txt);
  return {schema: REQ_SCHEMA, version: REQ_VER, lc_no: rec.lc_no || '', contract: rec.contract || '', rows: ctx.rows, clauses: cls, coverage, unclear, quote_bad: ctx.bad, left, by_doc: byDoc(ctx.rows, rec, clauses), bl_form, doc_names: {BL: bl_form.label}, done: coverage.rate === 100}; }

/* 書類ごと — ALL は その L/C が求める書類 (46A + 手形) に広げ 例外を除く · any_of は 先頭の書類に (いずれか と表示) */
export function docsOf(rec, rows){ const s = new Set(); (rec.docs_46A || []).forEach(d => { const k = DOCMAP[d.doc_type]; s.add(k || 'LABEL'); });
  if((rows || []).some(r => r.topic === 'tag:42C')) s.add('DRAFT'); return DOCS.map(d => d[0]).filter(k => s.has(k)); }
export function byDoc(rows, rec, clauses){ const present = docsOf(rec, rows), out = {};
  const put = (k, r, how) => { (out[k] = out[k] || []).push(how ? r.id + ':' + how : r.id); };
  rows.forEach(r => { const d = r.docs;
    if(Array.isArray(d)){ d.forEach(k => { if(k === 'ALL') present.filter(p => !(r.except || []).some(e => p === e || (e.startsWith(p + '_')))).forEach(p => put(p, r, 'all')); else put(['SWB_COPY', 'BL_SURRENDERED', 'MTD', 'SWB'].includes(k) ? 'BL' : (k === 'CERT_LINE' ? 'CERT' : (k === 'OTHER' ? 'LABEL' : k)), r); }); }
    else if(d && d.any_of) put(d.doc || 'NONE', r, 'any'); });
  return out; }

/* ─── 職員の確認 (フィードバック · 正解ではない) ───────────────────── */
/* note = {row, kind:'ok'|'fix', value?, reason?, by, at} → 原文 (L/C) と照らす: 直した値が L/C の字に無い = 「L/C 原文と違う」 · 反映 0 */
export function noteCheck(req, lcText, note){ const r = (req.rows || []).find(x => x.id === note.row); if(!r) return {ok: false, why: 'row'};
  if(note.kind === 'ok') return {ok: true, apply: false};
  const v = String(note.value || '').trim(); if(!v) return {ok: true, apply: false, why: 'empty'};
  const inLc = quoteIn(v, lcText) || quoteIn(v, r.quote);
  return inLc ? {ok: true, apply: true} : {ok: false, apply: false, why: 'L/C 原文と違う'}; }

/* ─── 2 回の判読の比較 (書類ごとの要件の形) ─────────────────────── */
export function compareReads(a, b){ const sig = q => (q.rows || []).map(r => [r.source, r.when, r.check, JSON.stringify(r.docs)].join('|')).sort();
  const A = new Set(sig(a)), B = new Set(sig(b)), onlyA = [...A].filter(x => !B.has(x)), onlyB = [...B].filter(x => !A.has(x));
  return {same: !onlyA.length && !onlyB.length, onlyA, onlyB}; }

/* ─── 表 (Markdown · 形さん用) ─────────────────────────────── */
export function reqMd(req){ const L = [];
  L.push('# ' + req.contract + ' 書類別の要件 (L/C ' + req.lc_no + ') — ' + REQ_SCHEMA + ' v' + REQ_VER, '');
  L.push('配分率 **' + req.coverage.rate + ' %** (' + req.coverage.assigned + ' / ' + req.coverage.total + ' 条項)' + (req.coverage.unassigned.length ? ' · 未配分 ' + req.coverage.unassigned.join(' · ') : '') + ' · 行 ' + req.rows.length + (req.unclear.length ? ' · 不明 ' + req.unclear.length : ''), '');
  const R = Object.fromEntries(req.rows.map(r => [r.id, r]));
  const f = req.bl_form; if(f) L.push('**B/L の形**: ' + f.label + ' — ' + f.status + (f.allow && f.allow.length ? ' · ' + f.allow.map(a => a === 'OBL' ? 'OBL 原本 ' + (f.originals == null ? '?' : f.originals) + (f.set_of ? '/' + f.set_of : '') + (f.copies ? ' + 写し ' + f.copies : '') : BL_FORM_NAME[a] + ' 写し ' + (f.photocopies == null ? '?' : f.photocopies)).join(' · ') : '') + (f.consignee ? ' · Consignee ' + (f.consignee.kind === 'TO_ORDER' ? 'TO ORDER' + (f.consignee.of ? ' OF ' + f.consignee.of : '') : f.consignee.of) : '') + (f.note ? ' · ' + f.note : '') + (f.master_only ? ' · HOUSE B/L 不可' : '') + (f.loc ? ' (' + f.loc + ')' : ''), '');
  for(const [k, name0] of DOCS){ const ids = req.by_doc[k]; if(!ids || !ids.length) continue; const name = k === 'BL' && req.doc_names ? req.doc_names.BL : name0; L.push('## ' + name + ' (' + k + ')', '', '| ID | 条項 | 確認 | 内容 | 期待 | 例外 · 許容 | 重さ |', '|---|---|---|---|---|---|---|');
    ids.forEach(x => { const [id, how] = x.split(':'), r = R[id]; const e = r.expect == null ? '' : (typeof r.expect === 'string' ? r.expect : JSON.stringify(r.expect));
      L.push('| ' + id + (how === 'all' ? ' (全書類)' : how === 'any' ? ' (いずれか)' : '') + ' | ' + r.source + ' | ' + r.check + ' | ' + String(r.ja || '').replace(/\|/g, '/') + (r.status ? ' **' + r.status + '**' : '') + ' | ' + e.replace(/\|/g, '/').slice(0, 120) + ' | ' + [(r.except ? '除外 ' + r.except.join('/') : ''), (r.allow ? '許容 ' + r.allow.join('/') : '')].filter(Boolean).join(' ') + ' | ' + r.severity + ' |'); });
    L.push(''); }
  L.push('## 条項 (原文)', ''); req.clauses.forEach(c => L.push('- **' + c.key + '**' + (c.label ? ' ' + c.label : '') + ' — ' + c.quote + (c.rows.length ? '' : ' **未配分**')));
  L.push('', FOOTER); return L.join('\n'); }

/* ─── v1.3 (D-00 R96X3 · 決定 #118 · #52 · #20): L/C 原文の 46A · 47A = MT700 + 701 (+702 …) をつなぎ Amend (46B · 47B) を反映 ───
   規則 = 書類ツール v0.49.6.64 lcSecParts64 · v0.49.6.58 amendOps58 / amendApply58 と同じ (書類ツールから文字どおり移した · 大きい L/C 全部で同じ結果 = 試験)
   ほかの関数 (v1.2 まで) は 1 字も変えない · 下は 足した関数だけ (純粋 · fs · fetch 0) */
export const REQ_AMEND_VER = '1.3';
const LC_SEC_RE13 = /^\s*([A-Z][A-Z0-9 \/&.,'()\-]*?)\s*:(\d{2}[A-Z]?)(?=\s|$)\s*(.*)$/;
export const LC_CONT13 = ['45A', '46A', '47A', '49G', '49H'];   /* MT701 が続ける欄 */
export const AMEND13 = { DEL: 'DELETED BY AMENDMENT', SKIP: /^(?:ADD\s+)?ALL\s+OTHER\s+TERMS|REMAIN\s+UNCHANGED\.?$|^BEST\s+REGARDS|^TOS\s*-?\s*IMPORT|^ADD$|^\.$/i };
/* L/C 原文の欄 (通知書の印刷 「項目名 :45A」 + 次の行から内容) */
export function lcSections(raw){ const out = []; let cur = null;
  String(raw || '').replace(/\r\n/g, '\n').split('\n').forEach(line => { if(/^\s*-{2,}\s*Page\s+\d+\s*-{2,}\s*$/i.test(line)) return; const m = line.match(LC_SEC_RE13);
    if(m && m[1].length >= 3){ cur = {tag: m[2], label: m[1].trim(), lines: m[3].trim() ? [m[3].replace(/\s+$/, '')] : []}; out.push(cur); return; } if(cur) cur.lines.push(line.trim()); });
  out.forEach(s => { while(s.lines.length && !s.lines[s.lines.length - 1]) s.lines.pop(); s.text = s.lines.join('\n'); delete s.lines; }); return out; }
/* 「SEQUENCE OF TOTAL :27 n/m」 で 同じ L/C の部分をまとめ 同じ欄を部分の順につなぐ · 部分 1 つ · :27 なし = その欄の最後のもの */
export function lcSecParts(raw, tag){ const S = lcSections(raw); if(LC_CONT13.indexOf(tag) < 0){ const s = S.filter(x => x.tag === tag); return s.length ? s[s.length - 1].text : ''; }
  const G = []; let g = null, last = null;
  S.forEach(x => { if(x.tag === '27'){ const m = String(x.text || '').match(/^\s*(\d{1,2})\s*\/\s*(\d{1,2})\b/); if(!m) return; const k = +m[1], n = +m[2]; let h = null;
      if(k > 1) for(let i = G.length - 1; i >= 0 && !h; i--) if(G[i].n === n && !G[i].seen[k]) h = G[i];
      if(!h){ h = {n, seen: {}, t: {}}; G.push(h); } h.seen[k] = 1; h.k = k; g = h; return; }
    if(x.tag !== tag) return; if(!g){ g = {n: 0, seen: {1: 1}, t: {}, k: 1}; G.push(g); } g.t[g.k] = x.text; last = g; });
  return last ? Object.keys(last.t).map(Number).sort((a, b) => a - b).map(k => last.t[k]).join('\n') : ''; }
/* Amend (MT707) の 46B · 47B → {ops:[{op:'set'|'del', n, text}], unk:[読めない文]} */
export function amendOps(raw, tag){ const out = {ops: [], unk: []}, bt = tag.replace(/A$/, 'B'); if(!/:4[67]B/.test(String(raw || ''))) return out;
  const esc = tag.replace(/[^0-9A-Z]/g, ''), RE_SET = new RegExp('^UNDER\\s+FIELD\\s+' + esc + '\\b[A-Z ]*?\\bPOINT\\s+(\\d{1,2})\\s*,?\\s*(?:PLEASE\\s+)?AMENDED(?:\\s+TO)?\\s*:?\\s*(.*)$', 'i'),
    RE_DEL = new RegExp('^(?:PLEASE\\s+)?DELETE\\s+(?:FIELD\\s+)?' + esc + '\\s+POINT\\s+(\\d{1,2})\\s*\\.?$', 'i'), RE_AT = new RegExp('^UNDER\\s+FIELD\\s+' + esc + '\\b[A-Z ]*?\\bPOINT\\s+(\\d{1,2})\\s*\\.?$', 'i');
  lcSections(raw).filter(x => x.tag === bt).forEach(sec => { const blocks = []; let mode = '', buf = [];
    String(sec.text || '').split('\n').forEach(l => { const t = l.trim(), m = t.match(/^\/(REPALL|ADD|DELETE)\/$/i); if(m){ if(buf.length) blocks.push({mode, lines: buf}); mode = m[1].toLowerCase(); buf = []; return; } buf.push(t); });
    if(buf.length) blocks.push({mode, lines: buf});
    blocks.forEach(b => { let at = null; b.lines.join('\n').split(/(?:^|\n)\.[ \t]*(?=\n|$)/).map(c => c.replace(/\s+/g, ' ').trim()).filter(Boolean).forEach(c => { let m;
      if((m = c.match(RE_SET))){ const n = +m[1], t = m[2].replace(new RegExp('^' + n + '\\s*[.)]\\s*'), '').trim(); if(t) out.ops.push({op: 'set', n, text: t}); else at = n; return; }
      if((m = c.match(RE_DEL))){ out.ops.push({op: 'del', n: +m[1]}); return; }
      if((m = c.match(RE_AT))){ at = +m[1]; return; }
      if((m = c.match(/^(\d{1,2})\s*[.)]\s*(\S.*)$/)) && (b.mode === 'delete' || b.mode === 'add' || at === +m[1])){ out.ops.push(b.mode === 'delete' ? {op: 'del', n: +m[1]} : {op: 'set', n: +m[1], text: m[2]}); at = null; return; }
      if(at != null && b.mode !== 'delete'){ out.ops.push({op: 'set', n: at, text: c}); at = null; return; }
      if(AMEND13.SKIP.test(c)) return; out.unk.push(c.slice(0, 160)); }); }); });
  return out; }
/* 元の文 (行) に ops を当てる — 項目 = 行の頭の 「n.」 「n)」 · 変更 = 差し替え · 削除 = 「n. DELETED BY AMENDMENT」 · 無い番号の変更 = 後ろに足す */
export function amendApply(text, ops){ if(!ops || !ops.length) return text; const head = [], items = []; let cur = null;
  String(text || '').split('\n').forEach(l => { const m = l.match(/^\s*(\d{1,2})\s*[.)]\s*/); if(m){ cur = {n: +m[1], lines: [l]}; items.push(cur); return; } if(cur) cur.lines.push(l); else head.push(l); });
  ops.forEach(o => { const it = items.find(x => x.n === o.n), line = o.n + '. ' + (o.op === 'del' ? AMEND13.DEL : o.text); if(it) it.lines = [line]; else items.push({n: o.n, lines: [line]}); });
  items.sort((a, b) => a.n - b.n); return head.concat(...items.map(x => x.lines)).join('\n'); }
/* 46A · 47A = 部分をつなぎ Amend を当てたもの (書類ツール lcSec と同じ) · ほかの欄 = lcSecParts */
export function lcSecAmended(raw, tag){ const t = lcSecParts(raw, tag); return (tag === '46A' || tag === '47A') && t ? amendApply(t, amendOps(raw, tag).ops) : t; }
/* 項目番号 → 文 (行の頭の 「n.」 「n)」 · 番号なし = 0) */
export function lcPoints(text){ const P = {}; let cur = 0;
  String(text || '').split('\n').forEach(l => { const m = l.match(/^\s*(\d{1,2})\s*[.)]\s*/); if(m) cur = +m[1]; P[cur] = (P[cur] ? P[cur] + '\n' : '') + l; }); return P; }
/* 要件の行の条項番号 「46A-3」 「47A-22b」 → {tag, n} */
const srcPoint = s => { const m = String(s || '').match(/^(46A|47A)-(\d+)[a-z]?$/); return m ? {tag: m[1], n: +m[2]} : null; };
/* _READ の doc_requirements ↔ 原文 (つないだ · Amend 反映) の 46A · 47A — 行ごとに
     ok    = 引用がその番号の項目にある (Amend 後)
     stale = 引用が Amend 後の原文に無く Amend 前の原文にある (Amend で消えた · 変わった文) → 外す
     ghost = その番号の項目が原文に無い (判読が 「+」 の小項目に番号を付けた等) · 引用は 原文の別の項目にあり 同じ引用の ok の行が別にある → 外す (重なり)
     amend = 番号 0 (Amend の文から作った行) · 引用が Amend 後の原文にある = 残す / 無い + 参考 (info) = Amend の指示文 → 外す
     keep  = 判断できない (原文を読めない · 引用がどこにも無い 等) → 残す (黙って消さない)
   原文 46A · 47A が読めない (空) = その欄の行は全部 keep */
export function reqAmendAudit(req, raw){ const out = [], A = {}, B = {}, PA = {};
  ['46A', '47A'].forEach(t => { A[t] = lcSecAmended(raw, t); B[t] = lcSecParts(raw, t); PA[t] = lcPoints(A[t]); });
  const rows = (req && req.rows) || [], okQ = {};
  rows.forEach(r => { const p = srcPoint(r.source); if(!p || !A[p.tag] || !p.n) return; const it = PA[p.tag][p.n]; if(it && quoteIn(r.quote, it)) (okQ[p.tag] = okQ[p.tag] || []).push(compact(r.quote)); });
  const coveredBy = (tag, q) => { const c = compact(q); return (okQ[tag] || []).some(x => x.indexOf(c) >= 0); };
  rows.forEach(r => { const p = srcPoint(r.source); let v = 'keep', why = '';
    if(!p){ v = 'na'; }
    else if(!A[p.tag]){ v = 'keep'; why = '原文の ' + p.tag + ' を読めない'; }
    else if(p.n === 0){ if(quoteIn(r.quote, A[p.tag])){ v = 'amend'; why = 'Amend の文 · 反映後の原文にある'; } else if(r.check === 'info' && !quoteIn(r.quote, B[p.tag])){ v = 'drop'; why = 'Amend の指示文 (反映後の原文に無い · 参考の行)'; } else { v = 'keep'; why = '番号なし · 原文に引用なし'; } }
    else { const it = PA[p.tag][p.n];
      if(it && quoteIn(r.quote, it)){ v = 'ok'; }
      else if(!quoteIn(r.quote, A[p.tag]) && quoteIn(r.quote, B[p.tag])){ v = 'drop'; why = 'Amend で消えた · 変わった文 (Amend 前の原文だけにある)'; }
      else if(!it && quoteIn(r.quote, A[p.tag]) && coveredBy(p.tag, r.quote)){ v = 'drop'; why = p.tag + '-' + p.n + ' は原文に無い番号 · 同じ引用の行が正しい番号にある'; }
      else { v = 'keep'; why = it ? '引用がその番号の項目に無い (判断しない)' : '原文に無い番号 · 同じ引用の正しい行が無い (判断しない)'; } }
    out.push({id: r.id, source: r.source, v, why}); });
  return {rows: out, drop: out.filter(x => x.v === 'drop').map(x => x.id), amended: ['46A', '47A'].filter(t => A[t] !== B[t]), read: {'46A': !!A['46A'], '47A': !!A['47A']}}; }
/* 外す行を doc_requirements から外す (消さない · dropped に理由と一緒に残す) · 条項 · 書類ごと · 配分率 も合わせる · 変わらなければ null */
export function reqAmendClean(req, rec, raw, now){ const au = reqAmendAudit(req, raw); if(!au.drop.length) return null;
  const q = JSON.parse(JSON.stringify(req)), gone = new Set(au.drop), why = Object.fromEntries(au.rows.map(x => [x.id, x.why]));
  q.dropped = (q.dropped || []).concat(q.rows.filter(r => gone.has(r.id)).map(r => Object.assign({}, r, {dropped_why: why[r.id], dropped_at: now || null, dropped_by: 'lc_req_lib ' + REQ_AMEND_VER + ' reqAmendClean'})));
  q.rows = q.rows.filter(r => !gone.has(r.id));
  const kept = new Set(q.rows.map(r => r.id)), ghostCl = [];
  q.clauses = (q.clauses || []).filter(c => { const had = (c.rows || []).length; c.rows = (c.rows || []).filter(id => kept.has(id)); if(had && !c.rows.length){ ghostCl.push(c.key); return false; } return true; });
  const counted = q.clauses.filter(c => c.quote), un = counted.filter(c => !c.rows.length).map(c => c.key);
  q.coverage = {total: counted.length, assigned: counted.length - un.length, rate: counted.length ? Math.round((counted.length - un.length) / counted.length * 1000) / 10 : 100, unassigned: un};
  q.unclear = (q.unclear || []).filter(id => kept.has(id));
  q.by_doc = byDoc(q.rows, rec || {}, q.clauses);
  q.done = q.coverage.rate === 100;
  q.amend_clean = {lib: 'lc_req_lib ' + REQ_AMEND_VER, at: now || null, dropped: au.drop, clauses_dropped: ghostCl, amended: au.amended};
  return q; }
