
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, Info, X, Menu } from 'lucide-react';
import './admin.css';

// The design contains illustrative bookings. Never expose invented customer records
// as real reservations or private customer data.
const SAMPLE_CATEGORIES=[
  {category:'Bastu',items:[['Gemensam bastu','14 aug · 16:00'],['Privat bastu','14 aug · 16:00']]},
  {category:'Camping',items:[['14 augusti','14–16 aug'],['15 augusti','15–17 aug']]},
  {category:'Upplevelsepaket',items:[['Reset','21–22 aug'],['Romantisk getaway','28–29 aug']]}
];
const nav=['Översikt','Bokningar','Meddelanden','Inställningar'];

export default function Admin({A}){
  const [section,setSection]=useState('Bokningar');
  const [active,setActive]=useState('Gemensam bastu');
  const [term,setTerm]=useState('');
  const [category,setCategory]=useState('Alla kategorier');
  const [dateFilter,setDateFilter]=useState('Alla datum');
  const [status,setStatus]=useState('Alla statusar');
  const [menuOpen,setMenuOpen]=useState(false);
  const [detailOpen,setDetailOpen]=useState(true);
  useEffect(()=>{
    document.title='Administration – Loimos';
    let meta=document.querySelector('meta[name="robots"]');
    if(!meta){meta=document.createElement('meta');meta.name='robots';document.head.appendChild(meta)}
    meta.content='noindex,nofollow,noarchive';
    return()=>{meta.remove()};
  },[]);
  const categories=useMemo(()=>SAMPLE_CATEGORIES.map(group=>({
    ...group,items:group.items.filter(([name,day])=>
      (category==='Alla kategorier'||category===group.category)&&
      (!term||[name,day,group.category].join(' ').toLowerCase().includes(term.toLowerCase())) &&
      (dateFilter==='Alla datum'||day.toLowerCase().includes(dateFilter.toLowerCase()))
    )
  })).filter(group=>group.items.length),[term,category,dateFilter]);
  const choose=(item)=>{setActive(item);setDetailOpen(true);setMenuOpen(false)};
  return <main className="lo-admin" id="main">
    <aside id="lo-admin-menu" className={'lo-admin-sidebar'+(menuOpen?' open':'')} aria-label="Administrationsmeny">
      <A to="/" className="lo-admin-brand" aria-label="Loimos startsida">LOIMOS</A>
      <p className="lo-admin-kicker">ADMINISTRATION</p>
      <nav aria-label="Admin">
        {nav.map(item=><button type="button" className={section===item?'selected':''} key={item}
          aria-current={section===item?'page':undefined} onClick={()=>{setSection(item);setMenuOpen(false)}}>
          {item}</button>)}
      </nav>
      <A to="/" className="lo-admin-back"><ArrowLeft size={17} aria-hidden="true"/> Till startsidan</A>
    </aside>
    <div className="lo-admin-content">
      <button className="lo-admin-mobile-toggle" aria-expanded={menuOpen} aria-controls="lo-admin-menu" type="button" onClick={()=>setMenuOpen(!menuOpen)} aria-label={menuOpen?'Stäng administratörsmenyn':'Öppna administratörsmenyn'}>{menuOpen?<X/>:<Menu/>} Meny</button>
      <div className="lo-admin-breadcrumb">Administration / {section}</div>
      <h1>{section}</h1>
      {section==='Bokningar'?<>
        <p>Hitta tillfällen och se samtliga bokade sällskap.</p>
        <div className="lo-admin-toolbar">
          <label className="lo-admin-search"><Search size={19} aria-hidden="true"/><span className="visually-hidden">Sök namn, datum eller bokningsnummer</span><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Sök namn, datum eller bokningsnr" type="search"/></label>
          <label><span className="visually-hidden">Kategori</span><select value={category} onChange={e=>setCategory(e.target.value)}>{['Alla kategorier','Bastu','Camping','Upplevelsepaket'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label><span className="visually-hidden">Datumfilter</span><select value={dateFilter} onChange={e=>setDateFilter(e.target.value)}>{['Alla datum','14 aug','15 aug','21–22 aug','28–29 aug'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label><span className="visually-hidden">Statusfilter</span><select value={status} onChange={e=>setStatus(e.target.value)}>{['Alla statusar','Bekräftad','Väntar på svar','Ny förfrågan'].map(x=><option key={x}>{x}</option>)}</select></label>
        </div>
        <p className="lo-admin-demo-note">Förhandsvisning av Figma-layouten. Inga verkliga bokningar eller personuppgifter finns i systemet.</p>
        <div className="lo-admin-grid">
          <div className="lo-admin-list">
            {status!=='Alla statusar'?<div className="lo-admin-empty">Inga bokningar med vald status.</div>:categories.length?categories.map(group=><section key={group.category}>
              <h2>{group.category}</h2>
              {group.items.map(([name,day])=><button type="button" key={name} className={'lo-admin-item'+(active===name?' active':'')} onClick={()=>choose(name)} aria-pressed={active===name}>
                <span><strong>{name}</strong><small>{day}</small><small>Inga verkliga bokningar</small></span><Info size={20} aria-hidden="true"/>
              </button>)}
            </section>):<p className="lo-admin-empty">Inga tillfällen matchar sökningen.</p>}
          </div>
          {detailOpen&&<section className="lo-admin-detail" aria-label="Bokningsdetaljer">
            <div className="lo-admin-detail-head"><h2>{active}</h2><button aria-label="Stäng bokningsdetaljer" type="button" onClick={()=>setDetailOpen(false)}><X size={21}/></button></div>
            <p>Exempelvy från Figma-designen.</p>
            <h3>Bokade sällskap</h3>
            <div className="lo-admin-detail-empty"><strong>Inga verkliga bokningar</strong><p>Här visas bokningar när en säker serverlösning och databas har kopplats till projektet.</p></div>
          </section>}
        </div>
      </>:<section className="lo-admin-detail lo-admin-placeholder"><h2>{section}</h2><p>Den här funktionen kräver ett anslutet administrationssystem. Inga verkliga kunduppgifter lagras eller visas här.</p></section>}
    </div>
  </main>;
}
