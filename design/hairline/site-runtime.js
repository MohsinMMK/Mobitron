// The public host can sleep its figure without changing the upstream kernel.
(() => {
  /** @typedef {(delta:number, now:number)=>boolean} FigureTick */
  const register = HL.register;
  /** @type {Set<()=>void>} */
  const wakeFunctions = new Set();
  let parentActive = window.parent === window;
  let active = parentActive && !document.hidden;

  HL = {
    ...HL,
    /** @param {HTMLElement} stage @param {FigureTick} tick */
    register(stage, tick) {
      const clock = register(stage, (/** @type {number} */ delta, /** @type {number} */ now) =>
        active ? tick(delta, now) : false,
      );
      wakeFunctions.add(clock.wake);
      return {
        wake: () => { if (active) clock.wake(); },
        unregister: () => {
          wakeFunctions.delete(clock.wake);
          clock.unregister();
        },
      };
    },
  };

  function updateActivity() {
    const nextActivity = parentActive && !document.hidden;
    if (active === nextActivity) return;
    active = nextActivity;
    if (active) wakeFunctions.forEach((wake) => wake());
  }

  window.addEventListener("message", (/** @type {MessageEvent<unknown>} */ event) => {
    if (event.source !== window.parent || event.data === null || typeof event.data !== "object") return;
    if (!("type" in event.data) || event.data.type !== "mobitron:figure-activity") return;
    if (!("active" in event.data) || typeof event.data.active !== "boolean") return;
    parentActive = event.data.active;
    updateActivity();
  });
  document.addEventListener("visibilitychange", updateActivity);
  if (window.parent !== window) window.parent.postMessage({ type: "mobitron:figure-ready" }, "*");
})();
