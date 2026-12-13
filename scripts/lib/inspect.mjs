// Executed in a network-isolated Chromium page. Keep SVG text editable and measurable.
export async function inspect({svg,job,pageWidth,pageHeight}) {
  const parsed = new DOMParser().parseFromString(svg,'image/svg+xml');
  const root=parsed.documentElement;
  if (parsed.querySelector('parsererror') || root.localName!=='svg' || root.namespaceURI!=='http://www.w3.org/2000/svg')
    throw Error('Expected well-formed SVG with the SVG namespace');
  const expected=[-job.bleed,-job.bleed,job.width+2*job.bleed,job.height+2*job.bleed];
  const box=root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
  if (!box || box.length!==4 || box.some((n,i)=>!Number.isFinite(n)||Math.abs(n-expected[i])>1e-6))
    throw Error('Expected viewBox="'+expected.join(' ')+'" including bleed');
  for (const el of [root,...root.querySelectorAll('*')]) {
    if (el.namespaceURI!==root.namespaceURI || /^(script|foreignObject|animate.*|set|a|discard)$/i.test(el.localName))
      throw Error('Use static SVG elements only: '+el.localName);
    for(const attr of el.attributes) {
      if (/^on/i.test(attr.localName)) throw Error('Event handlers are unsupported');
      if(attr.localName==='href' && !attr.value.startsWith('#') && !/^data:image\/(?:jpeg|png|webp);base64,/i.test(attr.value))
        throw Error('Embed raster images as PNG, JPEG or WebP data URLs');
    }
  }
  document.body.replaceChildren(document.importNode(root,true));
  const art=document.body.firstElementChild;
  art.setAttribute('preserveAspectRatio','none');
  art.style.cssText+=';display:block!important;width:'+pageWidth+'px!important;height:'+pageHeight+'px!important;margin:0!important';
  await Promise.all([...document.fonts].map(face=>face.load()));
  await document.fonts.ready;
  if (document.getAnimations().length) throw Error('Remove CSS animations');
  const rect=art.getBoundingClientRect();
  if(Math.abs(rect.width-pageWidth)>.01 || Math.abs(rect.height-pageHeight)>.01 || rect.x!==0 || rect.y!==0)
    throw Error('Unexpected root placement or dimensions');

  const errors=[], warnings=[], text=[], images=[];
  const normalized=s=>s.normalize('NFC').trim().replace(/\s+/g,' ');
  const round=v=>Math.round(v*100)/100;
  const sx=expected[2]/pageWidth, sy=expected[3]/pageHeight;
  const bounds=el=>{
    const r=el.getBoundingClientRect();
    return [r.left*sx-job.bleed,r.top*sy-job.bleed,r.right*sx-job.bleed,r.bottom*sy-job.bleed];
  };
  const safe=(el,label)=>{
    const [l,t,r,b]=bounds(el);
    if (!el.checkVisibility({opacityProperty:true,visibilityProperty:true}) || r<=l || b<=t)
      errors.push(label+' hidden or empty');
    if (l<job.safe-.01 || t<job.safe-.01 || r>job.width-job.safe+.01 || b>job.height-job.safe+.01)
      errors.push(label+' outside safe area');
    return [l,t,r,b].map(round);
  };
  const records = [...art.querySelectorAll('[data-copy]')];
  for (const [key,value] of Object.entries(job.copy)) {
    const matches=records.filter(el=>el.dataset.copy===key);
    if(matches.length!==1) {errors.push('Expected one data-copy="'+key+'"');continue;}
    const el=matches[0];
    if (el.localName!=='text' || normalized(el.textContent)!==normalized(value)) errors.push(key+' copy mismatch');
    const style=getComputedStyle(el);
    if (style.fill==='none' && style.stroke==='none') errors.push(key+' has no paint');
    text.push({key,value,bounds:safe(el,key),family:style.fontFamily,size:style.fontSize,fill:style.fill});
  }
  for (const el of records) if (!Object.hasOwn(job.copy,el.dataset.copy)) errors.push('Unknown data-copy: '+el.dataset.copy);
  for (const el of art.querySelectorAll('text:not([data-copy])')) {
    if (!el.closest('defs')) warnings.push('Unverified lettering: '+el.textContent.slice(0,40));
  }
  for (const el of art.querySelectorAll('[data-safe]')) safe(el,el.id||'Protected element');
  for (const el of art.querySelectorAll('image')) {
    const src=el.href.baseVal;
    if(!src.startsWith('data:')) throw Error('Missing embedded image');
    const probe=new Image(); probe.src=src; await probe.decode();
    const [l,t,r,b]=bounds(el);
    const w=r-l,h=b-t;
    if (!(w>0 && h>0)) {errors.push('Image has no area');continue;}
    const density=Math.min(probe.naturalWidth/w,probe.naturalHeight/h);
    const sample={width:probe.naturalWidth,height:probe.naturalHeight,bounds:[l,t,r,b].map(round)};
    if(job.unit==='mm') {
      sample.estimatedPpi=round(density*25.4);
      if(job.minPpi && sample.estimatedPpi<job.minPpi) errors.push('Image below requested minimum PPI: '+sample.estimatedPpi);
    } else if (density<1) warnings.push('Check upscaled raster at output size');
    images.push(sample);
  }
  for (let i=0;i<text.length;i++) for (const other of text.slice(i+1)) {
    const [l,t,r,b]=text[i].bounds, [x,y,z,q]=other.bounds;
    if(Math.min(z,r)>Math.max(x,l) && Math.min(b,q)>Math.max(t,y))
      warnings.push('Inspect overlap: '+text[i].key+' / '+other.key);
  }
  if (errors.length) throw Error(errors.join('\n'));
  return {text,images,warnings};
}
