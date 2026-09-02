// Shared ref holder for the Lenis smooth-scroll instance.
// Imported wherever we need to access / control Lenis from outside the
// component that creates it (SmoothedLayout in App.jsx).
export const lenisRef = { current: null }
