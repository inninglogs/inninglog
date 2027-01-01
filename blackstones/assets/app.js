/* 블랙스톤즈 기록실 · 이닝로그 */
(()=>{
document.documentElement.classList.add('js');
const TN={all:'통합',bs:'블랙스톤즈',bs2:'블랙스톤즈2'};
const TM=(()=>{let v=new URLSearchParams(location.search).get('team');try{if(v)localStorage.setItem('bsTeam',v);else v=localStorage.getItem('bsTeam')}catch(e){}return TN[v]?v:'all'})();
const D=(()=>{const R=window.BSD,ks=TM=='all'?['bs','bs2']:[TM],S={},mem=new Set();ks.forEach(k=>{R.teams[k].members.forEach(n=>mem.add(n));Object.entries(R.teams[k].seasons).forEach(([y,s])=>{const t=S[y]||(S[y]={rec:[0,0,0,0],hit:[],pit:[],games:[]});s.rec.forEach((v,i)=>t.rec[i]+=v);t.hit.push(...s.hit);t.pit.push(...s.pit);t.games.push(...s.games.map(g=>[...g.slice(0,10),k]))})});
  Object.values(S).forEach(s=>s.games.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0));return{hk:R.hk,pk:R.pk,seasons:S,roster:R.roster.filter(r=>mem.has(r.name))}})(),Y=Object.keys(D.seasons).sort(),YR=[...Y].reverse();
const $=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroIn=()=>{const h=$('#hero');if(h)h.classList.add('in')};
fetch('assets/wordmark.svg').then(r=>r.text()).then(t=>{document.querySelectorAll('.wmL,.wmS').forEach(e=>e.innerHTML=t);requestAnimationFrame(()=>setTimeout(heroIn,80))}).catch(heroIn);setTimeout(heroIn,1500);
const nav=$('#nav');{const mb=$('#mb');if(mb)mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.querySelector('span').textContent=o?'닫기':'메뉴'})}const onS=()=>nav.classList.toggle('on',scrollY>30);addEventListener('scroll',onS,{passive:true});onS();
const H={G:0,PA:1,AB:2,R:3,H:4,'2B':5,'3B':6,HR:7,TB:8,RBI:9,SB:10,CS:11,SH:12,SF:13,BB:14,IBB:15,HBP:16,SO:17,GDP:18,MH:19};
const P={G:0,W:1,L:2,SV:3,HLD:4,BF:5,AB:6,NP:7,OUTS:8,H:9,HR:10,BB:11,HBP:12,SO:13,WP:14,R:15,ER:16};
const f3=v=>isFinite(v)?(v>=1?v.toFixed(3):v.toFixed(3).replace(/^0/,'')):'-';
const ip=o=>Math.floor(o/3)+(o%3?'.'+o%3:'');
const p2=n=>String(n).padStart(2,'0');
function agg(rows,len){const m=new Map();rows.forEach(([n,no,...v])=>{let a=m.get(n);if(!a){a={n,no,v:Array(len).fill(0)};m.set(n,a)}a.no=no||a.no;v.forEach((x,i)=>a.v[i]+=x)});return[...m.values()]}
function hitSet(ys){const r=[];ys.forEach(y=>D.seasons[y].hit.forEach(x=>r.push(x)));const a=agg(r,20);a.forEach(p=>{const v=p.v;p.avg=v[H.AB]?v[H.H]/v[H.AB]:0;const ob=v[H.AB]+v[H.BB]+v[H.HBP]+v[H.SF];p.obp=ob?(v[H.H]+v[H.BB]+v[H.HBP])/ob:0;p.slg=v[H.AB]?v[H.TB]/v[H.AB]:0;p.ops=p.obp+p.slg});return a}
function pitSet(ys){const r=[];ys.forEach(y=>D.seasons[y].pit.forEach(x=>r.push(x)));const a=agg(r,17);a.forEach(p=>{const v=p.v,i=v[P.OUTS]/3;p.era=i?v[P.ER]*7/i:Infinity;p.whip=i?(v[P.H]+v[P.BB])/i:Infinity});return a}
const rec=ys=>ys.reduce((a,y)=>{D.seasons[y].rec.forEach((x,i)=>a[i]+=x);return a},[0,0,0,0]);
const RS={W:'W',L:'L',D:'D'},RK={W:'승',L:'패',D:'무'};
const T=rec(Y);
if($('#fTop')){
// hero frame meta
$('#fTop').textContent=`SINCE 2009.12.09 · ${T[0]} G`;
$('#fBl').textContent=`W ${T[1]} · L ${T[2]} · D ${T[3]}`;
$('#fBr').textContent=`PCT ${f3(T[1]/(T[1]+T[2]))}`;
$('#fBar').innerHTML=Y.flatMap(y=>D.seasons[y].games.map(g=>`<b class="${g[5]||'D'}"></b>`)).join('');
}
if($('#stats')){
// intro stats
$('#iG').textContent=T[0];
$('#stats').innerHTML=[[Y.length,'시즌'],[T[0],'경기'],[T[1],'승리'],[f3(T[1]/(T[1]+T[2])),'통산 승률']].map(([a,b])=>`<div><span class="num">${a}</span><small>${b}</small></div>`).join('');
}
if($('#tgrid')){
// seasons tiles
$('#sW').textContent=T[1]+'승';{const k=$('#sK');if(k)k.textContent=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두','열세','열네','열다섯'][Y.length]||Y.length};$('#sN').textContent=Y.length;
$('#tgrid').innerHTML=Y.map(y=>{const s=D.seasons[y];const[g,w,l,d]=s.rec;return`<button type="button" class="tile" data-y="${y}" aria-pressed="${y==YR[0]}"><span class="st" aria-hidden="true">${s.games.map(x=>`<b class="${x[5]||'D'}"></b>`).join('')}</span><span class="bd"><span class="m">SEASON</span><span class="y">${y}</span><small>${w}승 ${l}패${d?' '+d+'무':''}</small></span></button>`}).join('');
function games(y){const s=D.seasons[y];const[g,w,l,d]=s.rec;const rs=s.games.reduce((a,x)=>a+(x[3]||0),0),ra=s.games.reduce((a,x)=>a+(x[4]||0),0);
  $('#gLab').textContent='GAMES · '+y;$('#gH').textContent=y+' 시즌 경기';
  $('#gsum').innerHTML=[[`${w}-${l}${d?'-'+d:''}`,'W-L'+(d?'-D':'')],[f3(w/(w+l)),'PCT'],[`${rs}:${ra}`,'RUNS']].map(([a,b])=>`<div><span class="num">${a}</span><span class="m">${b}</span></div>`).join('');
  $('#glist').innerHTML=[...s.games].reverse().map((x,i,a)=>`<button type="button" class="gi ${x[5]}" data-g="${x[9]}" aria-label="${y}.${x[0]} ${x[2]} 경기 기록 보기"><span class="m ix">${p2(a.length-i)}</span><span class="o">${x[2]}<span class="m">${y}.${x[0]} ${x[1]} · ${TM=='all'?TN[x[10]]+' · ':''}${x[7]}</span></span><span class="ds">${x[6]?x[6]:''}</span><span class="sc"><b>${RS[x[5]]||'-'}</b>${x[3]} : ${x[4]}</span></button>`).join('')}
$('#tgrid').addEventListener('click',e=>{const b=e.target.closest('.tile');if(!b)return;$('#tgrid').querySelectorAll('.tile').forEach(x=>x.setAttribute('aria-pressed',x==b));games(b.dataset.y)});games(YR[0]);
}
if($('#lgrid')){
// leaders
const LT=[['all','통산'],...YR.map(y=>[y,y])];
$('#ltabs').innerHTML=LT.map(([k,l],i)=>`<button type="button" data-k="${k}" aria-pressed="${i==0}">${l}</button>`).join('');
function leaders(k){const ys=k=='all'?Y:[k];const h=hitSet(ys),p=pitSet(ys);const g=rec(ys)[0];const minPA=k=='all'?100:g*2;
  const C=[['안타','HITS',h,x=>x.v[H.H],x=>x.v[H.H]],['타율','AVG',h.filter(x=>x.v[H.PA]>=minPA),x=>x.avg,x=>f3(x.avg)],['홈런','HR',h,x=>x.v[H.HR],x=>x.v[H.HR]],['타점','RBI',h,x=>x.v[H.RBI],x=>x.v[H.RBI]],['도루','SB',h,x=>x.v[H.SB],x=>x.v[H.SB]],['득점','RUNS',h,x=>x.v[H.R],x=>x.v[H.R]],['이닝','IP',p,x=>x.v[P.OUTS],x=>ip(x.v[P.OUTS])],['승리','WINS',p,x=>x.v[P.W],x=>x.v[P.W]],['탈삼진','SO',p,x=>x.v[P.SO],x=>x.v[P.SO]]];
  LC={k,minPA,C};$('#lgrid').innerHTML=C.map(([t,en,a,sv,fm],ci)=>{const s=[...a].sort((x,y)=>sv(y)-sv(x)).filter(x=>sv(x)>0).slice(0,4);
    const head=`<div class="t"><span class="m">${p2(ci+1)} · ${en}</span><button type="button" class="lx" data-l="${ci}" aria-label="${t} 전체 순위 보기">+</button></div>`;
    if(!s.length)return`<div class="lc">${head}<h3>${t}</h3><span class="m" style="margin-top:10px">기록 없음</span></div>`;const[a0,...r]=s;
    return`<div class="lc${ci==0?' on':''}">${head}<h3>${t}${en=='AVG'?` <span class="m">${minPA}타석 이상</span>`:''}</h3><span class="big">${fm(a0)}</span><span class="who"><span class="pl" tabindex="0" role="button" data-p="${a0.n}">${a0.n}</span><span class="m">NO.${a0.no}</span></span><ol>${r.map((x,i)=>`<li><span>${i+2}  ${x.n}</span><span class="num">${fm(x)}</span></li>`).join('')}</ol></div>`}).join('');
  const g0=$('#lgrid');g0.onmouseover=e=>{const c=e.target.closest('.lc');if(c){g0.querySelectorAll('.lc.on').forEach(x=>x!=c&&x.classList.remove('on'))}};}
let LC=null;
function rankAll(ci){const{k,minPA,C}=LC;const[t,en,a,sv,fm]=C[ci];const pit=['IP','WINS','SO'].includes(en);
  const L=[...a].sort((x,y)=>sv(y)-sv(x)||x.n.localeCompare(y.n)).filter(x=>sv(x)>0);let rk=0,prev=null;
  const rows=L.map((x,i)=>{if(sv(x)!==prev){rk=i+1;prev=sv(x)}const sub=pit?`${x.v[P.G]}경기`:`${x.v[H.G]}경기 ${x.v[H.PA]}타석`;
    return`<tr${rk==1?' class="top"':''}><td class="r">${rk}</td><td><span class="pl" tabindex="0" role="button" data-p="${x.n}">${x.n}</span> <span class="m">NO.${x.no}</span></td><td class="s">${sub}</td><td class="v">${fm(x)}</td></tr>`}).join('');
  $('#lbody').innerHTML=`<span class="lab">${k=='all'?'통산 2019–'+YR[0]:k+' 시즌'}</span><h2 id="ld-h" class="H" style="font-size:clamp(36px,5vw,56px);margin-top:14px">${t} 순위</h2><p class="lsub">${en=='AVG'?minPA+'타석 이상 · ':''}${L.length}명</p><table class="rkt"><thead><tr><th class="r">순위</th><th>선수</th><th class="s">출전</th><th class="v">${t}</th></tr></thead><tbody>${rows}</tbody></table>`;
  const d=$('#ldlg');d.scrollTop=0;if(!d.open)d.showModal()}
$('#lgrid').addEventListener('click',e=>{const b=e.target.closest('.lx');if(b){e.stopPropagation();rankAll(+b.dataset.l)}});
$('#ltabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('#ltabs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));leaders(b.dataset.k)});leaders('all');
}
if($('#rlist')){
// roster
const ch=new Map(hitSet(Y).map(x=>[x.n,x])),cp=new Map(pitSet(Y).map(x=>[x.n,x]));
$('#rN').textContent=D.roster.length+'명';
$('#rlist').innerHTML=[...D.roster].sort((a,b)=>(+a.no)-(+b.no)).map(r=>{const h=ch.get(r.name),p=cp.get(r.name);let st='기록 준비 중';
  if(r.pos=='투수'&&p)st=`<b>${ip(p.v[P.OUTS])}</b> IP · <b>${p.v[P.W]}</b> W · <b>${p.v[P.SO]}</b> SO`;
  else if(h)st=`<b>${h.v[H.H]}</b> H · <b>${f3(h.avg)}</b> AVG`;
  return`<button type="button" class="rr" data-p="${r.name}"><span class="no">${r.no}</span><span class="nm">${r.name}${r.role?`<span class="role">${r.role}</span>`:''}</span><span class="ps">${r.pos} · ${r.bt}</span><span class="stt">${st}</span></button>`}).join('');
}
if($('#tbl')){
// table
const HC=[['G','G'],['AVG','avg'],['OBP','obp'],['PA','PA'],['AB','AB'],['H','H'],['2B','2B'],['3B','3B'],['HR','HR'],['RBI','RBI'],['R','R'],['SB','SB'],['BB','BB'],['HBP','HBP'],['SO','SO'],['SLG','slg'],['OPS','ops']];
const PCc=[['G','G'],['W','W'],['L','L'],['SV','SV'],['IP','OUTS'],['H','H'],['BB','BB'],['SO','SO'],['R','R'],['ER','ER'],['ERA','era'],['WHIP','whip']];
let mode='hit',sy='all',sk='H';
$('#tsel').innerHTML='<option value="all">ALL · '+Y[0]+'—'+YR[0]+'</option>'+YR.map(y=>`<option value="${y}">${y} SEASON</option>`).join('');
function val(x,k){if(mode=='hit')return k in H?x.v[H[k]]:x[k];return k in P?x.v[P[k]]:x[k]}
function fmt(x,k){const v=val(x,k);if(['avg','obp','slg','ops'].includes(k))return f3(v);if(k=='era'||k=='whip')return isFinite(v)?v.toFixed(2):'-';if(k=='OUTS')return ip(v);return v}
function table(){const ys=sy=='all'?Y:[sy];const a=mode=='hit'?hitSet(ys):pitSet(ys);const C=mode=='hit'?HC:PCc;const asc=['era','whip'].includes(sk);const base=mode=='hit'?'PA':'OUTS';
  a.sort((x,y)=>{let p=val(x,sk),q=val(y,sk);if(!isFinite(p))p=asc?1e9:-1e9;if(!isFinite(q))q=asc?1e9:-1e9;return (asc?p-q:q-p)||val(y,base)-val(x,base)});
  $('#tbl').innerHTML=`<thead><tr><th scope="col">선수</th>${C.map(([l,k])=>`<th scope="col" aria-sort="${k==sk?(asc?'ascending':'descending'):'none'}"><button type="button" data-k="${k}">${l}</button></th>`).join('')}</tr></thead><tbody>${a.map(x=>`<tr><td><span class="pl" tabindex="0" role="button" data-p="${x.n}">${x.n}</span><small>${x.no}</small></td>${C.map(([,k])=>`<td>${fmt(x,k)}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('#tnote').textContent=mode=='pit'?'ERA · 7이닝 경기 기준 · 제목을 누르면 순서가 바뀌어요':'제목을 누르면 순서가 바뀌어요'}
$('#tbl').addEventListener('click',e=>{const b=e.target.closest('th button');if(!b)return;sk=b.dataset.k;table()});
$('#tsel').addEventListener('change',e=>{sy=e.target.value;table()});
$('#ttabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;sk=mode=='hit'?'H':'OUTS';$('#ttabs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));table()});
table();

}
// ===== box index
const BX=window.BSX||{};const GI=new Map();Y.forEach(y=>D.seasons[y].games.forEach(g=>GI.set(g[9],{y,g})));
function cls(t){t=t.split(',')[0].replace(/\[.*?\]/g,'');if(/^삼진|^낫아웃/.test(t))return{k:'K'};const m=t.match(/^(좌중|우중|좌|중|우|유|3|2|1|투|포)(.+)$/);if(!m)return null;
  const z={좌중:'LC',우중:'RC',좌:'LF',중:'CF',우:'RF',유:'SS','3':'3B','2':'2B','1':'1B',투:'P',포:'C'}[m[1]];const r=m[2];
  let k;if(/실/.test(r))k='E';else if(/땅|플|직|야선|병살|번/.test(r))k='O';else if(/안|홈|[23]$/.test(r))k=/홈/.test(r)?'HR':'H';else return null;
  return{z,k,hit:k=='H'||k=='HR'}}
function paOf(n,ys){const L=[];ys.forEach(y=>D.seasons[y].games.forEach(g=>{const b=BX[g[9]];if(!b)return;const nIn=b.l[0].length;b.b.forEach(r=>{if(n!='all'&&r[2]!=n)return;r.slice(4,4+nIn).forEach(c=>c&&c.split('/').forEach(p=>{const q=cls(p);if(q)L.push(q)}))})}));return L}
// ===== spray chart (same behaviour as the Red Foxes sample, real gameone data)
const SP={HX:300,HY:520,F:400,NS:'http://www.w3.org/2000/svg',INK:'#050506',ACC:'#F3CF4C',LN:'#F2F0EB',BALL:'#F2F0EB',EDGE:'#3A3B40'};
const spP=(a,d)=>{const g=(a-90)*Math.PI/180;return[SP.HX+Math.cos(g)*d,SP.HY+Math.sin(g)*d]};
const spW=(a1,a2,r1,r2)=>{const p1=spP(a1,r1),p2=spP(a1,r2),p3=spP(a2,r2),p4=spP(a2,r1);return'M'+p1+' L'+p2+' A'+r2+','+r2+' 0 0,1 '+p3+' L'+p4+(r1>0?' A'+r1+','+r1+' 0 0,0 '+p1:'')+' Z'};
const spArc=r=>'M'+spP(-45,r)+' A'+r+','+r+' 0 0,1 '+spP(45,r);
const SPOTS=[['P','투수',0,92],['C','포수',0,-34],['3B','3루수',-38,142],['SS','유격수',-15,192],['2B','2루수',15,192],['1B','1루수',38,142],['LF','좌익수',-31,300],['LC','좌중간',-15,348],['CF','중견수',0,318],['RC','우중간',15,348],['RF','우익수',31,300]];
function spField(){const b1=spP(45,112),b2=spP(0,158),b3=spP(-45,112),md=spP(0,92),c=SP.LN;let o='<rect x="0" y="28" width="600" height="582" fill="#0E0F11"/>';
  for(let x=0;x<=600;x+=30)o+=`<line x1="${x}" y1="28" x2="${x}" y2="610" stroke="${c}" stroke-opacity=".05"/>`;for(let y=40;y<=610;y+=30)o+=`<line x1="0" y1="${y}" x2="600" y2="${y}" stroke="${c}" stroke-opacity=".05"/>`;
  o+=`<path d="${spW(-45,45,0,SP.F)}" fill="#17181B"/><path d="${spArc(178)}" fill="none" stroke="${c}" stroke-opacity=".45" stroke-width="1.2"/>`+
   `<path d="${spArc(260)}" fill="none" stroke="${c}" stroke-opacity=".2" stroke-dasharray="4 6"/><path d="${spArc(330)}" fill="none" stroke="${c}" stroke-opacity=".2" stroke-dasharray="4 6"/>`+
   `<path d="M${SP.HX},${SP.HY} L${b1} L${b2} L${b3} Z" fill="none" stroke="${c}" stroke-opacity=".6" stroke-width="1.2"/><circle cx="${md[0]}" cy="${md[1]}" r="13" fill="none" stroke="${c}" stroke-opacity=".45"/>`+
   [-45,45].map(a=>{const f=spP(a,SP.F+22);return`<line x1="${SP.HX}" y1="${SP.HY}" x2="${f[0]}" y2="${f[1]}" stroke="${c}" stroke-width="1.4"/>`}).join('')+
   `<path d="${spArc(SP.F)}" fill="none" stroke="${c}" stroke-width="2.4"/>`+
   `<text x="150" y="440" font-size="11" font-weight="800" fill="${c}" fill-opacity=".35" transform="rotate(-45 150 440)" style="font-family:'Mono BS',monospace;letter-spacing:.1em">INFIELD</text><text x="512" y="278" font-size="11" font-weight="800" fill="${c}" fill-opacity=".35" transform="rotate(45 512 278)" style="font-family:'Mono BS',monospace;letter-spacing:.1em">OUTFIELD</text>`+
   [b1,b2,b3].map(p=>`<rect x="${p[0]-5}" y="${p[1]-5}" width="10" height="10" fill="${c}" transform="rotate(45 ${p[0]} ${p[1]})"/>`).join('')+
   `<circle cx="${SP.HX}" cy="${SP.HY}" r="6" fill="${SP.ACC}"/>`;return o}
function spData(n,key){const ys=key=='all'||key=='hit'?Y:[key];const L=paOf(n,ys);const hit={},out={},hr={};let so=0;SPOTS.forEach(q=>{hit[q[0]]=0;out[q[0]]=0});
  L.forEach(x=>{if(x.k=='K'){so++;return}if(x.k=='HR'){hr[x.z]=(hr[x.z]||0)+1;return}if(x.k=='H')hit[x.z]++;else out[x.z]++});
  const hitOnly=key=='hit';const list=SPOTS.map(q=>({k:q[0],name:q[1],a:q[2],d:q[3],n:hit[q[0]]+(hitOnly?0:out[q[0]])}));
  Object.keys(hr).forEach(z=>{const q=SPOTS.find(x=>x[0]==z);const a=q&&q[3]>200?q[2]:0;list.push({k:'HR'+z,name:'홈런',a,d:SP.F+34,n:hr[z],hr:1})});
  if(!hitOnly)list.push({k:'K',name:'삼진',n:so});return list.filter(x=>x.n>0)}
function sprayYears(n){return Y.filter(y=>n=='all'||D.seasons[y].hit.some(x=>x[0]==n))}
let spUid=0;
function sprayMount(root,n,autoplay){const ys=sprayYears(n),id='spg'+(++spUid);
  root.innerHTML=`<div class="sp-card"><div class="sp-fd"><svg viewBox="0 28 600 582" role="img" aria-label="타구 방향 그림"><g class="sp-f">${spField()}</g><g class="sp-t"></g><g class="sp-l"></g><g class="sp-b"></g></svg></div>
  <div class="sp-side"><div class="sp-seg" role="group" aria-label="기간 선택"><button type="button" class="on" data-k="all">통산</button>${ys.slice().reverse().map(y=>`<button type="button" data-k="${y}">${y}</button>`).join('')}<button type="button" data-k="hit">안타만</button><button type="button" class="sp-re">다시 보기</button></div>
  <div class="sp-kp"><div><b class="k1">0%</b><span>내야 타구</span></div><div><b class="k2">0%</b><span>외야 타구</span></div><div class="kk"><b class="k4">0%</b><span>삼진</span></div><div class="o"><b class="k3">-</b><span>최다 방향</span></div></div><div class="sp-ls"></div>
  <p class="sp-note">비율은 타구와 삼진을 합친 숫자 기준이에요. 정확히 떨어진 지점이 아니라, 게임원 경기 기록에 적힌 방향과 수비수(유땅·중안·우중2 등) 기준으로 모아서 보여줘요</p></div></div>`;
  const q=s=>root.querySelector(s),svg=q('svg'),gT=q('.sp-t'),gL=q('.sp-l'),gB=q('.sp-b'),IN=['P','C','3B','SS','2B','1B'];let mode='all',raf=0;
  const el=(t,a,par)=>{const e=document.createElementNS(SP.NS,t);for(const k in a)e.setAttribute(k,a[k]);par.appendChild(e);return e};
  const pos=s=>s.k=='C'?[SP.HX,SP.HY+34]:s.k=='K'?[SP.HX,SP.HY-6]:spP(s.a,s.d);
  const KP=[168,552],MD=spP(0,92);
  const d0=el('defs',{},svg),gr=el('linearGradient',{id,x1:0,y1:0,x2:1,y2:0},d0);el('stop',{offset:0,'stop-color':'#C9A73A'},gr);el('stop',{offset:1,'stop-color':'#F8E39A'},gr);
  function play(){cancelAnimationFrame(raf);[gT,gL,gB].forEach(g=>g.innerHTML='');
    const list=spData(n,mode),tot=list.reduce((a,s)=>a+s.n,0);['.k1','.k2','.k4'].forEach(k=>q(k).textContent='0%');q('.k3').textContent='-';q('.sp-ls').innerHTML='';
    if(!tot){q('.sp-ls').innerHTML='<div class="empty">기록 없음</div>';return}
    const mx=Math.max(...list.filter(s=>s.k!='K'&&!s.hr).map(s=>s.n),1);
    const balls=list.map((s,i)=>{const e=pos(s),K=s.k=='K',st=K?MD:[SP.HX,SP.HY],dist=Math.hypot(e[0]-SP.HX,e[1]-SP.HY),ground=IN.includes(s.k)&&s.k!='C',pct=s.n/tot,top=s.n==mx&&!K&&!s.hr;
      return{s,e,st,K,ground,pct,top,h:K?8:ground?0:s.k=='C'?70:dist*.42,dur:reduce?1:K?520:ground?650+dist*1.6:900+dist*1.9,delay:reduce?0:K?300:i*55,
        tr:el('line',{x1:SP.HX,y1:SP.HY,x2:SP.HX,y2:SP.HY,stroke:top?`url(#${id})`:SP.ACC,'stroke-width':2+pct*60,'stroke-linecap':'round',opacity:K?0:top?.5:.14+pct*1.4},gT),
        sh:el('ellipse',{cx:SP.HX,cy:SP.HY,rx:5,ry:3,fill:'#000',opacity:.22},gB),b:el('circle',{cx:SP.HX,cy:SP.HY,r:5.5,fill:SP.BALL},gB),done:false}});
    const t0=performance.now();
    function frame(now){let alive=0;balls.forEach(o=>{const t=(now-t0-o.delay)/o.dur;if(t<0){alive++;return}if(t>=1){if(!o.done){o.done=true;land(o)}return}alive++;
      const k=o.ground?1-Math.pow(1-t,2.2):t,x=o.st[0]+(o.e[0]-o.st[0])*k,y=o.st[1]+(o.e[1]-o.st[1])*k,lift=o.ground?Math.abs(Math.sin(t*Math.PI*3))*6*(1-t):o.h*4*t*(1-t);
      o.sh.setAttribute('cx',x);o.sh.setAttribute('cy',y);o.b.setAttribute('cx',x);o.b.setAttribute('cy',y-lift);o.b.setAttribute('r',5.5+lift/38);o.tr.setAttribute('x2',x);o.tr.setAttribute('y2',y)});
      if(alive)raf=requestAnimationFrame(frame);else finish(list,tot,mx)}
    raf=requestAnimationFrame(frame)}
  function pop(g,x,y,big){if(reduce)return;g.style.transformOrigin=x+'px '+y+'px';g.style.transformBox='view-box';g.animate(big?[{transform:'scale(1.8) rotate(-8deg)',opacity:0},{transform:'scale(.95)',opacity:1,offset:.7},{transform:'scale(1)'}]:[{transform:'scale(.2)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'scale(1)'}],{duration:400,easing:'ease-out'})}
  function grp(x,y){const sc=svg.clientWidth&&svg.clientWidth<460?1.35:1,w=el('g',{transform:`translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})`},gL);return el('g',{},w)}
  function land(o){o.b.remove();o.sh.remove();o.tr.setAttribute('x2',o.e[0]);o.tr.setAttribute('y2',o.e[1]);let g;
    if(o.K){const[x,y]=KP;g=grp(x,y);el('rect',{x:x-46,y:y-22,width:92,height:44,fill:SP.INK,stroke:SP.EDGE,'stroke-width':1.2},g);
      el('text',{x:x-26,y:y+11,'text-anchor':'middle',style:"font-family:'Archivo BS',sans-serif;font-weight:800",'font-size':30,fill:SP.ACC},g).textContent='K';
      el('text',{x:x+14,y:y+3,'text-anchor':'middle',style:"font-family:'Archivo BS',sans-serif;font-weight:700",'font-size':18,fill:'#fff'},g).textContent=Math.round(o.pct*100)+'%';
      el('text',{x:x+14,y:y+16,'text-anchor':'middle','font-size':10,'font-weight':700,fill:'#C9C5BC'},g).textContent='삼진 '+o.s.n+'개';pop(g,x,y,1);return}
    const[x,y]=o.e,hr=!!o.s.hr,w=hr?54:62,h=hr?36:42;
    if(!reduce){const rp=el('circle',{cx:x,cy:y,r:4,fill:'none',stroke:SP.ACC,'stroke-width':2},gL);rp.animate([{r:4,opacity:1},{r:30,opacity:0}],{duration:600,easing:'ease-out'}).onfinish=()=>rp.remove()}
    g=grp(x,y);el('rect',{x:x-w/2,y:y-h/2,width:w,height:h,fill:hr?SP.ACC:o.top?`url(#${id})`:SP.INK,stroke:hr||o.top?'none':SP.EDGE,'stroke-width':1.2},g);
    el('text',{x,y:y+(hr?0:2),'text-anchor':'middle',style:"font-family:'Archivo BS',sans-serif;font-weight:700",'font-size':hr?15:o.top?20:Math.round(15+o.pct*25),fill:hr?'#0A0A0B':'#fff'},g).textContent=hr?o.s.n+'개':Math.round(o.pct*100)+'%';
    el('text',{x,y:y+(hr?13:15),'text-anchor':'middle','font-size':10,'font-weight':700,fill:hr?'#0A0A0B':o.top?'#fff':'#C9C5BC'},g).textContent=o.s.name;pop(g,x,y)}
  function count(k,v){const e=q(k),s=performance.now();(function f(n2){const t=reduce?1:Math.min(1,(n2-s)/700);e.textContent=Math.round(v*(1-Math.pow(1-t,3)))+'%';if(t<1)requestAnimationFrame(f)})(s)}
  function finish(list,tot,mx){const sum=fn=>list.filter(fn).reduce((a,s)=>a+s.n,0),inf=sum(s=>IN.includes(s.k)),kn=sum(s=>s.k=='K');
    const a=Math.round(inf/tot*100),k=Math.round(kn/tot*100);count('.k1',a);count('.k4',k);count('.k2',100-a-k);
    const tp=list.filter(s=>s.n==mx&&s.k!='K'&&!s.hr)[0];q('.k3').textContent=tp?tp.name+' '+Math.round(mx/tot*100)+'%':'-';
    const ls=q('.sp-ls'),srt=list.filter(s=>!s.hr&&s.k!='K').sort((a,b)=>b.n-a.n).slice(0,5);
    ls.innerHTML=srt.map(s=>`<div class="li${s.n==mx?' top':''}"><span>${s.name}</span><i><em data-w="${(s.n/mx).toFixed(3)}"></em></i><b>${Math.round(s.n/tot*100)}%</b></div>`).join('');
    ls.querySelectorAll('.li').forEach((r,i)=>setTimeout(()=>{r.classList.add('show');const e=r.querySelector('em');e.style.transform=`scaleX(${e.dataset.w})`},reduce?0:i*90))}
  q('.sp-seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k){mode=b.dataset.k;q('.sp-seg').querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',x==b))}play()});
  if(autoplay||!('IntersectionObserver' in window))play();else{const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();play()}},{threshold:.35});io.observe(svg)}}
if($('#spMain')){
const allH=hitSet(Y).filter(x=>x.v[H.PA]>=20).sort((a,b)=>b.v[H.H]-a.v[H.H]);
$('#sPl').innerHTML='<option value="all">팀 전체</option>'+allH.map(x=>`<option value="${x.n}">${x.n} · ${x.no}</option>`).join('');
$('#sPl').addEventListener('change',()=>sprayMount($('#spMain'),$('#sPl').value,true));sprayMount($('#spMain'),'all',false);
}
// ===== hexagon abilities (same formula as the Red Foxes sample)
const ABK=['컨택','파워','선구안','스피드','해결사','득점력'];
const abM=x=>{const v=x.v;return{컨택:x.avg,파워:v[H.AB]?(x.slg-x.avg):0,선구안:v[H.PA]?v[H.BB]/v[H.PA]:0,스피드:v[H.G]?v[H.SB]/v[H.G]:0,해결사:v[H.G]?v[H.RBI]/v[H.G]:0,득점력:v[H.G]?v[H.R]/v[H.G]:0}};
function abScores(x,ys,minPA,floor){const pool=hitSet(ys).filter(s=>s.v[H.PA]>=minPA).map(abM);const me=abM(x),sc={};
  ABK.forEach(k=>{const a=pool.map(p=>p[k]),mx=Math.max(...a,me[k]),mn=Math.min(...a,me[k]);sc[k]=Math.max(floor,Math.min(1,(me[k]-mn)/((mx-mn)||1)))});return sc}
const TYPE={컨택:'교타자',파워:'거포',선구안:'눈야구 달인',스피드:'준족',해결사:'해결사',득점력:'찬스메이커'};
function hexSvg(list,W){const cx=160,cy=150,r=108,n=ABK.length,pt=(i,v)=>{const g=-Math.PI/2+i*2*Math.PI/n;return[cx+Math.cos(g)*r*v,cy+Math.sin(g)*r*v]};
  let o=[.25,.5,.75,1].map(t=>`<polygon points="${ABK.map((k,i)=>pt(i,t).join(',')).join(' ')}" fill="none" stroke="#3A3B40"/>`).join('');
  o+=ABK.map((k,i)=>{const e=pt(i,1),l=pt(i,1.2);return`<line x1="${cx}" y1="${cy}" x2="${e[0]}" y2="${e[1]}" stroke="#3A3B40"/><text x="${l[0]}" y="${l[1]+5}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#CFCCC5" style="font-family:'Pretendard BS',sans-serif">${k}</text>`}).join('');
  list.forEach(([sc,fill,st,dash])=>{o+=`<polygon points="${ABK.map((k,i)=>pt(i,sc[k]).join(',')).join(' ')}" fill="${fill}" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"${dash?' stroke-dasharray="6 4"':''}/>`+ABK.map((k,i)=>{const q=pt(i,sc[k]);return`<circle cx="${q[0]}" cy="${q[1]}" r="3.6" fill="${st}"/>`}).join('')});
  return`<svg viewBox="0 0 320 300" role="img" aria-label="육각형 능력치">${o}</svg>`}
if($('#crows')){
// compare
$('#cYr').innerHTML='<option value="all">통산 '+Y[0]+'—'+YR[0]+'</option>'+YR.map(y=>`<option value="${y}">${y} 시즌</option>`).join('');
const CS=[['경기','G',0],['타율','avg',3],['출루율','obp',3],['장타율','slg',3],['OPS','ops',3],['안타','H',0],['홈런','HR',0],['타점','RBI',0],['득점','R',0],['도루','SB',0],['볼넷','BB',0]];
function cmpOpts(){const y=$('#cYr').value;const a=hitSet(y=='all'?Y:[y]).filter(x=>x.v[H.PA]>=(y=='all'?30:8)).sort((p,q)=>q.v[H.H]-p.v[H.H]);const o=a.map(x=>`<option value="${x.n}">${x.n} · ${x.no}</option>`).join('');
  const pa=$('#cA').value,pb=$('#cB').value;$('#cA').innerHTML=o;$('#cB').innerHTML=o;const has=n=>a.some(x=>x.n==n);
  $('#cA').value=has(pa)?pa:a[0]?.n;$('#cB').value=has(pb)&&pb!=$('#cA').value?pb:(a[1]||a[0])?.n;return a}
function compare(){const a=cmpOpts();const A=a.find(x=>x.n==$('#cA').value),B=a.find(x=>x.n==$('#cB').value);if(!A||!B)return;$('#cAn').textContent=A.n;$('#cBn').textContent=B.n;
  const g=(x,k)=>k in H?x.v[H[k]]:x[k];
  const y0=$('#cYr').value,ys0=y0=='all'?Y:[y0],mp=y0=='all'?60:15;
  $('#chex').innerHTML=hexSvg([[abScores(B,ys0,mp,.08),'#F2F0EB14','#F2F0EB',1],[abScores(A,ys0,mp,.08),'#F3CF4C55','#F3CF4C',0]]);
  $('#cLa').textContent=A.n;$('#cLb').textContent=B.n;$('#cNote').textContent=`팀 선수들과 견준 상대 점수예요 · ${y0=='all'?'통산':y0+' 시즌'} 기록 기준`;
  let wa0=0,wb0=0;
  $('#crows').innerHTML=CS.map(([l,k,d])=>{const p=g(A,k),q=g(B,k),m=Math.max(p,q)||1;const fm=v=>d?f3(v):v;const wa=p>q,wb=q>p;if(k!='G'){if(wa)wa0++;if(wb)wb0++}
    return`<div class="crow"><span class="v${wa?' w':''}">${fm(p)}</span><span class="bar l${wa?' w':''}"><i style="transform:scaleX(${(p/m).toFixed(3)})"></i></span><span class="k">${l}</span><span class="bar r${wb?' w':''}"><i style="transform:scaleX(${(q/m).toFixed(3)})"></i></span><span class="v${wb?' w':''}">${fm(q)}</span></div>`}).join('')
  $('#cver').innerHTML=`<span class="${wa0>wb0?'w':''}">${A.n}<b>${wa0}</b></span><em>항목 우세</em><span class="${wb0>wa0?'w':''}"><b>${wb0}</b>${B.n}</span>`}
['#cA','#cB','#cYr'].forEach(i=>$(i).addEventListener('change',compare));$('#cSw').addEventListener('click',()=>{const a=$('#cA').value;$('#cA').value=$('#cB').value;$('#cB').value=a;compare()});compare();
}
if($('#rlist2')){
// rivals
const RV=new Map();Y.forEach(y=>D.seasons[y].games.forEach(g=>{let r=RV.get(g[2]);if(!r){r={n:g[2],G:0,W:0,L:0,D:0,rs:0,ra:0,seq:[],ys:new Set()};RV.set(g[2],r)}r.G++;r[g[5]||'D']++;r.rs+=g[3]||0;r.ra+=g[4]||0;r.seq.push(g[5]||'D');r.ys.add(y)}));
const RVL=[...RV.values()].sort((a,b)=>b.G-a.G||b.W-a.W);let rAll=false;
function rivals(){const t=RVL[0];const pct=x=>x.W+x.L?f3(x.W/(x.W+x.L)):'-';
  $('#rtop').innerHTML=`<span class="m">가장 많이 만난 팀 · ${[...t.ys][0]}—${[...t.ys].slice(-1)[0]}</span><span class="nm">${t.n}</span><div class="rr2"><div><span class="num">${t.G}</span><span class="m">경기</span></div><div><span class="num a">${t.W}-${t.L}${t.D?'-'+t.D:''}</span><span class="m">승-패${t.D?'-무':''}</span></div><div><span class="num">${t.rs}:${t.ra}</span><span class="m">득점:실점</span></div></div>`;
  const L=rAll?RVL:RVL.slice(0,8);
  $('#rlist2').innerHTML=L.map(x=>`<div class="ri"><span class="o">${x.n}<span class="m">${[...x.ys].join(' · ')}</span></span><span class="rec">${x.W}-${x.L}${x.D?'-'+x.D:''}</span><span class="pc">${pct(x)}</span><span class="dots" aria-hidden="true">${x.seq.slice(-10).map(r=>`<b class="${r}"></b>`).join('')}</span></div>`).join('');
  $('#rmore').textContent=rAll?'접기':`전체 상대 팀 보기 (${RVL.length})`}
$('#rmore').addEventListener('click',()=>{rAll=!rAll;rivals()});rivals();
}
if($('#tl')){
// history
function hist(){
// 리그 최종 순위 · 우승 (팀에서 알려 주면 입력) · 예) '2025':['1위 · 우승','양천구청장기 토요리그']
const LEAGUE={};
const pn=n=>`<span class="pl" tabindex="0" role="button" data-p="${n}">${n}</span>`;
function king(a,f,asc){if(!a.length)return null;const s=[...a].sort((x,y)=>asc?f(x)-f(y):f(y)-f(x)),b=f(s[0]);if(!asc&&!(b>0))return null;return{n:s.filter(x=>f(x)===b).map(x=>x.n),v:b}}
const rows=YR.map(y=>{const s=D.seasons[y];const[,w,l,d]=s.rec;const lg=[...new Set(s.games.map(x=>x[7]))],G=s.games.length;
  const hs=hitSet([y]),ps=pitSet([y]);let q=hs.filter(x=>x.v[H.PA]>=Math.max(10,G*2));if(!q.length)q=hs.filter(x=>x.v[H.PA]>=10);
  let qp=ps.filter(x=>x.v[P.OUTS]>=Math.max(15,G*3)&&isFinite(x.era));
  const mvp=king(q,x=>x.ops),av=king(q,x=>x.avg),ob=king(q,x=>x.obp),hr=king(hs,x=>x.v[H.HR]),sb=king(hs,x=>x.v[H.SB]),er=king(qp,x=>x.era,1);
  const li=(lb,k,fm)=>`<li><span class="k">${lb}</span>${k?k.n.map(pn).join(', ')+` <em>${fm(k.v)}</em>`:'-'}</li>`;
  const L=LEAGUE[y];
  return`<div class="ty"><div class="yr">${y}<small>${w}승 ${l}패${d?' '+d+'무':''} · ${f3(w/(w+l))}</small></div>
  <div><h4>리그</h4><p>${lg.join('<br>')}</p><h4 class="h-rk">최종 순위 · 우승</h4><p class="rk${L?'':' na'}">${L?L.join('<br>'):'팀에서 알려 주시면 넣어 드려요'}</p></div>
  <div><h4>시즌 MVP</h4><p class="mvp">${mvp?mvp.n.map(pn).join(', ')+`<small>OPS ${f3(mvp.v)}</small>`:'-'}</p><ul class="ttl">${li('타율왕',av,f3)}${li('출루왕',ob,f3)}</ul></div>
  <div><h4>타이틀</h4><ul class="ttl">${li('홈런왕',hr,v=>v+'개')}${li('도루왕',sb,v=>v+'개')}${li('방어율왕',er,v=>v.toFixed(2))}</ul></div></div>`});
  const f=D.seasons[Y[0]].games[0];
  rows.push(`<div class="ty"><div class="yr">${Y[0]}<small>FIRST RECORD</small></div><div><h4>게임원 첫 기록 경기</h4><p>${Y[0]}.${f[0]} vs ${f[2]}<br><b>${f[3]}:${f[4]}</b></p></div><div></div><div></div></div>`);
  rows.push(`<div class="ty found"><div class="yr">2009<small>FOUNDED</small></div><div><h4>창단</h4><p>2009.12.09</p></div><div></div><div></div></div>`);
  $('#tl').innerHTML=rows.join('')}
hist();
}

// ===== locker room (same behaviour as the Red Foxes sample)
if($('#lkRail')){
function jer(name,num,id){const B0='M72 32 Q100 46 128 32 L160 40 Q182 50 192 80 L197 99 L168 111 Q163 101 158 95 L158 224 Q158 238 142 241 Q100 249 58 241 Q42 238 42 224 L42 95 Q37 101 32 111 L3 99 L8 80 Q18 50 40 40 Z',SL='M40 40 Q18 50 8 80 L3 99 L32 111 Q37 101 42 95 Z M160 40 Q182 50 192 80 L197 99 L168 111 Q163 101 158 95 Z',fs=name.length>4?15:18,ns=String(num).length>1?100:112;
 return`<svg viewBox="0 0 200 262" aria-hidden="true"><defs>`+
 `<linearGradient id="jb${id}" x1="0" x2="1"><stop offset="0" stop-color="#A9A6A0"/><stop offset=".14" stop-color="#DCDAD5"/><stop offset=".42" stop-color="#FFFFFF"/><stop offset=".62" stop-color="#F6F5F2"/><stop offset=".86" stop-color="#D3D0CA"/><stop offset="1" stop-color="#9E9B95"/></linearGradient>`+
 `<linearGradient id="jv${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>`+
 `<linearGradient id="js${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>`+
 `<linearGradient id="jh${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E9E6E0"/><stop offset="1" stop-color="#8E8A83"/></linearGradient>`+
 `<clipPath id="jc${id}"><path d="${B0}"/></clipPath>`+
 `<filter id="jt${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="1" seed="${id+3}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 .9"/><feComposite in2="SourceGraphic" operator="in"/></filter>`+
 `<filter id="jf${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>`+
 `<filter id="jn${id}" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur in="SourceAlpha" stdDeviation=".7"/><feOffset dy="1.2" result="o"/><feFlood flood-color="#000" flood-opacity=".35"/><feComposite in2="o" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`+
 `<path d="M100 2 q8 0 8 7 q0 6 -8 9 v8" fill="none" stroke="url(#jh${id})" stroke-width="3.2" stroke-linecap="round"/>`+
 `<path d="M34 47 Q36 40 46 37 L100 22 L154 37 Q164 40 166 47 Z" fill="#3A2A1C"/><path d="M36 45 L100 25 L164 45" fill="none" stroke="#8A6440" stroke-width="5" stroke-linecap="round"/><path d="M38 43 L100 24 L162 43" fill="none" stroke="#B88A5E" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`+
 `<path d="${B0}" fill="url(#jb${id})"/>`+
 `<g clip-path="url(#jc${id})">`+
 `<path d="${SL}" fill="#000" opacity=".1"/>`+
 `<path d="M42 92 Q53 150 58 252 L28 252 L28 92 Z M158 92 Q147 150 142 252 L172 252 L172 92 Z" fill="#141518"/>`+
 `<path d="M44 96 Q52 150 56 250" stroke="#fff" stroke-opacity=".14" stroke-width="2" fill="none"/><path d="M156 96 Q148 150 144 250" stroke="#fff" stroke-opacity=".08" stroke-width="2" fill="none"/>`+
 `<path d="M3 99 L32 111 M197 99 L168 111" stroke="#141518" stroke-width="5.5"/><path d="M5 91.5 L34 103.5 M195 91.5 L166 103.5" stroke="#141518" stroke-width="3"/>`+
 `<g filter="url(#jf${id})"><path d="M66 58 Q58 140 72 246" stroke="#000" stroke-width="9" opacity=".16" fill="none"/><path d="M134 62 Q143 150 127 246" stroke="#000" stroke-width="10" opacity=".16" fill="none"/><path d="M90 60 Q86 150 96 246" stroke="#fff" stroke-width="12" opacity=".7" fill="none"/><path d="M110 120 Q118 180 112 246" stroke="#000" stroke-width="6" opacity=".08" fill="none"/><path d="M48 52 Q70 70 76 100" stroke="#000" stroke-width="7" opacity=".12" fill="none"/><path d="M152 52 Q130 70 124 100" stroke="#000" stroke-width="7" opacity=".12" fill="none"/></g>`+
 `<rect x="0" y="0" width="200" height="262" fill="#fff" filter="url(#jt${id})" opacity=".16"/>`+
 `<path d="${B0}" fill="url(#jv${id})"/><path d="${B0}" fill="url(#js${id})"/>`+
 `<path d="M42 95 Q38 150 42 224 M158 95 Q162 150 158 224" stroke="#000" stroke-opacity=".18" stroke-width="1" stroke-dasharray="2 2.5" fill="none"/>`+
 `</g>`+
 `<path d="M72 32 Q100 47 128 32" fill="none" stroke="#141518" stroke-width="5"/><path d="M74 35.5 Q100 49 126 35.5" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`+
 `<rect x="88" y="45" width="24" height="7" rx="1" fill="#141518"/><text x="100" y="50.6" text-anchor="middle" font-size="4.6" font-weight="800" fill="#F2F0EB" style="font-family:'Pretendard BS',sans-serif">블랙스톤즈</text>`+
 `<g filter="url(#jn${id})"><text x="100" y="85" font-size="${fs}" font-weight="900" letter-spacing="1" text-anchor="middle" fill="#141518" style="font-family:'Pretendard BS',sans-serif">${name}</text>`+
 `<g style="font-family:'Bebas BS','Archivo BS',sans-serif" font-size="${ns}" text-anchor="middle"><text x="100" y="186" fill="none" stroke="#141518" stroke-width="10" stroke-linejoin="round">${num}</text><text x="100" y="186" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round">${num}</text><text x="100" y="186" fill="#141518">${num}</text></g></g>`+
 `<path d="${B0}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="1"/></svg>`}
const LAST=YR[0];const L=[...D.roster].sort((a,b)=>(+a.no)-(+b.no));
const cH=new Map(hitSet(Y).map(x=>[x.n,x])),cP=new Map(pitSet(Y).map(x=>[x.n,x])),sH=new Map(hitSet([LAST]).map(x=>[x.n,x])),sP=new Map(pitSet([LAST]).map(x=>[x.n,x]));
$('#lkCnt').textContent=L.length+' PLAYERS';$('#lkSea').textContent='LOCKER ROOM · '+LAST;
$('#lkBand').innerHTML=Array(2).fill(`BLACK STONES<i>●</i>LOCKER ROOM<i>●</i>${L.length} PLAYERS<i>●</i>SINCE 2009.12.09<i>●</i>`).join('');
const rail=$('#lkRail'),card=$('#lkCard'),pick=$('#lkPick');let cur=-1,auto=true;
L.forEach((p,i)=>{const h=document.createElement('div');h.className='lk-h';h.innerHTML=`<div class="np"><b>${p.no}</b>${p.name}</div><button type="button" class="cb" aria-label="${p.name} 선수 소개"><span class="led" aria-hidden="true"></span><span class="rod" aria-hidden="true"></span>${jer(p.name,p.no,i)}</button><div class="sh" aria-hidden="true"><i class="fd"></i></div><div class="bt" aria-hidden="true"><i></i><i></i></div>`;
  h.querySelector('button').onclick=()=>{auto=false;if(cur===i)player(L[i].name);else show(i)};rail.appendChild(h)});
pick.innerHTML=L.map((p,i)=>`<button type="button" data-i="${i}">${p.no} ${p.name}</button>`).join('');
pick.querySelectorAll('button').forEach(b=>b.onclick=()=>{auto=false;show(+b.dataset.i)});
function show(i){if(i===cur)return;cur=i;const p=L[i],s=sH.get(p.name),c=cH.get(p.name),ps=sP.get(p.name),cp2=cP.get(p.name);
  rail.querySelectorAll('.lk-h').forEach((h,k)=>h.classList.toggle('on',k===i));pick.querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===i));
  const pit=p.pos=='투수'&&(ps||cp2),P0=ps||cp2,S0=s||c;
  const stat=pit?[[isFinite(P0.era)?P0.era.toFixed(2):'-','평균자책'],[P0.v[P.W],'승'],[P0.v[P.SO],'탈삼진'],[ip(P0.v[P.OUTS]),'이닝']]:S0?[[f3(S0.avg),'타율'],[S0.v[H.H],'안타'],[S0.v[H.HR],'홈런'],[S0.v[H.SB],'도루']]:[['-','타율'],['-','안타'],['-','홈런'],['-','도루']];
  const base=pit?(ps?LAST+' 시즌 기록':'통산 기록'):(s?LAST+' 시즌 기록':(c?'통산 기록':'게임원 기록 준비 중'));
  const tot=c?`통산 ${c.v[H.G]}경기 ${c.v[H.H]}안타`:(cp2?`통산 ${cp2.v[P.G]}경기 ${ip(cp2.v[P.OUTS])}이닝`:'');
  card.innerHTML=`<span class="ct">${p.role?p.role:'BLACK STONES'}</span><div class="who"><span class="no">${p.no}</span><h3><small>${p.pos} · ${p.bt}</small>${p.name}</h3></div><div class="s">${stat.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div><p class="sub">${base}${tot?' · '+tot:''}</p><button type="button" class="go" data-p="${p.name}">선수 카드 보기</button>`;
  card.classList.remove('lk-anim');void card.offsetWidth;card.classList.add('lk-anim');
  const on=rail.children[i];setTimeout(()=>{if(on&&rail.scrollWidth>rail.clientWidth){rail.scrollTo({left:on.offsetLeft+on.offsetWidth/2-rail.clientWidth/2,behavior:reduce?'auto':'smooth'})}},reduce?0:560)}
show(0);
{const go=d=>{auto=false;show((cur+d+L.length)%L.length)};const ap=$('#lkPrev'),an=$('#lkNext');if(ap)ap.onclick=()=>go(-1);if(an)an.onclick=()=>go(1);rail.addEventListener('keydown',e=>{if(e.key=='ArrowRight'){e.preventDefault();go(1)}else if(e.key=='ArrowLeft'){e.preventDefault();go(-1)}})}
card.addEventListener('click',()=>{auto=false});
if(!reduce)setInterval(()=>{if(auto&&!document.hidden)show((cur+1)%L.length)},3200);
}
// ===== player card (Red Foxes style)
function gradeOf(c,cp){const h=c?c.v[H.H]:0,ipn=cp?cp.v[P.OUTS]/3:0;const sc=Math.max(h,ipn);
  const G=sc>=100?['GOLD','#F7E08A','#B8892A']:(sc>=50?['SILVER','#F2F5F7','#8C96A0']:['BRONZE','#F2B98A','#9A5B2E']);
  const byIP=ipn>h,unit=byIP?'이닝':'안타',cur=byIP?ip(cp.v[P.OUTS]):h;const next=sc<50?[Math.ceil(50-sc),'SILVER']:(sc<100?[Math.ceil(100-sc),'GOLD']:null);return{g:G,unit,cur,next}}
function cardRadar(sc){const cx=130,cy=112,r=72,n=ABK.length,pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[cx+Math.cos(a)*r*v,cy+Math.sin(a)*r*v]};
  return`<svg viewBox="0 0 260 224" aria-hidden="true">${[.33,.66,1].map(t=>`<polygon points="${ABK.map((k,i)=>pt(i,t).join(',')).join(' ')}" fill="none" stroke="#ffffff22"/>`).join('')}<polygon points="${ABK.map((k,i)=>pt(i,sc[k]).join(',')).join(' ')}" fill="#F3CF4C40" stroke="#F3CF4C" stroke-width="2" stroke-linejoin="round"/>${ABK.map((k,i)=>{const l=pt(i,1.3);return`<text x="${l[0]}" y="${l[1]+4}" text-anchor="middle" font-size="11" font-weight="700" fill="#E5E2DC" style="font-family:'Pretendard BS',sans-serif">${k} <tspan fill="#F3CF4C" style="font-family:'Archivo BS',sans-serif">${Math.round(40+59*sc[k])}</tspan></text>`}).join('')}</svg>`}
function cardData(n){const r=D.roster.find(x=>x.name==n)||{name:n,pos:'선수',bt:'',no:''};const LAST=YR[0];
  const c=hitSet(Y).find(x=>x.n==n),cp=pitSet(Y).find(x=>x.n==n),s=hitSet([LAST]).find(x=>x.n==n),ps=pitSet([LAST]).find(x=>x.n==n);
  const no=r.no||(c||cp||{}).no||'';const gr=gradeOf(c,cp);let sc=null,ty='';
  if(c&&c.v[H.PA]>=20){sc=abScores(c,Y,60,.12);const ord=[...ABK].sort((a,b)=>sc[b]-sc[a]);ty=TYPE[ord[0]]+(sc[ord[1]]>.7?' · '+TYPE[ord[1]]:'')}
  const pit=false,P0=ps||cp,S0=s||c;
  const front=pit?[[isFinite(P0.era)?P0.era.toFixed(2):'-','평균자책'],[P0.v[P.W],'승'],[P0.v[P.SO],'탈삼진'],[ip(P0.v[P.OUTS]),'이닝']]:S0?[[f3(S0.avg),'타율'],[S0.v[H.H],'안타'],[S0.v[H.HR],'홈런'],[S0.v[H.RBI],'타점']]:[['-','타율'],['-','안타'],['-','홈런'],['-','타점']];
  const season=(pit?ps:s)?LAST+' SEASON':'CAREER';return{n,r,no,c,cp,gr,sc,ty,front,season}}
let cdlg=null;
function openCard(n){const d=cardData(n),g=d.gr.g;
  if(!cdlg){cdlg=document.createElement('dialog');cdlg.className='pcm';cdlg.setAttribute('aria-label','선수 카드');document.body.appendChild(cdlg);
    cdlg.addEventListener('click',e=>{if(e.target==cdlg||e.target.closest('.pcm-x'))cdlg.close()})}
  const ys=Y.filter(y=>D.seasons[y].hit.some(x=>x[0]==n)).reverse();
  const bc=[['G','경기'],['PA','타석'],['H','안타'],['HR','홈런'],['RBI','타점'],['R','득점'],['SB','도루'],['BB','볼넷'],['SO','삼진']];
  let tbl='';if(d.c){tbl=`<table class="pc-t"><thead><tr><th>시즌</th><th>타율</th>${bc.map(x=>`<th>${x[1]}</th>`).join('')}<th>OPS</th></tr></thead><tbody>${ys.map(y=>{const x=hitSet([y]).find(q=>q.n==n);return`<tr><td>${y}</td><td>${f3(x.avg)}</td>${bc.map(k=>`<td>${x.v[H[k[0]]]}</td>`).join('')}<td>${f3(x.ops)}</td></tr>`}).join('')}</tbody><tfoot><tr><td>통산</td><td>${f3(d.c.avg)}</td>${bc.map(k=>`<td>${d.c.v[H[k[0]]]}</td>`).join('')}<td>${f3(d.c.ops)}</td></tr></tfoot></table>`}
  if(d.cp){const py=Y.filter(y=>D.seasons[y].pit.some(x=>x[0]==n)).reverse();tbl+=`<table class="pc-t"${d.c?' style="margin-top:10px"':''}><thead><tr><th>투구</th><th>평균자책</th><th>경기</th><th>이닝</th><th>승</th><th>패</th><th>탈삼진</th><th>볼넷</th></tr></thead><tbody>${py.map(y=>{const x=pitSet([y]).find(q=>q.n==n);return`<tr><td>${y}</td><td>${isFinite(x.era)?x.era.toFixed(2):'-'}</td><td>${x.v[P.G]}</td><td>${ip(x.v[P.OUTS])}</td><td>${x.v[P.W]}</td><td>${x.v[P.L]}</td><td>${x.v[P.SO]}</td><td>${x.v[P.BB]}</td></tr>`}).join('')}</tbody><tfoot><tr><td>통산</td><td>${isFinite(d.cp.era)?d.cp.era.toFixed(2):'-'}</td><td>${d.cp.v[P.G]}</td><td>${ip(d.cp.v[P.OUTS])}</td><td>${d.cp.v[P.W]}</td><td>${d.cp.v[P.L]}</td><td>${d.cp.v[P.SO]}</td><td>${d.cp.v[P.BB]}</td></tr></tfoot></table>`}
  const nx=d.gr.next?`통산 ${d.gr.cur}${d.gr.unit} · ${d.gr.next[1]}까지 <b>${d.gr.next[0]}${d.gr.unit}</b>`:`통산 ${d.gr.cur}${d.gr.unit} · 최고 등급 GOLD`;
  const head=`<div class="pc-h"><img class="pc-tm" src="assets/logo/badge1.png" alt=""><b>__S__</b><span class="pc-gr">${g[0]}</span></div>`;
  const back=head.replace('__S__','CAREER')+`<div class="pc-bn"><span>${d.no}</span>${n}</div>`+(tbl?`<div class="pc-ts" tabindex="0" aria-label="시즌별 기록표">${tbl}</div><div class="pc-hint">옆으로 밀어서 기록 더 보기</div>`:`<p class="pc-em">게임원 기록 준비 중</p>`)+`<div class="pc-nx">${nx}</div>`;
  const front=head.replace('__S__',d.season)+`<div class="pc-bgn" aria-hidden="true">${d.no}</div><div class="pc-rd">${d.sc?cardRadar(d.sc):'<p class="pc-em">기록이 쌓이면 능력치가 나와요</p>'}</div>${d.ty?`<div class="pc-ty">${d.ty}</div>`:''}<div class="pc-who"><span class="pc-no">${d.no}</span><div><small>${d.r.pos}${d.r.bt?' · '+d.r.bt:''}${d.r.role?' · '+d.r.role:''}</small><b>${n}</b></div></div><div class="pc-st">${d.front.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
  cdlg.innerHTML=`<div class="pcm-in"><button type="button" class="pcm-x" aria-label="닫기">✕</button><div class="pc-wrap"><div class="pc" role="button" tabindex="0" aria-label="카드 뒤집기" style="--g1:${g[1]};--g2:${g[2]}"><div class="pc-f">${front}</div><div class="pc-b">${back}</div><i class="pc-sh"></i></div></div><p class="pcm-tip">카드를 누르면 뒤집혀요</p><div class="pcm-bt"><button type="button" class="pcm-b ln" id="pcSave">이미지로 저장</button><button type="button" class="pcm-b" id="pcFull">기록 전체 보기 →</button></div></div>`;
  document.querySelectorAll('dialog.sheet[open]').forEach(x=>x.close());if(!cdlg.open)cdlg.showModal();
  const c=cdlg.querySelector('.pc'),w=cdlg.querySelector('.pc-wrap');requestAnimationFrame(()=>c.classList.add('in'));
  const flip=()=>c.classList.toggle('flip');c.onclick=e=>{if(e.target.closest('.pc-ts'))return;flip()};c.onkeydown=e=>{if((e.key=='Enter'||e.key==' ')&&e.target==c){e.preventDefault();flip()}};
  const ts=cdlg.querySelector('.pc-ts');if(ts){let dn=null;ts.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse')return;dn={x:e.clientX,y:e.clientY,l:ts.scrollLeft,t:ts.scrollTop};ts.classList.add('drag')});ts.addEventListener('pointermove',e=>{if(!dn)return;ts.scrollLeft=dn.l-(e.clientX-dn.x);ts.scrollTop=dn.t-(e.clientY-dn.y)});ts.addEventListener('pointerup',()=>{dn=null;ts.classList.remove('drag')});ts.addEventListener('pointerleave',()=>{dn=null;ts.classList.remove('drag')})}
  if(!reduce){w.onmousemove=e=>{const b=w.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;w.style.transform=`rotateY(${x*14}deg) rotateX(${-y*14}deg)`;c.style.setProperty('--mx',(x+.5)*100+'%');c.style.setProperty('--my',(y+.5)*100+'%')};w.onmouseleave=()=>{w.style.transform=''}}
  $('#pcSave').onclick=()=>saveCard(d);$('#pcFull').onclick=()=>{cdlg.close();player(n)}}
function saveCard(d){document.fonts.ready.then(()=>{const W=600,Hh=880,cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const x=cv.getContext('2d'),g=d.gr.g,K="'Pretendard BS',sans-serif",A="'Archivo BS',sans-serif";
  const rr=(X,Y0,w,h,r)=>{x.beginPath();x.moveTo(X+r,Y0);x.arcTo(X+w,Y0,X+w,Y0+h,r);x.arcTo(X+w,Y0+h,X,Y0+h,r);x.arcTo(X,Y0+h,X,Y0,r);x.arcTo(X,Y0,X+w,Y0,r);x.closePath()};
  const bg=x.createLinearGradient(0,0,W,Hh);bg.addColorStop(0,g[1]);bg.addColorStop(.5,g[2]);bg.addColorStop(1,g[1]);rr(0,0,W,Hh,40);x.fillStyle=bg;x.fill();
  const in1=x.createRadialGradient(170,140,20,170,140,760);in1.addColorStop(0,'#2E2F35');in1.addColorStop(.45,'#16171B');in1.addColorStop(1,'#0A0A0B');rr(16,16,W-32,Hh-32,28);x.fillStyle=in1;x.fill();
  x.save();rr(16,16,W-32,Hh-32,28);x.clip();x.globalAlpha=.07;x.fillStyle='#fff';x.font=`800 420px ${A}`;x.textAlign='right';x.fillText(d.no,W-10,560);x.restore();
  x.textAlign='left';x.fillStyle='#F2F0EB';x.font=`800 24px ${A}`;x.fillText('BLACK STONES · '+d.season,44,68);x.textAlign='right';x.fillStyle=g[1];x.font=`800 22px ${A}`;x.fillText(g[0],W-44,66);
  if(d.sc){const cx=W/2,cy=290,r=140,n=ABK.length,pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[cx+Math.cos(a)*r*v,cy+Math.sin(a)*r*v]};
    [.33,.66,1].forEach(t=>{x.beginPath();ABK.forEach((k,i)=>{const q=pt(i,t);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();x.strokeStyle='rgba(255,255,255,.15)';x.lineWidth=1.5;x.stroke()});
    x.beginPath();ABK.forEach((k,i)=>{const q=pt(i,d.sc[k]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();x.fillStyle='rgba(243,207,76,.35)';x.fill();x.strokeStyle='#F3CF4C';x.lineWidth=3;x.stroke();
    x.textAlign='center';ABK.forEach((k,i)=>{const q=pt(i,1.27);x.font=`700 20px ${K}`;x.fillStyle='#E5E2DC';x.fillText(k+' '+Math.round(40+59*d.sc[k]),q[0],q[1]+7)});
    if(d.ty){x.font=`800 24px ${K}`;const tw=x.measureText(d.ty).width+40;rr(W/2-tw/2,480,tw,44,22);x.strokeStyle='#F3CF4C';x.lineWidth=2;x.stroke();x.fillStyle='#F3CF4C';x.fillText(d.ty,W/2,510)}}
  x.textAlign='left';x.fillStyle='#0A0A0B';x.font=`800 120px ${A}`;x.fillText(d.no,44,676);const nw=x.measureText(d.no).width;
  x.fillStyle='#BDBAB3';x.font=`600 20px ${K}`;x.fillText(d.r.pos+(d.r.bt?' · '+d.r.bt:''),62+nw,620);x.fillStyle='#fff';x.font=`800 48px ${K}`;x.fillText(d.n,60+nw,672);
  x.fillStyle='rgba(255,255,255,.18)';x.fillRect(44,705,W-88,2);
  d.front.forEach((s,i)=>{const X=44+i*(W-88)/4;x.fillStyle='#fff';x.font=`800 40px ${A}`;x.fillText(String(s[0]),X,770);x.fillStyle='#A3A09A';x.font=`600 18px ${K}`;x.fillText(s[1],X,800)});
  x.fillStyle='#77736B';x.font=`600 16px ${K}`;x.fillText('inninglog · 블랙스톤즈 기록실',44,Hh-40);
  const a=document.createElement('a');a.download=`blackstones-${d.no}-${d.n}.png`;a.href=cv.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();
  const b=$('#pcSave');if(b){b.textContent='저장했어요';setTimeout(()=>{b.textContent='이미지로 저장'},1800)}})}

// ===== photo zone (Firestore REST, no SDK)
if($('#pzG')){
const PZ={key:'',pid:''};
const ON=!!(PZ.key&&PZ.pid),BASE=`https://firestore.googleapis.com/v1/projects/${PZ.pid}/databases/(default)/documents`,DOC=`projects/${PZ.pid}/databases/(default)/documents`;
const g=$('#pzG'),note=$('#pzNote'),dl=$('#pzDlg'),lb=$('#pzBox');
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function load(){if(!ON)return;fetch(`${BASE}:runQuery?key=${PZ.key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'photos'}],orderBy:[{field:{fieldPath:'t'},direction:'DESCENDING'}],limit:80}})}).then(r=>r.json()).then(a=>{const L=a.filter(x=>x.document).map(x=>{const f=x.document.fields;return{id:x.document.name.split('/').pop(),th:f.th.stringValue,cap:(f.cap||{}).stringValue||'',by:(f.by||{}).stringValue||'',t:(f.t||{}).timestampValue||''}});
  if(!L.length){note.textContent='아직 올라온 사진이 없어요 · 첫 사진을 올려 주세요';return}
  g.classList.add('has');g.innerHTML=L.map(p=>`<figure><button type="button" data-id="${p.id}" aria-label="${esc(p.cap||'사진')} 크게 보기"><img src="${p.th}" alt="${esc(p.cap)}" loading="lazy"></button>${p.cap||p.by?`<figcaption>${esc(p.cap)}${p.by?`<small>${esc(p.by)}</small>`:''}</figcaption>`:''}</figure>`).join('');
  note.textContent=`사진 ${L.length}장`;
  g.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{const p=L.find(x=>x.id==b.dataset.id);lb.querySelector('img').src=p.th;lb.querySelector('p').textContent=[p.cap,p.by].filter(Boolean).join(' · ');lb.showModal();fetch(`${BASE}/photo_full/${p.id}?key=${PZ.key}`).then(r=>r.json()).then(d=>{if(d.fields)lb.querySelector('img').src=d.fields.img.stringValue}).catch(()=>{})})}).catch(()=>{note.textContent='사진을 불러오지 못했어요 · 잠시 후 다시 열어 주세요'})}
function shrink(file,max,limit){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{let w=im.naturalWidth,h=im.naturalHeight;const s=Math.min(1,max/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);let q=.85,u=c.toDataURL('image/jpeg',q);while(u.length>limit&&q>.4){q-=.08;u=c.toDataURL('image/jpeg',q)}URL.revokeObjectURL(im.src);u.length>limit?no(new Error('big')):ok(u)};im.onerror=()=>no(new Error('img'));im.src=URL.createObjectURL(file)})}
const sv=v=>({stringValue:v});
async function send(file,cap,by){const full=await shrink(file,1600,880000),th=await shrink(file,560,110000);const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const r=await fetch(`${BASE}:commit?key=${PZ.key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:[{update:{name:`${DOC}/photo_full/${id}`,fields:{img:sv(full)}},currentDocument:{exists:false}},{update:{name:`${DOC}/photos/${id}`,fields:{th:sv(th),cap:sv(cap),by:sv(by)}},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]})});
  if(!r.ok)throw new Error('save')}
$('#pzUp').onclick=()=>{if(!ON){note.textContent='사진 올리기는 곧 열려요';return}dl.showModal()};
const fm=$('#pzForm'),st=$('#pzSt'),fi=$('#pzFile'),pv=$('#pzPv');
fi.onchange=()=>{pv.innerHTML=[...fi.files].slice(0,5).map(f=>`<img src="${URL.createObjectURL(f)}" alt="">`).join('')};
fm.onsubmit=async e=>{e.preventDefault();const fs=[...fi.files].slice(0,5);if(!fs.length){st.textContent='사진을 골라 주세요';return}
  const cap=$('#pzCap').value.trim().slice(0,60),by=$('#pzBy').value.trim().slice(0,20),bt=fm.querySelector('button[type=submit]');bt.disabled=true;
  let n=0;for(const f of fs){st.textContent=`올리는 중 ${n+1}/${fs.length}`;try{await send(f,cap,by);n++}catch(err){st.textContent='올리지 못한 사진이 있어요 · 사진이 너무 크거나 인터넷이 끊겼어요';bt.disabled=false;return}}
  st.textContent=`${n}장 올렸어요`;bt.disabled=false;fm.reset();pv.innerHTML='';setTimeout(()=>{dl.close();st.textContent='';load()},700)};
dl.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());lb.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>lb.close());
[dl,lb].forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
load()}

// ===== goals
if($('#glSel')){
const H0=location.hash.length>1;
// 이닝로그 관리자가 정하는 선수별 목표 · 예) '김경섭':{avg:.350,obp:.420,slg:.500,H:40,HR:3,RBI:30,SB:10,G:25}
const GOALS={};
const LAST=YR[0],PREV=String(+LAST-1);
const GK=[['avg','타율','',3],['obp','출루율','',3],['slg','장타율','',3],['H','안타','개',0],['HR','홈런','개',0],['RBI','타점','점',0],['SB','도루','개',0],['G','출전 경기','경기',0]];
const hv=(x,k)=>x?(k in H?x.v[H[k]]:x[k]):0;
const cur=hitSet([LAST]),prv=Y.includes(PREV)?hitSet([PREV]):[],car=hitSet(Y);
const L=cur.filter(x=>x.v[H.PA]>0).sort((a,b)=>b.v[H.PA]-a.v[H.PA]);
const games=D.seasons[LAST].games,lastG=games.length?games[games.length-1][0]:'';
const sel=$('#glSel');sel.innerHTML=L.map(x=>`<option value="${x.n}">${x.n}${x.no?' · '+x.no:''}</option>`).join('');
const r5=v=>Math.round(v*200)/200;
function defGoal(n){const p=prv.find(x=>x.n==n),c=car.find(x=>x.n==n);let b=p&&p.v[H.PA]>=10?p:null,per=1;
  if(!b&&c){b=c;per=Math.max(1,new Set(Y.filter(y=>D.seasons[y].hit.some(r=>r[0]==n))).size)}
  const g={};GK.forEach(([k,,,d])=>{const v=b?hv(b,k):0;g[k]=d?r5(Math.max(v,.2)+(k=='slg'?.03:.02)):Math.max(1,Math.ceil(v/per*1.1))});return{g,src:b?(b===p?PREV+' 시즌 기록':'통산 시즌 평균'):''}}
function show(n,u){const x=L.find(p=>p.n==n);if(!x)return;const adm=GOALS[n],dg=defGoal(n),G0=Object.assign({},dg.g,adm||{});
  let done=0;const cards=GK.map(([k,lb,u,d])=>{const v=hv(x,k),t=G0[k],pc=t?v/t:0,ok=pc>=1;if(ok)done++;
    return`<div class="gl-c${ok?' ok':''}"><b class="gl-t">${lb} 목표</b><small>${lb} · 경기 기록 자동</small><p class="gl-v">${d?f3(v):v}<i>${u}</i></p><small>목표 ${d?f3(t):t+u}</small><div class="gl-bar"><span style="transform:scaleX(${Math.min(1,pc).toFixed(3)})"></span></div><div class="gl-st"><span>${ok?'목표 달성':'도전 중'}</span><span>${Math.round(pc*100)}%</span></div></div>`}).join('');
  $('#glTop').innerHTML=`<small class="gl-src">${adm?'관리자가 등록한 선수별 목표':'기본 목표 · '+(dg.src||'기록 없음')+' 기준'}</small><h3>${n}의 ${LAST} 시즌</h3><small>${TN[TM]} · 팀 ${games.length}경기</small><p class="gl-n"><b>${done} / ${GK.length}</b> 목표 달성</p><div class="gl-bar big"><span style="transform:scaleX(${(done/GK.length).toFixed(3)})"></span></div><small>마지막 업데이트 ${LAST}.${lastG} · 경기 기록 자동 반영</small>`;
  $('#glGrid').innerHTML=cards;if(u||H0)try{history.replaceState(null,'','#'+encodeURIComponent(n))}catch(e){}}
const h=decodeURIComponent(location.hash.slice(1));if(L.some(p=>p.n==h))sel.value=h;
sel.onchange=()=>show(sel.value,1);show(sel.value);
// team goals · 예) const TEAM_GOAL={W:25,pct:.700,G:40,avg:.330,obp:.420,RS:300,HR:15,SB:150};
const TEAM_GOAL={};
const TK=[['W','승리','승',0],['pct','승률','',3],['G','경기','경기',0],['avg','팀 타율','',3],['obp','팀 출루율','',3],['RS','팀 득점','점',0],['HR','팀 홈런','개',0],['SB','팀 도루','개',0]];
function tstat(y){const gs=D.seasons[y]?D.seasons[y].games:[],v=Array(20).fill(0);(D.seasons[y]?D.seasons[y].hit:[]).forEach(([,,...a])=>a.forEach((x,i)=>v[i]+=x));
  const W=gs.filter(g=>g[5]=='W').length,Lo=gs.filter(g=>g[5]=='L').length,ob=v[H.AB]+v[H.BB]+v[H.HBP]+v[H.SF];
  return{W,G:gs.length,pct:W+Lo?W/(W+Lo):0,RS:gs.reduce((a,g)=>a+(+g[3]||0),0),avg:v[H.AB]?v[H.H]/v[H.AB]:0,obp:ob?(v[H.H]+v[H.BB]+v[H.HBP])/ob:0,HR:v[H.HR],SB:v[H.SB]}}
function showTeam(){const c=tstat(LAST),p=Y.includes(PREV)?tstat(PREV):null,adm=Object.keys(TEAM_GOAL).length>0;
  const T={};TK.forEach(([k,,,d])=>{const b=p?p[k]:0;T[k]=k in TEAM_GOAL?TEAM_GOAL[k]:(d?r5(Math.min(.95,Math.max(b,.2)+.02)):Math.max(1,Math.ceil(b*1.1)))});
  let done=0;const cards=TK.map(([k,lb,u,d])=>{const v=c[k],t=T[k],pc=t?v/t:0,ok=pc>=1;if(ok)done++;
    return`<div class="gl-c${ok?' ok':''}"><b class="gl-t">${lb} 목표</b><small>${lb} · 경기 기록 자동</small><p class="gl-v">${d?f3(v):v}<i>${u}</i></p><small>목표 ${d?f3(t):t+u}</small><div class="gl-bar"><span style="transform:scaleX(${Math.min(1,pc).toFixed(3)})"></span></div><div class="gl-st"><span>${ok?'목표 달성':'도전 중'}</span><span>${Math.round(pc*100)}%</span></div></div>`}).join('');
  $('#glTTop').innerHTML=`<small class="gl-src">${adm?'관리자가 등록한 팀 목표':'기본 목표 · '+(p?PREV+' 시즌 기록':'기록 없음')+' 기준'}</small><h3>${TN[TM]=='통합'?'블랙스톤즈':TN[TM]}의 ${LAST} 시즌</h3><small>${TN[TM]} · ${c.W}승 · 팀 ${c.G}경기</small><p class="gl-n"><b>${done} / ${TK.length}</b> 목표 달성</p><div class="gl-bar big"><span style="transform:scaleX(${(done/TK.length).toFixed(3)})"></span></div><small>마지막 업데이트 ${LAST}.${lastG} · 경기 기록 자동 반영</small>`;
  $('#glTGrid').innerHTML=cards}
showTeam();
const md=[...document.querySelectorAll('#glMode button')];function mode(m){md.forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==m));$('#glTeam').hidden=m!='team';$('#glMe').hidden=m!='me';$('.gl-pk').hidden=m!='me'}
md.forEach(b=>b.onclick=()=>mode(b.dataset.m));mode(H0?'me':'team')}

// ===== dialogs
document.querySelectorAll('dialog.sheet').forEach(d=>{d.addEventListener('click',e=>{if(e.target==d||e.target.closest('[data-close]'))d.close()})});
function player(n){const r=D.roster.find(x=>x.name==n);const ys=Y.filter(y=>D.seasons[y].hit.some(x=>x[0]==n)||D.seasons[y].pit.some(x=>x[0]==n));
  const c=hitSet(Y).find(x=>x.n==n),cpp=pitSet(Y).find(x=>x.n==n);const no=r?r.no:(c||cpp||{}).no||'';
  // per game highs
  let hiH=null,hiR=null;Y.forEach(y=>D.seasons[y].games.forEach(g=>{const b=BX[g[9]];if(!b)return;const row=b.b.filter(q=>q[2]==n);if(!row.length)return;const nIn=b.l[0].length;
    const t=row.reduce((a,q)=>{const v=q.slice(4+nIn).map(Number);return[a[0]+(v[1]||0),a[1]+(v[2]||0)]},[0,0]);const lab=`${y}.${g[0]} vs ${g[2]}`;
    if(!hiH||t[0]>hiH[0])hiH=[t[0],lab];if(!hiR||t[1]>hiR[0])hiR=[t[1],lab]}));
  const sh=ys.map(y=>({y,h:hitSet([y]).find(x=>x.n==n),p:pitSet([y]).find(x=>x.n==n)}));
  const bestAvg=sh.filter(x=>x.h&&x.h.v[H.PA]>=20).sort((a,b)=>b.h.avg-a.h.avg)[0];
  const isP=r&&r.pos=='투수'&&cpp;
  const ks=isP?[[ip(cpp.v[P.OUTS]),'이닝'],[cpp.v[P.W],'승'],[cpp.v[P.SO],'탈삼진'],[isFinite(cpp.era)?cpp.era.toFixed(2):'-','평균자책']]:c?[[c.v[H.G],'경기'],[c.v[H.H],'안타'],[f3(c.avg),'타율'],[f3(c.ops),'OPS']]:[['-','경기'],['-','안타'],['-','타율'],['-','OPS']];
  let h=`<div class="lk"><div><span class="m">BLACK STONES · ${r?r.pos+' · '+r.bt:'선수'}</span><div class="no" aria-hidden="true">${no}</div><h2 class="nm" id="pd-h">${n}${r&&r.role?`<span class="role">${r.role}</span>`:''}</h2><span class="m">NO.${no} · ${ys.length?ys[0]+'—'+ys.slice(-1)[0]+' 기록':'기록 준비 중'}</span></div><img class="em" src="assets/logo/badge1.png" alt=""><div class="ks">${ks.map(([a,b])=>`<div><span class="num">${a}</span><small>${b}</small></div>`).join('')}</div></div>`;
  if(c){h+=`<div class="blk"><h3>커리어 하이</h3><div class="hi">
    <div><span class="m">한 경기 최다 안타</span><span class="num">${hiH?hiH[0]:'-'}</span><small>${hiH?hiH[1]:''}</small></div>
    <div><span class="m">한 경기 최다 타점</span><span class="num">${hiR?hiR[0]:'-'}</span><small>${hiR?hiR[1]:''}</small></div>
    <div><span class="m">시즌 최고 타율</span><span class="num">${bestAvg?f3(bestAvg.h.avg):'-'}</span><small>${bestAvg?bestAvg.y+' 시즌 · '+bestAvg.h.v[H.PA]+'타석':'20타석 이상 시즌'}</small></div></div></div>`;
    {const sc=abScores(c,Y,60,.12),ord=[...ABK].sort((a,b)=>sc[b]-sc[a]);const ty=TYPE[ord[0]]+(sc[ord[1]]>.7?' · '+TYPE[ord[1]]:'');
    h+=`<div class="blk"><h3>선수 유형<span class="m">ABILITY</span></h3><div class="rad">${hexSvg([[sc,'#F3CF4C40','#F3CF4C',0]])}<div class="tyb"><small>통산 기록으로 본 유형</small><b>${ty}</b><p>팀 동료들과 비교해 가장 강한 능력은 <strong>${ord[0]}</strong>, 다음은 <strong>${ord[1]}</strong>이에요 · 기록이 쌓일수록 그래프도 함께 바뀌어요</p><ol>${ABK.map(k=>`<li><span>${k}</span><b>${Math.round(40+59*sc[k])}</b></li>`).join('')}</ol></div></div><p class="m" style="margin-top:12px">팀 내 60타석 이상 선수들과 견준 상대 점수예요</p></div>`}
    const mxH=Math.max(...sh.filter(x=>x.h).map(x=>x.h.v[H.H]));
    h+=`<div class="blk"><h3>시즌별 타격</h3><div class="mtw"><table class="mt"><thead><tr>${['시즌','G','PA','AB','H','2B','3B','HR','RBI','R','SB','BB','SO','AVG','OBP','OPS'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${sh.filter(x=>x.h).map(({y,h:x})=>`<tr class="${x.v[H.H]==mxH?'best':''}"><td>${y}</td>${['G','PA','AB','H','2B','3B','HR','RBI','R','SB','BB','SO'].map(k=>`<td>${x.v[H[k]]}</td>`).join('')}<td>${f3(x.avg)}</td><td>${f3(x.obp)}</td><td>${f3(x.ops)}</td></tr>`).join('')}<tr><td><b>통산</b></td>${['G','PA','AB','H','2B','3B','HR','RBI','R','SB','BB','SO'].map(k=>`<td><b>${c.v[H[k]]}</b></td>`).join('')}<td><b>${f3(c.avg)}</b></td><td><b>${f3(c.obp)}</b></td><td><b>${f3(c.ops)}</b></td></tr></tbody></table></div></div>`;
    h+=`<div class="blk"><h3>타구 방향</h3><div class="spw" id="pspray" style="margin-top:22px"></div></div>`}
  if(cpp){h+=`<div class="blk"><h3>시즌별 투구</h3><div class="mtw"><table class="mt"><thead><tr>${['시즌','G','W','L','SV','IP','H','BB','SO','R','ER','ERA','WHIP'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${sh.filter(x=>x.p).map(({y,p:x})=>`<tr><td>${y}</td>${['G','W','L','SV'].map(k=>`<td>${x.v[P[k]]}</td>`).join('')}<td>${ip(x.v[P.OUTS])}</td>${['H','BB','SO','R','ER'].map(k=>`<td>${x.v[P[k]]}</td>`).join('')}<td>${isFinite(x.era)?x.era.toFixed(2):'-'}</td><td>${isFinite(x.whip)?x.whip.toFixed(2):'-'}</td></tr>`).join('')}</tbody></table></div><p class="m" style="margin-top:10px">ERA · 7이닝 경기 기준</p></div>`}
  if(!c&&!cpp)h+=`<div class="blk"><h3>기록</h3><p style="padding-top:16px;color:var(--mute)">게임원에 등록된 경기 기록이 아직 없어요</p></div>`;
  $('#pbody').innerHTML=h;const d=$('#pdlg');d.scrollTop=0;if(!d.open)d.showModal();if(c)sprayMount($('#pspray'),n,false)}
function box(id){const G0=GI.get(id),b=BX[id];if(!G0||!b)return;const{y,g}=G0;const nIn=b.l[0].length;
  const ln=(nm,l,r,hit)=>`<tr><td class="nmc">${nm}</td>${Array.from({length:nIn},(_,i)=>`<td>${l[i]===''?'-':l[i]}</td>`).join('')}<td><b>${r}</b></td></tr>`;
  let h=`<div class="bx-h"><span class="t" id="gd-h">${TN[g[10]]||"블랙스톤즈"}</span><span class="sc">${g[3]}<i>:</i>${g[4]}</span><span class="t">${g[2]}</span></div>
  <div class="bx-meta"><span class="m">${y}.${g[0]} ${g[1]}</span><span class="m">${g[7]}</span><span class="m">${g[8]}</span><span class="m" style="color:var(--acc)">${RK[g[5]]||''}${g[6]?' · '+g[6]:''}</span></div>
  <div class="blk" style="margin-top:28px"><h3>이닝별 점수</h3><div class="mtw"><table class="mt"><thead><tr><th scope="col">팀</th>${Array.from({length:nIn},(_,i)=>`<th scope="col">${i+1}</th>`).join('')}<th scope="col">R</th></tr></thead><tbody>${ln(TN[g[10]]||'블랙스톤즈',b.l[0],g[3])}${ln(g[2],b.l[1],g[4])}</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>타격</h3><div class="mtw"><table class="mt"><thead><tr><th scope="col">선수</th><th scope="col">POS</th>${Array.from({length:nIn},(_,i)=>`<th scope="col" style="text-align:center">${i+1}</th>`).join('')}<th scope="col">AB</th><th scope="col">H</th><th scope="col">RBI</th><th scope="col">R</th><th scope="col">SB</th></tr></thead><tbody>${b.b.map(r=>`<tr><td class="nmc"><span class="pl" tabindex="0" role="button" data-p="${r[2]}">${r[2]}</span><small>${r[3]}</small></td><td>${r[1]}</td>${r.slice(4,4+nIn).map(c=>{const q=c.split('/').map(p=>cls(p));const hit=q.some(x=>x&&x.hit);return`<td class="pa${hit?' h':(/삼진/.test(c)?' k':'')}">${c.replace(/,도루/g,'').replace(/\//g,' / ')||''}</td>`}).join('')}${r.slice(4+nIn,9+nIn).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>투구</h3><div class="mtw"><table class="mt"><thead><tr>${['선수','결과','이닝','타자','피안타','볼넷','사구','삼진','실점','자책','투구수'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${b.p.map(p=>`<tr><td class="nmc"><span class="pl" tabindex="0" role="button" data-p="${p[0]}">${p[0]}</span></td>${p.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="m" style="margin-top:10px">기록 출처 게임원 박스스코어</p></div>`;
  $('#gbody').innerHTML=h;const d=$('#gdlg');d.scrollTop=0;if(!d.open)d.showModal()}
document.addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p){e.preventDefault();openCard(p.dataset.p);return}
  const gb=e.target.closest('[data-g]');if(gb){box(gb.dataset.g)}});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.matches&&e.target.matches('span.pl'))e.target.click()});

// team switch + year spans
document.querySelectorAll('[data-yr]').forEach(e=>e.textContent=e.dataset.yr.replace('A',Y[0]).replace('B',YR[0]));
document.querySelectorAll('[data-y0]').forEach(e=>e.textContent=Y[0]);
document.querySelectorAll('.tbar a[data-t]').forEach(a=>{const on=a.dataset.t==TM;a.setAttribute('aria-current',on?'true':'false');a.addEventListener('click',()=>{try{localStorage.setItem('bsTeam',a.dataset.t)}catch(e){}})});
{const n=$('#tbN');if(n){const T0=rec(Y);n.textContent=`${Y[0]}–${YR[0]} · ${T0[0]}경기`}}
})();
