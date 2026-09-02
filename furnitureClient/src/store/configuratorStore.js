import { create } from 'zustand'
import {
  SIZE_OPTIONS, ARM_OPTIONS, BACK_OPTIONS, LEG_OPTIONS,
  WOOD_OPTIONS, UPHOLSTERY_OPTIONS,
} from '../data/demoData.js'

const DEFAULTS = {
  sizeId: SIZE_OPTIONS[1].id, // 3-seater
  armId: ARM_OPTIONS[0].id,
  backId: BACK_OPTIONS[1].id,
  legId: LEG_OPTIONS[0].id,
  woodId: WOOD_OPTIONS[0].id,
  upholsteryId: UPHOLSTERY_OPTIONS[0].id,
}

const STORAGE_KEY = 'furnitureConfigurator.savedDesigns'

function loadSavedDesigns() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persistSavedDesigns(designs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(designs))
  } catch {
    // Ignore quota errors in this demo — a production build should surface
    // this (and probably persist to the backend instead of localStorage).
  }
}

export const useConfiguratorStore = create((set, get) => ({
  ...DEFAULTS,
  dimensions: null, // populated by FurnitureScene once geometry is built
  savedDesigns: loadSavedDesigns(),

  setSize: (sizeId) => set({ sizeId }),
  setArm: (armId) => set({ armId }),
  setBack: (backId) => set({ backId }),
  setLeg: (legId) => set({ legId }),
  setWood: (woodId) => set({ woodId }),
  setUpholstery: (upholsteryId) => set({ upholsteryId }),
  setDimensions: (dimensions) => set({ dimensions }),

  resetToDefault: () => set({ ...DEFAULTS }),

  getSelection: () => {
    const s = get()
    return {
      sizeId: s.sizeId,
      armId: s.armId,
      backId: s.backId,
      legId: s.legId,
      woodId: s.woodId,
      upholsteryId: s.upholsteryId,
    }
  },

  saveDesign: (name) => {
    const s = get()
    const design = {
      id: `design-${Date.now()}`,
      name: name || 'My Sofa Design',
      createdAt: new Date().toISOString(),
      selection: s.getSelection(),
    }
    const designs = [design, ...s.savedDesigns]
    persistSavedDesigns(designs)
    set({ savedDesigns: designs })
    return design
  },

  loadDesign: (id) => {
    const design = get().savedDesigns.find((d) => d.id === id)
    if (design) set({ ...design.selection })
  },

  deleteDesign: (id) => {
    const designs = get().savedDesigns.filter((d) => d.id !== id)
    persistSavedDesigns(designs)
    set({ savedDesigns: designs })
  },

  importSelection: (selection) => set({ ...selection }),
}))
