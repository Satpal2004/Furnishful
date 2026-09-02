import { useEffect, useMemo } from 'react'
import { buildSofaAssembly, applyMaterials } from '../../three/buildAssembly.js'
import { useConfiguratorStore } from '../../store/configuratorStore.js'
import {
  SIZE_OPTIONS, ARM_OPTIONS, BACK_OPTIONS, LEG_OPTIONS,
  WOOD_OPTIONS, UPHOLSTERY_OPTIONS,
} from '../../data/demoData.js'

export default function FurnitureScene() {
  const sizeId = useConfiguratorStore((s) => s.sizeId)
  const armId = useConfiguratorStore((s) => s.armId)
  const backId = useConfiguratorStore((s) => s.backId)
  const legId = useConfiguratorStore((s) => s.legId)
  const woodId = useConfiguratorStore((s) => s.woodId)
  const upholsteryId = useConfiguratorStore((s) => s.upholsteryId)
  const setDimensions = useConfiguratorStore((s) => s.setDimensions)

  const size = SIZE_OPTIONS.find((s) => s.id === sizeId)
  const arm = ARM_OPTIONS.find((a) => a.id === armId)
  const back = BACK_OPTIONS.find((b) => b.id === backId)
  const leg = LEG_OPTIONS.find((l) => l.id === legId)
  const wood = WOOD_OPTIONS.find((w) => w.id === woodId)
  const upholstery = UPHOLSTERY_OPTIONS.find((u) => u.id === upholsteryId)

  // Rebuilding on part changes (not material changes) mirrors how a real
  // socket system would swap a .glb subtree only for the slot that changed.
  const root = useMemo(
    () =>
      buildSofaAssembly({
        seatCount: size.seatModules,
        armStyle: arm.style,
        backHeightCm: back.heightCm,
        legStyle: leg.style,
      }),
    [size.seatModules, arm.style, back.heightCm, leg.style],
  )

  useEffect(() => {
    applyMaterials(root, { wood, upholstery })
  }, [root, wood, upholstery])

  useEffect(() => {
    setDimensions(root.userData.dimensions)
  }, [root, setDimensions])

  return <primitive object={root} />
}
