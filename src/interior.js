import {furnishings} from './art'
import * as T from 'three'
import {bank,V,pi,clamp,mix} from './init'
import {group,box,mat,pin,ball,mesh,label,wp,makeRobot} from './model'
import {makeTvCanvas,makePortraitCanvas} from './house'
export const U=3.25
const ivory=mat(0xf4e8c8,.06),gold=mat(0xc39459,.8,.27),wood=mat(0x613020,.27),lead=mat(0x162020,.6),cloth=mat(0xcd9067,.02,.93)
const light=(p,c,x,y,z,i,r)=>{let o=new T.PointLight(c,i,r);o.position.set(x,y,z);p.add(o);return o}
export async function native(file){
let scene=new T.Scene(),map={},ids={},solid=[],blocks=[],data=await (await fetch('Scenes/'+file+'.fwscene',{cache:'no-store'})).json()
let surfaces={}
let materials={floor:'brown_planks_07',oak:'brown_planks_07',brick:'brick_wall_07',stone:'anti_slip_concrete',wall:'beige_wall_001',rug:'rough_linen',fabric:'rough_linen',step:'brown_planks_07',door:'brown_planks_07'}
let pre=new Set(data.entities.filter(e=>e.enabled&&e.mesh.includes('/')).map(e=>e.mesh))
let gltfs={}
await Promise.all([...pre].map(async f=>gltfs[f]=await bank.glb('/'+f)))
await Promise.all(Object.entries(materials).filter(([k])=>data.entities.some(e=>e.settings.surface===k)).map(async([k,n])=>surfaces[k]=await bank.pbr(n,k==='floor'?3:k==='brick'?5:1,k==='wall'||k==='brick'?2:1)))
for(let e of data.entities){
let t=e.transform,o=group();o.name=e.name;o.userData.entity=e;ids[e.id]=o
if(e.tag)map[e.tag]=o
o.position.set(t.x,t.y,t.z);o.rotation.set(t.rx*pi/180,t.ry*pi/180,t.rz*pi/180,'ZYX')
o.scale.set(t.sx,t.sy,t.sz);o.visible=e.enabled
if(!e.enabled||['Lena','Delga','sun','camera'].includes(e.tag))continue
if(e.components.includes('Mesh Renderer')){
if(gltfs[e.mesh]){let obj=gltfs[e.mesh].scene.clone(true);o.add(obj)}
else {
let s=e.settings.surface,c=new T.MeshStandardMaterial({color:e.color,...surfaces[s],roughness:s==='floor'?.59:.84})
let part=mesh(o,e.mesh==='Sphere'?new T.SphereGeometry(.5,20,16):new T.BoxGeometry(),c)
if(s==='roof'||s==='wall'||s==='floor')part.castShadow=false
if(s==='rug'||s==='floor')part.receiveShadow=true
}
}
}
for(let e of data.entities)(ids[e.parent]||scene).add(ids[e.id])
scene.updateMatrixWorld(true)
for(let e of data.entities){
let o=ids[e.id];if(!o.visible||!e.components.includes('Collider'))continue
let b=new T.Box3().setFromObject(o);if(!b.isEmpty()){solid.push(b);if(e.settings.surface==='wall'||b.max.y-b.min.y>1.21)blocks.push(b)}
}
return {scene,map,ids,solid,blocks,data}
}
function duvet(p,colour){
let g=new T.PlaneGeometry(1.56,1.51,46,50),a=g.attributes.position
for(let i=0;i<a.count;i++){
let x=a.getX(i),z=a.getY(i),fold=Math.max(0,Math.abs(x)-.645)
a.setXYZ(i,x-Math.sign(x)*fold*.61,.176+Math.sin(x*17+z*4)*.018+Math.sin(x*39-z*13)*.009-2.55*fold,z+.28)}
g.computeVertexNormals();let m=mat(colour,.01,.96);m.side=T.DoubleSide
mesh(p,g,m)
let pillow=box(p,ivory,0,.193,-.694,1.04,.157,.45,.077);pillow.rotation.x=-.12
}
function curtains(parent,side,y,z){
for(let d of [-1,1]){
let g=new T.PlaneGeometry(1,2.46,34,18),a=g.attributes.position
for(let i=0;i<a.count;i++){
let q=a.getX(i),h=a.getY(i)
a.setXYZ(i,.094*Math.cos(33*q),h+.028*Math.cos(30*q),q*(1.04+.16*Math.cos(h*3))+.12*d*Math.sin(h))}
g.computeVertexNormals();let m=mat(0xc9b59b,.05,.98);m.side=T.DoubleSide
mesh(parent,g,m,6.5*side,y+1.48,z+1.74*d)
}
pin(parent,gold,side*6.45,y+2.79,z,.022,4.73).rotation.x=pi/2
}
export async function apartment(){
let h=await native('Home'),{scene:p,map:m}=h
p.environment=await bank.hdr('wooden_lounge')
p.background=new T.Color(0xe3dbc6);p.fog=new T.FogExp2(0xb4b9ba,.009)
let sky=new T.HemisphereLight(0xfff1d9,0xa28464,.86),sun=new T.DirectionalLight(0xffdb9e,2.95)
sun.position.set(-14,11,-4.2);sun.target.position.set(0,1,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-10,right:10,top:11,bottom:-10,near:.2,far:40});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00034;sun.shadow.normalBias=.014
p.add(sun,sun.target,sky)
let lights=[light(p,0xffbb75,-4,2.58,.6,1,6),light(p,0xffb073,-3.08,4.74,-4.66,1,5),light(p,0xffc482,3,2.57,.6,1,6),light(p,0xffc190,0,4,-2,1,8),light(p,0xffb478,4.55,5,-3.4,1,5)]
let tuning
lights.push(light(p,0xffd3a0,-1.14,2.44,3.71,1,5.3),light(p,0xffc68a,-4.5,4.57,4.5,1,3.6))
let police=light(p,0x327bff,-6.28,1.58,.1,0,8),street=group(p)
for(let side of [-1,1]){
for(let y of [0,U]){
curtains(p,side,y,0)
box(p,wood,side*3.41,y+.064,-5.47,6.68,.122,.044)
for(let sign of [-1,1])box(p,wood,side*6.69,y+.062,sign*3.72,.04,.119,3.59)
for(let i=0;i<6;i++)box(p,ivory,side*6.66,y+2.41-i*.076,0,.094,.02,3.59).rotation.z=.24
}
for(let i=0;i<18;i++)pin(p,wood,side*.968,.54+i*.18056,2.36-i*.311,.025,.91)
let rail=box(p,wood,.968*side,2.55,-.3,.078,.08,6.46)
rail.rotation.x=.526
box(p,wood,side*1.2,4.45,-4.635,.18,2.39,.09)
box(p,wood,side*1.2,4.45,-3.052,.18,2.39,.09)
box(p,wood,side*1.2,5.66,-3.844,.18,.12,1.68)
for(let i=0;i<10;i++){
let a=group(street,side*(17+i%3*.91),0,(i-4.5)*6.2),height=7+(i*13%6)*1.33
let front=mat([0x896552,0xa6987f,0x78665b,0x61777c][i%4],.03)
box(a,front,0,height/2,0,5,height,5.94)
for(let k=0;k<height/3-1;k++)for(let z of [-1.55,0,1.55]){
box(a,(k+i)%4===1?ivory:lead,-side*2.54,2+k*2.74,z,.15,1.68,.95)
box(a,ivory,-side*2.68,1.12+k*2.74,z,.5,.12,1.16)
if((k+i)%3===0)box(a,wood,-side*2.92,1.47+k*2.74,z,.17,.54,1.37)}
box(a,wood,0,height,0,5.78,.33,6.15)
}}
for(let i=0;i<6;i++){
let x=-6.1+i*.81;box(p,mat(i%2?0x5b726a:0x697d74),x,.46,-4.507,.782,.807,.036)
box(p,gold,x,.73,-4.47,.29,.022,.04)
if(i!==1){box(p,wood,x,2.21,-5.25,.79,.967,.51);box(p,gold,x,1.85,-4.965,.234,.019,.022)}
}
for(let i=0;i<4;i++){pin(p,lead,-5.35+i%2*.494,1,-5.16+Math.floor(i/2)*.366,.14,.015)}
let r=group(p);r.position.copy(wp(m.radio));r.rotation.y=m.radio.rotation.y
m.radio.children.forEach(o=>o.visible=false)
let walnut=new T.MeshStandardMaterial({color:0xbd7547,...await bank.pbr('brown_planks_07',.43,.33),roughness:.44})
let brass=mat(0xc69859,.69,.37),bakelite=mat(0x28221c,.08,.38),weave=new T.MeshStandardMaterial({color:0x6f5440,...await bank.pbr('rough_linen',.48,.35)})
box(r,walnut,0,0,0,.548,.341,.253,.027)
box(r,brass,0,0,-.125,.517,.301,.018,.009)
box(r,bakelite,0,0,-.136,.508,.292,.018,.008)
box(r,weave,-.081,0,-.144,.317,.257,.012,.006)
for(let i=0;i<16;i++)box(r,walnut,-.081,-.117+i*.0155,-.151,.317,.006,.007,.002)
for(let i=0;i<4;i++)box(r,brass,-.218+.09*i,0,-.152,.002,.246,.003,.001)
for(let x of [.24,-.24])for(let y of [.136,-.136])pin(r,brass,x,y,-.148,.004,.007).rotation.x=pi/2
for(let x of [.127,.196]){
pin(r,brass,x,-.068,-.149,.03,.02).rotation.x=pi/2
pin(r,bakelite,x,-.068,-.161,.027,.023).rotation.x=pi/2
pin(r,brass,x,-.068,-.173,.019,.005).rotation.x=pi/2
box(r,ivory,x,-.048,-.176,.0014,.009,.002)}
pin(r,lead,-.183,.34,.04,.003,.49).rotation.z=.26
box(r,brass,.16,.052,-.149,.146,.101,.016)
box(r,mat(0xf2c476,.08,.26,0xad5315),.16,.052,-.16,.139,.094,.008)
for(let d of [-1,1])box(r,lead,d*.159,-.174,.006,.07,.019,.115)
let screen=mesh(p,new T.PlaneGeometry(.07,.145),new T.MeshBasicMaterial({color:0x98bad8}),-3.92,3.972,-.31);screen.position.copy(wp(m.phone));screen.position.y+=.012;screen.rotation.x=-pi/2
let [tvMap,tvUpdate]=makeTvCanvas(),bounds=new T.Box3().setFromObject(m.tv),center=bounds.getCenter(V()),sz=bounds.getSize(V())
let tv=mesh(p,new T.PlaneGeometry(sz.x*.736,sz.y*.711),new T.MeshBasicMaterial({map:tvMap}),center.x-.05,center.y,bounds.max.z+.009)
let [w,hgt]=[1.22,.22]
let basin=group(p);basin.position.copy(wp(m.sink));box(basin,ivory,0,.547,0,w,hgt,.76,.092);pin(basin,gold,0,.742,-.243,.033,.31);pin(basin,gold,0,.899,-.125,.028,.27).rotation.x=pi/2
box(basin,lead,0,.655,.047,.78,.02,.44,.01)
for(let [n,col] of [['bedMattress',0xb25b42],['dadBedMattress',0x476466]]){
let sheets=group(p);sheets.position.copy(wp(m[n]));duvet(sheets,col)}
let door=group(p,-.74,0,5.57);door.attach(m.door)
for(let dx of [.23,.74,1.25])for(let y of [.63,1.75]){box(door,wood,dx,y,-.062,.434,.96,.022);box(door,mat(0x645e50),dx,y,-.081,.383,.896,.023)}
ball(door,gold,1.29,1.08,-.14,.054)
let bowls=[]
for(let i of [-1,1]){
let dish=group(p,-4,.8,.52+i*.345);pin(dish,ivory,0,.009,0,.167,.026);pin(dish,ivory,0,.039,0,.12,.064);pin(dish,mat(0xac4929),0,.073,0,.109,.008);box(dish,gold,.208,.02,0,.016,.009,.18)
bowls.push(dish)}
for(let i=0;i<8;i++){let a=box(p,mat(i%2?0xede0bc:0xfff2dc),-3.57,4.064+i*.002,-4.862,.265,.0019,.316);a.rotation.y=i*.03}
let photo=mesh(p,new T.PlaneGeometry(.78,.54),new T.MeshBasicMaterial({map:makePortraitCanvas()}),-4.24,4.92,-5.509)
let grains=new Float32Array(4500)
for(let i=0;i<grains.length;i++)grains[i]=i%3===1?Math.random()*6.45:(Math.random()-.5)*12
let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(grains,3))
let dust=new T.Points(g,new T.PointsMaterial({color:0xffefcb,transparent:true,opacity:.21,size:.005,depthWrite:false}));p.add(dust)
let cars=[]
for(let [i,n] of ['police','ambulance','police'].entries()){
let c=(await bank.glb('/assets/vehicles/'+n+'.glb')).scene.clone(true)
street.add(c);cars.push(c);c.rotation.y=i===1?pi:0;c.position.set(-9.5-i%2*2,0,0)}
box(street,mat(0x45454b),-10.63,-.1,0,7,.14,78)
box(street,mat(0x8a9979),11,-.1,0,9,.14,72)
let exterior=group(p,0,0,10);box(exterior,wood,0,-.14,0,6,.23,9);box(exterior,lead,0,1.5,2,7,3,.12)
tuning=await furnishings({...h,bowls})
const e=h.map
function update(t,night,alert,tvOn,open,served){
p.environmentIntensity=mix(.44,.26,night);p.background.setRGB(mix(.86,.03,night),mix(.77,.072,night),mix(.62,.14,night))
sun.intensity=mix(2.82,.17,night);sky.intensity=mix(.91,.52,night)
sky.color.setHex(night>.65?0x889ac7:0xfff3d6)
lights.forEach((l,i)=>l.intensity=mix(i===6?.53:.94,[7.24,4.95,5.33,5.05,5.29,6.1,2.23][i],night))
tuning.material.emissiveIntensity=1+Math.sin(t*2)*.09
dust.position.y=Math.sin(t*.2)*.108;door.rotation.y=open*1.54
tvUpdate(t,tvOn,alert?4:0)
police.intensity=alert?Math.max(0,Math.cos(t*9))*16:0;police.color.setHex(Math.sin(t*4)>0?0x165aff:0xfe3124)
cars.forEach((o,i)=>{o.visible=alert;o.position.z=(i===1?1:-1)*((t*9+i*15)%45-22.5)})
bowls.forEach(d=>d.visible=served);screen.visible=m.phone.visible
}
return {...h,update,bowls,tv,screen}
}
