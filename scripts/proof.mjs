#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';

const executablePath = process.env.CHROME || (existsSync(chromium.executablePath()) ? undefined :
  ['/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(path=>existsSync(path)));
import { PDFDocument } from 'pdf-lib';
import { PNG } from 'pngjs';
import { inspect } from './lib/inspect.mjs';
import { critique } from './lib/critique.mjs';
import { inspectInk } from './lib/ink.mjs';
import { comparison, studies } from './lib/proofs.mjs';

const hash = data => createHash('sha256').update(data).digest('hex');
const pt = mm => mm*72/25.4;
function contract(input) {
  const {unit,width,height,bleed,safe,copy,minPpi}=input;
  if (!['mm','px'].includes(unit) || ![width,height,bleed,safe].every(Number.isFinite) ||
      width<=0 || height<=0 || bleed<0 || safe<0 || 2*safe>=Math.min(width,height))
    throw Error('Specify unit (mm or px), positive dimensions, bleed and a valid safe margin');
  if (unit==='px' && (![width,height,safe].every(Number.isInteger) || bleed!==0))
    throw Error('Screen jobs require whole pixels and zero bleed');
  if (minPpi!==undefined && (unit!=='mm'||!Number.isFinite(minPpi)||minPpi<=0)) throw Error('Invalid print minPpi');
  if (!copy || typeof copy!=='object' || Array.isArray(copy) ||
      Object.entries(copy).some(([k,v])=>!k || typeof v!=='string' || !v.trim()))
    throw Error('Supply a copy object of approved strings, or {} for an unlettered print');
  if (input.focus!==undefined && (typeof input.focus!=='string' || !Object.hasOwn(copy,input.focus)))
    throw Error('The optional focus must name a key in copy');
  return input;
}

async function printPDF(page,job,dir) {
  const bytes=await page.pdf({preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});
  const pdf=await PDFDocument.load(bytes);
  if (pdf.getPageCount()!==1) throw Error('Unexpected page count');
  const sheet=pdf.getPage(0);
  const x=pt(job.bleed), w=pt(job.width), h=pt(job.height);
  const W=w+2*x,H=h+2*x;
  sheet.scaleContent(W/sheet.getWidth(),H/sheet.getHeight());
  sheet.setMediaBox(0,0,W,H);
  sheet.setCropBox(0,0,W,H);
  sheet.setBleedBox(0,0,W,H);
  sheet.setTrimBox(x,x,w,h);
  const data=await pdf.save(), file=join(dir,'poster.pdf');
  writeFileSync(file,data);
  const [check]=(await PDFDocument.load(readFileSync(file))).getPages();
  const boxes={media:check.getMediaBox(),trim:check.getTrimBox(),bleed:check.getBleedBox()};
  for (const [key,box] of Object.entries(boxes)) {
    const expected=key==='trim' ? [x,x,w,h] : [0,0,W,H];
    if ([box.x,box.y,box.width,box.height].some((n,i)=>Math.abs(n-expected[i])>.001))
      throw Error('Incorrect '+key+' box');
  }
  const fonts=execFileSync('pdffonts',[file],{encoding:'utf8'}).trim().split('\n').slice(2);
  if (fonts.some(row=>!/\byes\s+(?:yes|no)\s+(?:yes|no)\s+\d+\s+\d+\s*$/.test(row)))
    throw Error('A PDF font is unembedded or could not be verified');
  const proof=join(dir,'pdf-proof');
  execFileSync('pdftoppm',['-singlefile','-scale-to','1800','-png',file,proof]);
  const image=readFileSync(proof+'.png');
  rmSync(proof+'.png');
  return {image,file:'poster.pdf',sha256:hash(data),boxesPt:boxes,fonts};
}

async function render(browser,project,name,job,dir,release) {
  const source=readFileSync(join(project,name+'.svg'),'utf8');
  const print=job.unit==='mm';
  // Whole multiples of four CSS pixels map to whole PDF points before precise sizing.
  const extent=n=>print ? Math.max(4,4*Math.round((n+2*job.bleed)*24/25.4)) : n;
  const width=extent(job.width),height=extent(job.height);
  if(width*height>64_000_000 || Math.max(width,height)>16384)
    throw Error('Oversized browser canvas. Use a scaled study and a dedicated production tool.');
  const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
  const blocked=[];
  await page.route('**/*',route=>{blocked.push(route.request().resourceType());return route.abort();});
  try {
    await page.emulateMedia({media:print?'print':'screen',reducedMotion:'reduce'});
    await page.setContent(`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">
      <style>@page{size:WIDTHpx HEIGHTpx;margin:0}html,body{margin:0;padding:0;overflow:hidden}
      body{print-color-adjust:exact}</style><body></body>`.replace('WIDTH',width).replace('HEIGHT',height));
    await page.evaluate(()=>document.addEventListener('securitypolicyviolation',()=>document.documentElement.dataset.blocked='yes'));
    const metrics=await page.evaluate(inspect,{svg:source,job,pageWidth:width,pageHeight:height});
    const png=await page.screenshot({type:'png',animations:'disabled'});
    await inspectInk(page,png,metrics);
    if (blocked.length || await page.evaluate(()=>document.documentElement.dataset.blocked))
      throw Error('External or unsupported resource. Embed every dependency.');
    if (print && !job.minPpi && metrics.images.length) metrics.warnings.push('Printer minimum PPI unspecified');
    const result={source:name+'.svg',sourceHash:hash(source),...metrics};
    let pixels=png;
    if (release) {
      if (print) {
        const {image,...report}=await printPDF(page,job,dir);
        result.export=report;
        pixels=image;
        if(!report.fonts.length && metrics.text.length) result.warnings.push('No PDF text fonts reported. Inspect outlined or rasterized type.');
      } else {
        const decoded=PNG.sync.read(png);
        if (decoded.width!==width || decoded.height!==height) throw Error('Wrong PNG dimensions');
        writeFileSync(join(dir,'poster.png'),png);
        result.export={file:'poster.png',width,height,sha256:hash(png)};
      }
      writeFileSync(join(dir,'master.svg'),source);
    }
    const preview=studies(pixels,job,dir,metrics.text);
    if (preview.detail) result.focus=preview.focus;
    result.proofHash=hash(readFileSync(join(dir,'trim.png')));
    for (const warning of result.warnings) console.warn('WARN: '+name+': '+warning);
    return {preview,result};
  } finally { await page.close(); }
}

async function main() {
  const [mode,path,...extra]=process.argv.slice(2);
  if (!['compare','edit','proof','export'].includes(mode) || !path || extra.length)
    throw Error('Usage: node scripts/proof.mjs compare|edit|proof|export PROJECT');
  const project=resolve(path);
  const config=readFileSync(join(project,'poster.json'),'utf8');
  const job=contract(JSON.parse(config));
  const names=mode==='compare'?['a','b','c']:mode==='edit'?['master','rival']:['master'];
  const root=join(project,'_proofs');
  mkdirSync(root,{recursive:true});
  const run=mkdtempSync(join(root,'.pending-'));
  const dest=join(root,mode+'-'+run.slice(-6));
  let browser;
  try {
    browser=await chromium.launch({executablePath});
    const results=[], previews=[];
    let critiqueKey;
    for (const name of names) {
      const dir=names.length>1?join(run,name):run;
      mkdirSync(dir,{recursive:true});
      const {result,preview}=await render(browser,project,name,job,dir,mode==='export');
      results.push(result); previews.push(preview);
    }
    if(names.length>1) {
      if (new Set(results.map(r=>r.proofHash)).size!==names.length)
        throw Error('Identical candidates within this comparison');
      critiqueKey=critique(run,names,name=>({
        distance:name+'/distance.png',room:name+'/room.png',trim:name+'/trim.png',tone:name+'/tone.png',
        ...(job.focus ? {detail:name+'/detail.png'} : {})
      }));
      writeFileSync(join(run,'comparison.png'),comparison(previews.map(p=>p.room)));
      writeFileSync(join(run,'distance-pair.png'),comparison(previews.map(p=>p.distance)));
      if(job.focus) writeFileSync(join(run,'detail-pair.png'),comparison(previews.map(p=>p.detail)));
    }
    if (readFileSync(join(project,'poster.json'),'utf8')!==config ||
        results.some(r=>hash(readFileSync(join(project,r.source)))!==r.sourceHash))
      throw Error('Inputs changed during proofing. Run again.');
    const report={mode,job,results,critiqueKey,visualReview:'pending',inkSource:'Chromium',proofSource:mode==='export' && job.unit==='mm'?'PDF':'Chromium'};
    writeFileSync(join(run,'report.json'),JSON.stringify(report,null,2)+'\n');
    renameSync(run,dest);
    console.log(dest);
  } catch(error) {
    rmSync(run,{recursive:true,force:true});
    throw error;
  } finally {await browser?.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
