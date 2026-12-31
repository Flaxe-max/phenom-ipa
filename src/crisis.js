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
let ash=i>19,s=new T.Sprite(new T.SpriteMaterial({map:smokeMap,color:ash?0x252535:i%2?0xff6611:0xfdd35c,depthWrite:false,blending:ash?T.NormalBlending:T.AdditiveBlending}))
base.add(s);smoke.push({s,i,ash})}}
let cars=await Promise.all(['parked_compact','parked_wagon','ambulance','police'].map(n=>bank.glb('/assets/vehicles/'+n+'.glb')))
for(let [i,u] of [.115,.225,.33,.46,.55,.64,.75,.82].entries()){
let side=i%2?-1:1,x=side*3.9,wreck=cars[i%4].scene.clone(true);night.add(wreck);place(wreck,u,x);wreck.rotation.y+=i%3===0?.71:2.7
if(i%3===0)wreck.rotation.z=.37
if(i%2===0||i===5)burn(u,x)
}
for(let i=0;i<13;i++){let o=cars[i%4].scene.clone(true);jam.add(o);o.position.set((i%3-1)*3.05,0,8+Math.floor(i/3)*5.5+Math.cos(i));o.rotation.y=pi+Math.sin(i*8)*.31}
let traffic=cars[0].scene.clone(true);scene.add(traffic)
let motions=(await bank.actor('ge_motions')).animations
for(let i=0;i<24;i++){
let a=await bank.actor(i%2?'ekin':'bystander'),o=a.scene,aggressive=i%4===0||i>=21
let mx=new T.AnimationMixer(o),anim=motions.find(m=>/Run_jog_forwards/i.test(m.name))||motions.find(m=>/run/i.test(m.name))
if(anim){anim=anim.clone();anim.tracks=anim.tracks.filter(t=>!/^root\.(position|quaternion)/i.test(t.name)&&o.getObjectByName(t.name.split('.')[0]));mx.clipAction(anim).play().time=i*.18}
let p=group(night);p.add(o)
let bounds=new T.Box3().setFromObject(o),s=(i%2?1.84:1.68)/bounds.getSize(V()).y;o.scale.multiplyScalar(s);o.position.y=-bounds.min.y*s
let bone=o.getObjectByName('neck_01'),node=group(bone||p,0,bone?0:i%2?1.54:1.38,0);if(bone)node.scale.setScalar(.64/bone.getWorldScale(V()).x)
if(aggressive){
let m=mat(0x161818),red=mat(0xff3a0c,.2,.3,0xff2902)
for(let j=0;j<12;j++){
let a=j*pi/6,b=box(node,m,Math.sin(a)*.157,.009*Math.sin(a*2),Math.cos(a)*.157,.079,.099,.026,.005);b.rotation.y=a
if(j%3===0)box(b,red,0,.008,.015,.043,.012,.005,.001)}
box(node,m,0,-.02,.183,.098,.128,.049,.007);box(node,red,0,-.02,.209,.063,.027,.003,.001)
}
actors.push({p,o,mx,node,i,aggressive,down:false})}
let targets=actors.slice(21)
function update(t,dt,day,u,elapsed,combat,speed){
let lateral=day?1.28:.34
let {worldPos:pos,forward}=r.update(t,{u,lateral,steer:0,speed,pitch:0,roll:0,inCar:true,gateOpen:1,collapse:0})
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
jam.position.copy(pos);jam.rotation.y=car.rotation.y;jam.visible=elapsed>=61||combat
if(jam.visible&&!combat)jam.position.copy(at(u+Math.max(0,67-elapsed)*speed/len,lateral))
lamps.sort((a,b)=>wp(a).distanceToSquared(pos)-wp(b).distanceToSquared(pos));lamps.forEach((l,i)=>{l.visible=i<2;l.intensity=19+6*Math.sin(t*11)})
for(let {s,i,ash} of smoke){
let f=(i*.341+t*(ash?.28:.82))%1
s.position.set(Math.sin(i*19)*.69+f*f*(ash?2:.22),ash?1.6+f*5:.52+f*2.7,Math.cos(i*22)*.74);let size=ash?2.3+f*3:1.75-f
s.scale.set(size,size*1.6,1);s.material.opacity=(1-f)*(ash?.84:1)}
for(let {p,o,i,mx,down,aggressive} of actors){
if(i<21){
let v=.052+i*.038,z=(i%2?-1:1)*(aggressive?2.41:5.2)
place(p,v+.009*Math.sin(2*t+i),z+.41*Math.sin(t+i));p.rotation.y+=Math.cos(2*t+i)>0?pi:0;p.visible=p.position.distanceToSquared(pos)<2400
}else{
let j=i-21,k=combat?1:sat((elapsed-67-j*2)/5)
p.visible=elapsed>65||combat
p.position.copy(local(...(combat?[[1.17,0,4.8],[3.55,0,5.4],[-1.35,0,6.1]][j]:[j===0?-3.5+2.08*k:(j-1)*2.5,0,mix(9+j*2,[-.82,2.8,2][j],k)])))
p.lookAt(local(combat?1.45:0,0,combat?-.88:-.4))
p.rotation.x=down?-pi/2:0;p.position.y+=down?.23:0
}
if(p.visible&&!down){mx.update(dt*(i>=21?combat?.18:1.25:1));o.position.x=o.position.z=0}
}
}
return {scene,car,local,len,at,targets,flash,update}
}
