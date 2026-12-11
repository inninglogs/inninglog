// 15가지 항목 설명 · 기준 · 연습
// lo/hi: 이상적인 범위, gmin/gmax: 막대 양 끝, frame: 그림에 쓸 장면, hl: 강조할 관절
export const PHASES = [
  { id: 'ready', name: '준비' },
  { id: 'load', name: '힘 모으기 · 딛기' },
  { id: 'hit', name: '회전 · 임팩트' },
  { id: 'end', name: '마무리' },
];

const sgn = v => (v > 0 ? '+' : '') + v;

export const ITEMS = [
  {
    key: 'ready', at: L => [25, 26], refs: ['W95'], name: '준비 자세', phase: 'ready', unit: '°', lo: 140, hi: 165, gmin: 110, gmax: 180, ideal: '140~165°',
    frame: 'setup', hl: L => [[23, 25, 27], [24, 26, 28]], basis: '범위는 코칭 참고값',
    how: '준비 자세에서 두 무릎 각도를 측정했어요. 180°가 쭉 편 다리예요.',
    why: '무릎을 살짝 굽혀야 어떤 공에도 빠르게 반응하고 힘을 모을 수 있어요.',
    tip: (m) => m.c === 'ok' ? '무릎을 알맞게 굽힌, 움직이기 좋은 준비 자세예요.' : m.v < 140 ? '무릎을 많이 굽혔어요. 다리가 금방 지치고 상체가 숙여지기 쉬워요.' : '다리가 거의 펴져 있어요. 힘을 모으기 어렵고 반응이 늦어질 수 있어요.',
    drill: ['거울 보고 준비 자세', '무릎을 살짝 굽힌 자세로 10초 버티기 · 5번'],
  },
  {
    key: 'stance', at: L => [27, 28], refs: ['W95'], name: '스탠스', phase: 'ready', unit: '배', lo: 1.6, hi: 2.4, gmin: 1, gmax: 3, ideal: '1.6~2.4배',
    frame: 'setup', hl: L => [[27, 28], [11, 12]], basis: '범위는 코칭 참고값',
    how: '준비 자세에서 양발 간격을 어깨 너비와 비교해 측정했어요.',
    why: '발 간격이 중심을 얼마나 단단히 잡는지, 골반이 얼마나 잘 도는지를 정해요.',
    tip: (m) => m.c === 'ok' ? '어깨보다 넓은, 버티기 좋은 준비 자세예요.' : m.v < 1.6 ? '발 간격이 좁은 편이에요. 중심이 흔들릴 수 있어요.' : '발 간격이 넓은 편이에요. 골반이 덜 돌 수 있어요.',
    drill: ['발 간격 맞추기', '어깨 너비의 2배쯤 서서 티배팅하며 편한 폭 찾기 · 20개'],
  },
  {
    key: 'load', at: L => [23, 24], refs: ['W95'], name: '체중 모으기', phase: 'load', unit: '%', lo: 5, hi: 100, gmin: 0, gmax: 50, ideal: '뒤로 5%p 이상',
    show: m => '뒤로 ' + m.v, suffix: () => '%p', cmp: m => '뒤로 ' + m.v + '%p', delta: '%p',
    frame: 'load', hl: L => [[23, 24], [L.ba, L.a]], basis: '범위는 코칭 참고값', noGauge: true,
    how: '두 발 사이에서 골반 위치를 측정했어요. 0%는 뒷발 위, 100%는 앞발 위예요. 준비 자세에서 가장 뒤로 간 순간까지 골반이 뒤로 움직인 만큼을 %p로 보여 드려요. 키를 입력하면 cm로도 보여 드려요.',
    why: '뒤로 모은 체중이 앞으로 옮겨 가면서 타구에 힘이 실려요.',
    tip: (m) => m.c === 'ok' ? '스윙 전에 체중을 뒷발 쪽으로 ' + m.v + '%p 잘 모았어요.' : '뒤로 모으는 움직임이 작아요. 힘을 모을 시간이 부족할 수 있어요.',
    drill: ['다리 들고 멈춤', '앞다리 들고 뒷발에 체중 싣고 1초 멈춘 뒤 스윙 · 3세트 × 10번'],
  },
  {
    key: 'stride', at: L => [L.a], refs: ['W95'], name: '보폭 · 착지', phase: 'load', unit: '%', lo: 20, hi: 50, gmin: 0, gmax: 80, ideal: '20~50%',
    frame: 'plant', hl: L => [[L.h, L.k, L.a]], basis: '범위는 코칭 참고값',
    how: '앞발이 움직인 거리를 몸통 길이와 비교하고, 앞발 착지부터 임팩트까지 걸린 시간을 측정했어요.',
    why: '보폭이 일정해야 매 타석 타이밍이 같아져요. 너무 크면 머리가 흔들리고, 너무 작으면 힘을 덜 써요.',
    tip: (m) => (m.c === 'ok' ? '보폭이 알맞아요. ' : m.v < 20 ? '보폭이 작은 편이에요. ' : '보폭이 큰 편이에요. ') + '앞발 착지 → 임팩트 ' + m.t + '초.',
    drill: ['착지 자리 테이프 표시', '바닥에 표시하고 그 안에 딛으며 티배팅 · 20개'],
  },
  {
    key: 'shoulder', at: L => [11, 12], refs: ['W95'], name: '앞어깨 열림', phase: 'load', unit: '°', lo: 0, hi: 15, gmin: 0, gmax: 45, ideal: '15° 이내',
    frame: 'plant', hl: L => [[L.s, L.bs]], basis: '범위는 코칭 참고값',
    how: '체중을 가장 많이 모은 순간부터 앞발을 디딜 때까지 어깨가 먼저 돌아간 각도를 측정했어요.',
    why: '앞어깨가 일찍 열리면 몸이 먼저 돌아서 바깥쪽 공에 힘이 빠지고 타구가 한쪽으로만 가요.',
    tip: (m) => m.c === 'ok' ? '앞발을 디딜 때까지 앞어깨를 잘 닫아 뒀어요.' : '앞발을 딛기 전에 어깨가 먼저 ' + m.v + '° 돌았어요. 바깥쪽 공에 약해질 수 있어요.',
    drill: ['앞어깨 닫고 딛기', '앞어깨 너머로 투수를 보며 딛고 1초 멈춘 뒤 스윙 · 3세트 × 10번'],
  },
  {
    key: 'xfactor', at: L => [23, 24], refs: ['W95'], name: '꼬임 각도', phase: 'load', unit: '°', lo: 10, hi: 40, gmin: 0, gmax: 60, ideal: '10~40°',
    frame: 'xf', hl: L => [[L.s, L.bs], [L.h, 24 + 23 - L.h]], basis: '범위는 코칭 참고값', acc: true,
    how: '체중을 모을 때부터 임팩트 전까지, 골반과 어깨가 돌아간 각도 차이 중 가장 큰 값을 측정했어요.',
    why: '골반이 먼저 돌고 어깨가 늦게 따라오면 몸이 고무줄처럼 꼬였다가 풀리면서 배트 스피드가 올라가요.',
    tip: (m) => m.c === 'ok' ? '골반과 어깨가 알맞게 꼬였다가 풀렸어요.' : m.v < 10 ? '골반과 어깨가 거의 같이 돌아요. 꼬임에서 나오는 힘을 덜 쓰고 있어요.' : '꼬임이 아주 커요. 타이밍이 늦어지거나 허리에 무리가 갈 수 있어요.',
    drill: ['골반 먼저 돌리기', '배트를 어깨에 메고 앞발 딛으며 골반만 먼저 돌리기 · 3세트 × 10번'],
  },
  {
    key: 'elbow', at: L => [L.be], refs: ['D16'], name: '뒷팔꿈치', phase: 'load', unit: '°', lo: 70, hi: 110, gmin: 40, gmax: 180, ideal: '70~110°',
    frame: 'plant', hl: L => [[L.bs, L.be, L.bw]], basis: '범위는 코칭 참고값',
    how: '앞발을 디딜 때 뒷팔의 팔꿈치 각도를 측정했어요. 180°가 쭉 편 팔이에요.',
    why: '뒷팔꿈치가 알맞게 굽어 있어야 손이 몸 가까이에서 짧고 빠르게 나와요.',
    tip: (m) => m.c === 'ok' ? '뒷팔꿈치가 알맞게 굽어 있어 손이 짧게 나올 준비가 됐어요.' : m.v < 70 ? '뒷팔꿈치를 많이 접었어요. 손이 몸에 갇혀 스윙이 막힐 수 있어요.' : '뒷팔이 많이 펴져 있어요. 배트가 크게 돌아 나와 늦어지기 쉬워요.',
    drill: ['뒷팔꿈치 붙여 빈 스윙', '수건을 뒷겨드랑이에 끼우고 떨어뜨리지 않게 빈 스윙 · 3세트 × 10번'],
  },
  {
    key: 'seq', at: L => [11, 12], refs: ['W95', 'E09'], name: '회전 순서', phase: 'hit', unit: '초', lo: 0.008, hi: 0.08, ideal: '앞발 → 골반 → 어깨 → 손', noGauge: true, timeline: true,
    show: m => m.c === 'mid' ? '거의 동시' : m.g1 > 0 ? '골반 먼저' : '어깨 먼저',
    cmp: m => Math.abs(m.g1) < 0.008 ? '거의 동시' : (m.g1 > 0 ? '골반 ' : '어깨 ') + Math.abs(m.g1).toFixed(2) + '초 먼저', delta: '초',
    frame: 'contact', hl: L => [[L.s, L.bs], [L.h, 24 + 23 - L.h]], basis: '범위는 코칭 참고값', acc: true,
    how: '앞발이 땅을 디딘 순간, 골반과 어깨가 각각 가장 빨리 돈 순간을 찾아 순서와 시간 차이를 측정했어요. 손은 임팩트 직전 가장 빠른 순간이에요.',
    why: '앞발로 땅을 딛고 버티면, 그 힘이 골반 → 어깨 → 손 순서로 이어지며 배트 끝까지 전달돼요. 잘 치는 타자일수록 이 순서가 또렷해요.',
    tip: (m) => m.c === 'ok' ? '골반이 ' + m.g1.toFixed(2) + '초 먼저, 어깨가 뒤따라 도는 좋은 순서예요.' : m.c === 'mid' ? '골반과 어깨가 거의 동시에 돌아요. 골반이 조금 먼저 돌면 힘이 더 이어져요.' : '어깨가 골반보다 ' + Math.abs(m.g1).toFixed(2) + '초 먼저 돌아요. 팔로만 치는 스윙이 되기 쉬워요.',
    drill: ['멈춤 회전', '앞발 딛고 골반만 돌린 뒤 잠깐 멈췄다가 어깨 · 팔 순서로 스윙 · 3세트 × 10번'],
  },
  {
    key: 'head', at: L => [0], refs: ['K20', 'F14'], name: '머리 이동', phase: 'hit', unit: '%', lo: 0, hi: 20, gmin: 0, gmax: 50, ideal: '20% 이내',
    frame: 'contact', hl: L => [], head: true, basis: '범위는 코칭 참고값',
    how: '앞발을 디딘 순간부터 임팩트까지 머리가 움직인 거리를 몸통 길이와 비교해 측정했어요.',
    why: '머리가 움직이면 눈도 같이 움직여서 공이 흔들려 보여요.',
    tip: (m) => (m.c === 'ok' ? '앞발을 디딘 뒤 임팩트까지 머리가 제자리를 지켰어요.' : '앞발을 디딘 뒤에도 머리가 따라 나가요. 공이 흔들려 보이기 쉬워요.') + ' 준비 자세부터는 ' + m.set + '% 움직였어요.',
    drill: ['공 자리 보기 티배팅', '치고 나서 1초 동안 공이 있던 자리를 계속 봐요 · 하루 30개'],
  },
  {
    key: 'knee', at: L => [L.k], refs: ['E09', 'W95'], name: '앞무릎', phase: 'hit', unit: '°', lo: 150, hi: 175, gmin: 120, gmax: 180, ideal: '150~175°',
    frame: 'contact', hl: L => [[L.h, L.k, L.a]], basis: '범위는 코칭 참고값',
    how: '임팩트 순간 앞다리 무릎 각도를 측정했어요. 180°가 쭉 편 다리예요.',
    why: '앞다리가 단단한 벽이 되어야 회전하는 힘이 배트로 전달돼요.',
    tip: (m) => m.c === 'ok' ? '앞다리로 단단히 버텨서 회전 힘이 배트로 잘 전달돼요.' : m.v < 150 ? '임팩트 때 앞무릎이 많이 굽어 있어요. 힘이 새어 나가기 쉬워요.' : '앞다리가 완전히 펴져 있어요. 살짝 여유를 두면 더 안정적이에요.',
    drill: ['앞다리 벽 만들기', '앞발 딛고 무릎을 살짝만 굽힌 채 버티며 빈 스윙 · 3세트 × 10번'],
  },
  {
    key: 'wt', at: L => [23, 24], refs: ['W95'], name: '체중 옮기기', phase: 'hit', unit: '%', lo: 10, hi: 100, gmin: 0, gmax: 80, ideal: '앞으로 10%p 이상',
    show: m => m.a + ' → ' + m.b, cmp: m => '앞으로 ' + m.v + '%p', delta: '%p',
    frame: 'contact', hl: L => [[23, 24], [L.ba, L.a]], basis: '범위는 코칭 참고값', noGauge: true,
    how: '가장 뒤로 모은 순간과 임팩트 순간의 골반 위치를 비교해 측정했어요. 0%는 뒷발 위, 100%는 앞발 위예요.',
    why: '모은 체중을 앞으로 옮겨야 타구에 몸무게가 실려요.',
    tip: (m) => m.c === 'ok' ? '모은 체중을 임팩트 때 앞쪽으로 ' + m.v + '%p 잘 옮겼어요.' : '임팩트 때 체중이 뒤에 남아 있어요. 타구에 힘이 덜 실려요.',
    drill: ['스텝 스윙', '뒷발에서 앞발로 걸어 나가며 스윙 · 3세트 × 10번'],
  },
  {
    key: 'height', at: L => [23, 24], refs: [], name: '몸 높이 변화', phase: 'hit', unit: '%', lo: -5, hi: 12, gmin: -20, gmax: 30, ideal: '5% 위 ~ 12% 아래',
    show: m => m.v >= 0 ? m.v + '' : Math.abs(m.v) + '', suffix: m => m.v >= 0 ? '% 낮아짐' : '% 높아짐',
    frame: 'contact', hl: L => [[23, 24]], basis: '범위는 코칭 참고값',
    how: '준비 자세와 임팩트 때 골반 높이 차이를 몸통 길이와 비교해 측정했어요.',
    why: '몸이 위아래로 크게 움직이면 눈높이가 바뀌어 공을 정확히 맞히기 어려워요.',
    tip: (m) => m.c === 'ok' ? '스윙하는 동안 몸 높이를 잘 유지했어요.' : m.v < -5 ? '임팩트 때 몸이 일어섰어요. 공 위를 치거나 헛스윙하기 쉬워요.' : '임팩트 때 몸이 많이 낮아졌어요. 눈높이가 바뀌어 공이 달라 보여요.',
    drill: ['높이 고정 티배팅', '머리 높이를 정해 두고 그 높이를 지키며 티배팅 · 20개'],
  },
  {
    key: 'arm', at: L => [L.e], refs: ['D16'], name: '앞팔 펴짐', phase: 'hit', unit: '°', lo: 135, hi: 170, gmin: 60, gmax: 180, ideal: '135~170°',
    frame: 'contact', hl: L => [[L.s, L.e, L.w]], basis: '범위는 코칭 참고값',
    how: '임팩트 앞뒤로 앞팔 팔꿈치가 가장 펴진 각도를 측정했어요. 180°가 쭉 편 팔이에요.',
    why: '앞팔이 알맞게 펴져야 배트가 넓게 돌고 공에 힘이 실려요.',
    tip: (m) => m.c === 'ok' ? '임팩트 때 앞팔이 알맞게 펴졌어요.' : m.v < 135 ? '앞팔이 많이 굽어 있어요. 스윙이 작아지고 힘이 덜 실려요.' : '앞팔을 끝까지 쭉 폈어요. 팔에 힘이 들어가 배트가 무거워질 수 있어요.',
    drill: ['앞손 한 손 티배팅', '앞손만으로 가볍게 티배팅 · 3세트 × 10번'],
  },
  {
    key: 'foot', at: L => [L.bheel], refs: [], name: '뒷발 회전', phase: 'hit', unit: '%', lo: 10, hi: 45, gmin: 0, gmax: 60, ideal: '10~45%',
    frame: 'contact', hl: L => [[L.ba, L.bheel, L.btoe, L.ba]], basis: '범위는 코칭 참고값',
    how: '임팩트 직후 뒷발 뒤꿈치가 들린 높이를 몸통 길이와 비교해 측정했어요.',
    why: '뒷발이 뒤꿈치를 들며 발끝으로 돌아야 골반이 끝까지 돌아요.',
    tip: (m) => m.c === 'ok' ? '뒷발이 뒤꿈치를 들며 잘 돌아갔어요.' : m.v < 10 ? '뒷발이 바닥에 붙어 있어요. 골반이 덜 돌 수 있어요.' : '뒷발이 많이 떠요. 중심이 앞으로 쏠릴 수 있어요.',
    drill: ['벌레 밟기', '뒷발 발끝으로 벌레를 비벼 끄듯 돌리며 빈 스윙 · 3세트 × 10번'],
  },
  {
    key: 'finish', at: L => [0], refs: [], name: '피니시 균형', phase: 'end', unit: '%', lo: 40, hi: 105, gmin: 0, gmax: 130, ideal: '40~105%',
    frame: 'finish', hl: L => [[L.ba, L.a]], head: true, basis: '범위는 코칭 참고값',
    how: '임팩트 0.5초 뒤, 머리가 두 발 사이 어디에 있는지 측정했어요. 0%는 뒷발 위, 100%는 앞발 위예요.',
    why: '끝까지 균형을 지켜야 스윙이 흔들리지 않고, 매번 같은 스윙이 나와요.',
    tip: (m) => (m.c === 'ok' ? '끝까지 중심을 잘 지켰어요.' : m.v < 40 ? '피니시 때 몸이 뒤로 남아요. 뒤로 빠지며 치기 쉬워요.' : '피니시 때 몸이 앞발 밖으로 쏠렸어요. 앞으로 덮치며 치기 쉬워요.') + (m.short ? ' 영상이 임팩트 직후 끝나서 마지막 장면으로 측정했어요.' : ''),
    drill: ['피니시 3초 멈춤', '스윙 끝 자세로 3초 버티기 · 20개'],
  },
];

export const REFS = {
  W95: 'Welch CM, Banks SA, Cook FF, Draovitch P. Hitting a baseball: a biomechanical description. J Orthop Sports Phys Ther. 1995;22(5):193-201.',
  E09: 'Escamilla RF, et al. A comparison of age level on baseball hitting kinematics. J Appl Biomech. 2009;25:210-218.',
  D16: 'Dowling B, Fleisig GS. Kinematic comparison of baseball batting off of a tee among various competition levels. Sports Biomech. 2016;15:255-269.',
  K20: 'Kishita Y, Ueda H, Kashino M. Eye and head movements of elite baseball players in real batting. Front Sports Act Living. 2020;2:3.',
  F14: 'Fogt NF, Zimmerman AB. A method to monitor eye and head tracking movements in college baseball players. Optom Vis Sci. 2014.',
};
export const OUTRO = '야구에는 정답이 없습니다. 사람마다 자신에게 맞는 동작과 폼이 있습니다. 이 리포트는 이상적인 타격에 대한 이론을 바탕으로 만들었습니다.';

export const ACC_NOTE = '정확도 보통 · 일반 영상(초당 30장)이라 사진과 사진 사이를 계산으로 메워서 판정했어요. 슬로모션으로 찍으면 더 정확해요.';

export const showVal = (it, m) => it.show ? it.show(m) : String(m.v);
export const showUnit = (it, m) => it.suffix ? it.suffix(m) : it.unit === '초' ? '' : it.unit;
export const cmpVal = (it, m) => it.cmp ? it.cmp(m) : m.v + (it.suffix ? it.suffix(m) : it.unit);
// 이상적인 범위에서 얼마나 떨어져 있나 (0 = 범위 안)
export const offBy = (it, m) => m.v < it.lo ? it.lo - m.v : m.v > it.hi ? m.v - it.hi : 0;
export { sgn };
