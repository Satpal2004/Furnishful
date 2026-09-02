// Reference implementation for loading a REAL part once real Blender-exported
// .glb assets exist. NOT wired into the live demo yet — FurnitureScene.jsx
// currently calls the procedural builders in partBuilders.js for every
// category. This file shows the exact pattern to switch a category over:
//
//   1. Model the part in Blender. Name meshes semantically so this loader
//      can find them: MAT_WOOD, MAT_UPHOLSTERY, MAT_METAL (see README.md,
//      "Swapping in real 3D assets", for the full naming/scale/origin
//      convention).
//   2. Export as .glb, place it under public/models/parts/, and add
//      `modelUrl: '/models/parts/your-part.glb'` to that part's entry in
//      demoData.js (or, once wired up, in the FurniturePart document in
//      MongoDB — see backend/models/FurniturePart.js).
//   3. In FurnitureScene.jsx, render <GltfPart url={part.modelUrl} .../>
//      for that category instead of calling e.g. buildArm().
//   4. For socket alignment, read the part's connector empty by name —
//      `gltf.scene.getObjectByName('EMPTY_CONNECTOR')` — the same way this
//      component reads mesh material names.
//
// Call `useGLTF.preload(url)` for parts you know will likely be selected
// next (see roadmap item 59, "preload likely next parts").

import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'

export default function GltfPart({ url, wood, upholstery, position = [0, 0, 0] }) {
  const { scene } = useGLTF(url)
  const instance = useMemo(() => scene.clone(true), [scene])

  useEffect(() => {
    instance.traverse((child) => {
      if (!child.isMesh) return
      if (child.material?.name === 'MAT_WOOD' && wood) {
        child.material = child.material.clone()
        child.material.color.set(wood.color)
        child.material.roughness = wood.roughness
      }
      if (child.material?.name === 'MAT_UPHOLSTERY' && upholstery) {
        child.material = child.material.clone()
        child.material.color.set(upholstery.color)
      }
      child.castShadow = true
      child.receiveShadow = true
    })
  }, [instance, wood, upholstery])

  return <primitive object={instance} position={position} />
}
