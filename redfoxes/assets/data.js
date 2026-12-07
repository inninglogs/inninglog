/* Red Foxes — inninglog sample team. All teams, players and records are fictional. */
(function(){
var seed=20240414;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function pick(a){return a[Math.floor(rnd()*a.length)]}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

var TEAM={name:'레드폭스',en:'RED FOXES',since:2019,city:'인천',slogan:'끝까지 물고 늘어진다.',
 intro:'2019년 봄, 인천의 동네 친구 다섯 명이 공터 캐치볼로 시작해 열한 명으로 첫 시즌을 치른 팀이에요. 서해 리그에서 첫 시즌을 보내고 한강 리그, 미르 리그, 새벽 리그를 거쳐 지금은 새벽 리그와 인천 리그를 함께 뛰고 있어요. 리그는 네 번 바뀌었지만, 첫 경기부터 지금까지의 기록은 모두 여기 남아 있어요.'};

/* id, name, EN, no, pos, bt, joined, quote, contact, power, eye, speed, clutch, pitcher */
var P=[
['jun','강준','JUN',7,'유격수','우투좌타',2019,'첫 경기부터 지금까지, 유격수는 제 자리입니다.',.92,.45,.70,.70,.88,0],
['taehyun','오태현','TAEHYUN',23,'1루수','우투우타',2019,'담장 너머가 제 출근길입니다.',.80,.98,.55,.30,.92,0],
['siyoon','남시윤','SIYOON',1,'중견수','좌투좌타',2019,'한 베이스 더 가는 게 제 야구예요.',.86,.30,.66,.98,.60,0],
['dohoon','변도훈','DOHOON',10,'3루수','우투우타',2019,'핫코너는 뜨거울수록 좋습니다.',.82,.62,.60,.55,.80,0],
['gunhee','차건희','GUNHEE',19,'투수','우투우타',2019,'7이닝, 끝까지 던지겠습니다.',.62,.50,.50,.40,.60,1],
['seungmin','표승민','SEUNGMIN',2,'포수','우투우타',2019,'투수가 믿고 던지는 포수가 되겠습니다.',.74,.60,.68,.30,.70,0],
['yejun','석예준','YEJUN',14,'좌익수','우투좌타',2019,'풀카운트에서 더 강해집니다.',.76,.72,.78,.45,.70,0],
['hanbyul','노한별','HANBYUL',5,'2루수','우투좌타',2019,'수비 하나는 자신 있습니다.',.80,.25,.62,.80,.55,0],
['woosung','탁우성','WOOSUNG',33,'지명타자','좌투좌타',2019,'한 방이면 충분합니다.',.68,.85,.55,.20,.75,0],
['jihwan','봉지환','JIHWAN',21,'투수','좌투좌타',2019,'좌완의 자존심, 이번 시즌도.',.60,.30,.52,.55,.50,1],
['minkyu','엄민규','MINKYU',9,'우익수','우투좌타',2019,'도루로 흔들어 드립니다.',.74,.22,.60,.92,.50,0],
['hyunjae','소현재','HYUNJAE',27,'포수','우투우타',2020,'블로킹은 제가 다 막습니다.',.66,.58,.64,.28,.62,0],
['dongha','국동하','DONGHA',17,'투수','우투우타',2020,'삼진으로 대답하겠습니다.',.60,.42,.48,.40,.55,1],
['joowon','방주원','JOOWON',4,'2루수','우투좌타',2021,'벤치에서도 제일 크게 외칩니다.',.70,.20,.62,.82,.45,0],
['seojin','왕서진','SEOJIN',8,'중견수','우투좌타',2022,'빠른 발로 외야를 지웁니다.',.70,.18,.58,.90,.42,0],
['kangmin','길강민','KANGMIN',30,'투수','우투우타',2023,'첫 완투, 올해 해냅니다.',.58,.35,.50,.45,.50,1],
['yoonho','하윤호','YOONHO',12,'3루수','우투우타',2024,'수비부터 믿음 드릴게요.',.66,.40,.56,.50,.55,0],
['daeun','설다운','DAUN',25,'1루수','좌투좌타',2025,'새 팀에서 첫 홈런을 노립니다.',.62,.66,.50,.30,.58,0],
['ian','진이안','IAN',3,'외야수','우투우타',2026,'막내지만 경기는 제일 많이 뛰겠습니다.',.64,.22,.52,.75,.45,0],
['jaeha','편재하','JAEHA',44,'포수','우투우타',2026,'팀의 마지막 퍼즐이 되겠습니다.',.60,.40,.55,.25,.50,0]];
var PLAYERS=P.map(function(p){return {id:p[0],name:p[1],en:p[2],no:p[3],pos:p[4],bt:p[5],joined:p[6],quote:p[7],k:{contact:p[8],power:p[9],eye:p[10],speed:p[11],clutch:p[12]},pitcher:!!p[13]}});
var byId={};PLAYERS.forEach(function(p){byId[p.id]=p});

var OPP=['블루웨일즈','그린샤크','블랙호크','실버폭스','썬더스','타이거즈','이글스','라쿤브라더스','파이어파이리츠','에러나이츠','코모도스','하나일체'];
var LEAGUES={'서해 리그':{color:'#9CA3AF'},'한강 리그':{color:'#60A5FA'},'미르 리그':{color:'#A78BFA'},'새벽 리그':{color:'#F59E0B'},'인천 리그':{color:'#F43F5E'}};
/* season plan: [year, league, games, wins, losses, startMonth] */
var PLAN=[[2019,'서해 리그',22,6,16],[2020,'서해 리그',18,8,10],[2021,'한강 리그',26,12,14],[2022,'한강 리그',28,15,13],[2023,'미르 리그',28,16,12],[2024,'미르 리그',30,17,13],[2025,'새벽 리그',28,19,9],[2026,'새벽 리그',20,14,6],[2026,'인천 리그',12,7,5]];

function weekends(year,n,half){var d=new Date(year,3,1),all=[];while(d.getMonth()<10){var w=d.getDay();if(w===0||w===6)all.push(new Date(d));d.setDate(d.getDate()+1)}
 if(half===1)all=all.filter(function(x,i){return i%2===1});else if(half===0)all=all.filter(function(x,i){return i%2===0});
 var out=[],step=all.length/n;for(var i=0;i<n;i++)out.push(all[Math.min(all.length-1,Math.floor(i*step+rnd()*step*.6))]);return out}
function fmt(d){return d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0')}

var GAMES=[],gid=0;
PLAN.forEach(function(pl,pi){
 var year=pl[0],league=pl[1],n=pl[2],res=shuffle(Array(pl[3]).fill('W').concat(Array(pl[4]).fill('L')));
 var two=PLAN.filter(function(q){return q[0]===year}).length>1,first=PLAN.map(function(q){return q[0]}).indexOf(year)===pi,dates=weekends(year,n,two?(first?0:1):-1);
 var roster=PLAYERS.filter(function(p){return p.joined<=year});
 var hitters=roster.filter(function(p){return !p.pitcher});var pitchers=roster.filter(function(p){return p.pitcher});
 for(var g=0;g<n;g++){
  var core=['jun','taehyun','siyoon','dohoon','yejun'].map(function(id){return byId[id]}).filter(function(p){return p.joined<=year&&rnd()<.93});
  var rest=shuffle(hitters.filter(function(p){return core.indexOf(p)<0}));
  var lineup=core.concat(rest).slice(0,Math.min(hitters.length,10+Math.floor(rnd()*3)));
  if(rnd()<.6){var tp=pick(pitchers);if(lineup.indexOf(tp)<0)lineup.push(tp)}
  var bat=lineup.map(function(p){var k=p.k,pa=4+(rnd()<.45?1:0),L={id:p.id,PA:pa,AB:0,H:0,D:0,T:0,HR:0,BB:0,SO:0,R:0,RBI:0,SB:0};
   for(var i=0;i<pa;i++){var r=rnd();var bb=.06+k.eye*.1;
    if(r<bb){L.BB++;if(rnd()<.32+k.speed*.25)L.R++;continue}
    L.AB++;var ph=.19+k.contact*.18;
    if(rnd()<ph){L.H++;var x=rnd();if(x<k.power*.12){L.HR++;L.R++;L.RBI+=1+(rnd()<.45?1:0)+(rnd()<.15?1:0)}
      else{if(x<k.power*.12+.02+k.speed*.03)L.T++;else if(x<k.power*.12+.06+k.power*.16)L.D++;
       if(rnd()<.4+k.speed*.25)L.R++;if(rnd()<.35+k.clutch*.35)L.RBI+=1+(rnd()<.25?1:0)}}
    else if(rnd()<.3-k.contact*.15)L.SO++}
   var onb=L.H+L.BB;L.SB=onb?Math.floor(rnd()*(k.speed*2.4)):0;L.SB=Math.min(L.SB,onb);return L});
  var runs=bat.reduce(function(s,l){return s+l.R},0);
  var w=res[g]==='W',opp;
  if(w){if(runs<2){bat[0].R+=2-runs;runs=2}opp=Math.max(0,runs-1-Math.floor(rnd()*5))}else{opp=runs+1+Math.floor(rnd()*5)}
  // pitching: 7 innings
  var ps=shuffle(pitchers.slice()),st=ps[0],rl=ps[1]||ps[0],ipS=4+Math.floor(rnd()*2),ipR=7-ipS;
  if(w&&g%5===0&&rnd()<.5){ipS=7;ipR=0}
  var erS=Math.min(opp,Math.round(opp*ipS/7*(.7+rnd()*.3))),erR=Math.max(0,Math.min(opp-erS,Math.round((opp-erS)*.85)));
  var pit=[{id:st.id,IP:ipS,H:Math.round(ipS*(.7+rnd()*.8)+erS*.5),ER:erS,R:erS+(opp-erS-erR>0?1:0),BB:Math.floor(rnd()*3),SO:Math.round(ipS*(.6+rnd()*.7)),dec:''}];
  if(ipR>0)pit.push({id:rl.id,IP:ipR,H:Math.round(ipR*(.7+rnd()*.8)+erR*.5),ER:erR,R:opp-pit[0].R>0?opp-pit[0].R:erR,BB:Math.floor(rnd()*2),SO:Math.round(ipR*(.6+rnd()*.7)),dec:''});
  if(w){(pit[0].IP>=5?pit[0]:pit[pit.length-1]).dec='W'}else{pit[0].dec='L'}
  if(w&&pit.length>1&&pit[0].dec==='W'&&runs-opp<=3)pit[1].dec='S';
  // line score by inning
  function spread(t){var a=[0,0,0,0,0,0,0];for(var i=0;i<t;i++)a[Math.floor(rnd()*7)]++;return a}
  var mvp=bat.slice().sort(function(a,b){return (b.H*2+b.HR*4+b.RBI*1.5+b.R)-(a.H*2+a.HR*4+a.RBI*1.5+a.R)})[0];
  GAMES.push({id:++gid,year:year,league:league,date:fmt(dates[g]),dateObj:dates[g],opp:pick(OPP.filter(function(o){return o!==TEAM.name})),home:rnd()<.5,
   us:runs,them:opp,result:res[g],bat:bat,pit:pit,ls:{us:spread(runs),them:spread(opp)},mvp:mvp.id});
 }
});
GAMES.sort(function(a,b){return a.dateObj-b.dateObj});GAMES.forEach(function(g,i){g.no=i+1});
// final: 2026 새벽 리그 championship = last 새벽 game, make it a win 7:5
var finals=GAMES.filter(function(g){return g.year===2025&&g.league==='새벽 리그'});var fin=finals[finals.length-1];fin.final=true;fin.opp='블랙호크';if(fin.result!=='W'){var sw=finals.filter(function(g){return g.result==='W'})[0];['us','them','bat','pit','ls','mvp','result'].forEach(function(k){var t=sw[k];sw[k]=fin[k];fin[k]=t})}

/* aggregation */
function sumBat(lines){var s={G:0,PA:0,AB:0,H:0,D:0,T:0,HR:0,BB:0,SO:0,R:0,RBI:0,SB:0};lines.forEach(function(l){s.G++;for(var k in s)if(k!=='G')s[k]+=l[k]});
 s.AVG=s.AB?s.H/s.AB:0;s.OBP=s.PA?(s.H+s.BB)/s.PA:0;var TB=s.H+s.D+2*s.T+3*s.HR;s.SLG=s.AB?TB/s.AB:0;s.OPS=s.OBP+s.SLG;s.TB=TB;return s}
function sumPit(lines){var s={G:0,IP:0,H:0,ER:0,BB:0,SO:0,W:0,L:0,S:0};lines.forEach(function(l){s.G++;s.IP+=l.IP;s.H+=l.H;s.ER+=l.ER;s.BB+=l.BB;s.SO+=l.SO;if(l.dec==='W')s.W++;if(l.dec==='L')s.L++;if(l.dec==='S')s.S++});
 s.ERA=s.IP?s.ER*7/s.IP:0;s.WHIP=s.IP?(s.H+s.BB)/s.IP:0;return s}
function games(f){f=f||{};return GAMES.filter(function(g){return (!f.year||g.year===f.year)&&(!f.league||g.league===f.league)})}
function batLines(id,f){var out=[];games(f).forEach(function(g){g.bat.forEach(function(l){if(l.id===id)out.push(Object.assign({game:g},l))})});return out}
function pitLines(id,f){var out=[];games(f).forEach(function(g){g.pit.forEach(function(l){if(l.id===id)out.push(Object.assign({game:g},l))})});return out}
function batting(id,f){return sumBat(batLines(id,f))}
function pitching(id,f){return sumPit(pitLines(id,f))}
function teamRecord(f){var gs=games(f),w=gs.filter(function(g){return g.result==='W'}).length;return {G:gs.length,W:w,L:gs.length-w,RS:gs.reduce(function(s,g){return s+g.us},0),RA:gs.reduce(function(s,g){return s+g.them},0)}}
function teamBatting(f){var all=[];games(f).forEach(function(g){all=all.concat(g.bat)});return sumBat(all)}
function leaguesOf(id){var seen=[];GAMES.forEach(function(g){if(g.bat.concat(g.pit).some(function(l){return l.id===id})){var k=g.year+'|'+g.league;if(seen.indexOf(k)<0)seen.push(k)}});return seen.map(function(k){var a=k.split('|');return {year:+a[0],league:a[1]}})}
var YEARS=[2019,2020,2021,2022,2023,2024,2025,2026];
function avg3(x){return x.toFixed(3).replace(/^0/,'')}

window.BW={TEAM:TEAM,PLAYERS:PLAYERS,byId:byId,GAMES:GAMES,LEAGUES:LEAGUES,YEARS:YEARS,games:games,batLines:batLines,pitLines:pitLines,batting:batting,pitching:pitching,teamRecord:teamRecord,teamBatting:teamBatting,leaguesOf:leaguesOf,avg3:avg3,sumBat:sumBat};
})();
