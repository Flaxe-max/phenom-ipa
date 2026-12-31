import * as T from 'three'
import {V,bank,pi} from './init'
import {group,mat,mesh,box,label,pin} from './model'
import {fitOnFloor} from './house'
export async function detail(scene,at,place,distant,ruin,stations){
const concrete=mat(0x555853,.05,.91),rust=mat(0x6e4535,.6),safety=mat(0xc2813d),frame=mat(0x222b2d),black=mat(0x0e1718),chalk=mat(0xa9a18b)
let seed=100;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
let end=group(scene);place(end,.965);end.rotation.y+=pi
const edge=group(scene);place(edge,.962)
let sign=box(edge,frame,0,4.68,0,6.45,1.23,.17)
label(edge,'DOĞU GEÇİDİ',0,4.72,.093,5.73,.86)
edge.rotation.z=ruin?.18:0
for(let i=-7;i<=7;i++){
box(edge,i%2?black:safety,i*.427,4.14,.1,.41,.14,.04)
}
for(let i=-2;i<=2;i++){
let wall=box(end,concrete,i*9,3,17,8.97,9,.62)
let pl=box(end,black,i*9,3,16.55,5,5.8,.52)
for(let k=0;k<5;k++)box(end,rust,i*9+2*k-4,7,16.5,.09,2,.1)
box(end,rust,i*9,7.5,16.5,9,.075,.1)}
for(let x of [-10,10]){
box(end,concrete,x,1,0,1.04,3,42);box(end,concrete,x*1.26,-.42,0,9,.8,55)
for(let i=0;i<15;i++){
let g=group(end,x*.94,0,-23+i*3)
box(g,frame,0,2,0,.085,4,.085)
box(g,rust,0,3.6,0,.08,.09,3.1)
box(g,rust,0,3.12,0,.08,.09,3.1)}
for(let n=0;n<5;n++){
let width=6+rnd()*8,h=12+rnd()*22
let facade=scene.children.find(o=>o.geometry?.type==='BoxGeometry'&&o.geometry.parameters.height>13&&o.material?.map)?.material;box(end,facade||concrete,x*(1.96+rnd()),h/2,n*11-14,width,h,10)
}}
for(let i=0;i<15;i++){
let t=.055+i*.061
let block=group(scene);place(block,t)
distant.push(block)
for(let side of [-1,1]){
let x=side*6
let mast=pin(block,frame,x,3.6,0,.069,7.2)
let cross=box(block,frame,x,6.75,0,1.6,.093,.095)
for(let id of [-1,1]){
let a=at(t,side*6+id*.68,6.84),b=at(t+.061,side*6+id*.68,6.84)
let mid=a.clone().lerp(b,.5);mid.y=ruin&&i%3===1?3.25:5.65
let geo=new T.TubeGeometry(new T.QuadraticBezierCurve3(a,mid,b),12,.018,4,false)
let cable=mesh(scene,geo,black);cable.castShadow=false}
if(i%3===1)continue
let ad=group(block,side*8.92,2.6,0)
ad.rotation.y=-side*.71
box(ad,i%2?rust:frame,0,0,0,2.42,.66,.16)
label(ad,['ECZANE','R A D Y O','NOVARA','KASAP','DURAK 14'][(i+(side>0?2:0))%5],0,0,.093,2.01,.48)
if(!ruin){let emit=box(ad,mat(0xe0b269,0,.3,0xf5bf76),0,-.31,.095,2.28,.019,.032);emit.castShadow=false}
}}
if(!ruin)return
const [chair,cart,med,bed,fence,plant]=await Promise.all(['wheelchair_01','industrial_storage_cart','medical_box','old_bed_frame','modular_chainlink_fence','calathea_orbifolia_01'].map(async(n,i)=>fitOnFloor(await bank.ph(n),[1.05,1.2,.29,1,2.1,.97][i])))
let leaf=mat(0x3b4c28,.03,.9)
for(let i=0;i<stations.length;i++){
let [t,x]=stations[i],d=Math.sign(x),p=group(scene);place(p,t,4.62*d)
distant.push(p)
let asset=[cart,bed,fence,chair,bed,cart,chair,fence][i].clone(true)
asset.rotation.y=i*1.3;asset.position.z=-1.67;p.add(asset)
let case1=med.clone(true);case1.rotation.y=-d*.87;case1.position.set(.47,0,-.72);p.add(case1)
if(i%2===0){let plant1=plant.clone(true);plant1.position.set(1.1,0,1.1);p.add(plant1)}
let flag=group(p,0,0,-3.48)
box(flag,frame,0,1.9,0,.075,3.8,.075)
box(flag,rust,0,3.07,.07,1.62,.92,.074)
label(flag,'TAHLİYE',0,3.21,.112,1.48,.36)
label(flag,'0'+(i+1)+'   /   NV',0,2.87,.112,1.23,.27)
}
let rocks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),concrete,1600)
let o=new T.Object3D
for(let i=0;i<1600;i++){
let t=rnd()*.987,sz=.025+rnd()**3*.32
o.position.copy(at(t,(i%2?1:-1)*(3.85+rnd()*2.43),.02))
o.scale.set(sz*1.74,sz*.37,sz);o.rotation.set(rnd()-.5,rnd()*6,rnd()-.5);o.updateMatrix();rocks.setMatrixAt(i,o.matrix)}
scene.add(rocks)
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute([-.035,0,0,.035,0,0,-.025,.32,.036,.025,.32,.036,.018,.62,.164],3))
geo.setIndex([0,1,2,1,3,2,2,3,4]);geo.computeVertexNormals()
leaf.color.setHex(0xa2a08e);leaf.side=T.DoubleSide
let grass=new T.InstancedMesh(geo,leaf,5600)
for(let i=0;i<5600;i++){
let t=(Math.floor(i/28)+rnd()*.58)/205,x=Math.sin(i*54+7)*.7+(i%56<28?-1:1)*(4.9+.69*Math.sin(Math.floor(i/28)))
o.position.copy(at(t,x,.015));o.rotation.set(rnd()*1.5-.75,rnd()*6,rnd()*1.5-.75);o.scale.set(.7,.18+rnd()**3,.87);o.updateMatrix();grass.setMatrixAt(i,o.matrix)
grass.setColorAt(i,new T.Color().setHSL(.17+rnd()*.07,.21+rnd()*.3,.38+rnd()*.46))}
scene.add(grass)
for(let i=0;i<20;i++){
let p=group(end,(i%2?1:-1)*(4+rnd()*4),0,-19+rnd()*27)
let m=i%3===0?fence.clone(true):i%3===1?cart.clone(true):plant.clone(true)
m.rotation.y=rnd()*pi;m.rotation.z=i%3===0?rnd()*.57:0;p.add(m)
}
let a=group(end,-3,0,1.5)
box(a,frame,0,3.6,0,.14,7.2,.14);box(a,concrete,0,1.7,0,1.3,3,.8)
for(let i=0;i<7;i++)box(a,frame,0,2.2-i*.12,.41,.92,.045,.04)
}
