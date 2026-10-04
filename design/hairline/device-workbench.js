/** @typedef {{stage:HTMLElement,svg:SVGSVGElement,read:{textContent:string},ambient?:boolean}} FigureHost */
/** @typedef {[number,number]} Point */
const {Cam,fit,proj,facing,rings,prism,solid,put,mk,poly,open,hull,ringAt,rrect,seg,
  clamp,rad,pointer,register,disposer,spring,stepS,reducedMotion}=HL;

/** One shared camera and one support plane keep the devices attached to their bench. */
/** @param {FigureHost} host @param {number} value */
function mount({stage,svg,read,ambient=false},value) {
  const bag=disposer(), showroom=new URLSearchParams(location.search).get("layout")==="shop";
  let reach=value, active=-1, interacting=false, elapsed=0, phase=-1, last="";
  const camera=Cam(45,0.5,1.55);
  fit(camera,[[-74,-62,0],[74,62,8],[-59,-67,56],[60,12,56]],200,166);
  const P=proj(camera), front=facing(camera), root=mk("g",{},svg);
  /** @param {SVGElement} parent @param {number[]} bounds @param {number} bottom @param {number} top @param {number} radius */
  function block(parent,bounds,bottom,top,radius=3) {
    const shape=solid(parent), [ring,inset]=rings(bounds[0],bounds[1],bounds[2],bounds[3],radius,.8);
    put(shape,prism(P,front,ring,inset,bottom,top)); return shape;
  }
  /** @param {ReturnType<typeof solid>} shape @param {number[]} bounds @param {number} bottom @param {number} top @param {number} radius */
  function update(shape,bounds,bottom,top,radius=3) {
    const [ring,inset]=rings(bounds[0],bounds[1],bounds[2],bounds[3],radius,.8);
    put(shape,prism(P,front,ring,inset,bottom,top));
  }
  block(root,[-74,-62,74,62],0,8,7);
  // Laptop feet/base meet the platform at z=8. Only its hinged lid moves.
  const laptop=mk("g",{},root);
  block(laptop,[-60,-45,-4,2],8,11,3.5);
  let keys="";
  for(let row=0;row<4;row++) for(let column=0;column<9;column++) {
    keys+=poly(ringAt(P,rrect(-55+column*5.25,-39+row*5,-51.6+column*5.25,-35.9+row*5,.55,4),11.1));
  }
  keys+=poly(ringAt(P,rrect(-43,-14,-22,-2,1.6,6),11.1));
  mk("path",{d:keys,class:"nf lo"},laptop);
  const lid=solid(laptop), lidDetail=mk("path",{class:"nf lo"},laptop);
  // The back-right station is either the shop tablet or the company's fitted kit.
  const station=mk("g",{},root);
  const kitLid=mk("path",{class:"sil"},station), kitInset=mk("path",{class:"lo"},station);
  const kitBase=block(station,[19,-39,61,9],8,showroom?10:13,4);
  const kitDetail=mk("path",{class:"nf lo"},station);
  const kitDevices=mk("g",{},station);
  if(showroom) {
    kitLid.remove(); kitInset.remove();
    kitDetail.setAttribute("d",poly(ringAt(P,rrect(22,-34,58,4,2,6),10.1)));
  } else {
    block(kitDevices,[25,-32,43,-7],13,15,2.5);
    block(kitDevices,[47,-30,56,-8],13,15,2);
    block(kitDevices,[27,-1,50,4],13,15,1.5);
    kitDetail.setAttribute("d",poly(ringAt(P,rrect(28,-29,40,-10,1,6),15.1))+
      poly(ringAt(P,rrect(49,-27,54,-11,.7,4),15.1)));
  }
  // Phone shell remains planted; the board and glass separate from that exact footprint.
  const phone=mk("g",{},root);
  block(phone,[-61,14,-35,53],8,10,3.8);
  const board=block(phone,[-60,15,-36,52],10,11.2,3);
  const circuits=mk("path",{class:"nf lo"},phone);
  const glass=block(phone,[-61,14,-35,53],11.2,12,3.8);
  const display=mk("path",{class:"nf lo"},phone);
  // The tool tray and every tool also sit on their own supporting top face.
  const tools=mk("g",{},root);
  const toolTray=block(tools,[-22,22,31,52],8,10,3.5);
  block(tools,[-16,28,-9,38],10,13,2);
  block(tools,[-14,38,-11,47],10,12,1);
  block(tools,[0,27,24,45],10,12,2);
  mk("path",{d:poly(ringAt(P,rrect(3,30,21,42,1,6),12.1)),class:"nf lo"},tools);
  if(showroom) tools.remove();

  const lidAngle=spring(104), phoneGap=spring(0), kitAngle=spring(102), drawer=spring(0);
  /** @param {number} angle */
  function laptopPose(angle) {
    const a=rad(angle);
    /** @param {{u:number,v:number}} q @param {number} thickness */
    const plane=(q,thickness)=>P(q.u,-45+q.v*Math.cos(a),11+q.v*Math.sin(a)+thickness);
    const ring=rrect(-60,0,-4,42,3.5,8), inset=rrect(-59,.8,-5,41.2,2.7,8);
    put(lid,{sil:poly(hull(ring.map(q=>plane(q,0)).concat(ring.map(q=>plane(q,1))))),crease:open(inset.map(q=>plane(q,1)))});
    lidDetail.setAttribute("d",poly(rrect(-56,4,-8,38,1.5,6).map(q=>plane(q,1.1)))+
      seg(plane({u:-35,v:40},1.1),plane({u:-29,v:40},1.1)));
  }
  /** @param {number} gap @param {number} angle @param {number} extension */
  function otherPoses(gap,angle,extension) {
    update(board,[-60,15,-36,52],10+gap*.48,11.2+gap*.48,3);
    circuits.setAttribute("d",poly(ringAt(P,rrect(-56,23,-40,41,1,4),11.3+gap*.48))+
      poly(ringAt(P,rrect(-55,44,-48,49,.6,4),11.3+gap*.48)));
    update(glass,[-61,14,-35,53],11.2+gap,12+gap,3.8);
    display.setAttribute("d",poly(ringAt(P,rrect(-58,19,-38,49,1.5,6),12.1+gap))+
      seg(P(-51,16,12.2+gap),P(-45,16,12.2+gap)));
    if(!showroom) {
      const a=rad(angle);
      /** @param {{u:number,v:number}} q */
      const plane=q=>P(q.u,-39+q.v*Math.cos(a),16+q.v*Math.sin(a));
      kitLid.setAttribute("d",poly(rrect(19,0,61,46,4,8).map(plane)));
      kitInset.setAttribute("d",poly(rrect(23,4,57,42,2,6).map(plane)));
      // Lid paints after contents only when nearly shut; its opaque plate hides them.
      if(angle<38) { station.append(kitLid,kitInset); }
      else { station.prepend(kitLid,kitInset); }
      const delta=P(0,extension,0), origin=P(0,0,0);
      tools.setAttribute("transform",`translate(${delta[0]-origin[0]} ${delta[1]-origin[1]})`);
    }
  }
  const centers=[P(-32,-18,11),P(-48,34,12),P(40,-15,13),P(4,37,10)];
  const restingLids=[P(-32,-45+21*Math.cos(rad(104)),11+21*Math.sin(rad(104))),
    P(40,-39+23*Math.cos(rad(102)),16+23*Math.sin(rad(102)))];
  /** @param {Point} point */
  function hit(point) {
    let selected=-1, nearest=34;
    centers.forEach((center,index)=> {
      if(showroom && index===3) return;
      let distance=Math.hypot(point[0]-center[0],point[1]-center[1]);
      if(index===0 || (index===2 && !showroom)) {
        const lidCenter=restingLids[index===0?0:1];
        distance=Math.min(distance,Math.hypot(point[0]-lidCenter[0],point[1]-lidCenter[1]));
      }
      if(distance<nearest) { nearest=distance; selected=index; }
    }); return selected;
  }
  /** @param {number} next @param {Point | null} point */
  function choose(next,point=null) {
    active=next;
    lidAngle.t=next===0 ? (point?clamp(130-(point[1]-centers[0][1]+45)*1.5,8,125):28) : 104;
    phoneGap.t=next===1 ? reach : 0;
    kitAngle.t=next===2 && !showroom ? 12 : 102;
    drawer.t=next===3 ? 7 : 0;
    lid.sil.classList.toggle("hi",next===0 || next<0);
    glass.sil.classList.toggle("hi",next===1);
    kitBase.sil.classList.toggle("hi",next===2);
    toolTray.sil.classList.toggle("hi",next===3);
    read.textContent=next<0?"rest":["laptop hinge","phone layers",showroom?"tablet":"equipment case","tool tray"][next];
  }
  const clock=register(stage,(/** @type {number} */ delta)=> {
    const automatic=ambient && !reducedMotion() && !interacting && !stage.matches(":focus");
    if(automatic) {
      elapsed+=delta;
      const next=Math.floor(elapsed/3.2)%(showroom?6:8);
      if(next!==phase) { phase=next; choose(next%2 ? (next-1)/2 : -1); }
    }
    const moving=[lidAngle,phoneGap,kitAngle,drawer].map(state=>stepS(state,delta)).some(Boolean);
    const signature=[lidAngle.x,phoneGap.x,kitAngle.x,drawer.x].join();
    if(signature!==last) { last=signature; laptopPose(lidAngle.x); otherPoses(phoneGap.x,kitAngle.x,drawer.x); }
    return moving || automatic;
  });
  /** @param {Point | null} point */
  function respond(point) { interacting=point!==null; elapsed=0; phase=-1; choose(point?hit(point):-1,point); clock.wake(); }
  choose(-1); laptopPose(104); otherPoses(0,102,0);
  bag.add(clock.unregister); bag.add(pointer(stage,{move:respond,leave:()=>respond(null)})); bag.add(()=>svg.replaceChildren());
  return {points:centers.filter((_,index)=>!showroom || index<3),set:(/** @type {number} */ next)=>{reach=next;if(active===1){phoneGap.t=reach;clock.wake();}},destroy:bag.dispose};
}
hairline({name:"device-workbench",means:"Devices share one bench: the laptop hinges on its base, the phone opens from its shell, and the kit folds beside the tools.",rules:[1,3,4,5,6,7,8,9],range:[10,15,20],mount});
