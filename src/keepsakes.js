import * as T from 'three'
import {group,mat,box,pin,ball,wp,mesh} from './model'
import {pi,V} from './init'

function photo(parent){
let c=document.createElement('canvas');c.width=720;c.height=480
let g=c.getContext('2d'),sky=g.createLinearGradient(0,0,0,480)
;['#617988','#ffda98','#ea9564','#4a5462','#17191c'].forEach((v,i)=>sky.addColorStop([0,.47,.54,.55,1][i],v))
g.fillStyle=sky;g.fillRect(0,0,720,480)
function disk(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);g.fill()}
function line(x,y,a,b,w,c){g.beginPath();g.strokeStyle=c;g.lineCap='round';g.lineWidth=w;g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
disk(524,190,48,48,'#fff5cd')
for(let i=0;i<530;i++){let y=270+Math.random()*160,x=Math.random()*720;line(x,y,x+Math.random()*63,y,2,Math.abs(x-520)<70?'#ffca8f6a':'#e9d0b72c')}
for(let [x,y,s,mom] of [[242,115,1.08,0],[472,135,1,1],[360,241,.71,2]]){
g.save();g.translate(x,y);g.scale(s,s);let ink=['#26232a','#4c3030','#261e25'][mom]
if(mom)disk(0,33,48,73,ink)
disk(0,0,37,46,ink);line(0,18,0,78,38,ink);disk(0,168,64,116,ink)
for(let d of [-1,1]){
line(d*26,81,d*104,mom===2?8:166,30,ink)
line(d*104,mom===2?8:166,d*132,mom===2?-56:212,23,ink)
line(d*27,221,d*34,362,45,ink)}
if(mom===2)disk(-38,-25,20,28,ink)
g.restore()}
for(let i=0;i<43000;i++){g.fillStyle=i%2?'#ffffef19':'#1309001a';g.fillRect(Math.random()*720,Math.random()*480,2,2)}
g.fillStyle='#ffe8ba';g.font='italic 26px Georgia';g.fillText('Novara,  18 / VII',489,444)
let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
let frame=group(parent);frame.rotation.y=pi;frame.rotation.x=.12
box(frame,mat(0x542e1c),0,0,0,.371,.276,.027)
box(frame,mat(0xdac097),0,0,.014,.343,.248,.004)
mesh(frame,new T.PlaneGeometry(.309,.206),new T.MeshBasicMaterial({map}),0,0,.017)
}
export function props(h){
let m=h.map,slots={}
m.picture.children.forEach(o=>o.visible=false)
let mount=group(h.scene);mount.position.copy(wp(m.picture));mount.position.y+=.143;photo(mount)
for(let k of ['drawer','gunCabinet']){
let thread=k==='drawer',o=m[k].getObjectByName('painted_wooden_cabinet_drawer_0'+(thread?1:2))
if(!o)continue
let bits=group(o,0,.035,.029),wood=mat(0xc18b52),silver=mat(0xb4aca0,.9,.23)
if(thread){
pin(bits,mat(0x233333),0,0,0,.043,.074)
for(let d of [-1,1])pin(bits,wood,0,d*.037,0,.049,.008)
for(let j=0;j<12;j++)pin(bits,mat(0x433730),0,(j-6)*.0058,0,.044,.002)
}else{
box(bits,wood,0,-.024,0,.265,.014,.12)
for(let i=0;i<18;i++)ball(bits,mat(i%3===0?0x35676a:0xe9bd7f),i%6*.033-.092,-.002,(Math.floor(i/6)-1)*.032,.015)
box(bits,silver,.104,.001,0,.027,.022,.044)
}
slots[k]={o,bits,z:o.position.z}
}
pin(m.meal,mat(0xaa4319,.05,.44),0,.096,0,.077,.006)
for(let i=0;i<23;i++){let r=.015+i*.0024;ball(m.meal,mat([0xe89536,0x4e6825,0xf0cd8b][i%3]),r*Math.cos(i*7),.098,r*Math.sin(i*7),.005+i%3*.001)}
let lid=m.meal.getObjectByName('pot_enamel_01_lid'),origin=lid?.position.clone()
return {slots,mount,lid,origin,reset(){for(let {o,bits,z} of Object.values(slots)){o.position.z=z;bits.visible=false}if(lid)lid.position.copy(origin)}}}

