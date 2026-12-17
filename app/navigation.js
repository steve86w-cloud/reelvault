
(function(){
const hub=$('hub'),home=$('homeShelves'),editPanel=$('editPanel');
$('hubOpen').onclick=()=>hub.showModal();$('hubClose').onclick=()=>hub.close();hub.onclick=e=>{let b=e.target.closest('[data-hub]');if(b){hub.close();$(b.dataset.hub).click()}};
const oldRender=render;
function shelf(title,desc,list){return list.length?'<section class="homeStrip"><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p><div class="strip">'+list.slice(0,18).map(tile).join('')+'</div></section>':''}
render=function(){oldRender();let isHome=tab==='Franchises'&&!$('search').value.trim();home.hidden=!isHome;let owned=movies.filter(m=>m.status==='Owned'&&shelvesOf(m).length);let recent=owned.filter(m=>/^\d{4}-\d{2}-\d{2}$/.test(m.received||m.purchased||'')).sort((a,b)=>String(b.received||b.purchased).localeCompare(String(a.received||a.purchased)));let unseen=owned.filter(m=>!m.watched).sort((a,b)=>a.title.localeCompare(b.title));home.innerHTML=isHome?shelf('Recently acquired','Latest dated additions to your franchise collection',recent)+shelf('Ready to watch','Owned franchise films you have not marked watched',unseen):'';if(isHome&&!shelfNames().length)$('content').innerHTML='<p class="muted">No named franchise shelves yet. Discover a franchise in Explore tools, or assign one to an existing film.</p>';};
home.onclick=e=>{let b=e.target.closest('[data-id]');if(b){let m=movies.find(x=>x.id===b.dataset.id);if(m)open(m)}};
const oldOpen=open;open=function(m){editPanel.open=!m;oldOpen(m);$('movie').scrollTop=0};
const previousProfile=profile;profile=function(m){previousProfile(m);let detail=$('profile').querySelector('.detail > div:last-child');if(detail){let chips=document.createElement('div');chips.className='movieSummary';for(let v of [m.format||'4K UHD',m.status||'Missing',m.watched?'Watched':'Not watched',m.director].filter(Boolean)){let span=document.createElement('span');span.textContent=v;chips.append(span)}detail.querySelector('h2')?.after(chips)}};
$('movie').querySelector(':scope > .foot')?.classList.add('movieClose');$('movie').addEventListener('close',()=>editPanel.open=false);render();
})();
