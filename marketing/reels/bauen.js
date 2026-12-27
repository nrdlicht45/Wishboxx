// Baut ein Reel als MP4: node bauen.js reel1 [zielordner]. Braucht Playwright und ffmpeg.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const n=process.argv[2]||'reel1',out=process.argv[3]||__dirname,fps=30,d=fs.mkdtempSync(path.join(os.tmpdir(),'reel-'));
const b=await chromium.launch(),open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+path.join(__dirname,n+'.html'));await p.evaluate(()=>document.fonts.ready);return p};
const ps=await Promise.all([0,1,2,3].map(open)),N=Math.round(await ps[0].evaluate(()=>DUR)*fps);let k=0;
await Promise.all(ps.map(async p=>{while(k<N){const i=k++;await p.evaluate(t=>render(t),i/fps);await p.screenshot({path:`${d}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:95})}}));
await b.close();
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',''+fps,'-i',d+'/%04d.jpg','-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-shortest','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','18','-c:a','aac','-movflags','+faststart',path.join(out,n+'.mp4')]);
fs.rmSync(d,{recursive:true})})()
