// Compare the actual pixels in the recorded type area with a second rendering
// in which that line contributes no paint. Leave text layout and SVG geometry
// in place. This detects a complete cover, not whether the reader can read it.
import { PNG } from 'pngjs';

export async function inspectInk(page, png, metrics) {
  if (!metrics.text.length) return;
  const full = PNG.sync.read(png);
  for (const line of metrics.text) {
    const {style,clip}=await page.evaluate(key=>{
      const el=[...document.querySelectorAll('svg [data-copy]')].find(el=>el.dataset.copy===key);
      const style=el.getAttribute('style');
      const b=el.getBoundingClientRect();
      const x=Math.max(0, Math.floor(b.left)), y=Math.max(0, Math.floor(b.top));
      const width=Math.min(innerWidth,Math.ceil(b.right))-x;
      const height=Math.min(innerHeight,Math.ceil(b.bottom))-y;
      el.style.setProperty('opacity','0','important');
      return {style,clip:{x,y,width,height}};
    },line.key);
    let muted;
    try {
      muted=PNG.sync.read(await page.screenshot({clip,animations:'disabled'}));
    } finally {
      await page.evaluate(({key,style})=>{
        const el=[...document.querySelectorAll('svg [data-copy]')].find(el=>el.dataset.copy===key);
        if (style===null) el.removeAttribute('style');
        else el.setAttribute('style',style);
      },{key:line.key,style});
    }
    let changed=0, peak=0;
    for (let y=0;y<muted.height;y++) for (let x=0;x<muted.width;x++) {
      const i=4*(y*muted.width+x), j=4*((y+clip.y)*full.width+x+clip.x);
      let delta=0;
      for (let k=0;k<3;k++) delta=Math.max(delta,Math.abs(muted.data[i+k]-full.data[j+k]));
      if (delta) changed++;
      peak=Math.max(peak,delta);
    }
    line.ink={changedPixels:changed,peakChannelChange:peak};
    if (!changed) metrics.warnings.push(line.key+' contributes no visible pixels in its text box. Check covering shapes, masks and ink against the ground.');
    else if (peak<16) metrics.warnings.push(line.key+' barely changes its background. Inspect legibility at print or display size.');
  }
}
