import React from "react";
import Seasonal from "./Seasonal.jsx";

const features=[
  {name:"Pizza & Antipasti",image:"gallery-32.jpg",alt:"Pizza mit Burrata, Prosciutto und Mandeln",text:"Italienische Klassiker"},
  {name:"Pasta & Risotto",image:"gallery-28.jpg",alt:"Pasta mit Garnelen",text:"Mediterrane Spezialitäten"},
  {name:"Fisch & Meeresfrüchte",image:"gallery-23.webp",alt:"Gegrillte Dorade mit Gemüse",text:"Ein Geschmack vom Meer"}
];
export default function AlternativeHome(){return <div className="a2-home">
<section className="a2-hero">
  <img className="a2-hero-image" src="/images/hero.webp" alt="Ristorante Amalfi in Dinkelsbühl" fetchPriority="high"/>
  <div className="a2-hero-inner"><p className="a2-kicker">DINKELSBÜHL · SEGRINGER STRASSE 54</p>
  <h1>Italien beginnt<br/><i>bei uns.</i></h1>
  <p>Ein gedeckter Tisch, ein gutes Glas Wein und die Freude an der italienischen Küche. Willkommen im Amalfi.</p>
  <div className="a2-actions"><a className="a2-btn a2-btn-light" href="/form">Tisch reservieren <span>↗</span></a><a className="a2-btn a2-btn-outline" href="/speisekarte">Speisekarte entdecken <span>↗</span></a></div></div>
  <div className="a2-hero-bottom"><span>Ristorante Amalfi</span><a href="#ueber-uns">Entdecken ↓</a><span>Frisch. Italienisch. Herzlich.</span></div>
</section>
<section className="a2-intro a2-wrap" id="ueber-uns">
  <div className="a2-intro-photo"><img src="/images/gallery-02.webp" alt="Gastraum und Bar des Amalfi" loading="lazy"/><span>01 — Unser Ristorante</span></div>
  <div className="a2-intro-copy"><p className="a2-kicker">BENVENUTI A TUTTI</p><h2>Ein Ort für<br/>schöne <i>Momente.</i></h2><p>Mitten in der historischen Altstadt von Dinkelsbühl bringen wir ein Stück Süditalien auf Ihren Teller. Traditionelle Gerichte, mediterrane Kreationen und ausgesuchte italienische Weine.</p><p>Genießen Sie unsere herzliche Atmosphäre im Restaurant oder auf unserer Terrasse mit Blick auf den Dom.</p><a className="a2-textlink" href="/galerie">Unser Restaurant entdecken ↗</a></div>
</section>
<section className="a2-menu a2-wrap"><div className="a2-section-head"><div><p className="a2-kicker">MIT LIEBE ZUBEREITET</p><h2>Die Küche <i>Italiens.</i></h2></div><a className="a2-textlink" href="/speisekarte">Zur gesamten Speisekarte ↗</a></div>
<div className="a2-dishes">{features.map((f,i)=><a href="/speisekarte" className="a2-dish" key={f.name}><div className="a2-dish-img"><img src={"/images/"+f.image} alt={f.alt} loading="lazy"/></div><div className="a2-dish-text"><div><small>{f.text}</small><h3>{f.name}</h3></div><span aria-hidden="true">↗</span></div></a>)}</div></section>
<section className="a2-order"><div className="a2-wrap"><div><p className="a2-kicker">AMALFI FÜR ZU HAUSE</p><h2>Ihr Lieblingsgericht.<br/><i>Zum Mitnehmen.</i></h2></div><div><p>Wählen Sie Ihre Gerichte aus unserer Speisekarte und bestellen Sie bequem zur Abholung.</p><a className="a2-btn a2-btn-light" href="/speisekarte#bestellen">Online bestellen <span>↗</span></a></div></div></section>
<div className="a2-season"><Seasonal /></div>
<section className="a2-visit a2-wrap" id="kontakt"><div className="a2-visit-copy"><p className="a2-kicker">WIR FREUEN UNS AUF SIE</p><h2>Bis bald<br/><i>im Amalfi.</i></h2><div className="a2-visit-info"><div><h3>Öffnungszeiten</h3><dl><div><dt>Montag</dt><dd>Ruhetag</dd></div><div><dt>Dienstag</dt><dd>17:30–22:00 Uhr</dd></div><div><dt>Mittwoch–Sonntag</dt><dd>11:30–14:30 Uhr<br/>17:30–22:00 Uhr</dd></div></dl></div><div><h3>Kontakt & Anfahrt</h3><p>Segringer Straße 54<br/>91550 Dinkelsbühl</p><a href="tel:+49985153535">09851 53535</a><br/><a className="a2-textlink" href="https://maps.google.com/?q=Segringer+Straße+54+91550+Dinkelsbühl" target="_blank" rel="noreferrer">Route planen ↗</a></div></div><a className="a2-btn a2-btn-dark" href="/form">Tisch reservieren <span>↗</span></a></div><img src="/images/gallery-01.webp" alt="Eingang zum Ristorante Amalfi" loading="lazy"/></section>
</div>}
