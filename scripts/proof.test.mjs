import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, rmSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { PDFDocument } from 'pdf-lib';
import { PNG } from 'pngjs';

const cli = join(import.meta.dirname,'proof.mjs');
const config = {unit:'px',width:400,height:600,bleed:0,safe:20,copy:{title:'FORM'}};
const art = (x=40,fill='tan',extra='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
  <rect width="400" height="600" fill="FILL"/>
  <text data-copy="title" x="XPOS" y="150" font-size="64">FORM</text>EXTRA</svg>`
  .replace('FILL',fill).replace('XPOS',x).replace('EXTRA',extra);

function project(t) {
  const root=mkdtempSync(join(tmpdir(),'print job '));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const put=(name,data)=>writeFileSync(join(root,name),data);
  put('poster.json',JSON.stringify(config));
  put('master.svg',art());
  const run=(mode,expectedFailure)=>{
    const {status,stdout,stderr}=spawnSync(process.execPath,[cli,mode,root],{encoding:'utf8',cwd:root});
    if(expectedFailure){
      assert.notEqual(status,0);
      assert.match(stderr,expectedFailure);
      return;
    }
    assert.equal(status,0,stderr);
    const dir=stdout.trim();
    const read=name=>readFileSync(join(dir,name));
    return {read,report:JSON.parse(read('report.json'))};
  };
  return {root,put,run};
}

test('screen output preserves pixel dimensions, clean trim, source and distance proof',t=>{
  const {run}=project(t);
  const {read,report}=run('export');
  assert.equal(report.results[0].export.width,400);
  assert.equal(read('master.svg').toString(),art());
  assert.equal(PNG.sync.read(read('distance.png')).height,180);
  const image=PNG.sync.read(read('poster.png'));
  assert.equal(image.height,600);
  assert.deepEqual(image.data,PNG.sync.read(read('trim.png')).data);
  assert.notDeepEqual(image.data,PNG.sync.read(read('guides.png')).data);
});

function checkCritique(read,report,names,keys) {
  assert.deepEqual(Object.values(report.critiqueKey).sort(),names);
  for (const [label,name] of Object.entries(report.critiqueKey)) {
    assert.match(label,/^0[1-3]$/);
    for(const view of keys) {
      assert.deepEqual(read('critique/'+label+'/'+view+'.png'),read(name+'/'+view+'.png'));
    }
  }
}

test('three studies compare in order and duplicates fail only within this set',t=>{
  const {put,run}=project(t);
  for(const [name,colour] of [['a','red'],['b','blue'],['c','green']]) put(name+'.svg',art(40,colour));
  const {read,report}=run('compare');
  assert.equal(report.results.length,3);
  checkCritique(read,report,['a','b','c'],['distance','room','trim','tone']);
  const comparison=PNG.sync.read(read('comparison.png'));
  assert.equal(comparison.width,1296);
  assert.deepEqual([...comparison.data.subarray(4*(30*comparison.width+30),4*(30*comparison.width+30)+3)],[255,0,0]);
  put('c.svg',art(40,'red'));
  run('compare',/Identical candidates/);
});

test('a failed revision cannot replace successful exports',t=>{
  const {root,put,run}=project(t);
  const {read}=run('export');
  for(const [svg,failure] of [
    [art(1),/outside safe area/],
    [art().replace('FORM','FROM'),/copy mismatch/],
    [art().replace('0 0 400','0 0 390'),/Expected viewBox/],
    [art().replace('data-copy','display="none" data-copy'),/hidden or empty/],
    [art(40,'tan','<image href="missing.jpg" width="40" height="40"/>'),/Embed raster/],
    [art(40,'tan','<script/>'),/static SVG/]
  ]){
    put('master.svg',svg);run('export',failure);
  }
  assert.equal(readdirSync(join(root,'_proofs')).length,1);
  assert.equal(read('master.svg').toString(),art());
  put('poster.json',JSON.stringify({...config,bleed:3}));
  run('proof',/zero bleed/);
});

test('print export has one A3 trim, full bleed, a rendered PDF proof and embedded type',async t=>{
  const {root,run}=project(t);
  for (const f of ['master.svg','poster.json'])
    copyFileSync(join(import.meta.dirname,'../examples/tide',f),join(root,f));
  const {read,report}=run('export');
  const doc=await PDFDocument.load(read('poster.pdf'));
  assert.equal(doc.getPageCount(),1);
  const page=doc.getPage(0);
  const mm=points=>Math.round(points*25.4/72*100)/100;
  const box=({x,y,width,height})=>[x,y,width,height].map(mm);
  assert.deepEqual(box(page.getBleedBox()),[0,0,303,426]);
  assert.deepEqual(box(page.getTrimBox()),[3,3,297,420]);
  assert.equal(report.proofSource,'PDF');
  assert.equal(report.critiqueKey,undefined);
  assert.ok(report.results[0].export.fonts.length);
  assert.equal(PNG.sync.read(read('guides.png')).height,1800);
});

test('under-resolution images fail a specified print threshold',t=>{
  const {put,run}=project(t);
  const png=PNG.sync.write(new PNG({width:8,height:8})).toString('base64');
  put('poster.json',JSON.stringify({...config,unit:'mm',minPpi:200}));
  put('master.svg',art(40,'tan','<image href="data:image/png;base64,'+png+'" width="100" height="100"/>'));
  run('proof',/below requested minimum PPI/);
});

test('edit shows the same approved line at both sizes without replacing either source',t=>{
  const {root,put,run}=project(t);
  const rival=art(75,'coral').replace('y="150" font-size="64"','y="500" font-size="42"');
  put('poster.json',JSON.stringify({...config,focus:'title'}));
  put('rival.svg',rival);
  const {read,report}=run('edit');
  assert.equal(report.visualReview,'pending');
  checkCritique(read,report,['master','rival'],['distance','room','trim','tone','detail']);
  assert.deepEqual(report.results.map(r=>r.source),['master.svg','rival.svg']);
  assert.ok(report.results.every(r=>!r.export && r.focus.key==='title' && r.text[0].ink.changedPixels>0));
  const [a,b]=report.results.map(r=>r.focus);
  assert.ok(b.top>a.top && b.height<a.height);
  assert.equal(PNG.sync.read(read('detail-pair.png')).width,a.width+b.width+72);
  for (const [i,name] of ['master','rival'].entries()) {
    const crop=PNG.sync.read(read(name+'/detail.png'));
    const {left,top,width,height}=report.results[i].focus;
    const expected=new PNG({width,height});
    PNG.bitblt(PNG.sync.read(read(name+'/trim.png')),expected,left,top,width,height,0,0);
    assert.deepEqual(crop.data,expected.data);
  }
  assert.equal(PNG.sync.read(read('distance-pair.png')).height,228);
  assert.equal(PNG.sync.read(read('comparison.png')).height,648);
  assert.equal(readFileSync(join(root,'master.svg'),'utf8'),art());
  assert.equal(readFileSync(join(root,'rival.svg'),'utf8'),rival);
  put('rival.svg',art());
  run('edit',/Identical candidates/);
  put('rival.svg',rival.replace('FORM','FIRM'));
  run('edit',/copy mismatch/);
  put('poster.json',JSON.stringify({...config,focus:'not-in-copy'}));
  run('proof',/name a key/);
  assert.equal(readdirSync(join(root,'_proofs')).length,1);
});

test('ink warnings identify covered and low-contrast lines that have valid boxes',t=>{
  const {put,run}=project(t);
  const hidden=art(40,'tan','<rect width="400" height="250" fill="navy"/>');
  put('master.svg',hidden);
  const covered=run('proof').report.results[0];
  assert.equal(covered.text[0].ink.changedPixels,0);
  assert.match(covered.warnings.join(' '),/title contributes no visible pixels/);
  put('master.svg',art(40,'#080808').replace('data-copy','style="fill:black" data-copy'));
  const low=run('export');
  assert.match(low.report.results[0].warnings.join(' '),/barely changes/);
  assert.ok(low.report.results[0].text[0].ink.changedPixels>0);
  assert.equal(low.report.results[0].text[0].ink.peakChannelChange,8);
  assert.match(low.read('master.svg').toString(),/style="fill:black"/);
});

test('unlettered artwork can be compared without a focus line',t=>{
  const {put,run}=project(t);
  put('poster.json',JSON.stringify({...config,copy:{}}));
  for (const [name,fill] of [['master','red'],['rival','navy']])
    put(name+'.svg',art(40,fill).replace(/<text.*?<\/text>/,''));
  const {read,report}=run('edit');
  assert.deepEqual(report.results.map(r=>r.text),[[],[]]);
  assert.throws(()=>read('detail-pair.png'),/ENOENT/);
  assert.equal(PNG.sync.read(read('master/room.png')).height,600);
});
