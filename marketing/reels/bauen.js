// Baut ein Reel als MP4: node bauen.js reel1 [zielordner]. Braucht Playwright und ffmpeg.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const n=process.argv[2]||'reel1',out=process.argv[3]||__dirname,fps=30,d=fs.mkdtempSync(path.join(os.tmpdir(),'reel-'));
const b=await chromium.launch(),open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+path.join(__dirname,n+'.html'));await p.evaluate(()=>document.fonts.ready);return p};
const ps=await Promise.all([0,1,2,3].map(open)),N=Math.round(await ps[0].evaluate(()=>DUR)*fps);let k=0;
await Promise.all(ps.map(async p=>{while(k<N){const i=k++;await p.evaluate(t=>render(t),i/fps);await p.screenshot({path:`${d}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:95})}}));
const pling=await ps[0].evaluate(()=>window.PLING||null);
await b.close();
// Ton selbst erzeugen (kein fremdes Material): kurzes „Pling“, jede Nachricht einen Ton höher
let ton=['-f','lavfi','-i','anullsrc=r=44100:cl=stereo'];
if(pling){const sr=44100,L=Math.round(N/fps*sr),x=new Float32Array(L),toene=[784,880,988,1175,659];
pling.forEach((t0,k)=>{const f=toene[k%5];for(let i=0;i<sr*.7;i++){const j=Math.round(t0*sr)+i;if(j>=L)break;const t=i/sr;x[j]+=Math.min(1,t*300)*Math.exp(-t*8)*(.26*Math.sin(6.2832*f*t)+.1*Math.sin(6.2832*2*f*t)*Math.exp(-t*8))}});
const w=Buffer.alloc(44+L*2);w.write('RIFF',0);w.writeUInt32LE(36+L*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(sr,24);w.writeUInt32LE(sr*2,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(L*2,40);
x.forEach((v,i)=>w.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*2));fs.writeFileSync(d+'/ton.wav',w);ton=['-i',d+'/ton.wav']}
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',''+fps,'-i',d+'/%04d.jpg',...ton,'-ac','2','-shortest','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','18','-c:a','aac','-movflags','+faststart',path.join(out,n+'.mp4')]);
fs.rmSync(d,{recursive:true})})()
