// Gemeinsamer Aufbau der Pain-Reels: 6 Sekunden, erst der Schmerz (Nachrichten), dann die Erleichterung.
// Jede HTML-Datei setzt window.C = {kick, txt, m:[[Name, Text, links, Winkel]], zeit:[…], schritt, panel, tick(t)}
document.head.insertAdjacentHTML('beforeend',`<style>
@font-face{font-family:O;src:url(../../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2);font-weight:100 900}
@font-face{font-family:C;src:url(../../node_modules/@fontsource-variable/comfortaa/files/comfortaa-latin-wght-normal.woff2);font-weight:300 700}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:O;color:#2a2140;background:linear-gradient(160deg,#fde7f4,#f1ebff 45%,#ddf2ff)}
#kick{position:absolute;left:0;right:0;top:205px;text-align:center;font:700 46px O;color:#7a45d0}
.h{position:absolute;left:40px;right:40px;top:285px;text-align:center;font:700 82px/1.18 C;opacity:0}
.g{background:linear-gradient(90deg,#4f8bff,#a86bff 50%,#f45fb0);-webkit-background-clip:text;color:transparent}
.m{position:absolute;padding:20px 38px 24px;border-radius:42px;background:#fff;font:500 48px/1.2 O;box-shadow:0 12px 34px #7850aa2e;white-space:nowrap;opacity:0}.m.o{background:#e6dbff}.m b{display:block;font:600 32px/1.3 O;color:#7a45d0}
#panel{position:absolute;left:100px;top:510px;width:880px;height:810px;border-radius:60px;background:#f6effd;box-shadow:0 30px 80px #7850aa44;overflow:hidden;opacity:0}#panel img{position:absolute;left:0;width:880px}
.r{position:absolute;border:8px solid #f45fb0;border-radius:44px;opacity:0}
.c{height:150px;margin:36px 40px 0;border-radius:40px;background:#fff;font:600 54px/150px O;padding-left:150px;position:relative}.c i{position:absolute;left:32px;top:35px;width:80px;height:80px;border-radius:50%;background:#e2f6ee;color:#11785a;font:700 50px/80px O;text-align:center}
#pill{position:absolute;left:220px;width:640px;top:1360px;padding:28px 0;border-radius:60px;text-align:center;color:#fff;background:linear-gradient(150deg,#3767d6,#7a45d0 55%,#c8378a);font:700 58px/1.2 O;box-shadow:0 16px 40px #7850aa66}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="kick">${C.kick}</div><div id="T">${C.txt.map(x=>`<div class="h">${x[2]}</div>`).join('')}</div>
<div id="M">${C.m.map(([n,x,l],i)=>`<div class="m ${i%2?'o':''}" style="left:${l}px;top:${510+i*C.schritt}px">${n?`<b>${n}</b>`:''}${x}</div>`).join('')}</div><div id="panel">${C.panel}</div><div id="pill">Kommentiere BOXX</div>`);
const $=i=>document.getElementById(i),H=[...$('T').children],MM=[...$('M').children],WE=2.9;
const cl=x=>Math.max(0,Math.min(1,x)),ea=x=>1-(1-cl(x))**3,io=x=>(x=cl(x),x*x*(3-2*x)),bk=x=>(x=cl(x),1+2.7*(x-1)**3+1.7*(x-1)**2);
window.DUR=C.dur||6;window.PLING=C.zeit.filter((a,i)=>a>0||i===0).map(a=>Math.max(.02,a));
window.render=t=>{
 C.txt.forEach(([a,b],i)=>{H[i].style.opacity=(i?cl((t-a)/.15):1)*(1-cl((t-b+.08)/.08));H[i].style.transform=`translateY(${i?(1-ea((t-a)/.3))*40:0}px)`});
 MM.forEach((e,i)=>{const o=t-C.zeit[i],q=io((t-WE+.25-i*.02)/.35);e.style.opacity=cl(o/.1)*(1-q);
  e.style.transform=`translateY(${q*-160}px) rotate(${C.m[i][3]+Math.sin(t*22+i*2)*.9}deg) scale(${bk(o/.32)*(1-.4*q)})`});
 const p=t-WE;$('panel').style.opacity=cl(p/.15);$('panel').style.transform=`translateY(${(1-bk(p/.4))*300}px)`;
 $('pill').style.transform=`scale(${1+.03*Math.sin(t*6.283)+(t>4.4?.14*bk((t-4.4)/.4):0)})`;C.tick&&C.tick(t,p)};
render(0);
