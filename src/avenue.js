import {detail} from './district'
import * as T from 'three'
import {city,bank,V,clamp,pi,mix} from './init'
import {makeRobot,relay,box,mat,group,ball,label,wp} from './model'
import {fitOnFloor} from './house'
export async function avenue(ruin,data){
let w=await city(ruin),{scene,routeCurve:path,routeLength:len}=w
function at(u,x=0,y=0){u=clamp(u,0,1);let d=path.getTangentAt(u);return path.getPointAt(u).add(V(-x*d.z,y,x*d.x))}
function place(o,u,x,y=0){let f=path.getTangentAt(u);o.position.copy(at(u,x,y));o.rotation.y=Math.atan2(-f.x,-f.z)}
let lamps=scene.children.filter(o=>o.name==='lamp'),sun=scene.children.find(o=>o.isDirectionalLight)
sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17});sun.shadow.camera.updateProjectionMatrix()
const distant=[]
for(let o of scene.children){
if(o.isLight||o===sun.target||o===w.carRoot||o.isLineSegments||o.position.length()<1||o.position.y>10)continue
if(o.isGroup||o.isMesh&&o.geometry.type!=='BoxGeometry')distant.push(o)}
let objects=[],stations=[],bot,gate,lock,beacon,beam
const rust=mat(0x90442e),black=mat(0x303a3a),pale=mat(0xd6c99e)
if(!ruin){
gate=group(scene);place(gate,.024,0)
box(gate,black,0,1,0,.14,2,.14)
box(gate,rust,0,1.33,.06,1.35,.47,.08)
label(gate,'KİLİT   /   02',0,1.34,.112,1.12,.27)
lock=box(gate,mat(0xe0a846,.6,.4,0x552600),0,1.01,.14,.19,.19,.09)
box(gate,pale,0,.77,.09,4,.072,.08)
}else{
for(let l of scene.children.filter(o=>o.isPointLight))l.intensity=0
w.carRoot.visible=false
let hedge=fitOnFloor(await bank.ph('shrub_01'),1.14),bar=fitOnFloor(await bank.ph('concrete_road_barrier'),1.19)
let stone=mat(0x4a4843,.1,.98),shards=new T.InstancedMesh(new T.DodecahedronGeometry(1,1),stone,1300),m=new T.Object3D()
for(let i=0;i<1300;i++){
let u=i/1340,side=Math.sin(i*71)*6;m.position.copy(at(u,side,.01))
let s=(Math.abs(side)>3?.19:.041)*(.55+.45*Math.sin(i*3.44))
m.scale.set(s,s*.38,s*1.35);m.rotation.set(i,2*i,.47);m.updateMatrix();shards.setMatrixAt(i,m.matrix)
if(i%30===0){let h=hedge.clone();place(h,u,(i%60?-1:1)*(4.1+1.4*Math.cos(i)));h.rotation.y=i;h.scale.multiplyScalar(.4+.54*Math.abs(Math.cos(i)));scene.add(h);distant.push(h)}
}
scene.add(shards)
for(let [i,[u,x]] of data[4].stations.entries()){
let q=relay(scene,i+1);place(q.r,u,x);stations.push(q)}
for(let [u,x] of data[5].cover){
let b=bar.clone();place(b,u,x,.01);scene.add(b)
let bounds=new T.Box3().setFromObject(b)
if(bounds.max.z-bounds.min.z>bounds.max.x-bounds.min.x)b.rotation.y+=pi/2
bounds.setFromObject(b);objects.push({u,x,bounds,width:(bounds.max.x-bounds.min.x)/2})}
bot=makeRobot(scene)
beacon=group(scene);place(beacon,.962,-1,6)
beam=ball(beacon,mat(0xf19258,0,1,0xff4814),0,0,0,.16)
box(beacon,black,0,-3.2,0,.05,6.1,.05)
}
await detail(scene,at,place,distant,ruin,data[4].stations)
let seek=0,alarm=0,mode='Idle',phase=0,angle=0
function patrol(dt,p,low,moving,freeze){
if(freeze)return
phase+=dt
let spec=data[5],r=bot.root
let cycle=phase%29;let scan=cycle<5?0:cycle<9?(cycle-5)/4:cycle<25?1:(29-cycle)/4;let x=Math.sin(phase*.45)*(1.72-1.42*scan)
let u=spec.robot+Math.cos(phase*.45)*.0008
place(r,u,x)
let base=r.rotation.y
angle=pi*scan+.19*Math.sin(phase*.87)
if(seek>0){seek-=dt;mode='Search';angle+=.56*Math.sin(phase*4)}
else mode=Math.abs(Math.cos(phase*.45))<.17?'Idle':'Patrol'
r.rotation.y=base+angle;bot.cone.material.opacity=.105
bot.eye.rotation.y=.16*Math.sin(phase*2);bot.hull.position.y=1.29+.018*Math.sin(phase*4)
let origin=wp(bot.eye),target=p.clone().add(V(0,low?.84:1.46,0)),v=target.sub(origin),d=v.length(),ray=new T.Ray(origin,v.normalize())
let seen=d<spec.range&&v.dot(bot.eye.getWorldDirection(V()))>Math.cos(spec.halfAngle*pi/180)
let blocked=objects.some(o=>{let pt=ray.intersectBox(o.bounds,V());return pt&&pt.distanceTo(origin)<d})
let heard=moving&&!low&&d<6
if(heard)seek=2
alarm=clamp(alarm+dt*((seen&&!blocked)?(low?.54:1.02):heard?.42:-.52),0,1)
if(alarm>.05)mode='Alert'
bot.lamp.emissive.setHex(alarm>.05?0xff2816:seek>0?0xff6423:0xffae47)
bot.cone.material.color.copy(bot.lamp.emissive);bot.light.color.copy(bot.lamp.emissive)
}
function behind(pos){let v=pos.clone().sub(bot.root.position);return v.length()<1.72&&v.normalize().dot(bot.root.getWorldDirection(V()))<-.46}
function light(pos){
sun.position.copy(pos).add(V(11,19,-14));sun.target.position.copy(pos)
for(let ob of distant)ob.visible=ob.position.distanceToSquared(pos)<(ob.isMesh||ob.position.distanceToSquared(w.underpassAnchor)<1?12100:4225)
if(lamps.length){lamps.sort((a,b)=>a.position.distanceToSquared(pos)-b.position.distanceToSquared(pos));lamps.forEach((a,i)=>a.visible=i<3)}
}
function reset(){alarm=seek=phase=0;if(bot){bot.lid.rotation.y=0;bot.port.add(bot.chip);bot.chip.position.set(0,0,.046);bot.chip.rotation.set(0,0,0);bot.hull.rotation.x=0;bot.cone.visible=true;bot.eye.rotation.x=0;bot.lamp.emissiveIntensity=1;bot.light.intensity=.65}}
return {...w,at,place,len,light,patrol,station:stations,objects,bot,gate,lock,behind,reset,beam,get alarm(){return alarm},get mode(){return bot.hull.rotation.x>.16?'Disabled':mode}}
}


