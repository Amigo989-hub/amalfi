import {createClient} from "npm:@supabase/supabase-js@2.57.4";
import catalog from "./catalog.json" with {type:"json"};
const origins=new Set(["https://amalfi-dg10.onrender.com","https://amalfi-dinkelsbuehl.de","https://www.amalfi-dinkelsbuehl.de"]);
const orders=["new","accepted","preparing","ready","completed","cancelled"], reservations=["new","confirmed","completed","cancelled"];
const clean=(v:unknown,n=500)=>typeof v==="string"?v.trim().slice(0,n):"";
const mail=(v:unknown)=>{const s=clean(v,254).toLowerCase();return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)?s:""};
const time=(v:string)=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const key=(s:string,n:string)=>JSON.stringify([s,n]);
const items=new Map(catalog.map(x=>[key(x.section,x.name),x]));
const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,"0")).join("");
const dateBerlin=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
async function sendMail(table:string,row:any){
  const api=Deno.env.get("RESEND_API_KEY");
  if(!api||row.is_test)return false;
  const from=Deno.env.get("RESEND_FROM")||"Ristorante Amalfi <info@amalfi-dinkelsbuehl.de>";
  const restaurant=Deno.env.get("RESTAURANT_EMAIL")||"ristorante.amalfi@yahoo.de";
  const detail=table==="orders"?row.order_number+"\n"+row.items.map((i:any)=>i.quantity+" × "+i.name+" · "+i.price).join("\n")+"\nAbholzeit: "+row.requested_time+"\nGesamt: "+(row.total_cents/100).toFixed(2)+" EUR":row.reservation_date+" · "+row.reservation_time+" Uhr · "+row.guests+" Gäste";
  const subject=table==="orders"?"Bestellanfrage":"Reservierungsanfrage";
  const send=async(to:string,subject:string,text:string)=>{const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+api,"Content-Type":"application/json"},body:JSON.stringify({from,to:[to],subject,text})});return r.ok};
  try {const result=await Promise.all([send(row.email,subject+" eingegangen – Ristorante Amalfi","Guten Tag "+row.customer_name+",\nIhre Anfrage ist eingegangen.\n"+detail+"\nVerbindlich erst nach Bestätigung durch das Restaurant.\nRistorante Amalfi · 09851 53535"),send(restaurant,"Neue "+subject,detail+"\n"+row.customer_name+"\n"+row.phone+"\n"+row.email+"\nHinweis: "+(row.comment||"–"))]);return result.every(Boolean)}catch{return false}
}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin","Access-Control-Allow-Origin":origins.has(origin)?origin:"https://amalfi-dg10.onrender.com","Access-Control-Allow-Methods":"GET, POST, PATCH, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info"};
 const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
 if(origin&&!origins.has(origin))return reply(403,{error:"Nicht erlaubte Herkunft."});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 const route=new URL(req.url).pathname.split("/amalfi-api").pop()?.replace(/\/$/,"")||"/";
 if(route==="/health"&&req.method==="GET")return reply(200,{ok:true,mailConfigured:!!Deno.env.get("RESEND_API_KEY")});
 try {
  if(route.startsWith("/admin/")){
   const token=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"")||"";
   if(!token)return reply(401,{error:"Bitte melden Sie sich an."});
   const {data:auth,error:authError}=await db.auth.getUser(token);
   if(authError||!auth.user)return reply(401,{error:"Bitte erneut anmelden."});
   const {data:staff,error:staffError}=await db.from("staff_users").select("active").eq("user_id",auth.user.id).eq("active",true).maybeSingle();
   if(staffError||!staff)return reply(403,{error:"Kein Mitarbeiter-Zugang."});
   if(route==="/admin/mail-test"){
     const api=Deno.env.get("RESEND_API_KEY");
     if(req.method==="GET")return reply(200,{configured:!!api,liveEnabled:Deno.env.get("AMALFI_LIVE")==="true"});
     if(req.method!=="POST")return reply(405,{error:"Methode nicht erlaubt."});
     if(!api)return reply(503,{error:"Der E-Mail-Versand ist noch nicht eingerichtet."});
     const to=mail(auth.user.email);
     if(!to)return reply(400,{error:"Keine gültige Mitarbeiter-E-Mail."});
     const {data:allowed,error:limitError}=await db.rpc("amalfi_rate_limit",{p_bucket:await digest("staff-mail:"+auth.user.id),p_limit:3,p_seconds:900});
     if(limitError)throw limitError;
     if(!allowed)return reply(429,{error:"Zu viele Test-E-Mails. Bitte später erneut versuchen."});
     const from=Deno.env.get("RESEND_FROM")||"Ristorante Amalfi <info@amalfi-dinkelsbuehl.de>";
     const result=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+api,"Content-Type":"application/json"},body:JSON.stringify({from,to:[to],subject:"TEST – Ristorante Amalfi E-Mail-Versand",text:"Dies ist eine Test-E-Mail des Mitarbeiterbereichs. Es wurde keine Bestellung und keine Reservierung ausgelöst."})});
     if(!result.ok)return reply(502,{error:"Test-E-Mail fehlgeschlagen. Bitte prüfen Sie Resend."});
     return reply(200,{ok:true});
   }
   const table=route.slice(7);if(!["orders","reservations"].includes(table))return reply(404,{error:"Nicht gefunden."});
   if(req.method==="GET"){const {data,error}=await db.from(table).select("*").order("created_at",{ascending:false}).limit(200);if(error)throw error;return reply(200,{[table]:data})}
   if(req.method==="PATCH"){const b=await req.json();if(!b||!(table==="orders"?orders:reservations).includes(b.status)||!/^[0-9a-f-]{36}$/i.test(clean(b.id,36)))return reply(400,{error:"Ungültige Angaben."});const {data,error}=await db.from(table).update({status:b.status,updated_at:new Date().toISOString()}).eq("id",b.id).select("id").maybeSingle();if(error)throw error;return data?reply(200,{ok:true}):reply(404,{error:"Eintrag nicht gefunden."})}
   return reply(405,{error:"Methode nicht erlaubt."});
  }
  if(!["/orders","/reservations"].includes(route)||req.method!=="POST")return reply(404,{error:"Nicht gefunden."});
  const raw=await req.text();if(raw.length>32000)return reply(413,{error:"Anfrage zu groß."});let b;try{b=JSON.parse(raw)}catch{return reply(400,{error:"Ungültige Anfrage."})}
  if(!b||typeof b!=="object"||Array.isArray(b))return reply(400,{error:"Ungültige Anfrage."});
  if(clean(b.website))return reply(400,{error:"Ungültige Anfrage."});
  const customer_name=clean(b.customerName,120),phone=clean(b.phone,60),email=mail(b.email),comment=clean(b.comment,1000);
  if(!customer_name||phone.replace(/\D/g,"").length<5||!email)return reply(400,{error:"Bitte prüfen Sie Name, Telefon und E-Mail."});
  const is_test=Deno.env.get("AMALFI_LIVE")!=="true"||origin==="https://amalfi-dg10.onrender.com"||!origin;
  const ip=(req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
  for(const [bucket,limit] of [["ip:"+ip,20],["mail:"+email,5]] as const){const {data,error}=await db.rpc("amalfi_rate_limit",{p_bucket:await digest(bucket),p_limit:limit,p_seconds:900});if(error)throw error;if(!data)return reply(429,{error:"Zu viele Anfragen. Bitte versuchen Sie es später erneut."})}
  let row:any={customer_name,phone,email,comment:comment||null,status:"new",is_test,email_sent:false};
  const table=route.slice(1);
  if(table==="orders"){
   if(!Array.isArray(b.items)||!b.items.length||b.items.length>50||!time(clean(b.requestedTime,5)))return reply(400,{error:"Bitte wählen Sie Gerichte und eine gültige Abholzeit."});
   const list=[];let total=0,count=0;
   for(const i of b.items){if(!i||typeof i!=="object")return reply(400,{error:"Ungültiges Gericht."});const item=items.get(key(clean(i.section,120),clean(i.name,300)));const quantity=Number(i.quantity);if(!item||!Number.isInteger(quantity)||quantity<1||quantity>30)return reply(400,{error:"Ungültiges Gericht oder Menge. Bitte laden Sie die Speisekarte neu."});count+=quantity;total+=item.cents*quantity;list.push({name:item.name,section:item.section,price:item.price,quantity});}
   if(count>100)return reply(400,{error:"Bitte bestellen Sie größere Mengen telefonisch."});
   row={...row,order_number:"AM-"+(is_test?"TEST-":"")+dateBerlin().replaceAll("-","").slice(2)+"-"+crypto.randomUUID().slice(0,8).toUpperCase(),fulfillment:"pickup",requested_time:clean(b.requestedTime,5),items:list,total_cents:total};
  }else{
   const date=clean(b.date,10),t=clean(b.time,5),guests=Number(b.guests);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<dateBerlin()||!time(t)||!Number.isInteger(guests)||guests<1||guests>30)return reply(400,{error:"Bitte prüfen Sie Datum, Uhrzeit und Gästezahl."});
   const d=new Date(date+"T12:00:00Z");if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)return reply(400,{error:"Ungültiges Datum."});
   row={...row,reservation_date:date,reservation_time:t,guests};
  }
  const {data,error}=await db.from(table).insert(row).select("id").single();if(error)throw error;
  const emailSent=await sendMail(table,row);if(emailSent)await db.from(table).update({email_sent:true}).eq("id",data.id);
  return reply(201,{ok:true,orderNumber:row.order_number,emailSent,isTest:is_test});
 }catch(e){console.error("Amalfi API",e instanceof Error?e.message:"request failed");return reply(500,{error:"Die Anfrage konnte nicht verarbeitet werden. Bitte rufen Sie uns an."})}
});