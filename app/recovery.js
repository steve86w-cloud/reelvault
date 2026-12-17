// Local, bounded recovery history. No credentials or network access.
(function(global){
function valid(a){return Array.isArray(a)&&a.every(m=>m&&typeof m.id==='string'&&typeof m.title==='string'&&['Owned','Missing','Ordered','Shortlist'].includes(m.status))&&new Set(a.map(m=>m.id)).size===a.length}
function create(storage,{limit=8,maxBytes=1500000,now=()=>new Date().toISOString()}={}){
const k='reelvault-recovery-v1';
function list(){try{let a=JSON.parse(storage.getItem(k)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x.at==='string'&&typeof x.reason==='string'&&valid(x.movies)):[]}catch{return []}}
function capture(movies,reason='Before collection change'){if(!valid(movies))return {ok:false,error:'Invalid collection'};try{let a=list(),data=JSON.stringify(movies);if(a[0]&&JSON.stringify(a[0].movies)===data)return {ok:true,unchanged:true};let item={at:now(),reason,movies:JSON.parse(data)};a=[item,...a].slice(0,limit);while(a.length>1&&JSON.stringify(a).length>maxBytes)a.pop();if(JSON.stringify(a).length>maxBytes)return {ok:false,error:'Collection exceeds recovery storage budget'};storage.setItem(k,JSON.stringify(a));return {ok:true}}catch(e){return {ok:false,error:'Recovery storage unavailable or full'}}}
return {list,capture,valid};
}
global.ReelVaultRecovery={create,valid};
})(globalThis);
