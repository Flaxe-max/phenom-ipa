import * as T from 'three'
import type { AssetBank } from './assets'
import { fitOnFloor } from './house'

export interface RoadObstacle {
  u: number
  offset: number
  radiusX: number
  radiusZ: number
  kind: 'car' | 'barrier'
}

export interface CityDistrict {
  scene: T.Scene
  carRoot: T.Group
  steeringWheel?: T.Object3D
  speedNeedle?: T.Object3D
  wheels: T.Object3D[]
  routeCurve: T.CatmullRomCurve3
  routeLength: number
  obstacles: RoadObstacle[]
  underpassAnchor: T.Vector3
  underpassYaw: number
  canopyGroup: T.Group
  busGroup: T.Group
  gatePivot: T.Group
  debrisGroup: T.Group
  update(t: number, opts: {
    u: number
    lateral: number
    speed: number
    steer: number
    pitch: number
    roll: number
    inCar: boolean
    gateOpen: number
    collapse: number
  }): { worldPos: T.Vector3; forward: T.Vector3; right: T.Vector3 }
}

function makeSignTex(title: string, sub: string, bg = '#16454f') {
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 192
  const c = cv.getContext('2d')!
  c.fillStyle = bg
  c.fillRect(0, 0, 512, 192)
  c.strokeStyle = '#ece9df'
  c.lineWidth = 6
  c.strokeRect(8, 8, 496, 176)
  c.fillStyle = '#fff'
  c.font = 'bold 48px Arial'
  c.fillText(title, 28, 84, 456)
  c.fillStyle = '#e8c47a'
  c.font = 'bold 34px Arial'
  c.fillText(sub, 28, 142, 456)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function makeFacadeTex(ruin: boolean, tint: string) {
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 512
  const c = cv.getContext('2d')!
  c.fillStyle = tint
  c.fillRect(0, 0, 512, 512)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = 22 + col * 122
      const y = 24 + row * 120
      c.fillStyle = '#121820'
      c.fillRect(x - 4, y - 4, 86, 94)
      const lit = !ruin && (row * 7 + col * 13) % 5 === 0
      c.fillStyle = lit ? '#e9bd78' : ruin ? '#181d1e' : '#1b2836'
      c.fillRect(x, y, 78, 86)
      c.fillStyle = '#0f161f'
      c.fillRect(x + 37, y, 4, 86)
      c.fillRect(x, y + 36, 78, 4)
      c.fillStyle = '#484d52'
      c.fillRect(x - 8, y + 88, 94, 7)
    }
  }
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}

export async function buildCity(assets: AssetBank, ruin = false): Promise<CityDistrict> {
  const scene = new T.Scene()
  const fogHex = ruin ? '#758891' : '#16212e'
  scene.background = new T.Color(fogHex)
  scene.fog = new T.FogExp2(fogHex, ruin ? 0.023 : 0.019)

  const envHdr = await assets.hdr(ruin ? 'overcast_industrial_courtyard' : 'modern_evening_street').catch(() => null)
  if (envHdr) {
    scene.environment = envHdr
    scene.environmentIntensity = ruin ? 0.32 : 0.26
  }

  scene.add(new T.HemisphereLight(ruin ? '#ffe7c4' : '#7ba6d6', '#332d28', ruin ? 0.86 : 0.44))
  const sun = new T.DirectionalLight(ruin ? '#ffdca6' : '#8cb8e8', ruin ? 1.52 : 0.41)
  sun.position.set(35, 55, -40)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.02
  sun.shadow.camera.left = -65
  sun.shadow.camera.right = 65
  sun.shadow.camera.top = 65
  sun.shadow.camera.bottom = -65
  scene.add(sun,sun.target)

  // Finite interconnected urban route through Novara (~720m with curves, avenues & intersections)
  const routePoints = (window as any).novaraPath || [
    new T.Vector3(0, 0, 0),          // Maple St (Apartment block)
    new T.Vector3(0, 0, -90),        // First curve
    new T.Vector3(24, 0, -180),      // Commercial Ave Intersection 1
    new T.Vector3(62, 0, -255),      // Retail storefronts
    new T.Vector3(48, 0, -350),      // Hospital District Intersection 2
    new T.Vector3(-12, 0, -430),     // Boulevard curve
    new T.Vector3(-42, 0, -525),     // East Bridge approach
    new T.Vector3(-24, 0, -620),     // East Underpass plaza
    new T.Vector3(-18, 0, -680),     // Blocked Underpass destination
  ]
  const routeCurve = new T.CatmullRomCurve3(routePoints, false, 'catmullrom', 0.4)
  const routeLength = routeCurve.getLength()

  // Load textures & models in parallel
  const [
    asphaltPbr,
    pavePbr,
    brickPbr,
    brickPbr2,
    concretePbr,
    heroGltf,
    compactGltf,
    wagonGltf,
    policeGltf,
    ambGltf,
    lampPh,
    barrierPh,
    barrier2Ph,
    fencePh,
    seatingPh,
    shutterPh,
    planterPh,
    treePh,
    shrubPh,
    utilBoxPh,
  ] = await Promise.all([
    assets.pbr('asphalt_04', 1, 1),
    assets.pbr('brick_pavement_02', 1, 1),
    assets.pbr('brick_wall_07', 2, 2),
    assets.pbr('brick_wall_09', 2, 2),
    assets.pbr('anti_slip_concrete', 4, 4),
    assets.glb('/assets/vehicles/sedan_hero.glb'),
    assets.glb('/assets/vehicles/parked_compact.glb'),
    assets.glb('/assets/vehicles/parked_wagon.glb'),
    assets.glb('/assets/vehicles/police.glb'),
    assets.glb('/assets/vehicles/ambulance.glb'),
    assets.ph('street_lamp_01'),
    assets.ph('concrete_road_barrier'),
    assets.ph('concrete_road_barrier_02'),
    assets.ph('modular_chainlink_fence'),
    assets.ph('modular_street_seating'),
    assets.ph('rollershutter_door'),
    assets.ph('planter_box_01'),
    assets.ph('shrub_01'),
    assets.ph('shrub_01'),
    assets.ph('utility_box_01'),
  ])

  // Ground plane well below road Y=0
  const ground = new T.Mesh(
    new T.PlaneGeometry(520, 900),
    new T.MeshStandardMaterial({ color: '#1b2026', roughness: 0.92 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.set(10, -0.28, -340)
  ground.receiveShadow = true
  scene.add(ground)

  // Build smooth curved ribbon geometry with true world-meter UVs along the spline
  const roadSamples = 260
  const buildRibbon = (halfWLeft: number, halfWRight: number, y: number, mat: T.Material, tileMeters = 4.5) => {
    const pos: number[] = []
    const uvs: number[] = []
    const idx: number[] = []
    const span = Math.abs(halfWRight - halfWLeft)
    let cumDist = 0
    let prevP = routeCurve.getPointAt(0)
    for (let i = 0; i <= roadSamples; i++) {
      const t = i / roadSamples
      const p = routeCurve.getPointAt(t)
      if (i > 0) cumDist += p.distanceTo(prevP)
      prevP = p
      const tan = routeCurve.getTangentAt(t).normalize()
      const right = new T.Vector3(-tan.z, 0, tan.x).normalize()
      const l = p.clone().addScaledVector(right, halfWLeft)
      const r = p.clone().addScaledVector(right, halfWRight)
      pos.push(l.x, y, l.z, r.x, y, r.z)
      uvs.push(0, cumDist / tileMeters, span / tileMeters, cumDist / tileMeters)
      if (i > 0) {
        const k = i * 2
        idx.push(k - 2, k - 1, k, k - 1, k + 1, k)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const m = new T.Mesh(geo, mat)
    m.receiveShadow = true
    scene.add(m)
  }

  const roadMat = new T.MeshStandardMaterial({color: ruin?0xa5a6a2:0x827f78,
    map: asphaltPbr.map,
    normalMap: asphaltPbr.normalMap,
    normalScale: new T.Vector2(0.42, 0.42),
    roughnessMap: asphaltPbr.roughnessMap,
    roughness: ruin ? 0.78 : 0.36,
    metalness: ruin ? 0.04 : 0.12,
  })
  const sideMat = new T.MeshStandardMaterial({
    map: pavePbr.map,
    normalMap: pavePbr.normalMap,
    normalScale: new T.Vector2(0.45, 0.45),
    roughness: 0.82,
  })
  const curbMat = new T.MeshStandardMaterial({ color: '#6b7075', roughness: 0.88 })

  buildRibbon(-6.2, 6.2, 0.0, roadMat, 4.5)
  buildRibbon(-9.8, -6.2, 0.11, sideMat, 3.6)
  buildRibbon(6.2, 9.8, 0.11, sideMat, 3.6)
  // Raised curbs
  buildRibbon(-6.35, -6.05, 0.13, curbMat, 3.0)
  buildRibbon(6.05, 6.35, 0.13, curbMat, 3.0)

  // Dashed yellow/white road center markings & crosswalk intersections
  const markMat = new T.MeshStandardMaterial({ color: '#d9c68a', roughness: 0.65 })
  const crossRoadMat = new T.MeshStandardMaterial({ color: '#272b30', roughness: 0.32 })
  for (let i = 2; i < roadSamples - 6; i += 4) {
    const t = i / roadSamples
    const p = routeCurve.getPointAt(t)
    const tan = routeCurve.getTangentAt(t)
    const dash = new T.Mesh(new T.BoxGeometry(0.16, 0.012, 3.0), markMat)
    dash.position.set(p.x, 0.01, p.z)
    dash.rotation.y = Math.atan2(tan.x, tan.z)
    scene.add(dash)
  }

  // Build 3 intersecting cross-streets + crosswalks at u = 0.27, 0.52, 0.75
  for (const iu of [0.27, 0.52, 0.75]) {
    const p = routeCurve.getPointAt(iu)
    const tan = routeCurve.getTangentAt(iu).normalize()
    const yaw = Math.atan2(tan.x, tan.z)
    const crossStreet = new T.Mesh(new T.BoxGeometry(92, 0.02, 11.5), crossRoadMat)
    crossStreet.position.set(p.x, 0.004, p.z)
    crossStreet.rotation.y = yaw
    crossStreet.receiveShadow = true
    scene.add(crossStreet)
    // Crosswalk bars
    const right = new T.Vector3(-tan.z, 0, tan.x).normalize()
    for (const side of [-1, 1]) {
      for (let s = -4; s <= 4; s += 1.2) {
        const bar = new T.Mesh(new T.BoxGeometry(0.45, 0.015, 2.2), new T.MeshStandardMaterial({ color: '#d8d5cc', roughness: 0.6 }))
        const bp = p.clone().addScaledVector(tan, side * 7.2).addScaledVector(right, s)
        bar.position.set(bp.x, 0.012, bp.z)
        bar.rotation.y = yaw
        scene.add(bar)
      }
    }
  }

  // Buildings, commercial storefronts, streetlamps, trees, utility boxes & parked cars along both sides
  const facadeMats = [
    new T.MeshStandardMaterial({ map: makeFacadeTex(ruin, '#2a333e'), roughness: 0.85 }),
    new T.MeshStandardMaterial({
      map: makeFacadeTex(ruin, '#3c312b'),
      normalMap: brickPbr.normalMap,
      roughnessMap: brickPbr.roughnessMap,
      roughness: 0.85,
    }),
    new T.MeshStandardMaterial({
      map: makeFacadeTex(ruin, '#383d44'),
      normalMap: brickPbr2.normalMap,
      roughnessMap: brickPbr2.roughnessMap,
      roughness: 0.85,
    }),
  ]
  const awningMat = new T.MeshStandardMaterial({ color: '#6b2926', roughness: 0.8 })
  const awningMat2 = new T.MeshStandardMaterial({ color: '#244757', roughness: 0.8 })

  const lampTemplate = fitOnFloor(lampPh.clone(true), 5.8)
  const treeTemplate = fitOnFloor(treePh.clone(true), 2.6)
  const shrubTemplate = fitOnFloor(shrubPh.clone(true), 1.1)
  const shutterTemplate = fitOnFloor(shutterPh.clone(true), 2.8)
  const planterTemplate = fitOnFloor(planterPh.clone(true), 0.75)
  const benchTemplate = fitOnFloor(seatingPh.clone(true), 0.85)
  const utilTemplate = fitOnFloor(utilBoxPh.clone(true), 1.45)

  const emergencyFlashes: { bar: T.Object3D; light: T.PointLight }[] = []

  for (let idx = 0; idx < 34; idx++) {
    const t = 0.03 + (idx / 34) * 0.88
    // Leave openings at cross-streets (0.27, 0.52, 0.75)
    if (Math.abs(t - 0.27) < 0.025 || Math.abs(t - 0.52) < 0.025 || Math.abs(t - 0.75) < 0.025) continue

    const p = routeCurve.getPointAt(t)
    const tan = routeCurve.getTangentAt(t).normalize()
    const right = new T.Vector3(-tan.z, 0, tan.x).normalize()
    const yaw = Math.atan2(tan.x, tan.z)

    for (const side of [-1, 1]) {
      // Architectural building
      const bw = 16 + ((idx * 5) % 6)
      const bh = 14 + ((idx * 7 + (side > 0 ? 3 : 0)) % 14)
      const bd = 11
      const bPos = p.clone().addScaledVector(right, side * (16.2 + (idx % 2) * 0.6))
      const bldg = new T.Mesh(new T.BoxGeometry(bd, bh, bw), facadeMats[(idx + (side > 0 ? 1 : 0)) % facadeMats.length])
      bldg.position.set(bPos.x, bh / 2 - 0.1, bPos.z)
      bldg.rotation.y = yaw
      if (ruin && idx % 5 === 0) bldg.rotation.z = side * 0.07
      bldg.castShadow = true
      bldg.receiveShadow = true
      scene.add(bldg)

      // Commercial storefront shutters & awnings in Commercial Ave (0.20..0.55)
      if (t > 0.18 && t < 0.58) {
        const frontPos = p.clone().addScaledVector(right, side * 10.6)
        const sh = shutterTemplate.clone(true)
        sh.position.set(frontPos.x, 0.11, frontPos.z)
        sh.rotation.y = yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2)
        scene.add(sh)

        const awn = new T.Mesh(new T.BoxGeometry(1.6, 0.14, bw * 0.65), idx % 2 ? awningMat : awningMat2)
        awn.position.set(frontPos.x - right.x * side * 0.6, 3.25, frontPos.z - right.z * side * 0.6)
        awn.rotation.y = yaw
        scene.add(awn)
      }

      // Streetlights every 2nd block
      if (idx % 2 === 0) {
        const lp = p.clone().addScaledVector(right, side * 7.2)
        const lamp = lampTemplate.clone(true)
        lamp.position.set(lp.x, 0.11, lp.z)
        lamp.rotation.y = yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2)
        scene.add(lamp)
        if (!ruin && idx % 4 === 0) {
          const pl = new T.PointLight('#ffbe73', 16, 18, 1.4)
          pl.position.set(lp.x - right.x * side * 1.1, 5.2, lp.z - right.z * side * 1.1)
          pl.name='lamp'; scene.add(pl)
        }
      }

      // Planters, trees, benches, utility boxes
      if (idx % 3 === 0) {
        const tp = p.clone().addScaledVector(right, side * 8.4).addScaledVector(tan, 4.5)
        const tree = treeTemplate.clone(true)
        tree.position.set(tp.x, 0.11, tp.z)
        scene.add(tree)
        const plb = planterTemplate.clone(true)
        plb.position.set(tp.x, 0.11, tp.z)
        scene.add(plb)
      } else if (idx % 3 === 1) {
        const bp = p.clone().addScaledVector(right, side * 8.5).addScaledVector(tan, -3.5)
        const bench = benchTemplate.clone(true)
        bench.position.set(bp.x, 0.11, bp.z)
        bench.rotation.y = yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2)
        scene.add(bench)
      } else {
        const up = p.clone().addScaledVector(right, side * 8.8)
        const util = utilTemplate.clone(true)
        util.position.set(up.x, 0.11, up.z)
        util.rotation.y = yaw
        scene.add(util)
      }

      // Parked realistic CC0 cars along the curb
      if (idx % 3 === (side > 0 ? 0 : 1) && t < 0.84) {
        const cp = p.clone().addScaledVector(right, side * 4.55)
        const pk = (idx % 2 ? compactGltf : wagonGltf).scene.clone(true)
        pk.position.set(cp.x, 0.01, cp.z)
        pk.rotation.y = yaw + (side > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.08
        scene.add(pk)
      }
    }
  }

  // Distant city skyline towers for horizon depth
  const towerMat = new T.MeshStandardMaterial({ color: ruin ? '#4a4e4c' : '#111923', roughness: 0.9 })
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2
    const rad = 180 + (i % 3) * 45
    const h = 45 + (i % 5) * 18
    const tw = new T.Mesh(new T.BoxGeometry(22, h, 22), towerMat)
    tw.position.set(Math.cos(ang) * rad, h / 2 - 2, -340 + Math.sin(ang) * rad * 1.4)
    scene.add(tw)
  }

  // Road signs at key intersections
  const signDefs: [number, string, string][] = [
    [0.14, 'TİCARET CADDESİ', 'NOVARA MERKEZ ↑'],
    [0.44, 'NOVARA GENEL', 'HASTANE 200 m →'],
    [0.68, 'DOĞU KÖPRÜSÜ', 'KAPALI  /  SAPAK ↑'],
    [0.84, 'DOĞU GEÇİDİ', 'TAHLİYE HATTI'],
  ]
  for (const [su, t1, t2] of signDefs) {
    const p = routeCurve.getPointAt(su)
    const tan = routeCurve.getTangentAt(su).normalize()
    const right = new T.Vector3(-tan.z, 0, tan.x).normalize()
    const yaw = Math.atan2(tan.x, tan.z)
    const sp = p.clone().addScaledVector(right, 6.8)
    const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 4.4, 10), curbMat)
    pole.position.set(sp.x, 2.2, sp.z)
    scene.add(pole)
    const board = new T.Mesh(new T.BoxGeometry(2.6, 0.95, 0.08), new T.MeshStandardMaterial({ map: makeSignTex(t1, t2), roughness: 0.5 }))
    board.position.set(sp.x - right.x * 1.0, 4.1, sp.z - right.z * 1.0)
    board.rotation.y = yaw
    scene.add(board)
  }

  // Steerable road obstacles (abandoned cars & concrete barriers)
  const obstacles: RoadObstacle[] = [
    { u: 0.21, offset: -1.6, radiusX: 1.3, radiusZ: 2.5, kind: 'car' },
    { u: 0.36, offset: 1.8, radiusX: 1.4, radiusZ: 1.2, kind: 'barrier' },
    { u: 0.50, offset: -1.7, radiusX: 1.3, radiusZ: 2.5, kind: 'car' },
    { u: 0.64, offset: 1.5, radiusX: 1.4, radiusZ: 1.2, kind: 'barrier' },
    { u: 0.79, offset: -1.4, radiusX: 1.3, radiusZ: 2.5, kind: 'car' },
  ]
  const bar1 = fitOnFloor(barrierPh.clone(true), 0.95)
  const bar2 = fitOnFloor(barrier2Ph.clone(true), 0.95)

  for (const [oi, ob] of obstacles.entries()) {
    const p = routeCurve.getPointAt(ob.u)
    const tan = routeCurve.getTangentAt(ob.u).normalize()
    const right = new T.Vector3(-tan.z, 0, tan.x).normalize()
    const yaw = Math.atan2(tan.x, tan.z)
    const wp = p.clone().addScaledVector(right, ob.offset)

    if (ob.kind === 'car') {
      const m = (oi % 2 ? policeGltf : compactGltf).scene.clone(true)
      m.position.set(wp.x, 0.01, wp.z)
      m.rotation.y = yaw + (oi % 2 ? 0.25 : -0.35)
      m.name="Obstruction";scene.add(m)
      if (oi % 2) {
        const l = new T.PointLight('#2b7bff', 12, 16)
        l.position.set(wp.x, 2.2, wp.z)
        scene.add(l)
        emergencyFlashes.push({ bar: m, light: l })
      }
    } else {
      const b = (oi % 2 ? bar1 : bar2).clone(true)
      b.position.set(wp.x, 0.01, wp.z)
      b.rotation.y = yaw + 0.12
      b.name="Obstruction";scene.add(b)
    }
  }

  // Emergency Ambulance & Police Cordon at Hospital & Underpass approach
  for (const [cu, off, isAmb] of [[0.54, 4.1, true], [0.89, -3.4, false], [0.91, 3.6, true]] as [number, number, boolean][]) {
    const p = routeCurve.getPointAt(cu)
    const tan = routeCurve.getTangentAt(cu).normalize()
    const right = new T.Vector3(-tan.z, 0, tan.x).normalize()
    const wp = p.clone().addScaledVector(right, off)
    const veh = (isAmb ? ambGltf : policeGltf).scene.clone(true)
    veh.position.set(wp.x, 0.01, wp.z)
    veh.rotation.y = Math.atan2(tan.x, tan.z) + (off > 0 ? -0.45 : 0.38)
    veh.name="Cordon";scene.add(veh)
    const l = new T.PointLight(isAmb ? '#ff3038' : '#2f7eff', 14, 18)
    l.position.set(wp.x, 2.6, wp.z)
    scene.add(l)
    emergencyFlashes.push({ bar: veh, light: l })
  }

  // Finite Destination: Fractured Elevated Overpass + Covered Walkway + Gate + Bus at u = 0.965
  const uEnd = 0.965
  const underpassAnchor = routeCurve.getPointAt(uEnd)
  const endTan = routeCurve.getTangentAt(uEnd).normalize()
  const underpassYaw = Math.atan2(endTan.x, endTan.z)

  const underpassRoot = new T.Group()
  underpassRoot.position.copy(underpassAnchor)
  underpassRoot.rotation.y = underpassYaw
  scene.add(underpassRoot)

  // Elevated concrete highway bridge spanning overhead (using asphalt aggregate rather than polka-dot concrete)
  const deckMat = new T.MeshStandardMaterial({
    map: asphaltPbr.map,
    normalMap: asphaltPbr.normalMap,
    normalScale: new T.Vector2(0.5, 0.5),
    color: '#6e7276',
    roughness: 0.92,
  })
  const bridgeDeck = new T.Mesh(new T.BoxGeometry(34, 1.35, 7.2), deckMat)
  bridgeDeck.position.set(0, 5.6, -4.5)
  bridgeDeck.castShadow = true
  underpassRoot.add(bridgeDeck)
  for (const px of [-9.2, 9.2]) {
    const pier = new T.Mesh(new T.BoxGeometry(1.1, 5.6, 2.6), deckMat)
    pier.position.set(px, 2.8, -4.5)
    pier.castShadow = true
    underpassRoot.add(pier)
  }

  // Covered pedestrian walkway shelter on the right side (where Delga tells Lena to wait)
  const canopyGroup = new T.Group()
  canopyGroup.position.set(5.4, 0, -2.5)
  const cRoof = new T.Mesh(new T.BoxGeometry(4.2, 0.35, 9.5), deckMat)
  cRoof.position.set(0, 3.05, 0)
  cRoof.castShadow = true
  canopyGroup.add(cRoof)
  for (const cz of [-4.0, 0, 4.0]) {
    const post = new T.Mesh(new T.CylinderGeometry(0.11, 0.12, 3.0, 10), curbMat)
    post.position.set(1.7, 1.5, cz)
    canopyGroup.add(post)
  }
  underpassRoot.add(canopyGroup)

  // Chainlink / Barrier Gate for the trapped bystander rescue
  const gatePivot = new T.Group()
  gatePivot.position.set(-4.2, 0.05, -1.5)
  const fence = fitOnFloor(fencePh.clone(true), 2.1)
  fence.position.set(1.4, 0, 0)
  gatePivot.add(fence)
  underpassRoot.add(gatePivot)

  // Transit bus on the upper ramp that strikes the fractured column
  const busGroup = new T.Group()
  const busMesh = ambGltf.scene.clone(true)
  busMesh.scale.set(1.35, 1.25, 1.85)
  busGroup.add(busMesh)
  busGroup.position.set(-14, 6.28, -4.5)
  busGroup.rotation.y = Math.PI / 2
  underpassRoot.add(busGroup)

  // Collapsed debris chunks
  const debrisGroup = new T.Group()
  debrisGroup.visible = ruin
  for (let i = 0; i < 26; i++) {
    const s = 0.35 + (i % 4) * 0.28
    const chunk = new T.Mesh(new T.DodecahedronGeometry(s, 0), deckMat)
    chunk.position.set(2.5 + (Math.random() - 0.5) * 6.5, ruin ? s * 0.45 : 3.2, -3.2 + (Math.random() - 0.5) * 5.0)
    chunk.rotation.set(i, i * 0.7, i * 0.3)
    chunk.castShadow = true
    debrisGroup.add(chunk)
  }
  underpassRoot.add(debrisGroup)

  if (ruin) {
    bridgeDeck.rotation.z = -0.18
    bridgeDeck.position.y = 4.55
    busGroup.position.set(1.8, 4.55 + 0.68 + 1.8 * Math.tan(-0.18), -4.5)
    busGroup.rotation.order = 'ZYX'
    busGroup.rotation.set(0, Math.PI / 2, -0.18)
    canopyGroup.rotation.z = -0.32
    canopyGroup.position.y = -2.2
    // Overgrown shrubs on ruins
    for (let i = 0; i < 16; i++) {
      const sh = shrubTemplate.clone(true)
      sh.position.set((Math.random() - 0.5) * 14, 0.05, -2.5 + (Math.random() - 0.5) * 16)
      underpassRoot.add(sh)
    }
  }

  // Hero Drivable Sedan (evsedan24 from blender-vehicles with full interior, gauges, steering wheel, wheels)
  const carRoot = new T.Group()
  const heroCar = heroGltf.scene.clone(true)
  // Paint hero car dark slate metallic
  heroCar.traverse((o) => {
    if (o instanceof T.Mesh) {
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const m of mats) {
        if (m instanceof T.MeshStandardMaterial && /paint/i.test(m.name)) {
          m.color.set('#28333d')
          m.roughness = 0.26
          m.metalness = 0.45
        }
      }
    }
  })
  heroCar.rotation.y = Math.PI; carRoot.add(heroCar)
  // Headlights
  const hlLeft = new T.SpotLight('#fff0d2', 26, 48, 0.52, 0.45, 1.2)
  hlLeft.position.set(-0.7, 0.72, 2.15)
  hlLeft.target.position.set(-0.4, 0.1, 18)
  const hlRight = new T.SpotLight('#fff0d2', 26, 48, 0.52, 0.45, 1.2)
  hlRight.position.set(0.7, 0.72, 2.15)
  hlRight.target.position.set(0.4, 0.1, 18)
  for(const side of [-1,1]){
    const light=new T.PointLight(0xff3014,2.3,2.08); light.position.set(.68*side,.55,-2.4)
    carRoot.add(light)
  }
  carRoot.add(hlLeft, hlLeft.target, hlRight, hlRight.target)
  scene.add(carRoot)

  const steeringWheel = heroCar.getObjectByName('evsedan.steering')
  const speedNeedle = heroCar.getObjectByName('evsedan.needle.speed')
  const wheels = [
    heroCar.getObjectByName('evsedan.wheel.front.left'),
    heroCar.getObjectByName('evsedan.wheel.front.right'),
    heroCar.getObjectByName('evsedan.wheel.rear.left'),
    heroCar.getObjectByName('evsedan.wheel.rear.right'),
  ].filter((x): x is T.Object3D => !!x)

  // Rain particle streaks attached around active view
  const rainGeo = new T.BufferGeometry()
  const rainData = new Float32Array(4800)
  for (let i = 0; i < 800; i++) {
    const rx = (Math.random() - 0.5) * 26
    const ry = Math.random() * 12
    const rz = (Math.random() - 0.5) * 28
    rainData.set([rx, ry, rz, rx + 0.04, ry - 0.28, rz + 0.05], i * 6)
  }
  rainGeo.setAttribute('position', new T.BufferAttribute(rainData, 3))
  const rainLines = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#9fc3e4', transparent: true, opacity: 0.34 }))
  rainLines.visible = !ruin
  rainLines.name="Rain";scene.add(rainLines)

  return {
    scene,
    carRoot,
    steeringWheel,
    speedNeedle,
    wheels,
    routeCurve,
    routeLength,
    obstacles,
    underpassAnchor,
    underpassYaw,
    canopyGroup,
    busGroup,
    gatePivot,
    debrisGroup,
    update(t, opts) {
      const clampedU = Math.max(0, Math.min(0.995, opts.u))
      const pt = routeCurve.getPointAt(clampedU)
      const forward = routeCurve.getTangentAt(clampedU).normalize()
      const right = new T.Vector3(-forward.z, 0, forward.x).normalize()
      const worldPos = pt.clone().addScaledVector(right, opts.lateral)

      carRoot.visible = !ruin; heroCar.visible = opts.inCar && !ruin; hlLeft.intensity=hlRight.intensity=opts.inCar?38:0
      carRoot.position.copy(worldPos)
      const yaw = Math.atan2(forward.x, forward.z)
      carRoot.rotation.set(opts.pitch, yaw - opts.steer * 0.14, opts.roll)

      if (steeringWheel) steeringWheel.rotation.z = opts.steer * 1.8
      if (speedNeedle) speedNeedle.rotation.z = -opts.speed * 0.14
      wheels.forEach((w, i) => {
        w.rotation.x = -clampedU*routeLength / .32
        if (i < 2) w.rotation.y = -opts.steer * 0.35
      })

      emergencyFlashes.forEach(({ light }, idx) => {
        const pulse = Math.floor(t * 5 + idx) % 2 === 0
        light.intensity = pulse ? 16 : 2
      })

      gatePivot.rotation.y = -opts.gateOpen * 1.35
      if (!ruin && opts.collapse > 0) {
        busGroup.position.x = -14 + Math.min(1, opts.collapse * 1.8) * 16
        busGroup.rotation.z = Math.min(1, opts.collapse * 1.4) * 0.18
        const fall = Math.min(1, Math.max(0, (opts.collapse - 0.25) / 0.55))
        canopyGroup.position.y = -fall * 2.4
        canopyGroup.rotation.z = -fall * 0.34
        debrisGroup.visible = fall > 0.1
        debrisGroup.children.forEach((c, i) => {
          c.position.y = (1 - fall) * 3.1 + fall * (0.25 + (i % 3) * 0.2)
        })
      }

      if (!ruin) {
        rainLines.position.set(worldPos.x, 0, worldPos.z)
        const posAttr = rainGeo.attributes.position as T.BufferAttribute
        for (let i = 0; i < 800; i++) {
          const y = ((rainData[i * 6 + 1] - t * 11) % 12 + 12) % 12
          posAttr.setY(i * 2, y)
          posAttr.setY(i * 2 + 1, y - 0.28)
        }
        posAttr.needsUpdate = true
      }

      return { worldPos, forward, right }
    },
  }
}


