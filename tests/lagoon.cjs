const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{for(let mobile of [false,true]){
let p=await b.newPage({viewport:{width:mobile?390:1280,height:840},hasTouch:mobile,isMobile:mobile});p.setDefaultTimeout(7000);
if(mobile)await p.route('**/three.module.js',r=>r.abort());
await p.goto('http://127.0.0.1:8768/index.html');await p.click('a[href="odyssey.html"]');
await p.click('#walk');await p.getByText('Collect sample',{exact:true}).click();await p.click('#walk');await p.click('#enter');
let click=t=>p.getByRole('button',{name:t,exact:true}).click(),choice=n=>p.locator('#task .choice').nth(n).click();
await choice(1);for(let t of ['Enter the lab','Add a little ammonia','Add excess ammonia','Investigate the particles','Inspect the final complex'])await click(t);
await choice(1);await p.click('#continue-step');for(let i=0;i<3;i++)await p.locator('#task select').nth(i).selectOption(String(i));await click('Check sequence');await choice(0);await p.click('#continue-step');await choice(1);await p.click('#continue-step');await p.click('#task a[href="odyssey.html"]');for(let i of [0,1]){let pick=p.locator('[data-pick="'+i+'"]');await pick.evaluate(b=>b.scrollIntoView({block:'center'}));if(mobile)await pick.tap();else await pick.click()}await p.reload();await p.locator('#badge').getByText(/Solved after feedback/).waitFor();console.log('Lagoon passed',mobile,await p.locator('canvas').count());await p.close()}}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})