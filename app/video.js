// 분석 결과를 세로 영상(1080×1920, MP4)으로 만든다. WebCodecs + mp4-muxer, 서버 전송 없음.
import { Muxer, ArrayBufferTarget } from './lib/mp4-muxer.mjs';

const FPS = 30, OW = 1080, OH = 1920;
const BG = '#0B0B0B', PN = '#171717', TX = '#F5F5F0', SUB = '#A9A9A2', MU = '#6F6F69', GR = '#9BE564', HL = '#FFD45C';
const COL = { ok: '#9BE564', mid: '#FFC53D', bad: '#FF5A4E' };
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

// opt: { file, lm, W, H, slow, sfps, ix:{si,pl,ci,fi,keys}, date, counts, items:[{no,name,frame,hl,at,tag,val,unit,c,vt,ideal,tip}], worst, outro, onProgress }
export async function makeVideo(opt) {
  const cfg = await pickCodec(); if (!cfg) throw new Error('codec');
  await Promise.all(['800 40px ' + KR, '800 40px Archivo', '700 40px "Chakra Petch"'].map(f => document.fonts.load(f).catch(() => null)));
  const cv = document.createElement('canvas'); cv.width = OW; cv.height = OH; const c = cv.getContext('2d');
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(opt.file);
  if (!await once(v, 'loadeddata', 15000)) throw new Error('video');
  const { lm, ix, sfps } = opt, n = lm.length;
  const seek = async k => { v.currentTime = Math.min(v.duration - 0.01, (k + 0.5) / sfps); await once(v, 'seeked', 3000); };

  // 영상 구간 · 자르기 상자
  let st = Math.max(0, Math.min(ix.keys.setup, ix.keys.load - Math.round(1.2 * sfps * opt.slow))); const en = Math.min(n - 1, ix.fi);
  if (ix.keys.load - st > 4 * sfps * opt.slow) st = ix.keys.load - Math.round(4 * sfps * opt.slow);
  let slowRep = opt.slow >= 4 ? 1 : 4; while ((en - ix.keys.load + 3) * slowRep > 200 && slowRep > 1) slowRep--;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = st; k <= en; k++) { const p = lm[k]; if (!p) continue; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } }
  if (x0 > x1) { x0 = 0; y0 = 0; x1 = opt.W; y1 = opt.H; }
  const asp = VA.w / VA.h; let sh = (y1 - y0) * 1.25, sw = sh * asp; if (sw < (x1 - x0) * 1.2) { sw = (x1 - x0) * 1.2; sh = sw / asp; }
  const scx = (x0 + x1) / 2, scy = (y0 + y1) / 2 - (y1 - y0) * 0.02;
  const crop = { x: scx - sw / 2, y: scy - sh / 2, w: sw, h: sh };

  // 화면 그리기 도구
  const toV = (p, z) => { const k = VA.w / z.w; return [VA.x + (p[0] - z.x) * k, VA.y + (p[1] - z.y) * k]; };
  function drawFrame(src, z, dim) {
    c.save(); rr(c, VA.x, VA.y, VA.w, VA.h, 36); c.clip(); c.fillStyle = '#000'; c.fillRect(VA.x, VA.y, VA.w, VA.h);
    c.drawImage(src, z.x, z.y, z.w, z.h, VA.x, VA.y, VA.w, VA.h);
    if (dim) { c.fillStyle = 'rgba(0,0,0,' + dim + ')'; c.fillRect(VA.x, VA.y, VA.w, VA.h); }
    c.restore();
  }
  function skel(p, z, a = 1) {
    if (!p) return; const P = p.map(q => toV(q, z)); c.save(); c.beginPath(); c.rect(VA.x, VA.y, VA.w, VA.h); c.clip(); c.globalAlpha = a;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = GR;
    E.forEach(([i, j]) => { c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[j]); c.stroke(); });
    c.fillStyle = '#fff'; [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].forEach(j => { c.beginPath(); c.arc(P[j][0], P[j][1], 8, 0, 7); c.fill(); });
    c.restore(); return P;
  }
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
  const total = 45 + (ix.keys.load - 3 - st) + (en - ix.keys.load + 3) * slowRep + 12 + opt.items.reduce((t, it) => t + (it.c === 'ok' ? 36 : 54), 0) + 150 + 60;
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
  for (let f = 0; f < 45; f++) {
    header(); drawFrame(first, crop, 0.62);
    const a = Math.min(1, f / 10); c.globalAlpha = a;
    c.fillStyle = TX; c.font = '800 112px ' + KR; c.fillText('내 스윙,', 100, 760);
    c.fillStyle = GR; c.fillText('15가지', 100, 890); const w = c.measureText('15가지').width; c.fillStyle = TX; c.fillText('로', 100 + w, 890);
    c.fillText('측정했어요', 100, 1020);
    const bx = [['좋아요', opt.counts.ok, 'ok'], ['조금 아쉬워요', opt.counts.mid, 'mid'], ['개선 필요', opt.counts.bad, 'bad']];
    bx.forEach(([t, nn, k], i) => { const x = 40 + i * 340; c.fillStyle = PN; rr(c, x, PY + 40, 320, 250, 30); c.fill();
      c.fillStyle = SUB; c.font = '800 32px ' + KR; c.fillText(t, x + 32, PY + 100); c.fillStyle = COL[k]; c.font = '800 130px Archivo'; c.fillText(String(nn), x + 30, PY + 250); });
    c.fillStyle = SUB; c.font = '700 30px ' + KR; c.fillText('스윙 영상 하나로 측정한 결과예요', 44, PY + 360);
    c.globalAlpha = 1; await emit();
  }
  first.close();

  // 멈춤 화면: 항목 하나 (확대 + 측정 부위 + 수치 표시 + 아래 설명)
  async function pauseItem(it, bm, P0, scene) {
    const an = P0 ? it.at.map(j => P0[j]) : null;
    const ax = an ? an.reduce((t, p) => t + p[0], 0) / an.length : crop.x + crop.w / 2, ay = an ? an.reduce((t, p) => t + p[1], 0) / an.length : crop.y + crop.h / 2;
    const dur = it.c === 'ok' ? 36 : 54;
    for (let f = 0; f < dur; f++) {
      const zf = 1 + 0.16 * (1 - Math.pow(1 - Math.min(1, f / 18), 3)), zw = crop.w / zf, zh = crop.h / zf;
      const z = { x: crop.x + (ax - crop.x) * (1 - 1 / zf), y: crop.y + (ay - crop.y) * (1 - 1 / zf), w: zw, h: zh };
      header(); drawFrame(s.bm, z, 0.25);
      const P = skel(P0, z, 0.55);
      if (P) {
        c.save(); c.beginPath(); c.rect(VA.x, VA.y, VA.w, VA.h); c.clip();
        c.strokeStyle = HL; c.lineWidth = 13; c.lineCap = 'round'; c.lineJoin = 'round';
        it.hl.forEach(ch => { c.beginPath(); ch.forEach((j, i) => i ? c.lineTo(...P[j]) : c.moveTo(...P[j])); c.stroke(); });
        c.fillStyle = HL; it.hl.flat().forEach(j => { c.beginPath(); c.arc(P[j][0], P[j][1], 11, 0, 7); c.fill(); });
        const A = toV([ax, ay], z), a = Math.min(1, f / 6);
        c.globalAlpha = a; c.font = '800 58px ' + EN; const tw = c.measureText(it.tag).width, bw = tw + 44, bh = 84;
        let bx = A[0] + 40, by = A[1] - bh / 2; if (bx + bw > VA.x + VA.w - 20) bx = A[0] - 40 - bw; bx = Math.max(VA.x + 20, Math.min(VA.x + VA.w - bw - 20, bx)); by = Math.max(VA.y + 110, Math.min(VA.y + VA.h - bh - 20, by));
        c.strokeStyle = GR; c.lineWidth = 4; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(bx < A[0] ? bx + bw : bx, by + bh / 2); c.stroke();
        c.fillStyle = GR; rr(c, bx, by, bw, bh, 16); c.fill(); c.fillStyle = BG; c.textBaseline = 'middle'; c.fillText(it.tag, bx + 22, by + bh / 2 + 2); c.textBaseline = 'alphabetic';
        c.restore();
      }
      chip(VA.x + 28, VA.y + 28, scene, 'rgba(11,11,11,.78)', TX, 30);
      { c.font = '800 30px ' + EN; const w0 = c.measureText('PAUSE').width + 36; chip(VA.x + VA.w - 28 - w0, VA.y + 28, 'PAUSE', TX, BG, 30); }
      // 아래 설명 칸
      c.fillStyle = MU; c.font = '800 30px Archivo'; c.fillText(it.no + ' / 15', 44, PY + 50);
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
    for (const it of e.its) await pauseItem(it, bm, lm[e.k], it.scene || SC[e.keys[0]]);
    bm.close(); }
  for (const e of evs.filter(e => e.k < st)) await doEvent(e);
  const tl = { x: 80, y: PY + 210, w: 920 }, TP = k => tl.x + (k - st) / Math.max(1, en - st) * tl.w;
  const slowFrom = ix.keys.load - 3;
  for (let k = st; k <= en; k++) {
    const r = k >= slowFrom ? slowRep : 1;
    await seek(k); header(); drawFrame(v, crop, 0); skel(lm[k], crop);
    chip(VA.x + 28, VA.y + 28, phaseOf(k), 'rgba(11,11,11,.78)', TX, 32);
    if (r > 1) { c.font = '800 30px ' + EN; const t = 'SLOW ×' + r, w = c.measureText(t).width + 36; chip(VA.x + VA.w - 28 - w, VA.y + 28, t, GR, BG, 30); }
    c.fillStyle = TX; c.font = '800 54px ' + KR; c.fillText('스윙 다시 보기', 44, PY + 90);
    c.fillStyle = SUB; c.font = '700 30px ' + KR; c.fillText('중요한 순간마다 멈춰서 측정한 수치를 보여 드려요', 44, PY + 140);
    c.fillStyle = '#FFFFFF22'; rr(c, tl.x, tl.y - 5, tl.w, 10, 5); c.fill();
    c.fillStyle = GR; rr(c, tl.x, tl.y - 5, Math.max(10, TP(k) - tl.x), 10, 5); c.fill();
    [[ix.pl, '앞발 착지'], [ix.ci, '임팩트'], [ix.fi, '피니시']].forEach(([kk, t]) => { if (kk < st || kk > en) return; const x = TP(kk), on = k >= kk;
      c.fillStyle = on ? GR : '#3A3A38'; c.beginPath(); c.arc(x, tl.y, 14, 0, 7); c.fill();
      c.fillStyle = on ? TX : MU; c.font = '800 28px ' + KR; c.textAlign = 'center'; c.fillText(t, Math.min(OW - 80, Math.max(80, x)), t === '앞발 착지' && TP(ix.ci) - x < 170 ? tl.y - 34 : tl.y + 62); c.textAlign = 'left'; });
    c.beginPath(); c.arc(TP(k), tl.y, 18, 0, 7); c.fillStyle = TX; c.fill();
    await emit(r);
    const e = evMap[k]; if (e && k >= st) await doEvent(e);
  }
  for (let f = 0; f < 12; f++) { c.fillStyle = 'rgba(11,11,11,.18)'; c.fillRect(0, 0, OW, OH); await emit(); }

  // 4) 한눈에 보기
  for (let f = 0; f < 150; f++) {
    header(); const a = Math.min(1, f / 8); c.globalAlpha = a;
    c.fillStyle = TX; c.font = '800 64px ' + KR; c.fillText('한눈에 보는 요약', 44, 240);
    [['좋아요', opt.counts.ok, 'ok'], ['조금 아쉬워요', opt.counts.mid, 'mid'], ['개선 필요', opt.counts.bad, 'bad']].forEach(([t, nn, k], i) => { const x = 40 + i * 340;
      c.fillStyle = PN; rr(c, x, 272, 320, 130, 24); c.fill(); c.fillStyle = SUB; c.font = '800 26px ' + KR; c.fillText(t, x + 24, 316);
      c.fillStyle = COL[k]; c.font = '800 64px Archivo'; c.fillText(String(nn), x + 24, 384); });
    opt.items.forEach((it, i) => { const col = i % 3, row = Math.floor(i / 3), x = 40 + col * 340, y = 424 + row * 210;
      c.fillStyle = it.c === 'bad' ? '#2A1211' : it.c === 'mid' ? '#211C0E' : PN; rr(c, x, y, 320, 196, 24); c.fill();
      c.fillStyle = MU; c.font = '800 24px Archivo'; c.fillText(it.no, x + 26, y + 42);
      c.fillStyle = TX; c.font = '800 32px ' + KR; c.fillText(it.name, x + 26, y + 84);
      c.fillStyle = COL[it.c]; c.font = '800 ' + (it.txt ? 40 : 62) + 'px ' + (it.txt ? KR : EN); const t = it.short || it.val; c.fillText(t, x + 24, y + 152);
      const w2 = c.measureText(t).width; c.font = '800 26px ' + KR; if (!it.txt) c.fillText(it.unit, x + 30 + w2, y + 152);
      c.fillStyle = COL[it.c]; c.font = '800 24px ' + KR; c.fillText(it.vt, x + 26, y + 184); });
    if (opt.worst) { c.fillStyle = COL.bad; rr(c, 40, 1490, 1000, 370, 32); c.fill(); c.fillStyle = BG;
      c.font = '800 32px ' + KR; c.fillText('먼저 고칠 것', 84, 1560); c.font = '800 66px ' + KR; c.fillText(opt.worst.name, 84, 1650);
      c.font = '700 34px ' + KR; wrap(c, opt.worst.drill, 900).slice(0, 3).forEach((l, i) => c.fillText(l, 84, 1726 + i * 48)); }
    else { c.fillStyle = GR; rr(c, 40, 1490, 1000, 370, 32); c.fill(); c.fillStyle = BG; c.font = '800 66px ' + KR; c.fillText('15가지 모두 좋아요', 84, 1700); }
    c.globalAlpha = 1; await emit();
  }

  // 5) 맺음말
  for (let f = 0; f < 60; f++) {
    c.fillStyle = BG; c.fillRect(0, 0, OW, OH); const a = Math.min(1, f / 10); c.globalAlpha = a;
    brand(c, 100, 640, 2);
    c.fillStyle = TX; c.font = '800 54px ' + KR; wrap(c, opt.outro, 880).forEach((l, i) => c.fillText(l, 100, 900 + i * 82));
    c.fillStyle = GR; c.font = '700 50px ' + BR; c.fillText('inninglog.co.kr', 100, 1640);
    c.globalAlpha = 1; await emit();
  }

  await enc.flush(); enc.close(); muxer.finalize(); URL.revokeObjectURL(v.src);
  return new Blob([target.buffer], { type: 'video/mp4' });
}
