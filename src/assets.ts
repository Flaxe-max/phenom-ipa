import * as T from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

export interface PBRSet {
  map?: T.Texture
  normalMap?: T.Texture
  roughnessMap?: T.Texture
  aoMap?: T.Texture
}

const sizes = new WeakSet<T.Texture>()
function compact(t:T.Texture) {
  if(sizes.has(t))return
  sizes.add(t)
  const im=t.image
  if(!im || !im.width || !im.height || im.data)return
  const ratio=768/Math.max(im.width,im.height)
  if(ratio>=1)return
  const out=document.createElement('canvas')
  out.width=Math.max(1,Math.round(im.width*ratio))
  out.height=Math.max(1,Math.round(im.height*ratio))
  const ctx=out.getContext('2d')
  if(ctx){ctx.drawImage(im,0,0,out.width,out.height);t.image=out;t.needsUpdate=true}
}
export class AssetBank {
  private gltfLoader = new GLTFLoader()
  private texLoader = new THREE.TextureLoaderFallback()
  private rgbeLoader = new HDRLoader()
  private pending = new Map<string,Promise<GLTF>>()
  private gltfs = new Map<string, GLTF>()
  private hdris = new Map<string, T.Texture>()
  private pbrs = new Map<string, PBRSet>()
  private maxAniso = 4

  constructor(private pmrem: T.PMREMGenerator, maxAniso: number) {
    this.maxAniso = 1
  }

  async hdr(name: string): Promise<T.Texture> {
    if (this.hdris.has(name)) return this.hdris.get(name)!
    const tex = await this.rgbeLoader.loadAsync(`/assets/hdr/${name}_1k.hdr`)
    const env = this.pmrem.fromEquirectangular(tex).texture
    tex.dispose()
    this.hdris.set(name, env)
    return env
  }

  private loadTex(url: string, srgb: boolean, rx = 1, ry = 1): Promise<T.Texture | undefined> {
    return new Promise((resolve) => {
      this.texLoader.load(
        url,
        (t) => {
          t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace
          t.wrapS = t.wrapT = T.RepeatWrapping
          t.repeat.set(rx, ry)
          t.anisotropy = this.maxAniso
          compact(t);resolve(t)
        },
        undefined,
        () => resolve(undefined),
      )
    })
  }

  async pbr(id: string, rx = 1, ry = 1): Promise<PBRSet> {
    const key = `${id}:${rx}:${ry}`
    if (this.pbrs.has(key)) return this.pbrs.get(key)!
    const base = `/assets/tex/${id}`
    const map = await this.loadTex(base + "/diff.jpg", true, rx, ry)
    const set: PBRSet = map ? { map } : {}
    this.pbrs.set(key, set)
    return set
  }

  async glb(url: string): Promise<GLTF> {
    if (this.gltfs.has(url)) return this.gltfs.get(url)!
    if(!this.pending.has(url))this.pending.set(url,this.gltfLoader.loadAsync(url))
    const g=await this.pending.get(url)!
    g.scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.castShadow = true
        o.receiveShadow = true
        o.frustumCulled = !o.isSkinnedMesh
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        for (const m of mats) {
          if (m instanceof T.MeshStandardMaterial) {
            for(const t of [m.map,m.normalMap,m.roughnessMap,m.metalnessMap,m.aoMap,m.emissiveMap])if(t)compact(t)
            if (m.map) m.map.anisotropy = this.maxAniso
            if (m.normalMap) m.normalMap.anisotropy = this.maxAniso
          }
        }
      }
    })
    this.gltfs.set(url, g)
    return g
  }

  async ph(id: string): Promise<T.Group> {
    const g = await this.glb(`/assets/models_ph/${id}/${id}.gltf`)
    const model = g.scene.clone(true)
    if (id==='shrub_01') model.traverse((o:any)=>{
      if(!o.isMesh)return
      const geo=o.geometry.clone(),p=geo.attributes.position,k=geo.index,idx=[]
      for(let i=0;i<k.count;i+=3){
        const a=k.getX(i),b=k.getX(i+1),c=k.getX(i+2)
        if((p.getX(a)+p.getX(b)+p.getX(c))/3>-.151)idx.push(a,b,c)
      }
      geo.setIndex(idx)
      o.geometry=geo; o.position.x=0
    })
    return model
  }

  async actor(name: string): Promise<{ scene: T.Object3D; animations: T.AnimationClip[] }> {
    const g = await this.glb(`/assets/actors/${name}.glb`)
    return { scene: clone(g.scene), animations: g.animations }
  }
}

namespace THREE {
  export class TextureLoaderFallback extends T.TextureLoader {}
}

