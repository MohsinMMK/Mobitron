/** @typedef {{stage:HTMLElement,svg:SVGSVGElement,read:{textContent:string},ambient?:boolean}} FigureHost */
/** @typedef {[number,number]} Point */
const {Cam,fit,proj,facing,rings,prism,solid,put,mk,poly,open,hull,ringAt,rrect,seg,
  clamp,rad,pointer,register,disposer,spring,stepS,reducedMotion}=HL;

/** An equipment case closes, travels into its carton, and rolls along the same belt. */
/** @param {FigureHost} host @param {number} value */
function mount({stage,svg,read,ambient=false},value) {
  const bag=disposer();
  let openAngle=value, interacting=false, elapsed=0, last="";
  const camera=Cam(45,.5,1.18);
  fit(camera,[[-135,-55,0],[135,55,0],[-110,-55,77],[122,55,62]],200,170);
  const P=proj(camera), front=facing(camera), root=mk("g",{},svg);
  /** @param {SVGElement} parent */
  const shape=parent=>solid(parent);
  /** @param {ReturnType<typeof solid>} item @param {number[]} bounds @param {number} bottom @param {number} top @param {number} radius */
  function block(item,bounds,bottom,top,radius=2) {
    const [ring,inset]=rings(bounds[0],bounds[1],bounds[2],bounds[3],radius,.6);
    put(item,prism(P,front,ring,inset,bottom,top));
  }
  // Both packing station and dispatch lane are the same continuous support plane.
  for(const x of [-104,95]) block(shape(root),[x-5,-27,x+5,27],0,10,2);
  block(shape(root),[-135,-38,135,38],8,14,6);
  const slats=mk("path",{class:"nf lo"},root);
  const rear=mk("g",{},root), cartonFloor=shape(rear), backWall=shape(rear), sideWall=shape(rear);
  const equipment=mk("g",{},root), caseBody=shape(equipment);
  const caseInner=mk("path",{class:"lo"},equipment), devices=mk("g",{},equipment);
  const tablet=shape(devices),phone=shape(devices),charger=shape(devices);
  const screens=mk("path",{class:"nf lo"},devices);
  const lidGroup=mk("g",{},equipment), lid=shape(lidGroup), lidInset=mk("path",{class:"lo"},lidGroup);
  const hardware=mk("path",{class:"nf lo"},equipment);
  const near=mk("g",{},root), frontWall=shape(near), rightWall=shape(near);
  const flaps=Array.from({length:4},()=>mk("path",{class:"sil"},near));
  const seam=mk("path",{class:"nf lo"},near);
  const progress=spring(0);
  /** @param {number} amount @param {number} start @param {number} end */
  const segment=(amount,start,end)=>clamp((amount-start)/(end-start),0,1);
  /** @param {number} fraction */
  const ease=fraction=>fraction*fraction*(3-2*fraction);

  /** @param {number} amount */
  function draw(amount) {
    const signature=[amount,openAngle].join();
    if(signature===last) return;
    last=signature;
    const close=ease(segment(amount,0,.23)), transfer=ease(segment(amount,.32,.48));
    const raise=ease(segment(amount,.23,.32)), lower=ease(segment(amount,.48,.56));
    const seal=ease(segment(amount,.57,.8)), dispatch=ease(segment(amount,.82,1));
    const boxX=14+dispatch*76, caseX=-84+transfer*98+dispatch*76;
    // Lift clear of the open flaps before travelling; lower only over the carton opening.
    const caseZ=14+lower*2+48*(raise-lower);
    let belt="";
    for(let index=0;index<23;index++) {
      const x=-127+index*11+(dispatch*76)%11;
      if(x<129) belt+=seg(P(x,-32,14.1),P(x,32,14.1));
    }
    slats.setAttribute("d",belt);
    block(cartonFloor,[boxX-33,-28,boxX+33,28],14,16,2);
    block(backWall,[boxX-33,-28,boxX+33,-26.5],16,42,1);
    block(sideWall,[boxX-33,-27,boxX-31.5,27],16,42,.7);
    block(caseBody,[caseX-27,-21,caseX+27,21],caseZ,caseZ+6,3.5);
    caseInner.setAttribute("d",poly(ringAt(P,rrect(caseX-23,-17,caseX+23,17,2,6),caseZ+6.1)));
    block(tablet,[caseX-20,-14,caseX-3,14],caseZ+6,caseZ+7.5,2);
    block(phone,[caseX+2,-11,caseX+12,12],caseZ+6,caseZ+7.5,1.8);
    block(charger,[caseX+15,-8,caseX+22,3],caseZ+6,caseZ+7.5,1.4);
    screens.setAttribute("d",poly(ringAt(P,rrect(caseX-18,-11,caseX-5,11,1,4),caseZ+7.6))+
      poly(ringAt(P,rrect(caseX+4,-8,caseX+10,9,.7,4),caseZ+7.6)));
    const angle=rad(openAngle*(1-close));
    /** @param {{u:number,v:number}} point @param {number} thickness */
    const lidPoint=(point,thickness)=>P(caseX+point.u,-21+point.v*Math.cos(angle),caseZ+8+point.v*Math.sin(angle)+thickness);
    const ring=rrect(-27,0,27,42,3.5,8), inset=rrect(-23,4,23,38,2,6);
    put(lid,{sil:poly(hull(ring.map(q=>lidPoint(q,0)).concat(ring.map(q=>lidPoint(q,1))))),crease:open(ring.map(q=>lidPoint(q,.7)))});
    lidInset.setAttribute("d",poly(inset.map(q=>lidPoint(q,1.1))));
    if(close>.7) equipment.append(lidGroup,hardware); else equipment.prepend(lidGroup);
    hardware.setAttribute("d",poly(rrect(caseX-8,caseZ+1,caseX+8,caseZ+4.5,1.4,6).map(q=>P(q.u,21,q.v)))+
      seg(P(caseX-18,21,caseZ+5),P(caseX-18,21,caseZ+8))+
      seg(P(caseX+18,21,caseZ+5),P(caseX+18,21,caseZ+8)));
    block(frontWall,[boxX-33,26.5,boxX+33,28],16,42,1);
    block(rightWall,[boxX+31.5,-27,boxX+33,27],16,42,.7);
    // Side flaps tuck in first; the broad pair meets along the packing seam.
    const sideAngle=rad(20+160*ease(segment(seal,0,.7)));
    const mainAngle=rad(20+160*ease(segment(seal,.25,1)));
    flaps.forEach((flap,index)=> {
      const side=index<2, direction=index%2 ? 1 : -1, a=side?sideAngle:mainAngle;
      const length=side?32:28, span=side?27:32;
      const outline=rrect(-span,0,span,length,1.5,6).map(q=>side
        ? P(boxX+direction*(33+q.v*Math.cos(a)),q.u,41.8+q.v*Math.sin(a))
        : P(boxX+q.u,direction*(28+q.v*Math.cos(a)),42+q.v*Math.sin(a)));
      flap.setAttribute("d",poly(outline));
      flap.classList.toggle("hi",amount>=.55 && index===3);
    });
    seam.setAttribute("d",seal>.99 ? seg(P(boxX-30,0,42.2),P(boxX+30,0,42.2)) : "");
    lid.sil.classList.toggle("hi",amount<.55);
    read.textContent=!interacting ? "rest" : amount<.24?"close case":amount<.56?"pack case":amount<.82?"seal carton":"dispatch";
  }
  const clock=register(stage,(/** @type {number} */ delta)=> {
    const automatic=ambient && !reducedMotion() && !interacting && !stage.matches(":focus");
    if(automatic) {
      elapsed+=delta;
      const cycle=elapsed%24;
      // Deliberate holds make the supported rest, packed carton and return leg readable.
      progress.t=cycle<3?0:cycle<11?ease((cycle-3)/8):cycle<14?1:cycle<22?1-ease((cycle-14)/8):0;
    }
    const moving=stepS(progress,delta);
    draw(clamp(progress.x,0,1));
    return moving || automatic;
  });
  /** @param {Point | null} point */
  function respond(point) {
    interacting=point!==null; elapsed=0;
    progress.t=point?clamp((point[0]-75)/250,0,1):0;
    last=""; clock.wake();
  }
  draw(0);
  bag.add(clock.unregister);bag.add(pointer(stage,{move:respond,leave:()=>respond(null)}));bag.add(()=>svg.replaceChildren());
  return {points:[[115,170],[175,170],[245,170],[325,170]],set:(/** @type {number} */ next)=>{openAngle=next;last="";clock.wake();},destroy:bag.dispose};
}
hairline({name:"business-dispatch",means:"An equipment case closes, settles into its carton, and is sealed before the carton travels down the shared conveyor.",rules:[1,3,4,5,6,7,8,9],range:[95,110,125],mount});
