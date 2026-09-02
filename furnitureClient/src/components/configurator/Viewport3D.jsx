import { Suspense, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import FurnitureScene from './FurnitureScene.jsx'
import CameraPresetBar from './CameraPresetBar.jsx'

const PRESETS = {
  front: [0, 1.1, 3.6],
  side: [3.4, 1.1, 0.2],
  top: [0, 4.2, 0.1],
  iso: [2.4, 1.7, 2.6],
}

// Registers a camera-move function on a ref passed down from Viewport3D,
// since camera presets need access to the R3F camera instance via useThree.
function CameraRig({ presetRef }) {
  const { camera } = useThree()
  presetRef.current = (name) => {
    const [x, y, z] = PRESETS[name]
    camera.position.set(x, y, z)
    camera.lookAt(0, 0.5, 0)
  }
  return null
}

export default function Viewport3D() {
  const presetFnRef = useRef(() => {})

  return (
    <div className="relative h-full w-full bg-gradient-to-b from-[#f0ddbc] to-[#e7cfa4]">
      <Canvas shadows camera={{ position: PRESETS.iso, fov: 40 }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.55} />
          <directionalLight
            position={[3, 5, 2]}
            intensity={1.1}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <Environment preset="apartment" />
          <FurnitureScene />
          <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={6} blur={2} far={2} />
          <OrbitControls
            enableDamping
            dampingFactor={0.08}
            minDistance={1.5}
            maxDistance={7}
            minPolarAngle={0.15}
            maxPolarAngle={Math.PI / 2 - 0.02}
            target={[0, 0.5, 0]}
          />
          <CameraRig presetRef={presetFnRef} />
        </Suspense>
      </Canvas>
      <CameraPresetBar onSelect={(name) => presetFnRef.current(name)} />
    </div>
  )
}
