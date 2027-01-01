// Vorrat: node bauen.js vorrat#bingo vorrat (Name hinter # = Reel in vorrat.html)
// Baut ein Reel als MP4: node bauen.js reel1 [zielordner]. Braucht Playwright und ffmpeg.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const n=process.argv[2]||'reel1',out=process.argv[3]||__dirname,fps=30,d=fs.mkdtempSync(path.join(os.tmpdir(),'reel-'));
const b=await chromium.launch(),open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+path.join(__dirname,n.split('#')[0]+'.html')+(n.includes('#')?'#'+n.split('#')[1]:''));await p.evaluate(()=>document.fonts.ready);return p};
const ps=await Promise.all([0,1,2,3].map(open)),N=Math.round(await ps[0].evaluate(()=>DUR)*fps);let k=0;
await Promise.all(ps.map(async p=>{while(k<N){const i=k++;await p.evaluate(t=>render(t),i/fps);await p.screenshot({path:`${d}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:95})}}));
const pling=await ps[0].evaluate(()=>window.PLING||null),toe=await ps[0].evaluate(()=>window.TON||null);
await b.close();
// Ton selbst erzeugen (kein fremdes Material): kurzes „Pling“, jede Nachricht einen Ton höher
let ton=['-f','lavfi','-i','anullsrc=r=44100:cl=stereo'];
if(pling){const sr=44100,L=Math.round(N/fps*sr),x=new Float32Array(L),toene=[784,880,988,1175,659];
pling.forEach((t0,k)=>{const f=toene[k%5];for(let i=0;i<sr*.7;i++){const j=Math.round(t0*sr)+i;if(j>=L)break;const t=i/sr;x[j]+=Math.min(1,t*300)*Math.exp(-t*8)*(.26*Math.sin(6.2832*f*t)+.1*Math.sin(6.2832*2*f*t)*Math.exp(-t*8))}});
const w=Buffer.alloc(44+L*2);w.write('RIFF',0);w.writeUInt32LE(36+L*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(sr,24);w.writeUInt32LE(sr*2,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(L*2,40);
x.forEach((v,i)=>w.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*2));fs.writeFileSync(d+'/ton.wav',w);ton=['-i',d+'/ton.wav']}
if(toe){fs.writeFileSync(d+'/ton.wav',geraeusche(toe,N/fps));ton=['-i',d+'/ton.wav']}
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',''+fps,'-i',d+'/%04d.jpg',...ton,'-ac','2','-shortest','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','18','-c:a','aac','-movflags','+faststart',path.join(out,n.split('#').pop()+'.mp4')]);
fs.rmSync(d,{recursive:true})})()

// Geräusche für den Vorrat, komplett berechnet: [Zeit, Art, Dauer]
function geraeusche(liste,dauer){const sr=44100,L=Math.round(dauer*sr),x=new Float32Array(L);let s=7;const r=()=>(s=(s*16807)%2147483647)/1073741823.5-1;
const stueck=(t0,d,f)=>{let a=Math.round(t0*sr),v=0;for(let i=0;i<d*sr&&a+i<L;i++){const n=r();v+=(n-v)*.25;if(a+i>=0)x[a+i]+=f(i/sr,n,v)}},S=(f,t)=>Math.sin(6.2832*f*t);
const art={tock:t=>stueck(t,.09,(u,n,v)=>Math.exp(-u*60)*(.5*S(420,u)+.25*v)),rein:t=>stueck(t,.16,u=>.3*Math.exp(-u*26)*S(620+1500*u,u)),raus:t=>stueck(t,.12,u=>.25*Math.exp(-u*32)*S(900-1800*u,u)),
tipp:t=>stueck(t,.04,(u,n)=>.16*Math.exp(-u*160)*n),stempel:t=>stueck(t,.35,(u,n,v)=>Math.exp(-u*16)*(.75*S(95-60*u,u)+.5*v*Math.exp(-u*30))),
klapp:t=>stueck(t,.2,(u,n,v)=>Math.exp(-u*30)*(.5*S(150,u)+.6*v)),reiss:t=>stueck(t,.28,(u,n)=>.22*n*Math.min(1,u*20)*(1-u/.28)*(.6+.4*Math.sign(S(70,u)))),
druck:t=>stueck(t,.09,(u,n)=>.13*Math.sign(S(210,u))*(1-u/.09)+.05*n),strich:(t,d)=>stueck(t,d,(u,n,v)=>.5*v*Math.sin(3.1416*u/d)),
stift:(t,d)=>stueck(t,d,(u,n,v)=>.38*v*Math.max(0,S(7,u))*(1-.3*u/d)),tasten:(t,d)=>{for(let k=0;k<d*14;k++)art.tipp(t+k/14+r()*.015)}};
for(const [t,a,d] of liste)art[a](t,d);
const w=Buffer.alloc(44+L*2);w.write('RIFF',0);w.writeUInt32LE(36+L*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(sr,24);w.writeUInt32LE(sr*2,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(L*2,40);
x.forEach((v,i)=>w.writeInt16LE(Math.round(Math.tanh(v)*32767),44+i*2));return w}
