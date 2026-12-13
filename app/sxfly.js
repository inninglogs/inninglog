/* 타구 방향: 홈에서 공이 날아가 떨어지면 그 자리 비율이 나타나요 (레드폭스 선수 페이지와 같은 움직임)
   사용: sxFly(svg) — svg 안의 .sx-tr(궤적 선) · .sx-pl(비율 표시) · .sx-kb(삼진)를 움직여요. 다시 부르면 처음부터. */
(function(){
var NS='http://www.w3.org/2000/svg';
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e}
function org(g){var m=/transform-origin:\s*([\d.]+)px\s+([\d.]+)px/.exec(g.getAttribute('style')||'');return m?[+m[1],+m[2]]:[0,0]}
window.sxFly=function(svg,speed){
  if(!svg)return;speed=speed||1;cancelAnimationFrame(svg._sxRaf||0);
  var old=svg.querySelector('.sx-balls');if(old)old.remove();
  var tr=[].slice.call(svg.querySelectorAll('.sx-tr')),all=[].slice.call(svg.querySelectorAll('.sx-pl')),kb=svg.querySelector('.sx-kb');
  var pl=all.filter(function(g){return g!==kb});
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  tr.forEach(function(l){if(!l.dataset.x2){l.dataset.x2=l.getAttribute('x2');l.dataset.y2=l.getAttribute('y2')}
    l.style.animation='none';l.style.strokeDasharray='none';l.style.strokeDashoffset='0'});
  all.forEach(function(g){g.getAnimations&&g.getAnimations().forEach(function(a){a.cancel()});g.style.animation='none';g.style.opacity=reduce?'1':'0'});
  if(reduce){tr.forEach(function(l){l.setAttribute('x2',l.dataset.x2);l.setAttribute('y2',l.dataset.y2)});return}
  var gB=el('g',{'class':'sx-balls'},svg),used=[];
  var balls=tr.map(function(l,i){var hx=+l.getAttribute('x1'),hy=+l.getAttribute('y1'),ex=+l.dataset.x2,ey=+l.dataset.y2,d=Math.hypot(ex-hx,ey-hy),
      back=ey>hy,ground=!back&&d<200,hr=/FFD45C/i.test(l.getAttribute('stroke')||'');
    l.setAttribute('x2',hx);l.setAttribute('y2',hy);
    // 떨어지는 자리와 가장 가까운 비율 표시를 짝지어요
    var best=null,bd=1e9;pl.forEach(function(g){if(used.indexOf(g)>=0)return;var o=org(g),dd=Math.hypot(o[0]-ex,o[1]-ey);if(dd<bd){bd=dd;best=g}});if(best)used.push(best);
    return {l:l,hx:hx,hy:hy,ex:ex,ey:ey,ground:ground,hr:hr,pl:best,h:back?60:ground?0:d*.42,
      dur:(ground?650+d*1.6:900+d*1.9)*.8/speed,delay:i*95/speed,
      sh:el('ellipse',{cx:hx,cy:hy,rx:5,ry:3,fill:'#000',opacity:.5},gB),b:el('circle',{cx:hx,cy:hy,r:6,fill:'#fff'},gB),done:false}});
  function pop(g,big){g.style.opacity='1';if(!g.animate)return;g.animate(big?[{transform:'scale(1.8) rotate(-8deg)',opacity:0},{transform:'scale(.95)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}]
    :[{transform:'scale(.2)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'scale(1)',opacity:1}],{duration:400,easing:'ease-out'})}
  function land(o){o.b.remove();o.sh.remove();o.l.setAttribute('x2',o.ex);o.l.setAttribute('y2',o.ey);
    var rp=el('circle',{cx:o.ex,cy:o.ey,r:4,fill:'none',stroke:o.hr?'#FFD45C':'#9BE564','stroke-width':2},gB);
    if(rp.animate)rp.animate([{r:4,opacity:1},{r:30,opacity:0}],{duration:600,easing:'ease-out'}).onfinish=function(){rp.remove()};else rp.remove();
    if(o.pl)pop(o.pl)}
  var t0=performance.now();
  function frame(now){var alive=0;balls.forEach(function(o){if(o.done)return;var t=(now-t0-o.delay)/o.dur;if(t<0){alive++;return}
      if(t>=1){o.done=true;land(o);return}alive++;
      var k=o.ground?1-Math.pow(1-t,2.2):t,x=o.hx+(o.ex-o.hx)*k,y=o.hy+(o.ey-o.hy)*k,lift=o.ground?Math.abs(Math.sin(t*Math.PI*3))*6*(1-t):o.h*4*t*(1-t);
      o.sh.setAttribute('cx',x);o.sh.setAttribute('cy',y);o.b.setAttribute('cx',x);o.b.setAttribute('cy',y-lift);o.b.setAttribute('r',6+lift/38);
      o.l.setAttribute('x2',x);o.l.setAttribute('y2',y)});
    if(alive)svg._sxRaf=requestAnimationFrame(frame);else if(kb)pop(kb,1)}
  svg._sxRaf=requestAnimationFrame(frame)};
})();
