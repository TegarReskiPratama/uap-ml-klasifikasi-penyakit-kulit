const {chromium}=require('playwright');
const {openLab}=require('./lab-session.cjs');
(async()=>{
 const b=await chromium.launch({args:['--use-angle=d3d11']});
 try{
 const failures=[];const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true});
 const f=await openLab(p);
 await f.locator('#tune').click();
 await f.locator('[data-tool=full]').click();await p.waitForTimeout(500);
 const full=await f.evaluate(()=>document.fullscreenElement?'OK':document.querySelector('#displayMessage')?.innerText);
 console.log('Fullscreen',full);
 if(!full)throw Error('Fullscreen tanpa respons');
 if(full==='OK')await f.evaluate(()=>document.exitFullscreen());
 await f.locator('[data-tool=exit]').click();
 await f.locator('#play').click();
 for(const [width,height] of [[1440,900],[1120,710],[1024,768],[900,750],[768,1024],[390,844],[360,650],[667,375],[845,390]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(490);
  const out=await f.evaluate(()=>{
    const rects=[...document.querySelectorAll('#field,#sector,#pilot,#quick,#radar,#playActions,#stride,#room header,#room footer')].map(x=>[x.id||x.tagName,x.getBoundingClientRect()]).filter(([id,r])=>r.width>0&&r.height>0);
    const bad=[]; for(let i=0;i<rects.length;i++){
     const [a,r]=rects[i];
     if(r.x<-1||r.y<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)bad.push([a,'screen']);
     for(const [b,g] of rects.slice(i+1)){
      const dx=Math.min(r.right,g.right)-Math.max(r.x,g.x),dy=Math.min(r.bottom,g.bottom)-Math.max(r.y,g.y);
      if(dx>1&&dy>1)bad.push([a,b,Math.round(dx),Math.round(dy)])
     }
    }
    return {bad,n:rects.length};
  });
  console.log(width,JSON.stringify(out));
  if(out.bad.length||out.n<7)failures.push([width,height,out])
  if(process.env.BRICKLAB_SCREEN_DIR&&[390,667].includes(width))await p.screenshot({path:process.env.BRICKLAB_SCREEN_DIR+'/lay'+width+'.png'})
 }
 if(failures.length)throw Error(JSON.stringify(failures))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})