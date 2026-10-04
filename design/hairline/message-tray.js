/** @typedef {{ stage: HTMLElement, svg: SVGSVGElement, read: { textContent: string }, ambient?: boolean }} FigureHost */
/** @typedef {[number, number]} Point */
const { Cam, fit, proj, facing, rings, prism, solid, put, mk, poly, ringAt, rrect,
  seg, pointer, register, disposer, tween, tset, tval, tdone, reducedMotion } = HL;

/** A phone beside two messages in a shallow tray; hover lifts the selected item. */
/** @param {FigureHost} host @param {number} value */
function mount({ stage, svg, read, ambient=false }, value) {
  const bag = disposer();
  let stagger = value;
  const camera = Cam(45, 0.5, 1.7);
  fit(camera, [[-70,-57,0],[70,57,8],[-53,-28,38],[52,37,40]], 200, 166);
  const project = proj(camera), front = facing(camera);
  const group = mk("g", {}, svg);
  const [base, baseCrease] = rings(-70,-57,70,57,7,1.7);
  put(solid(group), prism(project,front,base,baseCrease,0,8));

  const [tray, trayCrease] = rings(0,-38,57,43,5,1.8);
  put(solid(group),prism(project,front,tray,trayCrease,8,12));
  const specs = [
    { name: "phone", x0:-53,y0:-28,x1:-22,y1:30,z:14,r:4 },
    { name: "message", x0:6,y0:-31,x1:50,y1:-1,z:16,r:2 },
    { name: "reply", x0:8,y0:7,x1:52,y1:37,z:19,r:2 },
  ];
  const devices = specs.map((spec) => {
    const root = mk("g", {}, group);
    const body = solid(root);
    const screen = mk("path", { class:"lo" }, root);
    const details = mk("path", { class:"nf lo" }, root);
    return { ...spec, body, screen, details, lift:tween(0), last:NaN };
  });

  /** @param {number} index @param {number} lift */
  function draw(index, lift) {
    const device = devices[index];
    if (device.last === lift) return;
    device.last = lift;
    const { x0,y0,x1,y1,r,z } = device;
    const height = z + lift;
    const [ring, crease] = rings(x0,y0,x1,y1,r,1);
    put(device.body,prism(project,front,ring,crease,height,height+2));
    device.screen.setAttribute("d",poly(ringAt(project,rrect(x0+3,y0+4,x1-3,y1-4,2,6),height+2.1)));
    if (device.name === "phone") {
      device.details.setAttribute("d",seg(project((x0+x1)/2-3,y0+2,height+2.3),project((x0+x1)/2+3,y0+2,height+2.3)));
    } else {
      // The folded flap identifies each envelope without words or iconography.
      device.screen.setAttribute("d", "");
      device.details.setAttribute("d",seg(project(x0+2,y0+2,height+2.2),project((x0+x1)/2,y0+16,height+2.2))+
        seg(project((x0+x1)/2,y0+16,height+2.2),project(x1-2,y0+2,height+2.2)));
    }
  }

  let active = -1;
  const centers = devices.map((device)=>project((device.x0+device.x1)/2,(device.y0+device.y1)/2,device.z+2));
  /** @param {Point} point */
  function hit([x,y]) {
    let selected = -1, nearest = 42;
    centers.forEach((/** @type {Point} */ center, /** @type {number} */ index)=> {
      const distance = Math.hypot(x-center[0],y-center[1]);
      if (distance < nearest) { nearest=distance; selected=index; }
    });
    return selected;
  }
  let interacting=false, ambientElapsed=0, ambientPhase=-1;
  const clock = register(stage, (/** @type {number} */ delta, /** @type {number} */ now)=> {
    const automatic=ambient && !reducedMotion() && !interacting && !stage.matches(":focus");
    if (automatic) {
      ambientElapsed+=delta;
      const phase=Math.floor(ambientElapsed/3.2)%6;
      if (phase!==ambientPhase) {
        ambientPhase=phase;
        select(phase%2===0 ? -1 : (phase-1)/2);
      }
    }
    let moving=false;
    devices.forEach((device,index)=> { draw(index,tval(device.lift,now)); moving ||= !tdone(device.lift,now); });
    return moving || automatic;
  });
  bag.add(clock.unregister);
  /** @param {number} next */
  function select(next) {
    if (next===active) return;
    const origin = next < 0 ? active : next;
    active=next;
    devices.forEach((device,index)=> {
      tset(device.lift,next < 0 ? 0 : index===next ? 16 : 3,performance.now(),Math.abs(index-origin)*stagger);
      device.body.sil.classList.toggle("hi",index===(next < 0 ? 2 : next));
    });
    read.textContent=next < 0 ? "rest" : devices[next].name;
    clock.wake();
  }
  devices.forEach((device,index)=> { draw(index,0); device.body.sil.classList.toggle("hi",index===2); });
  read.textContent="rest";
  /** @param {Point | null} point */
  function respond(point) {
    interacting=point!==null;
    ambientElapsed=0; ambientPhase=-1;
    select(point===null ? -1 : hit(point));
    clock.wake();
  }
  bag.add(pointer(stage,{move:respond,leave:()=>respond(null)}));
  bag.add(()=>svg.replaceChildren());
  return { set:(/** @type {number} */ next)=> { stagger=next; }, destroy:bag.dispose };
}

hairline({
  name:"message-tray",
  means:"A phone and two envelopes in a message tray: the item under the pointer lifts, and its neighbours follow gently.",
  rules:[1,2,5,8,9],
  range:[20,40,60],
  mount,
});
