/* v0.24 (R24F) — 옛 판 바이트 비교 시험용: 새 판 결과에서 v0.24 에서만 생긴 줄 (HS Code(Main) · D/R 읽기 줄) 을 빼고 verdict 를 다시 셈 (허용 변화 · 지시서 R24F Part ①) */
function strip24(E, r){ if(!r||!Array.isArray(r.items)) return r; const out=Object.assign({}, r), kinds=Object.assign({}, r.kinds||{});
  out.items=r.items.filter(i=>{ if(i.key!=='hsMain'&&i.key!=='read:dr') return true; if(i.kind&&kinds[i.kind]){ kinds[i.kind]--; if(!kinds[i.kind]) delete kinds[i.kind]; } return false; });
  out.kinds=kinds; out.verdict=E.verdictOf(out.items); if(Array.isArray(r.na)) out.na=r.na.filter(x=>x!==E.HS_MAIN.label);
  /* キーの順を元のまま (JSON の バイト比較) */ const o2={}; Object.keys(r).forEach(k=>{ o2[k]=out[k]; }); return o2; }
/* 엔진을 감싸서 compareOne 만 strip24 (나머지 그대로) */
function asV23(E){ return Object.assign({}, E, {compareOne:(...a)=>strip24(E, E.compareOne(...a))}); }
module.exports={strip24, asV23};
