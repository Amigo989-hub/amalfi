const url=(import.meta.env.VITE_SUPABASE_URL||"").replace(/\/$/,"");
const anon=import.meta.env.VITE_SUPABASE_ANON_KEY;
export const apiConfigured=!!(url&&anon);
export const demoMode=window.location.hostname==="amalfi-dg10.onrender.com";
export const publicEnabled=apiConfigured&&(demoMode||["amalfi-dinkelsbuehl.de","www.amalfi-dinkelsbuehl.de"].includes(window.location.hostname));
export const apiFetch=(path,options={})=>{
 if(!apiConfigured)throw new Error("Die Verbindung zum Restaurant ist noch nicht eingerichtet.");
 return fetch(url+"/functions/v1/amalfi-api"+path,{...options,headers:{"Content-Type":"application/json",apikey:anon,...options.headers}});
};
export function menuVariants(menu){
 return menu.map(section=>{
  let group="";
  return {...section,entries:section.entries.flatMap(entry=>{
   if(entry.type==="subtitle"){group=entry.name;return [entry];}
   if(entry.type!=="item")return [entry];
   const variants=entry.price.split("|").map(p=>p.trim()).map(p=>{
    const m=p.match(/(\d+[,.]\d{2})\s*€\s*$/);
    if(!m)return null;
    const size=p.slice(0,m.index).trim(),name=entry.name+(size?" ("+size+")":"");
    const catalogId=JSON.stringify([section.title,group,entry.name,size,entry.description||""]);
    const orderName=(group?group+" – ":"")+name+(entry.name==="Pizzabrot"&&entry.description?" ("+entry.description+")":"");
    return {...entry,name,orderName,catalogId,price:m[1]+" €",cents:Math.round(Number(m[1].replace(",","."))*100)};
   }).filter(Boolean);
   return variants.length?variants:[{...entry,cents:null}];
  })};
 });
}
