const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});for(const mobile of [false,true]){let p=await b.newPage({viewport:{width:mobile?390:1280,height:850},isMobile:mobile,hasTouch:mobile});p.setDefaultTimeout(4000);
// Field investigations are in the world map's More games dialog.
async function openInvestigations() {
  await p.waitForURL('**/world-map.html');
  await p.getByRole('button',{name:'More games',exact:true}).click();
  await p.locator('#arcade[open] #districts article a').nth(2).waitFor({state:'visible'});
}
for(let i=0;i<3;i++){await p.goto('http://127.0.0.1:8768/index.html');await p.getByText('Explore Chemistry World',{exact:true}).first().click();
await openInvestigations();
await p.locator('#districts article a').nth(i).click();
if(!i){await p.locator('#task .choice').first().click();for(let t of ['Enter the lab','Add a little ammonia','Add excess ammonia'])await p.getByRole('button',{name:t,exact:true}).click()}else if(i===1){await p.check('[value=higher]');await p.click('#run');await p.locator('#time').press('End')}else{await p.click('#copper');await p.selectOption('#predict','oxygen');await p.locator('#prediction button').click();await p.locator('#replay').press('End')}for(let k of ['obs="5"','ans="9"','hint','ans="8"'])await p.click('[data-'+k+']');await p.click('a[href="mistakes.html#field"]');await p.locator('#field article').last().getByText('Try the follow-up question').click();await p.click('[data-practice="12"]');await p.getByText('Return to world map →').click();
await p.waitForURL('**/world-map.html');
await p.reload();
await openInvestigations();
if(!/Replay/.test(await p.locator('#districts article a').nth(i).innerText()))throw Error('missing replay');console.log(mobile,i,'passed')}await p.close()}await b.close()})().catch(e=>{console.error(e);process.exit(1)})
