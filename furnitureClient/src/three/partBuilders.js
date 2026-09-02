// Procedural stand-ins for real furniture parts.
//
// No Blender-exported .glb assets exist yet, so each "part" here is built
// from primitive Three.js geometry instead. Every mesh is tagged with
// `mesh.userData.materialSlot` ('wood' | 'upholstery' | 'metal') exactly the
// way a real glTF export would use semantic material names (MAT_WOOD,
// MAT_UPHOLSTERY — see the naming convention in README.md). That tag is what
// lets applyMaterials() in buildAssembly.js recolor the right meshes when
// the customer changes wood or upholstery, regardless of how the geometry
// is produced.
//
// Coordinate convention (document this for real assets too): +Y up,
// +X right, +Z toward the viewer/front of the sofa. All units are meters.

import * as THREE from 'three'

export const SEAT_MODULE_WIDTH = 0.6
export const DEPTH = 0.9
export const LEG_HEIGHT = 0.12
export const BASE_HEIGHT = 0.28
export const SEAT_TOP_Y = LEG_HEIGHT + BASE_HEIGHT
export const ARM_HEIGHT_ABOVE_SEAT = 0.32

export const ARM_WIDTH_BY_STYLE = { block: 0.16, slim: 0.1, rounded: 0.18 }

function tagMesh(mesh, slot) {
  mesh.userData.materialSlot = slot
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function box(w, h, d, slot) {
  const geo = new THREE.BoxGeometry(w, h, d)
  const mat = new THREE.MeshStandardMaterial()
  return tagMesh(new THREE.Mesh(geo, mat), slot)
}

function cylinder(rTop, rBottom, h, slot, segments = 16) {
  const geo = new THREE.CylinderGeometry(rTop, rBottom, h, segments)
  const mat = new THREE.MeshStandardMaterial()
  return tagMesh(new THREE.Mesh(geo, mat), slot)
}

export function getSofaWidth(seatCount, armStyle) {
  const armWidth = ARM_WIDTH_BY_STYLE[armStyle] ?? 0.16
  return seatCount * SEAT_MODULE_WIDTH + armWidth * 2
}

// ---- BASE + modular seat cushions ----
// This is "Method A — modular resizing" from the roadmap: instead of
// stretching one mesh, we add/remove discrete seat modules as size changes,
// which is what real modular sofas do too.
export function buildBase(seatCount) {
  const group = new THREE.Group()
  group.name = 'BASE'
  const width = seatCount * SEAT_MODULE_WIDTH

  const frame = box(width, BASE_HEIGHT * 0.55, DEPTH, 'wood')
  frame.position.y = LEG_HEIGHT + (BASE_HEIGHT * 0.55) / 2
  group.add(frame)

  for (let i = 0; i < seatCount; i++) {
    const cushionWidth = SEAT_MODULE_WIDTH * 0.94
    const cushion = box(cushionWidth, BASE_HEIGHT * 0.45, DEPTH * 0.92, 'upholstery')
    const x = -width / 2 + SEAT_MODULE_WIDTH / 2 + i * SEAT_MODULE_WIDTH
    cushion.position.set(x, LEG_HEIGHT + BASE_HEIGHT * 0.55 + (BASE_HEIGHT * 0.45) / 2, 0.02)
    group.add(cushion)
  }

  group.userData.width = width
  return group
}

// ---- ARM (left/right use the same builder, mirrored by position) ----
export function buildArm(style) {
  const group = new THREE.Group()
  group.name = 'ARM'
  const width = ARM_WIDTH_BY_STYLE[style] ?? 0.16
  const height = SEAT_TOP_Y + ARM_HEIGHT_ABOVE_SEAT

  const post = box(width, height, DEPTH, 'wood')
  post.position.y = height / 2
  group.add(post)

  const pad = box(width * 0.9, 0.08, DEPTH * 0.85, 'upholstery')
  pad.position.set(0, height + 0.02, 0)
  group.add(pad)

  if (style === 'rounded') {
    const cap = cylinder(width / 2, width / 2, DEPTH * 0.85, 'wood', 20)
    cap.rotation.z = Math.PI / 2
    cap.position.set(0, height, 0)
    group.add(cap)
  }

  group.userData.width = width
  return group
}

// ---- BACK ----
export function buildBack(heightCm, width) {
  const group = new THREE.Group()
  group.name = 'BACK'
  const height = heightCm / 100

  const frame = box(width, height, 0.1, 'wood')
  frame.position.set(0, SEAT_TOP_Y + height / 2, DEPTH / 2 - 0.05)
  group.add(frame)

  const cushion = box(width * 0.95, height * 0.85, 0.14, 'upholstery')
  cushion.position.set(0, SEAT_TOP_Y + (height * 0.85) / 2 + height * 0.05, DEPTH / 2 - 0.12)
  group.add(cushion)

  return group
}

// ---- LEGS ----
export function buildLegs(style, footprintWidth) {
  const group = new THREE.Group()
  group.name = 'LEGS'
  const inset = 0.1
  const positions = [
    [-footprintWidth / 2 + inset, DEPTH / 2 - inset],
    [footprintWidth / 2 - inset, DEPTH / 2 - inset],
    [-footprintWidth / 2 + inset, -DEPTH / 2 + inset],
    [footprintWidth / 2 - inset, -DEPTH / 2 + inset],
  ]

  positions.forEach(([x, z]) => {
    const slot = style === 'metal' ? 'metal' : 'wood'
    let leg
    if (style === 'tapered') {
      leg = cylinder(0.02, 0.035, LEG_HEIGHT, slot, 12)
    } else if (style === 'metal') {
      leg = cylinder(0.018, 0.018, LEG_HEIGHT, slot, 12)
    } else {
      leg = box(0.05, LEG_HEIGHT, 0.05, slot)
    }
    leg.position.set(x, LEG_HEIGHT / 2, z)
    group.add(leg)
  })

  return group
}
