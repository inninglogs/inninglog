// 분석 결과를 세로 영상(1080×1920, MP4)으로 만든다. WebCodecs + mp4-muxer, 서버 전송 없음.
import { Muxer, ArrayBufferTarget } from './lib/mp4-muxer.mjs';
import { drawMark } from './mark.js';

const FPS = 30, OW = 1080, OH = 1920;
const BG = '#0B0B0B', PN = '#171717', TX = '#F5F5F0', SUB = '#A9A9A2', MU = '#6F6F69', GR = '#9BE564', HL = '#FFD45C';
const COL = { ok: '#9BE564', mid: '#FFC53D', bad: '#FF5A4E', ref: '#B3B3AC' };
const KR = '"Pretendard Variable",Pretendard,sans-serif', EN = 'Archivo,"Pretendard Variable",sans-serif', BR = '"Chakra Petch",Archivo,sans-serif';
const E = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]];
const VA = { x: 40, y: 170, w: 1000, h: 1160 }; // 영상 칸
const PY = 1370; // 아래 설명 칸 시작

export function canMakeVideo() { return typeof VideoEncoder === 'function' && typeof VideoFrame === 'function'; }

async function pickCodec() {
  for (const codec of ['avc1.640028', 'avc1.4D0028', 'avc1.42E028']) {
    try { const r = await VideoEncoder.isConfigSupported({ codec, width: OW, height: OH, bitrate: 6e6, framerate: FPS }); if (r.supported) return { codec, mux: 'avc' }; } catch (e) { /* 다음 */ }
  }
  try { const r = await VideoEncoder.isConfigSupported({ codec: 'vp09.00.40.08', width: OW, height: OH, bitrate: 6e6, framerate: FPS }); if (r.supported) return { codec: 'vp09.00.40.08', mux: 'vp9' }; } catch (e) { /* 없음 */ }
  return null;
}

const once = (el, ev, ms) => new Promise(r => { let d = false; const f = () => { if (!d) { d = true; el.removeEventListener(ev, f); r(true); } }; el.addEventListener(ev, f); setTimeout(() => { if (!d) { d = true; el.removeEventListener(ev, f); r(false); } }, ms); });

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function wrap(c, text, maxW) {
  const out = []; let line = '';
  for (const word of String(text).split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (c.measureText(t).width <= maxW) { line = t; continue; }
    if (line) out.push(line);
    line = word;
    while (c.measureText(line).width > maxW) { let k = line.length; while (k > 1 && c.measureText(line.slice(0, k)).width > maxW) k--; out.push(line.slice(0, k)); line = line.slice(k); }
  }
  if (line) out.push(line); return out;
}
function brand(c, x, y, s = 1, col = TX, dot = GR) {
  c.save(); c.translate(x, y); c.scale(s * 0.5, s * 0.5); c.translate(-20, -8);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = col;
  c.beginPath(); c.moveTo(30, 46); c.lineTo(34, 70); c.quadraticCurveTo(36, 78, 42, 70); c.lineTo(56, 24); c.quadraticCurveTo(59, 14, 62, 24); c.lineTo(58, 66); c.quadraticCurveTo(58, 78, 70, 70); c.stroke();
  c.fillStyle = dot; c.beginPath(); c.arc(29, 32, 6, 0, 7); c.fill(); c.restore();
  c.fillStyle = col; c.font = '700 ' + Math.round(42 * s) + 'px ' + BR; c.textBaseline = 'middle';
  c.fillText('inninglog', x + 40 * s, y + 21 * s); c.textBaseline = 'alphabetic';
}

// 로고 마크만 (가운데 기준)
function mark(c, cx, cy, s = 1) {
  c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-46, -46);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = TX;
  c.beginPath(); c.moveTo(30, 46); c.lineTo(34, 70); c.quadraticCurveTo(36, 78, 42, 70); c.lineTo(56, 24); c.quadraticCurveTo(59, 14, 62, 24); c.lineTo(58, 66); c.quadraticCurveTo(58, 78, 70, 70); c.stroke();
  c.fillStyle = GR; c.beginPath(); c.arc(29, 32, 6, 0, 7); c.fill(); c.restore();
}

// opt: { file, lm, W, H, slow, sfps, ix:{si,pl,ci,fi,keys}, date, counts, items:[{no,name,frame,hl,at,tag,val,unit,c,vt,ideal,tip}], worst, outro, onProgress }
export async function makeVideo(opt) {
  const cfg = await pickCodec(); if (!cfg) throw new Error('codec');
  await Promise.all(['800 40px ' + KR, '800 40px Archivo', '700 40px "Chakra Petch"'].map(f => document.fonts.load(f).catch(() => null)));
  const cv = document.createElement('canvas'); cv.width = OW; cv.height = OH; const c = cv.getContext('2d');
  // 레드폭스 샘플 홈페이지 화면 (못 불러오면 이 장면은 건너뛰어요)
  const RF = (await Promise.all(['rf-1.jpg', 'rf-3.jpg'].map(n => fetch(new URL('./img/' + n, import.meta.url)).then(r => r.ok ? r.blob() : null).then(b => b && createImageBitmap(b)).catch(() => null)))).filter(Boolean);
  const RFN = RF.length === 2 ? 120 : 0;
  // 이닝로그 팀 홈페이지 기능: 타구 방향 · 선수 카드 · 선수 기록 · 팀 내 순위 (하나라도 못 불러오면 건너뛰어요)
  const FT = (await Promise.all(['ft-spray.jpg', 'ft-card.jpg', 'ft-records.jpg', 'ft-rank.jpg'].map(n => fetch(new URL('./img/' + n, import.meta.url)).then(r => r.ok ? r.blob() : null).then(b => b && createImageBitmap(b)).catch(() => null)))).filter(Boolean);
  const FTN = FT.length === 4 ? 150 : 0;
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
  { const ok = await new Promise(res => { let fin = false; const E = ['loadedmetadata', 'loadeddata', 'canplay', 'error'];
    const done = x => { if (fin) return; fin = true; clearTimeout(t); E.forEach(e => v.removeEventListener(e, h)); try { v.pause(); } catch (e) {} res(x); };
    const h = e => { if (e.type === 'error') return done(false); if (e.type === 'loadedmetadata' && v.readyState < 2) { const p = v.play(); if (p && p.then) p.then(() => v.pause()).catch(() => {}); return; } if (v.videoWidth && v.readyState >= 2) done(true); };
    E.forEach(e => v.addEventListener(e, h)); const t = setTimeout(() => done(!!(v.videoWidth && v.readyState >= 2)), 20000); v.src = URL.createObjectURL(opt.file); v.load(); });
    if (!ok) throw new Error('video'); }
  const { lm, ix, sfps } = opt, n = lm.length;
  // 위치를 옮긴 뒤 그 화면이 실제로 그려질 때까지 기다려요
  const seek = k => new Promise(res => { const rv = !!v.requestVideoFrameCallback; let sk = false, fr = !rv, done = false, T2 = null;
    const fin = () => { if (done) return; done = true; v.removeEventListener('seeked', os); clearTimeout(T); clearTimeout(T2); res(); };
    const chk = () => { if (sk && fr) fin(); };
    const os = () => { sk = true; if (!fr) T2 = setTimeout(() => { fr = true; chk(); }, 400); chk(); };
    if (rv) v.requestVideoFrameCallback(() => { fr = true; chk(); });
    v.addEventListener('seeked', os); const T = setTimeout(fin, 3000); v.currentTime = Math.min(v.duration - 0.01, (k + 0.5) / sfps); });

  // 영상 구간 · 자르기 상자
  let st = Math.max(0, Math.min(ix.keys.setup, ix.keys.load - Math.round(1.2 * sfps * opt.slow))); const en = Math.min(n - 1, ix.fi);
  if (ix.keys.load - st > 4 * sfps * opt.slow) st = ix.keys.load - Math.round(4 * sfps * opt.slow);
  let slowRep = opt.slow >= 4 ? 1 : 4; while ((en - ix.keys.load + 3) * slowRep > 200 && slowRep > 1) slowRep--;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = st; k <= en; k++) { const p = lm[k]; if (!p) continue; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } }
  if (x0 > x1) { x0 = 0; y0 = 0; x1 = opt.W; y1 = opt.H; }
  const asp = VA.w / VA.h; let sh = (y1 - y0) * 1.6, sw = sh * asp; if (sw < (x1 - x0) * 1.5) { sw = (x1 - x0) * 1.5; sh = sw / asp; }
  if (sw > opt.W) { sw = opt.W; sh = sw / asp; } if (sh > opt.H * 1.1) { sh = opt.H * 1.1; sw = sh * asp; }
  const scx = (x0 + x1) / 2, scy = (y0 + y1) / 2 - (y1 - y0) * 0.02;
  const crop = { x: scx - sw / 2, y: scy - sh / 2, w: sw, h: sh };

  // 관절 위치 부드럽게 (앞뒤 프레임 가중 평균, 손·팔꿈치는 덜 섞어서 빠른 동작 유지)
  const W5 = [1, 2, 3, 2, 1], W3 = [0, 1, 4, 1, 0], FAST = new Set([13, 14, 15, 16, 17, 18, 19, 20, 21, 22]);
  const S = lm.map((p, k) => p ? p.map((_, j) => { const w = FAST.has(j) ? W3 : W5; let x = 0, y = 0, t = 0;
    for (let d = -2; d <= 2; d++) { const q = lm[k + d]; if (!q || !w[d + 2]) continue; x += q[j][0] * w[d + 2]; y += q[j][1] * w[d + 2]; t += w[d + 2]; } return [x / t, y / t]; }) : null);
  const ANG = [[11, 13, 15, '#9BE564'], [12, 14, 16, '#9BE564'], [23, 25, 27, '#C79BFF'], [24, 26, 28, '#C79BFF']];
  const angOf = (p, [a, b, cc]) => { const u = [p[a][0] - p[b][0], p[a][1] - p[b][1]], w = [p[cc][0] - p[b][0], p[cc][1] - p[b][1]];
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w) || 1)))) * 180 / Math.PI; };
  const AV = ANG.map(g => { const raw = S.map(p => p ? angOf(p, g) : null); return raw.map((v0, k) => { if (v0 == null) return null; let t = 0, m = 0; for (let d = -1; d <= 1; d++) { const q = raw[k + d]; if (q != null) { t += q * (d ? 1 : 2); m += d ? 1 : 2; } } return t / m; }); });
  const lerpP = (a, b, t) => !a ? b : !b || !t ? a : a.map((q, j) => [q[0] + (b[j][0] - q[0]) * t, q[1] + (b[j][1] - q[1]) * t]);
  const poseAt = (k, t = 0) => lerpP(S[k], S[k + 1], t);

  // 화면 그리기 도구
  const toV = (p, z) => { const k = VA.w / z.w; return [VA.x + (p[0] - z.x) * k, VA.y + (p[1] - z.y) * k]; };
  function drawFrame(src, z, dim) {
    c.save(); rr(c, VA.x, VA.y, VA.w, VA.h, 36); c.clip(); c.fillStyle = '#000'; c.fillRect(VA.x, VA.y, VA.w, VA.h);
    c.drawImage(src, z.x, z.y, z.w, z.h, VA.x, VA.y, VA.w, VA.h);
    if (dim) { c.fillStyle = 'rgba(0,0,0,' + dim + ')'; c.fillRect(VA.x, VA.y, VA.w, VA.h); }
    c.restore();
  }
  function skel(p, z, a = 1, thin = false) {
    if (!p) return; const P = p.map(q => toV(q, z)); c.save(); c.beginPath(); c.rect(VA.x, VA.y, VA.w, VA.h); c.clip(); c.globalAlpha = a;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = thin ? 5 : 8; c.strokeStyle = GR;
    E.forEach(([i, j]) => { c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[j]); c.stroke(); });
    if (!thin) c.fillStyle = '#fff', [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].forEach(j => { c.beginPath(); c.arc(P[j][0], P[j][1], 8, 0, 7); c.fill(); });
    c.restore(); return P;
  }
  // 각도 부채꼴 + 숫자, 스탠스 선
  function measures(k, t, z, grow = 1) {
    const p = poseAt(k, t); if (!p) return; const P = p.map(q => toV(q, z));
    c.save(); c.beginPath(); c.rect(VA.x, VA.y, VA.w, VA.h); c.clip();
    const st0 = ix.keys.load, fade = Math.max(0, Math.min(1, (st0 - k - t) / Math.max(2, 0.25 * sfps * opt.slow)));
    if (opt.stance != null && fade > 0) {
      const A = P[27], B = P[28], gy = Math.max(A[1], B[1]) + 34; c.globalAlpha = fade;
      c.strokeStyle = '#7FD3FF'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(A[0], gy); c.lineTo(B[0], gy); c.stroke();
      [A[0], B[0]].forEach(x => { c.beginPath(); c.moveTo(x, gy - 14); c.lineTo(x, gy + 14); c.stroke(); });
      c.font = '800 28px ' + KR; const tx = '스탠스 ' + opt.stance + '배', tw = c.measureText(tx).width + 28, mx = (A[0] + B[0]) / 2;
      const ly = Math.min(VA.y + VA.h - 52, gy + 18);
      c.fillStyle = 'rgba(11,11,11,.72)'; rr(c, mx - tw / 2, ly, tw, 44, 22); c.fill(); c.fillStyle = '#7FD3FF'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, mx, ly + 23);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
    }
    const R = 50, labels = [];
    ANG.forEach((g, gi) => {
      const [a, b, cc, col] = g, v0 = AV[gi][k], v1 = AV[gi][k + 1] ?? v0; if (v0 == null) return; const val = v0 + ((v1 ?? v0) - v0) * t;
      const O = P[b], a1 = Math.atan2(P[a][1] - O[1], P[a][0] - O[0]), a2 = Math.atan2(P[cc][1] - O[1], P[cc][0] - O[0]);
      let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      const e = a1 + d * grow;
      c.globalAlpha = 0.3; c.fillStyle = col; c.beginPath(); c.moveTo(O[0], O[1]); c.arc(O[0], O[1], R, a1, e, d < 0); c.closePath(); c.fill();
      c.globalAlpha = 1; c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(O[0], O[1], R, a1, e, d < 0); c.stroke();
      const m = a1 + d / 2; labels.push([O[0] - Math.cos(m) * (R + 40), O[1] - Math.sin(m) * (R + 26), Math.round(val) + '°', col, grow]);
    });
    labels.forEach(([x, y, tx, col, gr]) => { c.globalAlpha = gr; c.font = '800 30px ' + EN; const tw = c.measureText(tx).width + 26;
      const bx = Math.max(VA.x + 10, Math.min(VA.x + VA.w - tw - 10, x - tw / 2)), by = Math.max(VA.y + 96, Math.min(VA.y + VA.h - 54, y - 22));
      c.fillStyle = 'rgba(11,11,11,.72)'; rr(c, bx, by, tw, 44, 22); c.fill(); c.fillStyle = col; c.textBaseline = 'middle'; c.fillText(tx, bx + 13, by + 23); c.textBaseline = 'alphabetic'; });
    c.restore();
  }
  function frameMix(a, b, t, z) { drawFrame(a, z, 0); if (b && t > 0) { c.save(); rr(c, VA.x, VA.y, VA.w, VA.h, 36); c.clip(); c.globalAlpha = t; c.drawImage(b, z.x, z.y, z.w, z.h, VA.x, VA.y, VA.w, VA.h); c.restore(); } }
  function chip(x, y, text, bg, fg, size = 30) {
    c.font = '800 ' + size + 'px ' + KR; const w = c.measureText(text).width + size * 1.2, h = size * 1.75;
    c.fillStyle = bg; rr(c, x, y, w, h, h / 2); c.fill(); c.fillStyle = fg; c.textBaseline = 'middle'; c.fillText(text, x + size * 0.6, y + h / 2 + 1); c.textBaseline = 'alphabetic'; return w;
  }
  function header() {
    c.fillStyle = BG; c.fillRect(0, 0, OW, OH); brand(c, 50, 62, 1.15);
    c.textAlign = 'right'; c.fillStyle = GR; c.font = '800 40px ' + KR; c.fillText('타격 분석', OW - 50, 92);
    c.fillStyle = MU; c.font = '700 26px ' + KR; c.fillText(opt.date, OW - 50, 132); c.textAlign = 'left';
  }
  const phaseOf = k => k < ix.pl - 2 ? '힘 모으기' : k < ix.ci - 1 ? '앞발 착지' : k <= ix.ci + 1 ? '임팩트' : '피니시';

  // 인코더
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({ target, video: { codec: cfg.mux, width: OW, height: OH, frameRate: FPS }, fastStart: 'in-memory' });
  let encErr = null;
  const enc = new VideoEncoder({ output: (ch, meta) => muxer.addVideoChunk(ch, meta), error: e => { encErr = e; } });
  enc.configure({ codec: cfg.codec, width: OW, height: OH, bitrate: 6e6, framerate: FPS });
  let fno = 0;
  // 영상 길이를 약 1분 20초(80초)에 맞춰요: 멈춤 화면 길이를 늘리거나 줄여서 맞춰요
  const TARGET = 80 * FPS, pauseBase = opt.items.reduce((t, it) => t + (it.c === 'ok' ? 66 : 90), 0);
  const fixedLen = 60 + Math.ceil(n / Math.max(1, Math.ceil(n / 600))) * Math.max(1, Math.ceil(n / 600)) + 15 + (ix.keys.load - 3 - st) + (en - ix.keys.load + 3) * slowRep + 12 + 210 + 180 + ((opt.fixes || []).length ? 210 : 0) + RFN + FTN + 90;
  const PS = Math.min(2, Math.max(0.6, (TARGET - fixedLen) / pauseBase));
  const pauseLen = it => Math.round((it.c === 'ok' ? 66 : 90) * PS);
  const total = fixedLen + opt.items.reduce((t, it) => t + pauseLen(it), 0);
  async function emit(times = 1) {
    for (let r = 0; r < times; r++) {
      if (encErr) throw encErr;
      const fr = new VideoFrame(cv, { timestamp: Math.round(fno * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
      enc.encode(fr, { keyFrame: fno % 60 === 0 }); fr.close(); fno++;
      if (enc.encodeQueueSize > 8) await new Promise(r2 => setTimeout(r2, 5));
    }
    opt.onProgress && opt.onProgress(Math.min(1, fno / total));
  }

  // 1) 시작 화면
  await seek(st); const first = await createImageBitmap(v);
  for (let f = 0; f < 60; f++) {
    header(); drawFrame(first, crop, 0.62);
    const a = Math.min(1, f / 10); c.globalAlpha = a;
    c.fillStyle = TX; c.font = '800 112px ' + KR; c.fillText('내 스윙,', 100, 760);
    c.fillStyle = GR; c.fillText(opt.items.length + '가지', 100, 890); const w = c.measureText(opt.items.length + '가지').width; c.fillStyle = TX; c.fillText('로', 100 + w, 890);
    c.fillText('측정했어요', 100, 1020);
    const bx = [['좋아요', opt.counts.ok, 'ok'], ['조금 아쉬워요', opt.counts.mid, 'mid'], ['개선 필요', opt.counts.bad, 'bad']];
    bx.forEach(([t, nn, k], i) => { const x = 40 + i * 340; c.fillStyle = PN; rr(c, x, PY + 40, 320, 250, 30); c.fill();
      c.fillStyle = SUB; c.font = '800 32px ' + KR; c.fillText(t, x + 32, PY + 100); c.fillStyle = COL[k]; c.font = '800 130px Archivo'; c.fillText(String(nn), x + 30, PY + 250); });
    c.fillStyle = SUB; c.font = '700 30px ' + KR; c.fillText('스윙 영상 하나로 측정한 결과예요', 44, PY + 360);
    c.globalAlpha = 1; await emit();
  }
  first.close();

  // 1-2) 타격 영상 처음부터 끝까지 + 회전 각도 · 머리 이동 · 손 속도 그래프
  const K0 = ix.keys.setup;
  const torso = p => p ? Math.hypot((p[11][0] + p[12][0]) / 2 - (p[23][0] + p[24][0]) / 2, (p[11][1] + p[12][1]) / 2 - (p[23][1] + p[24][1]) / 2) : 0;
  let T0 = torso(lm[K0]); if (!T0) for (let k = 0; k < n && !T0; k++) T0 = torso(lm[k]); T0 = T0 || 100;
  const hx0 = lm[K0] ? lm[K0][0][0] : 0, rot = opt.rot, rp = k => rot ? Math.abs((rot.p[k] ?? 0) - (rot.p[K0] ?? 0)) : null, rs = k => rot ? Math.abs((rot.s[k] ?? 0) - (rot.s[K0] ?? 0)) : null;
  const headM = k => lm[k] ? Math.abs(lm[k][0][0] - hx0) / T0 * 100 : null;
  const hand = []; let prevH = null;
  for (let k = 0; k < n; k++) { const p = lm[k]; const h = p ? [(p[15][0] + p[16][0]) / 2, (p[15][1] + p[16][1]) / 2] : null;
    hand.push(h && prevH ? Math.hypot(h[0] - prevH[0], h[1] - prevH[1]) / T0 * sfps / Math.max(1, opt.slow) : (hand.length ? hand[hand.length - 1] : 0)); if (h) prevH = h; }
  const hs = hand.map((_, k) => { let t = 0, m = 0; for (let j = k - 1; j <= k + 1; j++) if (j >= 0 && j < n) { t += hand[j]; m++; } return t / m; });
  const hmax = Math.max(1e-6, ...hs);
  const fstep = Math.max(1, Math.ceil(n / 600)), G = { x: 70, y: PY + 250, w: 940, h: 220 };
  for (let k = 0; k < n; k += fstep) {
    await seek(k); header(); drawFrame(v, crop, 0); const gi0 = Math.min(1, (k / fstep + 1) / 12);
    measures(k, 0, crop, 1 - Math.pow(1 - gi0, 3)); skel(poseAt(k), crop);
    chip(VA.x + 28, VA.y + 28, k < ix.pl - 2 ? '준비 · 힘 모으기' : k <= ix.ci + 1 ? '스윙' : '팔로스루', 'rgba(11,11,11,.78)', TX, 32);
    { c.font = '800 30px ' + EN; const t = '1×', w = c.measureText(t).width + 36; chip(VA.x + VA.w - 28 - w, VA.y + 28, t, TX, BG, 30); }
    const bx = [['골반 회전', rp(k), '°', '#4D9BFF'], ['어깨 회전', rs(k), '°', '#FFC53D'], ['머리 이동', headM(k), '%', '#FF5A4E']];
    bx.forEach(([t, val, u, col], i) => { const x = 40 + i * 340; c.fillStyle = PN; rr(c, x, PY + 10, 320, 190, 26); c.fill();
      c.fillStyle = col; rr(c, x + 26, PY + 40, 30, 8, 4); c.fill(); c.fillStyle = SUB; c.font = '800 28px ' + KR; c.fillText(t, x + 68, PY + 52);
      c.fillStyle = TX; c.font = '800 88px Archivo'; const s2 = val == null ? '-' : String(Math.round(val)); c.fillText(s2, x + 26, PY + 168);
      c.font = '800 40px Archivo'; c.fillStyle = SUB; c.fillText(u, x + 34 + (c.font = '800 88px Archivo', c.measureText(s2).width), PY + 168); });
    c.fillStyle = PN; rr(c, 40, G.y - 30, 1000, G.h + 100, 26); c.fill();
    c.fillStyle = SUB; c.font = '800 28px ' + KR; c.fillText('손 속도', 70, G.y + 10);
    const X = j => G.x + j / Math.max(1, n - 1) * G.w, Y = val => G.y + G.h + 30 - val / hmax * (G.h - 20);
    [[ix.pl, '#A9A9A2', true], [ix.ci, GR, false]].forEach(([kk, col, dash]) => { if (k < kk) return; c.save(); c.strokeStyle = col; c.lineWidth = 3; c.setLineDash(dash ? [10, 8] : []); c.beginPath(); c.moveTo(X(kk), G.y + 30); c.lineTo(X(kk), G.y + G.h + 30); c.stroke(); c.restore(); });
    c.strokeStyle = GR; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); for (let j = 0; j <= k; j++) j ? c.lineTo(X(j), Y(hs[j])) : c.moveTo(X(j), Y(hs[j])); c.stroke();
    c.fillStyle = TX; c.beginPath(); c.arc(X(k), Y(hs[k]), 9, 0, 7); c.fill();
    c.fillStyle = MU; c.font = '700 24px ' + KR; c.fillText('준비 자세 기준 · 영상 각도에 따라 수치가 조금 달라질 수 있어요', 44, OH - 34);
    await emit(fstep);
  }
  for (let f = 0; f < 15; f++) { c.fillStyle = 'rgba(11,11,11,.2)'; c.fillRect(0, 0, OW, OH); await emit(); }

  // 멈춤 화면: 항목 하나 (확대 + 측정 부위 + 수치 표시 + 아래 설명)
  async function pauseItem(it, bm, P0, scene) {
    const an = P0 ? it.at.map(j => P0[j]) : null;
    const ax = an ? an.reduce((t, p) => t + p[0], 0) / an.length : crop.x + crop.w / 2, ay = an ? an.reduce((t, p) => t + p[1], 0) / an.length : crop.y + crop.h / 2;
    const dur = pauseLen(it);
    for (let f = 0; f < dur; f++) {
      const zf = 1 + 0.08 * (1 - Math.pow(1 - Math.min(1, f / 18), 3)), zw = crop.w / zf, zh = crop.h / zf;
      const z = { x: crop.x + (ax - crop.x) * (1 - 1 / zf), y: crop.y + (ay - crop.y) * (1 - 1 / zf), w: zw, h: zh };
      header(); drawFrame(bm, z, 0.25);
      const P = skel(P0, z, 0.5, true);
      if (P) {
        c.save(); c.beginPath(); c.rect(VA.x, VA.y, VA.w, VA.h); c.clip(); c.translate(VA.x, VA.y);
        drawMark(c, P.map(q => [q[0] - VA.x, q[1] - VA.y]), { c: it.c, hl: it.hl, arcs: it.arcs, tag: it.tag, part: it.part, at: it.at, s: 1.9, W: VA.w, H: VA.h, top: 100, grow: 1 - Math.pow(1 - Math.min(1, f / 14), 3), alpha: Math.min(1, f / 6) });
        c.restore();
      }
      chip(VA.x + 28, VA.y + 28, scene, 'rgba(11,11,11,.78)', TX, 30);
      { c.font = '800 30px ' + EN; const w0 = c.measureText('PAUSE').width + 36; chip(VA.x + VA.w - 28 - w0, VA.y + 28, 'PAUSE', TX, BG, 30); }
      // 아래 설명 칸
      c.fillStyle = MU; c.font = '800 30px Archivo'; c.fillText(it.no + ' / ' + opt.items.length, 44, PY + 50);
      c.fillStyle = TX; c.font = '800 66px ' + KR; c.fillText(it.name, 44, PY + 132);
      chip(OW - 44 - (c.font = '800 32px ' + KR, c.measureText(it.vt).width + 38), PY + 76, it.vt, COL[it.c], BG, 32);
      c.fillStyle = COL[it.c]; c.font = '800 ' + (it.txt ? 92 : 150) + 'px ' + (it.txt ? KR : EN); c.fillText(it.val, 40, PY + (it.txt ? 268 : 290));
      let w = c.measureText(it.val).width; c.font = '800 56px ' + EN; c.fillText(it.unit, 52 + w, PY + (it.txt ? 268 : 290)); w += c.measureText(it.unit).width + 12;
      const ix0 = Math.max(560, 90 + w);
      c.fillStyle = SUB; c.font = '700 28px ' + KR; c.fillText('이상적인 수치', ix0, PY + 214);
      c.fillStyle = GR; c.font = '800 40px ' + KR; const il = wrap(c, it.ideal, OW - 44 - ix0); il.slice(0, 2).forEach((l, i) => c.fillText(l, ix0, PY + 266 + i * 48));
      c.fillStyle = '#D9D9D2'; c.font = '700 34px ' + KR; wrap(c, it.tip, OW - 88).slice(0, 3).forEach((l, i) => c.fillText(l, 44, PY + 380 + i * 50));
      await emit();
    }
  }

  // 2) 스윙 재생: 보통 속도 → 느리게 → 장면마다 멈춤
  const evMap = {};
  for (const [key, kk] of Object.entries(ix.keys)) { const its = opt.items.filter(it => it.frame === key); if (!its.length) continue; (evMap[kk] = evMap[kk] || { k: kk, keys: [], its: [] }); evMap[kk].keys.push(key); evMap[kk].its.push(...its); }
  const evs = Object.values(evMap).sort((a, b) => a.k - b.k);
  const SC = { setup: '준비', load: '체중 모으기', plant: '앞발 착지', xf: '꼬임', contact: '임팩트', finish: '피니시' };
  async function doEvent(e) { await seek(e.k); const bm = await createImageBitmap(v);
    for (const it of e.its) await pauseItem(it, bm, S[e.k], it.scene || SC[e.keys[0]]);
    bm.close(); }
  for (const e of evs.filter(e => e.k < st)) await doEvent(e);
  const tl = { x: 80, y: PY + 210, w: 920 }, TP = k => tl.x + (k - st) / Math.max(1, en - st) * tl.w;
  const slowFrom = ix.keys.load - 3;
  let bmA = null, bmB = null, bmK = -1;
  for (let k = st; k <= en; k++) {
    const r = k >= slowFrom ? slowRep : 1;
    if (bmK === k - 1 && bmB) { bmA && bmA.close(); bmA = bmB; bmB = null; } else { bmA && bmA.close(); bmB && bmB.close(); bmB = null; await seek(k); bmA = await createImageBitmap(v); }
    if (r > 1 && k < en) { await seek(k + 1); bmB = await createImageBitmap(v); }
    bmK = k;
    for (let s2 = 0; s2 < r; s2++) { const t = r > 1 && bmB ? s2 / r : 0;
    header(); frameMix(bmA, bmB, t, crop); measures(k, t, crop); skel(poseAt(k, t), crop);
    chip(VA.x + 28, VA.y + 28, phaseOf(k), 'rgba(11,11,11,.78)', TX, 32);
    if (r > 1) { c.font = '800 30px ' + EN; const t = 'SLOW ×' + r, w = c.measureText(t).width + 36; chip(VA.x + VA.w - 28 - w, VA.y + 28, t, GR, BG, 30); }
    c.fillStyle = TX; c.font = '800 54px ' + KR; c.fillText('스윙 다시 보기', 44, PY + 90);
    c.fillStyle = SUB; c.font = '700 30px ' + KR; c.fillText('중요한 순간마다 멈춰서 측정한 수치를 보여 드려요', 44, PY + 140);
    c.fillStyle = '#FFFFFF22'; rr(c, tl.x, tl.y - 5, tl.w, 10, 5); c.fill();
    c.fillStyle = GR; rr(c, tl.x, tl.y - 5, Math.max(10, TP(k) - tl.x), 10, 5); c.fill();
    [[ix.pl, '앞발 착지'], [ix.ci, '임팩트'], [ix.fi, '피니시']].forEach(([kk, t]) => { if (kk < st || kk > en) return; const x = TP(kk), on = k >= kk;
      c.fillStyle = on ? GR : '#3A3A38'; c.beginPath(); c.arc(x, tl.y, 14, 0, 7); c.fill();
      c.fillStyle = on ? TX : MU; c.font = '800 28px ' + KR; c.textAlign = 'center'; c.fillText(t, Math.min(OW - 80, Math.max(80, x)), t === '앞발 착지' && TP(ix.ci) - x < 170 ? tl.y - 34 : tl.y + 62); c.textAlign = 'left'; });
    c.beginPath(); c.arc(TP(k + t), tl.y, 18, 0, 7); c.fillStyle = TX; c.fill();
    await emit(); }
    const e = evMap[k]; if (e && k >= st) await doEvent(e);
  }
  bmA && bmA.close(); bmB && bmB.close();
  for (let f = 0; f < 12; f++) { c.fillStyle = 'rgba(11,11,11,.18)'; c.fillRect(0, 0, OW, OH); await emit(); }

  // 4) 한눈에 보는 요약 (앱 요약 화면과 같은 타일)
  const bar = (b, x, y, w, cc) => { c.fillStyle = '#FFFFFF1A'; rr(c, x, y, w, 10, 5); c.fill(); if (!b) return;
    if (b.steps != null) { for (let i = 0; i < 4; i++) { c.fillStyle = i < b.steps ? GR : '#FFFFFF22'; rr(c, x + i * (w / 4), y, w / 4 - 5, 10, 4); c.fill(); } return; }
    if (b.z) { c.fillStyle = '#9BE56566'; rr(c, x + w * b.z[0] / 100, y, Math.max(6, w * (b.z[1] - b.z[0]) / 100), 10, 5); c.fill(); }
    if (b.f != null) { c.strokeStyle = SUB; c.lineWidth = 3; c.beginPath(); c.moveTo(x + w * b.f / 100, y + 5); c.lineTo(x + w * b.d / 100, y + 5); c.stroke();
      c.fillStyle = PN; c.beginPath(); c.arc(x + w * b.f / 100, y + 5, 9, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); }
    c.fillStyle = cc === 'ok' ? TX : COL[cc]; c.beginPath(); c.arc(x + w * b.d / 100, y + 5, 11, 0, 7); c.fill(); };
  for (let f = 0; f < 210; f++) {
    header(); c.globalAlpha = Math.min(1, f / 10);
    c.fillStyle = TX; c.font = '800 64px ' + KR; c.fillText('한눈에 보는 요약', 44, 236);
    [['좋아요', opt.counts.ok, 'ok'], ['조금 아쉬워요', opt.counts.mid, 'mid'], ['개선 필요', opt.counts.bad, 'bad']].forEach(([t, nn, k], i) => { const x = 40 + i * 340;
      c.fillStyle = PN; rr(c, x, 266, 320, 120, 24); c.fill(); c.fillStyle = SUB; c.font = '800 26px ' + KR; c.fillText(t, x + 24, 308);
      c.fillStyle = COL[k]; c.font = '800 58px Archivo'; c.fillText(String(nn), x + 24, 368); });
    opt.items.forEach((it, i) => { const col = i % 4, row = Math.floor(i / 4), x = 40 + col * 255, y = 406 + row * 372, w = 237;
      c.fillStyle = it.c === 'bad' ? '#2A1211' : it.c === 'mid' ? '#211C0E' : PN; rr(c, x, y, w, 356, 24); c.fill();
      if (it.c !== 'ok') { c.strokeStyle = it.c === 'bad' ? '#FF5A4E66' : '#FFC53D55'; c.lineWidth = 2; rr(c, x + 1, y + 1, w - 2, 354, 23); c.stroke(); }
      c.fillStyle = MU; c.font = '800 22px Archivo'; c.fillText(it.no, x + 22, y + 40);
      c.font = '800 20px ' + KR; const cw = c.measureText(it.vt).width + 22; c.fillStyle = it.c === 'ok' ? '#9BE5641F' : COL[it.c]; rr(c, x + w - 18 - cw, y + 16, cw, 34, 17); c.fill();
      c.fillStyle = it.c === 'ok' ? GR : BG; c.fillText(it.vt, x + w - 18 - cw + 11, y + 40);
      c.fillStyle = TX; c.font = '800 30px ' + KR; c.fillText(it.name, x + 22, y + 88);
      c.fillStyle = COL[it.c]; c.font = '800 ' + (it.txt ? 36 : 56) + 'px ' + (it.txt ? KR : EN); const t = it.short || it.val; c.fillText(t, x + 22, y + 160);
      if (!it.txt) { const w2 = c.measureText(t).width; c.fillStyle = SUB; c.font = '800 24px ' + EN; c.fillText(it.unit, x + 28 + w2, y + 160); }
      bar(it.bar, x + 26, y + 186, w - 52, it.c);
      c.fillStyle = MU; c.font = '700 20px ' + KR; c.fillText('이상적인 수치', x + 22, y + 232);
      c.fillStyle = '#D9D9D2'; c.font = '800 22px ' + KR; c.fillText(wrap(c, it.ideal, w - 40)[0], x + 22, y + 262); });
    c.globalAlpha = 1; await emit();
  }

  // 5) 이번 스윙, 이것만 고쳐요
  const fx = opt.fixes || [];
  for (let f = 0; f < 180; f++) {
    header(); c.globalAlpha = Math.min(1, f / 10);
    c.fillStyle = TX; c.font = '800 104px ' + KR; c.fillText('이번 스윙,', 44, 330);
    c.fillStyle = GR; c.fillText(fx.length ? '이것만 고쳐요' : '지금처럼 유지해요', 44, 460);
    c.fillStyle = SUB; c.font = '700 36px ' + KR; c.fillText((opt.counts.ok >= 8 ? '좋은 점이 더 많아요 · ' : '') + (fx.length ? fx.length + '가지만 연습하면 돼요' : (opt.counts.ref ? '판정한 ' + opt.counts.ok + '가지 모두 좋아요' : opt.items.length + '가지 모두 좋아요')), 44, 540);
    let y = 600;
    fx.forEach((it, i) => { const h = 250; c.fillStyle = PN; rr(c, 40, y, 1000, h, 30); c.fill(); c.strokeStyle = '#FFFFFF14'; c.lineWidth = 2; rr(c, 41, y + 1, 998, h - 2, 29); c.stroke();
      chip(84, y + 36, '개선 ' + (i + 1), it.c === 'bad' ? '#FF5A4E33' : '#FFC53D33', COL[it.c], 28);
      c.fillStyle = TX; c.font = '800 54px ' + KR; c.fillText(it.name, 84, y + 160);
      c.font = '700 32px ' + KR; c.fillStyle = SUB; let x = 84; const seg = (t, col) => { c.fillStyle = col; c.fillText(t, x, y + 216); x += c.measureText(t).width; };
      seg('추천 연습 · ', SUB); seg(it.drill[0], GR); seg(' ' + it.sets(it.drill[1]), SUB); y += h + 30; });
    if (opt.keeps && opt.keeps.length) { const h = 230; c.fillStyle = PN; rr(c, 40, y, 1000, h, 30); c.fill();
      chip(84, y + 36, '유지', '#9BE5641F', GR, 28); c.fillStyle = TX; c.font = '800 50px ' + KR; c.fillText(wrap(c, opt.keeps.join(' · '), 900)[0], 84, y + 150);
      c.fillStyle = SUB; c.font = '700 32px ' + KR; c.fillText('지금처럼 유지하면 돼요', 84, y + 200); }
    c.globalAlpha = 1; await emit();
  }

  // 6) 부족한 부분, 이렇게 연습해요
  if (fx.length) {
    const list = []; fx.forEach(it => { list.push({ it, d: it.drill }); list.push({ it, d: it.drill2 }); });
    const mins = Math.max(3, Math.floor(15 / list.length));
    for (let f = 0; f < 210; f++) {
      header(); c.globalAlpha = Math.min(1, f / 10);
      c.fillStyle = TX; c.font = '800 96px ' + KR; c.fillText('부족한 부분,', 44, 310);
      c.fillStyle = GR; c.fillText('이렇게 연습해요', 44, 430);
      c.fillStyle = SUB; c.font = '700 34px ' + KR; c.fillText('하루 15분 · 2주 뒤 같은 각도로 다시 찍어 비교해요', 44, 510);
      let y = 580, no = 0;
      fx.forEach((it, i) => {
        c.fillStyle = TX; c.font = '800 44px ' + KR; c.fillText(it.goal, 44, y + 44); const gw = c.measureText(it.goal).width;
        chip(60 + gw, y + 4, it.from + ' → ' + it.ideal, it.c === 'bad' ? '#FF5A4E33' : '#FFC53D33', COL[it.c], 26); y += 80;
        [it.drill, it.drill2].forEach((d, j) => { no++; const h = 150; c.fillStyle = PN; rr(c, 40, y, 1000, h, 26); c.fill();
          if (j === 0) { c.strokeStyle = '#9BE56588'; c.lineWidth = 2; rr(c, 41, y + 1, 998, h - 2, 25); c.stroke(); }
          c.fillStyle = j === 0 ? GR : '#2A2A28'; c.beginPath(); c.arc(110, y + h / 2, 34, 0, 7); c.fill(); c.fillStyle = j === 0 ? BG : GR; c.font = '800 34px Archivo'; c.textAlign = 'center'; c.fillText(String(no), 110, y + h / 2 + 12); c.textAlign = 'left';
          c.fillStyle = TX; c.font = '800 40px ' + KR; c.fillText(d[0], 172, y + 64);
          c.fillStyle = SUB; c.font = '700 28px ' + KR; c.fillText(wrap(c, d[1].split(' · ')[0], 640)[0], 172, y + 112);
          const st2 = it.sets(d[1]); if (st2) { c.font = '800 30px ' + EN; const sw2 = c.measureText(st2).width + 36; c.fillStyle = '#2A2A28'; rr(c, 1000 - sw2, y + h / 2 - 30, sw2, 60, 14); c.fill(); c.fillStyle = TX; c.fillText(st2, 1018 - sw2, y + h / 2 + 11); }
          y += h + 18; });
        y += 24; });
      const h = 170; y = Math.min(y, OH - h - 70); c.fillStyle = '#16210F'; rr(c, 40, y, 1000, h, 26); c.fill(); c.strokeStyle = '#9BE56566'; c.lineWidth = 2; rr(c, 41, y + 1, 998, h - 2, 25); c.stroke();
      c.fillStyle = TX; c.font = '800 36px ' + KR; c.fillText('오늘의 순서 (15분)', 80, y + 62);
      c.fillStyle = GR; c.font = '800 30px ' + KR; wrap(c, list.map((e, i) => (i + 1) + '. ' + e.d[0] + ' ' + mins + '분').join(' → '), 920).slice(0, 2).forEach((l, i) => c.fillText(l, 80, y + 112 + i * 42));
      c.globalAlpha = 1; await emit();
    }
  }

  // 6-2) 우리 팀 홈페이지 샘플: 레드폭스 화면 두 장
  for (let f = 0; f < RFN; f++) {
    c.fillStyle = BG; c.fillRect(0, 0, OW, OH);
    const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), a1 = ease(f / 16);
    c.globalAlpha = a1; c.textAlign = 'center';
    c.fillStyle = SUB; c.font = '700 40px ' + KR; c.fillText('방금 측정한 내 기록,', OW / 2, 250);
    c.fillStyle = TX; c.font = '800 60px ' + KR; c.fillText('우리 팀 홈페이지에선', OW / 2, 340); c.fillText('이렇게 쌓여요', OW / 2, 420);
    const pw = 430, ph = Math.round(pw * 933 / 520);
    [[90, 0, '팀 메인'], [560, 10, '선수 개인 페이지']].forEach(([x, d, cap], i) => {
      const e = ease((f - 8 - d) / 20), y = 520 + 80 * (1 - e);
      c.globalAlpha = e; c.fillStyle = '#2A2A28'; rr(c, x - 8, y - 8, pw + 16, ph + 16, 44); c.fill();
      c.save(); rr(c, x, y, pw, ph, 36); c.clip(); c.drawImage(RF[i], x, y, pw, ph); c.restore();
      c.fillStyle = TX; c.font = '800 34px ' + KR; c.fillText(cap, x + pw / 2, y + ph + 64);
    });
    c.globalAlpha = ease((f - 30) / 16);
    c.fillStyle = '#FF8A6B'; c.font = '800 40px ' + KR; c.fillText('레드폭스 샘플 홈페이지', OW / 2, 1640);
    c.fillStyle = GR; c.font = '700 40px ' + BR; c.fillText('inninglog.co.kr/redfoxes', OW / 2, 1710);
    c.textAlign = 'left'; c.globalAlpha = 1; await emit();
  }

  // 6-3) 이닝로그 팀 홈페이지 기능 네 가지
  for (let f = 0; f < FTN; f++) {
    c.fillStyle = BG; c.fillRect(0, 0, OW, OH);
    const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
    c.globalAlpha = ease(f / 14); c.textAlign = 'center';
    c.fillStyle = SUB; c.font = '700 40px ' + KR; c.fillText('이닝로그 팀 홈페이지엔', OW / 2, 220);
    c.fillStyle = TX; c.font = '800 60px ' + KR; c.fillText('이런 기록도 쌓여요', OW / 2, 305);
    const tw = 440, th = Math.round(tw * 708 / 520);
    [[80, 380, '타구 방향'], [560, 380, '선수 카드'], [80, 1090, '선수 기록'], [560, 1090, '팀 내 순위']].forEach(([x, y0, cap], i) => {
      const e = ease((f - 10 - i * 8) / 18), y = y0 + 60 * (1 - e);
      c.globalAlpha = e; c.fillStyle = '#2A2A28'; rr(c, x - 6, y - 6, tw + 12, th + 12, 34); c.fill();
      c.save(); rr(c, x, y, tw, th, 28); c.clip(); c.drawImage(FT[i], x, y, tw, th); c.restore();
      c.fillStyle = TX; c.font = '800 36px ' + KR; c.fillText(cap, x + tw / 2, y + th + 58);
    });
    c.textAlign = 'left'; c.globalAlpha = 1; await emit();
  }

  // 7) 맺음말: 이닝로그 로고 + SWING by inninglog + 주소
  for (let f = 0; f < 90; f++) {
    c.fillStyle = BG; c.fillRect(0, 0, OW, OH);
    const e = 1 - Math.pow(1 - Math.min(1, f / 18), 3), a2 = Math.min(1, Math.max(0, (f - 10) / 14));
    c.globalAlpha = e; mark(c, OW / 2, 690 - 20 * (1 - e), 4.4);
    c.globalAlpha = a2; c.textAlign = 'center';
    c.fillStyle = TX; c.font = '700 104px ' + BR; c.fillText('SWING', OW / 2, 1000);
    c.fillStyle = SUB; c.font = '700 40px ' + KR; c.fillText('리그가 바뀌어도 이어지는 팀 기록', OW / 2, 1100);
    c.fillStyle = TX; c.font = '800 48px ' + KR; c.fillText('우리 팀 전용 홈페이지', OW / 2, 1166);
    { c.textAlign = 'left'; c.font = '700 36px ' + BR; const bw = c.measureText('by ').width; c.font = '700 52px ' + BR; const iw = c.measureText('inninglog').width, x0 = OW / 2 - (bw + iw) / 2;
      c.fillStyle = SUB; c.font = '700 36px ' + BR; c.fillText('by ', x0, 1262); c.fillStyle = TX; c.font = '700 52px ' + BR; c.fillText('inninglog', x0 + bw, 1262); c.textAlign = 'center'; }
    c.fillStyle = GR; c.font = '700 44px ' + BR; c.fillText('www.inninglog.co.kr', OW / 2, 1640);
    c.textAlign = 'left'; c.globalAlpha = 1; await emit();
  }

  await enc.flush(); enc.close(); muxer.finalize(); URL.revokeObjectURL(v.src);
  return new Blob([target.buffer], { type: 'video/mp4' });
}
