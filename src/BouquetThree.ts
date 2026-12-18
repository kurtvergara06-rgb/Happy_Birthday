import * as THREE from 'three'

type Piece = {
  mesh: THREE.Mesh
  target: THREE.Vector3
  rotation: THREE.Quaternion
  start: THREE.Vector3
  fromRotation: THREE.Quaternion
  arc: THREE.Vector3
  delay: number
  duration: number
}

const rand = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const point = (x: number, y: number, z = 0) => new THREE.Vector3((x - 210) / 100, (232.5 - y) / 100, z)
const palettes = [
  ['#631632', '#b22c50', '#df829c'],
  ['#a7526c', '#dfa0ad', '#ffcfca'],
  ['#45112c', '#8e2047', '#c95078'],
]
const flowers = [
  [119, 130, .83, -12, 0], [207, 103, .96, 9, 1], [293, 132, .82, 22, 2],
  [76, 195, .72, -29, 2], [341, 195, .72, 20, 0],
  [155, 182, 1.02, -18, 2], [253, 181, 1.05, 15, 0],
  [118, 249, .78, 12, 1], [291, 250, .82, -8, 1], [207, 245, 1.07, -6, 0],
] as const
const foliage = [
  [60, 155, 62, .95], [348, 145, -55, .95], [110, 93, 40, .72],
  [300, 88, -29, .7], [57, 243, 76, 1], [357, 246, -75, 1],
  [102, 309, 63, 1.13], [313, 309, -60, 1.13], [150, 322, 43, .8],
  [272, 323, -42, .82], [192, 310, 20, .7], [236, 310, -20, .72],
  [84, 219, 42, .58], [335, 224, -35, .58], [200, 62, -12, .65],
] as const
const layers = [
  { count: 6, root: .055, length: .49, width: .285, base: 0, rise: .105, curl: .045 },
  { count: 5, root: .035, length: .37, width: .24, base: .065, rise: .15, curl: .065 },
  { count: 5, root: .022, length: .26, width: .18, base: .135, rise: .16, curl: .065 },
  { count: 4, root: .012, length: .16, width: .115, base: .21, rise: .15, curl: .045 },
  { count: 3, root: 0, length: .09, width: .072, base: .27, rise: .12, curl: .035 },
]

function surface(rows: number, cols: number, sample: (u: number, v: number) => [THREE.Vector3, THREE.Color]) {
  const positions: number[] = [], colors: number[] = [], indices: number[] = []
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const [p, c] = sample(y / rows, x / cols * 2 - 1)
      positions.push(p.x, p.y, p.z)
      colors.push(c.r, c.g, c.b)
    }
  }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const a = y * (cols + 1) + x, b = a + 1, c = a + cols + 1, d = c + 1
    indices.push(a, b, c, b, d, c)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function rosePetal(layer: typeof layers[number], tone: number, seed: number) {
  const [shadow, mid, edge] = palettes[tone].map(color => new THREE.Color(color))
  const irregularity = rand(seed) * .8 + .6
  return surface(14, 12, (u, v) => {
    // A broad folded petal, narrow at the base, rounded and curled at the tip.
    const width = layer.width * (.94 + rand(seed + 13) * .13) * (Math.sin(Math.PI * u * .73) * .91 + .045)
    const scallop = Math.sin(v * 3 + seed) * .006 * Math.pow(u, 5)
    const x = v * width + Math.sin(Math.PI * u) * (rand(seed + 27) - .5) * .035
    const y = layer.root + layer.length * u - layer.width * .48 * v * v * u + scallop
    const cup = layer.curl * v * v * Math.sin(Math.PI * u * .84)
    const edgeCurl = Math.pow(u, 5) * (layer.curl * .68 + .004 * Math.sin(v * 3 + seed))
    const z = layer.base + layer.rise * u + cup + edgeCurl - .035 * Math.sin(Math.PI * u) * irregularity
    const color = shadow.clone().lerp(mid, Math.min(1, u * 1.7)).lerp(edge, Math.pow(u, 3) * .62 + Math.pow(Math.abs(v), 4) * .18)
    color.multiplyScalar(.91 + rand(seed + 8) * .12 + .025 * Math.sin(v * 14 + u * 6) * Math.sin(Math.PI * u))
    return [new THREE.Vector3(x, y, z), color]
  })
}

function leafMeshGeometry(seed: number) {
  const dark = new THREE.Color('#173a2b'), green = new THREE.Color('#517249'), vein = new THREE.Color('#aab78c')
  return surface(24, 16, (u, v) => {
    const width = .224 * Math.sin(Math.PI * u) * (1 - .23 * u)
    const serration = 1 + .035 * Math.sin(u * 22 * Math.PI)
    const x = v * width * serration
    const y = -.36 + u * .83
    const z = .055 * Math.sin(Math.PI * u) - .064 * v * v * Math.sin(Math.PI * u) + .018 * Math.sin(u * 3 + seed)
    const rib = Math.exp(-45 * Math.abs(v))
    let branches = 0
    for (let j = 1; j <= 5; j++) {
      const d = Math.abs(u - (j * .13 + Math.abs(v) * .17))
      branches = Math.max(branches, Math.exp(-d * 95) * Math.sin(Math.PI * u) * Math.min(1, Math.abs(v) * 4))
    }
    const color = dark.clone().lerp(green, .38 + .47 * u + .10 * (1 - Math.abs(v))).lerp(vein, Math.max(rib * .33, branches * .18))
    return [new THREE.Vector3(x, y, z), color]
  })
}

function ribbonGeometry(points: THREE.Vector3[], width: number, tail = false) {
  const curve = new THREE.CatmullRomCurve3(points)
  const amber = new THREE.Color('#9b5a27'), gold = new THREE.Color('#e7bd6e'), highlight = new THREE.Color('#ffeab2')
  return surface(25, 8, (u, v) => {
    const center = curve.getPoint(u), tangent = curve.getTangent(u)
    const normal = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize()
    const w = width * (tail ? .72 + .28 * u : .35 + .65 * Math.sin(Math.PI * u))
    center.addScaledVector(normal, v * w)
    center.z += (1 - v * v) * w * .19 + Math.sin(u * Math.PI * 2) * v * .018
    if (tail) center.y += Math.pow(u, 10) * (1 - Math.abs(v)) * .075
    const color = amber.clone().lerp(gold, .35 + .45 * Math.sin(Math.PI * u)).lerp(highlight, .13 * (1 - Math.abs(v)) + .10 * Math.pow(Math.abs(v), 12))
    return [center, color]
  })
}


function accentBlossom() {
  const positions: number[] = [], normals: number[] = [], colors: number[] = [], indices: number[] = []
  function add(x: number, y: number, r: number, color: string, z: number) {
    const geometry = new THREE.SphereGeometry(r, 8, 6)
    geometry.scale(1, 1, .65)
    geometry.translate(x, y, z)
    const c = new THREE.Color(color)
    const pos = geometry.getAttribute('position'), normal = geometry.getAttribute('normal')
    const offset = positions.length / 3
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i))
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i))
      colors.push(c.r, c.g, c.b)
    }
    const index = geometry.getIndex()
    if (index) for (let i = 0; i < index.count; i++) indices.push(offset + index.getX(i))
    geometry.dispose()
  }
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5
    add(Math.cos(a) * .027, Math.sin(a) * .027, .027, '#f3d9c8', 0)
  }
  add(0, 0, .020, '#c5a064', .025)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  return geometry
}

function paperPanel(topLeft: THREE.Vector3, topRight: THREE.Vector3, baseLeft: THREE.Vector3, baseRight: THREE.Vector3, tone: number, crease: number) {
  const shades = [
    ['#723348', '#bc7388', '#efbab9'],
    ['#a05469', '#d99bae', '#f6d2c8'],
    ['#692c43', '#a76178', '#dea3af'],
  ]
  const [shadow, mid, light] = shades[tone].map(value => new THREE.Color(value))
  return surface(18, 18, (u, v) => {
    const t = (v + 1) / 2
    const upper = topLeft.clone().lerp(topRight, t)
    const bottom = baseLeft.clone().lerp(baseRight, t)
    const point = upper.lerp(bottom, u)
    const fold = Math.sin(Math.PI * t) * (1 - .65 * u)
    point.z += crease * fold + .012 * Math.sin(u * 15 + t * 11)
    const highlight = Math.exp(-Math.pow((t - .38) * 4.5, 2))
    const color = shadow.clone().lerp(mid, .46 + .30 * fold).lerp(light, .46 * highlight * (1 - .36 * u))
    return [point, color]
  })
}

export function mountBouquet3D(host: HTMLDivElement, onFailure: () => void, onComplete: () => void): () => void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-2.1, 2.1, 2.325, -2.325, .1, 25)
  camera.position.set(0, 0, 9)
  camera.lookAt(0, 0, 0)
  scene.add(new THREE.HemisphereLight('#fff2e8', '#5e2336', 1.85))
  const key = new THREE.DirectionalLight('#ffe8d2', 2.2)
  key.position.set(-3, 5, 6)
  scene.add(key)
  const fill = new THREE.DirectionalLight('#ffd8ce', .72)
  fill.position.set(1, -3, 6)
  scene.add(fill)
  const rim = new THREE.DirectionalLight('#ffb4be', 1.05)
  rim.position.set(3, 2, -2)
  scene.add(rim)
  const group = new THREE.Group()
  scene.add(group)
  const pieces: Piece[] = []
  function addPiece(geometry: THREE.BufferGeometry, color: string, pos: THREE.Vector3, quat: THREE.Quaternion, delay: number, roughness = .76, metalness = 0, scale = 1) {
    const mat = new THREE.MeshStandardMaterial({
      color, vertexColors: !!geometry.getAttribute('color'), roughness, metalness,
      side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false,
    })
    mat.forceSinglePass = true
    const mesh = new THREE.Mesh(geometry, mat)
    mesh.scale.setScalar(scale)
    const i = pieces.length
    const angle = rand(i + 6) * 2 * Math.PI
    const d = reduced ? 0 : 1.25 + rand(i + 31) * 1.25
    const start = pos.clone().add(new THREE.Vector3(Math.cos(angle) * d, Math.sin(angle) * d, reduced ? 0 : (rand(i + 32) - .5) * 1.5))
    const fromRotation = quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, reduced ? 0 : (rand(i + 55) - .5) * 1.6, reduced ? 0 : (rand(i + 61) - .5) * 2.2)))
    const lift = reduced ? 0 : (.24 + rand(i + 137) * .28) * (i % 2 ? 1 : -1)
    const arc = new THREE.Vector3(-Math.sin(angle) * lift, Math.cos(angle) * lift, reduced ? 0 : .12 + rand(i + 157) * .2)
    mesh.position.copy(start)
    mesh.quaternion.copy(fromRotation)
    mesh.visible = false
    group.add(mesh)
    pieces.push({ mesh, target: pos, rotation: quat, start, fromRotation, arc, delay, duration: 1750 + rand(i + 90) * 700 })
  }
  // The back wrap is a fan of individually folded sheets, rather than a flat cone.
  const backEdges = [[42,122],[70,61],[119,79],[163,36],[211,70],[260,38],[307,74],[349,57],[379,125]]
  for (let i = 0; i < backEdges.length - 1; i++) {
    const [lx,ly] = backEdges[i], [rx,ry] = backEdges[i+1]
    const paper = paperPanel(point(lx,ly,-.52),point(rx,ry,-.52),point(197+i*2.8,367,-.19),point(201+i*2.8,369,-.19),i%3,.11 + .04*(i%2))
    addPiece(paper,'#ffffff',new THREE.Vector3(),new THREE.Quaternion(),350+i*130,.91)
  }

  function stem(start: THREE.Vector3, middle: THREE.Vector3, end: THREE.Vector3, delay: number, radius = .023) {
    const curve = new THREE.CatmullRomCurve3([start, middle, end])
    addPiece(new THREE.TubeGeometry(curve, 18, radius, 7, false), '#537245', new THREE.Vector3(), new THREE.Quaternion(), delay)
  }
  flowers.forEach(([x, y], i) => stem(point(x, y + 16, -.25), point(x * .44 + 116, 294, -.24), point(201 + i * 2, 429 - (i % 3) * 6, -.12), i * 145))
  foliage.forEach(([x,y,angle,scale], i) => {
    const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(.15 * (rand(i + 4) - .5), .24 * (rand(i + 7) - .5), angle * Math.PI / 180))
    addPiece(leafMeshGeometry(i), '#ffffff', point(x,y,-.14 + (i % 3) * .026), rotation, 1350 + i * 205, .79, 0, scale)
  })
  flowers.forEach(([x,y,size,angle,tone], i) => {
    // The front flowers overlap the back row in three-dimensional space.
    const center = point(x,y,.07 + (y-100) * .0028)
    const orient = new THREE.Quaternion().setFromEuler(new THREE.Euler((rand(i + 12) - .5) * .38, (rand(i + 23) - .5) * .40, -angle * Math.PI / 180))
    const base = new THREE.SphereGeometry(.26, 14, 10)
    base.scale(1,1,.40)
    addPiece(base, palettes[tone][0], center.clone(), orient, 2800 + i * 440, .86, 0, size)
    layers.forEach((layer, r) => {
      for (let p = 0; p < layer.count; p++) {
        const seed = i * 33 + r * 8 + p
        const spin = p * 2 * Math.PI / layer.count + r * .90 + (rand(seed + 800) - .5) * .22
        const quaternion = orient.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), spin))
        addPiece(rosePetal(layer, tone, seed), '#ffffff', center.clone(), quaternion, 3100 + i * 440 + r * 670 + p * 95, .76, 0, size * (.95 + rand(seed + 11) * .08))
      }
    })
  })

  // Airy ivory filler flowers: small branching sprays behind the roses.
  const sprays = [
    { root: [113, 147], tips: [[72,105],[86,88],[106,100]] },
    { root: [300, 152], tips: [[309,93],[329,87],[345,107]] },
    { root: [120, 312], tips: [[59,285],[76,298],[88,278]] },
    { root: [296, 307], tips: [[337,282],[352,301],[367,281]] },
  ] as const
  sprays.forEach(({ root, tips }, i) => tips.forEach(([x,y], j) => {
    const z = -.065 + .025 * j
    stem(point(root[0], root[1], z-.06), point((root[0]+x)/2, (root[1]+y)/2+5, z-.025), point(x,y,z), 1800+i*260+j*130, .0075)
    addPiece(accentBlossom(), '#ffffff', point(x,y,z+.025), new THREE.Quaternion().setFromEuler(new THREE.Euler(.2,0,j*.8)), 4300+i*440+j*190, .86, 0, .77+rand(i*3+j+141)*.28)
  }))
  // Front sheets rise along the sides, leaving the flower heads unobstructed.
  const wrapPanels = [
    [point(42,203,.05),point(100,290,.18),point(198,365,.15),point(212,369,.18),1,.11],
    [point(378,203,.04),point(320,290,.18),point(224,366,.15),point(209,369,.18),1,.11],
    [point(90,291,.20),point(153,312,.24),point(201,369,.21),point(212,369,.21),0,.09],
    [point(330,291,.20),point(267,312,.24),point(222,369,.21),point(210,369,.21),2,.09],
    [point(119,296,.29),point(214,320,.34),point(205,369,.22),point(214,369,.22),1,.08],
    [point(214,320,.34),point(301,296,.29),point(207,369,.22),point(218,369,.22),0,.08],
    [point(203,364,.21),point(211,365,.19),point(168,443,.20),point(194,449,.22),1,.07],
    [point(211,365,.19),point(219,364,.21),point(225,449,.22),point(251,443,.20),0,.07],
    [point(206,365,.22),point(214,365,.22),point(189,449,.24),point(232,449,.24),2,.06],
  ] as const
  wrapPanels.forEach(([a,b,c,d,tone,crease],i) => {
    addPiece(paperPanel(a,b,c,d,tone,crease),'#ffffff',new THREE.Vector3(),new THREE.Quaternion(),9300+i*270,.86)
  })
  const bowParts = [
    [point(210,369,.16), point(177,343,.23), point(151,346,.29), point(165,371,.26), point(210,369,.18)],
    [point(210,369,.18), point(243,342,.24), point(269,346,.29), point(254,371,.26), point(210,369,.16)],
    [point(207,370,.18), point(192,394,.22), point(180,423,.15)],
    [point(215,370,.18), point(236,394,.20), point(250,423,.14)],
  ]
  bowParts.forEach((path,i) => addPiece(ribbonGeometry(path, i < 2 ? .105 : .075, i >= 2), '#ffffff', new THREE.Vector3(), new THREE.Quaternion(), 11750 + i*300, .46, .22))
  const knot = new THREE.SphereGeometry(.095, 16, 12)
  knot.scale(1.15,.9,.6)
  addPiece(knot, '#dbb46d', point(210,369,.28), new THREE.Quaternion(), 13000, .45, .22)
  host.appendChild(renderer.domElement)

  let frame = 0, disposed = false
  function render() { renderer.render(scene, camera) }
  function resize() {
    if (disposed) return
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight)
    renderer.setSize(w,h,false)
    const aspect = w / h, vertical = 4.65
    camera.left = -vertical * aspect / 2
    camera.right = vertical * aspect / 2
    camera.top = vertical / 2
    camera.bottom = -vertical / 2
    camera.updateProjectionMatrix()
    render()
  }
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
  observer?.observe(host)
  window.addEventListener('resize', resize)
  const started = performance.now()
  function tick(now: number) {
    if (disposed) return
    const elapsed = now-started
    for (const piece of pieces) {
      const progress = THREE.MathUtils.clamp((elapsed-piece.delay)/piece.duration,0,1)
      if (progress <= 0) continue
      piece.mesh.visible = true
      const eased = 1-Math.pow(1-progress,3)
      piece.mesh.position.lerpVectors(piece.start,piece.target,eased)
        .addScaledVector(piece.arc, Math.sin(Math.PI * progress) * (1 - progress * .4))
      piece.mesh.quaternion.copy(piece.fromRotation).slerp(piece.rotation,eased)
      const mat = piece.mesh.material as THREE.MeshStandardMaterial
      mat.opacity = THREE.MathUtils.smoothstep(progress, 0, .46)
      if (progress >= 1 && mat.transparent) {
        mat.transparent = false
        mat.depthWrite = true
        mat.needsUpdate = true
      }
    }
    if (!reduced) group.rotation.y = Math.sin(Math.min(1, elapsed/16000)*Math.PI*2)*.115
    render()
    if (elapsed < 16000) frame = requestAnimationFrame(tick)
    else onComplete()
  }
  function contextLost(event: Event) { event.preventDefault(); if (!disposed) onFailure() }
  renderer.domElement.addEventListener('webglcontextlost',contextLost)
  resize()
  frame = requestAnimationFrame(tick)
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    observer?.disconnect()
    window.removeEventListener('resize', resize)
    renderer.domElement.removeEventListener('webglcontextlost',contextLost)
    for (const piece of pieces) {
      piece.mesh.geometry.dispose()
      ;(piece.mesh.material as THREE.Material).dispose()
    }
    renderer.dispose()
    renderer.domElement.remove()
  }
}
