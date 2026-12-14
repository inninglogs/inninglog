/* 이용 통계 (구글 애널리틱스) — 영상·결과 수치는 보내지 않고 "있었다"는 기록만 보내요 */
(function(){var ID='G-YCG5P6G58P';// 측정 ID (G-로 시작) 를 여기에 넣어요
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;
window.ev=function(n,p){if(ID)gtag('event',n,p||{})};if(!ID)return;
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);
gtag('js',new Date());gtag('config',ID);
// 공유: 공유 창에서 실제로 보냈을 때만 세요
if(navigator.share){var sh=navigator.share.bind(navigator);navigator.share=function(d){return sh(d).then(function(r){ev('share',{item:(d&&d.title)||''});return r})}}
// 이닝로그 홈페이지 · 샘플 홈페이지로 넘어가는 클릭
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var u=new URL(a.href,location.href);if(!/^https?:/.test(u.protocol))return;
 if(u.host===location.host&&!/^\/swing\//.test(u.pathname)&&/\/swing\//.test(location.pathname))ev('go_homepage',{page:u.pathname});
 else if(u.host!==location.host)ev('outbound',{url:u.host+u.pathname})},true)})();
