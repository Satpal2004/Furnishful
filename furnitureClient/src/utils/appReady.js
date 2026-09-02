/*
  Tiny pub/sub so any component (Hero, later sections, etc.) can
  gate its entrance animation behind "the loader has fully finished
  sliding up" without prop-drilling through the route tree or
  reaching for a React context (which would re-render every
  subscriber whenever it changes).

  App.jsx calls markAppReady() exactly once, from the Loader's
  onComplete callback — i.e. the instant the slide-up exit
  animation actually finishes.

  Any component calls onAppReady(callback):
    - if the app is already ready (e.g. this component mounted
      AFTER the loader had already finished — say, after a client
      side route change), the callback fires immediately.
    - otherwise it's queued and fires the moment markAppReady() runs.

  Usage in a component:

    useEffect(() => {
      const unsubscribe = onAppReady(() => {
        // play your gsap timeline here
      });
      return unsubscribe;
    }, []);
*/

let ready = false;
const listeners = new Set();

export const markAppReady = () => {
  if (ready) return;
  ready = true;
  listeners.forEach((callback) => callback());
  listeners.clear();
};

export const onAppReady = (callback) => {
  if (ready) {
    callback();
    return () => {};
  }

  listeners.add(callback);
  return () => listeners.delete(callback);
};

export const isAppReady = () => ready;