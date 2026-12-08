(function(){
var B=window.BW,T=B.TEAM,P=B.PLAYERS,Y=B.YEARS,LAST=Y[Y.length-1];
var page=document.body.dataset.page;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function a3(x){return B.avg3(x||0)}
function n(x){return Number(x).toLocaleString('ko-KR')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lg(l){var c=(B.LEAGUES[l]||{}).color||'#999';return '<span class="lgb"><i style="background:'+c+'"></i>'+l+'</span>'}
function pl(id){var p=B.byId[id];return '<a class="pl" href="player.html?id='+p.id+'"><i>'+p.no+'</i>'+p.name+'</a>'}
function leaguesIn(y){var s=[];B.games({year:y}).forEach(function(g){if(s.indexOf(g.league)<0)s.push(g.league)});return s}
function toast(m){var t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on')},2600)}
window.rfToast=toast;

var FOX='<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="fxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7742C"/><stop offset=".55" stop-color="#E8392B"/><stop offset="1" stop-color="#A9180F"/></linearGradient></defs><path d="M18 14 L72 76 L128 76 L182 14 L172 112 L100 186 L28 112Z" fill="url(#fxg)"/><path d="M30 30 L68 74 L44 80Z M170 30 L132 74 L156 80Z" fill="#00000033"/><path d="M68 80 L100 136 L132 80Z" fill="#F4F1EA"/><path d="M48 112 L100 186 L58 116Z M152 112 L100 186 L142 116Z" fill="#F4F1EA" opacity=".9"/><path d="M86 146 L100 166 L114 146Z" fill="#111"/><path d="M60 98 L84 106 L62 112Z M140 98 L116 106 L138 112Z" fill="#111"/></svg>';

/* ---------- shell ---------- */
var NAV=[['index','홈'],['players','기록'],['records','TOP5'],['compare','1:1 비교'],['games','경기'],['locker','락커룸'],['goals','목표'],['rival','라이벌'],['history','히스토리']];
var rec=B.teamRecord({year:LAST});
var hd=document.createElement('header');hd.className='hd';
hd.innerHTML='<div class="wrap"><a class="brand" href="index.html">'+FOX+'<b>RED <span>FOXES</span></b></a><nav class="nav">'+NAV.map(function(x){return '<a href="'+x[0]+'.html"'+((page===x[0]||(page==='player'&&x[0]==='players'))?' class="on"':'')+'>'+x[1]+'</a>'}).join('')+'</nav><span class="rec">'+LAST+' · '+rec.W+'승 '+rec.L+'패</span></div>';
document.body.insertBefore(hd,document.body.firstChild);
var ft=document.createElement('footer');ft.className='ft';
ft.innerHTML='<div class="wrap"><div><b>RED FOXES</b><div class="note">'+T.city+' 사회인 야구팀 레드폭스 기록실 · SINCE '+T.since+'<br>이 사이트는 이닝로그가 만든 <b style="font:inherit;color:#fff">샘플 팀 홈페이지</b>예요. 팀, 선수, 기록은 모두 가상이며 실제 팀 홈페이지에는 우리 팀의 실제 경기 기록이 들어가요.<br><span style="opacity:.7">© 2026 inninglog. All rights reserved. 이 사이트의 디자인과 코드는 이닝로그의 저작물이며, 허락 없이 복제하거나 사용할 수 없어요.</span></div></div><a class="by" href="../" target="_blank" rel="noopener">우리 팀 홈페이지 만들기 · <strong>inninglog</strong> →</a></div>';
document.body.appendChild(ft);
document.addEventListener('click',function(e){var v=e.target.closest('.vid');if(v)toast('샘플 사이트라 영상은 재생되지 않아요. 실제 홈페이지에는 우리 팀 영상이 들어가요.')});

function ph(k,h,p,bg){return '<section class="ph"><div class="wrap"><small>'+k+'</small><h1>'+h+'</h1>'+(p?'<p>'+p+'</p>':'')+'</div>'+(bg?'<div class="bgw">'+bg+'</div>':'')+'</section>'}
var M=$('#app');

/* ---------- shared pieces ---------- */
function qualified(f){var g=B.games(f).length;return function(s){return s.PA>=g*2.2}}
function leaders(f,key,opt){opt=opt||{};var q=qualified(f);var rows=P.filter(function(p){return !opt.pit||p.pitcher}).map(function(p){var s=opt.pit?B.pitching(p.id,f):B.batting(p.id,f);return {p:p,s:s}}).filter(function(r){return opt.pit?(opt.minIP?r.s.IP>=opt.minIP:r.s.G>0):(opt.rate?q(r.s):r.s.G>0)});
 rows.sort(function(a,b){return opt.asc?a.s[key]-b.s[key]:b.s[key]-a.s[key]});return rows.slice(0,5)}
function top5(title,rows,key,fmt,sub,asc){if(!rows.length)return '<div class="card top5"><h3>'+title+'</h3><div class="empty">기록 없음</div></div>';var mx=asc?1:(rows[0].s[key]||1);var r1=rows[0].s[key];
 return '<div class="card top5"><h3>'+title+(sub?'<small>'+sub+'</small>':'')+'</h3><ol>'+rows.map(function(r,i){var v=r.s[key],rank=1+rows.filter(function(x){return asc?x.s[key]<v:x.s[key]>v}).length;var w=asc?(r1/(v||1))*100:(v/mx)*100;
  return '<li class="'+(rank===1?'t1':'')+'"><span>'+rank+'</span><b><a href="player.html?id='+r.p.id+'">'+r.p.name+'</a></b><em>'+fmt(v)+'</em><div class="bar"><i style="width:'+Math.max(4,Math.min(100,w))+'%"></i></div></li>'}).join('')+'</ol></div>'}
function gameRow(g){var won=g.result==='W';return '<button class="gm" data-g="'+g.id+'"><div class="d"><b>'+g.date.slice(5).replace('.','/')+'</b>'+g.year+'</div><div class="vs">'+(g.final?'🏆 ':'')+'vs '+g.opp+'<small>'+lg(g.league)+(g.final?' <span class="lgb" style="background:#F0482A;color:#fff">결승</span>':'')+'</small></div><div class="sc"><span class="wl '+g.result+'">'+(won?'승':'패')+'</span>'+g.us+'<em>:</em>'+g.them+'</div></button>'}
function boxScore(g){var tb=B.sumBat(g.bat);var m=g.bat.filter(function(l){return l.id===g.mvp})[0];
 var ls='<div class="scroll"><table class="lsc"><thead><tr><th>팀</th>'+[1,2,3,4,5,6,7].map(function(i){return '<th>'+i+'</th>'}).join('')+'<th>R</th><th>H</th></tr></thead><tbody>'+
  '<tr><td>레드폭스</td>'+g.ls.us.map(function(x){return '<td>'+x+'</td>'}).join('')+'<td class="t">'+g.us+'</td><td>'+tb.H+'</td></tr>'+
  '<tr><td>'+g.opp+'</td>'+g.ls.them.map(function(x){return '<td>'+x+'</td>'}).join('')+'<td class="t" style="background:#333">'+g.them+'</td><td>'+g.pit.reduce(function(s,p){return s+p.H},0)+'</td></tr></tbody></table></div>';
 var mv='<div class="mvp"><div><small>GAME MVP</small><br><b>'+B.byId[g.mvp].name+'</b></div><span>'+m.AB+'타수 '+m.H+'안타'+(m.HR?' '+m.HR+'홈런':'')+' '+m.RBI+'타점 '+m.R+'득점</span></div>';
 var bt='<div class="scroll"><table class="tbl"><thead><tr><th>타자</th><th>타수</th><th>안타</th><th>2루타</th><th>홈런</th><th>타점</th><th>득점</th><th>볼넷</th><th>삼진</th><th>도루</th></tr></thead><tbody>'+g.bat.map(function(l){return '<tr'+(l.id===g.mvp?' class="hl"':'')+'><td>'+pl(l.id)+'</td><td>'+l.AB+'</td><td>'+l.H+'</td><td>'+l.D+'</td><td>'+l.HR+'</td><td>'+l.RBI+'</td><td>'+l.R+'</td><td>'+l.BB+'</td><td>'+l.SO+'</td><td>'+l.SB+'</td></tr>'}).join('')+'</tbody><tfoot><tr><td>합계</td><td>'+tb.AB+'</td><td>'+tb.H+'</td><td>'+tb.D+'</td><td>'+tb.HR+'</td><td>'+tb.RBI+'</td><td>'+tb.R+'</td><td>'+tb.BB+'</td><td>'+tb.SO+'</td><td>'+tb.SB+'</td></tr></tfoot></table></div>';
 var pt='<div class="scroll" style="margin-top:14px"><table class="tbl"><thead><tr><th>투수</th><th>결과</th><th>이닝</th><th>피안타</th><th>실점</th><th>자책</th><th>볼넷</th><th>삼진</th></tr></thead><tbody>'+g.pit.map(function(l){return '<tr><td>'+pl(l.id)+'</td><td class="k">'+({W:'승',L:'패',S:'세이브'}[l.dec]||'-')+'</td><td>'+l.IP+'</td><td>'+l.H+'</td><td>'+l.R+'</td><td>'+l.ER+'</td><td>'+l.BB+'</td><td>'+l.SO+'</td></tr>'}).join('')+'</tbody></table></div>';
 var vd=(g.final||m.HR||m.H>=4)?'<div class="vid" style="margin-top:16px;max-width:520px"><span class="tg">HIGHLIGHT</span><span class="pb"></span><div class="cap"><b>'+B.byId[g.mvp].name+' '+(m.HR?'홈런':m.H+'안타')+' 하이라이트</b><span>0:'+(20+g.id%35)+'</span></div></div>':'';
 return ls+mv+bt+pt+vd}
function bindGames(root){$$('.gm',root).forEach(function(b){b.onclick=function(){var open=b.classList.contains('open');var nx=b.nextElementSibling;if(nx&&nx.classList.contains('box'))nx.remove();b.classList.toggle('open',!open);if(!open){var g=B.GAMES.filter(function(x){return x.id==b.dataset.g})[0];var d=document.createElement('div');d.className='box';d.innerHTML=boxScore(g);b.after(d)}}})}
function lineChart(pts,opt){opt=opt||{};var W=640,H=opt.h||240,pl0=44,pr=20,pt0=28,pb=34;if(!pts.length)return '';var vs=pts.map(function(p){return p.v}),mn=opt.min!=null?opt.min:Math.min.apply(0,vs),mx=opt.max!=null?opt.max:Math.max.apply(0,vs);if(mx===mn){mx+=1;mn-=1}
 var x=function(i){return pts.length===1?W/2:pl0+(W-pl0-pr)*i/(pts.length-1)},y=function(v){return pt0+(H-pt0-pb)*(1-(v-mn)/(mx-mn))};
 var grid=[0,.5,1].map(function(t){var v=mn+(mx-mn)*t;return '<line x1="'+pl0+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#262626"/><text x="'+(pl0-8)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="12" fill="#777">'+(opt.f?opt.f(v):Math.round(v))+'</text>'}).join('');
 var d=pts.map(function(p,i){return (i?'L':'M')+x(i)+' '+y(p.v)}).join(' ');
 var area='M'+x(0)+' '+(H-pb)+' '+pts.map(function(p,i){return 'L'+x(i)+' '+y(p.v)}).join(' ')+' L'+x(pts.length-1)+' '+(H-pb)+'Z';
 return '<div class="chart"><svg viewBox="0 0 '+W+' '+H+'"><defs><linearGradient id="lcg'+(opt.id||'')+'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F0482A" stop-opacity=".35"/><stop offset="1" stop-color="#F0482A" stop-opacity="0"/></linearGradient><linearGradient id="lcl'+(opt.id||'')+'" x1="0" x2="1"><stop offset="0" stop-color="#E32D26"/><stop offset="1" stop-color="#F7742C"/></linearGradient></defs>'+grid+'<path d="'+area+'" fill="url(#lcg'+(opt.id||'')+')"/><path d="'+d+'" fill="none" stroke="url(#lcl'+(opt.id||'')+')" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>'+
  pts.map(function(p,i){return '<circle cx="'+x(i)+'" cy="'+y(p.v)+'" r="5.5" fill="#0C0C0C" stroke="#F0482A" stroke-width="3"/>'+(opt.labels!==false?'<text x="'+x(i)+'" y="'+(y(p.v)-12)+'" text-anchor="middle" font-size="13" fill="#F5F5F5">'+(opt.f?opt.f(p.v):p.v)+'</text>':'')+'<text x="'+x(i)+'" y="'+(H-10)+'" text-anchor="middle" font-size="12" fill="#888">'+p.l+'</text>'}).join('')+'</svg></div>'}

/* ---------- pages ---------- */
var R={};
R.index=function(){
 var all=B.teamBatting(),seasons=Y.length,games=B.GAMES.length;
 var last5=B.GAMES.slice(-5).reverse();var fin=B.GAMES.filter(function(g){return g.final})[0];
 var sp='';for(var i=0;i<14;i++)sp+='<i style="left:'+(8+((i*37)%84))+'%;top:'+(10+((i*53)%78))+'%;animation-delay:'+(i*.4)+'s;transform:rotate('+(i*47)+'deg)"></i>';
 var lgs=leaguesIn(LAST);
 M.innerHTML='<section class="hx"><div class="bigw">RED FOXES</div><div class="spark">'+sp+'</div><div class="tl0">INCHEON BASEBALL CLUB<span>SINCE '+T.since+' · '+seasons+' SEASONS</span></div><div class="avail">'+LAST+' 시즌 종료 · '+rec.W+'승 '+rec.L+'패</div>'+
 '<div class="wrap"><div class="l"><span class="sc">We are</span><h1>RED FOXES<i>.</i></h1><div class="role">인천 사회인 야구팀<br>레드폭스 기록실</div><p class="lead">리그가 네 번 바뀌어도, 첫 경기부터 지금까지 '+n(games)+'경기의 기록이 모두 이어져 있어요.</p><a class="btn" href="players.html">선수 기록 보기 ↓</a><div class="loc">'+T.city.toUpperCase()+' · '+lgs.join(' + ')+'</div></div>'+
 '<div class="fox">'+FOX+'</div>'+
 '<div class="r"><div class="tg">'+T.slogan+'<br>레드폭스의 모든 기록.</div><div class="st"><b>'+seasons+'.</b><span>시즌 동안<br>쌓아온 기록</span></div><div class="st"><b>'+n(games)+'</b><span>창단 후<br>치른 경기</span></div><div class="st"><b>'+n(all.H)+'</b><span>팀 통산<br>안타</span></div></div></div></section>';
 var tb=B.teamBatting({year:LAST});
 var html='<main><div class="wrap">';
 html+='<section class="sec"><div class="sh"><h2><small>'+LAST+' SEASON</small>'+LAST+' 시즌 요약</h2><a class="more" href="records.html">기록 더 보기 →</a></div><div class="kpi"><div><b>'+rec.W+'<em>승</em> '+rec.L+'<em>패</em></b><span>시즌 전적 · 승률 '+a3(rec.W/rec.G)+'</span></div><div><b>'+a3(tb.AVG)+'</b><span>팀 타율</span></div><div><b>'+rec.RS+'</b><span>팀 득점 · 경기당 '+(rec.RS/rec.G).toFixed(1)+'</span></div><div><b>'+tb.HR+'</b><span>팀 홈런</span></div></div>';
 html+='<div class="grid g2" style="margin-top:12px">'+lgs.map(function(l){var r=B.teamRecord({year:LAST,league:l});return '<div class="card" style="display:flex;justify-content:space-between;align-items:center">'+lg(l)+'<b style="font:400 26px var(--en)">'+r.W+'승 '+r.L+'패</b></div>'}).join('')+'</div></section>';
 html+='<section class="sec"><div class="grid g64"><div><div class="sh"><h2><small>RECENT GAMES</small>최근 경기</h2><a class="more" href="games.html">전체 경기 →</a></div><div class="grid" id="rg">'+last5.map(gameRow).join('')+'</div></div>'+
  '<div><div class="sh"><h2><small>CHAMPION</small>'+fin.year+' 새벽 리그 우승</h2></div><div class="vid"><span class="tg">FINAL · '+fin.date+'</span><span class="pb"></span><div class="cap"><b>vs '+fin.opp+' '+fin.us+':'+fin.them+' 결승 하이라이트</b><span>2:14</span></div></div><a class="card" href="history.html" style="display:block;margin-top:12px"><b style="font-size:17px">창단 '+(fin.year-T.since+1)+'번째 시즌, 첫 우승 🏆</b><p style="margin:6px 0 0;color:var(--mut);font-size:14px;line-height:1.6">팀 히스토리에서 우승까지의 순간들을 확인해 보세요 →</p></a></div></div></section>';
 var f={year:LAST};
 html+='<section class="sec"><div class="sh"><h2><small>TOP 5</small>'+LAST+' 팀 내 순위</h2><a class="more" href="records.html">전체 순위 →</a></div><div class="grid g3">'+top5('타율',leaders(f,'AVG',{rate:1}),'AVG',a3,'규정타석')+top5('홈런',leaders(f,'HR'),'HR',String)+top5('도루',leaders(f,'SB'),'SB',String)+'</div></section>';
 html+='<section class="sec"><div class="grid g3"><a class="card dk" href="locker.html"><small style="font-weight:800;font-size:12px;letter-spacing:.2em;color:var(--sky)">LOCKER ROOM</small><h3 style="margin:8px 0 0;font-size:22px">선수 락커룸</h3><p style="color:#BDBDBD;font-size:14px;line-height:1.6">유니폼을 고르면 선수 소개가 나와요 →</p></a><a class="card dk" href="goals.html"><small style="font-weight:800;font-size:12px;letter-spacing:.2em;color:var(--sky)">GOALS</small><h3 style="margin:8px 0 0;font-size:22px">'+LAST+' 개인 목표</h3><p style="color:#BDBDBD;font-size:14px;line-height:1.6">시즌 전 세운 목표, 얼마나 이뤘을까요 →</p></a><a class="card dk" href="rival.html"><small style="font-weight:800;font-size:12px;letter-spacing:.2em;color:var(--sky)">RIVAL MATCH</small><h3 style="margin:8px 0 0;font-size:22px">팀원 1:1 대결</h3><p style="color:#BDBDBD;font-size:14px;line-height:1.6">시즌 내내 이어진 우리 팀 라이벌전 →</p></a></div></section>';
 html+='</div></main>';M.insertAdjacentHTML('beforeend',html);bindGames(M);
};

R.players=function(){
 var st={y:LAST,l:'',k:'AVG',pk:'ERA'};
 M.innerHTML=ph('PLAYERS','선수 기록실','시즌별, 리그별, 통산 기록을 한 화면에. 선수를 누르면 개인 기록 페이지로 이동해요.','PLAYERS')+'<main><div class="wrap"><div class="sec"><div class="tabs" id="yt"></div><div class="tabs" id="lt" style="margin-top:10px"></div></div><div class="sec card" style="padding:8px 14px"><div class="scroll" id="bt"></div></div><div class="sec"><div class="sh"><h2><small>PITCHERS</small>투수 기록</h2></div><div class="card" style="padding:8px 14px"><div class="scroll" id="pt"></div></div></div></div></main>';
 function draw(){
  $('#yt').innerHTML=['통산'].concat(Y.slice().reverse()).map(function(y){var v=y==='통산'?0:y;return '<button data-y="'+v+'" class="'+(st.y===v?'on':'')+'">'+(y==='통산'?'통산':y+' 시즌')+'</button>'}).join('');
  var ls=st.y?leaguesIn(st.y):[];
  $('#lt').innerHTML=ls.length>1?['전체 합산'].concat(ls).map(function(l){var v=l==='전체 합산'?'':l;return '<button data-l="'+v+'" class="'+(st.l===v?'on':'')+'">'+l+'</button>'}).join(''):(st.y?'<span class="lgb">'+ls[0]+'</span>':'<span class="lgb">'+leaguesAll()+'</span>');
  var f={year:st.y||0,league:st.l||0};
  var cols=[['AVG','타율'],['OBP','출루율'],['G','경기'],['PA','타석'],['AB','타수'],['H','안타'],['D','2루타'],['T','3루타'],['HR','홈런'],['RBI','타점'],['R','득점'],['BB','볼넷'],['SO','삼진'],['SB','도루'],['SLG','장타율'],['OPS','OPS']];
  var rows=P.map(function(p){return {p:p,s:B.batting(p.id,f)}}).filter(function(r){return r.s.G>0});
  rows.sort(function(a,b){return b.s[st.k]-a.s[st.k]});
  var t=B.teamBatting(f),rate={AVG:1,OBP:1,SLG:1,OPS:1};
  $('#bt').innerHTML='<table class="tbl"><thead><tr><th>선수</th>'+cols.map(function(c){return '<th class="s'+(st.k===c[0]?' on':'')+'" data-k="'+c[0]+'">'+c[1]+(st.k===c[0]?' ▾':'')+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+pl(r.p.id)+'</td>'+cols.map(function(c){return '<td>'+(rate[c[0]]?a3(r.s[c[0]]):r.s[c[0]])+'</td>'}).join('')+'</tr>'}).join('')+'</tbody><tfoot><tr><td>팀 합계</td>'+cols.map(function(c){return '<td>'+(c[0]==='G'?B.games(f).length:(rate[c[0]]?a3(t[c[0]]):t[c[0]]))+'</td>'}).join('')+'</tr></tfoot></table>';
  var pc=[['ERA','평균자책'],['G','경기'],['IP','이닝'],['W','승'],['L','패'],['S','세이브'],['SO','탈삼진'],['BB','볼넷'],['H','피안타'],['ER','자책'],['WHIP','WHIP']];
  var pr=P.filter(function(p){return p.pitcher}).map(function(p){return {p:p,s:B.pitching(p.id,f)}}).filter(function(r){return r.s.G>0});
  pr.sort(function(a,b){return (st.pk==='ERA'||st.pk==='WHIP')?a.s[st.pk]-b.s[st.pk]:b.s[st.pk]-a.s[st.pk]});
  $('#pt').innerHTML='<table class="tbl"><thead><tr><th>투수</th>'+pc.map(function(c){return '<th class="s'+(st.pk===c[0]?' on':'')+'" data-pk="'+c[0]+'">'+c[1]+(st.pk===c[0]?' ▾':'')+'</th>'}).join('')+'</tr></thead><tbody>'+pr.map(function(r){return '<tr><td>'+pl(r.p.id)+'</td>'+pc.map(function(c){var v=r.s[c[0]];return '<td>'+(c[0]==='ERA'||c[0]==='WHIP'?v.toFixed(2):v)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';
  $$('#yt button').forEach(function(b){b.onclick=function(){st.y=+b.dataset.y;st.l='';draw()}});
  $$('#lt button').forEach(function(b){b.onclick=function(){st.l=b.dataset.l;draw()}});
  $$('#bt th.s').forEach(function(b){b.onclick=function(){st.k=b.dataset.k;draw()}});
  $$('#pt th.s').forEach(function(b){b.onclick=function(){st.pk=b.dataset.pk;draw()}});
 }
 draw();
};
function leaguesAll(){var s=[];B.GAMES.forEach(function(g){if(s.indexOf(g.league)<0)s.push(g.league)});return s.length+'개 리그 합산 · '+s.join(' → ')}

function profile(p){var c=B.batting(p.id),yrs=Y.filter(function(y){return B.batting(p.id,{year:y}).G>0});
 // radar vs team (career, players with 60+ PA)
 var pool=P.map(function(x){return B.batting(x.id)}).filter(function(s){return s.PA>=60});
 function m(s){return {컨택:s.AVG,파워:s.AB?(s.SLG-s.AVG):0,선구안:s.PA?s.BB/s.PA:0,스피드:s.G?s.SB/s.G:0,해결사:s.G?s.RBI/s.G:0,득점력:s.G?s.R/s.G:0}}
 var me=m(c),mx={},mn={};Object.keys(me).forEach(function(k){var a=pool.map(function(s){return m(s)[k]});mx[k]=Math.max.apply(0,a);mn[k]=Math.min.apply(0,a)});
 var sc={};Object.keys(me).forEach(function(k){sc[k]=Math.max(.12,Math.min(1,(me[k]-mn[k])/((mx[k]-mn[k])||1)))});
 var order=Object.keys(sc).sort(function(a,b){return sc[b]-sc[a]});
 var TYPE={컨택:'교타자',파워:'거포',선구안:'눈야구 달인',스피드:'준족',해결사:'해결사',득점력:'찬스메이커'};
 return {c:c,yrs:yrs,sc:sc,top:order.slice(0,2),type:TYPE[order[0]]+(sc[order[1]]>.7?' · '+TYPE[order[1]]:'')}}
function radar(sc){var ks=Object.keys(sc),cx=150,cy=150,r=105;function pt(i,v){var a=-Math.PI/2+i*2*Math.PI/ks.length;return [cx+Math.cos(a)*r*v,cy+Math.sin(a)*r*v]}
 var rings=[.33,.66,1].map(function(t){return '<polygon points="'+ks.map(function(k,i){return pt(i,t).join(',')}).join(' ')+'" fill="none" stroke="#2E2E2E"/>'}).join('');
 var axes=ks.map(function(k,i){var e=pt(i,1),l=pt(i,1.22);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+e[0]+'" y2="'+e[1]+'" stroke="#2E2E2E"/><text x="'+l[0]+'" y="'+(l[1]+5)+'" text-anchor="middle" font-size="14" font-family="Pretendard Variable,Pretendard" font-weight="700" fill="#BDBDBD">'+k+'</text>'}).join('');
 return '<svg viewBox="0 0 300 300"><defs><linearGradient id="rdg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#F7742C" stop-opacity=".55"/><stop offset="1" stop-color="#E32D26" stop-opacity=".35"/></linearGradient></defs>'+rings+axes+'<polygon points="'+ks.map(function(k,i){return pt(i,sc[k]).join(',')}).join(' ')+'" fill="url(#rdg)" stroke="#F0482A" stroke-width="2.5"/>'+ks.map(function(k,i){var q=pt(i,sc[k]);return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="4" fill="#F0482A"/>'}).join('')+'</svg>'}
function goalsFor(p){var prev=B.batting(p.id,{year:LAST-1}),cur=B.batting(p.id,{year:LAST}),car=B.batting(p.id);if(!cur.G)return null;var base=prev.G?prev:car;var gp=B.games({year:LAST}).length;
 var tAvg=Math.min(.42,Math.ceil(((base.AVG||.25)+.015)*100)/100),tH=Math.max(10,Math.round((base.G?base.H/base.G:1)*gp*1.05/5)*5),tHR=Math.max(1,Math.round((base.G?base.HR/base.G:0)*gp*1.1)),tSB=Math.max(2,Math.round((base.G?base.SB/base.G:0)*gp*1.1)),tG=Math.round(gp*.8);
 var g=[['타율 '+a3(tAvg),cur.AVG,tAvg,a3],['안타 '+tH+'개',cur.H,tH,String],['홈런 '+tHR+'개',cur.HR,tHR,String],['도루 '+tSB+'개',cur.SB,tSB,String],['출전 '+tG+'경기',cur.G,tG,String]];
 return g.map(function(x){return {label:x[0],v:x[1],t:x[2],f:x[3],pct:Math.min(1,x[1]/x[2]),done:x[1]>=x[2]}})}
function ring(p){var r=26,c=2*Math.PI*r;return '<svg class="ring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="'+r+'" fill="none" stroke="#262626" stroke-width="7"/><circle cx="32" cy="32" r="'+r+'" fill="none" stroke="#F0482A" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+(c*p)+' '+c+'" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="15" font-family="Anton" fill="#F5F5F5">'+Math.round(p*100)+'%</text></svg>'}

/* ---------- spray (타구 방향) ---------- */
var SP={HX:300,HY:520,F:400,NS:'http://www.w3.org/2000/svg'};
function spP(a,d){var g=(a-90)*Math.PI/180;return [SP.HX+Math.cos(g)*d,SP.HY+Math.sin(g)*d]}
function spW(a1,a2,r1,r2){var p1=spP(a1,r1),p2=spP(a1,r2),p3=spP(a2,r2),p4=spP(a2,r1);return 'M'+p1+' L'+p2+' A'+r2+','+r2+' 0 0,1 '+p3+' L'+p4+(r1>0?' A'+r1+','+r1+' 0 0,0 '+p1:'')+' Z'}
function spArc(r){return 'M'+spP(-45,r)+' A'+r+','+r+' 0 0,1 '+spP(45,r)}
/* spots for a left-handed hitter (pull = right side); mirrored for right-handed */
var SPOTS=[['P','투수',0,92],['C','포수',0,-34],['3B','3루수',-38,142],['SS','유격수',-15,192],['2B','2루수',15,192],['1B','1루수',38,142],['LF','좌익수',-31,300],['LC','좌중간',-15,348],['CF','중견수',0,318],['RC','우중간',15,348],['RF','우익수',31,300]];
var SPO={P:4,C:1.5,'3B':6,SS:11,'2B':15,'1B':10,LF:9,LC:3,CF:16,RC:7,RF:17},SPH={P:1,C:0,'3B':2,SS:4,'2B':5,'1B':2,LF:7,LC:6,CF:9,RC:8,RF:11};
var MIR={'3B':'1B','1B':'3B',SS:'2B','2B':'SS',LF:'RF',RF:'LF',LC:'RC',RC:'LC',P:'P',C:'C',CF:'CF'};
function spSeed(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return function(){h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return ((h^=h>>>16)>>>0)/4294967296}}
function spSplit(n,w){var keys=Object.keys(w),t=keys.reduce(function(a,k){return a+w[k]},0),o={},rem=[],u=0;keys.forEach(function(k){var x=t?n*w[k]/t:0;o[k]=Math.floor(x);u+=o[k];rem.push([k,x-o[k]])});rem.sort(function(a,b){return b[1]-a[1]});for(var i=0;u<n&&i<rem.length;i++,u++)o[rem[i][0]]++;return o}
function spYear(p,y){var s=B.batting(p.id,{year:y}),r=spSeed(p.id+y),L=p.bt.indexOf('좌타')>=0,wo={},wh={};
 SPOTS.forEach(function(q){var k=L?q[0]:MIR[q[0]],j=.7+r()*.6;wo[q[0]]=SPO[k]*j;wh[q[0]]=SPH[k]*(.7+r()*.6)});
 var nh=s.H-s.HR,no=Math.max(0,s.AB-s.SO-s.H),ho=spSplit(nh,wh),oo=spSplit(no,wo),pull=Math.round(s.HR*.7);
 return {so:s.SO,hr:[pull,s.HR-pull],hit:ho,out:oo,L:L}}
function spData(p,key){var ys=key==='all'||key==='hit'?Y.filter(function(y){return B.batting(p.id,{year:y}).G>0}):[+key],d={so:0,hr:[0,0],hit:{},out:{},L:p.bt.indexOf('좌타')>=0};
 SPOTS.forEach(function(q){d.hit[q[0]]=0;d.out[q[0]]=0});
 ys.forEach(function(y){var e=spYear(p,y);d.so+=e.so;d.hr[0]+=e.hr[0];d.hr[1]+=e.hr[1];SPOTS.forEach(function(q){d.hit[q[0]]+=e.hit[q[0]];d.out[q[0]]+=e.out[q[0]]})});
 var hitOnly=key==='hit',list=SPOTS.map(function(q){return {k:q[0],name:q[1],a:q[2],d:q[3],n:d.hit[q[0]]+(hitOnly?0:d.out[q[0]])}});
 var ha=d.L?[30,14]:[-30,-14];list.push({k:'HR1',name:'홈런',a:ha[0],d:SP.F+34,n:d.hr[0],hr:1});list.push({k:'HR2',name:'홈런',a:ha[1],d:SP.F+34,n:d.hr[1],hr:1});
 if(!hitOnly)list.push({k:'K',name:'삼진',n:d.so});return list.filter(function(x){return x.n>0})}
function spField(){var b1=spP(45,112),b2=spP(0,158),b3=spP(-45,112),md=spP(0,92),c='#7FB4D9',o='<rect x="0" y="28" width="600" height="582" fill="#0D1A24"/>';
 for(var x=0;x<=600;x+=30)o+='<line x1="'+x+'" y1="28" x2="'+x+'" y2="610" stroke="'+c+'" stroke-opacity=".07"/>';for(var y=40;y<=610;y+=30)o+='<line x1="0" y1="'+y+'" x2="600" y2="'+y+'" stroke="'+c+'" stroke-opacity=".07"/>';
 o+='<path d="'+spW(-45,45,0,SP.F)+'" fill="'+c+'" fill-opacity=".05"/><path d="'+spArc(178)+'" fill="none" stroke="'+c+'" stroke-opacity=".6" stroke-width="1.2"/>'+
  '<path d="'+spArc(260)+'" fill="none" stroke="'+c+'" stroke-opacity=".25" stroke-dasharray="4 6"/><path d="'+spArc(330)+'" fill="none" stroke="'+c+'" stroke-opacity=".25" stroke-dasharray="4 6"/>'+
  '<path d="M'+SP.HX+','+SP.HY+' L'+b1+' L'+b2+' L'+b3+' Z" fill="none" stroke="'+c+'" stroke-opacity=".7" stroke-width="1.2"/><circle cx="'+md[0]+'" cy="'+md[1]+'" r="13" fill="none" stroke="'+c+'" stroke-opacity=".6"/>'+
  [-45,45].map(function(a){var f=spP(a,SP.F+22);return '<line x1="'+SP.HX+'" y1="'+SP.HY+'" x2="'+f[0]+'" y2="'+f[1]+'" stroke="'+c+'" stroke-width="1.4"/>'}).join('')+
  '<path d="'+spArc(SP.F)+'" fill="none" stroke="'+c+'" stroke-width="2.4"/>'+
  '<text x="150" y="440" font-size="11" font-weight="800" fill="'+c+'" fill-opacity=".5" transform="rotate(-45 150 440)">INFIELD</text><text x="512" y="278" font-size="11" font-weight="800" fill="'+c+'" fill-opacity=".5" transform="rotate(45 512 278)">OUTFIELD</text>'+
  [b1,b2,b3].map(function(p){return '<rect x="'+(p[0]-5)+'" y="'+(p[1]-5)+'" width="10" height="10" fill="'+c+'" transform="rotate(45 '+p[0]+' '+p[1]+')"/>'}).join('')+
  '<circle cx="'+SP.HX+'" cy="'+SP.HY+'" r="6" fill="#fff"/>';return o}
function spraySec(p){var ys=Y.filter(function(y){return B.batting(p.id,{year:y}).G>0});
 return '<section class="sec" id="spray"><div class="sh"><h2><small>SPRAY CHART</small>타구 방향</h2></div><div class="card sp-card"><div class="sp-fd"><svg viewBox="0 28 600 582" aria-label="타구 방향 그림"><g class="sp-f">'+spField()+'</g><g class="sp-t"></g><g class="sp-l"></g><g class="sp-b"></g></svg></div>'+
 '<div class="sp-side"><div class="seg sp-seg"><button class="on" data-k="all">통산</button>'+ys.slice().reverse().map(function(y){return '<button data-k="'+y+'">'+y+'</button>'}).join('')+'<button data-k="hit">안타만</button><button class="sp-re">다시 보기</button></div>'+
 '<div class="sp-kp"><div><b class="k1">0%</b><span>내야 타구</span></div><div><b class="k2">0%</b><span>외야 타구</span></div><div class="kk"><b class="k4">0%</b><span>삼진</span></div><div class="o"><b class="k3">-</b><span>최다 방향</span></div></div><div class="sp-ls"></div>'+
 '<p class="sp-note">비율은 타구와 삼진을 합친 숫자 기준이에요. 정확히 떨어진 지점이 아니라, 경기 기록에 적힌 방향과 수비수(유땅·중안·우중2 등) 기준으로 모아서 보여줘요.</p></div></div></section>'}
function sprayInit(p){var root=$('#spray');if(!root)return;var svg=$('svg',root),gT=$('.sp-t',root),gL=$('.sp-l',root),gB=$('.sp-b',root),mode='all',raf=0,IN=['P','C','3B','SS','2B','1B'];
 function el(n,a,par){var e=document.createElementNS(SP.NS,n);for(var k in a)e.setAttribute(k,a[k]);par.appendChild(e);return e}
 function pos(s){return s.k==='C'?[SP.HX,SP.HY+34]:s.k==='K'?[SP.HX,SP.HY-6]:spP(s.a,s.d)}
 var KP=[168,552],MD=spP(0,92),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function play(){cancelAnimationFrame(raf);[gT,gL,gB].forEach(function(g){g.innerHTML=''});
  var list=spData(p,mode),tot=list.reduce(function(a,s){return a+s.n},0);['.k1','.k2','.k4'].forEach(function(k){$(k,root).textContent='0%'});$('.k3',root).textContent='-';$('.sp-ls',root).innerHTML='';
  if(!tot){$('.sp-ls',root).innerHTML='<div class="empty">기록 없음</div>';return}
  var mx=Math.max.apply(null,list.filter(function(s){return s.k!=='K'}).map(function(s){return s.n}));
  var balls=list.map(function(s,i){var e=pos(s),K=s.k==='K',st=K?MD:[SP.HX,SP.HY],dist=Math.hypot(e[0]-SP.HX,e[1]-SP.HY),ground=IN.indexOf(s.k)>=0&&s.k!=='C',pct=s.n/tot,top=s.n===mx&&!K;
   return {s:s,e:e,st:st,K:K,ground:ground,pct:pct,top:top,h:K?8:ground?0:s.k==='C'?70:dist*.42,dur:reduce?1:K?520:ground?650+dist*1.6:900+dist*1.9,delay:reduce?0:K?300:i*55,
    tr:el('line',{x1:SP.HX,y1:SP.HY,x2:SP.HX,y2:SP.HY,stroke:top?'url(#spg)':'#FF6A2B','stroke-width':2+pct*60,'stroke-linecap':'round',opacity:K?0:top?.55:.18+pct*1.6},gT),
    sh:el('ellipse',{cx:SP.HX,cy:SP.HY,rx:5,ry:3,fill:'#000',opacity:.5},gB),b:el('circle',{cx:SP.HX,cy:SP.HY,r:5.5,fill:'#fff'},gB),done:false}});
  var t0=performance.now();
  function frame(now){var alive=0;balls.forEach(function(o){var t=(now-t0-o.delay)/o.dur;if(t<0){alive++;return}if(t>=1){if(!o.done){o.done=true;land(o,list)}return}alive++;
    var k=o.ground?1-Math.pow(1-t,2.2):t,x=o.st[0]+(o.e[0]-o.st[0])*k,y=o.st[1]+(o.e[1]-o.st[1])*k,lift=o.ground?Math.abs(Math.sin(t*Math.PI*3))*6*(1-t):o.h*4*t*(1-t);
    o.sh.setAttribute('cx',x);o.sh.setAttribute('cy',y);o.b.setAttribute('cx',x);o.b.setAttribute('cy',y-lift);o.b.setAttribute('r',5.5+lift/38);o.tr.setAttribute('x2',x);o.tr.setAttribute('y2',y)});
   if(alive)raf=requestAnimationFrame(frame);else finish(list,tot,mx)}
  raf=requestAnimationFrame(frame)}
 function pop(g,x,y,big){if(reduce)return;g.style.transformOrigin=x+'px '+y+'px';g.style.transformBox='view-box';g.animate(big?[{transform:'scale(1.8) rotate(-8deg)',opacity:0},{transform:'scale(.95)',opacity:1,offset:.7},{transform:'scale(1)'}]:[{transform:'scale(.2)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'scale(1)'}],{duration:400,easing:'ease-out'})}
 function grp(x,y){var sc=svg.clientWidth&&svg.clientWidth<460?1.35:1,w=el('g',{transform:'translate('+x+' '+y+') scale('+sc+') translate('+(-x)+' '+(-y)+')'},gL);return el('g',{},w)}
 function land(o){o.b.remove();o.sh.remove();o.tr.setAttribute('x2',o.e[0]);o.tr.setAttribute('y2',o.e[1]);var g;
  if(o.K){var x=KP[0],y=KP[1];g=grp(x,y);el('rect',{x:x-46,y:y-22,width:92,height:44,rx:12,fill:'#2A0E0C',stroke:'#E32D26','stroke-width':1.5},g);
   el('text',{x:x-26,y:y+11,'text-anchor':'middle',style:'font-family:Anton,sans-serif','font-size':30,fill:'#FF5A4E'},g).textContent='K';
   el('text',{x:x+14,y:y+3,'text-anchor':'middle',style:'font-family:Anton,sans-serif','font-size':18,fill:'#fff'},g).textContent=Math.round(o.pct*100)+'%';
   el('text',{x:x+14,y:y+16,'text-anchor':'middle','font-size':10,'font-weight':800,fill:'#FFB4AC'},g).textContent='삼진 '+o.s.n+'개';pop(g,x,y,1);return}
  var x=o.e[0],y=o.e[1],hr=!!o.s.hr,w=hr?54:62,h=hr?36:42;
  if(!reduce){var rp=el('circle',{cx:x,cy:y,r:4,fill:'none',stroke:hr?'#FFD45C':'#FF6A2B','stroke-width':2},gL);rp.animate([{r:4,opacity:1},{r:30,opacity:0}],{duration:600,easing:'ease-out'}).onfinish=function(){rp.remove()}}
  g=grp(x,y);el('rect',{x:x-w/2,y:y-h/2,width:w,height:h,rx:11,fill:hr?'#FFD45C':o.top?'url(#spg)':'#0C0C0Cee',stroke:hr||o.top?'none':'#FF6A2B','stroke-opacity':Math.min(1,.25+o.pct*4),'stroke-width':1.5},g);
  el('text',{x:x,y:y+(hr?0:2),'text-anchor':'middle',style:'font-family:Anton,sans-serif','font-size':hr?15:o.top?20:Math.round(15+o.pct*25),fill:hr?'#141414':'#fff'},g).textContent=hr?o.s.n+'개':Math.round(o.pct*100)+'%';
  el('text',{x:x,y:y+(hr?13:15),'text-anchor':'middle','font-size':10,'font-weight':800,fill:hr?'#141414':o.top?'#fff':'#BDBDBD'},g).textContent=o.s.name;pop(g,x,y)}
 function count(k,v){var e=$(k,root),s=performance.now();(function f(n){var q=reduce?1:Math.min(1,(n-s)/700);e.textContent=Math.round(v*(1-Math.pow(1-q,3)))+'%';if(q<1)requestAnimationFrame(f)})(s)}
 function finish(list,tot,mx){var sum=function(fn){return list.filter(fn).reduce(function(a,s){return a+s.n},0)},inf=sum(function(s){return IN.indexOf(s.k)>=0}),kn=sum(function(s){return s.k==='K'});
  var a=Math.round(inf/tot*100),k=Math.round(kn/tot*100);count('.k1',a);count('.k4',k);count('.k2',100-a-k);
  var tp=list.filter(function(s){return s.n===mx&&s.k!=='K'})[0];$('.k3',root).textContent=tp.name+' '+Math.round(mx/tot*100)+'%';
  var ls=$('.sp-ls',root),srt=list.filter(function(s){return !s.hr&&s.k!=='K'}).sort(function(a,b){return b.n-a.n}).slice(0,5);
  ls.innerHTML=srt.map(function(s){return '<div class="li'+(s.n===mx?' top':'')+'"><span>'+s.name+'</span><i><em data-w="'+(s.n/mx*100)+'"></em></i><b>'+Math.round(s.n/tot*100)+'%</b></div>'}).join('');
  $$('.li',ls).forEach(function(r,i){setTimeout(function(){r.classList.add('show');$('em',r).style.width=$('em',r).dataset.w+'%'},reduce?0:i*90)})}
 var d=el('defs',{},svg),gr=el('linearGradient',{id:'spg',x1:0,y1:0,x2:1,y2:0},d);el('stop',{offset:0,'stop-color':'#E32D26'},gr);el('stop',{offset:1,'stop-color':'#F7742C'},gr);
 $('.sp-seg',root).addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.k){mode=b.dataset.k;$$('[data-k]',this).forEach(function(x){x.classList.toggle('on',x===b)})}play()});
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();play()}},{threshold:.35});io.observe(svg)}else play();
}
/* sample: a player who also plays for a second (fictional) team that uses inninglog */
var TWO={taehyun:{team:'선데이베어스',league:'일요 리그',since:2024,seasons:{
 2024:{G:12,PA:46,AB:40,H:13,D:3,T:0,HR:3,BB:5,SO:9,R:9,RBI:12,SB:1},
 2025:{G:15,PA:58,AB:50,H:17,D:4,T:0,HR:4,BB:7,SO:11,R:11,RBI:15,SB:0},
 2026:{G:9,PA:35,AB:30,H:11,D:2,T:0,HR:2,BB:4,SO:6,R:6,RBI:9,SB:1}}}};
R.player=function(){
 var id=new URLSearchParams(location.search).get('id')||'jun',p=B.byId[id]||P[0];document.title=p.name+' · 레드폭스 기록실';
 var pr=profile(p),c=pr.c;var idx=P.indexOf(p),prev=P[(idx-1+P.length)%P.length],next=P[(idx+1)%P.length];
 var html='<section class="ph"><div class="wrap"><div class="pf"><div class="no">'+p.no+'</div><div><small>'+p.en+' · '+p.pos+'</small><h1>'+p.name+'</h1><div class="meta"><span>'+p.pos+'</span><span>'+p.bt+'</span><span>'+p.joined+(p.joined===T.since?' 창단 멤버':' 입단')+'</span><span>'+pr.yrs.length+'시즌</span>'+(TWO[p.id]?'<span class="tt-b">2팀 활동 · '+TWO[p.id].team+'</span>':'')+'</div><q>"'+esc(p.quote)+'"</q><button class="btn" type="button" style="margin-top:18px" onclick="rfOpenCard(\''+p.id+'\')">선수 카드 보기</button></div><div class="big"><b>'+a3(c.AVG)+'</b><span>통산 타율 · '+c.G+'경기</span></div></div></div><div class="bgw">'+p.en+'</div></section><main><div class="wrap">';
 html+='<section class="sec"><div class="kpi k6"><div><b>'+c.G+'</b><span>통산 경기</span></div><div><b>'+c.H+'</b><span>통산 안타</span></div><div><b>'+c.HR+'</b><span>통산 홈런</span></div><div><b>'+c.RBI+'</b><span>통산 타점</span></div><div><b>'+c.SB+'</b><span>통산 도루</span></div><div><b>'+a3(c.OPS)+'</b><span>통산 OPS</span></div></div></section>';
 // two-team combined record (sample: one player also plays for another inninglog team)
 var TT=TWO[p.id];if(TT){var mine=function(y){return B.batting(p.id,y?{year:y}:{})},fin=function(s){s.AVG=s.AB?s.H/s.AB:0;s.OBP=s.PA?(s.H+s.BB)/s.PA:0;var TB=s.H+s.D+2*s.T+3*s.HR;s.SLG=s.AB?TB/s.AB:0;s.OPS=s.OBP+s.SLG;return s},
  add=function(a,b){var o={};['G','PA','AB','H','D','T','HR','BB','SO','R','RBI','SB'].forEach(function(k){o[k]=(a?a[k]:0)+(b?b[k]:0)});return fin(o)},
  oy=Object.keys(TT.seasons).map(Number),oc=oy.reduce(function(acc,y){return add(acc,TT.seasons[y])},null),tot=add(c,oc),
  box=function(cls,head,s){return '<div class="tt-c'+cls+'"><small>'+head+'</small><b>'+a3(s.AVG)+'<em>타율</em></b><div class="tt-m"><span><i>'+s.G+'</i>경기</span><span><i>'+s.H+'</i>안타</span><span><i>'+s.HR+'</i>홈런</span><span><i>'+s.RBI+'</i>타점</span><span><i>'+a3(s.OPS)+'</i>OPS</span></div></div>'},
  tr=function(y,team,s,hl){return '<tr'+(hl?' class="hl"':'')+'><td class="k">'+y+'</td><td class="l">'+team+'</td><td>'+s.G+'</td><td>'+a3(s.AVG)+'</td><td>'+s.H+'</td><td>'+s.HR+'</td><td>'+s.RBI+'</td><td>'+a3(s.OPS)+'</td></tr>'},trs='';
  pr.yrs.concat(oy.filter(function(y){return pr.yrs.indexOf(y)<0})).sort().forEach(function(y){var a=mine(y),o=TT.seasons[y]?fin(add(TT.seasons[y])):null;if(a.G)trs+=tr(y,T.name,a);if(o)trs+=tr(y,TT.team,o);if(a.G&&o)trs+=tr(y,'<b style="font-family:var(--kr)">두 팀 합산</b>',add(a,o),1)});
  html+='<section class="sec tt"><div class="sh"><h2><small>TWO TEAMS</small>두 팀 통합 기록</h2><span class="lgb">선수 본인 동의 후 공개</span></div><p class="tt-lead">'+p.name+' 선수는 <b>'+T.name+'</b>와 <b>'+TT.team+'</b>, 두 팀에서 뛰어요. 두 팀 모두 이닝로그를 쓰고 있어서, 각 팀 경기 기록이 올라오면 여기서 자동으로 합쳐져요.</p><div class="tt-g">'+box('',T.name+' · '+T.since+'~',c)+'<div class="tt-op">+</div>'+box('',TT.team+' · '+TT.league+' · '+TT.since+'~',fin(oc))+'<div class="tt-op">=</div>'+box(' on','두 팀 통산 합계',tot)+'</div><div class="card" style="padding:8px 14px;margin-top:14px"><div class="scroll"><table class="tbl"><thead><tr><th>시즌</th><th class="l">팀</th><th>경기</th><th>타율</th><th>안타</th><th>홈런</th><th>타점</th><th>OPS</th></tr></thead><tbody>'+trs+'</tbody><tfoot><tr><td>통산</td><td class="l">두 팀 합계</td><td>'+tot.G+'</td><td>'+a3(tot.AVG)+'</td><td>'+tot.H+'</td><td>'+tot.HR+'</td><td>'+tot.RBI+'</td><td>'+a3(tot.OPS)+'</td></tr></tfoot></table></div></div></section>'}
 // league moves
 var steps=B.leaguesOf(p.id),cum=0;
 html+='<section class="sec"><div class="sh"><h2><small>LEAGUE HISTORY</small>리그가 바뀌어도 기록은 이어서</h2></div><div class="mv">'+steps.map(function(s,i){var b=B.batting(p.id,{year:s.year,league:s.league});cum+=b.H;return (i?'<div class="ar">→</div>':'')+'<div class="st'+(i===steps.length-1?' on':'')+'"><small>'+s.year+'</small><b>'+s.league+'</b><em>'+b.H+'안타 · 누적 <strong>'+cum+'</strong>안타</em></div>'}).join('')+'</div></section>';
 // season table
 var rows='';pr.yrs.forEach(function(y){var ls=leaguesIn(y).filter(function(l){return B.batting(p.id,{year:y,league:l}).G>0});ls.forEach(function(l){var s=B.batting(p.id,{year:y,league:l});rows+='<tr><td class="k">'+y+'</td><td class="l">'+lg(l)+'</td><td>'+a3(s.AVG)+'</td><td>'+a3(s.OBP)+'</td><td>'+s.G+'</td><td>'+s.AB+'</td><td>'+s.H+'</td><td>'+s.D+'</td><td>'+s.HR+'</td><td>'+s.RBI+'</td><td>'+s.R+'</td><td>'+s.BB+'</td><td>'+s.SB+'</td><td>'+a3(s.OPS)+'</td></tr>'});
  if(ls.length>1){var s=B.batting(p.id,{year:y});rows+='<tr class="hl"><td class="k">'+y+'</td><td class="l"><b style="font-family:var(--kr)">리그 합산</b></td><td>'+a3(s.AVG)+'</td><td>'+a3(s.OBP)+'</td><td>'+s.G+'</td><td>'+s.AB+'</td><td>'+s.H+'</td><td>'+s.D+'</td><td>'+s.HR+'</td><td>'+s.RBI+'</td><td>'+s.R+'</td><td>'+s.BB+'</td><td>'+s.SB+'</td><td>'+a3(s.OPS)+'</td></tr>'}});
 html+='<section class="sec"><div class="sh"><h2><small>SEASONS</small>시즌별 · 리그별 기록</h2></div><div class="card" style="padding:8px 14px"><div class="scroll"><table class="tbl"><thead><tr><th>시즌</th><th class="l">리그</th><th>타율</th><th>출루율</th><th>경기</th><th>타수</th><th>안타</th><th>2루타</th><th>홈런</th><th>타점</th><th>득점</th><th>볼넷</th><th>도루</th><th>OPS</th></tr></thead><tbody>'+rows+'</tbody><tfoot><tr><td>통산</td><td class="l"></td><td>'+a3(c.AVG)+'</td><td>'+a3(c.OBP)+'</td><td>'+c.G+'</td><td>'+c.AB+'</td><td>'+c.H+'</td><td>'+c.D+'</td><td>'+c.HR+'</td><td>'+c.RBI+'</td><td>'+c.R+'</td><td>'+c.BB+'</td><td>'+c.SB+'</td><td>'+a3(c.OPS)+'</td></tr></tfoot></table></div></div></section>';
 html+=spraySec(p);
 if(p.pitcher){var pc=B.pitching(p.id);html+='<section class="sec"><div class="sh"><h2><small>PITCHING</small>투수 기록</h2></div><div class="card" style="padding:8px 14px"><div class="scroll"><table class="tbl"><thead><tr><th>시즌</th><th>평균자책</th><th>경기</th><th>이닝</th><th>승</th><th>패</th><th>세이브</th><th>탈삼진</th><th>WHIP</th></tr></thead><tbody>'+pr.yrs.concat(Y.filter(function(y){return pr.yrs.indexOf(y)<0&&B.pitching(p.id,{year:y}).G})).sort().map(function(y){var s=B.pitching(p.id,{year:y});return s.G?'<tr><td class="k">'+y+'</td><td>'+s.ERA.toFixed(2)+'</td><td>'+s.G+'</td><td>'+s.IP+'</td><td>'+s.W+'</td><td>'+s.L+'</td><td>'+s.S+'</td><td>'+s.SO+'</td><td>'+s.WHIP.toFixed(2)+'</td></tr>':''}).join('')+'</tbody><tfoot><tr><td>통산</td><td>'+pc.ERA.toFixed(2)+'</td><td>'+pc.G+'</td><td>'+pc.IP+'</td><td>'+pc.W+'</td><td>'+pc.L+'</td><td>'+pc.S+'</td><td>'+pc.SO+'</td><td>'+pc.WHIP.toFixed(2)+'</td></tr></tfoot></table></div></div></section>'}
 // charts + radar
 var ap=pr.yrs.map(function(y){return {l:"'"+String(y).slice(2),v:B.batting(p.id,{year:y}).AVG}});
 var hp=pr.yrs.map(function(y){return {l:"'"+String(y).slice(2),v:B.batting(p.id,{year:y}).H}});
 html+='<section class="sec grid g2"><div class="card"><div class="sh"><h2><small>GROWTH</small>연도별 타율</h2></div>'+lineChart(ap,{f:a3,id:'a'})+'</div><div class="card"><div class="sh"><h2><small>TYPE</small>선수 유형</h2></div><div class="rad">'+radar(pr.sc)+'<div class="ty"><small>통산 기록으로 본 유형</small><b>'+pr.type+'</b><p>팀 동료들과 비교해 가장 강한 능력은 <strong style="color:#fff">'+pr.top[0]+'</strong>, 다음은 <strong style="color:#fff">'+pr.top[1]+'</strong>이에요. 기록이 쌓일수록 그래프도 함께 바뀌어요.</p></div></div></div></section>';
 html+='<section class="sec card"><div class="sh"><h2><small>HITS</small>연도별 안타</h2></div>'+lineChart(hp,{id:'h',min:0})+'</section>';
 // career highs
 var lines=B.batLines(p.id),bestAvgY=pr.yrs.filter(function(y){return B.batting(p.id,{year:y}).AB>=30}).sort(function(a,b){return B.batting(p.id,{year:b}).AVG-B.batting(p.id,{year:a}).AVG})[0]||pr.yrs[0];
 var bestHY=pr.yrs.slice().sort(function(a,b){return B.batting(p.id,{year:b}).H-B.batting(p.id,{year:a}).H})[0];
 var bg=lines.slice().sort(function(a,b){return (b.H*10+b.RBI)-(a.H*10+a.RBI)})[0];
 var streak=0,bs=0;lines.forEach(function(l){if(l.H>0){streak++;bs=Math.max(bs,streak)}else streak=0});
 html+='<section class="sec"><div class="sh"><h2><small>CAREER HIGH</small>커리어 하이</h2></div><div class="hi"><div><b>'+a3(B.batting(p.id,{year:bestAvgY}).AVG)+'</b><span>시즌 최고 타율</span><small>'+bestAvgY+'</small></div><div><b>'+B.batting(p.id,{year:bestHY}).H+'</b><span>시즌 최다 안타</span><small>'+bestHY+'</small></div><div><b>'+(bg?bg.H:0)+'안타</b><span>한 경기 최다 안타</span><small>'+(bg?bg.game.date+' vs '+bg.game.opp:'')+'</small></div><div><b>'+bs+'경기</b><span>최장 연속 안타</span><small>통산 기준</small></div></div></section>';
 var gl=goalsFor(p);if(gl){var done=gl.filter(function(x){return x.done}).length;html+='<section class="sec card"><div class="gp">'+ring(done/gl.length)+'<div><b>'+LAST+' 시즌 목표 '+done+' / '+gl.length+' 달성</b><small>시즌 전에 정한 목표 · 경기 기록이 올라올 때마다 자동 업데이트</small></div></div>'+gl.map(function(x){return '<div class="goal'+(x.done?' done':'')+'"><b>'+x.label+'</b><em>'+x.f(x.v)+' <small>/ '+x.f(x.t)+'</small></em><div class="gbar"><i style="width:'+(x.pct*100)+'%"></i></div></div>'}).join('')+'</section>'}
 var rl=lines.slice(-10).reverse();
 html+='<section class="sec"><div class="sh"><h2><small>GAME LOG</small>최근 10경기</h2><a class="more" href="games.html">전체 경기 →</a></div><div class="card" style="padding:8px 14px"><div class="scroll"><table class="tbl"><thead><tr><th>날짜</th><th class="l">상대</th><th class="l">리그</th><th>결과</th><th>타수</th><th>안타</th><th>홈런</th><th>타점</th><th>득점</th><th>도루</th></tr></thead><tbody>'+rl.map(function(l){var g=l.game;return '<tr><td>'+g.date+'</td><td class="l k">'+g.opp+'</td><td class="l">'+lg(g.league)+'</td><td class="k">'+(g.result==='W'?'승':'패')+' '+g.us+':'+g.them+'</td><td>'+l.AB+'</td><td>'+l.H+'</td><td>'+l.HR+'</td><td>'+l.RBI+'</td><td>'+l.R+'</td><td>'+l.SB+'</td></tr>'}).join('')+'</tbody></table></div></div></section>';
 html+='<section class="sec" style="display:flex;justify-content:space-between;gap:10px"><a class="btn ln" href="player.html?id='+prev.id+'">← '+prev.no+' '+prev.name+'</a><a class="btn ln" href="player.html?id='+next.id+'">'+next.no+' '+next.name+' →</a></section>';
 M.innerHTML=html+'</div></main>';sprayInit(p);
};

R.records=function(){
 var st={y:LAST};
 M.innerHTML=ph('RECORDS','팀 내 순위','타율, 안타, 홈런, 타점, 도루, 평균자책까지. 경기 기록이 올라오면 순위도 바로 바뀌어요.','TOP 5')+'<main><div class="wrap"><div class="sec"><div class="tabs" id="yt"></div></div><div class="sec" id="bd"></div><div class="sec"><div class="sh"><h2><small>TEAM</small>시즌별 팀 성적</h2></div><div class="card" style="padding:8px 14px"><div class="scroll" id="ts"></div></div></div></div></main>';
 function draw(){
  $('#yt').innerHTML=['통산'].concat(Y.slice().reverse()).map(function(y){var v=y==='통산'?0:y;return '<button data-y="'+v+'" class="'+(st.y===v?'on':'')+'">'+(y==='통산'?'통산':y+' 시즌')+'</button>'}).join('');
  var f={year:st.y||0},g=B.games(f).length;
  $('#bd').innerHTML='<div class="sh"><h2><small>BATTING</small>타자 TOP 5</h2><span style="color:var(--mut);font-size:13px">규정타석: 팀 경기 수 × 2.2</span></div><div class="grid g4">'+
   top5('타율',leaders(f,'AVG',{rate:1}),'AVG',a3,'규정타석')+top5('안타',leaders(f,'H'),'H',String)+top5('홈런',leaders(f,'HR'),'HR',String)+top5('타점',leaders(f,'RBI'),'RBI',String)+
   top5('득점',leaders(f,'R'),'R',String)+top5('도루',leaders(f,'SB'),'SB',String)+top5('출루율',leaders(f,'OBP',{rate:1}),'OBP',a3,'규정타석')+top5('출전 경기',leaders(f,'G'),'G',String)+'</div>'+
   '<div class="sh" style="margin-top:30px"><h2><small>PITCHING</small>투수 TOP 5</h2></div><div class="grid g4">'+top5('평균자책',leaders(f,'ERA',{pit:1,asc:1,minIP:Math.round(g*1.5)}),'ERA',function(v){return v.toFixed(2)},'규정이닝',1)+top5('승리',leaders(f,'W',{pit:1}),'W',String)+top5('탈삼진',leaders(f,'SO',{pit:1}),'SO',String)+top5('이닝',leaders(f,'IP',{pit:1}),'IP',String)+'</div>';
  $$('#yt button').forEach(function(b){b.onclick=function(){st.y=+b.dataset.y;draw()}});
 }
 draw();
 var rows='';Y.forEach(function(y){leaguesIn(y).forEach(function(l){var r=B.teamRecord({year:y,league:l}),t=B.teamBatting({year:y,league:l});rows+='<tr><td class="k">'+y+'</td><td class="l">'+lg(l)+'</td><td>'+r.G+'</td><td>'+r.W+'</td><td>'+r.L+'</td><td>'+a3(r.W/r.G)+'</td><td>'+a3(t.AVG)+'</td><td>'+t.HR+'</td><td>'+r.RS+'</td><td>'+r.RA+'</td></tr>'})});
 var r=B.teamRecord(),t=B.teamBatting();
 $('#ts').innerHTML='<table class="tbl"><thead><tr><th>시즌</th><th class="l">리그</th><th>경기</th><th>승</th><th>패</th><th>승률</th><th>팀 타율</th><th>홈런</th><th>득점</th><th>실점</th></tr></thead><tbody>'+rows+'</tbody><tfoot><tr><td>통산</td><td></td><td>'+r.G+'</td><td>'+r.W+'</td><td>'+r.L+'</td><td>'+a3(r.W/r.G)+'</td><td>'+a3(t.AVG)+'</td><td>'+t.HR+'</td><td>'+r.RS+'</td><td>'+r.RA+'</td></tr></tfoot></table>';
};

R.games=function(){
 var st={y:LAST,l:''};
 M.innerHTML=ph('GAMES','경기 기록','경기를 누르면 이닝별 점수, 선수별 기록, 경기 MVP와 하이라이트가 펼쳐져요.','GAMES')+'<main><div class="wrap"><div class="sec"><div class="tabs" id="yt"></div><div class="tabs" id="lt" style="margin-top:10px"></div></div><div class="sec kpi" id="sm"></div><div class="sec grid" id="gl"></div></div></main>';
 function draw(){
  $('#yt').innerHTML=Y.slice().reverse().map(function(y){return '<button data-y="'+y+'" class="'+(st.y===y?'on':'')+'">'+y+'</button>'}).join('');
  var ls=leaguesIn(st.y);$('#lt').innerHTML=ls.length>1?['전체'].concat(ls).map(function(l){var v=l==='전체'?'':l;return '<button data-l="'+v+'" class="'+(st.l===v?'on':'')+'">'+l+'</button>'}).join(''):'';
  var f={year:st.y,league:st.l||0},r=B.teamRecord(f),t=B.teamBatting(f);
  $('#sm').innerHTML='<div><b>'+r.W+'<em>승</em> '+r.L+'<em>패</em></b><span>'+(st.l||ls.join(' + '))+'</span></div><div><b>'+a3(r.W/r.G)+'</b><span>승률</span></div><div><b>'+r.RS+'<em>/</em>'+r.RA+'</b><span>득점 / 실점</span></div><div><b>'+a3(t.AVG)+'</b><span>팀 타율</span></div>';
  $('#gl').innerHTML=B.games(f).slice().reverse().map(gameRow).join('');bindGames($('#gl'));
  $$('#yt button').forEach(function(b){b.onclick=function(){st.y=+b.dataset.y;st.l='';draw()}});
  $$('#lt button').forEach(function(b){b.onclick=function(){st.l=b.dataset.l;draw()}});
 }
 draw();var first=$('#gl .gm');if(first)first.click();
};

function jer(name,num,id){var B0='M72 32 Q100 46 128 32 L160 40 Q182 50 192 80 L197 99 L168 111 Q163 101 158 95 L158 224 Q158 238 142 241 Q100 249 58 241 Q42 238 42 224 L42 95 Q37 101 32 111 L3 99 L8 80 Q18 50 40 40 Z',fs=name.length>6?14:(name.length>5?16:19);
 return '<svg viewBox="0 0 200 250" aria-hidden="true"><defs><linearGradient id="jb'+id+'" x1="0" x2="1"><stop offset="0" stop-color="#5A0C07"/><stop offset=".22" stop-color="#A9180F"/><stop offset=".48" stop-color="#D52A1E"/><stop offset=".7" stop-color="#A9180F"/><stop offset="1" stop-color="#4A0905"/></linearGradient><clipPath id="jc'+id+'"><path d="'+B0+'"/></clipPath><filter id="jf'+id+'" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.5"/></filter><path id="ja'+id+'" d="M52 86 Q100 66 148 86"/></defs>'+
 '<path d="M100 4 v12 q0 6 -5 8" fill="none" stroke="#C3CBD1" stroke-width="3" stroke-linecap="round"/><path d="M38 46 L100 22 L162 46" fill="none" stroke="#6E7880" stroke-width="6" stroke-linecap="round"/>'+
 '<path d="'+B0+'" fill="url(#jb'+id+')"/><g clip-path="url(#jc'+id+')"><g filter="url(#jf'+id+')"><path d="M64 60 Q58 140 70 240" stroke="#000" stroke-width="11" opacity=".5" fill="none"/><path d="M134 64 Q144 150 128 240" stroke="#000" stroke-width="12" opacity=".5" fill="none"/><path d="M96 52 Q90 150 100 240" stroke="#fff" stroke-width="9" opacity=".18" fill="none"/><path d="M42 98 L42 230 M158 98 L158 230" stroke="#000" stroke-width="10" opacity=".5"/></g>'+
 '<path d="M201 95 L166 108 M-1 95 L34 108" stroke="#111" stroke-width="9"/><path d="M200 90 L164 103 M0 90 L36 103" stroke="#F7742C" stroke-width="2.4"/></g>'+
 '<path d="M72 32 Q100 46 128 32" fill="none" stroke="#111" stroke-width="4"/>'+
 '<text font-family="Anton" font-size="'+fs+'" letter-spacing="1.5" text-anchor="middle" fill="#F4F1EA"><textPath href="#ja'+id+'" startOffset="50%">'+name+'</textPath></text>'+
 '<text x="100" y="172" text-anchor="middle" font-family="Anton" font-size="84" fill="#F4F1EA" stroke="#111" stroke-width="3" paint-order="stroke">'+num+'</text>'+
 '<path d="'+B0+'" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.2"/></svg>'}
R.locker=function(){
 var L=P.filter(function(p){return B.batting(p.id,{year:LAST}).G||B.pitching(p.id,{year:LAST}).G});
 M.innerHTML=ph('LOCKER ROOM','선수 락커룸','옷걸이에 걸린 유니폼을 고르면, 돌아서는 유니폼과 함께 선수 소개가 나와요.','LOCKER')+'<main><div class="wrap"><section class="lk"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><b style="font:400 30px var(--en);letter-spacing:.02em">RED <span style="color:var(--sky)">FOXES</span></b><div style="font-weight:800;font-size:11px;letter-spacing:.26em;color:var(--sky);margin-top:6px">LOCKER ROOM · '+LAST+'</div></div><span class="lgb" style="background:#ffffff12">'+L.length+' PLAYERS</span></div><div class="lk-st"><div class="lk-rail" id="rail"></div><div class="lk-card" id="lc"></div></div><div class="lk-pick" id="pick"></div><div class="lk-band"><div>'+Array(2).fill('RED FOXES<i>●</i>LOCKER ROOM<i>●</i>'+L.length+' PLAYERS<i>●</i>SINCE '+T.since+'<i>●</i>INCHEON<i>●</i>').join('')+'</div></div></section></div></main>';
 var rail=$('#rail'),card=$('#lc'),pick=$('#pick'),cur=-1,auto=true;
 L.forEach(function(p,i){var h=document.createElement('div');h.className='lk-h';h.innerHTML='<span class="t">'+p.no+'</span><button type="button" aria-label="'+p.name+' 선수 소개">'+jer(p.en,p.no,i)+'</button>';h.querySelector('button').onclick=function(){auto=false;if(cur===i)openCard(L[i].id);else show(i)};rail.appendChild(h)});
 pick.innerHTML=L.map(function(p,i){return '<button data-i="'+i+'">'+p.no+' '+p.name+'</button>'}).join('');
 $$('button',pick).forEach(function(b){b.onclick=function(){auto=false;show(+b.dataset.i)}});
 function show(i){if(i===cur)return;cur=i;var p=L[i],s=B.batting(p.id,{year:LAST}),c=B.batting(p.id),ps=B.pitching(p.id,{year:LAST});
  $$('.lk-h',rail).forEach(function(h,k){h.classList.toggle('on',k===i)});$$('button',pick).forEach(function(b,k){b.classList.toggle('on',k===i)});
  var stat=p.pitcher&&ps.G?'<div><b>'+ps.ERA.toFixed(2)+'</b><span>평균자책</span></div><div><b>'+ps.W+'</b><span>승</span></div><div><b>'+ps.SO+'</b><span>탈삼진</span></div><div><b>'+ps.IP+'</b><span>이닝</span></div>':'<div><b>'+a3(s.AVG)+'</b><span>타율</span></div><div><b>'+s.H+'</b><span>안타</span></div><div><b>'+s.HR+'</b><span>홈런</span></div><div><b>'+s.SB+'</b><span>도루</span></div>';
  card.innerHTML='<span class="ct">'+(p.joined===T.since?T.since+' 창단 멤버':p.joined+' 입단')+'</span><div class="who"><span class="no">'+p.no+'</span><h3><small>'+p.pos+' · '+p.bt+'</small>'+p.name+'</h3></div><p class="q">"'+esc(p.quote)+'"</p><div class="s">'+stat+'</div><div style="margin-top:10px;font-size:13px;color:#A3A3A3">'+LAST+' 시즌 기록 · 통산 '+c.G+'경기 '+c.H+'안타</div><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:16px"><button class="btn" type="button" onclick="rfOpenCard(\''+p.id+'\')">선수 카드 보기</button><a class="go" style="margin:0" href="player.html?id='+p.id+'">기록 전체 보기 →</a></div>';
  card.classList.remove('lk-anim');void card.offsetWidth;card.classList.add('lk-anim');
  var on=rail.children[i];if(on){var x=on.offsetLeft-rail.clientWidth/2+95;rail.scrollTo?rail.scrollTo({left:x,behavior:'smooth'}):0}}
 show(0);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(function(){if(auto)show((cur+1)%L.length)},3200);
};

R.goals=function(){
 var L=P.map(function(p){return {p:p,g:goalsFor(p)}}).filter(function(x){return x.g});
 L.forEach(function(x){x.pct=x.g.filter(function(y){return y.done}).length/x.g.length});L.sort(function(a,b){return b.pct-a.pct});
 var team=B.teamRecord({year:LAST}),avgP=L.reduce(function(s,x){return s+x.pct},0)/L.length;
 var html=ph('GOALS',LAST+' 개인 목표 달성률','시즌 전에 선수마다 목표를 정하면, 경기 기록이 쌓일 때마다 달성률이 올라가요.','GOALS')+'<main><div class="wrap">';
 html+='<section class="sec grid g3"><div class="card dk"><div class="gp">'+ring(Math.min(1,team.W/20))+'<div><b>팀 목표 · 시즌 20승</b><small>'+team.W+'승 달성'+(team.W>=20?' 🎉':'')+'</small></div></div></div><div class="card"><div class="gp">'+ring(avgP)+'<div><b>팀원 평균 달성률</b><small>'+L.length+'명 · 목표 5개씩</small></div></div></div><div class="card"><div class="gp">'+ring(L.filter(function(x){return x.pct===1}).length/L.length)+'<div><b>목표 전부 달성</b><small>'+L.filter(function(x){return x.pct===1}).length+'명</small></div></div></div></section>';
 html+='<section class="sec grid g3">'+L.map(function(x){var p=x.p;return '<div class="card"><div class="gp">'+ring(x.pct)+'<div><b><a href="player.html?id='+p.id+'">'+p.no+' '+p.name+'</a></b><small>'+p.pos+' · '+x.g.filter(function(y){return y.done}).length+' / '+x.g.length+' 달성</small></div></div>'+x.g.map(function(y){return '<div class="goal'+(y.done?' done':'')+'"><b>'+y.label+'</b><em>'+y.f(y.v)+' <small>/ '+y.f(y.t)+'</small></em><div class="gbar"><i style="width:'+(y.pct*100)+'%"></i></div></div>'}).join('')+'</div>'}).join('')+'</section>';
 M.innerHTML=html+'</div></main>';
};

R.rival=function(){
 var MT=[['jun','siyoon','H','안타','시즌 최다 안타 대결'],['taehyun','yejun','HR','홈런','거포 자존심 대결'],['siyoon','minkyu','SB','도루','레드폭스 최고 준족은?'],['gunhee','jihwan','SO','탈삼진','에이스 탈삼진 대결']];
 var gs=B.games({year:LAST});
 var html=ph('RIVAL MATCH',LAST+' 시즌 1:1 대결','팀원끼리 시즌 1:1 대결. 경기마다 대결 상황이 자동으로 업데이트돼요.','RIVAL')+'<main><div class="wrap"><section class="sec grid g2 rvg">';
 MT.forEach(function(m,mi){var pit=m[2]==='SO';
  function cum(id){var t=0;return gs.map(function(g){var l=(pit?g.pit:g.bat).filter(function(x){return x.id===id})[0];t+=l?l[m[2]]:0;return t})}
  var a=cum(m[0]),b=cum(m[1]),A=a[a.length-1],Bv=b[b.length-1],pa=B.byId[m[0]],pb=B.byId[m[1]];
  var lead=0,ch=0;a.forEach(function(v,i){var l=v>b[i]?1:(v<b[i]?-1:0);if(l&&l!==lead){if(lead)ch++;lead=l}});
  var W=640,H=150,pad=24,mx=Math.max(A,Bv,1);function path(arr){return arr.map(function(v,i){return (i?'L':'M')+(pad+(W-2*pad)*i/(arr.length-1))+' '+(H-pad-(H-2*pad)*v/mx)}).join(' ')}
  html+='<div class="card rvm"><div class="sh"><h2><small>MATCH '+(mi+1)+' · '+m[3]+'</small>'+m[4]+'</h2><span class="lgb">'+gs.length+'경기 · 리드 '+ch+'번 바뀜</span></div><div class="rv"><a class="side'+(A>=Bv?' win':'')+'" href="player.html?id='+pa.id+'"><div class="n">'+pa.no+'</div><b>'+pa.name+'</b><strong>'+A+'</strong></a><div class="mid">VS</div><a class="side'+(Bv>=A?' win':'')+'" href="player.html?id='+pb.id+'"><div class="n">'+pb.no+'</div><b>'+pb.name+'</b><strong>'+Bv+'</strong></a></div>'+
   '<div class="rvbar"><i style="width:'+(A/((A+Bv)||1)*100)+'%;background:var(--grad)"></i><i style="flex:1;background:#3A3A3A"></i></div><p class="rvres">'+(A===Bv?'무승부! 다음 시즌 재대결':((A>Bv?pa.name:pb.name)+' 승리 · '+Math.abs(A-Bv)+'개 차이'))+'</p>'+
   '<div class="chart"><svg viewBox="0 0 '+W+' '+H+'"><line x1="'+pad+'" x2="'+(W-pad)+'" y1="'+(H-pad)+'" y2="'+(H-pad)+'" stroke="#333"/><path d="'+path(b)+'" fill="none" stroke="#777" stroke-width="3"/><path d="'+path(a)+'" fill="none" stroke="#F0482A" stroke-width="3.5"/><text x="'+pad+'" y="'+(H-8)+'" font-size="12" fill="#888">1경기</text><text x="'+(W-pad)+'" y="'+(H-8)+'" text-anchor="end" font-size="12" fill="#888">'+gs.length+'경기</text><text x="'+(W-pad)+'" y="'+(H-pad-(H-2*pad)*A/mx+(A>=Bv?-8:18))+'" text-anchor="end" font-size="13" fill="#F0482A">'+pa.name+' '+A+'</text><text x="'+(W-pad)+'" y="'+(H-pad-(H-2*pad)*Bv/mx+(Bv>A?-8:18))+'" text-anchor="end" font-size="13" fill="#999">'+pb.name+' '+Bv+'</text></svg></div></div>'});
 html+='</section><section class="sec card dk" style="text-align:center"><b style="font-size:18px">'+(LAST+1)+' 시즌 대결 신청 받는 중 🔥</b><p style="color:#BDBDBD;margin:8px 0 0">대결 상대와 종목만 정하면, 경기 기록으로 자동 집계돼요.</p></section>';
 M.innerHTML=html+'</div></main>';
};

R.history=function(){
 var gs=B.GAMES,ev=[];
 ev.push({y:T.since,d:gs[0].date,t:'레드폭스 창단',p:T.intro.split('.')[0]+'.',g:'gold'});
 ev.push({y:gs[0].year,d:gs[0].date,t:'창단 첫 경기 · vs '+gs[0].opp,p:T.city+' '+gs[0].league+'에서 첫 공식 경기를 치렀어요.',s:gs[0].us+' : '+gs[0].them});
 var fw=gs.filter(function(g){return g.result==='W'})[0];ev.push({y:fw.year,d:fw.date,t:'창단 첫 승 · vs '+fw.opp,p:'창단 '+fw.no+'번째 경기 만의 첫 승리. 경기 MVP는 '+B.byId[fw.mvp].name+'.',s:fw.us+' : '+fw.them});
 var prevL=gs[0].league;gs.forEach(function(g){if(g.league!==prevL&&!(g.year===LAST&&g.league==='인천 리그'&&leaguesIn(LAST).indexOf(prevL)>=0)){ev.push({y:g.year,d:g.date,t:g.league+'로 이동',p:prevL+'에서 '+g.league+'로 리그를 옮겼어요. 기록은 그대로 이어서 쌓였어요.'});prevL=g.league}});
 var il=gs.filter(function(g){return g.league==='인천 리그'})[0];if(il)ev.push({y:il.year,d:il.date,t:'두 리그 동시 출전 시작',p:'새벽 리그와 인천 리그를 함께 뛰기 시작했어요. 선수 기록은 리그별로도, 합산으로도 볼 수 있어요.'});
 var cum=0,ms=[1000,2000,3000],mi=0;gs.forEach(function(g){cum+=g.bat.reduce(function(s,l){return s+l.H},0);if(mi<ms.length&&cum>=ms[mi]){ev.push({y:g.year,d:g.date,t:'팀 통산 '+n(ms[mi])+'안타',p:'창단 '+g.no+'번째 경기 · vs '+g.opp+'에서 팀 통산 '+n(ms[mi])+'번째 안타가 나왔어요.'});mi++}});
 var best=Y.map(function(y){var r=B.teamRecord({year:y});return {y:y,r:r}}).filter(function(x){return x.r.W>x.r.L})[0];if(best)ev.push({y:best.y,d:best.y+'',t:'창단 첫 위닝 시즌',p:best.y+' 시즌 '+best.r.W+'승 '+best.r.L+'패로 처음 승률 5할을 넘겼어요.'});
 var fin=gs.filter(function(g){return g.final})[0];ev.push({y:fin.year,d:fin.date,t:fin.year+' 새벽 리그 우승 🏆',p:'결승에서 '+fin.opp+'를 꺾고 창단 '+(fin.year-T.since+1)+'번째 시즌에 첫 우승. 결승 MVP는 '+B.byId[fin.mvp].name+'.',s:fin.us+' : '+fin.them,g:'gold'});
 var sk=0,bsk=0,bend=null;gs.forEach(function(g){if(g.result==='W'){sk++;if(sk>bsk){bsk=sk;bend=g}}else sk=0});ev.push({y:bend.year,d:bend.date,t:'팀 최다 '+bsk+'연승',p:bend.date+' '+bend.opp+'전 승리로 팀 최다 연승 기록을 세웠어요.'});
 ev.sort(function(a,b){return a.d<b.d?-1:1});
 var cup=function(c){return '<svg viewBox="0 0 80 100"><defs><linearGradient id="cg'+c+'" x1="0" x2="1"><stop offset="0" stop-color="'+(c?'#6E5216':'#5A636B')+'"/><stop offset=".45" stop-color="'+(c?'#F7E08A':'#F2F5F7')+'"/><stop offset="1" stop-color="'+(c?'#6E5216':'#4E565E')+'"/></linearGradient></defs><path d="M18 8 h44 q0 40 -22 50 q-22 -10 -22 -50z" fill="url(#cg'+c+')"/><path d="M18 14 q-14 0 -12 14 q2 12 16 12 M62 14 q14 0 12 14 q-2 12 -16 12" fill="none" stroke="url(#cg'+c+')" stroke-width="4.5"/><rect x="35" y="58" width="10" height="14" fill="url(#cg'+c+')"/><rect x="22" y="72" width="36" height="8" fill="url(#cg'+c+')"/><rect x="16" y="80" width="48" height="16" rx="2" fill="#3A1A0C"/></svg>'};
 var sr=Y.map(function(y){var r=B.teamRecord({year:y});return {y:y,r:r}}),bestY=sr.slice().sort(function(a,b){return b.r.W/b.r.G-a.r.W/a.r.G})[0];
 var html=ph('HISTORY','팀 히스토리','우승, 첫 승, 잊지 못할 순간들. 창단부터 지금까지 레드폭스의 이야기가 기록과 함께 남아요.','SINCE '+T.since)+'<main><div class="wrap">';
 html+='<section class="sec"><div class="sh"><h2><small>TROPHY ROOM</small>트로피 룸</h2></div><div class="trs"><div class="tr">'+cup(1)+'<b>'+fin.year+' 새벽 리그 우승</b><span>CHAMPION</span></div><div class="tr">'+cup(0)+'<b>'+bestY.y+' 최고 승률 '+a3(bestY.r.W/bestY.r.G)+'</b><span>BEST SEASON</span></div><div class="tr">'+cup(0)+'<b>팀 통산 '+n(B.teamBatting().H)+'안타</b><span>'+n(B.GAMES.length)+' GAMES</span></div><div class="tr">'+cup(0)+'<b>최다 '+bsk+'연승</b><span>'+bend.year+'</span></div></div></section>';
 html+='<section class="sec grid g64"><div class="card"><div class="sh"><h2><small>TIMELINE</small>레드폭스 연대기</h2></div><div class="tl">'+ev.map(function(e){return '<div class="it'+(e.g?' gold':'')+'"><small>'+e.d+'</small><h3>'+e.t+'</h3><p>'+e.p+'</p>'+(e.s?'<span class="sc">'+e.s+'</span>':'')+'</div>'}).join('')+'</div></div>'+
  '<div><div class="card"><div class="sh"><h2><small>SEASONS</small>시즌별 승수</h2></div>'+lineChart(sr.map(function(x){return {l:"'"+String(x.y).slice(2),v:x.r.W}}),{id:'w',min:0})+'</div><div class="vid" style="margin-top:16px"><span class="tg">FINAL · '+fin.date+'</span><span class="pb"></span><div class="cap"><b>'+fin.year+' 우승 순간 다시 보기</b><span>2:14</span></div></div></div></section>';
 M.innerHTML=html+'</div></main>';
};


/* ---------- player card (anywhere) ---------- */
function gradeOf(c){return c.H>=250?['GOLD','#F7E08A','#B8892A']:(c.H>=120?['SILVER','#F2F5F7','#8C96A0']:['BRONZE','#F2B98A','#9A5B2E'])}
function cardData(id){var p=B.byId[id],pr=profile(p),c=pr.c,s=B.batting(id,{year:LAST}),ps=B.pitching(id,{year:LAST}),g=gradeOf(c);
 var vals={};Object.keys(pr.sc).forEach(function(k){vals[k]=Math.round(40+59*pr.sc[k])});
 var front=p.pitcher&&ps.G?[[ps.ERA.toFixed(2),'평균자책'],[ps.W,'승'],[ps.SO,'탈삼진'],[ps.IP,'이닝']]:[[a3(s.G?s.AVG:c.AVG),'타율'],[s.G?s.H:c.H,'안타'],[s.G?s.HR:c.HR,'홈런'],[s.G?s.RBI:c.RBI,'타점']];
 var next=c.H<120?[120-c.H,'SILVER']:(c.H<250?[250-c.H,'GOLD']:null);
 return {p:p,pr:pr,c:c,g:g,vals:vals,front:front,season:s.G||ps.G?LAST+' SEASON':'CAREER',next:next}}
function cardRadar(vals){var ks=Object.keys(vals),cx=130,cy=112,r=72;function pt(i,v){var a=-Math.PI/2+i*2*Math.PI/ks.length;return [cx+Math.cos(a)*r*v,cy+Math.sin(a)*r*v]}
 return '<svg viewBox="0 0 260 224">'+[.33,.66,1].map(function(t){return '<polygon points="'+ks.map(function(k,i){return pt(i,t).join(',')}).join(' ')+'" fill="none" stroke="#ffffff22"/>'}).join('')+
 '<polygon points="'+ks.map(function(k,i){return pt(i,(vals[k]-20)/79).join(',')}).join(' ')+'" fill="#F0482A55" stroke="#FF7A45" stroke-width="2"/>'+
 ks.map(function(k,i){var l=pt(i,1.28);return '<text x="'+l[0]+'" y="'+(l[1]+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#E5E5E5" font-family="Pretendard Variable,Pretendard">'+k+' <tspan fill="#FFB28C" font-family="Archivo">'+vals[k]+'</tspan></text>'}).join('')+'</svg>'}
var cm=null;
function openCard(id){var d=cardData(id),p=d.p,g=d.g;
 if(!cm){cm=document.createElement('div');cm.className='pcm';document.body.appendChild(cm);cm.addEventListener('click',function(e){if(e.target===cm||e.target.closest('.pcm-x'))closeCard()});document.addEventListener('keydown',function(e){if(e.key==='Escape')closeCard()})}
 var yrs=d.pr.yrs.slice().reverse();
 var bc=[['AVG','타율'],['OBP','출루율'],['G','경기'],['PA','타석'],['AB','타수'],['H','안타'],['D','2루타'],['T','3루타'],['HR','홈런'],['RBI','타점'],['R','득점'],['BB','볼넷'],['SO','삼진'],['SB','도루'],['SLG','장타율'],['OPS','OPS']],rt={AVG:1,OBP:1,SLG:1,OPS:1};
 function cell(s,k){return rt[k]?a3(s[k]):s[k]}
 var tbl='<div class="pc-ts"><table class="pc-t"><thead><tr><th>시즌</th>'+bc.map(function(c){return '<th>'+c[1]+'</th>'}).join('')+'</tr></thead><tbody>'+yrs.map(function(y){var s=B.batting(p.id,{year:y});return '<tr><td>'+y+'</td>'+bc.map(function(c){return '<td>'+cell(s,c[0])+'</td>'}).join('')+'</tr>'}).join('')+'</tbody><tfoot><tr><td>통산</td>'+bc.map(function(c){return '<td>'+cell(d.c,c[0])+'</td>'}).join('')+'</tr></tfoot></table>';
 if(p.pitcher){var pc=[['ERA','평균자책'],['G','경기'],['IP','이닝'],['W','승'],['L','패'],['S','세이브'],['SO','탈삼진'],['BB','볼넷'],['H','피안타'],['ER','자책'],['WHIP','WHIP']],pf=function(s,k){return k==='ERA'||k==='WHIP'?s[k].toFixed(2):s[k]},pt=B.pitching(p.id);
  tbl+='<table class="pc-t" style="margin-top:10px"><thead><tr><th>투구</th>'+pc.map(function(c){return '<th>'+c[1]+'</th>'}).join('')+'</tr></thead><tbody>'+Y.slice().reverse().map(function(y){var s=B.pitching(p.id,{year:y});return s.G?'<tr><td>'+y+'</td>'+pc.map(function(c){return '<td>'+pf(s,c[0])+'</td>'}).join('')+'</tr>':''}).join('')+'</tbody><tfoot><tr><td>통산</td>'+pc.map(function(c){return '<td>'+pf(pt,c[0])+'</td>'}).join('')+'</tr></tfoot></table>'}
 tbl+='</div><div class="pc-hint">← 옆으로 밀어서 기록 더 보기 →</div>';
 var back='<div class="pc-h"><span class="pc-tm">RF</span><b>CAREER</b><span class="pc-gr">'+g[0]+'</span></div><div class="pc-bn"><span>'+p.no+'</span>'+p.name+'</div>'+tbl+
  '<div class="pc-lg">'+B.leaguesOf(p.id).map(function(x){return x.league}).filter(function(v,i,a){return a.indexOf(v)===i}).join(' → ')+'</div>'+
  '<div class="pc-nx">'+(d.next?'통산 '+d.c.H+'안타 · '+d.next[1]+'까지 <b>'+d.next[0]+'안타</b>':'통산 '+d.c.H+'안타 · 최고 등급 GOLD')+'</div>';
 var front='<div class="pc-h"><span class="pc-tm">RF</span><b>'+d.season+'</b><span class="pc-gr">'+g[0]+'</span></div><div class="pc-bgn">'+p.no+'</div><div class="pc-rd">'+cardRadar(d.vals)+'</div><div class="pc-ty">'+d.pr.type+'</div>'+
  '<div class="pc-who"><span class="pc-no">'+p.no+'</span><div><small>'+p.pos+' · '+p.bt+'</small><b>'+p.name+'</b></div></div><div class="pc-st">'+d.front.map(function(x){return '<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('')+'</div>';
 cm.innerHTML='<div class="pcm-in"><button class="pcm-x" aria-label="닫기">✕</button><div class="pc-wrap"><div class="pc" style="--g1:'+g[1]+';--g2:'+g[2]+'"><div class="pc-f">'+front+'</div><div class="pc-b">'+back+'</div><i class="pc-sh"></i></div></div><p class="pcm-tip">카드를 누르면 뒤집혀요</p><div class="pcm-bt"><button class="btn ln" id="pcSave">이미지로 저장</button><a class="btn" href="player.html?id='+p.id+'" data-nav="1">기록 전체 보기 →</a></div></div>';
 cm.classList.add('on');document.body.style.overflow='hidden';
 var c=$('.pc',cm),w=$('.pc-wrap',cm);c.onclick=function(e){if(e.target.closest('.pc-ts'))return;c.classList.toggle('flip')};var ts=$('.pc-ts',cm);if(ts){var dn=null;ts.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;dn={x:e.clientX,y:e.clientY,l:ts.scrollLeft,t:ts.scrollTop};ts.classList.add('drag')});window.addEventListener('pointermove',function(e){if(!dn)return;ts.scrollLeft=dn.l-(e.clientX-dn.x);ts.scrollTop=dn.t-(e.clientY-dn.y)});window.addEventListener('pointerup',function(){dn=null;ts.classList.remove('drag')})}
 w.onmousemove=function(e){var r=w.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;w.style.transform='rotateY('+(x*14)+'deg) rotateX('+(-y*14)+'deg)';c.style.setProperty('--mx',(x+.5)*100+'%');c.style.setProperty('--my',(y+.5)*100+'%')};
 w.onmouseleave=function(){w.style.transform=''};
 $('#pcSave').onclick=function(){saveCard(d)}}
function closeCard(){if(cm){cm.classList.remove('on');document.body.style.overflow=''}}
function saveCard(d){document.fonts.ready.then(function(){var W=600,H=880,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d'),p=d.p,g=d.g;
 function rr(X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
 var bg=x.createLinearGradient(0,0,W,H);bg.addColorStop(0,g[1]);bg.addColorStop(.5,g[2]);bg.addColorStop(1,g[1]);rr(0,0,W,H,40);x.fillStyle=bg;x.fill();
 var in1=x.createLinearGradient(0,0,0,H);in1.addColorStop(0,'#2A0D09');in1.addColorStop(.55,'#120807');in1.addColorStop(1,'#0C0C0C');rr(16,16,W-32,H-32,28);x.fillStyle=in1;x.fill();
 x.save();rr(16,16,W-32,H-32,28);x.clip();x.globalAlpha=.08;x.fillStyle='#fff';x.font='400 420px Anton';x.textAlign='right';x.fillText(p.no,W-10,560);x.restore();
 x.textAlign='left';x.fillStyle='#fff';x.font='400 24px Anton';x.fillText('RED FOXES · '+d.season,44,68);
 x.textAlign='right';x.fillStyle=g[1];x.font='400 22px Anton';x.fillText(g[0],W-44,66);
 var ks=Object.keys(d.vals),cx=W/2,cy=290,r=140;function pt(i,v){var a=-Math.PI/2+i*2*Math.PI/ks.length;return [cx+Math.cos(a)*r*v,cy+Math.sin(a)*r*v]}
 [.33,.66,1].forEach(function(t){x.beginPath();ks.forEach(function(k,i){var q=pt(i,t);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();x.strokeStyle='rgba(255,255,255,.15)';x.lineWidth=1.5;x.stroke()});
 x.beginPath();ks.forEach(function(k,i){var q=pt(i,(d.vals[k]-20)/79);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();x.fillStyle='rgba(240,72,42,.4)';x.fill();x.strokeStyle='#FF7A45';x.lineWidth=3;x.stroke();
 x.textAlign='center';ks.forEach(function(k,i){var q=pt(i,1.25);x.font='700 20px "Pretendard Variable",Pretendard';x.fillStyle='#E5E5E5';x.fillText(k+' '+d.vals[k],q[0],q[1]+7)});
 x.font='800 24px "Pretendard Variable",Pretendard';var tw=x.measureText(d.pr.type).width+40;rr(W/2-tw/2,480,tw,44,22);x.strokeStyle='#FF7A45';x.lineWidth=2;x.stroke();x.fillStyle='#FFB28C';x.fillText(d.pr.type,W/2,510);
 x.textAlign='left';var ng=x.createLinearGradient(0,560,0,680);ng.addColorStop(0,'#F7742C');ng.addColorStop(1,'#E32D26');x.fillStyle=ng;x.font='400 120px Anton';x.fillText(p.no,44,676);var nw=x.measureText(p.no).width;
 x.fillStyle='#BDBDBD';x.font='600 20px "Pretendard Variable",Pretendard';x.fillText(p.pos+' · '+p.bt,60+nw,620);x.fillStyle='#fff';x.font='800 48px "Pretendard Variable",Pretendard';x.fillText(p.name,58+nw,672);
 x.fillStyle='rgba(255,255,255,.18)';x.fillRect(44,705,W-88,2);
 d.front.forEach(function(s,i){var X=44+i*(W-88)/4;x.fillStyle='#fff';x.font='400 40px Anton';x.fillText(String(s[0]),X,770);x.fillStyle='#A3A3A3';x.font='600 18px "Pretendard Variable",Pretendard';x.fillText(s[1],X,800)});
 x.fillStyle='#777';x.font='600 16px Archivo,"Pretendard Variable",Pretendard';x.fillText('inninglog · 레드폭스 기록실',44,H-40);
 var a=document.createElement('a');a.download='redfoxes-'+p.no+'-'+p.en.toLowerCase()+'.png';a.href=cv.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();toast('카드 이미지를 저장했어요')})}
window.rfOpenCard=openCard;
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="player.html?id="]');if(!a||a.dataset.nav||a.classList.contains('btn')||a.classList.contains('go')||e.metaKey||e.ctrlKey)return;var id=new URLSearchParams(a.getAttribute('href').split('?')[1]).get('id');if(!B.byId[id])return;e.preventDefault();openCard(id)});


/* ---------- 1:1 compare ---------- */
function cmpScores(p,f){var pool=P.map(function(x){return B.batting(x.id,f)}).filter(function(s){return s.PA>=(f.year?15:60)});
 function m(s){return {컨택:s.AVG,파워:s.AB?(s.SLG-s.AVG):0,선구안:s.PA?s.BB/s.PA:0,스피드:s.G?s.SB/s.G:0,해결사:s.G?s.RBI/s.G:0,득점력:s.G?s.R/s.G:0}}
 var me=m(B.batting(p.id,f)),sc={};Object.keys(me).forEach(function(k){var a=pool.map(function(s){return m(s)[k]}),mx=Math.max.apply(0,a),mn=Math.min.apply(0,a);sc[k]=Math.max(.08,Math.min(1,(me[k]-mn)/((mx-mn)||1)))});return sc}
function radar2(a,b){var ks=Object.keys(a),cx=160,cy=150,r=108;function pt(i,v){var g=-Math.PI/2+i*2*Math.PI/ks.length;return [cx+Math.cos(g)*r*v,cy+Math.sin(g)*r*v]}
 var rings=[.25,.5,.75,1].map(function(t){return '<polygon points="'+ks.map(function(k,i){return pt(i,t).join(',')}).join(' ')+'" fill="none" stroke="#2A2A2A"/>'}).join('');
 var axes=ks.map(function(k,i){var e=pt(i,1),l=pt(i,1.2);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+e[0]+'" y2="'+e[1]+'" stroke="#2A2A2A"/><text x="'+l[0]+'" y="'+(l[1]+5)+'" text-anchor="middle" font-size="13.5" font-family="Pretendard Variable,Pretendard" font-weight="700" fill="#BDBDBD">'+k+'</text>'}).join('');
 function poly(sc,fill,st,dash){return '<polygon points="'+ks.map(function(k,i){return pt(i,sc[k]).join(',')}).join(' ')+'" fill="'+fill+'" stroke="'+st+'" stroke-width="2.5"'+(dash?' stroke-dasharray="6 4"':'')+' stroke-linejoin="round"/>'+ks.map(function(k,i){var q=pt(i,sc[k]);return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="3.6" fill="'+st+'"/>'}).join('')}
 return '<svg viewBox="0 0 320 300" class="cm-rd">'+rings+axes+poly(b,'#ffffff1c','#E9E9E9',1)+poly(a,'#F0482A55','#FF6A2B')+'</svg>'}
function cmpRow(r,X,Z,fmt){var x=X[r[0]]||0,y=Z[r[0]]||0,low=r[3],w=(!X.G||!Z.G||x===y)?0:((low?x<y:x>y)?1:2),mx=Math.max(x,y)||1;
 return {w:w,h:'<div class="cm-r"><div class="cm-v l'+(w===1?' w':'')+'"><b>'+(X.G?fmt(x,r):'-')+'</b><i style="--w:'+(X.G?Math.round(x/mx*100):0)+'%"></i></div><span class="cm-k">'+r[1]+(low?'<small>낮을수록 좋아요</small>':'')+'</span><div class="cm-v r'+(w===2?' w':'')+'"><i style="--w:'+(Z.G?Math.round(y/mx*100):0)+'%"></i><b>'+(Z.G?fmt(y,r):'-')+'</b></div></div>'}}
R.compare=function(){
 var q=new URLSearchParams(location.search),st={a:B.byId[q.get('a')]?q.get('a'):'jun',b:B.byId[q.get('b')]?q.get('b'):'taehyun',y:0};
 if(st.a===st.b)st.b=P.filter(function(p){return p.id!==st.a})[0].id;
 M.innerHTML=ph('COMPARE','1:1 선수 비교','두 선수를 골라 기록과 육각형 능력치를 나란히 비교해요. 시즌을 바꾸면 그 시즌 기록으로 다시 비교해요.','VS')+'<main><div class="wrap"><div class="sec"><div class="tabs" id="cy"></div></div><div class="sec cm" id="cm"></div></div></main>';
 function opts(sel,other){return P.map(function(p){return '<option value="'+p.id+'"'+(p.id===sel?' selected':'')+(p.id===other?' disabled':'')+'>#'+p.no+' '+p.name+(p.pitcher?' (투수)':'')+'</option>'}).join('')}
 function side(id,cls,other){var p=B.byId[id],s=B.batting(id,{year:st.y});return '<div class="cm-p '+cls+'"><label class="cm-sel"><span class="sr">선수 선택</span><select data-s="'+cls+'">'+opts(id,other)+'</select></label><a class="cm-id" href="player.html?id='+id+'"><b>'+p.no+'</b><span><strong>'+p.name+'</strong><small>'+p.pos+' · '+p.bt+'</small></span></a><div class="cm-mini"><span><b>'+(s.G?a3(s.AVG):'-')+'</b>타율</span><span><b>'+(s.G?s.H:'-')+'</b>안타</span><span><b>'+(s.G?s.HR:'-')+'</b>홈런</span></div></div>'}
 function draw(){
  history.replaceState(null,'','compare.html?a='+st.a+'&b='+st.b);
  $('#cy').innerHTML=['통산'].concat(Y.slice().reverse()).map(function(y){var v=y==='통산'?0:y;return '<button data-y="'+v+'" class="'+(st.y===v?'on':'')+'">'+(y==='통산'?'통산':y+' 시즌')+'</button>'}).join('');
  var f={year:st.y},A=B.batting(st.a,f),Bb=B.batting(st.b,f),pa=B.byId[st.a],pb=B.byId[st.b],wa=0,wb=0;
  var rows=[['AVG','타율',1],['OBP','출루율',1],['SLG','장타율',1],['OPS','OPS',1],['G','경기'],['PA','타석'],['H','안타'],['D','2루타'],['HR','홈런'],['RBI','타점'],['R','득점'],['SB','도루'],['BB','볼넷'],['SO','삼진',0,1]];
  var tb=rows.map(function(r){var o=cmpRow(r,A,Bb,function(v,r){return r[2]?a3(v):v});if(o.w===1)wa++;if(o.w===2)wb++;return o.h}).join('');
  var pit='';
  if(pa.pitcher&&pb.pitcher){var X=B.pitching(st.a,f),Z=B.pitching(st.b,f);
   pit='<h3 class="cm-h">투수 기록</h3><div class="cm-t">'+[['ERA','평균자책',2,1],['WHIP','WHIP',2,1],['G','경기'],['IP','이닝'],['W','승'],['SO','탈삼진'],['BB','볼넷',0,1]].map(function(r){var o=cmpRow(r,X,Z,function(v,r){return r[2]?v.toFixed(2):v});if(o.w===1)wa++;if(o.w===2)wb++;return o.h}).join('')+'</div>'}
  var both=A.G&&Bb.G;
  var none=both?'':'<p class="cm-none">'+(!A.G?pa.name:pb.name)+' 선수는 '+(st.y?st.y+' 시즌 ':'')+'타격 기록이 없어요.</p>';
  var hex=both?radar2(cmpScores(pa,f),cmpScores(pb,f)):'<p class="cm-none">두 선수 모두 기록이 있어야 비교할 수 있어요.</p>';
  var verdict=both?'<div class="cm-sum"><span class="a'+(wa>wb?' w':'')+'">'+pa.name+' <b>'+wa+'</b></span><em>항목 우세</em><span class="b'+(wb>wa?' w':'')+'"><b>'+wb+'</b> '+pb.name+'</span></div>':'';
  $('#cm').innerHTML='<div class="cm-top">'+side(st.a,'a',st.b)+'<button class="cm-vs" id="cmsw" type="button" aria-label="두 선수 자리 바꾸기"><span>VS</span><small>⇄ 바꾸기</small></button>'+side(st.b,'b',st.a)+'</div>'+verdict+
   '<div class="cm-grid"><div class="card cm-hx"><div class="sh"><h2><small>ABILITY</small>육각형 능력치 비교</h2></div>'+hex+'<div class="cm-lgd"><span class="a"><i></i>'+pa.name+'</span><span class="b"><i></i>'+pb.name+'</span></div><p class="cm-note">팀 선수들과 견준 상대 점수예요 · '+(st.y?st.y+' 시즌':'통산')+' 기록 기준</p></div>'+
   '<div class="card cm-st"><div class="sh"><h2><small>STATS</small>기록 비교</h2></div>'+none+'<div class="cm-t">'+tb+'</div>'+pit+'</div></div>';
  $$('#cy button').forEach(function(b){b.onclick=function(){st.y=+b.dataset.y;draw()}});
  $$('#cm select').forEach(function(s){s.onchange=function(){st[s.dataset.s]=s.value;draw()}});
  $('#cmsw').onclick=function(){var t=st.a;st.a=st.b;st.b=t;draw()};
 }
 draw();
};
(R[page]||R.index)();
})();
