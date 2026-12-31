import {ios,controls,fallback} from './touch'
import * as T from 'three'
import {cam,renderer,resize,bank,V,mix,pi,clamp,test,snap} from './init'
import {apartment,U} from './interior'
import {street} from './crisis'
import {service} from './service'
import {group,actor,mat,box,wp,ball,pin} from './model'
import {fx,speak,voiceFiles,wake,album,endTrack,mixSound,soundtrack,pulse} from './audio'
const $=id=>document.getElementById(id),put=(id,v='')=>{if($(id).innerHTML!==v)$(id).innerHTML=v}
$('ui').innerHTML='veil black bars info hud tip title aim act meter sub mobile fade panel loading'.split(' ').map(n=>'<div id="'+n+'"></div>').join('')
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
A.update(t,dt,speed,action,false,sit)
}
function attach(o,p,scale=1,y=0,z=0){if(o.parent!==p)p.add(o);o.visible=true;o.position.set(0,0,0);o.scale.setScalar(scale);o.rotation.set(0,y,z)}
function say(v){if(line===v)return;line=v;if(cfg.voice)speak(line);let [sp,words]=v.split('|');put('sub',cfg.sub&&words?'<small>'+sp+'</small>'+words:'')}
function msg(words,d=3){note=words;until=t+d}
function save(){
if(preview)return
if(stage==='Explore'||stage==='Table')s.pos=L.root.position.toArray();else s.pos=null
localStorage.setItem(key,JSON.stringify({stage,s,at:sound?.time||0}))
}
function resetInputs(){held={};vel.set(0,0,0)}
function start(n,resume=false){
stage=n;e=0;prev='';job=null;until=0;near=null;pitch=.12;yaw=0;resetInputs();say('');paused=false;put('panel');resetText()
if(n==='Drive'){s=defaults();endTrack();sound=null}
if(n==='Call'&&!sound?.time)album(27)
if(n==='Explore'||n==='Table'){
let p=resume&&s.pos?V(...s.pos):n==='Explore'?wp(m.Lena):V(-2.4,0,3.54)
pose(L,h.scene,p,pi);if(n==='Table')yaw=-.44
if(n==='Explore'&&!sound?.time)album(75)
if(n==='Table')s.tv=true
}
if(n==='Escape'){s.tv=false;endTrack();yaw=.11;pitch=.035}
if(n==='Fight'){pitch=.035;strafe=0;ammo=rule('Magazine');remaining=3;finish=0;recoil=0;r.targets.forEach(j=>j.down=false)}
if(n==='End'){save();if(test===null&&!preview){intro();return}menu('end');return}
save()
}
const sprint=rules.SprintFactor(),radius=rules.AimRadius()
function resetText(){for(let n of ['info','title','hud','act','mobile','tip'])put(n)
$('aim').hidden=$('meter').hidden=true;$('black').style.opacity=0;$('bars').className=''}
function capture(){if(!ios&&!test&&!document.pointerLockElement)try{renderer.domElement.requestPointerLock()?.catch(()=>{})}catch{}}
function menu(type='menu'){
paused=true;document.exitPointerLock?.();resetInputs()
if(type==='menu'){preview=false;stage='menu';resetText();say('');endTrack()}
speechSynthesis.pause()
let current=read(key),title=type==='menu'?'AÇILIŞ &nbsp; / &nbsp; NOVARA':type==='end'?'PROLOG &nbsp; / &nbsp; SON':'DURAKLATILDI'
let rows=[]
if(type==='pause')rows.push(['Sürdür',()=>{paused=false;put('panel');speechSynthesis.resume()}])
if(type==='menu'&&current)rows.push([current.stage==='End'?'13 yıl sonra':'Devam et',()=>{
s=current.s;if(current.stage==='End')later();else{if(current.stage==='Explore')album(current.at);start(current.stage,true)}}])
if(type==='end'&&!preview)rows.push(['13 yıl sonra',later])
if(type==='menu')rows.push(['Yeni oyun',()=>{localStorage.removeItem('PHENOM.novara.v3');start('Drive')}])
if(type==='pause'&&films[stage])rows.push(['Sinematiği atla',()=>start(rules.Next(stage))])
if(type!=='end')rows.push(['Ayarlar',()=>settings(type)])
if(type!=='menu')rows.push(['Ana menü',()=>menu()])
if(!ios)rows.push(['Çıkış',()=>send('exit')])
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
let k=v.code;if(v.repeat)return
if(k==='F8'&&stage==='menu'){v.preventDefault();previewScenes();return}
if(stage==='intro')return
if(k==='F11'){v.preventDefault();send('full');return}
if(k==='Escape'||k==='KeyP'){if(!paused)menu('pause');else if(stage!=='menu'&&stage!=='End')$('panel').querySelector('button')?.click();return}
if(paused)return
held[k]=true
if(k==='KeyE')use()
if(k==='KeyR'&&stage==='Fight'){ammo=rule('Magazine');fx('metal_latch')}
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
function shoot(){
if(stage!=='Fight'||paused||remaining<=0||recoil>0)return
if(!ammo){fx('metal_latch');return}
ammo--;recoil=.22;fx('shot')
let dir=cam.getWorldDirection(V()),ray=new T.Ray(cam.position,dir)
let pick=r.targets.filter(j=>!j.down).map(j=>[j,ray.distanceToPoint(wp(j.node))]).sort((x,y)=>x[1]-y[1])[0]
let n=rules.Hit(remaining,!!pick&&pick[1]<radius)
if(n<remaining){pick[0].down=true;remaining=n;msg('Delga|Lena, kapıya doğru!',1.3)}
if(!remaining)finish=t+1.28
}

const spots={radio:'Radyoyu incele',drawer:'İp ve boncukları al',desk:'Bilekliği ör',meal:'Yemeği ısıt',tv:'Haberleri izle',sink:'Yüzünü yıka',picture:'Fotoğrafa bak',jacket:'Babamın dolabı',dadDesk:'Eski mektubu oku',bed:'Yatağa bak',seatL:'Masaya otur'}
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
if(k==='desk'&&!rules.CanCraft(s.thread,s.clasp)){msg('Lena|Önce çekmeceden ipleri ve klipsi almalıyım.');return}
if(k==='desk'&&s.brace){msg('Lena|Tam oldu.');return}
let v={radio:'Lena|Bu şarkıyı çok seviyorum.',drawer:s.thread?'Lena|Hepsini aldım.':'Lena|Şu fildişi boncuklar… Bir de klips lazım.',desk:'',meal:s.eaten?'Lena|Biraz da babama kalsın.':s.heated?'Lena|Biraz tuzlu olmuş, baba.':'Lena|Güzel kokuyor.',tv:'N24|PHENOM Industries bugün yeni arayüz merkezini Novara’da hizmete açtı.',sink:'Lena|Tamam. Şimdi uyandım.',picture:'Lena|O gün fotoğraf makinesini düşürmüştük.',jacket:'Lena|Babam hâlâ bu ceketi saklıyor.',dadDesk:'Lena|“Delga, bir gün buraya da uğra. Aras.”',bed:'Lena|Beş dakika daha mı? Hayır, kalktım artık.'}[k]
msg(v,k==='tv'?6:3.2);fx(k==='drawer'?'creak_1':k==='desk'?'belt_handle_2':k==='dadDesk'?'book_open':'cloth_1')
if(['radio','picture','jacket','dadDesk','bed'].includes(k))return
job={k,start:t,duration:k==='desk'?rule('CraftSeconds'):k==='tv'?6:k==='meal'?3.2:1.85}
vel.set(0,0,0)
}
function complete(k){
job=null
if(k==='drawer')s.thread=s.clasp=true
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
let obj=table?'Mutfak  /  Sandalyeye otur':s.thread?'Odan  /  Masada bilekliği ör':'Odan  /  Çekmeceden malzemeleri al'
put('info','<small>'+(table?'19.42':'08.17')+' &nbsp; · &nbsp; NOVARA</small><br>'+obj)
put('hud',e<14?'WASD &nbsp; Yürü &nbsp; · &nbsp; Shift &nbsp; Hızlan &nbsp; · &nbsp; Fare &nbsp; Bak':'')
put('tip',e<14?'P &nbsp; Duraklat':'')
put('act',!job&&near?'<kbd>E</kbd> '+(near==='meal'&&s.heated?(s.eaten?'Tencereye bak':'Yemeği ye'):near==='drawer'&&s.thread?'Çekmeceye bak':spots[near]):'')
follow(p)
if(job){
let q=sat((t-job.start)/job.duration),target=wp(m[k])
$('meter').hidden=false;put('meter','<i style="width:'+q*100+'%"></i>')
if(k==='tv'){view(wp(h.tv).add(V(.1,.06,1.03)),wp(h.tv),34)}
else if(k==='desk'){
let b=braceHome;view(b.clone().add(V(.046,.329,.269)),b,38)
beads.visible=true;beads.position.copy(b);beads.children.forEach((o,i)=>{let f=smooth(q*2-i/17),a=i*pi/9;o.position.set(mix((i%6-2.5)*.048,.055*Math.cos(a),f),.022,mix((Math.floor(i/6)-1)*.05,.055*Math.sin(a),f))})
L.reach('Right',b.clone().add(V(.09,.05,.1)))
}else{
if(k==='meal'){
steam.visible=true;steam.position.copy(target);steam.children.forEach((o,i)=>{o.position.y=.06+((t+i*.31)%1)*.33;o.position.x=.071*Math.sin(2*t+i)})
if(s.heated){let b=h.bowls[0];b.visible=true;b.position.copy(wp(L.wrist));L.reach('Right',wp(L.head).add(V(.02,-.06,-.12)),Math.sin(q*pi))}
}
if(k==='sink'){water.visible=true;L.reach('Right',wp(L.head).add(V(-.07,0,0)),Math.sin(q*pi))}
if(k==='drawer')m.drawer.position.x=drawerX-.17*Math.sin(pi*q)
}
if(q===1)complete(k)
}else $('meter').hidden=true
}
let drawerX,braceHome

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
D.reach('Right',tgt);attach(gun,D.hand,1,pi/2,-pi/2)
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

function road(k,q){
let day=stage==='Drive'||stage==='Call',fight=stage==='Fight',v=rule('CruiseSpeed'),time=stage==='Drive'?e-11:27+e
let cruise=Math.min(v,6.85),u=day?.056+time*cruise/r.len:rules.CurveProgress(fight?67:e,v,r.len)
r.update(t,dt,day,u,e,fight,day?cruise:v*(1-ramp(63,67)))
let {car,local,at,len}=r
scene=r.scene
if(fight){
strafe=clamp(strafe+axis('KeyD','KeyA')*dt*1.23,-1.65,.42)
let pos=local(1.76-strafe,0,-.97),eye=local(1.31-strafe,1.54,-2.05),goal=local(1.31-strafe-6*Math.sin(yaw),1.54-6*pitch,6*Math.cos(yaw)-2.05)
pose(D,r.scene,pos,car.rotation.y-yaw,0,'aim')
D.reach('Right',pos.clone().add(goal.clone().sub(eye).normalize().multiplyScalar(.84)).add(V(0,1.37,0)))
attach(gun,D.hand,1,pi/2,-pi/2);attach(B,D.wrist,1.24)
view(eye,goal,52);recoil=Math.max(0,recoil-dt);r.flash.position.copy(wp(D.hand));r.flash.intensity=recoil*80;cam.rotateX(recoil*.09)
put('info','DELGA &nbsp; / &nbsp; Lena’yı koru<br>Boyunlarındaki ışıklara nişan al')
put('hud','A D &nbsp; Yer değiştir &nbsp; · &nbsp; Sol tık &nbsp; Ateş &nbsp; · &nbsp; R &nbsp; Doldur &nbsp; &nbsp; '+ammo+' / '+rule('Magazine'))
put('act',ammo?'':'<kbd>R</kbd> Yeniden doldur');$('aim').hidden=false
if(!remaining&&t>=finish)start(rules.Next(stage))
return}
pose(D,car,[.38,.129,-.391],0,0,'',1)
D.reach('Left',local(.549,.952,.042))
if(k==='dial'||stage==='Call')phone(D,local(.13,.76,-.27),k==='dial'?ramp(31,33.8):1)
else D.reach('Right',local(.209,.896,-.028))
if(!day){
attach(B,D.wrist,1.26)
let bob=.009*Math.sin(t*8),hit=k==='attack'?.043*Math.sin(t*25):0
let side=Math.abs(Math.sin(yaw)),x=-.046-.442*Math.sin(yaw),z=-1.084+.228*side,headY=1.196+.059*side
view(local(x,headY+bob,z),local(x-2*Math.sin(yaw)+hit,headY+.016-2*pitch+hit,2*Math.cos(yaw)+z),81-16*side)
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
mixSound(t,stage==='Escape'||stage==='Fight'?3:stage==='Dinner'&&e>=45&&e<64?2:motor?-1:4,motor||stage==='Escape'?7:0,cfg.vol,cfg.music,paused)
sound=soundtrack(music,offset.length(),side,cfg.music,paused)
}
function tick(delta){
dt=delta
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
pack.visible=L.root.visible=D.root.visible=gun.visible=ph.visible=remote.visible=B.visible=beads.visible=steam.visible=water.visible=false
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
let dial=wp(m.radio)
view(dial.clone().add(V(-.42+.056*Math.sin(t*.14),.184,-.927)),dial.clone().add(V(.213,.034,0)),38)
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
let arr=await Promise.all([apartment(),street(),service(),bank.actor('lenaNew'),bank.actor('delga_present'),bank.ph('service_pistol'),...names.map(readFilm)])
;[h,r,a]=arr;L=actor(arr[3],true);D=actor(arr[4]);gun=arr[5]
for(let o of [...gun.children])if(!o.name.endsWith('_a')&&!o.name.endsWith('_loaded'))o.removeFromParent()
gun.getObjectByName('service_pistol_magazine_loaded')?.position.set(0,0,0)
m=h.map;B=m.bracelet;braceHome=wp(B);pack=m.bag.clone(true);drawerX=m.drawer.position.x
ph=group();box(ph,mat(0x151922),0,0,0,.081,.159,.014,.006);box(ph,mat(0x5597ab,0,.3,0x35576b),0,0,.007,.073,.135,.002)
remote=group();box(remote,mat(0x111111),0,0,0,.041,.14,.023)
for(let j=-2;j<=2;j++)box(remote,mat(j===2?0xb33c27:0x969387),0,j*.022,.014,.021,.012,.004)
beads=group(h.scene);for(let i=0;i<18;i++)ball(beads,mat(i%3===0?0x218888:0xffd595),0,0,0,.009)
water=pin(h.scene,new T.MeshBasicMaterial({color:0xbce4fb,transparent:true,opacity:.6}),-5.94,4.465,-2.96,.009,.21)
steam=group(h.scene)
for(let j=0;j<7;j++)ball(steam,new T.MeshBasicMaterial({transparent:true,opacity:.11,color:0xe6ded1,depthWrite:false}),0,0,0,.044)
menu();tick(.016)
if(!ios&&(test===null||test==='Launch')){
let pending=[],oldT=t;put('loading','NOVARA &nbsp; / &nbsp; IŞIK VE MALZEMELER')
await new Promise(res=>setTimeout(res,60))
for(let [i,n] of ['Drive','Escape','Fight','Alley'].entries()){
put('loading','NOVARA &nbsp; / &nbsp; '+(i+1)+' &nbsp; · &nbsp; 4')
stage=n;e=i===0?15:77;dt=.02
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
pack.visible=false;t=oldT;stage='menu';e=0;menu();tick(.01)
}
put('loading')
if(test!==null){await verify();return}
controls(()=>paused?(stage==='menu'?'menu':'intro'):stage,(x,y)=>{if(!paused)turn(x*.006*cfg.sens,y*.005*cfg.sens)})
let last=performance.now()
function loop(now){let dt=Math.min(.12,(now-last)/1000);last=now;tick(dt);requestAnimationFrame(loop)}
requestAnimationFrame(loop)}
init().catch(err=>{send('ERROR '+err.stack);put('loading','NOVARA &nbsp; / &nbsp; '+err.message);if(test!==null)send('exit')})

async function verify(){
if(test==='Intro'){intro();return}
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
click('desk');assert(!s.brace,'No craft without pieces');click('radio');click('sink');click('meal');click('meal');click('tv');click('drawer')
assert(s.washed&&s.eaten&&s.thread&&s.clasp,'Morning actions')
click('desk');assert(stage==='Nap'&&s.brace,'Bracelet')
for(let j=0;j<1325;j++)tick(.1)
assert(stage==='Table','Nap > Arrival > Table')
click('seatL')
for(let j=0;j<2020;j++)tick(.1)
assert(stage==='Fight','Dinner > Ride > Fight')
for(let j of r.targets){
let pos=wp(j.node),loc=r.car.worldToLocal(pos.clone())
send('neck '+loc.toArray())
let dz=loc.z+2.05;yaw=Math.atan2(1.31-loc.x,dz);pitch=(1.54-loc.y)*Math.cos(yaw)/dz
tick(.1);shoot();for(let i=0;i<6;i++)tick(.1)
}
assert(remaining===0,'Three hits')
for(let j=0;j<967;j++)tick(.1)
assert(stage==='End','Completed all chapters')
assert(read(key)?.stage==='End','Checkpoint')
let before=localStorage.getItem(key)
menu();previewScenes();$('panel').querySelectorAll('button')[6].click()
assert(stage==='Dinner'&&preview&&before===localStorage.getItem(key),'F8 preview keeps checkpoint')
renderer.render=real;send('PASS route');send('exit')
}
