
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, Menu, X } from 'lucide-react';
import FigmaHome from './FigmaHome.jsx';
import Booking from './Booking.jsx';
import BookingLanding from './BookingLanding.jsx';
import Admin from './Admin.jsx';
import './styles.css';
import './figma.css';
import './site-shell.css';
import './typography.css';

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
  if(window.location.pathname+window.location.search+window.location.hash===path){
    if(path==='/')window.scrollTo({top:0,behavior:'instant'});
    return;
  }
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

function focusSection(href,event){
  if(!href.startsWith('#')||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  const section=document.getElementById(href.slice(1));
  if(!section)return;
  event.preventDefault();
  if(window.location.hash!==href)history.pushState({},'',href);
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'start',behavior:'instant'});
}

function Header(){
  const [open,setOpen]=useState(false);
  const toggleRef=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const onKey=event=>{
      if(event.key==='Escape'){
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown',onKey);
    return()=>document.removeEventListener('keydown',onKey);
  },[open]);
  const onHome=window.location.pathname==='/' || window.location.pathname==='';
  const links=[['#start','Startsida'],['#bastu','Bastuträdgården'],['#upplevelser','Upplevelser'],['#camping','Camping'],['#event','Händer nu']]
    .map(([href,label])=>[onHome?href:'/'+href,label]);
  return <header className="header figma-header">
    <div className="container bar">
      <A to="/" className="logo" onClick={()=>setOpen(false)}>LOIMOS</A>
      <button ref={toggleRef} type="button" className="menu-toggle" aria-controls="lo-nav" aria-label={open?'Stäng menyn':'Öppna menyn'} aria-expanded={open} onClick={()=>setOpen(current=>!current)}>
        {open?<X size={25} aria-hidden="true"/>:<Menu size={25} aria-hidden="true"/>}
      </button>
      <nav id="lo-nav" className={'nav'+(open?' open':'')} aria-label="Huvudmeny">
        {links.map(([href,label])=><a href={href} key={href} onClick={event=>{setOpen(false);focusSection(href,event);}}>{label}</a>)}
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
      {links.map(([href,label])=>href.startsWith('#')?<a key={href} href={window.location.pathname==='/'?href:'/'+href} onClick={event=>focusSection(href,event)}>{label}</a>:<A key={href} to={href}>{label}</A>)}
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
    document.querySelector('.figma-header .logo')?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }}><ArrowUp aria-hidden="true" size={23}/></button>;
}

function App(){
  const [locationKey,setLocationKey]=useState(window.location.pathname+window.location.search);
  const previousLocation=useRef(locationKey);
  useEffect(()=>{
    const handle=()=>setLocationKey(window.location.pathname+window.location.search);
    window.addEventListener('popstate',handle);
    return()=>window.removeEventListener('popstate',handle);
  },[]);
  const path=locationKey.split('?')[0].replace(/\/$/,'')||'/';
  // Restore a predictable starting point after client-side navigation. In
  // particular, returning to the homepage puts the main menu next in Tab order.
  useLayoutEffect(()=>{
    if(previousLocation.current===locationKey)return;
    previousLocation.current=locationKey;
    const hash=window.location.hash;
    const target=hash?document.getElementById(hash.slice(1)):
      path==='/'?document.querySelector('.figma-header .logo'):document.querySelector('main h1')||document.getElementById('main');
    target?.focus({preventScroll:true});
  },[locationKey,path]);
  useEffect(()=>{
    if(path==='/admin')return;
    document.title=path.startsWith('/boka')?'Boka din vistelse | Loimos':'Loimos';
    document.querySelector('meta[name="robots"]')?.remove();
  },[path]);
  if(path==='/admin')return <Admin A={A}/>;
  if(path==='/boka')return <BookingLanding Header={Header} Footer={Footer} A={A}/>;
  if(path.startsWith('/boka/'))return <Booking key={locationKey} type={path.split('/')[2]} A={A}/>;
  if(path!=='/')return <main className="container lo-not-found" id="main" tabIndex={-1}><h1 tabIndex={-1}>Sidan finns inte</h1><p>Kontrollera adressen eller återgå till startsidan.</p><A className="button" to="/">Till startsidan</A></main>;
  return <FigmaHome Header={Header} Footer={Footer} Top={Top} A={A} packs={packs} events={events}/>;
}

// The static skip link also works before JavaScript is loaded. On the React
// routes focus the actual first content heading, rather than scrolling only.
document.querySelector('.skip-link')?.addEventListener('click',event=>{
  const main=document.getElementById('main');
  if(!main)return;
  event.preventDefault();
  const target=main.querySelector('h1')||main;
  target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:'instant'});
});

createRoot(document.getElementById('root')).render(<App/>);
