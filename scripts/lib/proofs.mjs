import { PNG } from 'pngjs';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

function sheet(width,height,colour=255) {
  const out = new PNG({width,height});
  out.data.fill(colour);
  return out;
}
const encode = image => PNG.sync.write(image);

// Area average for a distance study. Each source pixel contributes once.
function reduce(src, longest) {
  const ratio = Math.min(1,longest/Math.max(src.width,src.height));
  const w = Math.max(1,Math.round(src.width*ratio));
  const h = Math.max(1,Math.round(src.height*ratio));
  const dst = sheet(w,h);
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const x0 = Math.floor(x*src.width/w), x1 = Math.floor((x+1)*src.width/w);
    const y0 = Math.floor(y*src.height/h), y1 = Math.floor((y+1)*src.height/h);
    let r=0, g=0, b=0;
    for (let j=y0;j<y1;j++) for (let i=x0;i<x1;i++) {
      const k = (j*src.width+i)*4;
      r+=src.data[k]; g+=src.data[k+1]; b+=src.data[k+2];
    }
    const n=(x1-x0)*(y1-y0), k=(y*w+x)*4;
    dst.data[k]=Math.round(r/n); dst.data[k+1]=Math.round(g/n); dst.data[k+2]=Math.round(b/n);
  }
  return dst;
}

function guide(image, x, y, colour) {
  const {width:w, height:h} = image;
  const draw = (i,j) => image.data.set(colour,4*(j*w+i));
  for (let i=x;i<w-x;i++) { draw(i,y); draw(i,h-y-1); }
  for (let j=y;j<h-y;j++) { draw(x,j); draw(w-x-1,j); }
}

export function studies(bytes, job, out, lines) {
  const full = PNG.sync.read(bytes);
  const px = v=>Math.round(v*full.width/(job.width+2*job.bleed));
  const py = v=>Math.round(v*full.height/(job.height+2*job.bleed));
  const x = px(job.bleed), y = py(job.bleed);
  const trim = sheet(full.width-2*x, full.height-2*y);
  PNG.bitblt(full,trim,x,y,trim.width,trim.height,0,0);
  const save = (name, image)=>writeFileSync(join(out,name+'.png'),encode(image));
  save('trim',trim);
  const previews={room:reduce(trim,640),distance:reduce(trim,180)};
  save('distance',previews.distance);
  save('room',previews.room);
  if (job.focus) {
    // The chosen line plus enough surrounding space to see its visual neighbours.
    // Keep source proof resolution even when the two layouts use different sizes.
    const {bounds}=lines.find(line=>line.key===job.focus);
    const [l,t,r,b]=bounds;
    const w=trim.width/job.width,h=trim.height/job.height;
    const pad=Math.max(16,Math.round(.05*Math.min(trim.width,trim.height)));
    const left=Math.max(0,Math.floor(w*l)-pad),top=Math.max(0,Math.floor(h*t)-pad);
    const right=Math.min(trim.width,Math.ceil(w*r)+pad),bottom=Math.min(trim.height,Math.ceil(h*b)+pad);
    const detail=sheet(right-left,bottom-top);
    PNG.bitblt(trim,detail,left,top,detail.width,detail.height,0,0);
    save('detail',detail);
    previews.detail=detail;
    previews.focus={key:job.focus,left,top,width:detail.width,height:detail.height};
  }
  const grey=reduce(trim,800);
  for(let i=0;i<grey.data.length;i+=4) {
    const v=Math.round(grey.data[i]*.2126+grey.data[i+1]*.7152+grey.data[i+2]*.0722);
    grey.data[i]=grey.data[i+1]=grey.data[i+2]=v;
  }
  save('tone',grey);
  guide(full,x,y,[246,26,114,255]);
  guide(full,px(job.bleed+job.safe),py(job.bleed+job.safe),[0,191,255,255]);
  save('guides',full);
  return previews;
}

export function comparison(images) {
  const height=Math.max(...images.map(img=>img.height));
  const width=images.reduce((sum,img)=>sum+img.width+24,24);
  const out=sheet(width,height+48);
  for (let i=0;i<out.data.length;i+=4) out.data.fill(214,i,i+3);
  let x=24;
  for (const image of images) {
    PNG.bitblt(image,out,0,0,image.width,image.height,x,24+Math.floor((height-image.height)/2));
    x+=image.width+24;
  }
  return encode(out);
}
