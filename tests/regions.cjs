const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
 try{for(const width of [1280,820,390]){
 const mobile=width===390,p=await b.newPage({viewport:{width,height:840},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
 if(mobile)await p.route('**/three.module.js',r=>r.abort());
 await p.goto('http://127.0.0.1:8768/index.html');await p.click('#island');
 const f=p.frameLocator('iframe[title="Play Elemental Adventure"]');
 await f.locator('#atlas').click();await f.locator('a[href="regions.html"]').click();
 await p.waitForURL('**/regions.html');
 if(!mobile)await p.waitForSelector('#sky canvas');
 assert.equal(await p.locator('#pins button').count(),12);
 const act=l=>mobile?l.tap():l.click();
 await act(p.locator('#pins button').nth(1));await act(p.locator('#launch'));
 const moves=[[1,-2],[2],[2],[-3],[1,1],[1,1],[-2,2],[1,1],[1,1],[1,1],[1]],correct=[1,2,0,1,2,0,1,2,0,1,2];
 async function solve(i){
 console.log('Solving',width,i+2);await p.waitForURL('**/regions.html#'+(i+2));
 await p.waitForSelector('.row');
 for(const [j,d] of moves[i].entries())for(let n=0;n<Math.abs(d);n++)await act(p.locator('.row').nth(j).locator('button').nth(d>0?1:0));
 if(!i)await p.reload();
 await act(p.locator('#controls .gold'));await p.waitForSelector('#step:has-text("APPLY")');
 const ans=p.locator('#controls button');
 if(!i){await act(ans.first());assert.match(await p.innerText('#msg'),/Try again/)}
 await act(ans.nth(correct[i]));await p.waitForSelector('#step:has-text("CLEARED")');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 }
 for(let i=0;i<moves.length;i++){
 await solve(i);
 if(!i){await p.getByText('Replay without extra XP').click();await solve(i)}
 await act(p.locator('#controls .gold'))
 }
 await p.waitForSelector('#world');await p.reload();await p.click('#trophy');
 assert.match(await p.innerText('#records'),/11 . 12 islands cleared/);
 assert.equal(await p.evaluate(()=>ChemistryTools.progress().history.filter(e=>e.key.startsWith('cf-region-v1-')).length),11);
 assert.deepEqual(errors,[]);console.log('Islands passed',width);await p.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})