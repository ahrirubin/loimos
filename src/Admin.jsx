import React,{useEffect,useMemo,useState,useRef} from 'react';
import {ArrowLeft,Info,X,Menu,ChevronDown,SlidersHorizontal} from 'lucide-react';
import './admin.css';

// Illustrative data from the Slutversion Figma admin screen. Never real customer data.
const examples=[
 {id:'sauna-shared',category:'Bastu',title:'Gemensam bastu',date:'14 augusti 2027',shortDate:'14 aug',time:'16:00',parties:3,people:6,bookings:[
  {name:'Annas Linds sällskap (2 personer)',ref:'LO-1001',people:2,price:'500 kr',status:'Bekräftad'},
  {name:'Robin Bergs sällskap (3 personer)',ref:'LO-1002',people:3,price:'750 kr',status:'Väntar på svar'},
  {name:'Sam Ek (1 person)',ref:'LO-1003',people:1,price:'250 kr',status:'Ny förfrågan'}]},
 {id:'sauna-private',category:'Bastu',title:'Privat bastu',date:'14 augusti 2027',shortDate:'14 aug',time:'16:00',parties:2,people:5,bookings:[
  {name:'Exempelsällskap A (2 personer)',ref:'LO-1004',people:2,price:'1 800 kr',status:'Bekräftad'},
  {name:'Exempelsällskap B (3 personer)',ref:'LO-1005',people:3,price:'1 800 kr',status:'Ny förfrågan'}]},
 {id:'camp-14',category:'Camping',title:'14 augusti',date:'14 augusti 2027',shortDate:'14 aug',time:'',parties:3,people:6,bookings:[
  {name:'Exempelsällskap C (2 personer)',ref:'LO-1006',people:2,price:'600 kr',status:'Bekräftad'},
  {name:'Exempelsällskap D (4 personer)',ref:'LO-1007',people:4,price:'1 200 kr',status:'Väntar på svar'}]},
 {id:'camp-15',category:'Camping',title:'15 augusti',date:'15 augusti 2027',shortDate:'15 aug',time:'',parties:2,people:5,bookings:[
  {name:'Exempelsällskap E (5 personer)',ref:'LO-1008',people:5,price:'750 kr',status:'Ny förfrågan'}]},
 {id:'pack-reset',category:'Upplevelsepaket',title:'Reset',date:'21–22 augusti 2027',shortDate:'21–22 aug',time:'',parties:2,people:2,bookings:[
  {name:'Exempelsällskap F (1 person)',ref:'LO-1009',people:1,price:'2 400 kr',status:'Bekräftad'},
  {name:'Exempelsällskap G (1 person)',ref:'LO-1010',people:1,price:'2 400 kr',status:'Ny förfrågan'}]},
 {id:'pack-romantic',category:'Upplevelsepaket',title:'Romantisk getaway',date:'28–29 augusti 2027',shortDate:'28–29 aug',time:'',parties:1,people:2,bookings:[
  {name:'Exempelsällskap H (2 personer)',ref:'LO-1011',people:2,price:'4 250 kr',status:'Bekräftad'}]}
];
const sections=['Översikt','Bokningar','Meddelanden','Inställningar'];
const statusNames=['Alla statusar','Bekräftad','Väntar på svar','Ny förfrågan'];
const statusClass={'Bekräftad':'confirmed','Väntar på svar':'waiting','Ny förfrågan':'new'};

export default function Admin({A}){
 const [section,setSection]=useState('Bokningar');
 const [selected,setSelected]=useState('sauna-shared');
 const [isMobile,setIsMobile]=useState(()=>window.matchMedia('(max-width:740px)').matches);
 const [detailsVisible,setDetailsVisible]=useState(()=>!window.matchMedia('(max-width:740px)').matches);
 const detailCloseRef=useRef(null);
 const dialogRef=useRef(null);
 const menuToggleRef=useRef(null);
 const headingRef=useRef(null);
 const previousFocusRef=useRef(null);
 const [search,setSearch]=useState('');
 const [category,setCategory]=useState('Alla kategorier');
 const [day,setDay]=useState('Alla datum');
 const [status,setStatus]=useState('Alla statusar');
 const [menuOpen,setMenuOpen]=useState(false);
 const [mobileFiltersOpen,setMobileFiltersOpen]=useState(false);
 const [updatedStatuses,setUpdatedStatuses]=useState({});
 const [expandedParties,setExpandedParties]=useState({});
 useEffect(()=>{
   document.title='Administration – Loimos';
   const robots=document.createElement('meta');
   robots.name='robots';robots.content='noindex,nofollow,noarchive';
   document.head.appendChild(robots);
   return()=>robots.remove();
 },[]);
 useEffect(()=>{
   const media=window.matchMedia('(max-width:740px)');
   const onChange=event=>{
     setIsMobile(event.matches);
     setDetailsVisible(current=>event.matches?false:current);
   };
   media.addEventListener('change',onChange);
   return()=>media.removeEventListener('change',onChange);
 },[]);
 useEffect(()=>{
   if(!isMobile||!detailsVisible||section!=='Bokningar')return;
   const previous=document.body.style.overflow;
   document.body.style.overflow='hidden';
   requestAnimationFrame(()=>detailCloseRef.current?.focus());
   const onKey=event=>{
     if(event.key==='Escape'){setDetailsVisible(false);return;}
     if(event.key!=='Tab')return;
     const controls=Array.from(dialogRef.current?.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')||[]);
     const first=controls[0],last=controls.at(-1);
     if(!first)return;
     if(!dialogRef.current.contains(document.activeElement)||(event.shiftKey&&document.activeElement===first)||(!event.shiftKey&&document.activeElement===last)){
       event.preventDefault();
       (event.shiftKey?last:first).focus();
     }
   };
   document.addEventListener('keydown',onKey);
   return()=>{
     document.body.style.overflow=previous;
     document.removeEventListener('keydown',onKey);
     const restore=previousFocusRef.current;
     if(restore?.isConnected)requestAnimationFrame(()=>restore.focus({preventScroll:true}));
   };
 },[isMobile,detailsVisible,section]);
  useEffect(()=>{
   if(!menuOpen||!isMobile)return;
   const onKey=event=>{
     if(event.key==='Escape'){
       setMenuOpen(false);
       menuToggleRef.current?.focus();
     }
   };
   document.addEventListener('keydown',onKey);
   return()=>document.removeEventListener('keydown',onKey);
 },[menuOpen,isMobile]);
 const bookings=useMemo(()=>examples.map(item=>({...item,bookings:item.bookings.map(b=>({...b,status:updatedStatuses[b.ref]||b.status}))})),[updatedStatuses]);
 const filtered=useMemo(()=>bookings.filter(item=>{
   const term=search.trim().toLocaleLowerCase('sv-SE');
   return(category==='Alla kategorier'||category===item.category)
     &&(day==='Alla datum'||day===item.shortDate)
     &&(status==='Alla statusar'||item.bookings.some(b=>b.status===status))
     &&(!term||[item.category,item.title,item.date,item.time,...item.bookings.flatMap(b=>[b.name,b.ref])].join(' ').toLocaleLowerCase('sv-SE').includes(term));
 }),[bookings,category,day,status,search]);
 const active=filtered.find(b=>b.id===selected);
 function toggle(item){
   if(isMobile)previousFocusRef.current=document.activeElement;
   if(selected===item.id&&detailsVisible)setDetailsVisible(false);
   else{setSelected(item.id);setDetailsVisible(true)}
 }
 const modalOpen=isMobile&&detailsVisible&&Boolean(active)&&section==='Bokningar';
 return <main className="lo-admin" id="main" tabIndex={-1}>
   <div className="lo-admin-mobile-head" inert={modalOpen}>
     <A to="/" className="lo-admin-mobile-brand">LOIMOS</A>
     <span>ADMINISTRATION</span>
     <button ref={menuToggleRef} type="button" className="lo-admin-mobile-nav-toggle" aria-label={menuOpen?'Stäng administratörsmenyn':'Öppna administratörsmenyn'} aria-expanded={menuOpen} aria-controls="lo-admin-menu" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X size={20} aria-hidden="true"/>:<Menu size={20} aria-hidden="true"/>}</button>
   </div>
   <aside inert={modalOpen||(isMobile&&!menuOpen)} id="lo-admin-menu" className={'lo-admin-sidebar'+(menuOpen?' open':'')}>
     <A to="/" className="lo-admin-brand">LOIMOS</A>
     <p className="lo-admin-kicker">ADMINISTRATION</p>
     <nav aria-label="Admin">
       {sections.map(item=><button type="button" className={section===item?'selected':''} key={item} aria-current={section===item?'page':undefined} onClick={()=>{setSection(item);setMenuOpen(false);requestAnimationFrame(()=>headingRef.current?.focus())}}>{item}</button>)}
     </nav>
     <A to="/" className="lo-admin-back"><ArrowLeft size={16} aria-hidden="true"/> Till startsidan</A>
   </aside>
   <div className="lo-admin-content">

     <div className="lo-admin-breadcrumb">Administration / {section}</div>
     <h1 ref={headingRef} tabIndex={-1}>{section}</h1>
     {section==='Bokningar'?<>
       <p>Hitta tillfällen och se samtliga bokade sällskap.</p>
       <div className="lo-admin-toolbar" inert={modalOpen}>
         <label className="lo-admin-search"><span className="visually-hidden">Sök namn, datum eller bokningsnummer</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Sök namn, datum eller bokningsnr" type="search"/></label>
         <button type="button" className="lo-admin-filter-toggle" aria-expanded={mobileFiltersOpen} aria-controls="lo-admin-filter-options" aria-label={mobileFiltersOpen?'Dölj filter':'Visa filter'} onClick={()=>setMobileFiltersOpen(!mobileFiltersOpen)}><SlidersHorizontal size={23} aria-hidden="true"/></button>
         <div id="lo-admin-filter-options" className={'lo-admin-filter-options'+(mobileFiltersOpen?' is-open':'')}>
         <label className="lo-admin-select"><span className="visually-hidden">Filtrera kategorier</span><select value={category} onChange={e=>setCategory(e.target.value)}>{['Alla kategorier','Bastu','Camping','Upplevelsepaket'].map(x=><option key={x} value={x}>{isMobile&&x==='Alla kategorier'?'Kategori':x}</option>)}</select><ChevronDown size={14} aria-hidden="true"/></label>
         <label className="lo-admin-select"><span className="visually-hidden">Filtrera datum</span><select value={day} onChange={e=>setDay(e.target.value)}>{['Alla datum','14 aug','15 aug','21–22 aug','28–29 aug'].map(x=><option key={x} value={x}>{isMobile&&x==='Alla datum'?'Datum':x}</option>)}</select><ChevronDown size={14} aria-hidden="true"/></label>
         <label className="lo-admin-select"><span className="visually-hidden">Filtrera status</span><select value={status} onChange={e=>setStatus(e.target.value)}>{statusNames.map(x=><option key={x} value={x}>{isMobile&&x==='Alla statusar'?'Statusar':x}</option>)}</select><ChevronDown size={14} aria-hidden="true"/></label>
         </div>
       </div>
       <div className={'lo-admin-grid'+(!active||!detailsVisible?' no-details':'')}>
         <div className="lo-admin-list" inert={modalOpen}>
           {['Bastu','Camping','Upplevelsepaket'].map(group=>{const items=filtered.filter(b=>b.category===group);return items.length?<section key={group}><h2>{group}</h2>
             {items.map(item=><button type="button" key={item.id} className={'lo-admin-item'+(selected===item.id&&detailsVisible?' active':'')} onClick={()=>toggle(item)} aria-expanded={selected===item.id&&detailsVisible} title={(selected===item.id&&detailsVisible?'Dölj':'Visa')+' information om '+item.title}>
               <span><strong>{item.title}</strong>
                 {item.category==='Bastu'&&<small>{item.shortDate}{item.time?' · '+item.time:''}</small>}
                 {item.category==='Upplevelsepaket'
                   ?<small>{item.shortDate} · {item.parties} sällskap</small>
                   :<small>{item.parties} sällskap · {item.people} personer</small>}
               </span><Info size={23} aria-hidden="true"/>
             </button>)}
           </section>:null})}
           {!filtered.length&&<p className="lo-admin-empty">Inga bokningar matchar filtren.</p>}
         </div>
         {active&&detailsVisible&&isMobile&&<div className="lo-admin-backdrop" aria-hidden="true" onClick={()=>setDetailsVisible(false)}/>}
         {active&&detailsVisible&&<section ref={dialogRef} className="lo-admin-detail" role={isMobile?'dialog':'region'} aria-modal={isMobile?true:undefined} aria-label="Bokningsdetaljer">
           <div className="lo-admin-detail-head"><h2>{active.title}</h2><button ref={detailCloseRef} aria-label="Stäng bokningsdetaljer" type="button" onClick={()=>setDetailsVisible(false)}><X size={21} aria-hidden="true"/></button></div>
           {active.category!=='Camping'&&<p>{active.date}{active.time?' · kl '+active.time:''}</p>}
           <p className="lo-admin-party-count">{active.parties} sällskap · {active.people} personer</p>
           <h3 className="lo-admin-booked-heading">Bokade sällskap</h3>
           {active.bookings.filter(b=>status==='Alla statusar'||b.status===status).map(booking=><article className="lo-admin-party-card" key={booking.ref}>
             <div className="lo-admin-party-row"><strong>{booking.name}</strong></div>
             <p>{booking.ref} · {booking.people} personer</p>
             <p>{booking.price}</p>
             <span className={'lo-admin-status '+statusClass[booking.status]}>{booking.status}</span>
           </article>)}
           
         </section>}
       </div>
     </>:<section className="lo-admin-detail lo-admin-placeholder"><h2>{section}</h2><p>Prototypvy. Ingen information skickas, lagras eller ändras i ett riktigt administrationssystem.</p></section>}
   </div>
 </main>;
}