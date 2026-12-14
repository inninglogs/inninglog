// 프로 선수 비교: 6구간 자세 · 타이밍 일치도와 스윙 점수
// 프로 선수는 실명 · 실제 영상 없이 관절 선으로만 보여 줘요

export const PRO_PH = [
  { k: 'load', n: '준비 · 다리 들기', s: '준비', w: 1 },
  { k: 'take', n: '테이크백', s: '테이크백', w: 1 },
  { k: 'plant', n: '앞발 착지', s: '착지', w: 1.2 },
  { k: 'pelv', n: '골반 회전', s: '골반', w: 1.5 },
  { k: 'contact', n: '임팩트', s: '임팩트', w: 1.5 },
  { k: 'finish', n: '팔로스루', s: '팔로스루', w: 0.8 },
];
const JN = { fe: '앞팔꿈치', be: '뒷팔꿈치', fk: '앞무릎', bk: '뒷무릎', p: '골반 회전', s: '어깨 회전' };
export const ANG_TOL = 30;   // 각도가 이만큼 다르면 0점
export const TIME_TOL = 0.15; // 시간이 이만큼(초) 다르면 0점
export const POSE_W = 0.7;    // 구간 일치도 = 자세 70% + 타이밍 30%

// ---- 프로 A · B · C (예시 데이터) ----
// 정면에서 찍은 오른손 타자 · 13개 관절(머리, 앞/뒤 어깨 · 팔꿈치, 손, 앞/뒤 골반 · 무릎 · 발, 배트 끝)을 MediaPipe 33개 자리로 옮겨 써요
// 실제 프로 데이터는 사용 허락을 받은 영상을 이 앱으로 분석한 뒤 '프로 데이터 내보내기'(주소 끝에 ?dev)로 만든 값으로 바꿔요
const A13 = [
  { hd: [52, 17], fs: [61, 31], bs: [41, 31], fe: [50, 44], be: [31, 41], hn: [37, 27], fh: [58, 69], bh: [44, 69], fk: [63, 84], bk: [40, 96], fa: [60, 104], ba: [37, 126] },
  { hd: [50, 19], fs: [59, 33], bs: [40, 33], fe: [49, 45], be: [29, 41], hn: [33, 29], fh: [57, 71], bh: [43, 71], fk: [67, 95], bk: [39, 98], fa: [72, 121], ba: [35, 126] },
  { hd: [50, 22], fs: [59, 35], bs: [40, 35], fe: [50, 46], be: [30, 43], hn: [34, 31], fh: [58, 73], bh: [43, 73], fk: [71, 99], bk: [37, 99], fa: [78, 126], ba: [31, 126] },
  { hd: [50, 22], fs: [58, 36], bs: [42, 36], fe: [54, 48], be: [38, 49], hn: [44, 42], fh: [59, 73], bh: [47, 73], fk: [72, 99], bk: [43, 101], fa: [78, 126], ba: [34, 125] },
  { hd: [52, 22], fs: [60, 36], bs: [46, 37], fe: [67, 46], be: [54, 50], hn: [70, 53], fh: [61, 73], bh: [51, 74], fk: [73, 99], bk: [49, 102], fa: [78, 126], ba: [40, 123] },
  { hd: [56, 21], fs: [63, 35], bs: [50, 34], fe: [70, 30], be: [57, 27], hn: [64, 20], fh: [62, 72], bh: [53, 72], fk: [74, 99], bk: [54, 101], fa: [78, 126], ba: [49, 124] },
];
// 오른손 타자의 앞쪽 = 몸 왼쪽(MediaPipe 홀수 번호)
function to33(q) {
  const P = [...Array(33)].map(() => q.hd.slice());
  const set = (i, v, dx = 0, dy = 0) => { P[i] = [v[0] + dx, v[1] + dy]; };
  set(11, q.fs); set(12, q.bs); set(13, q.fe); set(14, q.be); set(15, q.hn, 1); set(16, q.hn, -1);
  [17, 19, 21].forEach(i => set(i, q.hn, 1)); [18, 20, 22].forEach(i => set(i, q.hn, -1));
  set(23, q.fh); set(24, q.bh); set(25, q.fk); set(26, q.bk); set(27, q.fa); set(28, q.ba);
  set(29, q.fa, -2, 2); set(31, q.fa, 3, 3); set(30, q.ba, 2, 2); set(32, q.ba, -3, 3);
  return P.map(p => [p[0] / 150, p[1] / 150]);
}
// 각도는 앱이 재는 방식(3D 관절 위치)에 맞춘 예시 값이에요: [앞팔꿈치, 뒷팔꿈치, 앞무릎, 뒷무릎, 골반 회전, 어깨 회전, 배트(참고)]
// mv: 기본 자세(A13)에서 구간별로 옮길 관절 { 구간 번호: { 관절: [x, y] } }
const SPEC = [
  { id: 'A', name: '프로 A', type: '균형형', desc: '다리를 적당히 들고 회전이 고르게 이어져요',
    t: [-0.62, -0.34, -0.22, -0.08, 0, 0.45],
    a: [[150, 120, 145, 150, -14, -28, 24], [158, 125, 138, 152, -12, -26, 12], [156, 115, 135, 150, -8, -20, 16], [150, 122, 150, 130, 14, 15, 40], [140, 120, 162, 125, 32, 40, 20], [155, 160, 175, 150, 80, 130, 64]], mv: {} },
  { id: 'B', name: '프로 B', type: '파워형', desc: '다리를 높이 들고 보폭이 커서 회전이 커요',
    t: [-0.78, -0.42, -0.26, -0.1, 0, 0.5],
    a: [[148, 115, 120, 150, -20, -35, 28], [156, 118, 135, 152, -18, -34, 14], [155, 112, 132, 148, -12, -26, 18], [148, 118, 148, 126, 20, 14, 42], [142, 118, 165, 118, 40, 46, 18], [150, 165, 176, 148, 88, 140, 70]],
    mv: { 0: { fk: [1, -10], fa: [-1, -16], hn: [-3, -2] }, 1: { fa: [3, 0], fk: [2, -2], hn: [-3, 0] }, 2: { fa: [5, 0], fk: [3, 0], ba: [-3, 0], bk: [-2, 0] }, 3: { fa: [5, 0], fk: [3, 0], ba: [-3, 0] }, 4: { fa: [5, 0], fk: [3, 0] }, 5: { fa: [5, 0], fk: [3, 0], hn: [-4, -3] } } },
  { id: 'C', name: '프로 C', type: '컨택형', desc: '다리를 살짝만 들고 짧고 빠르게 맞혀요',
    t: [-0.5, -0.3, -0.18, -0.07, 0, 0.38],
    a: [[152, 122, 155, 152, -10, -20, 22], [158, 126, 145, 152, -9, -20, 12], [156, 118, 142, 150, -6, -15, 15], [150, 124, 152, 132, 10, 12, 38], [145, 124, 160, 130, 26, 32, 22], [155, 150, 172, 150, 70, 115, 58]],
    mv: { 0: { fk: [-2, 8], fa: [-1, 14] }, 1: { fa: [-4, 2], fk: [-3, 1] }, 2: { fa: [-5, 0], fk: [-3, 0], ba: [3, 0], bk: [2, 0] }, 3: { fa: [-5, 0], fk: [-3, 0], ba: [3, 0] }, 4: { fa: [-5, 0], fk: [-3, 0], ba: [3, 0] }, 5: { fa: [-5, 0], fk: [-3, 0], hn: [2, 4] } } },
];
const AK = ['fe', 'be', 'fk', 'bk', 'p', 's', 'bat'];
const moved = (q, m) => { const o = {}; Object.keys(q).forEach(k => { const d = (m && m[k]) || [0, 0]; o[k] = [q[k][0] + d[0], q[k][1] + d[1]]; }); return o; };
export const PROS = SPEC.map(sp => ({
  id: sp.id, name: sp.name, type: sp.type, desc: sp.desc, sample: true, side: 'L',
  ph: Object.fromEntries(PRO_PH.map((p, i) => [p.k, { t: sp.t[i], pose: to33(moved(A13[i], sp.mv[i])), a: Object.fromEntries(AK.map((j, n) => [j, sp.a[i][n]])) }])),
}));

const r2 = x => Math.round(x * 100) / 100;
const sec = x => Math.abs(x).toFixed(2) + '초';

// me: 분석 결과의 pro ({load:{t,a},...}), pro: PROS 중 하나
export function comparePro(me, pro) {
  const rows = PRO_PH.map(ph => {
    const A = me[ph.k], B = pro.ph[ph.k];
    if (!A || !B) return { ...ph, pc: null };
    const diffs = Object.keys(JN).map(j => ({ j, d: (A.a[j] ?? 0) - (B.a[j] ?? 0) }));
    const pose = diffs.reduce((s, x) => s + Math.max(0, 1 - Math.abs(x.d) / ANG_TOL), 0) / diffs.length * 100;
    const dt = r2(A.t - B.t), time = ph.k === 'contact' ? 100 : Math.max(0, 1 - Math.abs(dt) / TIME_TOL) * 100;
    const pc = Math.round(pose * POSE_W + time * (1 - POSE_W));
    const big = diffs.slice().sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
    const timeLoss = (100 - time) * (1 - POSE_W), poseLoss = (100 - pose) * POSE_W;
    let why;
    if (pc >= 92) why = pro.name + '와 거의 같아요';
    else if (ph.k !== 'contact' && timeLoss > poseLoss && Math.abs(dt) >= 0.02) why = pro.name + '보다 ' + sec(dt) + ' ' + (dt > 0 ? '늦어요' : '빨라요');
    else why = JN[big.j] + ' ' + Math.abs(Math.round(big.d)) + '° 차이' + (big.j === 'p' || big.j === 's' ? (big.d > 0 ? ' · 더 많이 돌았어요' : ' · 덜 돌았어요') : (big.d > 0 ? ' · 더 펴져 있어요' : ' · 더 굽혀져 있어요'));
    if (ph.k === 'contact' && A.a.bat != null && B.a.bat != null) why += ' · 배트 각도(참고) ' + Math.abs(Math.round(A.a.bat - B.a.bat)) + '° 차이';
    return { ...ph, pc, pose: Math.round(pose), time: Math.round(time), dt, why, t: A.t, tp: B.t, diffs };
  });
  const ok = rows.filter(r => r.pc != null), wSum = ok.reduce((s, r) => s + r.w, 0);
  const total = wSum ? Math.round(ok.reduce((s, r) => s + r.pc * r.w, 0) / wSum) : null;
  // 점수를 가장 많이 올릴 수 있는 구간 = (100 - 일치도) × 비중이 가장 큰 구간
  const worst = ok.slice().sort((a, b) => (100 - b.pc) * b.w - (100 - a.pc) * a.w)[0] || null;
  return { rows, total, worst };
}

export const proBand = v => v == null ? 'ref' : v >= 85 ? 'ok' : v >= 70 ? 'mid' : 'bad';
