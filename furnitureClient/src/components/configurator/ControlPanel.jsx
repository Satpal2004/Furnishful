import CategorySection from './CategorySection.jsx'
import SwatchSection from './SwatchSection.jsx'
import { useConfiguratorStore } from '../../store/configuratorStore.js'
import {
  SIZE_OPTIONS, ARM_OPTIONS, BACK_OPTIONS, LEG_OPTIONS,
  WOOD_OPTIONS, UPHOLSTERY_OPTIONS,
} from '../../data/demoData.js'
import { validateConfiguration } from '../../utils/validateConfiguration.js'

export default function ControlPanel() {
  const sizeId = useConfiguratorStore((s) => s.sizeId)
  const armId = useConfiguratorStore((s) => s.armId)
  const backId = useConfiguratorStore((s) => s.backId)
  const legId = useConfiguratorStore((s) => s.legId)
  const woodId = useConfiguratorStore((s) => s.woodId)
  const upholsteryId = useConfiguratorStore((s) => s.upholsteryId)
  const { setSize, setArm, setBack, setLeg, setWood, setUpholstery } = useConfiguratorStore()

  const { valid, errors } = validateConfiguration({ sizeId, armId, backId, legId, woodId, upholsteryId })

  return (
    <div
      data-lenis-prevent="true"
      className="h-full space-y-8 overflow-y-auto px-6 py-6"
    >
      <CategorySection title="Size" options={SIZE_OPTIONS} selectedId={sizeId} onSelect={setSize} />
      <CategorySection title="Arms" options={ARM_OPTIONS} selectedId={armId} onSelect={setArm} />
      <CategorySection title="Back" options={BACK_OPTIONS} selectedId={backId} onSelect={setBack} />
      <CategorySection title="Legs" options={LEG_OPTIONS} selectedId={legId} onSelect={setLeg} />
      <SwatchSection title="Wood" options={WOOD_OPTIONS} selectedId={woodId} onSelect={setWood} />
      <SwatchSection
        title="Upholstery"
        options={UPHOLSTERY_OPTIONS}
        selectedId={upholsteryId}
        onSelect={setUpholstery}
      />

      {!valid && (
        <div className="space-y-1 border border-red-700/30 bg-red-700/5 px-4 py-3 text-xs text-red-800">
          {errors.map((e) => (
            <p key={e}>{e}</p>
          ))}
        </div>
      )}
    </div>
  )
}
