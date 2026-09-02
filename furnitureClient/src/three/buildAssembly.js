// This is the "socket system" from the roadmap, simplified for procedural
// parts: instead of reading empties out of a glTF node hierarchy, socket
// positions are computed from a few shared constants (partBuilders.js) so
// every part agrees on where the others sit. Once real .glb assets with
// named empties exist (EMPTY_LEFT_ARM, EMPTY_BACK, etc.), replace the
// position math below with a lookup like
// `gltf.scene.getObjectByName('EMPTY_LEFT_ARM').position` instead of
// deleting this file's structure — the assembly pipeline (build parts,
// position at sockets, tag+recolor materials) stays the same.

import * as THREE from 'three'
import {
  buildBase, buildArm, buildBack, buildLegs, getSofaWidth,
  DEPTH, LEG_HEIGHT, BASE_HEIGHT,
} from './partBuilders.js'

export function buildSofaAssembly({ seatCount, armStyle, backHeightCm, legStyle }) {
  const root = new THREE.Group()
  root.name = 'SOFA'

  const base = buildBase(seatCount)
  root.add(base)
  const baseWidth = base.userData.width

  const leftArm = buildArm(armStyle)
  leftArm.position.x = -baseWidth / 2 - leftArm.userData.width / 2
  root.add(leftArm)

  const rightArm = buildArm(armStyle)
  rightArm.position.x = baseWidth / 2 + rightArm.userData.width / 2
  root.add(rightArm)

  const back = buildBack(backHeightCm, baseWidth)
  root.add(back)

  const totalWidth = getSofaWidth(seatCount, armStyle)
  const legs = buildLegs(legStyle, totalWidth)
  root.add(legs)

  root.userData.dimensions = {
    widthCm: Math.round(totalWidth * 100),
    heightCm: Math.round((LEG_HEIGHT + BASE_HEIGHT + backHeightCm / 100) * 100),
    depthCm: Math.round(DEPTH * 100),
  }

  return root
}

// Recolors every tagged mesh in place (no geometry rebuild), so switching
// wood or upholstery is cheap compared to switching a part.
export function applyMaterials(root, { wood, upholstery }) {
  root.traverse((child) => {
    if (!child.isMesh) return
    const slot = child.userData.materialSlot
    if (slot === 'wood' && wood) {
      child.material.color.set(wood.color)
      child.material.roughness = wood.roughness
      child.material.metalness = 0.05
    } else if (slot === 'upholstery' && upholstery) {
      child.material.color.set(upholstery.color)
      child.material.roughness = 0.85
      child.material.metalness = 0
    } else if (slot === 'metal') {
      child.material.color.set('#8a8f96')
      child.material.roughness = 0.35
      child.material.metalness = 0.85
    }
    child.material.needsUpdate = true
  })
}
