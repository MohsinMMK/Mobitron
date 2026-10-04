/** @typedef {{ stage:HTMLElement, svg:SVGSVGElement, read:{textContent:string}, ambient?:boolean }} FigureHost */
/** @typedef {[number,number]} Point */
const { Cam, fit, proj, facing, rings, prism, solid, put, mk, poly, ringAt,
  rrect, seg, pointer, register, disposer, tween, tset, tval, tdone, reducedMotion } = HL;

/** One workbench, with a device station, repair tray and fitted equipment case. */
/** @param {FigureHost} host @param {number} value */
function mount({stage,svg,read,ambient=false},value) {
  const bag=disposer();
  let stagger=value;
  const camera=Cam(45,0.5,1.5);
  fit(camera,[[-72,-64,0],[72,64,8],[-59,-63,71],[62,7,61]],200,166);
  const project=proj(camera), front=facing(camera);
  const root=mk("g",{},svg);
  const [platform,inset]=rings(-72,-64,72,64,7,1.7);
  put(solid(root),prism(project,front,platform,inset,0,8));
  const specs=[
    {name:"devices",x0:-61,y0:-48,x1:-7,y1:1,z:11},
    {name:"kit",x0:19,y0:-39,x1:61,y1:7,z:13},
    {name:"tools",x0:-33,y0:17,x1:20,y1:51,z:10},
  ];
  const zones=specs.map((spec)=> {
    const group=mk("g",{},root);
    const lid=spec.name!=="tools" ? mk("path",{class:"sil"},group) : null;
    const lidInset=lid ? mk("path",{class:"lo"},group) : null;
    const tray=solid(group);
    const detail=mk("path",{class:"nf lo"},group);
    const objects=Array.from({length:spec.name==="devices" ? 1 : 3},()=>solid(group));
    const markings=mk("path",{class:"nf lo"},group);
    return {...spec,lid,lidInset,tray,detail,objects,markings,lift:tween(0),last:NaN};
  });
  if (new URLSearchParams(location.search).get("devices")==="external") zones[0].tray.g.parentElement.remove();

  /** @param {ReturnType<typeof solid>} body @param {number[]} bounds @param {number} bottom @param {number} top @param {number} radius */
  function block(body,bounds,bottom,top,radius=2) {
    const [x0,y0,x1,y1]=bounds;
    const [ring,crease]=rings(x0,y0,x1,y1,radius,0.7);
    put(body,prism(project,front,ring,crease,bottom,top));
  }
  /** @param {number} index @param {number} lift */
  function draw(index,lift) {
    const zone=zones[index];
    if (zone.last===lift) return;
    zone.last=lift;
    const {x0,y0,x1,y1}=zone, height=zone.z+lift;
    block(zone.tray,[x0,y0,x1,y1],height,height+3,4);
    if (zone.lid) {
      const lidHeight=index===0 ? 36 : 39;
      /** @param {{u:number,v:number}} point */
      const lidPoint=(point)=>project(point.u,y0-point.v*0.42,height+3+point.v*0.91);
      zone.lid.setAttribute("d",poly(rrect(x0,0,x1,lidHeight,3,8).map(lidPoint)));
      zone.lidInset.setAttribute("d",poly(rrect(x0+3,3,x1-3,lidHeight-3,2,8).map(lidPoint)));
    }
    if (index===0) {
      let keyboard="";
      for (let row=0;row<3;row++) for (let column=0;column<6;column++) {
        keyboard+=poly(ringAt(project,rrect(x0+5+column*7,y0+6+row*6,x0+9+column*7,y0+9+row*6,0.7,4),height+3.1));
      }
      keyboard+=poly(ringAt(project,rrect(x0+20,y1-15,x1-20,y1-6,1.5,6),height+3.1));
      zone.detail.setAttribute("d",keyboard);
      block(zone.objects[0],[-57,8,-38,38],height+1,height+3,3);
      zone.markings.setAttribute("d",poly(ringAt(project,rrect(-54,12,-41,34,1.5,6),height+3.1)));
    } else if (index===1) {
      block(zone.objects[0],[25,-32,43,-6],height+3,height+5,2.5);
      block(zone.objects[1],[47,-30,56,-9],height+3,height+5,2);
      block(zone.objects[2],[27,-1,49,3],height+3,height+5,1.5);
      zone.detail.setAttribute("d",poly(ringAt(project,rrect(31,y1,49,y1+5,1.5,6),height+1)));
      zone.markings.setAttribute("d",poly(ringAt(project,rrect(28,-29,40,-9,1,6),height+5.1))+
        poly(ringAt(project,rrect(49,-27,54,-12,0.7,4),height+5.1)));
    } else {
      block(zone.objects[0],[-26,23,-17,36],height+3,height+6,3);
      block(zone.objects[1],[-24,36,-20,45],height+3,height+5,1);
      block(zone.objects[2],[-9,22,13,42],height+3,height+4,2.5);
      zone.detail.setAttribute("d",seg(project(-21.5,24,height+6.1),project(-21.5,32,height+6.1)));
      zone.markings.setAttribute("d",poly(ringAt(project,rrect(-6,25,10,39,1.5,6),height+4.1)));
    }
  }
  let active=-1;
  const centers=zones.map((zone)=>project((zone.x0+zone.x1)/2,(zone.y0+zone.y1)/2,zone.z+3));
  /** @param {Point} point */
  function hit([x,y]) {
    let selected=-1,nearest=48;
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
    zones.forEach((zone,index)=> {draw(index,tval(zone.lift,now));moving ||= !tdone(zone.lift,now);});
    return moving || automatic;
  });
  bag.add(clock.unregister);
  /** @param {number} next */
  function select(next) {
    if (next===active) return;
    const origin=next<0 ? active : next;
    active=next;
    zones.forEach((zone,index)=> {
      tset(zone.lift,next<0 ? 0 : index===next ? 15 : 2,performance.now(),Math.abs(index-origin)*stagger);
      zone.tray.sil.classList.toggle("hi",index===(next<0 ? 0 : next));
    });
    read.textContent=next<0 ? "rest" : zones[next].name;
    clock.wake();
  }
  zones.forEach((zone,index)=> {draw(index,0);zone.tray.sil.classList.toggle("hi",index===0);});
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
  return {set:(/** @type {number} */ next)=> {stagger=next;},destroy:bag.dispose};
}
hairline({
  name:"connected-workbench",
  means:"Devices, repair tools and a fitted business kit share one workbench: the area under the pointer rises into focus.",
  rules:[1,2,4,5,7,8,9],
  range:[20,40,60],
  mount,
});
