/** @typedef {{ stage: HTMLElement, svg: SVGSVGElement, read: { textContent: string }, ambient?:boolean }} FigureHost */
/** @typedef {[number, number]} Point */
const { Cam, fit, proj, facing, rings, prism, solid, put, mk, poly, ringAt, rrect,
  seg, clamp, pointer, register, disposer, spring, stepS, reducedMotion } = HL;

/** A phone on a workbench, above a drawer holding a driver and tweezers. */
/** @param {FigureHost} host @param {number} value */
function mount({ stage,svg,read,ambient=false },value) {
  const bag=disposer();
  let reach=value, selected=false, position=0.5, last=NaN;
  const camera=Cam(45,0.5,1.65);
  fit(camera,[[-66,-49,0],[66,72,30],[-66,72,0],[66,-49,35]],200,166);
  const project=proj(camera),front=facing(camera);
  const group=mk("g",{},svg);
  const drawer=solid(group);
  const inset=mk("path",{ class:"lo" },group);
  const driver=solid(group);
  const shaft=mk("path",{ class:"nf" },group);
  const tweezers=mk("path",{ class:"nf" },group);
  const handle=mk("path",{ class:"nf lo" },group);
  const [benchRing,benchCrease]=rings(-66,-49,66,21,6,1.5);
  put(solid(group),prism(project,front,benchRing,benchCrease,8,19));
  const [phoneRing,phoneCrease]=rings(-22,-33,4,12,4,1);
  const phone=solid(group);
  put(phone,prism(project,front,phoneRing,phoneCrease,21,24));
  mk("path",{ d:poly(ringAt(project,rrect(-19,-28,1,8,2,6),24.2)),class:"lo" },group);
  mk("path",{ d:seg(project(-12,-31,24.3),project(-6,-31,24.3)),class:"nf lo" },group);
  const [glassRing,glassCrease]=rings(17,-24,43,19,4,0.8);
  put(solid(group),prism(project,front,glassRing,glassCrease,20,21));
  // The React hero supplies the package Phone; standalone and tab figures retain their phone.
  if (new URLSearchParams(location.search).get("phone")==="external") {
    Array.from(group.children).slice(-4).forEach((element)=>element.remove());
  }
  const travel=spring(8);

  /** @param {number} extension */
  function draw(extension) {
    if (last===extension) return;
    last=extension;
    const [ring,crease]=rings(-49,-25+extension,49,40+extension,4,1);
    put(drawer,prism(project,front,ring,crease,1,6));
    inset.setAttribute("d",poly(ringAt(project,rrect(-43,-19+extension,43,34+extension,2,6),6.1)));
    const [grip,gripCrease]=rings(-31,13+extension,-23,27+extension,2.5,0.7);
    put(driver,prism(project,front,grip,gripCrease,6.3,9));
    shaft.setAttribute("d",seg(project(-27,27+extension,8),project(-27,36+extension,8)));
    const jaw=rrect(0,11+extension,4,31+extension,1.4,6);
    const secondJaw=rrect(6,11+extension,10,31+extension,1.4,6);
    tweezers.setAttribute("d",poly(ringAt(project,jaw,7))+poly(ringAt(project,secondJaw,7))+seg(project(2,12+extension,7),project(8,12+extension,7)));
    handle.setAttribute("d",poly(rrect(-12,1.5,12,4.5,1.5,6).map((/** @type {{u:number,v:number}} */ q)=>project(q.u,40+extension,q.v))));
  }
  let interacting=false, ambientElapsed=0, highlighted=false;
  /** @param {boolean} open */
  function highlight(open) {
    if (open===highlighted) return;
    highlighted=open;
    drawer.sil.classList.toggle("hi",open);
    phone.sil.classList.toggle("hi",!open);
    read.textContent=open ? "tools" : "rest";
  }
  const clock=register(stage,(/** @type {number} */ delta)=> {
    const automatic=ambient && !reducedMotion() && !interacting && !stage.matches(":focus");
    if (automatic) {
      ambientElapsed+=delta;
      const amount=0.5-0.5*Math.cos(ambientElapsed*Math.PI/4);
      travel.t=8+reach*amount;
      highlight(amount>0.12);
    }
    const moving=stepS(travel,delta);
    draw(travel.x);
    return moving || automatic;
  });
  bag.add(clock.unregister);
  /** @param {Point | null} point */
  function answer(point) {
    interacting=point!==null;
    ambientElapsed=0;
    const inside=point!==null && point[0]>75 && point[0]<325 && point[1]>65 && point[1]<265;
    selected=inside;
    if (inside) position=clamp((point[0]-75)/250,0,1);
    travel.t=inside ? 8+position*reach : 8;
    highlight(inside);
    clock.wake();
  }
  draw(8); phone.sil.classList.add("hi"); read.textContent="rest";
  bag.add(pointer(stage,{ move:answer,leave:()=>answer(null) }));
  bag.add(()=>svg.replaceChildren());
  return {
    set:(/** @type {number} */ next)=> { reach=next; if (selected) { travel.t=8+reach*position; clock.wake(); } },
    destroy:bag.dispose,
  };
}

hairline({
  name:"repair-bench",
  means:"A phone on a repair bench: moving across slides its drawer open to reveal the precision tools underneath.",
  rules:[1,3,4,6,8],
  range:[16,24,32],
  mount,
});
