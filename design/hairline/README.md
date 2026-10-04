# Mobitron Hairline scenes

Built with the installed `hairline-create` skill and the unchanged Hairline kernel. Every hero is now a single SVG scene with one camera, scale, support plane, hit map, and animation clock. The former independently positioned React Laptop, Phone, and Slow overlays have been removed because they could not share physical coordinates with the platforms.

| Surface | Source | Interaction |
| --- | --- | --- |
| Home and About | `device-workbench.js` | Laptop lid hinges on its base; phone layers open from the grounded shell; fitted case folds and the tool tray slides across the worktop. |
| Shop | `device-workbench.js?layout=shop` | The same anchored laptop and layered phone share their platform with a tablet. |
| Services | `repair-workstation.js` | Phone shell sits directly on the bench; board and glass separate above that footprint as the tool drawer opens. |
| Business | `business-dispatch.js` | One case closes, moves into its carton, the flaps seal, and that carton travels down the same conveyor. Moving back reverses the sequence. |
| Contact | `message-tray.js` | A phone and envelopes lift from a message tray. |
| Homepage path tabs | `device-showroom.js`, `repair-bench.js`, `business-kit.js` | Existing light-surface illustrations. |

The hero platform top and laptop/phone support heights coincide at z=8. Phone shells never translate; only their internal board and glass separate. Laptop lids rotate around a fixed rear hinge. The repair phone rests at z=19, exactly the worktop height. Business uses one continuous belt at z=14; the case is closed before transfer, fits inside the carton walls, and stays inside after the flaps close.

All figures use the same rounded silhouettes, dim inset creases, opaque plates and single active highlight. Hero canvases remain transparent with rose linework over the shared carbon/burgundy background. The public layout keeps copy/actions upper-left and artwork lower-right. Each figure uses the kernel's spring and shared visible-only loop; automatic exploration yields to pointer and keyboard input, and reduced motion disables ambient animation and immediately lands direct responses. Hit testing uses fixed rest coordinates, including the laptop's open lid. No CSS positioning or separate native figure engine is used to fake contact with a surface.

The production host uses each scene's returned interaction points for keyboard exploration. Arrow keys choose the next stage or object, and Escape restores rest while focused. Touch input uses Hairline's pointer helper and preserves vertical scrolling. Physical touchscreen behavior remains unverified.

The shared React host observes each iframe in the parent viewport and sends activity messages to its sandbox. `site-runtime.js` wraps registration in the public host, leaving the upstream kernel intact: geometry ticks sleep while the frame is offscreen, the document is hidden, or the page is scrolling. Visible figures resume 160ms after the last scroll event. Ready/load handshakes restore activity after navigation or lazy loading; messages are accepted only from the parent window. Standalone figure pages continue to animate without a parent host.

## Build and check

From the repository root:

```sh
node design/hairline/build-site.mjs
npm test
npm run lint
npm run typecheck
npm run build
```

From `design/hairline`:

```sh
node ~/.codex/skills/hairline-create/look.mjs device-workbench.js --answer=-48,34,12 --edge=-32,-18,11
node ~/.codex/skills/hairline-create/look.mjs repair-workstation.js --answer=210,160 --edge=310,170
node ~/.codex/skills/hairline-create/look.mjs business-dispatch.js --answer=250,170 --edge=325,170
```

All three pass validation, frame containment, read-out, stability and console checks. The Look sheets were inspected for recognisable objects at 240px, supported resting poses, bounded motion, stable hit regions, rounded silhouette/crease hierarchy, occlusion, single highlights, meaningful read-outs, both themes and no text inside the drawing. Browser captures across Home, Shop, Services, Business and About at desktop and mobile sizes are saved under `.impeccable/review/grounded-*.png`. No horizontal overflow or console errors appeared in the reviewed routes.

`kernel.js`, its MIT license and the upstream validation bench remain unchanged. Production HTML is regenerated from source and sandboxed without same-origin access. No environment variables are required.
