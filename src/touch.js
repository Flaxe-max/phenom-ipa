export const ios=!!window.webkit?.messageHandlers?.novara
export function controls(state,look){
if(!ios)return
let panel=document.createElement('div')
panel.id='touch';document.body.append(panel)
panel.innerHTML='<div id="pad"><i></i></div>'+[['Escape','Ⅱ'],['KeyE','E'],['Space','◎'],['KeyR','R'],['KeyC','C'],['KeyB','Çanta'],['F8','Sahneler']].map(([k,v])=>'<button data-key="'+k+'">'+v+'</button>').join('')
let style=document.createElement('style');document.head.append(style)
style.textContent=`body{touch-action:none;-webkit-user-select:none}#panel:not(:empty){padding:6vh 9vw;overflow:auto;touch-action:pan-y}#panel h1{font-size:8vh}#panel h2{margin-bottom:4vh}#weave:not(:empty){left:8%;width:32%}#weave i,#weave b{font-size:4vh}#panel .loss{padding:0}#panel .loss p{margin:1em auto}#panel h3{margin-bottom:2vh}#panel button{font-size:4.1vh;padding:.8vh 0}#panel label{margin:.45em 0}#panel footer,#tip,#hud,#touch button:before{display:none}#touch{position:fixed;inset:0 max(4%,env(safe-area-inset-right)) 0 max(4%,env(safe-area-inset-left));pointer-events:none}#touch button,#pad{position:absolute;pointer-events:auto;touch-action:none;border:1px solid #fff6;border-radius:50%;background:#10182066;width:13vh;height:13vh;text-align:center;color:white;font:600 4vh system-ui;transform:none;right:0;bottom:10vh;padding:0}#touch button:active{background:#ffc48266}#pad{left:5%;bottom:10%;width:31vh;height:31vh}#pad i{position:absolute;inset:31%;border-radius:100%;background:#fff8}#touch [data-key=Escape]{top:5%;width:11vh;height:11vh}#touch [data-key=KeyR],#touch [data-key=KeyC]{right:16vh;bottom:6vh}#touch [data-key=KeyB],#touch [data-key=F8]{bottom:32vh;font-size:3vh;width:22vh;border-radius:8vh}#touch [data-key=F8]{bottom:6vh}#sub{font-size:4vh;max-width:68vw}#info{left:8%;font-size:2.4vh}#act{font-size:3.3vh;bottom:9%}`
let stick=panel.firstChild,sendKey=(code,b)=>window.dispatchEvent(new KeyboardEvent(b?'keydown':'keyup',{code})),last={}
function move(e){
let box=stick.getBoundingClientRect(),dx=(e.clientX-box.left)/box.width*2-1,dy=(e.clientY-box.top)/box.height*2-1,n=Math.max(1,Math.hypot(dx,dy))
stick.firstChild.style.transform='translate('+dx/n*85+'%,'+dy/n*85+'%)'
let dirs={KeyW:dy<-.28,KeyS:dy>.28,KeyA:dx<-.28,KeyD:dx>.28,ShiftLeft:n>1.08}
for(let k in dirs)if(last[k]!==dirs[k])sendKey(k,dirs[k]);last=dirs
}
function stop(){for(let k in last)sendKey(k,false);last={};stick.firstChild.style.transform=''}
for(let el of panel.children){let k=el.dataset.key
el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);if(k)sendKey(k,true);else move(e)}
el.onpointermove=e=>{if(!k&&el.hasPointerCapture(e.pointerId))move(e)}
el.onlostpointercapture=()=>k?sendKey(k,false):stop()}
let pos={}
window.addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS')pos[e.pointerId]=[e.clientX,e.clientY]})
window.addEventListener('pointermove',e=>{let p=pos[e.pointerId];if(p){look(e.clientX-p[0],e.clientY-p[1]);pos[e.pointerId]=[e.clientX,e.clientY]}})
for(let k of ['pointerup','pointercancel'])window.addEventListener(k,e=>delete pos[e.pointerId])
for(const el of panel.children)el.style.display="none"
setInterval(()=>{let mode=state(),keys={menu:['F8'],Explore:['KeyE'],Table:['KeyE'],Fight:['Space','KeyR'],later:['KeyE','KeyB','KeyC']}[mode]||[]
stick.style.display=['Explore','Table','Fight','later'].includes(mode)?'':'none'
for(let el of panel.querySelectorAll('button'))el.style.display=keys.includes(el.dataset.key)||el.dataset.key==='Escape'&&mode!=='menu'&&mode!=='intro'?'':'none'
},100)}
export const fallback={
SprintFactor:()=>1.54,AimRadius:()=>.49,CanCraft:(a,b)=>a&&b,CanRest:b=>b,Duration:(k,v)=>v,Default:()=>1,
Hit:(n,b)=>Math.max(0,n-Number(b)),Next:n=>({Drive:'Call',Call:'Explore',Nap:'Arrival',Arrival:'Table',Dinner:'Escape',Escape:'Fight',Fight:'Alley',Alley:'End'})[n],
CurveProgress(e,v,len){let z=Math.max(0,Math.min(1,(e-63)/4));return .043+Math.min(v*65/len,.799)*(Math.min(e,63)+z*(4-2*z))/65}}

