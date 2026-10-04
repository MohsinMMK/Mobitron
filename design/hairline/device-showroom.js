/** @typedef {{ stage: HTMLElement, svg: SVGSVGElement, read: { textContent: string }, ambient?: boolean }} FigureHost */
/** @typedef {[number, number]} Point */
const { Cam, fit, proj, facing, rings, prism, solid, put, mk, poly, ringAt, rrect,
  seg, pointer, register, disposer, tween, tset, tval, tdone, reducedMotion } = HL;

/** A laptop, tablet and phone on a rounded display plinth; hover lifts one. */
/** @param {FigureHost} host @param {number} value */
function mount({ stage, svg, read, ambient=false }, value) {
  const bag = disposer();
  let stagger = value;
  const camera = Cam(45, 0.5, 1.55);
  fit(camera, [[-70,-57,0],[70,57,8],[-55,-55,63],[48,43,38]], 200, 166);
  const project = proj(camera), front = facing(camera);
  const group = mk("g", {}, svg);
  const [base, baseCrease] = rings(-70,-57,70,57,7,1.7);
  put(solid(group), prism(project,front,base,baseCrease,0,8));

  const specs = [
    { name: "laptop", x0:-55,y0:-40,x1:-3,y1:0,z:12,r:3 },
    { name: "tablet", x0:17,y0:-22,x1:49,y1:24,z:14,r:4 },
    { name: "phone", x0:-26,y0:15,x1:-4,y1:53,z:17,r:4 },
  ];
  const devices = specs.map((spec) => {
    const root = mk("g", {}, group);
    const body = solid(root);
    const screen = mk("path", { class:"lo" }, root);
    const details = mk("path", { class:"nf lo" }, root);
    const lid = spec.name === "laptop" ? mk("path", { class:"sil" }, root) : null;
    const lidScreen = lid ? mk("path", { class:"lo" }, root) : null;
    return { ...spec, body, screen, details, lid, lidScreen, lift:tween(0), last:NaN };
  });
  if (new URLSearchParams(location.search).get("devices")==="external") {
    devices[0].body.g.parentElement.remove();
    devices[2].body.g.parentElement.remove();
  }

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
    if (device.lid) {
      /** @param {number} x @param {number} y */
      const lidPoint = (x,y) => project(x,y0-y*0.42,height+3+y*0.91);
      device.lid.setAttribute("d",poly(rrect(x0,0,x1,37,3,8).map((/** @type {{u:number,v:number}} */ q)=>lidPoint(q.u,q.v))));
      device.lidScreen.setAttribute("d",poly(rrect(x0+3,3,x1-3,34,1.5,6).map((/** @type {{u:number,v:number}} */ q)=>lidPoint(q.u,q.v))));
      let keys = "";
      for (let row=0;row<3;row++) for (let col=0;col<6;col++) {
        keys += poly(ringAt(project,rrect(x0+6+col*6.8,y0+5+row*5.7,x0+10+col*6.8,y0+8+row*5.7,0.7,4),height+2.3));
      }
      keys += poly(ringAt(project,rrect(x0+19,y1-12,x1-19,y1-5,1,4),height+2.3));
      device.details.setAttribute("d",keys);
    } else {
      device.details.setAttribute("d",seg(project((x0+x1)/2-2,y0+2,height+2.3),project((x0+x1)/2+2,y0+2,height+2.3)));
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
      device.lid?.classList.toggle("hi",index===next);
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
  name:"device-showroom",
  means:"A laptop, tablet and phone on a display plinth: the device under the pointer lifts, and its neighbours follow gently.",
  rules:[1,2,5,8,9],
  range:[20,40,60],
  mount,
});
