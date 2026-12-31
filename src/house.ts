import * as T from 'three'
import type { AssetBank } from './assets'

export function fitOnFloor(obj: T.Object3D, targetHeight: number): T.Object3D {
  obj.updateMatrixWorld(true)
  const box = new T.Box3().setFromObject(obj)
  const size = new T.Vector3()
  const center = new T.Vector3()
  box.getSize(size)
  box.getCenter(center)
  const s = targetHeight / Math.max(size.y, 0.001)
  obj.scale.multiplyScalar(s)
  obj.updateMatrixWorld(true)
  box.setFromObject(obj)
  box.getCenter(center)
  obj.position.x -= center.x
  obj.position.z -= center.z
  obj.position.y -= box.min.y
  return obj
}

export function makeTvCanvas(): [T.CanvasTexture, (t: number, on: boolean, newsIdx: number) => void] {
  const cv = document.createElement('canvas')
  cv.width = 1024
  cv.height = 576
  const c = cv.getContext('2d')!
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  let lastStep = -1
  let lastOn = true
  let lastNews = -1

  const headlines = [
    'PHENOM INDUSTRIES',
    'YENİ BİR ARAYÜZ',
    'EKİPLER YOLA ÇIKTI',
    'KAYIP BAŞVURULARI ARTTI',
    'DOĞU HATTI KAPATILDI',
  ]
  const tickers = [
    'PHENOM Industries yeni nesil bağlantı sistemini tanıttı.',
    'Belediyeye göre kesintiler doğu kıyısında üç mahalleyle sınırlı.',
    'Arama ekipleri görevde. Sokaklardan uzak durun.',
    'Kayıp yakınları için acil başvuru hattı açıldı.',
    'Son çağrılar güvenlik hattının dışından geliyor.',
  ]

  const update = (t: number, on: boolean, newsIdx: number) => {
    const step = Math.floor(t * 6)
    if (on === lastOn && (!on || (step === lastStep && newsIdx === lastNews))) return
    lastStep = step
    lastOn = on
    lastNews = newsIdx
    if (!on) {
      c.fillStyle = '#090c0f'
      c.fillRect(0, 0, 1024, 576)
      tex.needsUpdate = true
      return
    }
    c.fillStyle = '#112236'
    c.fillRect(0, 0, 1024, 576)
    c.save()
    c.translate(500 + Math.sin(t * 0.22) * 35, 200)
    c.rotate(-0.28)
    c.fillStyle = '#1d3247'
    for (let i = -10; i < 10; i++) {
      for (let j = -8; j < 8; j++) {
        c.fillRect(i * 74, j * 46, 68, 40)
      }
    }
    c.strokeStyle = '#0d1a2a'
    c.lineWidth = 42
    c.beginPath()
    c.moveTo(-260, -400)
    c.bezierCurveTo(-390, 50, 360, -70, 180, 410)
    c.stroke()
    for (const [px, py] of [
      [0, 0],
      [195, 110],
      [-150, -90],
      [-285, 85],
    ]) {
      const r = 18 + ((t * 24 + px + 400) % 48)
      c.beginPath()
      c.arc(px, py, r, 0, Math.PI * 2)
      c.fillStyle = 'rgba(225,55,48,0.45)'
      c.fill()
      c.strokeStyle = '#ff9880'
      c.lineWidth = 2
      c.stroke()
    }
    c.restore()
    c.fillStyle = '#b4261f'
    c.fillRect(36, 32, 118, 58)
    c.fillStyle = '#fff'
    c.font = 'bold 42px Arial'
    c.fillText('N24', 52, 76)
    c.font = 'bold 23px Arial'
    c.fillText('CANLI  /  NOVARA', 176, 68)
    c.fillStyle = '#e7eceb'
    c.fillRect(0, 402, 1024, 104)
    c.fillStyle = '#112236'
    c.font = 'bold 44px Arial'
    c.fillText(headlines[newsIdx % headlines.length], 34, 470)
    c.fillStyle = '#9c2826'
    c.fillRect(0, 506, 1024, 70)
    c.fillStyle = '#fff'
    c.font = '24px Arial'
    c.fillText(tickers[newsIdx % tickers.length], 32, 550, 960)
    tex.needsUpdate = true
  }
  update(0, true, 0)
  return [tex, update]
}

function makePhoneCanvas(): [T.CanvasTexture, (mode: 'dad' | 'family1' | 'family2' | 'off') => void] {
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 1024
  const c = cv.getContext('2d')!
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  let last = ''

  const drawMsg = (sender: string, msgs: string[]) => {
    c.fillStyle = '#0e161b'
    c.fillRect(0, 0, 512, 1024)
    c.fillStyle = '#cfac76'
    c.font = '28px Arial'
    c.fillText('19:42                     NOVARA', 32, 56)
    c.fillStyle = '#fff'
    c.font = 'bold 48px Arial'
    c.fillText(sender, 34, 154)
    msgs.forEach((m, i) => {
      c.fillStyle = '#24343b'
      c.beginPath()
      c.roundRect(24, 224 + i * 250, 464, 220, 26)
      c.fill()
      c.fillStyle = '#f2ede2'
      c.font = '32px Arial'
      let line = ''
      let y = 285 + i * 250
      for (const word of m.split(' ')) {
        if (c.measureText(line + word).width > 400) {
          c.fillText(line, 48, y)
          line = ''
          y += 42
        }
        line += word + ' '
      }
      c.fillText(line, 48, y)
    })
    tex.needsUpdate = true
  }

  const update = (mode: 'dad' | 'family1' | 'family2' | 'off') => {
    if (mode === last) return
    last = mode
    if (mode === 'off') {
      c.fillStyle = '#070a0d'
      c.fillRect(0, 0, 512, 1024)
      tex.needsUpdate = true
      return
    }
    if (mode === 'dad') {
      drawMsg('Babam', ['Trafik durdu. Beş dakikaya evdeyim.'])
    } else if (mode === 'family1') {
      drawMsg('Family', ['East Bridge is closed. They are sealing off our block.'])
    } else {
      drawMsg('Family', [
        'East Bridge is closed. They are sealing off our block.',
        'Take Lena and leave now. Meet us past the underpass.',
      ])
    }
  }
  update('dad')
  return [tex, update]
}

function makeNewspaperTex() {
  const cv = document.createElement('canvas')
  cv.width = 768
  cv.height = 1024
  const c = cv.getContext('2d')!
  c.fillStyle = '#dfd5b9'
  c.fillRect(0, 0, 768, 1024)
  c.fillStyle = '#25211f'
  c.font = 'bold 80px Georgia'
  c.fillText('Novara Post', 38, 106, 692)
  c.fillRect(38, 134, 692, 6)
  c.font = 'bold 50px Georgia'
  c.fillText('DOĞU KÖPRÜSÜNDE ÇATLAK', 38, 212, 692)
  c.font = 'italic 28px Georgia'
  c.fillText('Güçlendirme çalışmaları bir kez daha ertelendi.', 38, 260, 692)
  c.font = '18px Georgia'
  const cols = [
    'Drivers crossing the East Bridge reported fresh hairline fractures along the upper approach ramp last month. Inspectors noted seepage near the covered pedestrian walkway below.',
    'Municipal officials promised repairs would begin this week, but last night’s bulletin delayed scheduling indefinitely while diverting heavy transit buses onto the upper deck.',
    'Transit authorities urged commuters to allow extra travel time through the eastern corridor until engineers publish a full load assessment next week.',
  ]
  cols.forEach((txt, col) => {
    let line = ''
    let y = 320
    for (const w of txt.split(' ')) {
      if (c.measureText(line + w).width > 205) {
        c.fillText(line, 40 + col * 234, y)
        y += 24
        line = ''
      }
      line += w + ' '
    }
    c.fillText(line, 40 + col * 234, y)
  })
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export function makePortraitCanvas() {
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 512
  const c = cv.getContext('2d')!
  const gr = c.createLinearGradient(0, 0, 0, 512)
  gr.addColorStop(0, '#4f6d82')
  gr.addColorStop(1, '#263845')
  c.fillStyle = gr
  c.fillRect(0, 0, 512, 512)
  // Silhouetted warm rainy park memory of Delga & Lena
  c.fillStyle = '#e9b87e'
  c.beginPath()
  c.arc(256, 175, 95, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#1e252b'
  // Delga silhouette
  c.beginPath()
  c.arc(215, 225, 36, 0, Math.PI * 2)
  c.fill()
  c.fillRect(160, 265, 110, 240)
  // Lena silhouette
  c.beginPath()
  c.arc(305, 285, 28, 0, Math.PI * 2)
  c.fill()
  c.fillRect(265, 315, 80, 195)
  // Rain streaks
  c.strokeStyle = 'rgba(255,255,255,0.22)'
  c.lineWidth = 2
  for (let i = 0; i < 45; i++) {
    const x = (i * 47) % 512
    const y = (i * 89) % 512
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x - 6, y + 26)
    c.stroke()
  }
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export interface HouseWorld {
  scene: T.Scene
  doorPivot: T.Group
  drawerGroup: T.Group
  pistolGroup: T.Group
  pistolMag: T.Object3D
  bagRoot: T.Group
  bagFlap?: T.Object3D
  phoneGroup: T.Group
  steamGroup: T.Group
  colliders: [number, number, number, number][]
  spots: { id: string; label: string; x: number; z: number }[]
  update(t: number, opts: {
    doorOpen: number
    tvOn: boolean
    newsIdx: number
    bagOpen: number
    drawerSlide: number
    pistolGrab: number
    magPull: number
    phoneMode: 'dad' | 'family1' | 'family2' | 'off'
    phoneInHand: boolean
    sirenActive: boolean
    heatOn: boolean
  }): void
}

export async function buildHouse(assets: AssetBank): Promise<HouseWorld> {
  const scene = new T.Scene()
  scene.background = new T.Color('#131e2a')
  scene.fog = new T.FogExp2('#15212d', 0.018)

  const envHdr = await assets.hdr('wooden_lounge').catch(() => null)
  if (envHdr) {
    scene.environment = envHdr
    scene.environmentIntensity = 0.27
  }

  // PBR surface materials
  const [woodPbr, wallPbr, accentPbr, linenPbr, rugPbr, asphaltPbr, brickPbr, pavePbr] = await Promise.all([
    assets.pbr('brown_planks_07', 4, 3),
    assets.pbr('blue_plaster_wall', 3, 2),
    assets.pbr('beige_wall_001', 2, 2),
    assets.pbr('rough_linen', 2, 3),
    assets.pbr('rough_linen', 4, 3),
    assets.pbr('asphalt_04', 6, 2),
    assets.pbr('brick_wall_07', 4, 3),
    assets.pbr('brick_pavement_02', 6, 2),
  ])

  const floorMat = new T.MeshStandardMaterial({ ...woodPbr, color: '#8f827a', roughness: 0.6 })
  const wallMat = new T.MeshStandardMaterial({ ...wallPbr, color: 0x9babad, roughness: 0.88 })
  const accentMat = new T.MeshStandardMaterial({ ...accentPbr, roughness: 0.88 })
  const oakTrimMat = new T.MeshStandardMaterial({ color: '#4c3020', roughness: 0.62 })
  const linenMat = new T.MeshStandardMaterial({ ...linenPbr, color: '#cfc4ad', roughness: 0.92, side: T.DoubleSide })
  const rugMat = new T.MeshStandardMaterial({ ...rugPbr, color: '#8f4739', roughness: 0.92 })

  const box = (w: number, h: number, d: number, mat: T.Material, x: number, y: number, z: number, shadow = true) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
    m.position.set(x, y, z)
    m.castShadow = shadow
    m.receiveShadow = true
    scene.add(m)
    return m
  }

  // Main apartment shell (x: -4.5..4.5, z: -3.7..3.8, y: 0..3.05)
  box(9.2, 0.12, 7.6, floorMat, 0, -0.06, 0.05, false)
  box(9.2, 0.12, 7.6, accentMat, 0, 3.11, 0.05, false)
  // East wall (+X) & South wall (+Z)
  box(0.18, 3.1, 7.6, wallMat, 4.59, 1.55, 0.05)
  box(9.2, 3.1, 0.18, wallMat, 0, 1.55, 3.89)
  // Baseboards
  box(0.05, 0.16, 7.5, oakTrimMat, 4.48, 0.08, 0.05, false)
  box(9.0, 0.16, 0.05, oakTrimMat, 0, 0.08, 3.78, false)
  box(9.0, 0.16, 0.05, oakTrimMat, 0, 0.08, -3.68, false)

  // North wall (z = -3.7) with large window opening at x: -2.8..0.4, y: 0.78..2.52
  box(4.2, 3.1, 0.18, wallMat, 2.45, 1.55, -3.74)
  box(1.8, 3.1, 0.18, wallMat, -3.65, 1.55, -3.74)
  box(3.2, 0.78, 0.18, wallMat, -1.2, 0.39, -3.74)
  box(3.2, 0.58, 0.18, wallMat, -1.2, 2.81, -3.74)
  // Window frame, sill, mullions & curtains
  box(3.3, 0.06, 0.34, oakTrimMat, -1.2, 0.77, -3.68)
  box(3.24, 0.06, 0.22, oakTrimMat, -1.2, 2.52, -3.72)
  for (const mx of [-2.78, -1.72, -0.68, 0.38]) box(0.06, 1.76, 0.16, oakTrimMat, mx, 1.65, -3.73)
  box(3.2, 0.05, 0.08, oakTrimMat, -1.2, 1.65, -3.73)
  // Glass pane
  const glassMat = new T.MeshPhysicalMaterial({ color: '#9fc4dc', transparent: true, opacity: 0.18, roughness: 0.08, metalness: 0.1 })
  box(3.12, 1.7, 0.02, glassMat, -1.2, 1.65, -3.74, false)
  // Curtain rod & pleated drapes
  const rod = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 3.8, 12), new T.MeshStandardMaterial({ color: '#b4874b', metalness: 0.6, roughness: 0.35 }))
  rod.rotation.z = Math.PI / 2
  rod.position.set(-1.2, 2.68, -3.48)
  scene.add(rod)
  for (const cx of [-2.95, 0.55]) {
    const drapeGeo = new T.PlaneGeometry(0.85, 2.65, 16, 8)
    const p = drapeGeo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 28) * 0.045)
    drapeGeo.computeVertexNormals()
    const drape = new T.Mesh(drapeGeo, linenMat)
    drape.position.set(cx, 1.38, -3.48)
    drape.castShadow = true
    scene.add(drape)
  }

  // West wall (x = -4.5) with doorway opening at z: 1.55..2.65, y: 0..2.22
  box(0.18, 3.1, 5.3, accentMat, -4.54, 1.55, -1.05)
  box(0.18, 3.1, 1.2, accentMat, -4.54, 1.55, 3.25)
  box(0.18, 0.88, 1.15, accentMat, -4.54, 2.66, 2.1)
  // Door jambs
  box(0.22, 2.24, 0.08, oakTrimMat, -4.54, 1.12, 1.54)
  box(0.22, 2.24, 0.08, oakTrimMat, -4.54, 1.12, 2.66)
  box(0.22, 0.08, 1.2, oakTrimMat, -4.54, 2.24, 2.1)

  // Pivoted front door '02'
  const doorPivot = new T.Group()
  doorPivot.position.set(-4.52, 0, 2.62)
  scene.add(doorPivot)
  const doorMesh = new T.Mesh(new T.BoxGeometry(0.06, 2.20, 1.04), oakTrimMat)
  doorMesh.position.set(0, 1.1, -0.52)
  doorMesh.castShadow = true
  doorMesh.receiveShadow = true
  doorPivot.add(doorMesh)
  const brassMat = new T.MeshStandardMaterial({ color: '#c4934a', metalness: 0.72, roughness: 0.32 })
  const knob = new T.Mesh(new T.SphereGeometry(0.036, 14, 12), brassMat)
  knob.position.set(0.06, 1.04, -0.92)
  doorPivot.add(knob)
  const numCv = document.createElement('canvas')
  numCv.width = 128
  numCv.height = 64
  const nc = numCv.getContext('2d')!
  nc.fillStyle = '#3c2517'
  nc.fillRect(0, 0, 128, 64)
  nc.fillStyle = '#e7c587'
  nc.font = 'bold 40px Georgia'
  nc.textAlign = 'center'
  nc.fillText('02', 64, 46)
  const numPlaque = new T.Mesh(new T.PlaneGeometry(0.18, 0.09), new T.MeshStandardMaterial({ map: new T.CanvasTexture(numCv) }))
  numPlaque.position.set(0.035, 1.66, -0.52)
  numPlaque.rotation.y = Math.PI / 2
  doorPivot.add(numPlaque)

  // Outer apartment stairwell hallway (x: -7.2..-4.5)
  box(2.8, 0.12, 4.4, new T.MeshStandardMaterial({ ...pavePbr, color: '#6b6f75', roughness: 0.85 }), -5.9, -0.06, 2.1, false)
  box(2.8, 3.1, 0.16, wallMat, -5.9, 1.55, 4.2, false)
  box(0.16, 3.1, 4.4, wallMat, -7.25, 1.55, 2.1, false)
  const hallLight = new T.PointLight('#ffce92', 2.4, 5.5)
  hallLight.position.set(-5.6, 2.45, 2.1)
  scene.add(hallLight)

  // Area rug under dining table
  box(3.4, 0.015, 2.6, rugMat, -0.1, 0.008, 0.5, false)

  // Load real Poly Haven CC0 furniture & props in parallel
  const [
    diningTable,
    chairModel,
    sofa,
    coffeeTable,
    loungeChair,
    tvCabinet,
    bookshelf,
    tvModel,
    ceilingLamp,
    deskLamp,
    picFrame,
    standFrame,
    books,
    clock,
    kettle,
    potEnamel,
    plant1,
    plant2,
    calathea,
    vase,
    pistolGltf,
    watch,
    bagGltf,
  ] = await Promise.all([
    assets.ph('dining_table'),
    assets.ph('dining_chair_02'),
    assets.ph('Sofa_01'),
    assets.ph('CoffeeTable_01'),
    assets.ph('mid_century_lounge_chair'),
    assets.ph('modern_wooden_cabinet'),
    assets.ph('wooden_bookshelf_worn'),
    assets.ph('Television_01'),
    assets.ph('modern_ceiling_lamp_01'),
    assets.ph('desk_lamp_arm_01'),
    assets.ph('hanging_picture_frame_01'),
    assets.ph('standing_picture_frame_01'),
    assets.ph('book_encyclopedia_set_01'),
    assets.ph('wall_clock'),
    assets.ph('vintage_electric_kettle'),
    assets.ph('pot_enamel_01'),
    assets.ph('potted_plant_01'),
    assets.ph('potted_plant_02'),
    assets.ph('calathea_orbifolia_01'),
    assets.ph('ceramic_vase_01'),
    assets.ph('service_pistol'),
    assets.ph('digital_wrist_watch'),
    assets.glb('/assets/props/backpack.glb'),
  ])

  // 1. Dining table & 4 chairs at (0.0, 0, 0.5)
  fitOnFloor(diningTable, 0.86)
  diningTable.position.set(0.0, 0, 0.5)
  scene.add(diningTable)

  const chairPlacements: [number, number, number][] = [
    [-1.28, 0.5, Math.PI / 2],
    [1.28, 0.5, -Math.PI / 2],
    [-0.35, -0.35, 0],
    [0.35, 1.32, Math.PI],
  ]
  for (const [cx, cz, ry] of chairPlacements) {
    const ch = fitOnFloor(chairModel.clone(true), 0.88)
    ch.position.set(cx, 0, cz)
    ch.rotation.y = ry
    scene.add(ch)
  }

  // Soup bowls, newspaper, phone flush on plaid tabletop (y ≈ 0.773m)
  const chinaMat = new T.MeshStandardMaterial({ color: '#ece3cf', roughness: 0.25 })
  const soupMat = new T.MeshStandardMaterial({ color: '#b5431b', roughness: 0.3 })
  for (const bx of [-0.55, 0.55]) {
    const bowl = new T.Mesh(new T.CylinderGeometry(0.10, 0.065, 0.06, 20), chinaMat)
    bowl.position.set(bx, 0.798, 0.5)
    bowl.castShadow = true
    scene.add(bowl)
    const soup = new T.Mesh(new T.CylinderGeometry(0.088, 0.088, 0.01, 20), soupMat)
    soup.position.set(bx, 0.82, 0.5)
    scene.add(soup)
  }

  // Newspaper on dining table
  const newsMesh = new T.Mesh(new T.BoxGeometry(0.32, 0.01, 0.42), new T.MeshStandardMaterial({ map: makeNewspaperTex(), roughness: 0.88 }))
  newsMesh.position.set(-0.48, 0.776, 0.16)
  newsMesh.rotation.y = 0.24
  scene.add(newsMesh)

  // Phone on dining table (and animated to hand when checked)
  const [phoneTex, updatePhone] = makePhoneCanvas()
  const phoneGroup = new T.Group()
  const phoneBody = new T.Mesh(new T.BoxGeometry(0.078, 0.009, 0.155), new T.MeshStandardMaterial({ color: '#14171c', roughness: 0.35, metalness: 0.4 }))
  const phoneScreen = new T.Mesh(new T.PlaneGeometry(0.072, 0.146), new T.MeshBasicMaterial({ map: phoneTex }))
  phoneScreen.rotation.x = -Math.PI / 2
  phoneScreen.position.y = 0.0052
  phoneGroup.add(phoneBody, phoneScreen)
  phoneGroup.position.set(-0.36, 0.778, 0.82)
  phoneGroup.rotation.y = -0.35
  scene.add(phoneGroup)

  // Pendant ceiling lamp over dining table
  fitOnFloor(ceilingLamp, 0.55)
  ceilingLamp.position.set(0.0, 2.38, 0.5)
  scene.add(ceilingLamp)

  // 2. Living Lounge (right/north-east zone)
  fitOnFloor(sofa, 0.82)
  sofa.position.set(2.85, 0, -0.65)
  sofa.rotation.y = Math.PI
  scene.add(sofa)

  fitOnFloor(coffeeTable, 0.44)
  coffeeTable.position.set(2.65, 0, -1.52)
  scene.add(coffeeTable)

  fitOnFloor(books, 0.24)
  books.position.set(2.55, 0.44, -1.49)
  books.rotation.y = 0.3
  scene.add(books)

  fitOnFloor(vase, 0.28)
  vase.position.set(2.85, 0.44, -1.54)
  scene.add(vase)

  fitOnFloor(loungeChair, 0.78)
  loungeChair.position.set(1.25, 0, -1.25)
  loungeChair.rotation.y = 0.78
  scene.add(loungeChair)

  // TV Cabinet + TV + Storage Drawer with Sidearm at (2.45, 0, -3.28)
  fitOnFloor(tvCabinet, 0.72)
  tvCabinet.position.set(2.45, 0, -3.28)
  scene.add(tvCabinet)

  fitOnFloor(tvModel, 0.72)
  tvModel.position.set(2.45, 0.72, -3.28)
  scene.add(tvModel)

  const [tvTex, updateTv] = makeTvCanvas()
  const tvScreen = new T.Mesh(new T.PlaneGeometry(0.56, 0.44), new T.MeshBasicMaterial({ map: tvTex }))
  tvScreen.position.set(2.34, 1.07, -2.942)
  scene.add(tvScreen)

  // Sliding storage drawer & Poly Haven service pistol
  const drawerGroup = new T.Group()
  drawerGroup.position.set(2.45, 0.56, -3.02)
  const dTray = new T.Mesh(new T.BoxGeometry(0.68, 0.14, 0.44), oakTrimMat)
  const dLiner = new T.Mesh(new T.BoxGeometry(0.62, 0.02, 0.38), new T.MeshStandardMaterial({ color: '#2b312a', roughness: 0.9 }))
  dLiner.position.y = 0.055
  drawerGroup.add(dTray, dLiner)
  scene.add(drawerGroup)

  const pistolGroup = new T.Group()
  for(let node of [...pistolGltf.children])if(!node.name.endsWith('_a')&&!node.name.endsWith('_loaded'))node.removeFromParent()
  pistolGltf.getObjectByName('service_pistol_magazine_loaded')?.position.set(0,0,0)
  pistolGroup.add(pistolGltf)
  const pistolMag = new T.Mesh(new T.BoxGeometry(0.022, 0.06, 0.032), new T.MeshStandardMaterial({ color: '#202428', metalness: 0.6, roughness: 0.35 }))
  pistolMag.position.set(0, 0.02, -0.02)
  pistolMag.visible=false
  pistolGroup.position.set(2.45, 0.63, -3.02)
  scene.add(pistolGroup)

  // Bookshelf along East wall (4.15, 0, 1.8)
  fitOnFloor(bookshelf, 1.92)
  bookshelf.position.set(4.12, 0, 1.85)
  bookshelf.rotation.y = -Math.PI / 2
  scene.add(bookshelf)

  const books2 = fitOnFloor(books.clone(true), 0.24)
  books2.position.set(4.06, 1.05, 1.75)
  books2.rotation.y = -Math.PI / 2
  scene.add(books2)

  // Floor plants & reading lamp (pivot-wrapped so Poly Haven off-center origins place accurately)
  const calatheaPivot = new T.Group()
  calatheaPivot.add(fitOnFloor(calathea, 0.95))
  calatheaPivot.position.set(4.02, 0, -2.95)
  scene.add(calatheaPivot)

  const plant1Pivot = new T.Group()
  plant1Pivot.add(fitOnFloor(plant1, 0.42))
  plant1Pivot.position.set(-2.35, 0.80, -3.62)
  scene.add(plant1Pivot)

  const plant2Pivot = new T.Group()
  plant2Pivot.add(fitOnFloor(plant2, 0.55))
  plant2Pivot.position.set(3.98, 0, 0.45)
  scene.add(plant2Pivot)

  const lampPivot = new T.Group()
  lampPivot.add(fitOnFloor(deskLamp, 0.52))
  lampPivot.position.set(3.85, 0.72, -3.22)
  lampPivot.rotation.y = -0.6
  scene.add(lampPivot)

  // 3. Entry Console + Family Photo + Delga's Watch (x: -4.05, z: -0.35)
  box(0.55, 0.76, 1.35, oakTrimMat, -4.12, 0.38, -0.35)
  fitOnFloor(standFrame, 0.28)
  standFrame.position.set(-4.08, 0.76, -0.62)
  standFrame.rotation.y = Math.PI / 2 - 0.18
  scene.add(standFrame)
  const photoPlane = new T.Mesh(new T.PlaneGeometry(0.18, 0.22), new T.MeshBasicMaterial({ map: makePortraitCanvas() }))
  photoPlane.position.set(-4.045, 0.90, -0.62)
  photoPlane.rotation.y = Math.PI / 2 - 0.18
  scene.add(photoPlane)

  fitOnFloor(watch, 0.045)
  watch.position.set(-4.05, 0.76, -0.10)
  watch.rotation.y = 0.4
  scene.add(watch)

  // Wall art & clock
  fitOnFloor(picFrame, 0.62)
  picFrame.position.set(-4.42, 1.48, -0.35)
  picFrame.rotation.y = Math.PI / 2
  scene.add(picFrame)

  fitOnFloor(clock, 0.38)
  clock.position.set(4.42, 1.95, 0.35)
  clock.rotation.y = -Math.PI / 2
  scene.add(clock)

  // 4. Kitchenette Counter & Simmering Soup Pot (x: -4.05, z: -2.65)
  box(0.75, 0.88, 1.9, new T.MeshStandardMaterial({ color: '#394148', roughness: 0.72 }), -4.08, 0.44, -2.65)
  box(0.78, 0.05, 1.94, oakTrimMat, -4.07, 0.90, -2.65)
  box(0.45, 0.02, 0.45, new T.MeshStandardMaterial({ color: '#16181c', roughness: 0.3, metalness: 0.5 }), -4.05, 0.935, -2.25)
  fitOnFloor(potEnamel, 0.22)
  potEnamel.position.set(-4.05, 0.945, -2.25)
  scene.add(potEnamel)

  fitOnFloor(kettle, 0.24)
  kettle.position.set(-4.05, 0.925, -3.05)
  scene.add(kettle)

  const steamGroup = new T.Group()
  steamGroup.position.set(-4.05, 1.18, -2.25)
  const steamMat = new T.MeshBasicMaterial({ color: '#f5efe6', transparent: true, opacity: 0.14, depthWrite: false })
  for (let i = 0; i < 6; i++) {
    const puff = new T.Mesh(new T.SphereGeometry(0.035 + i * 0.008, 8, 8), steamMat)
    puff.position.set((i % 2 ? 1 : -1) * 0.02, i * 0.045, 0)
    steamGroup.add(puff)
  }
  scene.add(steamGroup)

  // 5. Bench & Lena's Olive Backpack (x: 2.35, z: 3.15)
  box(1.35, 0.46, 0.52, oakTrimMat, 2.35, 0.23, 3.35)
  const bagRoot = bagGltf.scene.clone(true)
  bagRoot.position.set(2.35, 0.46, 3.35)
  bagRoot.rotation.y = Math.PI - 0.32
  bagRoot.scale.setScalar(1.05)
  scene.add(bagRoot)
  const bagFlap = bagRoot.getObjectByName('FlapHinge')

  // Lighting inside apartment (warm practicals + cool blue evening outside)
  scene.add(new T.HemisphereLight('#bfd8f2', '#4a3629', 0.33))

  const diningSpot = new T.SpotLight('#ffd39b', 8.5, 6.5, 1.05, 0.68, 1.35)
  diningSpot.position.set(0.0, 2.28, 0.5)
  diningSpot.target.position.set(0.0, 0.6, 0.5)
  diningSpot.castShadow = true
  diningSpot.shadow.mapSize.set(1536, 1536)
  diningSpot.shadow.bias = -0.0003
  diningSpot.shadow.normalBias = 0.005
  scene.add(diningSpot, diningSpot.target)

  const loungeWarm = new T.PointLight('#ffbe76', 3.4, 5.2)
  loungeWarm.position.set(3.5, 1.55, -2.7)
  scene.add(loungeWarm)

  const kitchenWarm = new T.PointLight('#ffcf96', 2.6, 4.5)
  kitchenWarm.position.set(-3.4, 2.15, -2.2)
  scene.add(kitchenWarm)

  const windowDusk = new T.DirectionalLight('#6b9ed8', 1.05)
  windowDusk.position.set(-2.5, 3.2, -9.5)
  windowDusk.target.position.set(-0.5, 0.6, 0.5)
  scene.add(windowDusk, windowDusk.target)

  const sirenWindowFlash = new T.PointLight('#2b6bff', 0, 7.5)
  sirenWindowFlash.position.set(-1.2, 1.9, -4.4)
  scene.add(sirenWindowFlash)

  // Exterior street visible through the north window (z < -4.2)
  const streetY = -3.2
  const roadMesh = new T.Mesh(new T.PlaneGeometry(54, 11), new T.MeshStandardMaterial({ ...asphaltPbr, roughness: 0.24, metalness: 0.12 }))
  roadMesh.rotation.x = -Math.PI / 2
  roadMesh.position.set(0, streetY, -10.5)
  scene.add(roadMesh)

  for (const sz of [-5.8, -15.2]) {
    const sw = new T.Mesh(new T.BoxGeometry(54, 0.18, 2.6), new T.MeshStandardMaterial({ ...pavePbr, roughness: 0.78 }))
    sw.position.set(0, streetY + 0.06, sz)
    scene.add(sw)
  }

  // Opposite Novara apartment facades across the street
  const facadeMat = new T.MeshStandardMaterial({ ...brickPbr, color: '#3b424d', roughness: 0.86 })
  const winGlowMat = new T.MeshBasicMaterial({ color: '#e6b878' })
  const winDarkMat = new T.MeshStandardMaterial({ color: '#141e29', roughness: 0.2, metalness: 0.3 })
  for (let i = -2; i <= 2; i++) {
    const bx = i * 11.5
    const bh = 18 + ((i * 7 + 14) % 6)
    const bldg = new T.Mesh(new T.BoxGeometry(11.1, bh, 7.5), facadeMat)
    bldg.position.set(bx, streetY + bh / 2, -20.2)
    scene.add(bldg)
    for (let fy = 1; fy <= 4; fy++) {
      for (let wx = -3; wx <= 3; wx += 2) {
        const lit = (i + fy + wx) % 3 === 0
        const w = new T.Mesh(new T.PlaneGeometry(1.15, 1.55), lit ? winGlowMat : winDarkMat)
        w.position.set(bx + wx * 1.35, streetY + fy * 3.4, -16.43)
        scene.add(w)
      }
    }
  }

  // Street lamps & trees outside
  const lampBase = await assets.ph('street_lamp_01')
  const treeBase = await assets.ph('shrub_01')
  for (const lx of [-10, 0, 10]) {
    const sl = fitOnFloor(lampBase.clone(true), 5.6)
    sl.position.set(lx, streetY + 0.14, -14.1)
    scene.add(sl)
    const slLight = new T.PointLight('#ffbe6b', 14, 14)
    slLight.position.set(lx, streetY + 5.2, -13.2)
    scene.add(slLight)
  }
  for (const tx of [-6, 6]) {
    const tr = fitOnFloor(treeBase.clone(true), 2.2)
    tr.position.set(tx, streetY + 0.14, -14.5)
    scene.add(tr)
  }

  // Passing Police cruiser & Ambulance visible below the window
  const [policeGltf, ambGltf] = await Promise.all([
    assets.glb('/assets/vehicles/police.glb'),
    assets.glb('/assets/vehicles/ambulance.glb'),
  ])
  const extPolice = policeGltf.scene.clone(true)
  const extAmb = ambGltf.scene.clone(true)
  const extPoliceCordon = policeGltf.scene.clone(true)
  const extAmbCordon = ambGltf.scene.clone(true)
  extPolice.rotation.y = Math.PI / 2
  extAmb.rotation.y = Math.PI / 2
  extPoliceCordon.rotation.y = Math.PI * 0.42
  extPoliceCordon.position.set(-2.6, streetY + 0.02, -9.2)
  extAmbCordon.rotation.y = -Math.PI * 0.56
  extAmbCordon.position.set(1.8, streetY + 0.02, -10.8)
  scene.add(extPolice, extAmb, extPoliceCordon, extAmbCordon)

  // Exterior rain streaks
  const rainGeo = new T.BufferGeometry()
  const rainPts = new Float32Array(3600)
  for (let i = 0; i < 600; i++) {
    const rx = (Math.random() - 0.5) * 18
    const ry = streetY + Math.random() * 8
    const rz = -4.5 - Math.random() * 10
    rainPts.set([rx, ry, rz, rx + 0.02, ry - 0.22, rz + 0.04], i * 6)
  }
  rainGeo.setAttribute('position', new T.BufferAttribute(rainPts, 3))
  const rainLines = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#a5c6e6', transparent: true, opacity: 0.35 }))
  scene.add(rainLines)

  // Clean sliding AABB colliders [minX, maxX, minZ, maxZ]
  const colliders: [number, number, number, number][] = [
    [-1.28, 1.28, -0.25, 1.25], // dining table + chairs
    [1.8, 3.9, -1.15, -0.15], // sofa
    [2.0, 3.3, -1.85, -1.15], // coffee table
    [0.8, 1.7, -1.7, -0.8], // lounge chair
    [1.3, 3.6, -3.7, -2.9], // TV cabinet
    [3.65, 4.5, 0.2, 2.75], // bookshelf + plant
    [-4.5, -3.55, -3.7, -1.55], // kitchen counter
    [-4.5, -3.65, -1.15, 0.45], // entry console
    [1.55, 3.15, 2.95, 3.75], // bench with backpack
  ]

  const spots = [
    { id: 'photo', label: 'Family Photo', x: -3.45, z: -0.62 },
    { id: 'watch', label: "Dad's Watch", x: -3.45, z: -0.05 },
    { id: 'stove', label: 'Soup Pot', x: -3.45, z: -2.25 },
    { id: 'paper', label: 'Novara Post', x: -1.45, z: 0.15 },
    { id: 'phone', label: 'Phone', x: -1.35, z: 0.95 },
    { id: 'tv', label: 'Television', x: 1.9, z: -2.45 },
    { id: 'window', label: 'Look Outside', x: -1.2, z: -3.0 },
    { id: 'bag', label: 'Your Backpack', x: 2.35, z: 2.55 },
    { id: 'drawer', label: 'Cabinet Drawer', x: 2.45, z: -2.4 },
    { id: 'door', label: 'Apartment Door', x: -3.85, z: 2.1 },
  ]

  return {
    scene,
    doorPivot,
    drawerGroup,
    pistolGroup,
    pistolMag,
    bagRoot,
    bagFlap,
    phoneGroup,
    steamGroup,
    colliders,
    spots,
    update(t, opts) {
      doorPivot.rotation.y = opts.doorOpen * 1.61
      hallLight.intensity = 1.6 + opts.doorOpen * 2.5
      if (bagFlap) bagFlap.rotation.x = opts.bagOpen * 1.45

      drawerGroup.position.z = -3.02 + opts.drawerSlide * 0.42
      pistolGroup.visible = opts.drawerSlide > 0.15 || opts.pistolGrab > 0
      pistolGroup.position.set(
        2.39,
        0.653 + opts.pistolGrab * 0.005,
        drawerGroup.position.z + 0.046,
      )
      pistolGroup.rotation.set(
        -Math.PI * 0.5,
        0.15,
        0.01,
      )
      pistolMag.position.y = 0.02 - opts.magPull * 0.048

      updateTv(t, opts.tvOn, opts.newsIdx)
      updatePhone(opts.phoneMode)
      if (opts.phoneInHand) {
        phoneGroup.position.set(-1.2, 1.36, -2.95)
        phoneGroup.rotation.set(-0.62, 0.08, 0)
      } else {
        phoneGroup.position.set(-0.36, 0.778, 0.82)
        phoneGroup.rotation.set(0, -0.35, 0)
      }

      steamGroup.visible = opts.heatOn
      if (opts.heatOn) {
        steamGroup.children.forEach((p, idx) => {
          const cycle = (t * 0.35 + idx * 0.18) % 1
          p.position.y = cycle * 0.32
          p.position.x = Math.sin(t * 2 + idx) * 0.025
          p.scale.setScalar(0.8 + cycle * 0.9)
        })
      }

      // Exterior traffic & rain
      extPolice.visible = opts.sirenActive
      extAmb.visible = opts.sirenActive
      extPoliceCordon.visible = opts.sirenActive
      extAmbCordon.visible = opts.sirenActive
      if (opts.sirenActive) {
        extPolice.position.set(((t * 6.5) % 44) - 22, streetY + 0.02, -9.2)
        extAmb.position.set(((t * 5.8 + 14) % 44) - 22, streetY + 0.02, -11.8)
        sirenWindowFlash.intensity = 2.6 + Math.sin(t * 14) * 2.2
        sirenWindowFlash.color.set(Math.sin(t * 14) > 0 ? '#ff2c3c' : '#2e6eff')
      } else {
        sirenWindowFlash.intensity = 0
      }

      const posAttr = rainGeo.attributes.position as T.BufferAttribute
      for (let i = 0; i < 600; i++) {
        const y = streetY + (((rainPts[i * 6 + 1] - streetY - t * 8.5) % 8 + 8) % 8)
        posAttr.setY(i * 2, y)
        posAttr.setY(i * 2 + 1, y - 0.22)
      }
      posAttr.needsUpdate = true
    },
  }
}


