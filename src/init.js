import {ios} from './touch'
import * as T from 'three'
import {AssetBank} from './assets'
import {buildHouse} from './house'
import {buildCity} from './city'
export const V=(...a)=>new T.Vector3(...a), clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp, pi=Math.PI
export const test=new URLSearchParams(location.search).get('test')
export const renderer=new T.WebGLRenderer({antialias:!ios,powerPreference:'high-performance'})
document.body.prepend(renderer.domElement)
renderer.shadowMap.enabled=!ios
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.25
export const cam=new T.PerspectiveCamera(48,1,.018,230)
export function resize(scale=1){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(ios?1.45:1,(ios?1120:1500)/innerWidth)*scale);renderer.setSize(innerWidth,innerHeight)}
resize()
export const bank=new AssetBank(new T.PMREMGenerator(renderer),4)
T.DefaultLoadingManager.onError=u=>send('MISSING '+u)
export async function load(){
const [home,L,D,O,B]=await Promise.all([buildHouse(bank),bank.actor('lenaNew'),bank.actor('delga_present'),bank.actor('delga_later'),bank.glb('/assets/props/bracelet_ivory.glb')])
return {home,L,D,O,B:B.scene}
}
export const city=ruin=>buildCity(bank,ruin)
export const snap=async n=>{await new Promise(resolve=>{window.captured=resolve;send('snap '+n)})}
