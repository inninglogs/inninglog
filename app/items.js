// 16가지 항목 설명 · 기준 · 연습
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
    key: 'ready', part: '무릎 각도', arcs: L => [[23, 25, 27], [24, 26, 28]], at: L => [25, 26], refs: ['W95'], name: '준비 자세', phase: 'ready', unit: '°', lo: 140, hi: 165, gmin: 110, gmax: 180, ideal: '140~165°',
    frame: 'setup', hl: L => [[23, 25, 27], [24, 26, 28]], basis: '범위는 코칭 참고값',
    how: '준비 자세에서 두 무릎 각도를 측정했어요. 180°가 쭉 편 다리예요.',
    why: '무릎을 살짝 굽혀야 어떤 공에도 빠르게 반응하고 힘을 모을 수 있어요.',
    tip: (m) => m.c === 'ok' ? '무릎을 알맞게 굽힌, 움직이기 좋은 준비 자세예요.' : m.v < 140 ? '무릎을 많이 굽혔어요. 다리가 금방 지치고 상체가 숙여지기 쉬워요.' : '다리가 거의 펴져 있어요. 힘을 모으기 어렵고 반응이 늦어질 수 있어요.',
    drill: ['거울 보고 준비 자세', '무릎을 살짝 굽힌 자세로 10초 버티기 · 5번'],
    drill2: ['준비 자세 영상 찍기', '준비 자세로 5초 서 있는 모습을 옆에서 찍어 무릎 각도 확인 · 3번'],
  },
  {
    key: 'stance', part: '발 간격 ÷ 어깨 너비', at: L => [27, 28], refs: ['W95'], name: '스탠스', phase: 'ready', unit: '배', lo: 1.6, hi: 2.4, gmin: 1, gmax: 3, ideal: '1.6~2.4배',
    frame: 'setup', hl: L => [[27, 28], [11, 12]], basis: '범위는 코칭 참고값',
    how: '준비 자세에서 양발 간격을 어깨 너비와 비교해 측정했어요.',
    why: '발 간격이 중심을 얼마나 단단히 잡는지, 골반이 얼마나 잘 도는지를 정해요.',
    tip: (m) => m.c === 'ok' ? '어깨보다 넓은, 버티기 좋은 준비 자세예요.' : m.v < 1.6 ? '발 간격이 좁은 편이에요. 중심이 흔들릴 수 있어요.' : '발 간격이 넓은 편이에요. 골반이 덜 돌 수 있어요.',
    drill: ['발 간격 맞추기', '어깨 너비의 2배쯤 서서 티배팅하며 편한 폭 찾기 · 20개'],
    drill2: ['스탠스 폭 빈 스윙', '정한 발 간격을 유지한 채 빈 스윙 · 3세트 × 10번'],
  },
  {
    key: 'load', part: '골반이 뒤로 간 만큼', at: L => [23, 24], refs: ['W95'], name: '체중 모으기', phase: 'load', unit: '%', lo: 5, hi: 100, gmin: 0, gmax: 50, ideal: '뒤로 5%p 이상',
    show: m => '뒤로 ' + m.v, suffix: () => '%p', cmp: m => '뒤로 ' + m.v + '%p', delta: '%p',
    frame: 'load', hl: L => [[23, 24], [L.ba, L.a]], basis: '범위는 코칭 참고값', noGauge: true,
    how: '두 발 사이에서 골반 위치를 측정했어요. 0%는 뒷발 위, 100%는 앞발 위예요. 준비 자세에서 가장 뒤로 간 순간까지 골반이 뒤로 움직인 만큼을 %p로 보여 드려요. 키를 입력하면 cm로도 보여 드려요.',
    why: '뒤로 모은 체중이 앞으로 옮겨 가면서 타구에 힘이 실려요.',
    tip: (m) => m.c === 'ok' ? '스윙 전에 체중을 뒷발 쪽으로 ' + m.v + '%p 잘 모았어요.' : '뒤로 모으는 움직임이 작아요. 힘을 모을 시간이 부족할 수 있어요.',
    drill: ['다리 들고 멈춤', '앞다리 들고 뒷발에 체중 싣고 1초 멈춘 뒤 스윙 · 3세트 × 10번'],
    drill2: ['뒷다리 버티기', '뒷무릎이 밖으로 빠지지 않게 버티며 체중 싣기 · 3세트 × 10번'],
  },
  {
    key: 'stride', part: '앞발 나간 거리', at: L => [L.a], refs: ['W95'], name: '보폭 · 착지', phase: 'load', unit: '%', lo: 20, hi: 50, gmin: 0, gmax: 80, ideal: '20~50%',
    frame: 'plant', hl: L => [[L.h, L.k, L.a]], basis: '범위는 코칭 참고값',
    how: '앞발이 움직인 거리를 몸통 길이와 비교하고, 앞발 착지부터 임팩트까지 걸린 시간을 측정했어요.',
    why: '보폭이 일정해야 매 타석 타이밍이 같아져요. 너무 크면 머리가 흔들리고, 너무 작으면 힘을 덜 써요.',
    tip: (m) => (m.c === 'ok' ? '보폭이 알맞아요. ' : m.v < 20 ? '보폭이 작은 편이에요. ' : '보폭이 큰 편이에요. ') + '앞발 착지 → 임팩트 ' + m.t + '초.',
    drill: ['착지 자리 테이프 표시', '바닥에 표시하고 그 안에 딛으며 티배팅 · 20개'],
    drill2: ['작게 딛고 치기', '앞발을 크게 내딛지 말고 살짝만 딛으며 티배팅 · 20개'],
  },
  {
    key: 'sep', part: '손 ~ 앞발 사이 늘어남', at: L => [L.bw, L.a], refs: [], name: '상/하체 분리', phase: 'load', unit: '%', lo: 40, hi: 200, gmin: 0, gmax: 160, ideal: '40% 이상',
    frame: 'plant', hl: L => [[L.bw, L.a]], basis: '범위는 코칭 참고값',
    show: m => m.na ? '-' : String(m.v),
    how: '준비 자세와 앞발 착지 순간을 비교해, 손과 앞발 사이가 얼마나 벌어졌는지 몸통 길이와 비교해 측정했어요. 앞발은 앞으로, 손은 뒤로 갈수록 커져요.',
    why: '앞발이 나갈 때 손이 뒤에 남아야 몸이 고무줄처럼 늘어나 힘이 모여요. 손이 앞발을 따라 나가면 힘이 미리 풀려요.',
    tip: (m) => m.na ? '예전 분석이라 이 항목은 측정하지 않았어요. 다시 분석하면 볼 수 있어요.' : (m.c === 'ok' ? '앞발이 나가는 동안 손이 뒤에 잘 남아 있어요. ' : '앞발이 나갈 때 손도 같이 앞으로 따라갔어요. ') + (m.hb >= 0 ? '손은 뒤로 ' + m.hb + '% 움직였어요.' : '손이 앞으로 ' + Math.abs(m.hb) + '% 움직였어요.'),
    drill: ['손 남기고 딛기', '앞발을 딛는 동안 손은 뒤쪽 어깨 위에 그대로 두고 멈춤 · 3세트 × 10번'],
    drill2: ['고무줄 스트라이드 티배팅', '앞발이 나갈 때 손을 살짝 뒤로 당기며 티배팅 · 20개'],
  },
  {
    key: 'shoulder', part: '앞발 딛기 전 어깨 회전', at: L => [11, 12], refs: ['W95'], name: '앞어깨 열림', phase: 'load', unit: '°', lo: 0, hi: 15, gmin: 0, gmax: 45, ideal: '15° 이내',
    frame: 'plant', hl: L => [[L.s, L.bs]], basis: '범위는 코칭 참고값',
    how: '체중을 가장 많이 모은 순간부터 앞발을 디딜 때까지 어깨가 먼저 돌아간 각도를 측정했어요.',
    why: '앞어깨가 일찍 열리면 몸이 먼저 돌아서 바깥쪽 공에 힘이 빠지고 타구가 한쪽으로만 가요.',
    tip: (m) => ((m.raw || m.c) === 'ok' ? '앞발을 디딜 때까지 앞어깨를 잘 닫아 둔 것 같아요.' : '앞발을 딛기 전에 어깨가 먼저 ' + m.v + '° 돈 것 같아요. 바깥쪽 공에 약해질 수 있어요.') + (m.rf ? REF_TAIL : ''),
    drill: ['앞어깨 닫고 딛기', '앞어깨 너머로 투수를 보며 딛고 1초 멈춘 뒤 스윙 · 3세트 × 10번'],
    drill2: ['턱 앞어깨 붙이기', '앞발 디딜 때까지 턱을 앞어깨에 붙인 채 빈 스윙 · 3세트 × 10번'],
  },
  {
    key: 'xfactor', part: '골반 · 어깨 각도 차이', at: L => [23, 24], refs: ['W95'], name: '꼬임 각도', phase: 'load', unit: '°', lo: 10, hi: 40, gmin: 0, gmax: 60, ideal: '10~40°',
    frame: 'xf', hl: L => [[L.s, L.bs], [L.h, 24 + 23 - L.h]], basis: '범위는 코칭 참고값', acc: true,
    how: '체중을 모을 때부터 임팩트 전까지, 골반과 어깨가 돌아간 각도 차이 중 가장 큰 값을 측정했어요.',
    why: '골반이 먼저 돌고 어깨가 늦게 따라오면 몸이 고무줄처럼 꼬였다가 풀리면서 배트 스피드가 올라가요.',
    tip: (m) => ((m.raw || m.c) === 'ok' ? '골반과 어깨가 알맞게 꼬였다가 풀린 것 같아요.' : m.v < 10 ? '골반과 어깨가 거의 같이 도는 것 같아요. 꼬임에서 나오는 힘을 덜 쓰고 있을 수 있어요.' : '꼬임이 아주 큰 것 같아요. 타이밍이 늦어지거나 허리에 무리가 갈 수 있어요.') + (m.rf ? REF_TAIL : ''),
    drill: ['골반 먼저 돌리기', '배트를 어깨에 메고 앞발 딛으며 골반만 먼저 돌리기 · 3세트 × 10번'],
    drill2: ['배트 등 뒤로 걸고 골반 회전', '어깨는 두고 배꼽이 투수 쪽을 먼저 보게 돌리기 · 3세트 × 15번'],
  },
  {
    key: 'elbow', part: '뒷팔꿈치 각도', arcs: L => [[L.bs, L.be, L.bw]], at: L => [L.be], refs: ['D16'], name: '뒷팔꿈치', phase: 'load', unit: '°', lo: 70, hi: 110, gmin: 40, gmax: 180, ideal: '70~110°',
    frame: 'plant', hl: L => [[L.bs, L.be, L.bw]], basis: '범위는 코칭 참고값',
    how: '앞발을 디딜 때 뒷팔의 팔꿈치 각도를 측정했어요. 180°가 쭉 편 팔이에요.',
    why: '뒷팔꿈치가 알맞게 굽어 있어야 손이 몸 가까이에서 짧고 빠르게 나와요.',
    tip: (m) => ((m.raw || m.c) === 'ok' ? '뒷팔꿈치가 알맞게 굽어 있는 것 같아요.' : m.v < 70 ? '뒷팔꿈치를 많이 접은 것 같아요. 손이 몸에 갇혀 스윙이 막힐 수 있어요.' : '뒷팔이 많이 펴져 있는 것 같아요. 배트가 크게 돌아 나와 늦어지기 쉬워요.') + (m.rf ? ' 옆에서 찍으면 뒷팔이 몸에 가려서 정확히 재기 어려워요. 참고로만 봐 주세요.' : ''),
    drill: ['뒷팔꿈치 붙여 빈 스윙', '수건을 뒷겨드랑이에 끼우고 떨어뜨리지 않게 빈 스윙 · 3세트 × 10번'],
    drill2: ['벽 앞 빈 스윙', '벽에서 배트 길이만큼 떨어져 뒷팔꿈치를 몸 쪽으로 붙여 스윙 · 3세트 × 10번'],
  },
  {
    key: 'seq', part: '먼저 돌기 시작한 부위', at: L => [11, 12], refs: ['W95', 'E09'], name: '회전 순서', phase: 'hit', unit: '초', lo: 0.008, hi: 0.08, ideal: '골반 → 어깨 → 손', noGauge: true, timeline: true,
    show: m => (m.raw || m.c) === 'mid' ? '거의 동시' : m.g1 > 0 ? '골반 먼저' : (m.up === 'h' ? '손' : '어깨') + ' 먼저',
    cmp: m => Math.abs(m.g1) < 0.01 ? '거의 동시' : (m.g1 > 0 ? '골반 ' : (m.up === 'h' ? '손 ' : '어깨 ')) + Math.abs(m.g1).toFixed(2) + '초 먼저', delta: '초',
    frame: 'contact', hl: L => [[L.s, L.bs], [L.h, 24 + 23 - L.h]], basis: '범위는 코칭 참고값', acc: true,
    how: '골반 · 어깨 · 손 세 부위가 각각 움직이기 시작한 순간을 찾아 순서를 측정했어요. 가장 많이 감긴 자세에서 조금(15%) 움직인 순간을 출발로 봤어요.',
    why: '골반 → 어깨 → 손 순서로 돌아야 힘이 끊기지 않고 배트 끝까지 전달돼요.',
    tip: (m) => { const u = m.up === 'h' ? '손이' : '어깨가', g = Math.abs(m.g1).toFixed(2);
      if (m.rf) return ((m.raw || 'ok') === 'ok' ? '골반이 먼저 출발하고 ' + g + '초 뒤 ' + u + ' 따라온 것 같아요.' : (m.raw === 'mid' || m.raw === 'ref') ? '골반과 상체가 거의 같이 출발한 것 같아요.' : u + ' 골반보다 ' + g + '초 먼저 출발한 것 같아요.') + ' 일반 영상은 장면 사이가 0.03초라' + REF_TAIL.replace(' 폰 영상으로는 정확히 재기 어려워서', '');
      if (m.c === 'ref') return (m.g1 > 0 ? '골반이 먼저 출발한 것 같지만' : m.g1 < 0 ? u + ' 먼저 출발한 것 같지만' : '골반과 상체가 거의 같이 출발했고,') + ' 차이(' + g + '초)가 사진 한 장 간격(0.03초)보다 작아 참고로만 봐 주세요.';
      return (m.raw || m.c) === 'ok' ? '골반이 먼저 출발하고 ' + g + '초 뒤 ' + u + ' 따라왔어요. 이상적인 순서예요.' : (m.raw || m.c) === 'mid' ? '골반과 상체가 거의 같이 출발했어요. 골반이 조금 먼저 출발하면 힘이 더 이어져요.' : u + ' 골반보다 ' + g + '초 먼저 출발했어요. 팔로만 치는 스윙이 되기 쉬워요.'; },
    drill: ['멈춤 회전', '앞발 딛고 골반만 돌린 뒤 잠깐 멈췄다가 어깨 · 팔 순서로 스윙 · 3세트 × 10번'],
    drill2: ['메디신볼 옆으로 던지기', '2~3kg 공을 하체부터 돌려 벽에 던지기 · 3세트 × 8번'],
  },
  {
    key: 'head', part: '머리 움직인 거리', at: L => [0], refs: ['K20', 'F14'], name: '머리 이동', phase: 'hit', unit: '%', lo: 0, hi: 20, gmin: 0, gmax: 50, ideal: '20% 이내',
    frame: 'contact', hl: L => [], head: true, basis: '범위는 코칭 참고값',
    how: '앞발을 디딘 순간부터 임팩트까지 머리가 움직인 거리를 몸통 길이와 비교해 측정했어요.',
    why: '머리가 움직이면 눈도 같이 움직여서 공이 흔들려 보여요.',
    tip: (m) => (m.c === 'ok' ? '앞발을 디딘 뒤 임팩트까지 머리가 제자리를 지켰어요.' : '앞발을 디딘 뒤에도 머리가 따라 나가요. 공이 흔들려 보이기 쉬워요.') + ' 준비 자세부터는 ' + m.set + '% 움직였어요.',
    drill: ['공 자리 보기 티배팅', '치고 나서 1초 동안 공이 있던 자리를 계속 봐요 · 하루 30개'],
    drill2: ['스트라이드 후 멈춤', '앞발 딛고 2초 멈춰 머리 위치를 확인한 뒤 스윙 · 3세트 × 10번'],
  },
  {
    key: 'knee', part: '앞무릎 각도', arcs: L => [[L.h, L.k, L.a]], at: L => [L.k], refs: ['E09', 'W95'], name: '앞무릎', phase: 'hit', unit: '°', lo: 150, hi: 175, gmin: 120, gmax: 180, ideal: '150~175°',
    frame: 'contact', hl: L => [[L.h, L.k, L.a]], basis: '범위는 코칭 참고값',
    how: '임팩트 순간 앞다리 무릎 각도를 측정했어요. 180°가 쭉 편 다리예요.',
    why: '앞다리가 단단한 벽이 되어야 회전하는 힘이 배트로 전달돼요.',
    tip: (m) => m.c === 'ok' ? '앞다리로 단단히 버텨서 회전 힘이 배트로 잘 전달돼요.' : m.v < 150 ? '임팩트 때 앞무릎이 많이 굽어 있어요. 힘이 새어 나가기 쉬워요.' : '앞다리가 완전히 펴져 있어요. 살짝 여유를 두면 더 안정적이에요.',
    drill: ['앞다리 벽 만들기', '앞발 딛고 무릎을 살짝만 굽힌 채 버티며 빈 스윙 · 3세트 × 10번'],
    drill2: ['앞발 딛고 버티기 티배팅', '임팩트 때 앞무릎이 앞으로 밀리지 않게 버티며 티배팅 · 20개'],
  },
  {
    key: 'wt', part: '골반 위치 (뒷발 0 → 앞발 100)', at: L => [23, 24], refs: ['W95'], name: '체중 옮기기', phase: 'hit', unit: '%', lo: 10, hi: 100, gmin: 0, gmax: 80, ideal: '앞으로 10%p 이상',
    show: m => m.a + ' → ' + m.b, cmp: m => '앞으로 ' + m.v + '%p', delta: '%p',
    frame: 'contact', hl: L => [[23, 24], [L.ba, L.a]], basis: '범위는 코칭 참고값', noGauge: true,
    how: '가장 뒤로 모은 순간과 임팩트 순간의 골반 위치를 비교해 측정했어요. 0%는 뒷발 위, 100%는 앞발 위예요.',
    why: '모은 체중을 앞으로 옮겨야 타구에 몸무게가 실려요.',
    tip: (m) => m.c === 'ok' ? '모은 체중을 임팩트 때 앞쪽으로 ' + m.v + '%p 잘 옮겼어요.' : '임팩트 때 체중이 뒤에 남아 있어요. 타구에 힘이 덜 실려요.',
    drill: ['스텝 스윙', '뒷발에서 앞발로 걸어 나가며 스윙 · 3세트 × 10번'],
    drill2: ['체중 옮겨 던지기', '뒷발에서 앞발로 체중을 옮기며 공 던지기 · 3세트 × 10번'],
  },
  {
    key: 'height', part: '골반 높이 변화', at: L => [23, 24], refs: [], name: '몸 높이 변화', phase: 'hit', unit: '%', lo: -5, hi: 12, gmin: -20, gmax: 30, ideal: '5% 위 ~ 12% 아래',
    show: m => m.v >= 0 ? m.v + '' : Math.abs(m.v) + '', suffix: m => m.v >= 0 ? '% 낮아짐' : '% 높아짐',
    frame: 'contact', hl: L => [[23, 24]], basis: '범위는 코칭 참고값',
    how: '준비 자세와 임팩트 때 골반 높이 차이를 몸통 길이와 비교해 측정했어요.',
    why: '몸이 위아래로 크게 움직이면 눈높이가 바뀌어 공을 정확히 맞히기 어려워요.',
    tip: (m) => m.c === 'ok' ? '스윙하는 동안 몸 높이를 잘 유지했어요.' : m.v < -5 ? '임팩트 때 몸이 일어섰어요. 공 위를 치거나 헛스윙하기 쉬워요.' : '임팩트 때 몸이 많이 낮아졌어요. 눈높이가 바뀌어 공이 달라 보여요.',
    drill: ['높이 고정 티배팅', '머리 높이를 정해 두고 그 높이를 지키며 티배팅 · 20개'],
    drill2: ['벽 기대 빈 스윙', '머리를 벽 높이 표시에 맞추고 높이를 지키며 빈 스윙 · 3세트 × 10번'],
  },
  {
    key: 'arm', part: '앞팔꿈치 각도', arcs: L => [[L.s, L.e, L.w]], at: L => [L.e], refs: ['D16'], name: '앞팔 펴짐', phase: 'hit', unit: '°', lo: 135, hi: 170, gmin: 60, gmax: 180, ideal: '135~170°',
    frame: 'contact', hl: L => [[L.s, L.e, L.w]], basis: '범위는 코칭 참고값',
    how: '임팩트 앞뒤로 앞팔 팔꿈치가 가장 펴진 각도를 측정했어요. 180°가 쭉 편 팔이에요.',
    why: '앞팔이 알맞게 펴져야 배트가 넓게 돌고 공에 힘이 실려요.',
    tip: (m) => m.c === 'ok' ? '임팩트 때 앞팔이 알맞게 펴졌어요.' : m.v < 135 ? '앞팔이 많이 굽어 있어요. 스윙이 작아지고 힘이 덜 실려요.' : '앞팔을 끝까지 쭉 폈어요. 팔에 힘이 들어가 배트가 무거워질 수 있어요.',
    drill: ['앞손 한 손 티배팅', '앞손만으로 가볍게 티배팅 · 3세트 × 10번'],
    drill2: ['긴 배트 따라 휘두르기', '임팩트 뒤에도 앞팔을 길게 뻗어 따라가는 빈 스윙 · 3세트 × 10번'],
  },
  {
    key: 'foot', part: '뒤꿈치 들린 높이', at: L => [L.bheel], refs: [], name: '뒷발 회전', phase: 'hit', unit: '%', lo: 10, hi: 45, gmin: 0, gmax: 60, ideal: '10~45%',
    frame: 'contact', hl: L => [[L.ba, L.bheel, L.btoe, L.ba]], basis: '범위는 코칭 참고값',
    how: '임팩트 직후 뒷발 뒤꿈치가 들린 높이를 몸통 길이와 비교해 측정했어요.',
    why: '뒷발이 뒤꿈치를 들며 발끝으로 돌아야 골반이 끝까지 돌아요.',
    tip: (m) => m.c === 'ok' ? '뒷발이 뒤꿈치를 들며 잘 돌아갔어요.' : m.v < 10 ? '뒷발이 바닥에 붙어 있어요. 골반이 덜 돌 수 있어요.' : '뒷발이 많이 떠요. 중심이 앞으로 쏠릴 수 있어요.',
    drill: ['벌레 밟기', '뒷발 발끝으로 벌레를 비벼 끄듯 돌리며 빈 스윙 · 3세트 × 10번'],
    drill2: ['뒷발 돌려 피니시', '스윙 끝에 뒷발 뒤꿈치가 하늘을 보게 돌리며 빈 스윙 · 3세트 × 10번'],
  },
  {
    key: 'finish', part: '머리 위치 (뒷발 0 → 앞발 100)', at: L => [0], refs: [], name: '피니시 균형', phase: 'end', unit: '%', lo: 40, hi: 105, gmin: 0, gmax: 130, ideal: '40~105%',
    frame: 'finish', hl: L => [[L.ba, L.a]], head: true, basis: '범위는 코칭 참고값',
    how: '임팩트 0.5초 뒤, 머리가 두 발 사이 어디에 있는지 측정했어요. 0%는 뒷발 위, 100%는 앞발 위예요.',
    why: '끝까지 균형을 지켜야 스윙이 흔들리지 않고, 매번 같은 스윙이 나와요.',
    tip: (m) => (m.c === 'ok' ? '끝까지 중심을 잘 지켰어요.' : m.v < 40 ? '피니시 때 몸이 뒤로 남아요. 뒤로 빠지며 치기 쉬워요.' : '피니시 때 몸이 앞발 밖으로 쏠렸어요. 앞으로 덮치며 치기 쉬워요.') + (m.short ? ' 영상이 임팩트 직후 끝나서 마지막 장면으로 측정했어요.' : ''),
    drill: ['피니시 3초 멈춤', '스윙 끝 자세로 3초 버티기 · 20개'],
    drill2: ['한 발 피니시', '스윙 뒤 뒷발을 들고 앞발 하나로 2초 버티기 · 3세트 × 10번'],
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

// 끝자락 · 참고 판정일 때 설명
for (const it of ITEMS) { const t = it.tip; it.tip = m => m.edge ? '이상적인 수치 안이지만 ' + (m.edge === 'lo' ? '아래' : '위') + '쪽 끝자락이에요. 조금만 흔들려도 벗어날 수 있어서 \'조금 아쉬워요\'로 봤어요.' : t(m); }
export const showVal = (it, m) => it.show ? it.show(m) : String(m.v);
export const showUnit = (it, m) => it.suffix ? it.suffix(m) : it.unit === '초' ? '' : it.unit;
export const cmpVal = (it, m) => it.cmp ? it.cmp(m) : m.v + (it.suffix ? it.suffix(m) : it.unit);
// 이상적인 범위에서 얼마나 떨어져 있나 (0 = 범위 안)
export const offBy = (it, m) => m.v < it.lo ? it.lo - m.v : m.v > it.hi ? m.v - it.hi : 0;
export { sgn };

// ---------- 점수 (참고용) ----------
// 판정과 맞춰요 (예전 기록에 없는 항목은 점수 없음): 좋아요 85~100 · 조금 아쉬워요 70~84 · 개선 필요 40~69 · 참고는 점수 없음
export const AREAS = [['준비', ['ready', 'stance']], ['힘 모으기', ['load', 'stride', 'sep']], ['꼬임', ['shoulder', 'xfactor', 'elbow']], ['회전', ['seq', 'head']], ['임팩트', ['knee', 'wt', 'height', 'arm']], ['피니시', ['foot', 'finish']]];
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// 회전 순서에서 순서보다 먼저 움직인 부위 (기준: 골반 → 어깨 → 손 세 부위만)
// 뒤에 와야 할 부위보다 사진 한 장 간격(thr초) 넘게 먼저 출발했으면 true
export const SEQ_R = { p: 1, s: 2, h: 3 };
export function seqBad(ord, thr = 1 / 30) {
  const R = SEQ_R;
  return (ord || []).map((e, i, a) => e.k in R && a.slice(i + 1).some(f => f.k in R && R[f.k] < R[e.k] && f.t - e.t > thr + 1e-9));
}
// 폰 영상으로는 흔들림이 커서 '참고'로만 보여 주고 총점에서 빼는 항목 (몸이 도는 각도 · 시간 차이)
export const REF_KEYS = ['shoulder', 'xfactor', 'elbow', 'seq'];
export function refMark(m) { if (!m) return m; if (m.seq && m.seq.ord) m.seq.ord = m.seq.ord.filter(e => e.k in SEQ_R); REF_KEYS.forEach(k => { const x = m[k]; if (x && !x.rf) { if (x.raw == null) x.raw = x.c; x.c = 'ref'; x.rf = 1; } }); return m; }
const REF_TAIL = ' 폰 영상으로는 정확히 재기 어려워서 참고로만 봐 주세요.';
// 참고 항목은 원래 판정으로 점수를 매기되, 총점에는 보통 항목의 30%만 반영해요
export const REF_W = 0.3;
export function scoreOf(it, m) {
  if (m && m.rf && REF_KEYS.includes(it.key)) {
    if (it.key === 'seq' && (m.raw === 'ref' || m.raw == null)) { if (!m.ord || !m.ord.length) return null; const n = seqBad(m.ord).filter(Boolean).length; return Math.max(45, 90 - 10 * n); }
    return scoreOf(it, { ...m, c: m.raw, rf: 0 });
  }
  if (!m || m.c === 'ref' || m.na) return null;
  if (it.key === 'seq') { const g = m.g1 ?? 0; return m.c === 'ok' ? Math.round(88 + cl((g - 0.01) / 0.05) * 12) : m.c === 'mid' ? 76 : Math.round(66 - cl(-g / 0.12) * 26); }
  const { lo, hi, gmin, gmax } = it, v = m.v;
  if (typeof v !== 'number' || lo == null) return m.c === 'ok' ? 90 : m.c === 'mid' ? 77 : 55;
  const L = Math.max(lo, gmin), H = Math.min(hi, gmax), span = hi - lo, e = 0.15 * (H - L);
  if (m.c === 'ok') {
    const a = lo > gmin ? L + e : L, b = hi < gmax ? H - e : H; let t;
    if (lo <= gmin && hi >= gmax) t = 0; else if (lo <= gmin) t = (v - a) / ((b - a) || 1); else if (hi >= gmax) t = (b - v) / ((b - a) || 1); else t = Math.abs(v - (a + b) / 2) / (((b - a) / 2) || 1);
    return Math.round(100 - 15 * cl(t));
  }
  if (m.c === 'mid') {
    if (v >= lo && v <= hi) { const f = m.edge === 'lo' ? (L + e - v) / (e || 1) : (v - (H - e)) / (e || 1); return Math.round(84 - 6 * cl(f)); }
    if (v < lo && lo > v && (it.key === 'load' || it.key === 'wt') && v < lo) return 72;
    const g = (v < lo ? lo - v : v - hi) / ((0.3 * span) || 1); return Math.round(77 - 7 * cl(g));
  }
  const d = v < lo ? lo - v : v - hi, room = v < lo ? lo - gmin : gmax - hi, base = 0.3 * span;
  if ((it.key === 'load' || it.key === 'wt') && v < lo) return Math.round(60 - cl(-v / 10) * 20);
  return Math.round(69 - 29 * cl((d - base) / Math.max(room - base, span * 0.5, 1e-6)));
}
export function scores(m) {
  const by = {}; ITEMS.forEach(it => { by[it.key] = scoreOf(it, m[it.key]); });
  const wOf = k => (m[k] && m[k].rf && REF_KEYS.includes(k)) ? REF_W : 1;
  const avg = ks => { let s = 0, w = 0; ks.forEach(k => { if (by[k] != null) { s += by[k] * wOf(k); w += wOf(k); } }); return w ? Math.round(s / w) : null; };
  // 엄하게: 평균에서 '개선 필요' 하나당 4점, '조금 아쉬워요' 하나당 1.5점을 빼요 (참고 항목은 30%만)
  const verdict = k => { const x = m[k]; return x ? (x.rf ? x.raw : x.c) : null; };
  const pen = ITEMS.reduce((t, it) => { const v = verdict(it.key); return t + (v === 'bad' ? 4 : v === 'mid' ? 1.5 : 0) * wOf(it.key); }, 0);
  const mean = avg(ITEMS.map(it => it.key));
  const total = mean == null ? null : Math.max(0, Math.round(mean - pen));
  return { by, total, areas: AREAS.map(([n, ks]) => ({ n, v: avg(ks) })) };
}
export const band = s => s == null ? 'ref' : s >= 85 ? 'ok' : s >= 70 ? 'mid' : 'bad';
