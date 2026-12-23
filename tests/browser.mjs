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
 // Fake the recognition provider and metadata service; no real photos, credentials or paid requests.
 await page.evaluate(()=>{window.reelvaultRecognizeMovies=async()=>[{title:'Test Film',year:2020,format:'4K UHD'},{title:'New Film',year:2024,format:'Blu-ray'},{title:'Unknown Format',year:2025,format:null}];token='fake';api=async(path)=>{if(path.startsWith('search/movie')){let q=new URLSearchParams(path.split('?')[1]).get('query');let data={'Test Film':[101,2020],'New Film':[102,2024],'Unknown Format':[103,2025]}[q];return {results:data?[{id:data[0],title:q,release_date:data[1]+'-01-01'}]:[]}}return {runtime:100}}});
 page.on('dialog',dialog=>dialog.accept());
 const png=await page.evaluate(()=>{let c=document.createElement('canvas');c.width=100;c.height=100;return c.toDataURL('image/png').split(',')[1]});
 await page.locator('#photoFile').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.locator('#photoAI').click();
 await page.waitForFunction(()=>document.getElementById('photoTitles').value.includes('New Film (2024)'));
 await page.locator('#photoLookup').click();
 await page.locator('[data-group="2"]').waitFor();
 assert.equal(await page.locator('#photoSave').isDisabled(),true);
 await page.locator('[data-group="0"]').selectOption('0');
 await page.locator('[data-group="1"]').selectOption('0');
 await page.locator('[data-group="2"]').selectOption('0');
 assert.equal(await page.locator('[data-format="1"]').inputValue(),'Blu-ray');
 await page.locator('#photoSave').click();
 await page.waitForFunction(()=>document.getElementById('photoStatus').textContent.includes('Confirm the physical format'));
 await page.locator('[data-group="2"]').selectOption('');
 await page.locator('#photoSave').click();
 await page.waitForFunction(()=>document.getElementById('photoStatus').textContent.includes('1 added'));
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('reelvault-v3')));
 assert.equal(stored.length,3);
 assert.equal(stored.filter(m=>m.title==='Test Film').length,1);
 assert.equal(stored.find(m=>m.title==='New Film').format,'Blu-ray');
 await page.locator('#photoClose').click();
 await page.evaluate(()=>document.getElementById('settings').click());
 await page.locator('#config[open]').waitFor();
 await page.locator('#recoveryNow').click();
 assert.ok(await page.locator('#recoveryList').innerText().then(t=>t.includes('2 films')&&t.includes('3 films')));
 await page.locator('#configClose').click();
 assert.deepEqual(errors,[],'Uncaught browser errors');
 await context.close();
}
console.log('PASS: desktop/mobile home, profiles, navigation, privacy, photo dialog and recovery settings');
}finally{await browser.close()}
