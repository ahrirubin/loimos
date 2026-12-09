
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, Menu, X } from 'lucide-react';
import FigmaHome from './FigmaHome.jsx';
import Booking from './Booking.jsx';
import BookingLanding from './BookingLanding.jsx';
import Admin from './Admin.jsx';
import './styles.css';
import './figma.css';
import './site-shell.css';

const packs={
  reset:{name:'Reset',price:2400},
  romantic:{name:'Romantisk getaway',price:4250}
};
const events=[
  ['Pizza & bärs','14 aug 2027 · 17:00','Vedugnsbakad pizza och gemenskap.'],
  ['Musik på sanden','14 aug 2027 · 17:00','En återkommande minifestival.'],
  ['Våffelcafé','28 aug 2027 · 12:00','Våfflor, kaffe och tid tillsammans.']
];

function navigate(path){
  if(window.location.pathname+window.location.search===path)return;
  history.pushState({},'',path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({top:0,behavior:'instant'});
}
function A({to,children,onClick,className='',...rest}){
  return <a href={to} className={className} {...rest} onClick={event=>{
    onClick?.(event);
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||rest.target)return;
    if(to.startsWith('/')&&!to.includes('#')){event.preventDefault();navigate(to);}
  }}>{children}</a>;
}

function Header(){
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    const onKey=event=>{if(event.key==='Escape')setOpen(false)};
    document.addEventListener('keydown',onKey);
    return()=>document.removeEventListener('keydown',onKey);
  },[]);
  const onHome=window.location.pathname==='/' || window.location.pathname==='';
  const links=[['#start','Startsida'],['#bastu','Bastuträdgården'],['#upplevelser','Upplevelser'],['#camping','Camping'],['#event','Händer nu']]
    .map(([href,label])=>[onHome?href:'/'+href,label]);
  return <header className="header figma-header">
    <div className="container bar">
      <A to="/" className="logo" onClick={()=>setOpen(false)}>LOIMOS</A>
      <button type="button" className="menu-toggle" aria-controls="lo-nav" aria-label={open?'Stäng menyn':'Öppna menyn'} aria-expanded={open} onClick={()=>setOpen(!open)}>
        {open?<X size={25} aria-hidden="true"/>:<Menu size={25} aria-hidden="true"/>}
      </button>
      <nav id="lo-nav" className={'nav'+(open?' open':'')} aria-label="Huvudmeny">
        {links.map(([href,label])=><a href={href} key={href} onClick={()=>setOpen(false)}>{label}</a>)}
        <A to="/boka" className="button" onClick={()=>setOpen(false)}>Boka</A>
      </nav>
    </div>
  </header>;
}
function Footer(){
  const links=[['#bastu','Bastuträdgården'],['#upplevelser','Upplevelser & Camping'],['#event','Aktiviteter & event'],['/boka','Bokning']];
  return <footer className="footer lo-figma-footer"><div className="lo-footer-inner">
    <div className="lo-footer-brand"><div className="lo-footer-logo">LOIMOS</div><p>Bastuträdgård · Holmön · Västerbotten</p></div>
    <nav className="lo-footer-nav" aria-label="Sidfot">
      {links.map(([href,label])=>href.startsWith('#')?<a key={href} href={window.location.pathname==='/'?href:'/'+href}>{label}</a>:<A key={href} to={href}>{label}</A>)}
    </nav>
  </div></footer>;
}
function Top(){
  const [shown,setShown]=useState(false);
  useEffect(()=>{
    const onScroll=()=>setShown(window.scrollY>430);
    onScroll();window.addEventListener('scroll',onScroll,{passive:true});
    return()=>window.removeEventListener('scroll',onScroll);
  },[]);
  if(!shown)return null;
  return <button type="button" className="top" aria-label="Till sidans början" title="Till toppen" onClick={()=>{
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }}><ArrowUp aria-hidden="true" size={23}/></button>;
}

function App(){
  const [locationKey,setLocationKey]=useState(window.location.pathname+window.location.search);
  useEffect(()=>{
    const handle=()=>setLocationKey(window.location.pathname+window.location.search);
    window.addEventListener('popstate',handle);
    return()=>window.removeEventListener('popstate',handle);
  },[]);
  const path=locationKey.split('?')[0].replace(/\/$/,'')||'/';
  useEffect(()=>{
    if(path==='/admin')return;
    document.title=path.startsWith('/boka')?'Boka din vistelse | Loimos':'Loimos – Bastuträdgård på Holmön';
    document.querySelector('meta[name="robots"]')?.remove();
  },[path]);
  if(path==='/admin')return <Admin A={A}/>;
  if(path==='/boka')return <BookingLanding Header={Header} Footer={Footer} A={A}/>;
  if(path.startsWith('/boka/'))return <Booking key={locationKey} type={path.split('/')[2]} A={A}/>;
  if(path!=='/')return <main className="container lo-not-found" id="main"><h1>Sidan finns inte</h1><p>Kontrollera adressen eller återgå till startsidan.</p><A className="button" to="/">Till startsidan</A></main>;
  return <FigmaHome Header={Header} Footer={Footer} Top={Top} A={A} packs={packs} events={events}/>;
}

createRoot(document.getElementById('root')).render(<App/>);
