let ctx=new AudioContext(),out=ctx.createGain(),wind=ctx.createGain(),motor=ctx.createOscillator(),engine=ctx.createGain(),beds=[],effects=[],level=.6
out.connect(ctx.destination);wind.connect(out);motor.type='triangle';motor.connect(engine).connect(out);engine.gain.value=0;motor.start()
let buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
let data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
function noise(freq,dur,amp,target=out){let n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=buf;n.loop=true;f.type='lowpass';f.frequency.value=freq;n.connect(f).connect(g).connect(target);g.gain.value=amp;n.start();if(dur){g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+dur);n.stop(ctx.currentTime+dur)}return f}
wind.gain.value=.0001;let air=noise(1100,0,.35,wind)
export function pulse(hz,time,amp=.1,end=hz){const a=ctx.createOscillator(),v=ctx.createGain(),s=ctx.currentTime;a.frequency.value=hz;a.frequency.exponentialRampToValueAtTime(end,s+time);a.connect(v).connect(out);v.gain.value=amp;v.gain.exponentialRampToValueAtTime(.0001,s+time);a.start();a.stop(s+time)}
export function fx(n,a=.45){
if(n==='knock'){[0,245,930].forEach((ms,i)=>setTimeout(()=>{noise(310,.22,.62);pulse(112-i*4,i===2?.42:.16,.39,61);setTimeout(()=>noise(260,.24,.1),81)},ms));return}
if(n==='brake'){noise(3400,1.46,.28);pulse(890,.84,.043,250);pulse(1350,.83,.032,395);return}
if(n==='shot'){noise(7600,.23,1);noise(650,.86,1.45);pulse(170,.36,.9,40);return}
if(n==='break'){noise(650,3,2);pulse(94,3,.8,26);return}
let e=new Audio('assets/sfx/'+n+'.ogg');if(n.startsWith('footstep'))e.playbackRate=.94+Math.random()*.12;e.volume=a*level;e.play().catch(()=>{});effects=effects.filter(x=>!x.ended);effects.push(e)}
let siren=ctx.createOscillator(),gain=ctx.createGain();gain.gain.value=0;siren.connect(gain).connect(out);siren.start()
let score=new Audio();score.preload='auto'
let src=ctx.createMediaElementSource(score),hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),musicVol=ctx.createGain(),pan=ctx.createStereoPanner()
hp.type='highpass';lp.type='lowpass';hp.frequency.value=25;lp.frequency.value=18500;musicVol.gain.value=0
src.connect(hp).connect(lp).connect(pan).connect(musicVol).connect(out)
export function album(start=0){if(!score.src.endsWith('/Drive.mp3'))score.src='Audio/Drive.mp3';score.currentTime=start;score.volume=1;score.play().catch(e=>send('MP3 '+e.message))}
export function soundtrack(where,distance,side,vol,paused){
 if(paused&&!score.paused)score.pause()
 if(!paused&&score.paused&&!score.ended&&score.src&&where!=='off')score.play().catch(()=>{})
 let r=where==='radio',now=ctx.currentTime
 lp.frequency.setTargetAtTime(r?4050:18500,now,.31);hp.frequency.setTargetAtTime(r?310:25,now,.3)
 pan.pan.setTargetAtTime(r?Math.max(-.8,Math.min(.8,side)):0,now,.1)
 musicVol.gain.setTargetAtTime(where==='off'?0:vol*(r?.64/(1+distance*.32):where==='call'?.29:.82),now,.45)
 return {time:score.currentTime,ready:score.readyState,cut:lp.frequency.value}
}
export const endTrack=()=>{score.pause();score.currentTime=0}

export async function theme(url){score.src=url;score.volume=0;try{await score.play()}catch{}}
export function mixSound(t,stage,speed,vol,music,paused){
level=vol;if(recording){if(paused)recording.pause();else if(recording.paused&&!recording.ended)recording.play().catch(()=>{})}let now=ctx.currentTime;out.gain.setTargetAtTime(paused?.08:vol,now,.2)
wind.gain.setTargetAtTime(stage===3?.48:stage>=4?.12:.19,now,1.3);air.frequency.value=stage>=4?420+100*Math.sin(t*.4):1500
engine.gain.setTargetAtTime(stage===3||stage===-1?.079:0,now,.5);motor.frequency.value=46+speed*9
siren.frequency.value=620+170*Math.sin(t*3.8)
gain.gain.setTargetAtTime(stage===2||stage===3?.007:0*(1+Math.sin(t*.39)),now,.5)
}
export function wake(){ctx.resume()}
let takes={},recording=null,emotive=new Set()
export async function voiceFiles(){
try{let items=await (await fetch('Audio/Voices.json',{cache:'no-store'})).json()
for(let row of items)if(row.role==='Emotional')emotive.add(row.line)
for(let row of items)if(row.file&&/^[A-Za-z0-9_/-]+\.(wav|ogg|mp3)$/i.test(row.file))takes[row.line]=row.file
}catch{send('No local voice catalogue')}}
export function speak(line){
speechSynthesis.cancel()
recording?.pause();recording=null
if(takes[line]){
let clip=recording=new Audio('Audio/'+takes[line]);clip.volume=level
clip.play().catch(()=>{if(recording===clip){delete takes[line];speak(line)}});return}
if(!line)return
let [name,words]=line.split('|');if(!words)return
let u=new SpeechSynthesisUtterance(words);u.lang='tr-TR'
let voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('tr'))
u.voice=voices.find(v=>name.startsWith('Lena')?/Emel|Filiz|Female/.test(v.name):/Tolga|Male/.test(v.name))||voices[0]||null
u.pitch=emotive.has(line)?1.19:name.startsWith('Lena')?1.28:name==='Delga'?.86:name==='N–07'?.64:1
u.rate=emotive.has(line)?(/[!?]/.test(words)?1.05:.84):name==='N–07'?.65:name==='Yayın'?1:.92;u.volume=level
if(location.search.includes('test')){u.volume=0;u.onend=()=>send('TTS END '+name);u.onerror=e=>send('TTS ERROR '+e.error)};speechSynthesis.speak(u)}
speechSynthesis.getVoices()
