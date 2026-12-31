import * as T from 'three'
import {group,mat,wp,box,pin,ball,mesh,label} from './model'
import {V,bank,pi} from './init'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Join static details sharing the same finish. Keep scene handles and animated objects separate.
function batch(root){
let byMat=new Map();root.updateWorldMatrix(true,true)
let inverse=root.matrixWorld.clone().invert()
root.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)){
let list=byMat.get(o.material)||[];list.push(o);byMat.set(o.material,list)}})
for(let [m,list] of byMat)if(list.length>1){
let pieces=list.map(o=>{
let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
return g.applyMatrix4(inverse.clone().multiply(o.matrixWorld))})
let out=mergeGeometries(pieces)
if(out){for(let o of list)o.removeFromParent();mesh(root,out,m)}
pieces.forEach(g=>g.dispose())}}
export async function furnishings(h){
let p=h.scene,m=h.map,g=group(p)
const pottery=mat(0xe6decd,.03,.22),emerald=mat(0x306c64,.1,.29),charcoal=mat(0x232320,.57),paper=mat(0xf8ebc5,.02),butter=mat(0xc09a61,.35),oak=mat(0x603821,.05),red=mat(0x9b392f,.06),tea=mat(0x381308,.05,.12)
const books=[emerald,butter,oak,paper,charcoal,red]
function mug(x,y,z,m){
let root=group(g,x,y,z)
pin(root,m,0,.055,0,.046,.107);pin(root,tea,0,.109,0,.042,.004)
mesh(root,new T.TorusGeometry(.032,.007,9,28),m,.043,.061,0);root.rotation.y=-.5}
function boundBook(x,y,z,i,ang=0){
let a=group(g,x,y,z);a.rotation.y=ang;let col=books[i%6]
box(a,paper,0,.016,0,.16,.028,.214)
box(a,col,-.082,.016,0,.009,.035,.224)
for(let d of [0,.033])box(a,col,0,d,0,.175,.005,.224)}
for(let i=0;i<4;i++)boundBook(-4.27,4.046+i*.037,-4.8,5+i,.16*i)
mug(-3.18,4.04,-4.83,emerald);mug(-3.58,3.959,-.47,pottery);mug(-3.24,.829,.14,pottery)
for(let i=0;i<6;i++){
let x=-3.32+.177*i
let ht=.186+.023*((3*i)%5)
pin(g,books[i%4],x,.923+ht/2,-5.19,.061,ht)
pin(g,oak,x,.94+ht,-5.19,.06,.032)
box(g,paper,x,.912+ht/2,-5.129,.071,.066,.003)}
for(let i=0;i<5;i++){pin(g,pottery,-3.53,.953+i*.017,-4.82,.135,.018);pin(g,emerald,-3.53,.96+i*.017,-4.82,.14,.006)}
box(g,oak,-2.63,.938,-4.86,.59,.034,.34)
for(let i=0;i<5;i++){let apple=ball(g,i%3?red:butter,-2.81+.075*i,.991+.014*(i%2),-4.81-.084*(i%2),.046);apple.scale.y=.9;pin(g,oak,apple.position.x,apple.position.y+.047,apple.position.z,.003,.022)}
for(let a of [-1,1]){
for(let z of [-5.26,5.26]){
for(let k=0;k<3;k++){
let fr=group(g,3.68*a+k*.43-0.45,1.97+Math.sin(k)*.17,z)
fr.rotation.y=z<0?0:pi
if(z>0||a===1){box(fr,oak,0,0,0,.375,.478,.036);box(fr,paper,0,0,.021,.332,.435,.008)
box(fr,books[(k+(z<0?2:4))%6],0,.002,.027,.26,.333,.007);ball(fr,paper,.02,.036,.038,.077).scale.z=.05}
}
}}
for(let i=0;i<19;i++){
let o=group(g,5.42+(i%9)*.076,.36+.337*Math.floor(i/9),-4.84)
box(o,books[(i*7)%6],0,.119,0,.067,.239+.035*Math.sin(i),.188)
box(o,butter,0,.165,.096,.049,.013,.004)}
// Follow each upstairs shelf when it moves in the editor.
for(let unit of Object.values(h.ids).filter(o=>o.userData.entity?.mesh?.includes('wooden_bookshelf_worn')&&wp(o).y>2)){
 let shelf=group(g);unit.matrixWorld.decompose(shelf.position,shelf.quaternion,shelf.scale)
 for(let row of [0,1,2,3,4]){
 let floor=.059+row*.331,dir=row%2?1:-1
 for(let j=0;j<6+(row*3)%8;j++){
 let high=.195+.073*(.5+.5*Math.sin(j*12.7+row*3)),x=dir*(.58-j*.07),tome=group(shelf,x,floor,.12)
 let col=books[(j+row*2+(j%3===2?1:0))%6]
 box(tome,col,0,high/2,0,.063,high,.222,.003)
 box(tome,paper,0,high,.004,.051,.002,.199,.001)
 for(let y of [.036,high-.053])box(tome,butter,0,y,.113,.043,.008,.005,.001)
 }
 if(row!==3){box(shelf,row%2?emerald:oak,-dir*.398,floor+.083,.039,.376,.166,.356)
 box(shelf,charcoal,-dir*.398,floor+.17,.039,.386,.019,.366)
 box(shelf,paper,-dir*.398,floor+.092,.221,.128,.049,.008)}
 }}
let board=group(g);board.position.copy(wp(m.drawer)).add(V(.353,1.818,0));board.rotation.y=-pi/2
box(board,oak,0,0,0,1.03,.654,.039)
box(board,mat(0x936138),0,0,.019,.99,.61,.016)
for(let j=0;j<8;j++){
let card=group(board,((j%4)-1.5)*.213,(j>3?-.122:.126)+Math.sin(5*j)*.026,.038)
card.rotation.z=Math.sin(j*2)*.18
box(card,paper,0,0,0,.172,.205,.006)
box(card,books[(j+4)%6],0,.01,.005,.152,.145,.003)
ball(card,red,0,.092,.014,.011)}
let [plant,vase]=await Promise.all(['calathea_orbifolia_01','ceramic_vase_01'].map(k=>bank.ph(k)))
function decor(o,x,y,z,height){
let r=o.clone(true),bounds=new T.Box3().setFromObject(r),s=height/bounds.getSize(V()).y
r.scale.multiplyScalar(s);r.position.set(x,y-bounds.min.y*s,z);p.add(r)}
decor(plant,1.93,0,-3.48,1.24);decor(plant,-5.89,0,3.96,1.26);decor(vase,-3.44,.806,.69,.226)
decor(vase,2.94,4.05,-4.86,.286)
for(let i=0;i<13;i++){let d=i*.89,h=.19+.16*(i%3)/3,x=-3.44+Math.sin(d)*.094,z=.69+Math.cos(d)*.091
let stem=pin(g,emerald,(x-3.44)/2,1.008+h/2,(z+.69)/2,.002,h+.024);stem.rotation.z=-Math.sin(d)*.41;stem.rotation.x=Math.cos(d)*.4
ball(g,i%3?paper:butter,x,1.01+h,z,.026)}
for(let i=0;i<15;i++){
let note=group(g,-4.62+(i%5)*.209,4.71+.201*Math.floor(i/5),-5.48);note.rotation.z=Math.sin(i*89)*.13
box(note,i%4===0?butter:paper,0,0,0,.17,.165,.006)
box(note,books[(i+2)%6],0,.01,.006,.15,.112,.005)
ball(note,red,0,.072,.012,.009)}
for(let d of [0,3.25])for(let s of [-1,1]){
box(g,oak,s*6.69,d+.798,0,.33,.072,3.65)
for(let z of [-1.76,0,1.76])box(g,pottery,s*6.742,d+1.67,z,.121,1.72,.054)}
for(let j=0;j<4;j++){
let c=group(g,2.74+j*.39,.951,1.55);c.rotation.set(.29,Math.sin(j)*.075,Math.sin(j)*.18)
box(c,j%2?emerald:butter,0,0,0,.398,.399,.161,.077)}
batch(g)
for(let dish of h.bowls){
let soup=group(dish)
for(let i=0;i<19;i++)ball(soup,i%4===0?emerald:i%3===0?butter:red,.084*Math.sin(i*22.6),.076,.07*Math.cos(i*3.37),.008).scale.y=.44
batch(soup)}
// Analog tuning window and moving needle.
let radio=group(p);radio.position.copy(wp(m.radio));radio.rotation.y=pi
let dialInk=mat(0x412812)
for(let j=0;j<24;j++)box(radio,dialInk,-.219+j*.0051,.069,.166,.001,j%4?.012:.024,.001)
let indicator=box(radio,mat(0xa84118,.26,.5,0xd53414),-.144,.053,.167,.002,.078,.003)
label(radio,'88  92  96  100  104  108',-.16,.041,.168,.132,.022,'#3d200c')
label(radio,'F M    /    M H z',-.16,.019,.168,.096,.014,'#603b1c')
label(radio,'N O V A',.148,-.089,.161,.094,.026)
let cable=new T.CatmullRomCurve3([V(-.18,-.08,-.03),V(-.29,-.151,.09),V(-.45,-.144,.018),V(-.71,-.166,-.069)])
mesh(radio,new T.TubeGeometry(cable,30,.003,8),charcoal)
return indicator
}
export function masonry(scene){
let walls=scene.children.filter(o=>o.isMesh&&o.geometry.type==='BoxGeometry'&&o.geometry.parameters.width===11&&o.geometry.parameters.height>=14)
let ink=mat(0x29323b,.55),trim=mat(0xb9af97,.19),terr=mat(0x9a5943,.06),glass=mat(0x1b3241,.45,.15),warm=mat(0xefd2a5,.2,.4,0xffab4b)
for(let i=0;i<walls.length;i++){
let o=walls[i],{height:h,depth:w}=o.geometry.parameters
let g=group(o,0,-h/2,0);g.rotation.y=i%2?pi/2:-pi/2
let cap=[trim,ink,terr][i%3]
box(g,cap,0,h,0,w+.36,.43,11.39)
box(g,ink,1,h+.8,1,4,1.24,3.45)
box(g,ink,0,1.73,5.53,w-.28,3.32,.15)
for(let j=0;j<6;j++){
let x=(j-2.5)*(w-1)/6
box(g,glass,x,1.67,5.67,(w-2)/6,2.72,.14);box(g,cap,x,2.91,5.75,(w-2)/6,.042,.12)
}
if(i%4===0){
for(let j=0;j<4;j++)box(g,cap,(j-1.5)*w/4,h*.5,5.59,.36,h,.31)
}else if(i%4===1){
for(let row=1;row<4;row++){let y=h*row/4
box(g,cap,0,y,6,w*.8,.22,1.34);box(g,ink,0,y+.92,6.51,w*.8,.078,.078)
for(let j=-6;j<=6;j++)box(g,ink,j*w*.064,y+.48,6.51,.063,.91,.063)}
}else if(i%4===2){
for(let x of [-.34,0,.34])box(g,cap,x*w,h/2,5.64,.26,h,.38)
box(g,trim,0,h-.82,5.77,w,.12,.56)
}
box(g,cap,0,3.48,5.92,w-.2,.195,1.21)
box(g,ink,-1,3.95,5.72,6.63,.83,.33)
label(g,['ASTRA   /   MARKET','CAFÉ   LUNE','NOVARA   POST','RIVA   24','OAK   &   CO.','NORTH   LINE','BİSİKLET','ATLAS   /   01','LIMAN   ECZANESİ'][i%9],-1,3.971,5.91,5.64,.56)
box(g,warm,0,3.34,6.23,5.72,.038,.04)
batch(g)
}
return walls
}
