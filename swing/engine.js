// 이닝로그 타격 분석 엔진 · 16가지 측정
// F: 프레임 배열 {img:[[x,y]..33], vis:[..], w:[[x,y,z]..]} (영상 시간 기준 초당 30장)
// opt.slow: 슬로모션 배속 (1 = 일반 영상, 4 = 1/4배속, 8 = 1/8배속)

export const SAMPLE_FPS = 30;

const PAIRS = [[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]];

function swapPairs(f) {
  const g = { img: f.img.slice(), vis: f.vis.slice(), w: f.w.slice() };
  for (const [a, b] of PAIRS) for (const k of ['img', 'vis', 'w']) { const t = g[k][a]; g[k][a] = g[k][b]; g[k][b] = t; }
  return g;
}

// 왼쪽·오른쪽이 바뀌어 잡힌 장면 바로잡기 (앞 장면과 이어지게)
function fixSides(F) {
  const J = [11, 12, 13, 14, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
  const cost = (a, b) => J.reduce((s, j) => s + Math.hypot(a.img[j][0] - b.img[j][0], a.img[j][1] - b.img[j][1]), 0);
  for (let i = 1; i < F.length; i++) {
    const p = F[i - 1], s = swapPairs(F[i]);
    if (cost(s, p) < cost(F[i], p) * 0.8) F[i] = s;
  }
}

const wrap = a => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };

// 촘촘한 곡선 (Catmull-Rom) 으로 사진 사이를 메워요
function spline(ys, step) {
  const out = [], n = ys.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = ys[Math.max(0, i - 1)], p1 = ys[i], p2 = ys[i + 1], p3 = ys[Math.min(n - 1, i + 2)];
    for (let k = 0; k < step; k++) {
      const t = k / step, t2 = t * t, t3 = t2 * t;
      out.push(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3));
    }
  }
  out.push(ys[n - 1]);
  return out;
}

export function analyze(F0, W, H, opt = {}) {
  const slow = opt.slow || 1;
  const DT = 1 / (SAMPLE_FPS * slow);          // 사진 한 장 사이 실제 시간(초)
  const n = F0.length, got = F0.filter(Boolean).length;
  if (n < 15) return { error: '영상이 너무 짧아요. 준비 자세부터 스윙이 끝날 때까지 담아 주세요' };
  if (got < n * 0.6) return { error: '몸이 잘 보이지 않는 장면이 많아요. 머리부터 발끝까지 다 나오게 옆에서 다시 찍어 주세요' };
  const F = F0.slice();
  for (let i = 0; i < n; i++) if (!F[i]) { let j = i - 1; while (j >= 0 && !F[j]) j--; let k = i + 1; while (k < n && !F[k]) k++; F[i] = F[j >= 0 ? j : k]; }
  fixSides(F);

  const med = (get, k = 5) => { const h = k >> 1; return F.map((_, i) => { const w = []; for (let j = i - h; j <= i + h; j++) w.push(get(F[Math.max(0, Math.min(n - 1, j))])); w.sort((a, b) => a - b); return w[h]; }); };
  const I = [...Array(33)].map((_, j) => [med(f => f.img[j][0]), med(f => f.img[j][1])]);
  const Wd = [...Array(33)].map((_, j) => [0, 1, 2].map(d => med(f => f.w[j][d], 5)));
  const pt = (j, k) => [I[j][0][k], I[j][1][k]], wp = (j, k) => [Wd[j][0][k], Wd[j][1][k], Wd[j][2][k]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const clampK = k => Math.max(0, Math.min(n - 1, k));
  const vis = F.reduce((s, f) => s + [0, 11, 12, 23, 24, 25, 26, 27, 28].reduce((a, j) => a + f.vis[j], 0) / 9, 0) / n;
  if (vis < 0.45) return { error: '관절이 잘 보이지 않아요. 밝은 곳에서, 몸 전체가 나오게 옆에서 다시 찍어 주세요' };
  const torso = k => dist(mid(pt(11, k), pt(12, k)), mid(pt(23, k), pt(24, k)));
  const ang3 = (a, b, c) => { const u = a.map((x, i) => x - b[i]), w = c.map((x, i) => x - b[i]); return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / Math.hypot(...u) / Math.hypot(...w)))) * 180 / Math.PI; };
  const medOf = arr => { const s = arr.slice().sort((a, b) => a - b); return s[s.length >> 1]; };

  // ---- 임팩트: 손이 가장 빠른 순간 다음 장 ----
  const hand = k => mid(pt(15, k), pt(16, k));
  let sp = [0]; for (let k = 1; k < n; k++) sp.push(dist(hand(k), hand(k - 1)) / DT);
  sp = sp.map((_, k) => { let s = 0, c = 0; for (let j = k - 2; j <= k + 2; j++) if (j >= 0 && j < n) { s += sp[j]; c++; } return s / c; });
  let pk = 0; for (let k = 3; k < n - 1; k++) if (sp[k] > sp[pk]) pk = k;
  const ci = Math.min(n - 1, pk + 1);
  if (ci < 6) return { error: '스윙 전 준비 자세가 거의 없어요. 준비 자세부터 1~2초 더 담아 주세요' };
  let si = pk; while (si > 0 && sp[si] > sp[pk] * 0.25) si--;

  // ---- 준비 구간 ----
  const sEnd = Math.max(3, Math.min(12, Math.floor(ci / 3))), S = [...Array(sEnd)].map((_, i) => i);
  const avg = f => S.reduce((a, k) => a + f(k), 0) / S.length;
  const T0 = medOf(S.map(torso));

  // ---- 앞발: 더 많이 움직인 발목 ----
  const mv = j => Math.abs(pt(j, ci)[0] - avg(k => pt(j, k)[0]));
  let lead = mv(27) >= mv(28) ? 'L' : 'R';
  if (Math.max(mv(27), mv(28)) < T0 * 0.12) { const hv = hand(ci)[0] - hand(Math.max(0, ci - 3))[0]; lead = (pt(27, ci)[0] > pt(28, ci)[0]) === (hv > 0) ? 'L' : 'R'; }
  if (opt.lead === 'L' || opt.lead === 'R') lead = opt.lead; // 개발용: 프로 데이터를 만들 때 앞발을 직접 지정
  const L = lead === 'L'
    ? { a: 27, k: 25, h: 23, s: 11, e: 13, w: 15, ba: 28, bk: 26, bh: 24, bs: 12, be: 14, bw: 16, bheel: 30, btoe: 32 }
    : { a: 28, k: 26, h: 24, s: 12, e: 14, w: 16, ba: 27, bk: 25, bh: 23, bs: 11, be: 13, bw: 15, bheel: 29, btoe: 31 };

  // ---- 앞발 착지 ----
  // 착지 = 앞발목이 임팩트 때 자리에 들어와서 계속 머무르기 시작한 첫 장면
  // (예전처럼 '움직이는 속도'로 보면, 딛고 있는 발의 작은 흔들림도 움직임으로 잡혀서 착지가 임팩트 직전으로 밀렸어요)
  const ank3 = k => { const a = pt(L.a, clampK(k - 1)), b = pt(L.a, k), c = pt(L.a, clampK(k + 1)); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; };
  const aEnd = ank3(ci), near = k => dist(ank3(k), aEnd) < T0 * 0.08;
  let pl = ci - 1; while (pl - 1 > sEnd && near(pl - 1)) pl--;
  pl = Math.max(sEnd + 1, Math.min(ci - 1, pl));

  // ---- 체중 (0 = 뒷발, 100 = 앞발) ----
  const frac = (k, r) => { const b = pt(L.ba, r)[0], f = pt(L.a, r)[0], hc = mid(pt(23, k), pt(24, k))[0]; return (hc - b) / (f - b) * 100; };
  const wSet = avg(k => frac(k, k)); let wLoad = wSet, ldk = 0;
  for (let k = sEnd; k <= pl; k++) { const v = frac(k, Math.min(k, pl)); if (v < wLoad) { wLoad = v; ldk = k; } }
  const wHit = frac(ci, pl);

  // ---- 피니시 장면 ----
  const fi = clampK(ci + Math.round(0.5 / DT));
  const finShort = (fi - ci) * DT < 0.3;

  // ---- 회전 각도 (골반 · 어깨) ----
  const yawRaw = (a, b, k) => Math.atan2(wp(b, k)[2] - wp(a, k)[2], wp(b, k)[0] - wp(a, k)[0]) * 180 / Math.PI;
  const P = [], Sh = [];
  for (let k = 0; k < n; k++) {
    let p = yawRaw(L.h, L.bh, k), s = yawRaw(L.s, L.bs, k);
    if (k > 0) {
      // 앞뒤가 뒤집혀 잡힌 장면은 거울 각도로 바로잡아요
      const pp = P[k - 1], ps = Sh[k - 1];
      const keep = Math.abs(wrap(p - pp)) + Math.abs(wrap(s - ps)), flip = Math.abs(wrap(-p - pp)) + Math.abs(wrap(-s - ps));
      if (flip < keep * 0.7) { p = -p; s = -s; }
      p = pp + wrap(p - pp); s = ps + wrap(s - ps);
    }
    P.push(p); Sh.push(s);
  }
  const sm3 = a => a.map((_, i) => (a[clampK(i - 1)] + a[i] + a[clampK(i + 1)]) / 3);
  const Ps = sm3(P), Ss = sm3(Sh);
  // 회전 방향 = 준비 → 임팩트 사이 골반이 돈 방향
  const dirSign = Math.sign((Ps[ci] - avg(k => Ps[k])) + (Ss[ci] - avg(k => Ss[k]))) || 1;
  const rotP = Ps.map(x => (x - avg(k => Ps[k])) * dirSign), rotS = Ss.map(x => (x - avg(k => Ss[k])) * dirSign);

  // 회전 순서: 곡선으로 메워 가장 빨리 도는 순간 찾기
  const STEP = slow >= 4 ? 4 : 20;          // 일반 영상은 사진 사이를 20칸으로 메워요
  const w0 = clampK(pl - Math.round(0.15 / DT)), w1 = clampK(ci + Math.max(1, Math.round(0.05 / DT)));
  const peakT = arr => {
    const seg = arr.slice(w0, w1 + 1), sp2 = spline(seg, STEP), dt2 = DT / STEP;
    let best = 1, bv = -1e9; for (let i = 1; i < sp2.length; i++) { const v = (sp2[i] - sp2[i - 1]) / dt2; if (v > bv) { bv = v; best = i; } }
    return { t: (w0 + (best - 0.5) / STEP) * DT, v: bv };
  };
  const tp = peakT(rotP), ts = peakT(rotS);
  const tHit = ci * DT;

  // 출발 순서: 가장 많이 감긴(뒤로 간) 순간부터, 임팩트까지 움직일 양의 15%를 넘은 순간 = 출발
  const onset = (arr, k0, k1, minAmt) => {
    k0 = clampK(k0); k1 = clampK(k1); if (k1 - k0 < 2) return null;
    let kb = k0; for (let k = k0; k < k1; k++) if (arr[k] < arr[kb]) kb = k;
    const tot = arr[k1] - arr[kb]; if (tot < minAmt || k1 - kb < 1) return null;
    const thr = arr[kb] + tot * 0.15, sp = spline(arr.slice(kb, k1 + 1), STEP);
    for (let i = 1; i < sp.length; i++) if (sp[i] >= thr) { const f = (thr - sp[i - 1]) / ((sp[i] - sp[i - 1]) || 1e-9); return (kb + (i - 1 + f) / STEP) * DT; }
    return null;
  };
  const k0 = Math.min(ldk || pl, pl) - 2;
  const fwd = Math.sign(pt(L.a, pl)[0] - pt(L.ba, pl)[0]) || 1;
  const handX = sm3([...Array(n)].map((_, k) => (pt(L.w, k)[0] + pt(L.bw, k)[0]) / 2 * fwd / T0 * 100));
  const heelBase = avg(k => pt(L.bheel, k)[1]), heelR = sm3([...Array(n)].map((_, k) => (heelBase - pt(L.bheel, k)[1]) / T0 * 100));
  let hk = ci; for (let k = ci; k <= clampK(ci + 3); k++) if (heelR[k] > heelR[hk]) hk = k;
  const on = { pl: pl * DT, p: onset(rotP, k0, ci, 10), s: onset(rotS, k0, ci, 10), h: onset(handX, k0, ci, 10), b: onset(heelR, k0, hk, 2) };
  const up = [on.s, on.h].filter(v => v != null);
  // 골반이 상체(어깨 · 손)보다 얼마나 먼저 출발했나. 잴 수 없으면 가장 빠른 회전 순간 차이로 대신해요
  const g1 = on.p != null && up.length ? Math.min(...up) - on.p : ts.t - tp.t;
  const firstUp = on.h != null && (on.s == null || on.h < on.s) ? 'h' : 's';
  const NM = { p: '골반', s: '어깨', h: '손' };
  const ord = Object.keys(NM).filter(k => on[k] != null).map(k => ({ k, n: NM[k], t: Math.round((on[k] - tHit) * 100) / 100 })).sort((a, b) => a.t - b.t || 0);

  // 꼬임: 착지 앞뒤에서 어깨가 골반보다 덜 돈 정도
  let xf = 0, xfk = pl;
  for (let k = Math.min(ldk, pl); k <= ci; k++) { const d = rotP[k] - rotS[k]; if (d > xf) { xf = d; xfk = k; } }

  // ---- 1 준비 자세: 두 무릎 각도 ----
  const kneeAt = (h, kk, a, k) => ang3(wp(h, k), wp(kk, k), wp(a, k));
  const ready = avg(k => (kneeAt(23, 25, 27, k) + kneeAt(24, 26, 28, k)) / 2);
  // 2 스탠스
  const stance = avg(k => d3(wp(27, k), wp(28, k))) / avg(k => d3(wp(11, k), wp(12, k)));
  // 4 보폭
  const stride = dist(pt(L.a, pl), [avg(k => pt(L.a, k)[0]), avg(k => pt(L.a, k)[1])]) / T0 * 100;
  // 4-2 상/하체 분리: 앞발은 앞으로, 손은 뒤로. 준비 자세 → 앞발 착지까지 손과 앞발 사이가 벌어진 만큼 (몸통 길이 대비)
  const handMx = k => (pt(L.w, k)[0] + pt(L.bw, k)[0]) / 2;
  const sepAt = k => (pt(L.a, k)[0] - handMx(k)) * fwd / T0 * 100;
  // 착지 앞뒤 한 장면에 흔들리지 않게: 힘 모으기 ~ 착지 사이 가장 많이 늘어난 순간 (앞뒤 3장 평균)
  const sep3 = k => (sepAt(clampK(k - 1)) + sepAt(k) + sepAt(clampK(k + 1))) / 3;
  let sk = pl; for (let k = clampK(Math.min(ldk || pl, pl)); k <= clampK(pl + 1); k++) if (sep3(k) > sep3(sk)) sk = k;
  // 기준: 힘 모으기 직전 0.5초 안에서 손과 앞발이 가장 가까웠던 순간 (준비 자세 평균은 영상 시작이 들쭉날쭉해서 안 써요)
  const lk = clampK(ldk || pl); let bk = lk; for (let k = clampK(lk - Math.round(0.5 / DT)); k <= lk; k++) if (sep3(k) < sep3(bk)) bk = k;
  const hm3 = k => (handMx(clampK(k - 1)) + handMx(k) + handMx(clampK(k + 1))) / 3;
  const sep = sep3(sk) - sep3(bk);
  const handBack = (hm3(bk) - hm3(sk)) * fwd / T0 * 100;
  // 5 앞어깨 열림: 준비 → 착지까지 어깨가 먼저 돈 각도
  const shOpen = rotS[pl] - rotS[Math.min(ldk, pl)];
  // 7 뒷팔꿈치: 착지 때 각도
  const elbow = medOf([pl - 1, pl, pl + 1].map(clampK).map(k => ang3(wp(L.bs, k), wp(L.be, k), wp(L.bw, k))));
  // 9 머리 이동
  const headPlant = pt(0, pl), head = dist(pt(0, ci), headPlant) / T0 * 100;
  const headSet = dist(pt(0, ci), [avg(k => pt(0, k)[0]), avg(k => pt(0, k)[1])]) / T0 * 100;
  // 10 앞무릎
  const knee = medOf([ci, ci + 1, ci + 2].map(clampK).map(k => kneeAt(L.h, L.k, L.a, k)));
  // 12 몸 높이 변화: 골반 중심 (+ 낮아짐)
  const hipY = k => mid(pt(23, k), pt(24, k))[1];
  const drop = (hipY(ci) - avg(hipY)) / T0 * 100;
  // 13 앞팔 펴짐
  const arm = Math.max(...[ci - 1, ci, ci + 1, ci + 2].map(clampK).map(k => ang3(wp(L.s, k), wp(L.e, k), wp(L.w, k))));
  // 14 뒷발 회전: 임팩트 직후 뒤꿈치가 들린 높이 (몸통 길이 대비)
  const heelY = k => pt(L.bheel, k)[1];
  const foot = Math.max(0, (avg(heelY) - Math.min(...[ci, ci + 1, ci + 2, ci + 3].map(clampK).map(heelY))) / T0 * 100);
  // 15 피니시 균형: 머리가 두 발 사이 어디에 있나
  const finish = (() => { const b = pt(L.ba, fi)[0], f = pt(L.a, fi)[0]; return (pt(0, fi)[0] - b) / (f - b) * 100; })();

  const r1 = x => Math.round(x), r10 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
  const judge = (v, lo, hi) => { if (v >= lo && v <= hi) return 'ok'; const g = v < lo ? lo - v : v - hi; return g <= (hi - lo) * 0.3 + 1e-9 ? 'mid' : 'bad'; };
  // 범위 끝자락(안쪽 15%)은 '조금 아쉬워요'. gmin/gmax에 닿은 쪽(0° 같은 바닥, 상한 없는 쪽)은 끝자락으로 보지 않아요
  const J = (v, lo, hi, gmin, gmax) => { const c = judge(v, lo, hi); if (c !== 'ok') return { v, c };
    const e = 0.15 * (Math.min(hi, gmax) - Math.max(lo, gmin));
    if (lo > gmin && v < lo + e) return { v, c: 'mid', edge: 'lo' };
    if (hi < gmax && v > hi - e) return { v, c: 'mid', edge: 'hi' };
    return { v, c }; };
  const loadAmt = wSet - wLoad, wtAmt = wHit - wLoad;
  const seqC = g1 >= 0.01 ? 'ok' : g1 > -0.01 ? 'mid' : 'bad';
  const ldV = r1(wSet) - r1(wLoad), wtV = r1(wHit) - r1(wLoad);
  const m = {
    ready: J(r1(ready), 140, 165, 110, 180),
    stance: J(r10(stance), 1.6, 2.4, 1, 3),
    load: { a: r1(wSet), b: r1(wLoad), tr: r2(loadAmt / 100 * Math.abs(pt(L.a, ldk)[0] - pt(L.ba, ldk)[0]) / T0), ...(ldV >= 5 ? J(ldV, 5, 100, 0, 50) : { v: ldV, c: ldV >= 2 ? 'mid' : 'bad' }) },
    stride: { t: r2((ci - pl) * DT), ...J(r1(stride), 20, 50, 0, 80) },
    sep: { hb: r1(handBack), ...J(r1(sep), 40, 200, 0, 160) },
    shoulder: J(Math.max(0, r1(shOpen)), 0, 15, 0, 45),
    xfactor: { acc: slow < 4, ...J(r1(xf), 10, 40, 0, 60) },
    elbow: J(r1(elbow), 70, 110, 40, 180),
    // 일반 영상에서 골반과 상체의 출발 차이가 사진 한 장(0.033초)보다 작으면 '참고'로만 보여 줘요
    seq: { g1: r2(g1), v: r2(g1), up: firstUp, ord, raw: seqC, c: slow < 4 && Math.abs(g1) < DT ? 'ref' : seqC, acc: slow < 4 },
    head: { set: r1(headSet), ...J(r1(head), 0, 20, 0, 50) },
    knee: J(r1(knee), 150, 175, 120, 180),
    wt: { a: r1(wLoad), b: r1(wHit), ...(wtV >= 10 ? J(wtV, 10, 100, 0, 80) : { v: wtV, c: wtV >= 5 ? 'mid' : 'bad' }) },
    height: J(r1(drop), -5, 12, -20, 30),
    arm: J(r1(arm), 135, 170, 60, 180),
    foot: J(r1(foot), 10, 45, 0, 60),
    finish: { short: finShort, ...J(r1(finish), 40, 105, 0, 130) },
  };
  const poseAt = k => [...Array(33)].map((_, j) => pt(j, clampK(k)));
  // 프로 비교용 순간: 테이크백(손과 앞발이 가장 벌어진 순간), 골반 회전(착지 → 임팩트 사이 골반이 절반쯤 돈 순간)
  let pvk = pl; { const half = (rotP[pl] + rotP[ci]) / 2; while (pvk < ci - 1 && rotP[pvk] < half) pvk++; if (ci - pl >= 2) pvk = Math.max(pl + 1, pvk); }
  const keys = { setup: Math.floor(sEnd / 2), load: ldk || Math.floor(sEnd / 2), take: sk, plant: pl, pelv: pvk, xf: xfk, contact: ci, finish: fi };
  // 개발용: 프로 데이터를 만들 때 6구간 장면을 직접 지정할 수 있어요 (opt.proKeys)
  const PK = opt.proKeys || null;
  if (PK) Object.keys(PK).forEach(k => { if (PK[k] != null) keys[k] = clampK(PK[k]); });
  const lead3 = { a: L.a, k: L.k, h: L.h, s: L.s, e: L.e, w: L.w, ba: L.ba, bs: L.bs, be: L.be, bw: L.bw, bheel: L.bheel, btoe: L.btoe };
  // 프로 비교: 6구간마다 관절 각도와 임팩트 기준 시간
  const PRO_K = ['load', 'take', 'plant', 'pelv', 'contact', 'finish'];
  const angAt = k => ({
    fe: r1(ang3(wp(L.s, k), wp(L.e, k), wp(L.w, k))), be: r1(ang3(wp(L.bs, k), wp(L.be, k), wp(L.bw, k))),
    fk: r1(kneeAt(L.h, L.k, L.a, k)), bk: r1(kneeAt(L.bh, L.bk, L.ba, k)), p: r1(rotP[k]), s: r1(rotS[k]),
    // 배트는 관절 인식에 안 잡혀요: 앞팔(팔꿈치 → 손목)이 바닥과 이루는 각도를 참고값으로만 써요
    bat: r1(Math.abs(Math.atan2(pt(L.e, k)[1] - pt(L.w, k)[1], Math.abs(pt(L.w, k)[0] - pt(L.e, k)[0])) * 180 / Math.PI)),
  });
  const tHitP = PK && PK.contact != null ? keys.contact * DT : tHit;
  const pro = Object.fromEntries(PRO_K.map(nm => { const k = clampK(keys[nm]); return [nm, { t: r2(k * DT - tHitP), a: angAt(k) }]; }));
  return {
    ci, pl, si, fi, pro, lead: lead3, side: lead, m, keys, slow, dt: DT,
    swing: r10((ci - si) * DT), tHit: r2(tHit),
    seqT: { pl: r2(pl * DT - tHit), p: r2(tp.t - tHit), s: r2(ts.t - tHit) }, // (예전 기록 호환) 가장 빨리 돈 순간
    poses: Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, poseAt(v)])),
    headPlant, rot: { p: rotP.map(r1), s: rotS.map(r1) },
  };
}
