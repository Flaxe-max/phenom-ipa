import * as T from 'three'
import {bank,V,mix,clamp,pi} from './init'
import {native} from './interior'
import {group,makeRobot,mat,label,box,wp,ball} from './model'
export async function service(){
let {scene:p,map:m}=await native('Alley')
p.environment=await bank.hdr('wooden_lounge');p.environmentIntensity=.18
p.fog=new T.FogExp2(0x182634,.052);p.background=new T.Color(0x172532)
p.add(new T.HemisphereLight(0xadccff,0xce8d6c,.73))
let gate=m.shutter,start=gate.position.clone(),unit=makeRobot(m.unit)
let flood=new T.DirectionalLight(0xa3c6ff,1.2);flood.position.set(-4,11,6);flood.castShadow=true
Object.assign(flood.shadow.camera,{left:-10,right:10,top:12,bottom:-12});flood.shadow.camera.updateProjectionMatrix();flood.shadow.normalBias=.032
flood.target.position.z=-9;p.add(flood,flood.target)
const dark=mat(0x1c242c),steel=mat(0x645e5b,.81),led=mat(0xefe7c9,.06,.5,0xffc073),stripe=mat(0xd89b32)
for(let i=-1;i<=1;i+=2){
for(let y of [.3,3.5,3.75,6])box(p,dark,3.72*i,y,-8,.115,.11,39)
for(let j=0;j<6;j++){
let z=4-j*5.8
box(p,steel,3.62*i,2.32,z,.12,4.64,.22)
box(p,dark,3.52*i,3.2,z,.56,.13,.24);box(p,led,3.49*i,3.13,z,.46,.038,.16)
if(j%2===0){let l=new T.PointLight(i===1?0xff9046:0x84b4ff,7.8,7);l.position.set(i*3,2.8,z);p.add(l)}
box(p,stripe,i*1.98,.014,z,.054,.015,4.85)
}
box(p,dark,i*3.28,2.78,-16,.38,5.56,.72)}
for(let j=0;j<24;j++)box(gate,steel,0,j/24-.47,.58,1,.009,.26)
box(p,dark,0,5.74,-16,7.3,.81,.44);label(p,'PHENOM   /   07     •     TAHLİYE',0,5.74,-15.75,5,.6)
let alarm=new T.PointLight(0xff4020,5,8);alarm.position.set(0,2.7,-15.4);p.add(alarm)
let scan=box(p,mat(0xff3300,0,.3,0xff3300),0,1.1,-15.36,5.81,.012,.012)
let spot=new T.PointLight(0xffbc88,.71,2.1);p.add(spot)
let shock=new T.PointLight(0xc4eaff,0,6);p.add(shock)
let fence=m['fence-2.36'];fence.position.x-=.68;m['fence2.36'].position.x+=.68
let band=new T.Mesh(new T.RingGeometry(.91,1,64),new T.MeshBasicMaterial({color:0x92cdff,side:T.DoubleSide,transparent:true,opacity:.4}));p.add(band)
return {scene:p,frame(t,dt,k,e,q,L,D,B,pack,pose,view){
let u=(a,b)=>clamp((e-a)/(b-a),0,1),run=e<15||e>=23&&e<31
let z=8-11.2*u(0,15)-10.5*u(23,31)-1.34*u(39,46)
let end=e>=59,through=u(44,49),f=wp(m.unit)
pose(D,p,V(.42,0,z-.24-2.19*through),e>=48?0:pi,run?2.54:0)
pose(L,p,V(-.34,end?.2:0,z+.12),pi,run?2.48:0,'',0,end?pi/2:0)
if(e<46){
let mid=V(.043,1.021+.032*Math.sin(t*9),z-.018)
D.reach('Left',mid.clone().add(V(.009,.077,.02)))
let handD=wp(D.bones.LeftHand),forearm=wp(D.bones.LeftForeArm)
mid.copy(handD).addScaledVector(handD.clone().sub(forearm).normalize(),.078)
L.reach('Right',mid.clone().add(V(-.058,.03,.013)))
for(let [A,palm] of [[D,'Left'],[L,'Right']]){
let hand=A.bones[palm+'Hand'],child=hand?.children.find(c=>c.isBone&&/middle/i.test(c.name))
if(child){let axis=wp(child).sub(wp(hand)).normalize(),goal=mid.clone().sub(wp(hand)).normalize()
let inv=hand.parent.getWorldQuaternion(new T.Quaternion())
hand.quaternion.premultiply(inv.clone().invert().multiply(new T.Quaternion().setFromUnitVectors(axis,goal)).multiply(inv))
}}

}else D.reach('Right',V(.06,1.22,-16.15))
if(end){L.root.children[0].visible=false;L.root.position.set(.45,.19,-13.91)}
if(e>=21){p.add(pack);pack.position.set(-.48,0,-3.75);pack.rotation.set(0,.6,0)}
gate.position.copy(start);gate.position.y+=1.09-2.24*u(50,53)
scan.visible=e>35&&e<47;scan.position.y=.8+.91*Math.sin(t*3)*.5
unit.eye.rotation.y=-.53;unit.hull.position.y=1.29+Math.sin(t)*.056;unit.light.intensity=e>40?6:2;unit.cone.visible=false
alarm.intensity=e>39?7+5*Math.sin(t*8):1
let w=wp(B);spot.position.copy(w).add(V(.05,.29,.28))
shock.position.copy(f).add(V(-.56,1.46,.67))
shock.intensity=e>=49.4&&e<=50.2?180*Math.sin((e-49.4)*pi/.8):0
band.position.copy(shock.position).lerp(wp(L.head),u(49.4,50.1));band.lookAt(wp(L.head));band.visible=shock.intensity>0;band.scale.setScalar(.14+u(49.4,50.1)*1.4)
if(k==='wristRun')view(w.clone().add(V(-.024,.125,.61)),w.clone().add(V(0,-.075,0)),36)
else if(k==='wire')view([1.67,1.44,-5.81],[-.12,1,-3.57],42)
else if(k==='unit')view(f.clone().add(V(-1,.97,1.7)),f.clone().add(V(0,1.4,0)),38)
else if(k==='scan'||k==='false')view([-1.74,1.52,-12.41],[.41,1.32,-16.07],49)
else if(k==='split'||k==='closeGate')view([-1.47,1.21,-14.06],[.12,1.41,-16.22],56)
else if(k==='floor')view([-2.51,.32,-13.08],[0,.38,-15.12],39)
else if(k==='pulse'||k==='silence')view(w.clone().add(V(.45,.24,-.48-q*.22)),w,38)
else view([1.3+.44*q,1.46,z+(k==='clasp'?-3.3:3.19)],[0,1.03,z],47)
}}
}
