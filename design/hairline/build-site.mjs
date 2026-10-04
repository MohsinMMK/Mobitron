import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// The upstream kernel and validation benches stay byte-for-byte intact.
// This separate host mounts the same figure in the public site's media slot.
const kernel = await readFile(new URL("./kernel.js", import.meta.url), "utf8");
const runtime = await readFile(new URL("./site-runtime.js", import.meta.url), "utf8");
const license = await readFile(new URL("./LICENSE", import.meta.url), "utf8");
const figures = [
  { name: "device-workbench", points: [[165,160],[140,220],[245,185]], value: 15 },
  { name: "repair-workstation", points: [[120,160],[208,168],[300,200]], value: 24 },
  { name: "business-dispatch", points: [[115,170],[175,170],[245,170],[325,170]], value: 110 },
  { name: "connected-workbench", points: [[163,165],[234,206],[132,211]], value: 40 },
  { name: "device-showroom", points: [[190,158],[235,206],[147,193]], value: 40 },
  { name: "repair-bench", points: [[120,160],[208,168],[300,200]], value: 24 },
  { name: "business-kit", points: [[150,180],[180,207],[232,194]], value: 40 },
  { name: "message-tray", points: [[137,168],[233,151],[190,196]], value: 40 },
];

for (const figure of figures) {
  const source = await readFile(new URL(`./${figure.name}.js`, import.meta.url), "utf8");
  const page = `<!doctype html>
<!-- Hairline kernel license: ${license} -->
<html lang="en" class="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mobitron — ${figure.name.replaceAll("-", " ")}</title><link rel="icon" href="data:,">
<style>
:root { color-scheme:dark; --hairline-plate:#0b0c0d; --hairline-hi:#fdfbf9; --hairline-edge:#b69ea9; --hairline-mid:#725865; --hairline-lo:#382b32; --hairline-stroke:0.9; }
* { box-sizing:border-box; }
html,body { margin:0; width:100%; height:100%; overflow:hidden; background:var(--hairline-plate); }
:root[data-theme="light"] { color-scheme:light; --hairline-plate:#fdfbf9; --hairline-hi:#702338; --hairline-edge:#866c76; --hairline-mid:#b89ca7; --hairline-lo:#e0cbd3; }
:root[data-surface="hero"] { --hairline-plate:#000000; --hairline-edge:#d1b7c3; --hairline-mid:#997283; --hairline-lo:#563540; }
:root[data-surface="hero"], :root[data-surface="hero"] body, :root[data-surface="hero"] #stage, :root[data-surface="hero"] svg { background:transparent; }
body { display:grid; place-items:center; }
#stage { width:100%; aspect-ratio:5/4; touch-action:pan-y; }
#stage:focus-visible { outline:1px solid #b69ea9; outline-offset:-4px; }
#read { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
</style>
</head><body>
<div id="stage" tabindex="0"></div><span id="read" aria-live="off"></span>
<script>${kernel}</script>
<script>${runtime}</script>
<script>
/** @param {{ name:string, means:string, mount:(host:{stage:HTMLElement,svg:SVGSVGElement,read:HTMLElement,ambient:boolean},value:number)=>{set:(value:number)=>void,destroy:()=>void,points?:number[][]} }} figure */
window.hairline = (figure) => {
  if (new URLSearchParams(location.search).get("theme")==="light") document.documentElement.dataset.theme="light";
  if (new URLSearchParams(location.search).get("surface")==="hero") document.documentElement.dataset.surface="hero";
  const stage=document.getElementById("stage"), read=document.getElementById("read");
  HL.inject(document);
  stage.setAttribute("data-hairline",figure.name);
  stage.setAttribute("role","img");
  stage.setAttribute("aria-label",figure.means+" Use arrow keys to explore, or Escape to return to rest.");
  const svg=HL.mk("svg",{ viewBox:"0 0 400 320","aria-hidden":"true" },stage);
  const handle=figure.mount({ stage,svg,read,ambient:true },${figure.value});
  let choice=-1;
  const points=handle.points ?? ${JSON.stringify(figure.points)};
  stage.addEventListener("keydown",(event)=> {
    if (event.key==="Escape") { choice=-1; stage.dispatchEvent(new PointerEvent("pointerleave",{pointerType:"mouse",pointerId:1})); return; }
    if (!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    choice=(choice+(["ArrowLeft","ArrowUp"].includes(event.key) ? -1 : 1)+points.length)%points.length;
    const [x,y]=points[choice], bounds=stage.getBoundingClientRect();
    stage.dispatchEvent(new PointerEvent("pointermove",{ pointerType:"mouse",pointerId:1,bubbles:true,clientX:bounds.left+x/400*bounds.width,clientY:bounds.top+y/320*bounds.height }));
  });
  stage.addEventListener("focus",()=>read.setAttribute("aria-live","polite"));
  stage.addEventListener("blur",()=> {
    read.setAttribute("aria-live","off");
    stage.dispatchEvent(new PointerEvent("pointerleave",{pointerType:"mouse",pointerId:1}));
  });
  window.addEventListener("pagehide",()=>handle.destroy(),{ once:true });
};
</script>
<script type="module">${source}</script>
</body></html>
`;
  const destination = new URL(`../../public/mobitron/figures/${figure.name}.html`, import.meta.url);
  await writeFile(destination, page);
  console.log(`Built ${fileURLToPath(destination)}`);
}
