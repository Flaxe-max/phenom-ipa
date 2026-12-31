import * as T from 'three'
import {V,bank,pi} from './init'
import {group,mat,box,label,pin,mesh} from './model'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export async function titleScene(){
let scene=new T.Scene(),seed=9921,rand=()=>((seed=seed*16807%2147483647)/2147483647)
let [timber,stone,cloth,brick,band,park,bush,env]=await Promise.all([bank.pbr('brown_planks_07',1.3,.53),bank.pbr('asphalt_04',5,9),bank.pbr('rough_linen',1,2),bank.pbr('brick_wall_09',2,3),bank.glb('/assets/props/bracelet_ivory.glb'),bank.glb('/assets/vehicles/parked_wagon.glb'),bank.ph('shrub_01'),bank.hdr('overcast_industrial_courtyard')])
scene.environment=env;scene.environmentIntensity=.44;scene.background=new T.Color(0xd8e5dc);scene.fog=new T.FogExp2(0xc0d3ca,.021)
let sky=new T.HemisphereLight(0xfffbe4,0x738384,1.29);scene.add(sky)
let sun=new T.DirectionalLight(0xffe0a1,3.25);sun.position.set(2,3,-3);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-1.45,right:1.45,top:1.45,bottom:-1.45,far:12});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0002;sun.shadow.normalBias=.001;scene.add(sun)
const finish=(color,m)=>new T.MeshStandardMaterial({color,...m}),old=finish(0x988268,timber),plaster=mat(0x738586,.14),ink=mat(0x1c2a2b),trim=mat(0x4f5752),rust=mat(0x603c26),wall=finish(0x817564,brick),glass=mat(0x22363a,.45,.29)
for(let j=0;j<7;j++){let o=box(scene,old,0,-.036+rand()*.002,.58-j*.156,2,.07,.154,.005);o.rotation.y=.035;o.rotation.z=rand()*.001}
box(scene,old,0,.036,-.421,2,.07,.19)
for(let x of [-.86,-.175,.775])box(scene,trim,x,.822,-.485,.044,1.58,.058)
box(scene,trim,0,.092,-.47,2,.041,.044)
let textile=finish(0xb4ac92,cloth);textile.side=T.DoubleSide
let curtains=[]
for(let side of [-1,1]){
let g=new T.PlaneGeometry(1,1,38,44),p=g.attributes.position
for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i)+.5;p.setXYZ(i,side*(.749+x*.306+.07*Math.sin(y*5)),y*1.54+.018+.028*Math.cos(x*5),-.33+.026*Math.sin(x*39)+.011*Math.sin(y*12+x*5))}
g.computeVertexNormals();curtains.push(mesh(scene,g,textile))}
let hero=band.scene.clone(true);scene.add(hero);let bounds=new T.Box3().setFromObject(hero),size=bounds.getSize(V())
hero.scale.setScalar(.213/Math.max(size.x,size.y,size.z));hero.rotation.y=-.54
bounds.setFromObject(hero);hero.position.copy(V(.217,.004,.057).sub(bounds.getCenter(V())));hero.position.y=-bounds.min.y+.003
let leaf=new T.PlaneGeometry(1,1,2,3),p=leaf.attributes.position
for(let j=0;j<p.count;j++){let x=p.getX(j),y=p.getY(j);p.setXYZ(j,x*(.04+Math.sin(pi*(y+.5))),y,.1*x*x+.21*y*y)}
leaf.computeVertexNormals()
let leaves=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.82}),4300),dummy=new T.Object3D(),idx=0
function sprig(x,y,z,s,flat=false){
if(idx>=4300)return
dummy.position.set(x,y,z);dummy.rotation.set(flat?-1.3+rand()*.42:rand()*3,rand()*.7,rand()*6);dummy.scale.set(s*.67,s,s);dummy.updateMatrix();leaves.setMatrixAt(idx,dummy.matrix);leaves.setColorAt(idx++,new T.Color().setHSL(.17+rand()*.11,.32+rand()*.27,.09+rand()*.19))}
let stem=mat(0x384127)
for(let j=0;j<8;j++){
let a=j<4?.65:-.39,b=j<4?-1:1,pts=[]
for(let i=0;i<25;i++){let x=a+b*i*(.011+.004*Math.sin(j*13)),z=.17-j%4*.121+.056*Math.sin(i*.26+j*7)+.036*Math.cos(j*5);if(Math.hypot(x-.22,z-.057)<.13)break
pts.push(V(x,.006,z));sprig(x,.012,z+.014*Math.sin(i*8),.009+rand()*.023,true)}
if(pts.length>2)mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.0017,5),stem)}
for(let j=0;j<300;j++)sprig((rand()-.5)*1.6,.084+rand()*.034,-.35+rand()*.06,.009+rand()*.026,true)
for(let j=0;j<6;j++)for(let i=0;i<32;i++)sprig(.64+j*.038+Math.sin(i*.22)*.04,.86-i*.021,-.43,.032+rand()*.042)
let blocks=group(scene)
box(blocks,finish(0x6b7067,stone),0,-3.22,-24,42,.35,65)
let tower=group(blocks,9,-3,-47);tower.scale.y=.729
box(tower,ink,0,9,0,15,18,10)
box(tower,glass,-.8,9,5.1,13.1,17.9,.33)
for(let j=0;j<10;j++)box(tower,trim,0,j*1.7,5.34,15.4,.22,.55)
for(let x of [-7.36,-4.1,4.2,7.35])box(tower,plaster,x,9,5.45,.43,18.5,1)
box(tower,ink,0,16.6,5.76,15.5,3.12,.42)
label(tower,'PHENOM',0,17,6.01,11.9,2.21,'#fff3ca');label(tower,'I N D U S T R I E S',0,15.9,6.02,9,.94)
box(tower,trim,2,18.6,0,7.3,1.5,6)
for(let j=0;j<4;j++)pin(tower,ink,rand()*5,18.5,0,.047,1.2+rand()*6)
for(let side of [-1,1])for(let j=0;j<6;j++){
let x=side*(10+rand()*3)+(j*.7),z=-4-j*7,height=2+Math.floor(rand()*3)
if(side<0||j<1||j>3){
let b=group(blocks,x,-3,z);b.rotation.z=side*rand()*.055
for(let k=0;k<height;k++){
box(b,trim,0,k*2.83,0,7,.29,6.8)
for(let i=-1;i<=1;i++){let y=k*2.83+1.31
if(k===height-1&&rand()<.35)continue
box(b,j%2?wall:plaster,i*2.18,y,0,2.17,2.68,6.45)
box(b,ink,i*2.18,y,3.26,1.4,1.69,.2)
box(b,glass,-side*3.31,y,i*2.03,.21,1.68,1.55)
box(b,trim,i*2.18,y,3.42,.072,1.7,.057)}
}
for(let k=0;k<5;k++)box(b,rust,rand()*5-2,height*2.8-.99,3,.06,3.21,.069).rotation.z=rand()-.5}
for(let i=0;i<8;i++){
let tree=bush.clone(true),bb=new T.Box3().setFromObject(tree),scale=(.8+rand()*2.3)/bb.getSize(V()).y;tree.scale.multiplyScalar(scale);tree.position.set(side*(3+rand()*4),-3-bb.min.y*scale,z+rand()*5);scene.add(tree)}
}
for(let i=0;i<5;i++){let car=park.scene.clone(true);scene.add(car);car.position.set((i%2?1:-1)*(1+rand()*2),-3,-5-i*6);car.rotation.y=rand()*2.5;car.rotation.z=i===1?.46:0}
for(let j=0;j<2500;j++)sprig((rand()-.5)*16,-2.93+rand()*.3,-rand()*21,.28+rand()*.91)
leaves.count=idx;leaves.castShadow=true;scene.add(leaves)
let sets=new Map();blocks.updateMatrixWorld(true);blocks.traverse(o=>{if(o.isMesh){let key=o.material.uuid+!!o.geometry.index;if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)}})
for(let [m,os] of sets)if(os.length>1){let gs=os.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld));let merged=mergeGeometries(gs);if(merged){for(let o of os)o.removeFromParent();mesh(blocks,merged,os[0].material)}gs.forEach(g=>g.dispose())}
let motes=Array.from({length:1200},()=>[(rand()-.5)*2,rand(),rand()-1]).flat()
let dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(motes,3)),new T.PointsMaterial({color:0xfceab7,size:.0012,transparent:true,opacity:.42}));scene.add(dust)
return {scene,frame(t,view){dust.position.y=Math.sin(.19*t)*.045;curtains.forEach((o,i)=>o.rotation.y=.023*Math.sin(t*.65+i))
view([.023*Math.sin(.17*t),.281,.827],[0,.174,-.017],43)}}
}
