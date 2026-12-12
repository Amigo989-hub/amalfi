import React, { useEffect, useRef, useState } from "react";
import { groups } from "./Seasonal.jsx";

const mapURL = "https://maps.google.com/?q=Segringer+Straße+54+91550+Dinkelsbühl";
const phoneURL = "tel:+49985153535";
const icons = {
  call: <path d="M7.8 3H4.4A1.5 1.5 0 0 0 3 4.7C3.9 13.2 10.8 20 19.3 21a1.5 1.5 0 0 0 1.7-1.5v-3.1a1.4 1.4 0 0 0-1.1-1.4l-3.3-.8a1.5 1.5 0 0 0-1.5.4l-1.6 1.7a15.7 15.7 0 0 1-5.8-5.8L9.4 9a1.6 1.6 0 0 0 .4-1.5L9 4.1A1.4 1.4 0 0 0 7.8 3Z"/>,
  bag: <path d="M4.3 7.5h15.4L21 21H3L4.3 7.5ZM8.5 10V6a3.5 3.5 0 1 1 7 0v4"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M3 10h18M8 14h.2m3.8 0h.2m3.8 0h.2M8 17.5h.2m3.8 0h.2"/></>,
  book: <path d="M12 6C9 4 5 4 2 4.6v14C5 18 9 18 12 20c3-2 7-2 10-1.4v-14C19 4 15 4 12 6Zm0 0v14"/>,
  pin: <><path d="M19.5 10C19.5 15 12 22 12 22S4.5 15 4.5 10a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="10" r="2.65"/></>,
  clock: <><circle cx="12" cy="12" r="9.4"/><path d="M12 6.5V12l3.7 2"/></>,
  menu: <path d="M2 5h20M2 12h20M2 19h20"/>,
  close: <path d="m4 4 16 16M20 4 4 20"/>,
  next: <path d="m9 5 7 7-7 7"/>,
  prev: <path d="m15 5-7 7 7 7"/>
};
function Glyph({ name }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

const navigation = [
  ["Speisekarte","/speisekarte"],["Mittagstisch","/#saison"],["Über uns","/#ueber-uns"],
  ["Galerie","/galerie"],["Kontakt","/#kontakt"]
];
function Header({ home }) {
  const [open,setOpen] = useState(false);
  const [scrolled,setScrolled] = useState(window.scrollY > 50);
  const toggle = useRef();
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 50);
    const close = e => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("scroll",scroll,{passive:true});
    if (open) document.addEventListener("keydown",close);
    return () => {
      window.removeEventListener("scroll",scroll);
      document.removeEventListener("keydown",close);
    };
  },[open]);
  const solid = !home || scrolled || open;
  return <header className={'c-head'+(solid?' solid':'')+(open?' expanded':'')}>
    <div className="c-headbar">
      {solid ? <a href="/?design=3" aria-label="Ristorante Amalfi – Startseite" className="c-brand" onClick={()=>setOpen(false)}><img alt="" src="/images/logo.png"/></a> :
        <a href={phoneURL} className="c-phone"><Glyph name="call"/>09851 53535</a>}
      <nav id="coast-nav" aria-label="Hauptnavigation" onClick={()=>setOpen(false)}>
        {navigation.map(([label,href])=><a href={href.replace(/^([^#]*)/,'$1?design=3')} key={href}>{label}</a>)}
        <a className="c-res" href="/form?design=3">Tisch reservieren</a>
      </nav>
      <a className="c-order" href="/speisekarte?design=3#bestellen" onClick={()=>setOpen(false)}><Glyph name="bag"/>Online bestellen</a>
      <button className="c-toggle" type="button" ref={toggle} onClick={()=>setOpen(!open)} aria-controls="coast-nav" aria-expanded={open} aria-label={open?"Menü schließen":"Menü öffnen"}><Glyph name={open?"close":"menu"}/></button>
    </div>
  </header>;
}
export function CoastLayout({ children, footer }) {
  const home = location.pathname === "/";
  return <div className={"coast"+(home?" c-home":"")}>
    <Header home={home}/><main>{children}</main>{footer}
  </div>;
}

const slides = [
  ["hero.webp","Boote an der Amalfiküste"],
  ["gallery-02.webp","Der Gastraum in Dinkelsbühl"],
  ["gallery-32.jpg","Pizza mit Burrata und Prosciutto"]
];
function Panorama() {
  const [index,show] = useState(0);
  const start = useRef();
  function change(by) {show(n=>(n+by+slides.length)%slides.length)}
  return <section className="c-cover" aria-label="Ristorante Amalfi" aria-roledescription="Karussell"
    onTouchStart={e=>{start.current=e.touches[0]}}
    onTouchEnd={e=>{
      const end=e.changedTouches[0], dx=end.clientX-start.current.clientX;
      if(Math.abs(dx)>55 && Math.abs(dx)>1.5*Math.abs(end.clientY-start.current.clientY)) change(dx<0?1:-1);
    }}>
    {slides.map(([src,alt],i)=><img key={src} className={'c-scene'+(index===i?' current':'')} aria-hidden={i!==index} src={'/images/'+src} alt={alt} fetchPriority={i===0?"high":"low"}/>)}
    <div className="c-center">
      <h1><img src="/images/logo.png" fetchPriority="high" alt="Ristorante Amalfi"/><span>Dinkelsbühl</span></h1>
      <div className="c-actions">
        <a className="c-btn" href="/form?design=3"><Glyph name="calendar"/>Tisch reservieren</a>
        <a className="c-btn c-clear" href="/speisekarte?design=3"><Glyph name="book"/>Speisekarte</a>
      </div>
    </div>
    {[-1,1].map(n=><button type="button" key={n} className={'c-cycle '+(n<0?'c-back':'c-forward')} onClick={()=>change(n)} aria-label={n<0?"Vorheriges Foto":"Nächstes Foto"}><Glyph name={n<0?"prev":"next"}/></button>)}
    <div className="c-edge">
      <a href={mapURL} target="_blank" rel="noreferrer"><Glyph name="pin"/>Segringer Straße 54<span>, Dinkelsbühl</span></a>
      <div className="c-pips">{slides.map(([,alt],i)=><button type="button" key={alt} onClick={()=>show(i)} aria-label={alt} aria-pressed={i===index}/>)}</div>
      <a href="#kontakt"><Glyph name="clock"/>Öffnungszeiten</a>
    </div>
    <svg className="c-curve" viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q720 83 1440 1V45H0Z"/></svg>
  </section>;
}
const dishes = [
  ["Vorspeisen","gallery-29.jpg","Burrata mit Prosciutto und Salat"],
  ["Pasta","gallery-28.jpg","Pasta mit Garnelen und Orangensauce"],
  ["Pizza","gallery-32.jpg","Pizza mit Burrata und Prosciutto"],
  ["Fisch","gallery-10.webp","Gegrillter Fisch mit Garnelen und Zitronen"]
];

function Kitchen() {
  return <section className="c-kitchen" id="ueber-uns">
    <img className="c-citrus" src="/images/limoni.svg" alt="" />
    <img className="c-citrus c-right" src="/images/limoni.svg" alt="" />
    <div className="c-intro">
      <p className="c-small">Benvenuti</p>
      <h2>Ein Stück <em>Italien</em> in Dinkelsbühl</h2>
      <p>Mitten in der Altstadt servieren wir frische Pasta, Pizza und Fisch. Dazu schenken wir italienische Weine aus. Nehmen Sie Platz in unserem Ristorante oder auf der Terrasse mit Blick auf das Münster St. Georg.</p>
    </div>
    <div className="c-dishes">{dishes.map(([title,image,alt])=>
      <a key={title} href={'/speisekarte?design=3&kategorie='+encodeURIComponent(title==="Pizza"?"Pizza (Ø 30 cm)":title)+'#bestellen'}>
        <img src={'/images/'+image} loading="lazy" alt={alt}/><span>{title}</span>
      </a>)}</div>
    <a className="c-btn c-dark" href="/speisekarte?design=3"><Glyph name="book"/>Zur Speisekarte</a>
  </section>;
}
function Lunch() {
  return <section className="c-lunch" id="saison">
    <div className="c-wrap">
      <div className="c-intro">
        <p className="c-small">Mittwoch bis Freitag · 11:30 – 14:00 Uhr</p>
        <h2>Mittagstisch</h2>
        <p>Zu jedem Hauptgericht servieren wir Bruschetta oder Tomatensuppe. Das Mittagsangebot gilt außerhalb der Feiertage.</p>
      </div>
      <div className="c-lists">{groups.map(([name,items],i)=>
        <details key={name} open={i===0}><summary>{name}</summary>
          {items.map(([label,info,price])=><div key={label} className="c-row"><div>{label}{info&&<small>{info}</small>}</div><b>{price}</b></div>)}
        </details>)}</div>
    </div>
  </section>;
}
function Visit() {
  return <section id="kontakt" className="c-wrap c-visit">
    <div>
      <p className="c-small">Ihr Besuch</p><h2>Öffnungszeiten</h2>
      <dl>
        <div><dt>Montag</dt><dd>Ruhetag</dd></div>
        <div><dt>Dienstag</dt><dd>17:30 – 22:00 Uhr</dd></div>
        <div><dt>Mittwoch bis Sonntag</dt><dd>11:30 – 14:30 Uhr<br/>17:30 – 22:00 Uhr</dd></div>
      </dl>
      <a href={mapURL} target="_blank" rel="noreferrer"><Glyph name="pin"/>Segringer Straße 54, 91550 Dinkelsbühl</a>
      <a href={phoneURL}><Glyph name="call"/>09851 53535</a>
      <a className="c-btn c-dark" href="/form?design=3"><Glyph name="calendar"/>Tisch reservieren</a>
    </div>
    <a className="c-place" href="/galerie?design=3"><img src="/images/gallery-02.webp" alt="Im Restaurant" loading="lazy"/><img src="/images/terrace-lamp.jpg" loading="lazy" alt="Blick von der Terrasse"/><span>Zur Galerie</span></a>
  </section>;
}

export default function CoastHome() {
  return <>
    <Panorama/>
    <Kitchen/>
    <section className="c-feature">
      <div className="c-wrap">
        <video playsInline controls muted preload="metadata" aria-label="Zubereitung im Parmesanlaib" src="/videos/parmesan.mp4#t=0.25"/>
        <div><p className="c-small">Unsere Empfehlung</p>
          <h2>Tagliatelle aus dem <em>Parmesanlaib</em></h2>
          <p>Direkt an Ihrem Tisch schwenken wir die heißen Tagliatelle im Parmesanlaib. Der Käse schmilzt und legt sich als feine Creme um die Pasta.</p>
          <a className="c-btn" href="/form?design=3"><Glyph name="calendar"/>Tisch reservieren</a>
        </div>
      </div>
    </section>
    <Lunch/>
    <Visit/>
  </>;
}
