import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try {
for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
 const context=await browser.newContext({viewport,serviceWorkers:'block'});
 await context.route('https://**/*',route=>route.abort());
 await context.addInitScript(()=>{localStorage.setItem('reelvault-v3',JSON.stringify([{id:'test-a',title:'Test Film',year:2020,format:'4K UHD',status:'Owned',franchise:'Test Saga',watched:false,paid:29.99},{id:'test-b',title:'Test Sequel',year:2022,format:'4K UHD',status:'Missing',franchise:'Test Saga'}]));});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'load'});
 await page.locator('#homeShelves .tile').first().waitFor();
 await page.locator('#homeShelves .tile').first().click();
 await page.locator('#movie[open] .filmSynopsis').first().waitFor();
 await page.locator('#close').click();
 const nav=viewport.width<700?'.mobileNav':'.desktopNav';
 await page.locator(nav+' [data-tab="Franchises"]').click();
 await page.locator('#content .shelf').first().waitFor();
 await page.locator(nav+' [data-tab="Owned"]').click();
 await page.locator('#content .tile').first().waitFor();
 assert.equal(await page.locator('#content .tile').count(),1);
 assert.ok(!(await page.locator('#content').innerText()).includes('29.99'));
 await page.locator('#add').click();
 await page.locator('#photoOpen').click();
 await page.locator('#photoImport[open]').waitFor();
 await page.locator('#photoClose').click();
 await page.evaluate(()=>document.getElementById('settings').click());
 await page.locator('#config[open]').waitFor();
 await page.locator('#recoveryNow').click();
 assert.ok(await page.locator('#recoveryList').innerText().then(t=>t.includes('2 films')));
 await page.locator('#configClose').click();
 assert.deepEqual(errors,[],'Uncaught browser errors');
 await context.close();
}
console.log('PASS: desktop/mobile home, profiles, navigation, privacy, photo dialog and recovery settings');
}finally{await browser.close()}
