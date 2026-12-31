import {ios,controls} from './touch'
import * as T from 'three'
import {load,bank,cam,renderer,resize,V,clamp,mix,pi,test,snap} from './init'
import {actor,wp,group,box,mat,pin,ball} from './model'
import {avenue} from './avenue'
import {mixSound,fx,wake,pulse,speak,theme,voiceFiles} from './audio'
const $=id=>document.getElementById(id),put=(id,v='')=>{if($(id).innerHTML!==v)$(id).innerHTML=v}
$('ui').innerHTML=['veil','black','bars','info','hud','tip','title','aim','act','meter','sub','fade','panel','loading'].map(k=>'<div id="'+k+'"></div>').join('')
$('aim').hidden=true
put('loading','NOVARA &nbsp; / &nbsp; 02')
const get=async url=>{const r=await fetch("Legacy/"+url);if(!r.ok)throw Error(url);return r.json()}
const key='PHENOM.novara.v3',cfg=Object.assign({vol:.69,music:.57,sub:1,sens:1,res:1,voice:1},JSON.parse(localStorage.getItem('settings')||'{}'))
let H,L,D,O,B,bag,gun,bench,loose,beads,spots,sc,clips={},road,after,scene,world,near,flash
let active='load',paused=false,time=0,dt=0,modeTime=0,move=0,yaw=0,pitch=.06,aim=false,recoil=0,blink=0,low=false,hold=0,step=0,track=null,part=0,elapsed=0,onEnd,inspect,craft=0,hit=false,zoom=0,warning='',wait=0,auto=false
let u=0,x=0,speed=0,radio=0,steer=0,danger=0,swap=false,player,keys={},down=false,noise=0,mo=0
const sat=x=>clamp(x,0,1),ease=x=>sat(x)*sat(x)*(3-2*sat(x)),look=(p,q,fov=46)=>{cam.position.copy(p);cam.lookAt(q);cam.fov=fov;cam.updateProjectionMatrix()}
const initState=()=>({stage:0,seen:[],bag:false,brace:'table',gun:false,station:0,ammo:4,done:false,opened:false,pos:[-2.11,0,2.59],distance:0,seconds:0})
let s=initState(),prev=''
function seen(k){return s.seen.includes(k)}
function save(){if(s.stage===1||s.stage===2)s.pos=L.root.position.toArray();localStorage.setItem(key,JSON.stringify(s));if(test!==null)send('SAVE '+s.stage+' / '+s.station+' / '+s.seen.join(',')+' / '+Math.round(s.seconds))}
function opt(){resize(cfg.res);$('sub').style.fontSize=cfg.sub*1.17+'em';localStorage.setItem('settings',JSON.stringify(cfg))}
onresize=opt
function msg(v='',duration=4){wait=duration;warning=v}
function line(v=''){
if(prev===v)return
prev=v;let [a,b]=v.split('|')
put('sub',b?'<small>'+a+'</small>'+b:a)
if(cfg.voice&&(test===null||v.endsWith("Zararsızım.")))speak(v)
}
function meter(value){put('meter',value>0?'<i style="width:'+sat(value)*100+'%"></i>':'');$('meter').hidden=!(value>0)}
function prompt(v='',key='E'){put('act',v?'<kbd>'+key+'</kbd> '+v:'')}
function mode(k){active=k;modeTime=hold=wait=0;track=null;aim=false;near=null;down=false;move=0;line();prompt();meter(0);$('aim').hidden=true;for(let id of ['title','info','tip','hud'])put(id);$('bars').className=k==='cine'||k==='craft'||k==='chip'?'active':''}
function attach(obj,to,scale=1,y=0,angle=0,z=0){to.add(obj);obj.position.set(0,y,z);obj.rotation.set(0,angle,0);obj.scale.setScalar(scale)}
function gear(){
B.visible=s.brace!=='loose'
if(s.brace==='table'||s.brace==='loose'){attach(B,bench,1,.018)}
else {let who=s.brace==='L'?L:s.stage>=4?O:D;attach(B,who.wrist,who===L?.81:1.26)}
bag.visible=s.bag;H.bagRoot.visible=!s.bag
let wearer=s.stage>=4?O:L
attach(bag,wearer.back,wearer===L?.78:1,0,pi)
gun.visible=s.gun
attach(gun,wearer.belt,.98,0,pi/2)
gun.rotation.z=-1
}
function stage(n){
s.stage=n;scene=n<3?H.scene:n===3?road.scene:after.scene;world=n===3?road:after
player=n>=4?O:L;L.root.visible=n===1||n===2;D.root.visible=n===2;O.root.visible=n>=4
yaw=0;pitch=.06;low=false;speed=x=steer=0;keys={};swap=false;recoil=0
if(n<3){
H.scene.add(L.root,D.root);L.root.position.fromArray(s.pos);L.root.rotation.y=pi
D.root.position.set(s.opened?-3.15:-5.5,0,2.09);D.root.rotation.y=pi/2
}
if(n===3){flash.intensity=0;hit=false;zoom=0;road.gate.rotation.z=0;road.gate.visible=!s.openedGate;u=sc[3].start;radio=0;road.scene.add(L.root);road.place(L.root,u,-.28);L.root.rotation.y+=pi}
if(n>=4){
after.scene.add(O.root);after.reset()
u=n===5?sc[5].start:s.distance||sc[4].start
after.place(O.root,u);O.root.rotation.y+=pi
after.station.forEach(({l,glow},i)=>{l.emissive.setHex(i<s.station?0x21464a:0xe58222);glow.visible=i===s.station})
}
gear();mode(n<3?'home':n===3?(s.openedGate?'drive':'aim'):n===4?'walk':'stealth')
}
function resume(){s=JSON.parse(localStorage.getItem(key));stage(s.stage);if(s.done){mode('end');panel('end')}else if(s.stage===2&&!s.opened){mode("home");D.root.visible=false;msg("Kapıyı aç.",3)}else if(s.stage===5)msg('C ile çömel. Işığın arkasından yaklaş.',6);else if(s.stage===2&&s.gun)msg('Kapıya dön.',4)}
function panel(k){
paused=!!k;keys={};down=false;aim=false;document.exitPointerLock?.()
if(!k){put('panel');wake();speechSynthesis.resume();return}
speechSynthesis.pause()
let btn=(id,t,disabled=false)=>'<button id="'+id+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
let main=k==='menu',end=k==='end'
if(k==='settings'){
put('panel','<h3>Ayarlar</h3>'+[['vol','Ana ses',0,1],['music','Müzik',0,1],['voice','Sesli anlatım',0,1],['sub','Altyazı',.8,1.6],['sens','Fare hassasiyeti',.4,2],['res','Çözünürlük ölçeği',.55,1]].map(([id,t,a,b])=>'<label>'+t+'<input type="range" id="'+id+'" min="'+a+'" max="'+b+'" step="'+(id==='voice'?1:.05)+'" value="'+cfg[id]+'"></label>').join('')+'<label>Müzik seç<input id="musicFile" type="file" accept="audio/*" style="width:14em"></label>'+btn('back','Geri'))
for(let id in cfg)$(id).oninput=e=>{cfg[id]=Number(e.target.value);if(!cfg.voice)speechSynthesis.cancel();opt()}
$('musicFile').onchange=e=>{if(e.target.files[0])theme(URL.createObjectURL(e.target.files[0]))}
$('back').onclick=()=>panel(active==='menu'?'menu':'pause');return}
if(k==='inventory'){
put('panel','<h3>Çanta</h3><p>Kayıt cihazı &nbsp; · &nbsp; Dönüş bileti &nbsp; · &nbsp; İplik</p><p>'+(seen('photo')?'Metal halka &nbsp; ':'')+(seen('paper')?'Boncuklar':'')+'</p><p>'+(s.brace==='L'?'Bileğimde. Biraz bol.':s.brace==='D'?'Üç kısa, bir uzun.':'')+'</p><p>'+(s.gun?'Tabanca &nbsp; / &nbsp; '+s.ammo+' fişek':'')+'</p><p>'+(s.station?'Son kayıt &nbsp; · &nbsp; '+sc[4].stations[s.station-1][2]:'')+'</p>'+btn('play','Kapat'))
$('play').onclick=()=>panel('');return}
put('panel',(main?'<h1>PHENOM</h1><h2>THE FALL OF NOVARA</h2>':'<h3>'+(end?'Devam edecek':'Duraklatıldı')+'</h3>')+'<div id="chapter">PROLOG &nbsp; / &nbsp; ÜÇ KISA, BİR UZUN</div>'+(main?btn('new','Başla')+btn('continue','Devam Et',!localStorage.getItem(key)):end?'':btn('play','Sürdür')+btn('retry','Kontrol noktasına dön',!localStorage.getItem(key)))+(!end?btn('settings','Ayarlar'):'')+(!main?btn('menu','Ana menü'):'')+btn('quit','Çıkış')+'<footer>'+(main?'NOVARA &nbsp; · &nbsp; DOĞU KIYISI':'WASD &nbsp; Hareket　 E &nbsp; Etkileşim　 B &nbsp; Çanta　 C &nbsp; Çömel　 F11 &nbsp; Tam ekran')+'</footer>')
const bind=(id,fn)=>{if($(id))$(id).onclick=()=>{panel('');fn()}}
bind('new',()=>{s=initState();s.brace='loose';stage(1);save();msg('Lena|Babam gelmeden bitirmeliyim.',5)})
bind('play',()=>{});bind('continue',resume);bind('retry',resume);bind('settings',()=>panel('settings'));bind('menu',menu);bind('quit',()=>send('exit'))
}
function menu(){if(location.pathname.endsWith('/later.html')){location.replace('index.html');return};s=initState();stage(0);mode('menu');panel('menu')}
function cut(name,end,custom){
mode('cine');track=custom||clips[name].shots;part=0;elapsed=0;onEnd=end;swap=false;trackName=name;enter()
}
let trackName=''
function enter(){
let k=track[part].camera
if(k==='door')fx('door_open_1')
if(k==='impact')fx('break')
if(k==='panel'||k==='socket')fx('metal_latch')
if(k==='eye'){pulse(230,.55,.08,71);if(test!==null)send('VOICE '+track[part].line)}
if(k==='chip'){fx('belt_handle_2');pulse(700,2,.03,74)}
if(k==='signal')for(let i=0;i<4;i++)setTimeout(()=>pulse(790,i===3?1.3:.29,.024),i*450)
line(track[part].line)
}
function next(){elapsed=0;if(++part===track.length){let end=onEnd;track=null;end()}else enter()}
function mini(name,lines,end,duration=5.4){cut(name,end,lines.map((l,i)=>({line:l.includes('|')?l:'Lena|'+l,camera:name,duration})))}
function arrival(){s.stage=2;D.root.visible=true;D.root.position.set(-5.45,0,2.09);D.root.rotation.y=pi/2
L.root.position.set(-2.26,0,2.09);L.root.rotation.y=-pi/2
cut('DelgaArrival',()=>{s.brace='D';s.opened=true;gear();mode('home');save()})}
function leave(){stage(3);save();msg('Delga|Geçidi zincirlemişler. Şu kilidi görüyor musun?',5)}
function ready(){return ['bag','photo','paper','tv','window'].every(seen)}
function action(){
if(paused)return
if(active==='home'&&near){
let [id,name,px,pz,target,lines]=near
inspect=near
L.root.rotation.y=Math.atan2(target[0]-L.root.position.x,target[2]-L.root.position.z)
if(id==='craft'){craft=0;mode('craft');fx('cloth_1');return}
if(id==='door'){arrival();return}
if(id==='drawer'){fx('metal_latch');mini('drawer',['Lena|Bunu da mı alıyoruz?','Delga|Geçidin zinciri hâlâ yerindeyse lazım olacak.','Lena|Tamam. Çantanın yan gözüne koyuyorum.'],()=>{s.gun=true;gear();mode('home');save()});return}
if(id==='exit'){leave();return}
fx(id==='bag'?'handle_small_leather':id==='paper'?'book_flip_1':'cloth_2')
mini(id,lines,()=>{if(!seen(id))s.seen.push(id);if(id==='bag')s.bag=true;gear();mode('home');save();if(ready())msg('Lena|Masada biraz yer açsam yeter.')})
}else if(active==='walk'&&near){
let [a,b,title,...lines]=sc[4].stations[s.station]
fx('metal_latch');pulse(641,.46);mini('relay',lines,()=>{
let q=after.station[s.station++];q.glow.visible=false;q.l.emissive.setHex(0x204541)
if(after.station[s.station])after.station[s.station].glow.visible=true
s.distance=u;mode('walk');save()},6)
}else if(active==='stealth'&&after.behind(O.root.position)){
low=false;after.bot.cone.visible=false
let r=after.bot.root,p=r.localToWorld(V(.12,0,-.88))
O.root.position.copy(p);O.root.rotation.y=r.rotation.y
cut('ChipRemoval',()=>{mode('chip')},clips.ChipRemoval.shots.slice(0,3))
}else if(active==='chip'){
if(Math.abs(Math.sin(modeTime*1.78))<.39){
fx('metal_latch')
cut('ChipRemoval',()=>{s.done=true;s.chip=true;save();mode('end');panel('end')},clips.ChipRemoval.shots.slice(3))
}else{pulse(126,.43);msg('Temas kesildi. Ortada tekrar dene.',1.4)}
}
}
function point(){
let p=L.root.position
let list=spots.filter(([id])=>s.stage===2?(s.opened?id===(s.gun?'exit':'drawer'):id==='door'):!seen(id)&&(id==='craft'?ready():!['door','drawer','exit'].includes(id)))
let distance=a=>Math.hypot(a[2]-p.x,a[3]-p.z)
list.sort((a,b)=>distance(a)-distance(b))
near=list.find(a=>distance(a)<1.04)
let objective=s.stage===2?s.opened?s.gun?'Daireden çık':'TV altındaki çekmeceye bak':'Kapıyı aç':!seen('bag')?'Çantanı al　·　Kitaplığın yanında':!seen('photo')?'Fotoğrafın yanındaki halkayı bul':!seen('paper')?'Gazetenin altındaki boncukları bul':!seen('tv')?'Televizyonu dinle':!seen('window')?'Pencereden dışarı bak':'Masada bilekliği tamamla'
put('info',objective);put('hud','WASD · Hareket　 Fare · Kamera'+(s.bag?'　 B · Çanta':''))
prompt(near?.[1])
}
function control(e){
if(e.code==='F11'){e.preventDefault();send('full');return}
if(e.repeat||active==='load')return
if(e.code==='Escape'){
if(active==='menu'){panel('menu');return}
if(active==='end'){menu();return}
if(trackName==='Opening'&&track){menu();return}
panel(paused?'':'pause');return}
if(e.code==='KeyB'&&s.bag&&!track&&active!=='end'){panel(paused?'':'inventory');return}
if(paused)return
wake();keys[e.code]=true
if(e.code==='KeyE'||e.code==='Space')action()
if(e.code==='KeyC'&&s.stage>=4)low=!low
if(e.code==='KeyR'&&active==='aim'){s.ammo=4;fx('metal_latch')}
if(e.code==='Enter'&&trackName==='Opening'&&track)menu()
}
onkeydown=control;onkeyup=e=>keys[e.code]=false;oncontextmenu=e=>e.preventDefault()
onblur=()=>{keys={};down=aim=false}
onmousedown=e=>{if(paused||active==='load')return;wake();if(e.button===2)aim=true
if(e.button===0){down=true;if(active==='aim')shoot()}
if(['home','aim','stealth','walk'].includes(active)&&!document.pointerLockElement&&test===null)renderer.domElement.requestPointerLock?.()?.catch(()=>{})}
onmouseup=e=>{if(e.button===2)aim=false;down=false}
onmousemove=e=>{if(paused||!['home','aim','walk','stealth'].includes(active))return
if(document.pointerLockElement||down||aim){let k=.003*cfg.sens*(aim?.46:1);yaw-=e.movementX*k;pitch=clamp(pitch+e.movementY*k,-.54,.88)}}
function shoot(){
if(hit||recoil>0||!aim)return
if(!s.ammo){msg('R ile yeniden doldur.',2);return}
s.ammo--;fx('shot');recoil=.26
let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(),cam)
if(ray.ray.distanceToPoint(wp(road.lock))<.225){
hit=true;fx('metal_latch');msg('Delga|Açıldı. Bin!',2.5)}
}

function homeMove(){
let a=(+!!keys.KeyD)-(+!!keys.KeyA),b=(+!!keys.KeyW)-(+!!keys.KeyS)
let v=V(a,0,-b).normalize().applyAxisAngle(V(0,1),yaw)
let p=L.root.position,old=p.clone()
let ok=(x,z)=>Math.abs(x)<4.17&&z>-3.35&&z<3.45&&!H.colliders.some(([l,r,c,d])=>x>l-.165&&x<r+.165&&z>c-.165&&z<d+.165)&&(!s.opened||Math.hypot(x+3.15,z-2.09)>.48)
if(ok(p.x+v.x*dt*1.44,p.z))p.x+=v.x*dt*1.44
if(ok(p.x,p.z+v.z*dt*1.44))p.z+=v.z*dt*1.44
move=p.distanceTo(old)/dt
if(move>.01){let d=Math.atan2(v.x,v.z)-L.root.rotation.y;L.root.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*sat(dt*14)}
point()
}
function follow(){
let p=player.root.position.clone(),old=s.stage>=4
let ang=yaw+(old?after.at(u+.001).sub(after.at(u)).applyAxisAngle(V(0,1),pi).angleTo(V(0,0,1))*Math.sign(after.at(u).x-after.at(u+.001).x):0)
let d=V(Math.sin(ang),0,Math.cos(ang)),right=V(d.z,0,-d.x)
let q=p.clone().add(V(0,old?low?1.03:1.48:1.13,0)).addScaledVector(right,.29)
let target=q.clone().addScaledVector(d,-.82).add(V(0,-pitch*.86,0))
let offset=d.multiplyScalar(old?2.84:2.02).add(V(0,.42+pitch*1.23,0))
if(!old){
let fraction=1
for(let [k,min,max] of [['x',-4.34,4.32],['z',-3.5,3.55],['y',.24,2.91]]){
q[k]=clamp(q[k],min+.03,max-.03)
if(offset[k])fraction=Math.min(fraction,((offset[k]>0?max:min)-q[k])/offset[k])}
offset.multiplyScalar(Math.max(.045,fraction))
if(fraction<.36){q.y+=.33;target.y+=.32}
L.model.visible=fraction>.25;bag.visible=s.bag&&L.model.visible
}
look(q.add(offset),target,old?53:59)
}
function advance(){
if(active==='home')homeMove()
if(active==='craft'){
let duration=[1.55,3.2,2,2.1][craft];hold=clamp(hold+(keys.KeyE||down?dt:-dt*.43)/duration,0,1)
meter(hold);prompt(['Parçaları kontrol et','Boncukları ipe geçir','Halkayı kapat','Bileğine tak'][craft]+'　·　Basılı tut')
if(hold>=1){craft++;hold=0;fx('metal_latch');if(craft===4){
s.brace='L';gear();cut('BraceletCraft',()=>{s.stage=2;mode('home');save();fx('knock');L.root.rotation.y=-pi/2;msg('Lena|Bir dakika!',3)})}}
}
if(active==='aim'){
if(!hit){$('aim').hidden=!aim;put('info','Geçitteki sarı kilidi aç');put('hud','Sağ tuş · Nişan　 Sol tuş · Ateş　 R · Doldur　 /　'+s.ammo)}
else {zoom+=dt;road.gate.rotation.z=1.54*ease(zoom/1.5)
if(zoom>2){s.openedGate=true;road.gate.visible=false;L.root.visible=false;flash.intensity=0;mode('drive');save();hit=false;zoom=0}}
}
if(active==='drive'){
let kv=keys.KeyW?1:0;speed=clamp(speed+dt*(keys.KeyS?-6:kv?2.93:-2.45),0,6.7)
let target=Number(!!keys.KeyD)-Number(!!keys.KeyA)
steer=mix(steer,target,sat(dt*6))
x=clamp(x+steer*dt*2.55,-2.22,2.22)
let ahead=road.obstacles.find(a=>a.u>=u-.009&&a.u-u<.038)
if(ahead&&!target)x=mix(x,-Math.sign(ahead.offset)*1.14,sat(dt*3))
if(ahead&&Math.abs(u-ahead.u)<.007&&Math.abs(x-ahead.offset)<2.02){
speed=Math.min(speed,.32);x=mix(x,-Math.sign(ahead.offset)*1.2,sat(dt*5));msg('Engelden uzaklaş.',.5)}
u+=speed*dt/road.len
let speech=sc[3].radio[radio];if(speech&&u>=speech[0]){radio++;msg(speech[1],5.2)}
put('hud','W · Gaz　 S · Fren　 A / D · Yön　　 '+Math.round(speed*3.6)+' km/h')
if(u>=sc[3].finish){speed=0;cut('Transit',()=>{stage(4);save();cut('TimeTransition',()=>{mode('walk');save()})})}
}
if(['walk','stealth'].includes(active)){
let sneaking=active==='stealth',st=sc[4].stations[s.station],last=sneaking?.953:st?st[0]+.001:.853
let a=Number(!!keys.KeyD)-Number(!!keys.KeyA),b=Number(!!keys.KeyW)-Number(!!keys.KeyS)
let vel=low?1.12:keys.ShiftLeft?2.25:1.39
let nx=clamp(x+a*vel*dt,-3.5,3.5),nu=clamp(u+b*dt*vel/after.len,sneaking?.844:(s.station?sc[4].stations[s.station-1][0]-.006:.038),last)
function clear(z,l){
return !after.objects.some(o=>Math.abs(o.u-z)*after.len<.71&&Math.abs(l-o.x)<o.width+.22)&&
!after.obstacles.some(o=>Math.abs(o.u-z)*after.len<o.radiusZ+.21&&Math.abs(l-o.offset)<o.radiusX+.13)}
let prev=O.root.position.clone()
if(clear(u,nx))x=nx
if(clear(nu,x))u=nu
after.place(O.root,u,x);O.root.rotation.y+=pi
move=prev.distanceTo(O.root.position)/dt
if(move>.02)O.root.rotation.y+=Math.atan2(-a,b)
if(!sneaking){
if(st){let dist=Math.max(0,Math.round((st[0]-u)*after.len))
put('info','0'+(s.station+1)+'　/　'+st[2]+'　 · 　'+dist+' m　'+(st[1]<0?'Sol':'Sağ'))
near=dist<2&&Math.abs(st[1]-x)<1.27;prompt(near?'Kaydı dinle':'')
}else{put('info','Doğu geçidine ulaş　·　'+Math.max(0,Math.ceil((.8529-u)*after.len))+' m')
if(u>=.8529){s.distance=u;stage(5);save();cut('RobotEncounter',()=>mode('stealth'))}}
put('hud','W / S · İlerle　 A / D · Yana geç　 Shift · Koş　 B · Çanta')
}else{
after.patrol(dt,O.root.position,low,move>.02,false)
put('info','Arka servis kapağına ulaş　·　'+Math.round(O.root.position.distanceTo(after.bot.root.position))+' m');put('hud','C · '+(low?'Doğrul':'Çömel')+'　 /　'+({Alert:'Fark ediliyor',Idle:'Bekliyor',Patrol:'Tarıyor',Search:'Sesi arıyor'})[after.mode])
meter(after.alarm);prompt(after.behind(O.root.position)?'Servis kapağını aç':'')
if(after.alarm>=1){pulse(393,.86,.11,103);mode('caught')}
}}
if(active==='caught'){put('title','Tespit edildin');if(modeTime>2.6)stage(5)}
if(active==='chip'){
let v=Math.sin(modeTime*1.78);meter(.5+.5*v);prompt(Math.abs(v)<.39?'Şimdi bağlantıyı kes':'Gösterge ortadayken bas')
}
}
function camera(k,z){
let a=V(),f=V(),r=after.bot,head=who=>wp(who.head).add(V(0,.025,.025)),at=road.at
let close=(p,off,fov=35)=>look(p.clone().add(V(...off).multiplyScalar(1-z*.07)),p,fov)
let face=(who,side=1)=>{
let p=head(who),off=V(.27*side,.038,.91).applyQuaternion(who.root.quaternion)
look(p.clone().addScaledVector(off,1-z*.08),p.clone().add(V(0,-.052,0)),32)}
if(['black','end'].includes(k))return
switch(k){
case 'rain':look(V(-1,1.5,-3.27),V(-1.3,1,-8),37);break
case 'room':look(V(-3.71+z*.4,1.63,3.4),V(.3,.87,-.22),57);break
case 'road':look(V(1,-2.6,-6),V(-9,-2.55,-10),43);break
case 'city':look(V(-6+z,2,-5.1),V(1,1,-16),51);break
case 'siren':look(V(-1.6,1.4,-3.18),V(-1,-2.1,-10),45);break
case 'beads':close(wp(bench).add(V(0,.019,0)),[.042,.161,.186],36);break
case 'faceL':face(L);break
case 'faceD':face(s.stage>=4?O:D,-1);break
case 'door':look(V(-1.91,1.48,1.14),V(-4.75,1.29,2),45);break
case 'doorway':look(V(-2.06,1.54,2.87),head(D).add(V(0,-.115,0)),39);break
case 'two':if(part===3)look(V(-1.77,1.49,2.39),V(-3.13,1.53,1.99),42);else look(V(-2.01,1.53,3.47),V(-2.84,1.37,2.08),49);break
case 'give':look(V(-2.8,1.41,2.98),V(-2.71,1.15,2.12),47);break
case 'handL':case 'handD':{
let who=k==='handL'?L:s.stage>=4?O:D
let p=wp(who.wrist),off=V(.236,.123,.164).applyQuaternion(who.root.quaternion)
look(p.clone().addScaledVector(off,1-.18*z),p,29);break}
case 'window':look(V(-1.2,1.6,-2.78),V(-1.2,-1.5,-10),53);break
case 'front':look(at(u+.008,1.14,1.26),at(u,0,1.1),39);break
case 'bridge':look(at(u-.007,3.45,3.4),at(.963,0,2),49);break
case 'impact':look(at(u-.009,.25+Math.sin(z*51)*.16,1.8),at(.96,0,2),55);break
case 'vista':look(after.at(.942,3,3+z),after.at(.965,0,3),51);break
case 'trail':look(after.at(u-.005,-1.2,1.78),after.at(u+.012,0,1.5),42);break
case 'relay':{
let p=wp(after.station[s.station].r).add(V(0,1.24,0)),v=after.at(u-.002).sub(after.at(u))
look(p.clone().addScaledVector(v,.68).add(V(.21,.11,0)),p,43);break}
case 'scan':look(after.at(.917,-2.6,1.15),wp(r.hull),36);break
case 'drone':case 'eye':look(r.root.localToWorld(V(.38,1.52,k==='eye'?1.02:2.19)),wp(r.eye),k==='eye'?24:44);break
case 'port':case 'panel':case 'socket':look(r.root.localToWorld(V(-.265,1.45,-.96)),wp(r.port),k==='socket'?26:41);break
case 'chip':{let p=wp(r.chip);look(r.chip.localToWorld(V(.07,.045,.34)),p,32);break}
case 'signal':look(after.at(.942,1,2.4),wp(after.beam),29);break
case 'pull':look(after.at(.931-.016*z,1.58+z*3,1.61+z*3),wp(O.back).add(V(0,.22+z,0)),49);break
default:{
let p=V(...inspect[4]);let off={bag:[-.3,.48,-.91],photo:[.53,.1,.1],watch:[.31,.3,.09],paper:[-.04,.67,.21],phone:[.04,.39,.06],stove:[.69,.39,.09],tv:[-.14,.17,1.35],drawer:[.123,.44,.2]}[k]
if(k==='drawer')p=wp(H.pistolGroup)
close(p,off||[.22,.47,.49],41)
}}
}
function render(){
let cine=active==='cine',k=cine?track[part].camera:'',z=cine?sat(elapsed/track[part].duration):0
let name=cine?trackName:'',h=s.stage<3,old=s.stage>=4,del=old?O:D
let black=k==='black'||k==='end'
$('black').style.opacity=black?1:active==='caught'?.76:name==='Opening'?1-sat(Math.sin(z*pi)*2.6):0
if(!paused)put('title',k==='end'?'PHENOM<br><small>PROLOG &nbsp; / &nbsp; DEVAM EDECEK</small>':k==='vista'?'13 YIL SONRA':active==='caught'?'Tespit edildin':'')
if(h){
L.root.visible=s.stage>0&&!["tv","paper","phone","drawer","watch","photo","stove","window","bag","beads"].includes(k)&&active!=="craft";H.update(time,{doorOpen:s.opened?1:name==='DelgaArrival'?part?1:ease(z*1.8):0,tvOn:true,newsIdx:Math.floor(time/5)%5,bagOpen:k==='bag'?ease(modeTime*.7):0,drawerSlide:k==='drawer'?ease(modeTime*.72):0,pistolGrab:k==='drawer'?ease((modeTime-2)*.52):0,magPull:k==='drawer'?Math.sin(z*pi):0,phoneMode:'dad',phoneInHand:false,sirenActive:true,heatOn:!seen('stove')})
if(name==='DelgaArrival'){
let m=ease((modeTime-2.1)/3.62);D.root.position.x=mix(-5.45,-3.15,m)
if(k==='handD'&&s.brace!=='D'){s.brace='D';gear();fx('cloth_belt')}
D.update(time,dt,m>0&&m<1?1.23:0,['give','handD'].includes(k)?'offer':'talk')
}else if(D.root.visible)D.update(time,dt)
let working=active==='craft',inspecting=active==='home'
if(!inspecting){L.model.visible=true;bag.visible=s.bag}
L.update(time,dt,move,k==='handL'||k==='give'?'offer':working||k==='bag'||k==='drawer'?'take':'')
loose.visible=(working||active==='home')&&s.brace==='loose'&&(!working||craft<2)
B.visible=s.brace!=='loose'||working&&craft>=2||k==='beads'||active==='menu'
if(k==='beads'&&name==='BraceletCraft'){attach(B,bench,1,.019)}
if(k==='handL')attach(B,L.wrist,.81)
if(k==='give'){
let amt=ease((z-.43)/.14),grip=ease(z/.31)*ease((1-z)/.27)
L.reach('Left',V(-2.71,1.181,2.127),grip)
D.reach('Left',V(-2.647,1.18,2.07),grip)
L.reach('Right',V(-2.68,1.099,2.024),grip)
if(test!==null&&z>.49&&z<.52)send('WRIST '+wp(L.wrist).distanceTo(wp(D.wrist)))
H.scene.add(B);B.position.copy(wp(L.wrist)).lerp(wp(D.wrist),amt);B.position.y+=Math.sin(pi*amt)*.009
B.quaternion.copy(L.wrist.getWorldQuaternion(new T.Quaternion())).slerp(D.wrist.getWorldQuaternion(new T.Quaternion()),amt);B.scale.setScalar(mix(.81,1.26,amt))
}
if(working){beads.forEach((b,i)=>{let v=craft===0?0:craft===1?ease(hold*2-i/12):1;b.position.set(mix((i%6-2.5)*.018,.036*Math.cos(i*pi/6),v),.018,mix((i>5?1:-1)*.018,.036*Math.sin(i*pi/6),v))})}
if(active==='menu'){let p=wp(bench).add(V(-.055,.017,0));look(p.clone().add(V(.027+.009*Math.sin(time*.19),.095,.21)),p,33)}
if(working)camera('beads',.1)
if(inspecting)follow()
}else if(!old){
let v=road.update(time,{u,lateral:x,inCar:active!=='aim',speed,steer,roll:steer*-.01,pitch:0,gateOpen:0,collapse:k==='impact'?z:0})
road.light(v.worldPos)
if(active==='drive')look(v.worldPos.clone().addScaledVector(v.forward,-6.32).add(V(0,2.15,0)),v.worldPos.clone().addScaledVector(v.forward,8).add(V(0,.85,0)),57+speed*.85)
if(active==='aim'){
L.root.visible=true;L.model.visible=true;L.update(time,dt,0,aim?'aim':'');attach(gun,L.hand,1,0,pi/2);gun.rotation.z=-pi/2
let p=road.at(u-.0018,.19,1.33),q=wp(road.lock)
let dir=q.clone().sub(p).normalize().applyAxisAngle(V(0,1),yaw);dir.y-=pitch-.06-recoil*.22
look(p,p.clone().add(dir),aim?39:54)
flash.position.copy(wp(L.hand));flash.intensity=recoil>.19?3:0
}
}else{
let r=after.bot;after.light(O.root.position)
O.root.visible=k!=='relay';let activeChip=name==='ChipRemoval'||active==='chip'
if(activeChip){
let second=cine&&track[0].camera==='eye'
let disabled=second&&part>=4
r.lid.rotation.y=-1.95*(k==='panel'?ease(z):1)
r.eye.rotation.x=disabled?.56:k==='eye'?-.21*ease(z):0
r.hull.rotation.x=disabled?.21:0
r.lamp.emissiveIntensity=disabled?.015:1;r.light.intensity=disabled?0:.68
if(second&&part===3)r.chip.position.z=.046+.27*ease(z)
if(disabled&&r.chip.parent!==O.hand){attach(r.chip,O.hand,1,.081,pi,.043);r.chip.rotation.x=-.42}
after.beam.visible=disabled&&Math.sin(time*5)>-.24
}else if(active!=='stealth')after.patrol(dt,O.root.position,true,false,false)
O.update(time,dt,move,k==='handD'?'offer':activeChip?'take':'',low)
if(activeChip&&['socket','panel'].includes(k))O.reach('Right',r.root.localToWorld(V(-.078,1.24,-.425)),k==='panel'?ease(z):1)
if(active==='walk'||active==='stealth'||active==='caught')follow()
if(active==='chip')camera('socket',.6)
}
if(cine)camera(k,z)
$('fade').style.opacity=cine&&((name==='TimeTransition'&&part===1&&z<.12)||(name==='ChipRemoval'&&k==='pull'&&z>.88))?1:0
if(!paused)put('tip',name==='Opening'?'Enter   /   Geç':active==='home'&&s.seconds<35?'Bakış için tıkla veya ← → kullan':'')
if(active==='menu')renderer.toneMappingExposure=.77
else renderer.toneMappingExposure=s.stage>=4?1.06:1.22
renderer.render(scene,cam)
}

function tick(delta){
dt=Math.max(delta,.0001)
if(!paused){
time+=dt;modeTime+=dt;recoil=Math.max(0,recoil-dt);if(s.stage>0)s.seconds+=dt
if(keys.ArrowLeft)yaw+=dt*1.5;if(keys.ArrowRight)yaw-=dt*1.5
move=0
if(track){elapsed+=dt;if(elapsed>=track[part].duration)next()}
else {advance();if(!track){wait-=dt;line(wait>0?warning:'')}}
if(move>.03){step+=move*dt;if(step>.65){step=0;fx('footstep_'+(Math.floor(time*11)%5),low?.1:.29)}}
}
mixSound(time,s.stage,speed,cfg.vol,cfg.music,paused&&active!=='menu')
if(!paused||active==='menu'||test!==null)render()
}
async function boot(){
await voiceFiles()
let man=await get('manifest.json')
sc=await Promise.all(man.scenes.map(n=>get('Scenes/Prologue_'+n+'.fwscene')))
for(let k of man.clips)clips[k]=await get('Cinematics/Prologue_'+k+'.fwcinematic')
for(let [i,o] of sc.entries())if(o.id!==i||o.cinematics.some(k=>!clips[k].shots.length))throw Error(o.name)
send('DATA OK')
let h=await load()
H=h.home;L=actor(h.L,true);D=actor(h.D);O=actor(h.O);B=h.B
bag=H.bagRoot.clone(true);gun=H.pistolGroup.children[0].clone(true)
bench=group(H.scene,.006,.786,.905);loose=group(bench)
beads=Array.from({length:12},(_,i)=>ball(loose,mat(i%3?0x4b261b:0xe1c891),.037*Math.cos(i*pi/6),.019,.037*Math.sin(i*pi/6),.008))
spots=sc[1].home;spots.push(['exit','Daireden çık',-3.86,2.12,[-4.5,1,2.1],[]])
let strap=group(H.bagRoot,0,.335,.015)
box(strap,mat(0x243238),0,0,.016,.176,.061,.095)
pin(strap,mat(0xc07749),.064,.049,0,.026,.03); for(let i=0;i<4;i++)pin(strap,mat(0xdfb68b),.064,.04+i*.008,0,.027,.003); box(strap,mat(0xb3afa4),-.036,.033,.014,.073,.004,.04);pin(strap,mat(0x292527),-.044,.039,.014,.013,.005)
let hall=new T.PointLight(0xffc98a,1.34,3.5);hall.position.set(2.42,1.76,2.66);H.scene.add(hall)
flash=new T.PointLight(0xffbb76,0,4)
send('RIG OK');put('loading','DOĞU GEÇİDİ')
road=await avenue(false,sc);road.scene.add(flash)
after=await avenue(true,sc)
send('WORLDS OK '+road.len+' '+speechSynthesis.getVoices().map(v=>v.name).join(','))
opt();wake();stage(0);dt=.016
let gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');if(ext)send('GPU '+gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
put('loading','NOVARA　 /　 IŞIKLAR')
await new Promise(r=>setTimeout(r,70))
if(!ios)await renderer.compileAsync(H.scene,cam)
road.light(road.at(.04));after.light(after.at(.05))
put('loading','NOVARA　 /　 GEÇİT')
if(!ios)await Promise.all([renderer.compileAsync(road.scene,cam),renderer.compileAsync(after.scene,cam)])
send('WARM')
if(location.pathname.endsWith('/later.html')){
let record=JSON.parse(localStorage.getItem(key)||'null')
if(record?.stage>=4&&!record.done)resume()
else {s={...initState(),stage:4,bag:true,gun:true,brace:'D'};stage(4);save();cut('TimeTransition',()=>{mode('walk');save()})}
}else cut('Opening',menu)
put('loading');send('READY')
if(test==='Bridge'){
for(let i=0;i<10;i++)tick(.79)
await snap('YearsLater');send('PASS later '+s.stage);send('exit');return}
if(test!==null){await verify();return}
controls(()=>paused?'intro':track?'film':'later',(x,y)=>{if(!paused&&!track){yaw-=x*.006*cfg.sens;pitch=clamp(pitch+y*.005*cfg.sens,-.54,.88)}})
let last=performance.now()
function loop(now){let d=Math.min(.1,(now-last)*.001);last=now;tick(d);requestAnimationFrame(loop)}
requestAnimationFrame(loop)
}
boot().catch(e=>{put('loading','Yükleme hatası · '+e.message);send('ERROR '+e.stack);if(test!==null)send('exit')})

async function verify(){
const check=(v,n)=>{if(!v)throw Error(n+' / '+active+' / '+u+' / '+x)}
const fps=async n=>{let a=performance.now();for(let i=0;i<45;i++){await new Promise(r=>requestAnimationFrame(r));tick(.016)}send('FPS '+n+' '+(45000/(performance.now()-a)).toFixed(1))}
const shot=async n=>{tick(.016);await snap(n);send('FRAME '+n+' '+renderer.info.render.calls+' '+renderer.info.render.triangles)}
const finish=()=>{let i=0;while(track&&i++<50){let inc=track[part].duration-elapsed;modeTime+=inc;s.seconds+=inc;time+=inc;elapsed+=inc;render();next()}}
const press=()=>{control({code:'KeyE'});keys.KeyE=false}
let current=test
send('TEST '+current)
if(current==='late'){s={...s,stage:5,bag:true,gun:true,station:8,brace:'D'};stage(5)}
else{
tick(.1);finish();await shot('00_Menu');$('settings').click();$('vol').value=.6;$('vol').dispatchEvent(new Event('input'));check(Math.abs(cfg.vol-.6)<.001,'settings');$('back').click();$('new').click();await shot('01_Lena');await fps('home')
keys.KeyW=true;tick(.07);keys={};check(L.root.position.z<2.59,'WASD')
for(let id of ['bag','photo','watch','phone','paper','window','tv','stove','craft','door','drawer','exit']){
let row=spots.find(a=>a[0]===id);let targets={bag:[[2.32,2.56]],photo:[[-2.15,2.4],[-2.15,-.61],[-3.33,-.61]],watch:[[-3.35,.14]],phone:[[-2,.14],[-2,1],[-1.62,1]],paper:[[-1.65,.05]],window:[[-1.8,-2.9],[-1.23,-2.9]],tv:[[2.28,-2.42]],stove:[[-3.3,-2.43]],craft:[[-2.04,-2.42],[-2.04,1.91],[0,1.91]],door:[[-3.76,2.14]],drawer:[[-3.78,1.11],[-2,1.11],[-2,-2.42],[2.39,-2.42]],exit:[[-2,-2.42],[-2,1.1],[-3.84,1.1],[-3.84,2.18]]}
for(let [xx,zz] of targets[id]){
let p=L.root.position
for(let i=0;i<135&&Math.hypot(p.x-xx,p.z-zz)>.062;i++){
keys={KeyW:p.z>zz+.037,KeyS:p.z<zz-.037,KeyA:p.x>xx+.037,KeyD:p.x<xx-.037}
dt=.05;homeMove();s.seconds+=dt;time+=dt
}
keys={};check(Math.hypot(p.x-xx,p.z-zz)<.14,'path '+id+' '+p.toArray())
}
tick(.05);check(near?.[0]===id,'near '+id);press()
if(id==='bag'){tick(1.8);await shot('Bag')}
if(id==='craft'){await shot('Craft');keys.KeyE=true;for(let i=0;i<4;i++)tick(3.4);keys={};next();await shot('LenaWrist')}
if(id==='door'){tick(3);next();tick(2.6);await shot('02_Arrival');next();next();tick(2.4);await shot('Together');next();next();tick(2.5);await shot('Give');next();await shot('Gift')}
if(id==='drawer'){tick(4);await shot('Pistol')}
finish()
if(id==='bag'){panel('inventory');check($('panel').textContent.includes('İplik'),'inventory');panel('')}
if(id==='photo'){resume();check(s.bag&&seen('photo'),'resume home')}
}
check(active==='aim','aim');aim=true;yaw=.28;tick(.1);shoot();check(!hit&&s.ammo===3,'miss');control({code:'KeyR'});check(s.ammo===4,'reload');yaw=0;tick(.31);await shot('Aim');shoot();check(hit,'ray');tick(2.2);check(active==='drive','drive')
keys.KeyW=true
for(let i=0;i<1700&&active==='drive';i++){dt=.1;advance();s.seconds+=dt;time+=dt;if(i===302)await shot('03_Transit')}
keys={};check(trackName==='Transit'&&track,'transit');finish();check(active==='walk','time')
await shot('04_Years');await fps('street');resume()
for(let j=0;j<9;j++){
let st=sc[4].stations[j],dest=st?.[0]||.853
for(let i=0;i<1500&&active==='walk'&&u<dest;i++){
let upcoming=after.obstacles.find(o=>o.u-u<.018&&o.u>=u-.007&&o.u<dest)
let goal=upcoming?-Math.sign(upcoming.offset)*1.2:st?.[1]||0
keys={KeyW:true,KeyA:x>goal+.09,KeyD:x<goal-.09};dt=.1;advance();s.seconds+=dt;time+=dt
}
keys={};if(st){for(let i=0;i<44&&Math.abs(x-st[1])>.1;i++){keys={KeyD:x<st[1],KeyA:x>st[1]};dt=.1;advance()};keys={};tick(.04);check(near,'station '+j);press();if(!j)await shot('Relay');finish();check(s.station===j+1,'record')}
}
finish();check(active==='stealth','stealth');resume()
}
await shot('05_Stealth')
let bot=after.bot
u=.925;x=0;keys={};low=false
for(let i=0;i<30&&active==='stealth';i++){dt=.1;advance()}
check(active==='caught','detection');tick(2.81);check(active==='stealth'&&u===sc[5].start&&!after.alarm,'catch reload');send('RETRY OK')

send('COVER '+after.objects.map(o=>o.width))
dt=.1;advance();check(active==='stealth','restart')
let started=s.seconds
function march(a,b){keys={KeyA:a<0,KeyD:a>0,KeyW:b};dt=.05;advance();time+=dt;s.seconds+=dt;check(active==='stealth','caught on route')}
for(let i=0;i<1500&&u<.909;i++){let side=u<.878?-2.88:u<.901?-.006:-.73;march(Math.abs(side-x)<.1?0:Math.sign(side-x),true)}
check(u>.908,'cover route')
keys={};low=true;O.update(time,.74,0,'',true);await shot('Cover')
for(let i=0;i<601&&((s.seconds-started)%29<9.5||(s.seconds-started)%29>11);i++)march(0,false)
for(let i=0;i<795&&!after.behind(O.root.position);i++)march(Math.abs(x)>.028?-Math.sign(x):0,true)
keys={};check(after.behind(O.root.position),'approach');send('STEALTH BY MOVEMENT '+(s.seconds-started));await shot('Approach');press();tick(4.5);await shot('Panel');finish();check(active==='chip','chip');await shot('Chip');modeTime=Math.PI/3.56;press();check(active==='chip','timing fail');modeTime=0;press();await shot('Robot');await new Promise(r=>setTimeout(r,2900));next();next();next();next();tick(.8);await shot('Memory');next();next();next();tick(3);await shot('Final');finish();check(s.done&&JSON.parse(localStorage.getItem(key)).chip,'end');send('PASS '+s.seconds);send('exit')
}
