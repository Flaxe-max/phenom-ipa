import {masonry} from './art'
import * as T from 'three'
import {avenue} from './avenue'
import {cam,bank,V,pi,mix,clamp} from './init'
import {mat,box,group,ball,wp,label} from './model'
const sat=x=>clamp(x,0,1)
export async function street(){
let data=await (await fetch('Scenes/Avenue.fwscene',{cache:'no-store'})).json()
window.novaraPath=data.entities.filter(e=>e.enabled&&/^route\d+$/.test(e.tag)).sort((a,b)=>+a.tag.slice(5)- +b.tag.slice(5)).map(({transform:t})=>V(t.x,t.y,t.z))
const r=await avenue(false,{4:{stations:[]}}),{scene,at,place,len,carRoot:car}=r
const local=(...a)=>car.localToWorld(V(...a)),sun=scene.children.find(x=>x.isDirectionalLight),ambient=scene.children.find(x=>x.isHemisphereLight)
const hide=scene.children.filter(x=>['Obstruction','Cordon','Rain','lamp'].includes(x.name))
const night=group(scene),jam=group(night),smoke=[],actors=[],lamps=[]
car.children[0].traverse(o=>{if(o.isMesh&&/glass|windshield|window/i.test(o.name+' '+o.material?.name)){o.material=o.material.clone();Object.assign(o.material,{transparent:true,opacity:.13,depthWrite:false})}})
const walls=masonry(scene)
let dash=new T.PointLight(0xffdbb6,.4,2.6);dash.position.set(.1,1.25,.49);car.add(dash)
let flash=new T.PointLight(0xff8327,0,6);scene.add(flash)
let tile=document.createElement('canvas');tile.width=tile.height=128
let c=tile.getContext('2d'),ramp=c.createRadialGradient(64,64,2,64,64,64);ramp.addColorStop(0,'#fff');ramp.addColorStop(.4,'#ffffff77');ramp.addColorStop(1,'#ffffff00');c.fillStyle=ramp;c.fillRect(0,0,128,128);let smokeMap=new T.CanvasTexture(tile)
function burn(u,x){
let base=group(night);place(base,u,x)
let light=new T.PointLight(0xff510e,16,12);light.position.y=2.2;base.add(light);lamps.push(light)
for(let i=0;i<32;i++){
let ash=i>19,s=new T.Sprite(new T.SpriteMaterial({map:smokeMap,color:ash?0x252535:i%2?0xff4304:0xff9c16,depthWrite:false,blending:ash?T.NormalBlending:T.AdditiveBlending}))
base.add(s);smoke.push({s,i,ash})}}
let cars=await Promise.all(['parked_compact','parked_wagon','ambulance','police'].map(n=>bank.glb('/assets/vehicles/'+n+'.glb')))
for(let [i,u] of [.115,.225,.33,.46,.55,.64,.75,.82].entries()){
let side=i%2?-1:1,x=side*3.9,wreck=cars[i%4].scene.clone(true);night.add(wreck);place(wreck,u,x);wreck.rotation.y+=i%3===0?.71:2.7
if(i%3===0)wreck.rotation.z=.37
if(i%2===0||i===5)burn(u,x)
}
for(let i=0;i<13;i++){let o=cars[i%4].scene.clone(true);jam.add(o);o.position.set((i%3-1)*3.05,0,8+Math.floor(i/3)*5.5+Math.cos(i));o.rotation.y=pi+Math.sin(i*8)*.31}
let traffic=cars[0].scene.clone(true);scene.add(traffic)
let blockade=group(night)
let bus=cars[2].scene.clone(true);blockade.add(bus);bus.rotation.y=1.41
let pile=cars[0].scene.clone(true);blockade.add(pile);pile.position.set(2.8,.37,1.2);pile.rotation.set(.03,-.58,.98)
let fireStart=smoke.length;burn(.1,0);let flames=smoke[fireStart].s.parent;blockade.add(flames);flames.position.set(2,0,1.4)
for(let j=0;j<2;j++){
let lamp=new T.Sprite(new T.SpriteMaterial({map:smokeMap,color:j?0x2755ff:0xff1504,depthWrite:false,blending:T.AdditiveBlending}))
lamp.position.set(j*.94-.47,2.29,.66);lamp.scale.setScalar(2.1);blockade.add(lamp)}
for(let j=0;j<48;j++){
let a=j*2.4;box(blockade,mat(j%2?0x283638:0x845c3d),Math.sin(a)*2.65,.066,Math.cos(a)*2.4,.056+j%5*.06,.075,.122).rotation.y=a}
for(let [i,u] of [.14,.27,.402,.52,.595].entries()){
let wreck=cars[i%2].scene.clone(true);night.add(wreck);place(wreck,u,i%2?-4:3.4,.54);wreck.rotation.set(.16,wreck.rotation.y+.98,1.37);if(i!==1)burn(u,i%2?-3.79:3.6)}
let crash=group(night),fire=smoke.length;burn(.2,1);let flare=smoke[fire].s.parent;crash.add(flare);flare.position.set(-.39,.09,1.23)
let wreck=cars[1].scene.clone(true);crash.add(wreck);wreck.rotation.set(.11,1.25,-.78);wreck.position.y=.54
let blaze=smoke.length;burn(.2,1);let jamFire=smoke[blaze].s.parent;jam.add(jamFire);jamFire.position.set(-3.54,.4,10.8)
let motions=(await bank.actor('ge_motions')).animations
for(let i=0;i<24;i++){
let a=await bank.actor(i%2?'ekin':'bystander'),o=a.scene,aggressive=i%4===0||i>=21
let mx=new T.AnimationMixer(o),anim=motions.find(m=>/Run_jog_forwards/i.test(m.name))||motions.find(m=>/run/i.test(m.name))
if(anim){anim=anim.clone()
let track=anim.tracks.find(v=>v.name==='pelvis.position')
if(track){
let v=track.values,n=v.length-3
// The crowd rig uses Z for height. Only retain lateral sway and vertical bounce.
for(let d of [0,1]){let drift=v[n+d]-v[d];for(let j=0;j<=n;j+=3)v[j+d]-=drift*j/n}}
anim.tracks=anim.tracks.filter(t=>!/^root\.(position|quaternion)/i.test(t.name)&&o.getObjectByName(t.name.split('.')[0]));mx.clipAction(anim).play().time=i*.18}
let p=group(night);p.add(o)
let bounds=new T.Box3().setFromObject(o),s=(i%2?1.84:1.68)/bounds.getSize(V()).y;o.scale.multiplyScalar(s);o.position.y=-bounds.min.y*s
let bone=o.getObjectByName('neck_01'),node=group(bone||p,0,bone?0:i%2?1.54:1.38,0);if(bone)node.scale.setScalar(.64/bone.getWorldScale(V()).x)
if(aggressive){
let m=mat(0x161818),red=mat(0xff3a0c,.2,.3,0xff2902);node.userData.beacon=red
for(let j=0;j<12;j++){
let a=j*pi/6,b=box(node,m,Math.sin(a)*.157,.009*Math.sin(a*2),Math.cos(a)*.157,.079,.099,.026,.005);b.rotation.y=a
if(j%3===0)box(b,red,0,.008,.015,.043,.012,.005,.001)}
box(node,m,0,-.02,.183,.098,.128,.049,.007);box(node,red,0,-.02,.209,.063,.027,.003,.001)
}
actors.push({p,o,mx,node,i,aggressive,down:false})}
let targets=actors.slice(21)
function update(t,dt,day,u,elapsed,combat,speed,route={}){
let lateral=day?1.28:.34+(route.lane||0)
let {worldPos:pos,forward}=r.update(t,{u,lateral,steer:route.steer||0,speed,pitch:0,roll:(route.steer||0)*.028,inCar:true,gateOpen:1,collapse:0})
r.light(pos);r.gate.visible=false
for(let o of walls)o.visible=pos.distanceToSquared(o.position)<13924
for(let o of hide)if(day||o.name==='Obstruction'||o.name==='Cordon')o.visible=false
night.visible=!day
sun.color.setHex(day?0xffdfb1:0x92baf0);sun.intensity=day?3.12:.64
ambient.color.setHex(day?0xffecd5:0x8ab3ec);ambient.intensity=day?1.16:.68
scene.environmentIntensity=day?.62:.32;scene.background.setHex(day?0xffe1c1:0x202f45);scene.fog.color.copy(scene.background);scene.fog.density=day?.013:.018
dash.intensity=day?.85:.37
traffic.visible=day;place(traffic,clamp(.74-u*.85,.001,.999),-1.88)
if(day)return
place(blockade,route.block,.08);place(crash,route.point(54)+1.7/len,-4.19)
blockade.children[3].visible=Math.sin(t*14)>0;blockade.children[4].visible=!blockade.children[3].visible
place(jam,route.end,.34);jam.rotation.y+=pi;jam.visible=true
lamps.sort((a,b)=>wp(a).distanceToSquared(pos)-wp(b).distanceToSquared(pos));lamps.forEach((l,i)=>{l.visible=i<2;l.intensity=25+6*Math.sin(t*11)})
for(let {s,i,ash} of smoke){
let f=(i*.341+t*(ash?.28:.82))%1
s.position.set(Math.sin(i*19)*.69+f*f*(ash?2:.22),ash?2+f*9:.42+f*3.95,Math.cos(i*22)*.74);let size=ash?3.1+f*4:2.2-f*1.3
s.scale.set(size,size*(ash?1.4:2.23),1);s.material.opacity=(1-f)*(ash?.84:.29)}
for(let {p,o,i,mx,node,down,aggressive} of actors){
if(aggressive)node.userData.beacon.emissiveIntensity=1.3+1.1*Math.sin(9*t+i)
if(i<21){
let when=3+i*2.92,age=(combat?78:elapsed)-when,sign=i%2?-1:1,cross=i%3===1
if(i===12){place(p,route.witness+(.6+(elapsed-35)*2.94)/len,-.59);p.rotation.y+=pi;p.visible=!combat&&elapsed>25&&elapsed<42;mx.update(dt);continue}
let v=route.point(when)+((cross?1.06:sign*2.96)*age+6)/len
let lane=cross?sign*clamp(age*2.82,-6.2,6.2):sign*(aggressive?2.4:4.78)+.36*Math.sin(age*.88+i)
place(p,clamp(v,.001,.998),lane)
p.rotation.y+=cross?pi-sign*(Math.abs(age)<2.2?1.22:0):sign>0?pi:0
p.visible=!combat&&p.position.distanceToSquared(pos)<2500&&(!cross||Math.abs(age)<7)
}else{
let j=i-21,k=combat?1:sat((elapsed-67-j*2)/5)
p.visible=elapsed>65||combat
p.position.copy(local(...(combat?[[1.17,0,4.8],[2.89,0,5.4],[-.72,0,6.1]][j]:[j===0?-3.5+2.08*k:(j-1)*2.5,0,mix(9+j*2,[-.82,2.8,2][j],k)])))
if(combat&&!down){let alpha=sat((elapsed-j*1.97)/route.limit);p.position.lerp(local(route.player,0,-.33),alpha**1.42)}
if(down){if(!actors[i].fallen)actors[i].fallen=p.position.clone();p.position.copy(actors[i].fallen)}else actors[i].fallen=null
p.lookAt(local(combat?1.45:0,0,combat?-.88:-.4))
if(down){p.rotateX(-pi/2);p.position.y+=.23}
}
if(p.visible&&!down){mx.update(dt*(i>=21?combat?.5:1.12:1.05));o.position.x=o.position.z=0}
}
}
return {scene,car,local,len,at,targets,flash,update}
}
