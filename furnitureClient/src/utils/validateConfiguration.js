import { COMPATIBILITY_RULES } from '../data/demoData.js'

// Rule-driven validation, not a wall of if-statements — matches the
// "compatibility engine" pattern in the roadmap. Add more entries to
// COMPATIBILITY_RULES in demoData.js as the real catalogue grows; this
// function doesn't need to change.
export function validateConfiguration(selection) {
  const errors = []

  for (const rule of COMPATIBILITY_RULES) {
    if (selection.backId === rule.backId && !rule.allowedArmIds.includes(selection.armId)) {
      errors.push(rule.description)
    }
  }

  return { valid: errors.length === 0, errors }
}
