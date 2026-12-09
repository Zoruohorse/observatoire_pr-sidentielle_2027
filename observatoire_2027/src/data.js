export const names=['themes','parties','actors','positions','sources','analyses','relations','signals','impacts'];
export async function load(){return Object.fromEntries(await Promise.all(names.map(async n=>{const r=await fetch(new URL('../data/'+n+'.json',import.meta.url));if(!r.ok)throw Error(n+' : '+r.status);const d=await r.json();if(!Array.isArray(d))throw Error(n+' doit être un tableau');return [n,d]})))}
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const safeUrl=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
