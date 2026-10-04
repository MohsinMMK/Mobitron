/** @typedef {{ stage: HTMLElement, svg: SVGSVGElement, read: { textContent: string }, ambient?: boolean }} FigureHost */
/** @typedef {[number, number]} Point */
const { Cam, fit, proj, facing, rings, prism, solid, put, mk, poly, open, ringAt, rrect,
  seg, pointer, register, disposer, tween, tset, tval, tdone, reducedMotion } = HL;

/** A latched equipment case with an open lid and three fitted devices. */
/** @param {FigureHost} host @param {number} value */
function mount({ stage,svg,read,ambient=false },value) {
  const bag=disposer();
  let stagger=value,active=-1;
  const camera=Cam(45,0.5,1.6);
  fit(camera,[[-66,-70,76],[66,46,0],[-66,46,0],[66,-70,76]],200,166);
  const project=proj(camera),front=facing(camera);
  const group=mk("g",{},svg);
  /** @param {number} x @param {number} y */
  const lidPoint=(x,y)=>project(x,-44-y*0.44,17+y*0.9);
  mk("path",{ d:poly(rrect(-66,0,66,76,7,10).map((/** @type {{u:number,v:number}} */ q)=>lidPoint(q.u,q.v))),class:"sil" },group);
  mk("path",{ d:poly(rrect(-60,6,60,70,4,8).map((/** @type {{u:number,v:number}} */ q)=>lidPoint(q.u,q.v))),class:"lo" },group);
  const [caseRing,caseCrease]=rings(-66,-44,66,46,7,2);
  put(solid(group),prism(project,front,caseRing,caseCrease,0,16));
  mk("path",{ d:poly(ringAt(project,rrect(-60,-38,60,40,4,8),16.1)),class:"lo" },group);
  const specs=[
    { name:"tablet",x0:-49,y0:-24,x1:-15,y1:25,z:17,r:4 },
    { name:"phone",x0:-5,y0:-7,x1:17,y1:32,z:18,r:4 },
    { name:"router",x0:25,y0:-22,x1:50,y1:5,z:17,r:3 },
  ];
  const devices=specs.map((spec)=> {
    const root=mk("g",{},group);
    const body=solid(root),screen=mk("path",{ class:"lo" },root),details=mk("path",{ class:"nf lo" },root);
    return { ...spec,body,screen,details,lift:tween(0),last:NaN };
  });
  // Front rim hides what belongs behind it, and hardware identifies a carrying case.
  const rim=rrect(-66,38,66,46,3,6);
  mk("path",{ d:poly(ringAt(project,rim,17)),class:"sil" },group);
  mk("path",{ d:poly(rrect(-18,4,18,11,3,8).map((/** @type {{u:number,v:number}} */ q)=>project(q.u,46,q.v))),class:"nf" },group);
  for (const x of [-43,43]) mk("path",{ d:poly(rrect(x-4,10,x+4,18,1.5,6).map((/** @type {{u:number,v:number}} */ q)=>project(q.u,46,q.v))),class:"nf lo" },group);

  /** @param {number} index @param {number} lift */
  function draw(index,lift) {
    const device=devices[index];
    if (device.last===lift) return;
    device.last=lift;
    const { x0,y0,x1,y1,z,r }=device,height=z+lift;
    const [ring,crease]=rings(x0,y0,x1,y1,r,1);
    put(device.body,prism(project,front,ring,crease,height,height+3));
    if (device.name==="router") {
      device.screen.setAttribute("d",seg(project(x0+5,y0+7,height+3.2),project(x1-5,y0+7,height+3.2)));
      device.details.setAttribute("d",open([project(x0+4,y0+4,height+3),project(x0+4,y0+4,height+24)])+open([project(x1-4,y0+4,height+3),project(x1-4,y0+4,height+24)]));
    } else {
      device.screen.setAttribute("d",poly(ringAt(project,rrect(x0+3,y0+4,x1-3,y1-4,2,6),height+3.1)));
      device.details.setAttribute("d",seg(project((x0+x1)/2-2,y0+2,height+3.2),project((x0+x1)/2+2,y0+2,height+3.2)));
    }
  }
  const centers=devices.map((device)=>project((device.x0+device.x1)/2,(device.y0+device.y1)/2,device.z+3));
  /** @param {Point} point */
  function hit([x,y]) {
    let selected=-1,nearest=35;
    centers.forEach((/** @type {Point} */ center,/** @type {number} */ index)=> {
      const distance=Math.hypot(x-center[0],y-center[1]);
      if (distance<nearest) { nearest=distance; selected=index; }
    });
    return selected;
  }
  let interacting=false, ambientElapsed=0, ambientPhase=-1;
  const clock=register(stage,(/** @type {number} */ delta,/** @type {number} */ now)=> {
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
    const origin=next<0 ? active : next;
    active=next;
    devices.forEach((device,index)=> {
      tset(device.lift,next<0 ? 0 : index===next ? 18 : 2,performance.now(),Math.abs(index-origin)*stagger);
      device.body.sil.classList.toggle("hi",index===(next<0 ? 0 : next));
    });
    read.textContent=next<0 ? "rest" : devices[next].name;
    clock.wake();
  }
  devices.forEach((device,index)=> { draw(index,0); device.body.sil.classList.toggle("hi",index===0); });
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
  name:"business-kit",
  means:"An open equipment case with a tablet, phone and router: the device under the pointer lifts from its fitted compartment.",
  rules:[1,2,5,6,8],
  range:[20,40,60],
  mount,
});
