// 항목 상세 · 분석 영상 멈춤 화면 공통: 측정 부위 강조 + 각도 부채꼴 + "어디를 잰 숫자인지" 이름표
const HL = '#FFD45C', GR = '#9BE564', KR = '"Pretendard Variable",Pretendard,sans-serif', EN = 'Archivo,"Pretendard Variable",sans-serif';
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const PILL = { ok: '#9BE564', mid: '#FFC53D', bad: '#FF5A4E', ref: '#B3B3AC' };
export function drawMark(c, P, o) {
  const bad = o.c === 'bad', LN = bad ? '#FF5A4E' : HL, FILL = bad ? 'rgba(255,90,78,.30)' : 'rgba(255,212,92,.30)', PC = PILL[o.c] || GR;
  const s = o.s || 1, W = o.W, H = o.H, top = o.top || 8 * s, a = o.alpha ?? 1;
  c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
  const hl = o.hl || [];
  // 강조 선: 어두운 테두리 + 노란 선
  [['rgba(0,0,0,.45)', 15 * s], [LN, 8 * s]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = w;
    hl.forEach(ch => { c.beginPath(); ch.forEach((j, i) => i ? c.lineTo(...P[j]) : c.moveTo(...P[j])); c.stroke(); }); });
  // 각도 부채꼴
  let anchor = null;
  (o.arcs || []).forEach(([i, j, k], n) => {
    const O = P[j], u = unit(O, P[i]), w = unit(O, P[k]);
    const r = Math.max(24 * s, Math.min(58 * s, Math.min(Math.hypot(P[i][0] - O[0], P[i][1] - O[1]), Math.hypot(P[k][0] - O[0], P[k][1] - O[1])) * 0.42));
    const a1 = Math.atan2(u[1], u[0]); let d = Math.atan2(w[1], w[0]) - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const g = o.grow ?? 1;
    c.fillStyle = FILL; c.beginPath(); c.moveTo(O[0], O[1]); c.arc(O[0], O[1], r, a1, a1 + d * g, d < 0); c.closePath(); c.fill();
    c.strokeStyle = LN; c.lineWidth = 3.5 * s; c.beginPath(); c.arc(O[0], O[1], r, a1, a1 + d * g, d < 0); c.stroke();
    if (n === 0) { const m = a1 + d / 2; anchor = [O[0] + Math.cos(m) * r, O[1] + Math.sin(m) * r]; }
  });
  // 강조 관절 점
  [...new Set(hl.flat())].forEach(j => { c.fillStyle = LN; c.beginPath(); c.arc(P[j][0], P[j][1], 7.5 * s, 0, 7); c.fill(); c.fillStyle = '#0B0B0B'; c.beginPath(); c.arc(P[j][0], P[j][1], 3 * s, 0, 7); c.fill(); });
  if (!anchor) { const ch = hl[0];
    if (ch && ch.length) { if (ch.length % 2) anchor = P[ch[(ch.length - 1) / 2]]; else { const p = P[ch[ch.length / 2 - 1]], q = P[ch[ch.length / 2]]; anchor = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; } }
    else if (o.at && o.at.length) { const A = o.at.map(j => P[j]); anchor = [A.reduce((t, p) => t + p[0], 0) / A.length, A.reduce((t, p) => t + p[1], 0) / A.length]; } }
  if (!anchor || !o.tag) { c.restore(); return; }
  // 이름표: 위 작은 글씨 = 잰 부위, 아래 큰 글씨 = 수치
  const fs1 = Math.round(19 * s), fs2 = Math.round(34 * s), px = 14 * s;
  c.font = '700 ' + fs1 + 'px ' + KR; const w1 = o.part ? c.measureText(o.part).width : 0;
  c.font = '800 ' + fs2 + 'px ' + EN; const w2 = c.measureText(o.tag).width;
  const bw = Math.max(w1, w2) + px * 2, bh = (o.part ? fs1 + 8 * s : 0) + fs2 + 18 * s;
  const cx = P[23] && P[24] ? (P[23][0] + P[24][0]) / 2 : W / 2, side = anchor[0] >= cx ? 1 : -1, gap = 44 * s;
  let bx = side > 0 ? anchor[0] + gap : anchor[0] - gap - bw; let by = anchor[1] - bh - 18 * s;
  if (bx + bw > W - 8 * s) bx = anchor[0] - gap - bw; if (bx < 8 * s) bx = anchor[0] + gap;
  bx = Math.max(8 * s, Math.min(W - bw - 8 * s, bx)); by = Math.max(top, Math.min(H - bh - 8 * s, by));
  const ex = bx > anchor[0] ? bx : bx + bw, ey = Math.max(by + 10 * s, Math.min(by + bh - 10 * s, anchor[1]));
  c.strokeStyle = PC; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(anchor[0], anchor[1]); c.lineTo(ex, ey); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(anchor[0], anchor[1], 6 * s, 0, 7); c.fill(); c.strokeStyle = PC; c.lineWidth = 3 * s; c.stroke();
  c.fillStyle = PC; c.beginPath(); c.roundRect(bx, by, bw, bh, 12 * s); c.fill();
  c.fillStyle = '#0B0B0B'; c.textBaseline = 'alphabetic';
  let ty = by + 9 * s;
  if (o.part) { c.globalAlpha = a * 0.72; c.font = '700 ' + fs1 + 'px ' + KR; c.fillText(o.part, bx + px, ty + fs1 * 0.85); c.globalAlpha = a; ty += fs1 + 8 * s; }
  c.font = '800 ' + fs2 + 'px ' + EN; c.fillText(o.tag, bx + px, ty + fs2 * 0.82);
  c.restore();
}
