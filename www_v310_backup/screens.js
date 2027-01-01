'use strict';
// Shared full-screen transitions + generic stage layout (cover, no side gaps, keep a safe box visible)
window.HKScr={
 show(el){el.classList.remove('hidden');void el.offsetWidth;el.classList.add('on')},
 hide(el,cb){el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on'))el.classList.add('hidden');cb&&cb()},320)},
 fit(st,CW,CH,cx,cy,MUST){const vw=innerWidth,vh=innerHeight;let s=Math.max(vw/CW,vh/CH);
  let ox=vw/2-cx*s,oy=vh/2-cy*s;
  if(MUST){if(MUST.y0*s+oy<0)oy=-MUST.y0*s;if(MUST.y1*s+oy>vh)oy=vh-MUST.y1*s;if(MUST.x0*s+ox<0)ox=-MUST.x0*s;if(MUST.x1*s+ox>vw)ox=vw-MUST.x1*s}
  ox=Math.min(0,Math.max(vw-CW*s,ox));oy=Math.min(0,Math.max(vh-CH*s,oy));
  // 3.0 portrait (interim for landscape-art screens): fit the essential box to the width, centre vertically
  if(MUST&&vh>vw&&(MUST.x1-MUST.x0)*s>vw){s=vw/(MUST.x1-MUST.x0);ox=-MUST.x0*s;oy=vh/2-(MUST.y0+MUST.y1)/2*s}
  st._fit={s,ox,oy};st.style.transform=`translate(${ox}px,${oy}px) scale(${s})`;return s},
 press(el){el.addEventListener('pointerdown',()=>el.classList.add('down'));['pointerup','pointerleave','pointercancel'].forEach(e=>el.addEventListener(e,()=>setTimeout(()=>el.classList.remove('down'),90)))}
};
