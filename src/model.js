import * as T from 'three'
import {V,pi,mix,clamp} from './init'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const vec=(...n)=>V(...n)
export function group(parent,x=0,y=0,z=0){let g=new T.Group;parent?.add(g);g.position.set(x,y,z);return g}
export function mat(color,metalness=.25,roughness=.56,emissive=0){return new T.MeshStandardMaterial({color,metalness,roughness,emissive})}
export function mesh(parent,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;parent.add(o);o.position.set(x,y,z);return o}
export const box=(p,m,x,y,z,a,b,c,r=.012)=>mesh(p,new RoundedBoxGeometry(a,b,c,2,r),m,x,y,z)
export const pin=(p,m,x,y,z,r,h)=>mesh(p,new T.CylinderGeometry(r,r,h,24),m,x,y,z)
export const ball=(p,m,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,18,14),m,x,y,z)
export function label(p,s,x,y,z,w,h,colour='#ded4ad'){
let c=document.createElement('canvas');c.width=512;c.height=128;let g=c.getContext('2d');g.fillStyle=colour;g.font='bold 88px Segoe UI';g.textAlign='center';g.fillText(s,256,96,495)
let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),x,y,z);o.castShadow=false;return o}
export const wp=o=>o.getWorldPosition(V())
export function actor(a,small=false){
let root=group(),model=a.scene,mixr=new T.AnimationMixer(model),last,bones={},poses=[],blend=0
const cv=document.createElement('canvas');cv.width=cv.height=96;let g=cv.getContext('2d'),v=g.createRadialGradient(48,48,0,48,48,48)
v.addColorStop(0,'#000000ad');v.addColorStop(.65,'#0000003a');v.addColorStop(1,'#00000000')
g.fillStyle=v;g.fillRect(0,0,96,96)
let shade=new T.Mesh(new T.PlaneGeometry(1.12,.69),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}))
shade.rotation.x=-pi/2;shade.position.y=.023;root.add(shade)
root.add(model);model.traverse(o=>{if(o.isBone){bones[o.name]=o;poses.push([o,o.quaternion.clone(),o.position.clone()])}})
const actions={}
for(let c of a.animations){
if(c.name==='Run_jog_forwards'&&!small){
c=c.clone();let tr=c.tracks.find(o=>o.name==='Hips.position')
if(tr){let z=tr.values,n=z.length-3
for(let d of [0,2]){let drift=z[n+d]-z[d];for(let i=0;i<=n;i+=3)z[i+d]-=drift*i/n}}}
actions[c.name]=mixr.clipAction(c)}
const wrist=group(root),back=group(root),hand=group(root),belt=group(root)
const b=n=>bones[n]
function turn(name,axis,angle){
let o=b(name);if(!o)return
let q=o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(root.quaternion)
o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis.clone().applyQuaternion(q),angle))
}
const X=V(1),Z=V(0,0,1),Y=V(0,1)
function update(t,dt,move=0,pose='',low=false,sit=0){
for(let [o,q,p] of poses){o.quaternion.copy(q);o.position.copy(p)}
let active=move?(move>1.85?(small?'Running':actions.Run_jog_forwards?'Run_jog_forwards':'Run'):(small?'Walking':'Walk')):small?'Walking':pose==='talk'?'Idle_talking':'Idle_relaxed'
let next=actions[active];if(last!==next){last?.fadeOut(.23);next.reset().fadeIn(last?.23:0).play();last=next}
next.timeScale=move?clamp(move/(move>1.85?3.04:small?1.5:1.6),.55,1.3):small?0:.78
if(small&&!move)next.time=.019
mixr.update(dt);for(let [o,q,p] of poses){q.copy(o.quaternion);p.copy(o.position)}
blend=mix(blend,low?1:0,1-Math.exp(-dt*12))
let h=b('Hips')
if(small&&!move){turn('LeftArm',X,-.09);turn('RightArm',X,.11)}
turn('Spine',X,Math.min(.105,move*.033)+blend*.46+.017*Math.sin(t*2.2))
turn('Head',Y,.075*Math.sin(t*1.25))
turn('Head',X,(pose==='offer'||pose==='take'?.42:.04)+.04*Math.cos(t*2))
for(let side of ['Left','Right']){
turn(side+'UpLeg',X,-.89*blend);turn(side+'Leg',X,1.55*blend);turn(side+'Foot',X,-.66*blend)
if(pose==='offer'&&side==='Left'||['aim','take'].includes(pose)&&side==='Right'){
turn(side+'Arm',Z,side==='Left'?.22:-.20)
turn(side+'Arm',X,pose==='aim'?-1.29:-.60)
turn(side+'ForeArm',X,pose==='aim'?-.06:-.64)
}}
if(sit>0){
for(let side of ['Right','Left']){
turn(side+'UpLeg',X,-1.48*sit)
turn(side+'Leg',X,1.49*sit)
turn(side+'Arm',X,-.21*sit);turn(side+'ForeArm',X,-1.1*sit)
}
turn('Spine',X,.1*sit)
}
model.position.y=-blend*.33-(small?.251:.433)*sit
root.updateMatrixWorld(true)
function local(name){return root.worldToLocal(wp(b(name)))}
function link(out,j,prev,d){
let w=local(j),dir=w.clone().sub(local(prev)).normalize()
out.position.copy(w).addScaledVector(dir,d)
out.quaternion.setFromUnitVectors(Y,dir)
}
link(wrist,'LeftHand','LeftForeArm',small?-.023:-.047)
link(hand,'RightHand','RightForeArm',.045)
back.position.copy(local('Spine')).add(V(0,small?-.32:-.38,small?-.18:-.222))
back.rotation.x=blend*.4
belt.position.copy(local('Hips')).add(V(-.185,-.12,-.085))
}
function reach(side,target,weight=1){
let wristBone=b(side+'Hand'),elbow=b(side+'ForeArm'),upper=b(side+'Arm')
let shoulder=wp(upper),armLength=shoulder.distanceTo(wp(elbow))+wp(elbow).distanceTo(wp(wristBone))
let goal=wp(wristBone).lerp(target,clamp(weight,0,1))
let delta=goal.sub(shoulder)
delta.clampLength(armLength*.25,armLength*.958).add(shoulder)
for(let n=0;n<13;n++)for(let o of [elbow,upper]) {
let start=wp(o),axis=wp(wristBone).sub(start).normalize(),direction=goal.clone().sub(start).normalize()
let diff=new T.Quaternion().setFromUnitVectors(axis,direction)
let parent=o.parent.getWorldQuaternion(new T.Quaternion())
let rotation=parent.clone().invert().multiply(diff).multiply(parent)
o.quaternion.premultiply(new T.Quaternion().slerp(rotation,o===upper?.68:.81)).normalize()
o.updateWorldMatrix(true,true)
}
let dir=wp(wristBone).sub(wp(elbow)).normalize(),socket=side==='Left'?wrist:hand
socket.position.copy(root.worldToLocal(wp(wristBone).addScaledVector(dir,side==='Left'?(small?-.023:-.047):.045)))
socket.quaternion.setFromUnitVectors(Y,dir.applyQuaternion(root.quaternion.clone().invert()))
}

update(0,.1)
return {root,model,bones,update,reach,wrist,back,hand,belt,head:b('Head')}
}
const ink=mat(0x1c2729,.7,.31),rim=mat(0x747d78,.8,.31),ivory=mat(0xb7ac8f,.46),safety=mat(0xbc5028,.48),gold=mat(0xe6af56,.9,.22)
export function makeChip(p){
const c=group(p)
box(c,mat(0x103f38),0,0,0,.092,.119,.008,.003)
box(c,ink,0,0,.009,.057,.055,.01)
for(let i=-4;i<5;i++){box(c,gold,i*.009,-.048,.005,.005,.021,.002);box(c,rim,i*.009,.043,.005,.004,.013,.002)}
label(c,'L  /  02',0,0,.015,.051,.016)
return c}
export function makeRobot(p){
const root=group(p),hull=group(root,0,1.29),eye=group(hull,0,.155,.04),lamp=mat(0x3f2812,.2,.2,0xff8e36),light=new T.PointLight(0xff974a,2,4)
root.name='N07';eye.add(light);light.position.z=.45
box(hull,ink,0,0,0,.62,.64,.51,.13)
box(hull,ivory,0,.03,0,.67,.53,.5,.1)
box(hull,ink,0,-.19,.247,.49,.13,.04)
label(hull,'N — 07',0,-.19,.272,.29,.075)
for(let i=-4;i<=4;i++)box(hull,rim,i*.047,-.31,.108,.024,.019,.17)
box(eye,ink,0,0,.232,.56,.197,.19,.067)
for(let s of [-1,1]){
box(eye,lamp,s*.17,0,.332,.11,.016,.012)
let arm=group(hull,s*.375,-.032,0)
pin(arm,ink,0,0,0,.12,.12).rotation.z=pi/2
box(arm,safety,0,.012,.06,.135,.2,.21,.056)
box(arm,ink,s*.036,-.19,0,.083,.335,.11)
box(arm,ivory,s*.04,-.31,.055,.15,.24,.18,.04)
pin(arm,rim,s*.05,-.43,.055,.046,.112)
for(let d of [-1,1])box(arm,ink,s*.05,-.516,.055+d*.04,.035,.093,.022).rotation.x=-d*.32
for(let z of [-.19,.19]){
let wheel=group(root,s*.239,.157,z)
pin(wheel,ink,0,0,0,.156,.115).rotation.z=pi/2
pin(wheel,rim,0,0,0,.099,.12).rotation.z=pi/2
pin(wheel,safety,0,0,0,.051,.125).rotation.z=pi/2
}
box(root,ink,s*.141,.651,0,.089,.64,.126).rotation.x=.2
pin(root,rim,s*.14,.52,.065,.042,.48)
box(root,safety,s*.14,.74,.065,.099,.19,.1)
}
for(let [r,z,m] of [[.101,.34,rim],[.081,.351,ink],[.049,.362,lamp],[.031,.369,ink]])pin(eye,m,0,0,z,r,.025).rotation.x=pi/2
box(root,ink,0,.292,0,.53,.262,.67,.09);box(root,ivory,0,.34,.026,.55,.14,.641,.052)
for(let i=-2;i<3;i++)box(root,ink,i*.075,.343,.352,.044,.068,.014)
pin(hull,ink,0,.366,-.09,.018,.33);ball(hull,lamp,0,.535,-.09,.029)
let port=group(hull,0,0,-.273);port.rotation.y=pi;box(port,ink,0,0,0,.29,.35,.06);const led=box(port,mat(0xaaa491,0,.4,0x5bcbc5),0,.127,.043,.158,.007,.009)
for(let s of [-1,1])for(let d of [-1,1])pin(port,rim,s*.115,d*.139,.036,.012,.016).rotation.x=pi/2
let chip=makeChip(port);chip.position.z=.046
let lid=group(port,-.142,0,.066);box(lid,ivory,.142,0,0,.287,.35,.028)
box(lid,safety,.142,.095,.015,.27,.059,.007)
label(lid,'PHENOM',.142,.095,.021,.227,.055)
for(let i=-2;i<=2;i++)box(lid,ink,.142,i*.026-.044,.015,.186,.012,.007)
box(lid,lamp,.14,-.136,.019,.06,.009,.008)
let cone=mesh(eye,new T.ConeGeometry(1,1,50,1,true),new T.MeshBasicMaterial({color:0xffac63,transparent:true,opacity:.062,side:T.DoubleSide,depthWrite:false}),0,0,8.85)
cone.rotation.x=-pi/2;cone.scale.set(16.4,17,1.63);cone.castShadow=false
return {root,eye,lamp,port,chip,lid,cone,light,hull}}
export function relay(p,i){
let r=group(p);box(r,ink,0,.58,0,.12,1.16,.11)
box(r,ivory,0,1.18,0,.53,.69,.265)
box(r,safety,0,1.45,.133,.52,.102,.012)
label(r,'NV   /   0'+i,0,1.45,.144,.402,.084)
for(let n=0;n<5;n++)box(r,ink,-.084,1.29-.031*n,.14,.231,.014,.02)
let l=mat(0x9f4b16,.2,.32,0xffac3a)
pin(r,l,.124,1.223,.152,.061,.038).rotation.x=pi/2
pin(r,ink,0,1.55,0,.091,.064);pin(r,l,0,1.66,0,.066,.165)
box(r,ink,0,.99,.12,.355,.102,.07);label(r,'SOS',0,.99,.16,.22,.076)
let glow=new T.Sprite(new T.SpriteMaterial({map:halo(),color:0xff9944,blending:T.AdditiveBlending,depthWrite:false}));glow.scale.setScalar(1.5);glow.position.set(0,1.68,.09);r.add(glow)
return {r,l,glow}}
function halo(){let c=document.createElement('canvas');c.width=c.height=96;let g=c.getContext('2d'),v=g.createRadialGradient(48,48,0,48,48,47);v.addColorStop(0,'white');v.addColorStop(.2,'#ffffff55');v.addColorStop(1,'#ffffff00');g.fillStyle=v;g.fillRect(0,0,96,96);return new T.CanvasTexture(c)}
