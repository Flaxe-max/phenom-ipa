import {props} from './keepsakes'
import {titleScene} from './title'
import {ios,controls,fallback} from './touch'
import * as T from 'three'
import {cam,renderer,resize,bank,V,mix,pi,clamp,test,snap} from './init'
import {apartment,U} from './interior'
import {street} from './crisis'
import {service} from './service'
import {group,actor,mat,box,wp,ball,pin} from './model'
import {fx,speak,voiceFiles,wake,album,endTrack,mixSound,soundtrack,pulse} from './audio'
const $=id=>document.getElementById(id),put=(id,v='')=>{if($(id).innerHTML!==v)$(id).innerHTML=v}
$('ui').innerHTML='veil flash black bars hint weave info hud tip title aim act meter sub mobile fade panel loading'.split(' ').map(n=>'<div id="'+n+'"></div>').join('')
put('loading','FEWARE &nbsp; / &nbsp; NOVARA');$('aim').hidden=$('meter').hidden=true
const key='Novara.chapter.two',read=k=>JSON.parse(localStorage.getItem(k)||'null'),cfg={vol:.7,music:.72,sens:1,voice:1,sub:1,res:1,...read('settings')}
const rules=ios?fallback:chrome.webview.hostObjects.sync.novara
let preview=false,h,m,r,a,L,D,B,pack,gun,ph,remote,beads,steam,water,films={},stage='menu',t=0,e=0,dt=0,prev='',line='',paused=true,scene,held={},yaw=0,pitch=.12,vel=V(),job,near,note='',until=0,sound,fxLast=0,ammo=6,remaining=3,recoil=0,finish=0,strafe=0
const defaults=()=>({thread:false,clasp:false,brace:false,eaten:false,heated:false,washed:false,tv:true,pos:null})
let s=defaults(),rule=n=>Number(m.Lena.userData.entity.fields?.[n]??rules.Default(n))
const sat=n=>clamp(n,0,1),smooth=n=>sat(n)**2*(3-2*sat(n)),ramp=(i,j)=>smooth((e-i)/(j-i)),vec=x=>Array.isArray(x)?V(...x):x
const arc=x=>Math.atan2(Math.sin(x),Math.cos(x))
const names=['Drive','Call','Nap','Arrival','Dinner','Escape','Alley']
function view(eye,tgt,fov=48){cam.position.copy(vec(eye));cam.lookAt(vec(tgt));cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function pose(A,parent,pos,y=0,speed=0,action='',sit=0,lean=0){
let o=A.root;if(o.parent!==parent)parent.add(o)
o.visible=true;o.position.copy(vec(pos));o.rotation.set(lean,y,0,'YXZ');o.scale.setScalar(1)
o.children[0].visible=Math.abs(lean)<.25&&sit<.8
if(parent===r.car)o.scale.setScalar(.915)
A.update(t,stage==='Alley'&&speed>0?dt*(e<15?.34:.57):dt,speed,action,false,sit)
}
function attach(o,p,scale=1,y=0,z=0){if(o.parent!==p)p.add(o);o.visible=true;o.position.set(0,0,0);o.scale.setScalar(scale);o.rotation.set(0,y,z)}
function say(v){if(line===v)return;line=v;if(cfg.voice)speak(line);let [sp,words]=v.split('|');put('sub',cfg.sub&&words?'<small>'+sp+'</small>'+words:'')}
function msg(words,d=3){note=words;until=t+d}
function save(){
if(preview)return
if(stage==='Explore'||stage==='Table')s.pos=L.root.position.toArray();else s.pos=null
localStorage.setItem(key,JSON.stringify({stage,s,difficulty,at:sound?.time||0}))
}
function resetInputs(){held={};vel.set(0,0,0)}
function start(n,resume=false){
mode='';opening=false;stage=n;e=0;prev='';job=null;until=0;near=null;pitch=.12;yaw=0;resetInputs();say('');paused=false;put('panel');resetText()
if(n==='Drive'){s=defaults();endTrack();sound=null}
if(n==='Call'&&!sound?.time)album(27)
if(n==='Explore'||n==='Table'){
let p=resume&&s.pos?V(...s.pos):n==='Explore'?wp(m.Lena):V(-2.4,0,3.54)
pose(L,h.scene,p,pi);if(n==='Table')yaw=-.44
if(n==='Explore'&&!sound?.time)album(75)
if(n==='Table')s.tv=true
}
if(n==='Escape'){s.tv=false;endTrack();yaw=.11;pitch=.035}
let door=r.car.getObjectByName('evsedandoorrear_left');if(door)door.rotation.y=0
fallen=false;evac=gone=reload=hitAt=0;r.flash.intensity=0
if(n==='Fight'){pitch=.035;strafe=0;ammo=rule('Magazine');remaining=3;finish=0;recoil=0;r.targets.forEach(j=>j.down=false)}
if(n==='End'){save();if(test===null&&!preview){intro();return}menu('end');return}
save()
}
const sprint=rules.SprintFactor(),radius=rules.AimRadius()
function resetText(){keeps?.reset();put('weave');put('hint');$('flash').style.opacity=0;for(let n of ['info','title','hud','act','mobile','tip'])put(n)
$('aim').hidden=$('meter').hidden=true;$('black').style.opacity=0;$('bars').className=''}
function capture(){if(!ios&&!test&&!document.pointerLockElement)try{renderer.domElement.requestPointerLock()?.catch(()=>{})}catch{}}
async function warm(){if(ios||primed)return;primed=true
let pending=[],oldT=t;put('loading','NOVARA &nbsp; / &nbsp; IŞIK VE MALZEMELER')
await new Promise(res=>setTimeout(res,60))
for(let [i,n] of ['Drive','Escape','Fight','Alley'].entries()){
put('loading','NOVARA &nbsp; / &nbsp; '+(i+1)+' &nbsp; · &nbsp; 4')
stage=n;e=i===0?15:i===2?0:77;dt=.02
if(i<3)road(['curb','ride','Fight'][i],.4)
else{attach(B,D.wrist,1.26);attach(pack,L.back,.78,pi);a.frame(t,dt,'run',9,.2,L,D,B,pack,pose,view);scene=a.scene}
pending.push(renderer.compileAsync(scene,cam))
await new Promise(res=>setTimeout(res,36))
}
pose(L,h.scene,wp(m.Lena));pending.push(renderer.compileAsync(h.scene,cam))
await Promise.all(pending)
for(let [i,n] of ['Drive','Escape','Explore','Alley'].entries()){
put('loading','NOVARA &nbsp; / &nbsp; '+['SABAH','ŞEHİR','EV','GEÇİT'][i])
await new Promise(res=>requestAnimationFrame(res))
stage=n;e=i===0?13:76;dt=.016
if(i<2)road(i===0?'curb':'ride',.4)
if(i===2){scene=h.scene;pose(L,scene,wp(m.Lena),pi);follow(L.root.position)}
if(i===3){scene=a.scene;a.frame(t,dt,'run',8,.4,L,D,B,pack,pose,view)}
renderer.render(scene,cam)
}
pack.visible=false;t=oldT;stage='menu';e=0;tick(.01)
}

let vista,mode='',difficulty=1,opening=false,primed=false,dead=false,loadingRun=false
function soundUI(accept=false){wake();pulse(accept?219:490,accept?.17:.064,accept?.087:.038,accept?82:235);if(accept)fx('belt_handle_1',.25)}
$('panel').addEventListener('pointerover',v=>{if(v.target.closest('button')&&!v.target.closest('button').contains(v.relatedTarget))soundUI()})
$('panel').addEventListener('click',v=>{if(v.target.closest('button'))soundUI(true)},true)
$('panel').addEventListener('click',event=>{if(opening&&event.target!==$('begin')){soundUI(true);enterMenu()}})
function splash(){
mode='start';opening=true
put('panel','<h1>PHENOM</h1><h2>THE FALL OF NOVARA</h2><button id="begin">Herhangi bir tuşa bas</button>')
$('begin').onclick=enterMenu}
function enterMenu(){wake();opening=false;menu()}
function choose(){
mode='difficulty'
put('panel','<h1>PHENOM</h1><h2>THE FALL OF NOVARA</h2><div id="chapter">Zorluk seç</div>'+['Hikâye<span>Geniş zaman aralığı ve daha yavaş saldırılar</span>','Normal<span>Dengeli keşif ve mücadele</span>','Zor<span>Daha kısa tepki süresi ve daha hassas nişan</span>','Geri'].map(x=>'<button>'+x+'</button>').join(''))
$('panel').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>i===3?menu():launch(i))}
async function launch(i){
if(loadingRun)return
difficulty=i;loadingRun=true;mode='loading';put('panel');put('loading','NOVARA &nbsp; / &nbsp; O SABAH')
capture()
await new Promise(res=>setTimeout(res,530))
try{await warm();localStorage.removeItem('PHENOM.novara.v3');start('Drive');put('loading')}
catch(err){send('LOAD '+err.stack);put('loading');menu()}
finally{loadingRun=false}}
function buttonNav(v){
if(loadingRun)return true
if(mode==='loss'){if(['KeyE','KeyQ'].includes(v.code)){tipPage=(tipPage+(v.code==='KeyE'?1:2))%3;drawLoss()}if(v.code==='KeyR')$('panel').querySelector('button').click();return true}
if(opening){v.preventDefault();soundUI(true);enterMenu();return true}
if(!paused)return false
if(v.code==='Escape'&&mode==='difficulty'){menu();return true}
if(['ArrowDown','ArrowUp','KeyW','KeyS'].includes(v.code)){
let b=[...$('panel').querySelectorAll('button')],idx=b.indexOf(document.activeElement)
if(b.length){b[(idx+(v.code==='ArrowDown'||v.code==='KeyS'?1:-1)+b.length)%b.length].focus();soundUI()}return true}
return false}

function menu(type='menu'){mode=type;opening=false;
paused=true;document.exitPointerLock?.();resetInputs()
if(type==='menu'){preview=false;stage='menu';resetText();say('');endTrack()}
speechSynthesis.pause()
let current=read(key),title=type==='menu'?'AÇILIŞ &nbsp; / &nbsp; NOVARA':type==='end'?'PROLOG &nbsp; / &nbsp; SON':'DURAKLATILDI'
let rows=[]
if(type==='pause')rows.push(['Sürdür',()=>{paused=false;put('panel');speechSynthesis.resume()}])
if(type==='menu'&&current)rows.push([current.stage==='End'?'13 yıl sonra':'Devam et',()=>{
difficulty=current.difficulty??1;s=current.s;if(current.stage==='End')later();else{if(current.stage==='Explore')album(current.at);start(current.stage,true)}}])
if(type==='end'&&!preview)rows.push(['13 yıl sonra',later])
if(type==='menu')rows.push(['Yeni oyun',choose])
if(type==='pause'&&films[stage])rows.push(['Sinematiği atla',()=>start(rules.Next(stage))])
if(type!=='end')rows.push(['Ayarlar',()=>settings(type)])
if(type!=='menu')rows.push(['Ana menü',()=>menu()])
if(ios&&type==='menu')rows.push(['Başlatıcıya dön',()=>send('HOME')]);if(!ios)rows.push(['Çıkış',()=>send('exit')])
put('panel','<h1>PHENOM</h1><h2>THE FALL OF NOVARA</h2><div id="chapter">'+title+'</div>'+rows.map(([v])=>'<button>'+v+'</button>').join('')+'<footer>FEWARE &nbsp; / &nbsp; F11 &nbsp; Tam ekran &nbsp; · &nbsp; F8 &nbsp; Sahneler</footer>')
$('panel').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{wake();speechSynthesis.resume();rows[i][1]();if(!paused)capture()})
}
function previewScenes(){
let list={Drive:'Sabah yolculuğu',Call:'Telefon',Explore:'Serbest keşif',Nap:'Akşamüstü',Arrival:'Bileklik',Table:'Masaya otur',Dinner:'Akşam yemeği',Escape:'Arka koltuk',Fight:'Yol kapalı',Alley:'Geçit'}
put('panel','<h3>Sahne önizleme</h3><div id="chapter">FEWARE &nbsp; / &nbsp; Oyun kaydın korunur</div><section class="sceneGrid">'+Object.values(list).map(v=>'<button>'+v+'</button>').join('')+'</section><button>Ana menü</button>')
$('panel').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
let n=Object.keys(list)[i];if(!n)return menu()
preview=true;s=defaults();speechSynthesis.resume();wake();start(n);capture()})
}
function intro(){
stage='intro';paused=true;document.exitPointerLock?.();speechSynthesis.cancel();endTrack();resetText();put('panel');$('black').style.opacity=1
if(ios){window.afterIntro=later;window.webkit.messageHandlers.novara.postMessage('intro');return}
let v=document.createElement('video'),skip=document.createElement('button')
v.style.cssText='position:fixed;inset:0;width:100%;height:100%;background:black;object-fit:contain;z-index:55'
skip.style.cssText='position:fixed;bottom:6%;right:5%;z-index:56;font-size:14px;padding:12px;color:white;text-shadow:0 1px 4px black'
skip.textContent='Geç ›';document.body.append(v,skip);v.playsInline=true;v.volume=cfg.vol
let done=()=>{v.pause();if(test==='Intro'){send('exit');return}later()}
skip.onclick=v.onended=done
v.onerror=()=>{send('INTRO ERROR '+v.error?.code);done()}
v.onplaying=()=>{send('INTRO PLAY '+v.videoWidth+' '+v.duration);if(test==='Intro')setTimeout(done,800)}
v.src='Movies/intro.mp4';v.play().catch(()=>{v.controls=true})
}
function later(){location.replace('later.html')}
function settings(back){
let fields=[['vol','Genel ses',0,1,.05],['music','Müzik',0,1,.05],['sens','Fare hassasiyeti',.2,2,.1],['res','Çözünürlük',.55,1,.05],['voice','Seslendirme',0,1,1],['sub','Altyazı',0,1,1]]
put('panel','<h3>Ayarlar</h3>'+fields.map(([k,n,min,max,step])=>'<label>'+n+'<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+cfg[k]+'"></label>').join('')+'<button>Geri</button>')
$('panel').querySelectorAll('input').forEach((b,i)=>b.oninput=()=>{cfg[fields[i][0]]=+b.value;localStorage.setItem('settings',JSON.stringify(cfg));resize(cfg.res);if(!cfg.voice)speechSynthesis.cancel()})
$('panel').querySelector('button').onclick=()=>menu(back)
}
onresize=()=>resize(cfg.res);onresize()
onblur=()=>{if(!paused&&!test)menu('pause')}
onkeyup=v=>held[v.code]=false
onkeydown=v=>{
let k=v.code;if(v.repeat||buttonNav(v))return
if(k==='F8'&&stage==='menu'){v.preventDefault();previewScenes();return}
if(stage==='intro')return
if(k==='F11'){v.preventDefault();send('full');return}
if(k==='Escape'||k==='KeyP'){if(!paused)menu('pause');else if(stage!=='menu'&&stage!=='End')$('panel').querySelector('button')?.click();return}
if(paused)return
if(job?.k==='desk'&&['KeyA','KeyS','KeyD'].includes(k)){press(k.slice(-1));return}
held[k]=true
if(k==='KeyE')use()
if(k==='KeyR'&&stage==='Fight')loadMag()
if(k==='Space'&&stage==='Fight')shoot()
}
onmousemove=v=>{if(!paused&&(document.pointerLockElement||v.buttons||stage==='Fight'))turn(v.movementX*.0028*cfg.sens,v.movementY*.0025*cfg.sens)}
function turn(x,y){
if(!['Fight','Explore','Table','Escape'].includes(stage))return
let lim=stage==='Fight'?.69:stage==='Escape'?2.39:Infinity
yaw=clamp(yaw+x,-lim,lim);pitch=clamp(pitch+y,-.52,.72)
}
renderer.domElement.onmousedown=v=>{if(!paused){capture();if(!v.button)shoot()}}
const axis=(a,b)=>Number(!!held[a])-Number(!!held[b])
function foot(speed){if(speed>.25&&t>fxLast){fxLast=t+.64/Math.max(1,speed);fx('footstep_'+Math.floor(t*18)%5,.32)}}
function loadMag(){
if(fallen||!remaining||reload>0||ammo>=rule('Magazine'))return
reload=1.47;fx('metal_latch')}
function shoot(){
if(stage!=='Fight'||paused||remaining<=0||recoil>0||reload||fallen)return
if(!ammo){loadMag();return}
ammo--;recoil=.29;fx('shot')
let dir=cam.getWorldDirection(V()),ray=new T.Ray(cam.position,dir)
let pick=r.targets.filter(j=>!j.down&&wp(j.node).sub(cam.position).dot(dir)>0).map(j=>[j,ray.distanceToPoint(wp(j.node))]).sort((x,y)=>x[1]-y[1])[0]
let n=rules.Hit(remaining,!!pick&&pick[1]<radius*[1.36,1,.79][difficulty])
if(n<remaining){pick[0].down=true;remaining=n;hitAt=t;fx('metal_latch',.41)}
if(!remaining){finish=t+1.33;msg('Delga|Lena!',1)}
}
function drawLoss(){
let tips=['Boyundaki ışık yanıp sönerken hedefi çemberin ortasına getir.','Yaklaşanı önce durdur. A ve D ile görüş açını değiştir.','Çember daralınca tekrar ateş et. R ile şarjör değiştir.']
let a=tipPage===1
put('panel','<div class="loss"><h2>BAĞLANTI KURULDU</h2><svg viewBox="0 0 440 140" fill="none" stroke-linecap="round"><g stroke="#c3bfac" stroke-width="2"><circle cx="108" cy="70" r="54"/><circle cx="108" cy="70" r="42" opacity=".44"/><path d="M38 70h38m64 0h38M108 1v35m0 68v35M220 16v108"/></g><circle cx="108" cy="70" r="6" fill="#fdbe78"/><g transform="translate(320 67) rotate('+(a?23:0)+')" stroke="#aaa99f" stroke-width="13"><circle cx="9" cy="-42" r="9" fill="#aaa99f"/><path d="M5 -21l-11 42 -28 22 -30 -6 M-6 21l29 8 16 34 M0 -14l-30 11 -13 25 M3 -14l23 21 22 -25"/><path d="M-5 -11l-6 24" stroke-width="22"/><path d="M0 -24h13" stroke="#fdbe78" stroke-width="5"/></g></svg><p>'+tips[tipPage]+'</p><button>R　 Tekrar dene</button><button>Q / E　 İpucu '+(tipPage+1)+' / 3</button><button>Ana menü</button></div>')
$('panel').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i===0){start('Fight');capture()}else if(i===1){tipPage=(tipPage+1)%3;drawLoss()}else menu()})}
function fail(){
resetInputs();resetText();say('');paused=true;document.exitPointerLock?.();mode='loss';drawLoss()}
function grip(dir,kick=0){
attach(gun,scene);gun.position.copy(wp(D.hand));gun.lookAt(gun.position.clone().add(dir));gun.rotateX(-kick);gun.rotateY(-pi/2);gun.translateX(.046);gun.position.y+=.032}
function battle(local,car,limit){
if(!remaining&&t>finish){rescue(local,car);return}
let nearest=r.targets.findIndex(j=>!j.down),danger=remaining?sat((e-nearest*1.97)/limit):0
if(danger>=1&&!fallen){fallen=true;gone=t;fx('cloth_2');pulse(71,1.45,.61,29)}
if(fallen){
let d=t-gone
pose(D,r.scene,local(1.76-strafe,0,-.97),car.rotation.y,0,'take')
let neck=wp(D.head).add(V(0,-.126,0))
let device=r.targets[nearest].node,chip=wp(device)
let target=neck.clone().lerp(chip,.16)
implant.visible=true;implant.rotation.y=car.rotation.y;implant.position.copy(chip).lerp(neck.clone().add(V(.079,0,.008).applyQuaternion(car.quaternion)),smooth(d/.61))
view(local(2.7-strafe,1.63,-.69),target,41-17*sat(d))
cam.rotateZ(.21*sat(d));$('aim').hidden=true;put('hud');put('info');put('act')
$('flash').style.opacity=1;$('black').style.opacity=smooth((d-.93)/.37)
if(d>.38&&d-dt<=.38){fx('metal_latch');pulse(1380,.95,.17,56);msg('Lena|Baba!',.88)}
if(d>1.58)fail();return}
if(remaining)strafe=clamp(strafe+axis('KeyD','KeyA')*dt*1.53,-1.64,.53)
if(reload>0){reload=Math.max(0,reload-dt);if(!reload){ammo=rule('Magazine');fx('metal_latch')}}
let pos=local(1.76-strafe,0,-.97),eye=local(1.31-strafe,1.54,-2.05),goal=local(1.31-strafe-6*Math.sin(yaw),1.54-6*pitch,6*Math.cos(yaw)-2.05)
let dir=goal.clone().sub(eye).normalize(),kick=Math.sin(recoil/.29*pi)*recoil/.29,drop=Math.sin(reload/1.47*pi),up=V(0,1,0)
let sway=Math.sin(t*3.8)*.009
pose(D,r.scene,pos,car.rotation.y-yaw,0,'aim')
let right=dir.clone().cross(up)
let palm=pos.clone().addScaledVector(dir,.69-.29*drop-.12*kick).addScaledVector(right,.165).addScaledVector(up,1.408+sway+.09*kick-.38*drop)
D.reach('Right',palm);D.reach('Left',wp(D.hand).addScaledVector(right,-.086).addScaledVector(up,-.044-.24*drop))
grip(dir,.26*kick-.86*drop);attach(B,D.wrist,1.24)
view(eye,goal,49+2*drop);r.flash.position.copy(gun.position).addScaledVector(dir,.19);r.flash.intensity=Math.max(0,recoil-.21)*250
cam.rotateX(kick*.046+sway*.11);cam.rotateZ(kick*.014)
recoil=Math.max(0,recoil-dt)
$('flash').style.opacity=smooth((danger-.53)/.47)*(.68+.25*Math.sin(t*9))
$('aim').className='cross';$('aim').style.scale=1+kick*.97+drop*.5;$('aim').style.borderColor=hitAt&&t-hitAt<.24?'#ffad60':'#fff9'
put('info','DELGA &nbsp; / &nbsp; Lena’yı koru<br>Boyunlarındaki ışıklara nişan al')
put('hud','A D &nbsp; Yer değiştir &nbsp; · &nbsp; Sol tık &nbsp; Ateş &nbsp; · &nbsp; R &nbsp; Doldur &nbsp; &nbsp; '+ammo+' / '+rule('Magazine'))
put('act',reload?'Dolduruluyor…':ammo?'':'<kbd>R</kbd> Yeniden doldur');$('aim').hidden=!remaining||!!reload}
function rescue(local,car){
let d=t-finish,u=(a,b)=>smooth((d-a)/(b-a)),door=car.getObjectByName('evsedandoorrear_left')
if(!evac){resetText();evac=1;msg('Delga|Kemerini çöz, buradayım.',2.6)}
$('bars').className='active'
if(door)door.rotation.y=-1.21*u(1.25,2.44)
if(evac===1&&d>1.29){evac++;fx('door_open_1')}
if(evac===2&&d>3.05){evac++;fx('belt_handle_1');msg('Lena|Elim titriyor. Bir saniye…',2.61)}
if(evac===3&&d>6.15){evac++;msg('Delga|Bana bak. Derin bir nefes. İyi misin?',3.17);fx('cloth_2')}
if(evac===4&&d>9.49){evac++;msg('Lena|İyiyim. Hadi gidelim.',2.28)}
let exit=u(3.6,6.1),stand=u(5.25,6.8),back=u(1,3.5),run=u(10.72,12.25)
let x=mix(1.76-strafe,1.49,u(0,1))+.61*u(1.25,2.44)+run*.59,z=-1.08-.18*back-.62*u(4.4,6.4)-2.98*run
let y=car.rotation.y
pose(D,r.scene,local(x,0,z),y-pi/2*u(0,1.1)+.69*back-2.27*u(10,11.3),run>0?2.87:0,'talk')
pose(L,r.scene,local(.36+1.03*exit+.34*stand,-.004+.155*(1-stand),- .844-.56*exit-2.91*run),y+1.65*u(.3,3)+1.44*u(10.4,11.7),run>0?2.81:0,'talk',1-stand)
let breath=.07*Math.sin(t*6.7)*(1-run)
D.bones.Spine.rotateX(.16+breath+.24*(1-stand));L.bones.Spine.rotateX(.22*exit*(1-stand)+breath)
D.reach('Left',local(1+.82*u(1.25,2.44),.79,-1.17+.55*u(1.25,2.44)),u(.4,1.25)-u(2.5,3))
let together=u(3,4.8)-u(7.6,8.7)
let palms=local(1.67,1.14+.07*exit,-1.32-.18*exit);D.reach('Left',palms,together);L.reach('Left',wp(D.wrist),together)
attach(B,D.wrist,1.24)
if(d<1.1){D.reach('Right',local(x+.16,.9,z-.08));grip(V(0,-.95,.2))}
if(d<2.9)view(local(4.42,1.47,.86),local(1.12,1,-.97),49)
else if(d<6.35)view(local(2.36,1.36,-2.91),wp(L.head).add(V(0,-.15,0)),43)
else if(d<10.6)view(local(1.09,1.55,-3.58),local(1.98,1.41,-1.76),47)
else view(local(4.27,1.21,-6.61),local(2.24,1.22,z),55)
if(d>=12.18)start(rules.Next(stage))}

const spots={radio:'Radyoyu incele',drawer:'İp makarasını al',gunCabinet:'Boncukları ve klipsi al',desk:'Bilekliği ör',meal:'Yemeği ısıt',tv:'Haberleri izle',sink:'Yüzünü yıka',picture:'Fotoğrafa bak',jacket:'Babamın dolabı',dadDesk:'Eski mektubu oku',bed:'Yatağa bak',seatL:'Masaya otur'}
function nearby(p){
let best=rule('Reach'),choice=null
for(let k of stage==='Table'?['seatL']:Object.keys(spots).filter(k=>k!=='seatL')){
let o=m[k],q=wp(o),dist=Math.hypot(q.x-p.x,q.z-p.z)
if(!o.visible||Math.abs(q.y-p.y)>1.51||dist>=best||Math.abs(p.x)<1.11&&p.z<2.58)continue
best=dist;choice=k
}
return choice}
function use(){
if(job||!near)return
let k=near
if(k==='seatL'){start('Dinner');return}
if(k==='desk'&&!rules.CanCraft(s.thread,s.clasp)){msg(s.thread?'Lena|Boncuklar aşağıda, mutfak çekmecesinde.':'Lena|Önce çekmecemdeki ipi almalıyım.');return}
if(k==='desk'&&s.brace){msg('Lena|Tam oldu.');return}
let v={radio:'Lena|Bu şarkıyı çok seviyorum.',drawer:s.thread?'Lena|Hepsini aldım.':'Lena|İp burada. Umarım yeter.',gunCabinet:s.clasp?'Lena|Hepsini aldım.':'Lena|İşte buradalar. Mavi olanlar babamın gözleriyle aynı renk.',desk:'',meal:s.eaten?'Lena|Biraz da babama kalsın.':s.heated?'Lena|Biraz tuzlu olmuş, baba.':'Lena|Güzel görünüyor. Babam yine bir orduya yetecek kadar yapmış.',tv:'N24|PHENOM Industries bugün yeni arayüz merkezini Novara’da hizmete açtı.',sink:'Lena|Tamam. Şimdi uyandım.',picture:'Lena|Bu, üçümüzün son yazıydı. Annemi özlüyorum.',jacket:'Lena|Babam hâlâ bu ceketi saklıyor.',dadDesk:'Lena|“Delga, bir gün buraya da uğra. Aras.”',bed:'Lena|Beş dakika daha mı? Hayır, kalktım artık.'}[k]
msg(v,5.1);fx(keeps.slots[k]?'creak_1':k==='desk'?'belt_handle_2':k==='dadDesk'?'book_open':'cloth_1')
job={k,start:t,duration:k==='tv'?6:k==='picture'||k==='meal'||k==='gunCabinet'?5.1:3.45}
vel.set(0,0,0)
}
function complete(k){
job=null;keeps.reset();put('weave');h.bowls[0].visible=false
if(k==='drawer')s.thread=true
if(k==='gunCabinet')s.clasp=true
if(k==='sink')s.washed=true
if(k==='meal'){if(s.heated)s.eaten=true;else s.heated=true}
if(k==='desk'){s.brace=true;if(rules.CanRest(s.brace)){start('Nap');return}}
save()}
function walk(p,x,z){
let y=p.y
if(Math.abs(x)>6.53||Math.abs(z)>5.33)return false
if(Math.abs(x)<1.06){
if(y<.01&&z< -3.08||y>=3.24&&z>2.51)return false
let f=sat((2.5-z)/5.6)*U;if(Math.abs(y-f)>.25)return false;y=f
}else if(y>.02&&y<U-.02)return false
if(h.solid.some(b=>y+.16<b.max.y&&y+1.25>b.min.y&&x>b.min.x-.165&&x<b.max.x+.165&&z>b.min.z-.165&&z<b.max.z+.165))return false
p.set(x,y,z);return true}
function follow(p){
let dir=V(Math.sin(yaw),0,-Math.cos(yaw)),side=V(-dir.z,0,dir.x),target=p.clone().add(V(0,1.27,0)),arm=dir.clone().multiplyScalar(-1.91*Math.cos(pitch)).addScaledVector(side,.38).add(V(0,.22+Math.sin(pitch)*1.86,0))
let d=arm.length(),ray=new T.Ray(target,arm.normalize())
for(let b of h.blocks){let pt=ray.intersectBox(b,V());if(pt)d=Math.min(d,Math.max(.07,pt.distanceTo(target)-.14))}
let eye=ray.at(d,V());eye.x=clamp(eye.x,-6.56,6.56);eye.z=clamp(eye.z,-5.38,5.38)
if(p.y<.3)eye.y=Math.min(eye.y,2.88)
if(p.y>3)eye.y=Math.max(eye.y,3.49)
L.root.visible=eye.distanceTo(target)>.58
view(eye,target.addScaledVector(dir,1.47).addScaledVector(side,.38).add(V(0,-1.47*Math.sin(pitch),0)),61)}
function explore(){
let o=L.root,p=o.position,k=job?.k,table=stage==='Table'
let dir=V(axis('KeyD','KeyA'),0,axis('KeyS','KeyW')).normalize().applyAxisAngle(V(0,1,0),-yaw),speed=rule('WalkSpeed')*(held.ShiftLeft?sprint:1)
if(!job){
vel.lerp(dir.multiplyScalar(speed),1-Math.exp(-dt*rule(dir.length()?'Acceleration':'Braking')))
let n=Math.max(1,Math.ceil(dt*vel.length()/.055))
for(let i=0;i<n;i++){walk(p,p.x+vel.x*dt/n,p.z);walk(p,p.x,p.z+vel.z*dt/n)}
}
let v=k?wp(m[k]).sub(p):vel
if(v.length()>.08)o.rotation.y+=arc(Math.atan2(v.x,v.z)-o.rotation.y)*(1-Math.exp(-dt*rule('TurnRate')))
L.root.visible=true;L.update(t,dt,vel.length(),job?'take':'',k==='sink');foot(vel.length())
if(table){pose(D,h.scene,[-4.68,0,-3.92],pi);attach(B,D.wrist,1.26)}
near=nearby(p)
let obj=table?'Mutfak  /  Sandalyeye otur':!s.thread?'Odan  /  Çekmecenden ipi al':!s.clasp?'Alt kat  /  Mutfak çekmecesinden boncukları al':'Odan  /  Masada bilekliği ör'
put('info','<small>'+(table?'19.42':'08.17')+' &nbsp; · &nbsp; NOVARA</small><br>'+obj)
put('hud',e<14?'WASD &nbsp; Yürü &nbsp; · &nbsp; Shift &nbsp; Hızlan &nbsp; · &nbsp; Fare &nbsp; Bak':'')
put('tip',e<14?'P &nbsp; Duraklat':'')
put('act',!job&&near?'<kbd>E</kbd> '+(near==='meal'&&s.heated?(s.eaten?'Tencereye bak':'Yemeği ye'):(near==='drawer'&&s.thread||near==='gunCabinet'&&s.clasp)?'Çekmeceye bak':spots[near]):'')
if(job)inspect(k);else{follow(p);markSpots(p,table);$('meter').hidden=true}
}
let keeps,braceHome,matPad,implant
const seq='ASDDASDASSADSDADSA'
function markSpots(p,table){
cam.updateMatrixWorld()
let dots=''
for(let k of table?['seatL']:Object.keys(spots).filter(x=>x!=='seatL')){
let o=m[k],b=wp(o)
if(!o.visible||Math.abs(b.y-p.y)>1.51||Math.hypot(b.x-p.x,b.z-p.z)>3.35)continue
b.y+=({drawer:1.04,gunCabinet:.96,bed:.71,picture:.15,desk:.89,dadDesk:.88,jacket:1.27,seatL:.76,sink:.82,tv:.38}[k]??.15)
let d=b.clone().sub(cam.position),len=d.length(),ray=new T.Ray(cam.position,d.normalize())
if(k!==near&&h.blocks.some(bb=>{let x=ray.intersectBox(bb,V());return x&&x.distanceTo(cam.position)<len-.62}))continue
b.project(cam);if(Math.abs(b.z)>1||Math.abs(b.x)>.97||Math.abs(b.y)>.92)continue
dots+='<i class="'+(k===near?'pick':'')+'" style="left:'+50*(1+b.x)+'%;top:'+50*(1-b.y)+'%"></i>'
}
put('hint',dots)}
function press(letter){
let j=job
if(j?.k!=='desk'||j.end)return
let d=t-j.beat
if(Math.abs(d)>[.43,.3,.21][difficulty]||seq[j.done]!==letter){
pulse(115,.09,.065,52);j.miss=t;return}
j.done++;j.hit=t;j.miss=-10
fx('belt_handle_2',.32);pulse(410+j.done*16,.092,.058,750)
if(j.done===seq.length){j.end=t;fx('metal_latch');msg('Lena|Tam oldu. Çok beğenecek.',2.6)}
else j.beat=t+Math.max(rule('CraftSeconds')/18,[1.47,1.15,.95][difficulty])}
function craft(){
let j=job
if(!j.beat){
j.beat=t+2;j.done=0;j.hit=j.miss=-10
put('weave',[...'ASD'].map(x=>'<section><i>'+x+'</i><b>'+x+'</b></section>').join('')+'<aside></aside>')
$('weave').querySelectorAll('i').forEach(i=>i.onpointerdown=()=>press(i.textContent))}
if(!j.end&&t-j.beat>[.43,.3,.21][difficulty]){j.beat=t+1.35;j.miss=t;pulse(135,.13,.063,67)}
let bad=t-j.miss<.57,hit=t-j.hit<.27
$('weave').querySelectorAll('section').forEach((o,i)=>{
let b=o.lastChild;b.hidden=seq[j.done]!=='ASD'[i];b.style.top=clamp(82+(t-j.beat)*47,4,97)+'%'
o.firstChild.style.background=bad?'#8a493b':hit?'#628b78':'#151b17aa'})
$('weave').lastChild.textContent=bad?'Tekrar dene':j.done+' / 18   ·   '+(j.end?'TAMAMLANDI':'BONCUK')
put('hud',j.end?'':'Harf çembere geldiğinde aynı tuşa bas')
let b=braceHome.clone(),c=b.clone().add(V(-.064,.022,.042))
view(c.clone().add(V(.023,.36,.151)),c,37)
matPad.visible=true;beads.visible=true;beads.position.copy(b)
beads.children.forEach((o,i)=>{
let f=smooth(j.done-i-1+sat((t-j.hit)/.32)),a=i*pi/9
o.position.set(mix((i%6-2.5)*.029,.055*Math.cos(a),f),.022+.043*Math.sin(f*pi),mix((Math.floor(i/6)-1)*.024+.104,.055*Math.sin(a),f))
o.scale.setScalar(i===j.done?1.16+.09*Math.sin(t*6):1)})
if(j.end&&t-j.end>2.65)complete('desk')}
function inspect(k){
let j=job,q=sat((t-j.start)/j.duration),b=wp(m[k]),f=smooth(q*4)-smooth((q-.78)/.22)
$('bars').className='active';put('info');put('tip');put('hud');put('hint')
$('meter').hidden=true;L.root.visible=false
if(k==='desk')return craft()
if(k==='tv'){b=wp(h.tv);view(b.clone().add(V(.1,.06,1.03)),b,34)}
else if(keeps.slots[k]){
let {o,bits,z}=keeps.slots[k]
o.position.z=z+f*.365
bits.visible=!(k==='drawer'?s.thread:s.clasp)&&q<.7
bits.position.y=.013+.19*smooth((q-.52)/.18)
bits.position.z=-.163+.16*smooth((q-.52)/.18)
let g=wp(o);g.x+=.134
view(g.clone().add(V(-.52,.87,.29-.24*q)),g,37)
L.reach('Right',wp(bits),f)
if(!j.latch&&q>.64){j.latch=true;fx('metal_latch',.55)}
}else{
let [y,x,dy,z,fov]=({radio:[.079,.18,.23,-.92,39],picture:[0,-.1,.095,-.68,34],meal:[.086,.2,.63,.59,45],sink:[.72,.91,.55,.21,48],bed:[.64,1.7,.89,1.32,57],dadDesk:[.85,.43,.78,1.09,45],jacket:[1.27,1.35,.09,.12,49]})[k]
if(k==='picture')b=wp(keeps.mount)
b.y+=y
view(b.clone().add(V(x+.069*q,dy,z).multiplyScalar(1-.072*smooth(q))),b,fov)
if(k==='meal'){
if(keeps.lid){keeps.lid.position.copy(keeps.origin);keeps.lid.position.y+=.31*f;keeps.lid.position.x-=.31*f}
steam.visible=true;steam.position.copy(b);steam.children.forEach((o,i)=>{o.material.opacity=.073*(1-(t+i*.31)%1);o.position.y=.01+((t+i*.31)%1)*.29;o.position.x=.071*Math.sin(2*t+i)})
if(s.heated&&!s.eaten){let bowl=h.bowls[0];bowl.visible=true;bowl.position.copy(b).add(V(.27,.09*f,.19))}}
if(k==='sink')water.visible=true}
if(q===1)complete(k)}


function phone(A,from,q=1){
let b=wp(A.head).add(V(-.112,.009,.048).applyQuaternion(A.root.getWorldQuaternion(new T.Quaternion())))
let target=from.clone().lerp(b,q)
A.reach('Right',target.clone().add(V(0,-.088,-.017)));if(q>.09){attach(ph,A.root.parent);ph.position.copy(A.root.parent.worldToLocal(target));ph.rotation.set(-.2,pi/2+A.root.rotation.y,.1)}
}
function eyes(A,x,y,z,fov=36){
let p=wp(A.head).add(V(0,.041,0));view(p.clone().add(V(x,y,z)),p,fov)}
function bed(k,q){
let nap=stage==='Nap',b=wp(m.bed),rest=nap?ramp(15.6,18.8)-ramp(31,36):1-ramp(1.8,6),rise=nap?1-ramp(15,17)+ramp(51,54):ramp(71,75.8)
let p=b.clone().add(V(.695-.47*rest+.45*rise,.16*(1-rise)+.54*rest,.366+.42*rest))
let turn=mix(pi/2,0,rest)
pose(L,h.scene,p,turn,0,'',sat(1-rest-rise),-rest*pi/2)
let take=nap?ramp(32,36)-ramp(51,53):ramp(3.2,5.5)-ramp(67,70)
if(take>0){
m.phone.visible=h.screen.visible=take<.095
if(!nap)phone(L,wp(m.phone),take)
else{
let v=wp(L.head).add(V(.27,-.22,.07));L.reach('Right',v);L.reach('Left',v.clone().add(V(.03,-.02,-.086+Math.sin(t*19)*.02)))
attach(ph,h.scene);ph.position.copy(v);ph.rotation.y=pi/2
}}
if(k==='ring'){let p=wp(m.phone);view(p.clone().add(V(.1,.35,.26)),p,38)}
else if(k==='dusk'||k==='wake'||k==='lie')view([-2.75,4.91,2.28],[-5.03,4.19,.22],38)
else if(k==='room'||k==='rise')view([-2.12,4.82,2.43-q*.32],[-4.21,4.23,.61],48)
else if(k==='bedTalk'||k==='sit'||k==='hang')eyes(L,1.28,.11,.74+q*.13,35)
else view([-2.31,4.77,1.41],[-4.48,4.33,.21],39)
}
function stair(u){
let z=mix(-3.78,3.62,u)
return V(0,U*sat((2.5-z)/5.6),z)}
function path(list,u){
let n=list.length-1,i=Math.min(n-1,Math.floor(sat(u)*n)),p=vec(list[i]).clone(),b=vec(list[i+1])
return [p.clone().lerp(b,u*n-i),Math.atan2(b.x-p.x,b.z-p.z)]}
function nap(k,q){
if(e<5){pose(L,h.scene,[-3.69,U,-3.79],pi,0,'take');eyes(L,.79,.17,-.56,41)}
else if(e<10)view([-2.2,1.64,3.1],[-3.7,1.62,-3.9],32)
else if(e<15){pose(L,h.scene,[-5.85,U,1.11],-pi/2);view([-3.81,4.81,2.74],[-6.03,4.45,.7],37)}
else if(e<54){
bed(k,q)
if(k==='message'||k==='typing'){
let draft='Baba, ben uyuyakalmışım'.slice(0,Math.max(0,Math.floor((e-46)*4.9)))
put('mobile','<header>19.32 &nbsp; &nbsp; &nbsp; ▴▴▴</header><strong>Baba</strong><small>3 cevapsız arama</small><p>10 dakikaya evdeyim.</p><p>Neden aramalarımı açmıyorsun?</p><section>'+draft+'│</section><aside>Q W E R T Y U I O P Ğ Ü<br>A S D F G H J K L Ş İ<br> Z X C V B N M Ö Ç</aside>')
}
}else if(e<60){
let [p,y]=path([[-4.04,U,.37],[-3,U,-1.4],[-2.67,U,-3.77],[0,U,-3.77]],q)
pose(L,h.scene,p,y,2.44);view([-1.64,4.84,-4.42],p.clone().add(V(0,1,0)),62);foot(2.4)
}else{
let b=stair(sat((e-60)/5));if(e>65)b.z+=ramp(65,67)
pose(L,h.scene,b,0,e<67?2.9:0);view([.56,1.75,5.31],b.clone().add(V(0,1,0)),53);foot(2.6)}
}
function arrival(k,q){
let hug=ramp(2,5)-ramp(11,15),gift=ramp(18,23)-ramp(31,34),door=ramp(0,4)
let p=V(-.11,0,4.42-.93*door+.224*hug),b=wp(m.Delga).lerp(V(.02,0,4.28-.19*hug),door)
pose(L,h.scene,p,.12,0,gift?'take':'');pose(D,h.scene,b,pi+.12,e<4?1.1:0,gift?'offer':'talk')
if(hug>0){D.head.rotateX(.32*hug);L.head.rotateY(.45*hug)}
if(hug>0)for(let d of [-1,1]){
L.reach(d>0?'Left':'Right',b.clone().add(V(.252*d,1.24,.024)),hug)
D.reach(d>0?'Left':'Right',p.clone().add(V(-.19*d,1.19,-.028)),hug)}
if(gift>0){
let v=V(-.18,1.1,3.87)
D.reach('Left',v,gift);L.reach('Right',v,gift);L.reach('Left',v.clone().add(V(.1,0,0)),gift)}
attach(B,e<25?L.hand:D.wrist,e<25?.84:1.26)
if(k==='wrist'||k==='gift'){let v=wp(B);view(v.clone().add(V(-.428,.24+q*.068,-.09)),v,30)}
else if(k==='faceD')eyes(D,.71,.07,-.96)
else if(k==='faceL')eyes(L,.55,.13,.7)
else if(k==='kitchen')view([-2.4,1.3,3.45],[-4,1,.8])
else if(k==='open')view([.68,1.54,2.66],[0,1.34,4.52],54)
else view([-1.82+q*.166,1.62,3.57],[0,1.32,3.93],43)}
function dinner(k,q){
let seat=wp(m.seatL),d=wp(m.seatD),c=wp(m.gunCabinet),p=d.clone(),y=0,move=0,sit=ramp(11,14)-ramp(62,64)
pose(L,h.scene,seat,pi+(e>=45&&e<58?.44:0),0,'',ramp(0,2))
if(e<11){
;[p,y]=path([[-4.81,0,-3.91],[-5.29,0,-1.4],[-5.34,0,.21],[-5.34,0,.21],d],e/11);move=e<5.5||e>8.25?1.32:0
if(e>=5.5&&e<=8.25)y=pi/2
}else if(e>=64&&e<69){
;[p,y]=path([d,[-2.61,0,-.42],[-1.74,0,1.35],[-1.62,0,3.47],[0,0,3.5]],(e-64)/5);move=1.61
}else if(e>=69&&e<75){p=stair(1-q);y=pi;move=1.42}
else if(e>=75&&e<91){p=V(2.2,U,-3.83);y=1.19}
else if(e>=91&&e<97){p=stair(q);move=1.95}
else if(e>=97){
;[p,y]=path([[0,0,3.62],[-1.83,0,3.3],[-2.46,0,.35],c.clone().add(V(-.76,0,.26))],sat((e-97)/4));move=e<101?1.94:0
if(e>=101)y=e<103?1.72:-.44}
pose(D,h.scene,p,y,move,e>100?'take':'talk',sit);foot(move)
if(e>=45&&e<63){D.head.rotateY(-.72);L.head.rotateY(.55);D.head.rotateX(.069)}
if(e<11){
h.bowls.forEach((dish,i)=>{
let b=p.clone().add(V((i?1:-1)*.32,1.08,.37).applyAxisAngle(V(0,1,0),y)),tgt=wp(m.table).add(V(0,.8,i?.345:-.345))
dish.visible=true;dish.position.copy(b.lerp(tgt,ramp(5.8+i,7.3+i)))
D.reach(i?'Left':'Right',dish.position,1-ramp(7+i,8+i))})}
if(k==='remote'){
D.reach('Right',p.clone().add(V(.58,1.11,.21)));attach(remote,D.hand);remote.rotation.z=1.4}
if(e>=75&&e<91)phone(D,wp(D.hand),1)
if(sit>.1)for(let side of [-1,1])D.reach(side<0?'Right':'Left',p.clone().add(V(side*.26,.845,.486)),sit)
if(e>=101){
let tgt=c.clone().add(V(-.27,.87,.12)).lerp(p.clone().add(V(-.41,1.18,.36)),ramp(102,103))
D.reach('Right',tgt);grip(V(.08,-.84,.53))
}
attach(B,D.wrist,1.26)
if(k==='tvNews')view(wp(h.tv).add(V(.14,.11,1.44)),wp(h.tv),32)
else if(k==='window')view([-5.44,1.38,.32],[-10,1,-.58],70)
else if(k==='upstairs')eyes(D,.96,.05,.75,36)
else if(k==='dineL'||k==='listen')eyes(L,1.1,.12,-.82)
else if(k==='worried'||k==='dineD'||k==='remote'||k==='calm')eyes(D,-.9,.07,.94)
else if(k==='plates')view([-2.85,1.53,.44],[-4.21,.89,.56],47)
else if(k==='backDown')view([.55,1.53,5.03],p.clone().add(V(0,1.19,0)),54)
else if(k==='gun')view([-3.65,1.18,-.78],[-2.26,1.31,-1.74],53)
else if(k==='drawerGun')view([-4.64,1.81,-3.41],p.clone().add(V(0,1.18,0)),50)
else view([-5.95,1.52,2.46],[-3.86,1.14,-.39],55)
}

const distanceCache=new Map()
let motorSpeed=0,gone=0,reload=0,hitAt=0,fallen=false,tipPage=0,evac=0
function road(k,q){
let day=stage==='Drive'||stage==='Call',fight=stage==='Fight',v=rule('CruiseSpeed'),time=stage==='Drive'?e-11:27+e
let cruise=Math.min(v,6.85),u=day?.056+time*cruise/r.len:rules.CurveProgress(fight?67:e,v,r.len)
let point=seconds=>{let id=v+'-'+seconds;if(!distanceCache.has(id))distanceCache.set(id,rules.CurveProgress(seconds,v,r.len));return distanceCache.get(id)},stop=point(25),end=point(67)
let lane=0,steer=0,mph=day?cruise:v*(1-ramp(63,67))
if(!day&&!fight){
if(e>=23&&e<26)u=mix(point(23),stop,1-(1-(e-23)/3)**2)
if(e>=26&&e<30)u=stop-10/r.len*ramp(26,30)
if(e>=30&&e<46){let a=(e-30)/16;u=mix(stop-10/r.len,point(46),a*a*(2.29-1.29*a))}
lane=-3.5*(ramp(29.6,33.3)-ramp(36.5,40.4))
steer=-1.36*(ramp(29.6,31)-ramp(31.8,33.3))+1.29*(ramp(36.5,38)-ramp(39,40.4))
if(e>=23&&e<30)mph=e<26?8*(1-ramp(23,26)):-3.4
for(let [at,n] of [[9.8,'break'],[23.7,'brake'],[25,'break'],[28,'belt_handle_2'],[34,'break'],[54,'break'],[63.7,'brake'],[67,'metal_latch']])if(e>=at&&e-dt<at)fx(n,.66)}
motorSpeed=Math.abs(mph);let limit=[18,12,8][difficulty]
r.update(t,dt,day,u,e,fight,mph,{block:stop+6/r.len,witness:mix(stop-10/r.len,point(46),(5/16)**2*(2.29-1.29*5/16)),end,lane,steer,point,limit,player:1.76-strafe})
let {car,local,at,len}=r
scene=r.scene
if(fight){battle(local,car,limit);return}
pose(D,car,[.38,.129,-.391],0,0,'',1)
D.reach('Left',local(.549,.952,.042))
if(k==='dial'||stage==='Call')phone(D,local(.13,.76,-.27),k==='dial'?ramp(31,33.8):1)
else D.reach('Right',local(.209,.896,-.028))
if(!day){
attach(B,D.wrist,1.26)
let bob=.009*Math.sin(t*8),hit=k==='attack'?.043*Math.sin(t*25):0
let look=yaw+steer*.32+1.13*(ramp(33.4,34.97)-ramp(35.1,36.2))-1.39*(ramp(53,54)-ramp(54.25,55.4)),side=Math.abs(Math.sin(look)),x=-.046-.442*Math.sin(look),z=-.713-.285*side,headY=1.104+.085*side
view(local(x,headY+bob,z),local(x-2*Math.sin(look)+hit,headY+.016-2*pitch+hit+.085*(ramp(23,25)-ramp(25,26)),2*Math.cos(look)+z),81-16*side)
if(e<9)put('hud','FARE &nbsp; / &nbsp; Camdan dışarı bak');else put('hud')
if(k==='attack'&&e>73)cam.rotateZ(Math.sin(t*16)*.009)
if(k==='out')view(local(3.94,1.31,-2),local(.62,1.12,.24),53)
return}
if(k==='curb')view(at(.056+2.4*cruise/len,4.31,.72),local(0,.92,0),50)
else if(k==='chase')view(local(-2.27,1.66+q*.76,-5.58-q*2.36),local(0,.89,.35),44)
else if(k==='front')view(local(.45,1.35,2.79-q*1.28),local(.38,1.19,-.38),25)
else if(k==='mirror')view(local(-.42,1.24,.21),local(.38,1.18,-.37),42)
else if(k==='dial')view(local(-.58,1.23,.035),local(.37,1.09,-.31),48)
else view(local(-.23,1.26,-.93),local(.35,1.09,-.046),62)
}
function sample(n){
let a=films[n];if(!a)return [n,0,'']
let i=a.events.findLastIndex(v=>v.time<=e),ev=a.events[Math.max(0,i)],end=a.events[i+1]?.time??a.duration
let line=a.text.findLast(v=>v.time<=e)?.value||''
return [ev.value,sat((e-ev.time)/(end-ev.time)),line]}
function syncMusic(k){
let offset=wp(m.radio).sub(cam.position),side=offset.clone().normalize().dot(V(1,0,0).applyQuaternion(cam.quaternion))
let music=stage==='Drive'&&k!=='black'?'full':stage==='Call'?(e>=71?'radio':'call'):stage==='Explore'||stage==='Nap'&&e<16?'radio':'off'
let motor=stage==='Drive'&&k!=='black'||stage==='Call'&&scene===r.scene
mixSound(t,stage==='Escape'||stage==='Fight'?3:stage==='Dinner'&&e>=45&&e<64?2:motor?-1:4,stage==='Escape'?motorSpeed:motor?7:0,cfg.vol,cfg.music,paused)
sound=soundtrack(music,offset.length(),side,cfg.music,paused)
}
function tick(delta){
dt=delta
if(loadingRun&&stage!=='menu')return
if(paused&&stage!=='menu'){syncMusic('');return}
t+=dt;e+=dt
if(films[stage]&&e>=films[stage].duration){start(rules.Next(stage));if(paused)return}
turn(axis('ArrowRight','ArrowLeft')*dt*1.55,axis('ArrowDown','ArrowUp')*dt)
let [k,q,words]=sample(stage),film=!!films[stage]
let day=stage==='Drive'||stage==='Call',night=stage==='Nap'?ramp(19,26):day||stage==='Explore'||stage==='menu'?0:1
if(k!==prev){
if(k==='curb'&&!sound?.time)album()
if(k==='ring'||k==='wake'){pulse(780,.57,.18);pulse(980,.47,.12)}
if(k==='knock')fx('knock')
if(k==='open')fx('door_open_1')
if(k==='hug')fx('cloth_2')
if(k==='gift'||k==='gun')fx('metal_latch')
if(k==='remote')pulse(145,.13,.15,79)
if(k==='attack'||k==='closeGate')fx('break')
if(k==='split')pulse(105,3.95,.061,990)
if(k==='false')pulse(1200,.78,.14,270)
if(k==='dusk'||k==='open')endTrack()
prev=k}
$('bars').className=film&&stage!=='Escape'?'active':''
$('black').style.opacity=k==='black'||k==='title'?1:0
put('title',k==='title'?'PHENOM<br><small>THE FALL OF NOVARA</small>':k==='chase'?'<small>N O V A R A &nbsp; &nbsp; / &nbsp; &nbsp; 0 7 . 5 8</small>':'')
if(k!=='message'&&k!=='typing')put('mobile')
say(film?words:t<until?note:'')
pack.visible=L.root.visible=D.root.visible=gun.visible=ph.visible=remote.visible=B.visible=implant.visible=matPad.visible=beads.visible=steam.visible=water.visible=false
m.phone.visible=true
if(stage==='Alley'){
scene=a.scene;attach(pack,L.back,.78,pi);attach(B,D.wrist,1.26)
a.frame(t,dt,k,e,q,L,D,B,pack,pose,view)
}else if(stage==='Drive'||stage==='Call'&&['front','wheel','mirror'].includes(k)||stage==='Escape'||stage==='Fight'){
if(k!=='black')road(k,q);else scene=h.scene
}else{
scene=h.scene
let dinnerScene=stage==='Dinner'
h.update(t,night,dinnerScene&&e>45&&e<75,dinnerScene?e<32:s.tv,stage==='Arrival'?ramp(0,3)-ramp(6,9):0,dinnerScene&&e>=11)
if(stage==='menu'){
scene=vista.scene;vista.frame(t,view)
}
if(stage==='Call')bed(k,q)
if(stage==='Nap'){attach(B,L.hand,.85);nap(k,q)}
if(stage==='Arrival')arrival(k,q)
if(dinnerScene)dinner(k,q)
if(stage==='Explore'||stage==='Table')explore()
}
syncMusic(k)
renderer.render(scene||h.scene,cam)
}
async function init(){
let readFilm=async name=>{
let a=await(await fetch('Cinematics/'+name+'.fwcinematic',{cache:'no-store'})).json()
let get=k=>a.tracks.find(v=>v.kind===k&&!v.muted)?.keys||[]
let events=get('Event'),text=get('Subtitle')
if(!events.length)throw Error(name+' • Event kanalı boş')
let offset=0
for(let [i,v] of events.entries()){
let len=(events[i+1]?.time??a.duration)-v.time,change=rules.Duration(v.value,len)-len
text.filter(w=>w.time>=v.time&&w.time<v.time+len).forEach(w=>w.adjusted=w.time+offset)
v.time+=offset;offset+=change}
text.forEach(w=>w.time=w.adjusted??w.time)
films[name]={events,text,duration:a.duration+offset}}
await voiceFiles()
send('STEP Menü hazırlanıyor')
vista=await titleScene()
vista.frame(0,view);renderer.render(vista.scene,cam)
send('STEP Ev ve eşyalar yükleniyor')
let home=await apartment()
send('STEP Şehir ve araçlar yükleniyor')
let avenueScene=await street()
send('STEP Karakterler hazırlanıyor')
let arr=await Promise.all([home,avenueScene,service(),bank.actor('lenaNew'),bank.actor('delga_present'),bank.ph('service_pistol'),...names.map(readFilm)])
;[h,r,a]=arr;L=actor(arr[3],true);D=actor(arr[4]);gun=arr[5]
for(let o of [...gun.children])if(!o.name.endsWith('_a')&&!o.name.endsWith('_loaded'))o.removeFromParent()
gun.getObjectByName('service_pistol_magazine_loaded')?.position.set(0,0,0)
m=h.map;keeps=props(h);keeps.reset();B=m.bracelet;braceHome=wp(B);pack=m.bag.clone(true)
ph=group();box(ph,mat(0x151922),0,0,0,.081,.159,.014,.006);box(ph,mat(0x5597ab,0,.3,0x35576b),0,0,.007,.073,.135,.002)
remote=group();box(remote,mat(0x111111),0,0,0,.041,.14,.023)
for(let j=-2;j<=2;j++)box(remote,mat(j===2?0xb33c27:0x969387),0,j*.022,.014,.021,.012,.004)
implant=group(r.scene);box(implant,mat(0x161718),0,0,0,.049,.092,.111);box(implant,mat(0xff4c0a,0,.35,0xff4508),.024,0,0,.009,.018,.075);matPad=group(h.scene);matPad.position.copy(braceHome);box(matPad,mat(0x593b2b,0,.87),0,.004,.042,.335,.013,.232,.005);for(let i=0;i<42;i++)for(let d of [-1,1])box(matPad,mat(0xb28d55),.0076*(i-20.5),.011,.042+d*.108,.005,.0007,.0006,.0001);beads=group(h.scene);for(let i=0;i<18;i++)ball(beads,mat(i%3===0?0x218888:0xffd595),0,0,0,.009)
water=pin(h.scene,new T.MeshBasicMaterial({color:0xbce4fb,transparent:true,opacity:.6}),-5.94,4.465,-2.96,.009,.21)
steam=group(h.scene)
for(let j=0;j<7;j++)ball(steam,new T.MeshBasicMaterial({transparent:true,opacity:.11,color:0xe6ded1,depthWrite:false}),0,0,0,.044)
menu();tick(.016)
if(test==='Launch')await warm()
if(!test)splash()
put('loading')
if(test!==null){await verify();return}
controls(()=>paused?(stage==='menu'?'menu':'intro'):job?.k==='desk'?'craft':stage,(x,y)=>{if(!paused)turn(x*.006*cfg.sens,y*.005*cfg.sens)})
let last=performance.now()
function loop(now){if(now-last<31)return requestAnimationFrame(loop);let dt=Math.min(.12,(now-last)/1000);last=now;tick(dt);requestAnimationFrame(loop)}
requestAnimationFrame(loop);send('READY')}
init().catch(err=>{send('ERROR '+(err.message||err.target?.src||String(err)));put('loading','NOVARA &nbsp; / &nbsp; '+err.message);if(test!==null)send('exit')})

async function verify(){
if(test==='Final'){
cfg.voice=0;enterMenu();choose();await launch(1);if(stage!=='Drive')throw Error('Menu failed')
start('Explore');tick(.1);L.root.position.set(-2.76,U,2.77);yaw=1.36;tick(.08);send('DOT '+near+' '+$('hint').childElementCount);await snap('Dot')
near='meal';use();t+=2.37;tick(.04);await snap('Cook')
start('Escape');for(let at of [10,25,35,54,71]){e=at;tick(.05);await snap('NewRide'+at)}
start('Fight');tick(.05);send('Door '+r.car.getObjectByName('evsedandoorrear_left')?.name)
remaining=0;r.targets.forEach(x=>x.down=true);finish=t
for(let n of [2.4,5,8]){t=finish+n;tick(.03);await snap('After'+Math.floor(n))}
send('PASS Final');send('exit');return}
if(test==='Battle'){
cfg.voice=0;start('Fight');tick(.1);await snap('Guard')
e=12.36;tick(.01);t+=.49;tick(.01);await snap('Chip')
t+=1.38;tick(.03);await new Promise(res=>setTimeout(res,590));await snap('Loss');onkeydown({code:'KeyR'});tick(.03)
remaining=0;r.targets.forEach(x=>x.down=true);finish=t
for(let n of [2.4,5,8]){t=finish+n;tick(.03);await snap('Rescue'+Math.floor(n))}
send('exit');return}
if(test==='Glass'){
cfg.voice=0;start('Escape')
for(let at of [35,54,71]){e=at;tick(.04);await snap('Glass'+at)}
start('Fight');tick(.04);await snap('Cross');start('Alley');e=6;tick(.05);await snap('Sprint');send('exit');return}
if(test==='Streets'){
cfg.voice=0;splash();tick(.01);await snap('NewTitle');start('Explore');L.root.position.set(-2.76,U,2.77);yaw=1.36;tick(.06);await snap('Shelf');start('Escape')
for(let at of [35,54,72]){e=at;tick(.03);await snap('Ride'+at)}
start('Fight');tick(.05);await snap('Before');send('exit');return}
if(test==='Pass'){
cfg.voice=0;start('Explore');tick(.03);await snap('Room')
for(let k of ['drawer','gunCabinet','picture','meal','radio','sink','desk']){
near=k;use();t+=job.duration*.52;tick(.05);await snap('View'+k);if(k!=='desk')complete(k);else{job.done=18;tick(.03);await snap('Made')}}
send('exit');return}

if(test==='Intro'){intro();return}
if(test==='Menu'){splash();await new Promise(res=>setTimeout(res,700));await snap('StartNew');enterMenu();choose();await new Promise(res=>setTimeout(res,600));await snap('Difficulty');send('exit');return}
if(test==='Route')return playtest()
if(test==='Voice'){wake();cfg.voice=1;speechSynthesis.resume();speak(films.Drive.text[0].value);await new Promise(res=>setTimeout(res,5800));send('exit');return}
if(test==='Later'){location.replace('later.html?test=Bridge');return}
if(test==='Launch'){
wake();await new Promise(res=>setTimeout(res,1200));await snap('Title');cfg.voice=0
for(let [n,at,id] of [['Drive',13,'Lane'],['Call',74,'Bedroom'],['Explore',5,'Home'],['Escape',31,'City'],['Alley',12,'Clasp']]){
start(n);e=at;if(n==='Drive')album();if(n==='Escape')yaw=1.25
tick(.016);await snap(id);let startTime=performance.now()
for(let j=0;j<24;j++){await new Promise(res=>requestAnimationFrame(res));tick(.033)}
send('PERF '+id+' '+Math.round(24000/(performance.now()-startTime))+' FPS '+renderer.info.render.calls+' calls '+renderer.info.render.triangles+' tris '+JSON.stringify(sound))}
send('PASS launch');send('exit');return
}
wake();cfg.voice=0
let shot=async (name,at,id)=>{if(stage!==name)start(name);e=at;tick(.08);if(id)await snap(id)}
await new Promise(res=>setTimeout(res,1150));await snap('Menu')
for(let [stage,frames] of Object.entries({Drive:{13:'Road',24:'Face',33:'Dial'},Call:{1:'Phone',15:'Talk',76:'Rise'},Explore:{1:'Walk'},Nap:{19:'Rest',48:'Text',62:'Run'},Arrival:{7:'Hug',29:'Brace'},Dinner:{8:'Meal',22:'Dad',27:'News',52:'Alarm',77:'Aras',103:'Cabinet'},Escape:{32:'Passenger',74:'Attack'},Fight:{1:'Combat'},Alley:{9:'Together',66:'WristStill',13:'Detail',35:'Check',48:'Gate',60:'Ground'}}))
for(let [at,id] of Object.entries(frames))await shot(stage,+at,id)
send('PASS shots');send('exit')}
async function playtest(){
wake();cfg.voice=0
function assert(v,n){if(!v)throw Error(n);send('PASS '+n)}
let real=renderer.render;renderer.render=()=>{}
start('Drive')
for(let j=0;j<1201;j++)tick(.1)
assert(stage==='Explore','Drive > Call > Explore')
send('Audio '+JSON.stringify(sound))
let startPos=L.root.position.clone();held.KeyW=1
for(let j=0;j<8;j++)tick(.1)
assert(startPos.distanceTo(L.root.position)>.48,'W advances');let speed=vel.length();held.KeyW=0;tick(.1);assert(vel.length()>0&&vel.length()<speed,'Braking')
let nodes=[startPos],seen=new Set(),points={}
for(let i=0;i<nodes.length;i++){
let p=nodes[i],k=nearby(p)
if(k&&!points[k])points[k]=p
if(!points.seatL&&p.distanceTo(wp(m.seatL))<1.24)points.seatL=p
for(let [x,z] of [[-.16,0],[.16,0],[0,.16],[0,-.16]]){
let q=p.clone(),id=Math.round((p.x+x-startPos.x)*6.25)+','+Math.round((p.z+z-startPos.z)*6.25)+','+Math.round(p.y/1.625)
if(seen.has(id))continue
if(walk(q,p.x+x,p.z+z)){seen.add(id);nodes.push(q)}
}}
send('reachable '+Object.keys(points)+' '+nodes.length)
for(let k of ['desk','radio','sink','meal','tv','drawer','seatL','dadDesk'])assert(points[k],'Reach '+k)
let click=(k)=>{
resetInputs()
L.root.position.copy(points[k]);tick(.05);assert(near===k,'Action '+k)
use();for(let j=0;j<66&&job;j++)tick(.1)}
click('desk');assert(!s.brace,'No craft without pieces');click('radio');click('sink');click('meal');click('meal');click('tv');click('picture');click('drawer');assert(!s.clasp,'Separate materials');click('gunCabinet')
assert(s.washed&&s.eaten&&s.thread&&s.clasp,'Morning actions')
click('desk');assert(job?.done===0,'Wait for input');for(let i=0;i<400&&job;i++){tick(.1);if(job&&!job.end&&t>=job.beat)onkeydown({code:'Key'+seq[job.done]})}assert(stage==='Nap'&&s.brace,'Bracelet')
for(let j=0;j<1325;j++)tick(.1)
assert(stage==='Table','Nap > Arrival > Table')
click('seatL')
for(let j=0;j<2020;j++)tick(.1)
assert(stage==='Fight','Dinner > Ride > Fight');for(let i=0;i<151;i++)tick(.1);assert(mode==='loss'&&paused,'Inaction causes loss');onkeydown({code:'KeyR'});tick(.05);assert(!paused&&remaining===3,'Retry checkpoint')
for(let j of r.targets){
let pos=wp(j.node),loc=r.car.worldToLocal(pos.clone())
send('neck '+loc.toArray())
let dz=loc.z+2.05;yaw=Math.atan2(1.31-loc.x,dz);pitch=(1.54-loc.y)*Math.cos(yaw)/dz
tick(.1);shoot();for(let i=0;i<6;i++)tick(.1)
}
assert(remaining===0,'Three hits')
for(let j=0;j<1160;j++)tick(.1)
assert(stage==='End','Completed all chapters')
assert(read(key)?.stage==='End','Checkpoint')
let before=localStorage.getItem(key)
menu();previewScenes();$('panel').querySelectorAll('button')[6].click()
assert(stage==='Dinner'&&preview&&before===localStorage.getItem(key),'F8 preview keeps checkpoint')
renderer.render=real;send('PASS route');send('exit')
}
