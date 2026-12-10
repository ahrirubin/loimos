
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown } from 'lucide-react';
import './booking.css';

const TYPE_NAMES = {
  bastu:'Boka bastu', upplevelsepaket:'Boka upplevelsepaket',
  naturcamping:'Boka naturcamping', 'hela-loimos':'Boka hela Loimos'
};
const OPTIONS = {
  bastu:[['gemensam','Gemensam bastu'],['privat','Privat bastu']],
  upplevelsepaket:[['reset','Reset'],['romantic','Romantisk getaway']]
};
const DESCRIPTIONS = {
  gemensam:['Vedeldad bastu tillsammans med andra sällskap','Möjlighet till kallbad','250 kr per person'],
  privat:['Hela bastun för ert sällskap, högst 10 personer','Vedeldad bastu och möjlighet till kallbad','1 800 kr per bokning'],
  reset:['Focusing somatics, bastu och övernattning','Vegetarisk middag och picknicklunch','Vandringskarta och cykel'],
  romantic:['Privat bastu och kallbad för två','Övernattning och middag','Digital detox, spel och picknick'],
  naturcamping:['Naturcamping med grillplats och utedass','Dusch, toalett och diskställ i servicehuset'],
  'hela-loimos':['Lokaler och möjligheter för stora och små arrangemang','Vi skräddarsyr upplägget efter era önskemål']
};
const INTRO = {
  gemensam:'En varm paus vid havet. Dela den vedeldade bastun med andra, njut av lugnet och varva gärna värmen med ett uppfriskande kallbad.',
  privat:'Samla dina favoriter för en egen bastustund vid havet. Med hela bastun för er själva finns utrymme för både samtal, återhämtning och kallbad.',
  reset:'Ge dig själv ett dygn att verkligen landa. Naturen på Holmön, focusing somatics och vedeldad bastu hjälper dig att släppa vardagen – med övernattning och god mat som en del av upplevelsen.',
  romantic:'Ge någon du tycker om ett dygn utan vardagens skärmar. Upptäck Holmön tillsammans med kamera, cyklar och picknick, och avsluta med privat bastu, mysigt boende och middag.',
  naturcamping:'Somna nära havet och vakna bland tallarna. Vår enkla naturcamping är en lugn utgångspunkt för bad, promenader och dagar på Holmön.',
  'hela-loimos':'Samla kollegor, vänner eller familj för något alldeles eget på Holmön. Från bröllop och firande till konferens och retreat – vi hjälper er att forma ett arrangemang vid havet.'
};
const nextDay = value => {
  if(!value)return '';
  const d=new Date(value+'T12:00:00'); d.setDate(d.getDate()+1);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
const money = value => new Intl.NumberFormat('sv-SE').format(value)+' kr';
const dateText = value => value ? new Intl.DateTimeFormat('sv-SE',{day:'numeric',month:'long',year:'numeric'}).format(new Date(value+'T12:00:00')) : 'Datum ej valt';
const today = () => new Date().toLocaleDateString('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit'}).split('-').join('-');
const nights = (from,to) => from && to ? Math.round((new Date(to+'T12:00:00')-new Date(from+'T12:00:00'))/86400000) : 0;
// Interactive prototype only: no network requests and no storage of personal data.

function FormField({id,label,required=false,children}){
  return <div className="lo-field"><label htmlFor={id}>{label}{required&&<span className="lo-required"> *</span>}</label>{children}</div>;
}

export default function Booking({type='bastu',A}){
  const query=new URLSearchParams(window.location.search);
  const knownType=TYPE_NAMES[type]?type:'bastu';
  const defaultOption=knownType==='bastu'?'gemensam':knownType==='upplevelsepaket'?'reset':knownType;
  const [option,setOption]=useState(OPTIONS[knownType]?.some(([v])=>v===query.get('val'))?query.get('val'):defaultOption);
  const [step,setStep]=useState(1);
  const [arrival,setArrival]=useState('');
  const [departure,setDeparture]=useState('');
  const [time,setTime]=useState(knownType==='bastu'?'10:00–11:30':'');
  const [people,setPeople]=useState(knownType==='hela-loimos'?25:knownType==='upplevelsepaket'?(query.get('val')==='romantic'?2:1):2);
  const [occasion,setOccasion]=useState('');
  const [otherOccasion,setOtherOccasion]=useState('');
  const [notes,setNotes]=useState('');
  const [contact,setContact]=useState({name:'',email:'',phone:''});
  const [error,setError]=useState('');

  const [openInfo,setOpenInfo]=useState(false);
  const headingRef=useRef(null);
  const formRef=useRef(null);
  const isSauna=knownType==='bastu',isCamping=knownType==='naturcamping',isVenue=knownType==='hela-loimos',isPackage=knownType==='upplevelsepaket';
  const label=OPTIONS[knownType]?.find(([id])=>id===option)?.[1]||({naturcamping:'Naturcamping','hela-loimos':'Hela Loimos'}[knownType]);
  const maxPeople=isSauna&&option==='privat'?10:isVenue?1000:option==='romantic'?2:20;
  const capacityError=people>maxPeople?('Det går att boka högst '+maxPeople+' personer för '+label.toLowerCase()+'.'):people<1?'Minst en person måste anges.':option==='romantic'&&people!==2?'Romantisk getaway bokas för exakt två personer.':'';
  const price=isVenue?null:isSauna?(option==='privat'?1800:250*people):isCamping?150*people*nights(arrival,departure):option==='romantic'?4250:2400*people;
  const unit=isVenue?'Pris enligt offert':isCamping?'150 kr/person och dygn':isSauna?(option==='privat'?'1 800 kr/bastu':'250 kr/person'):option==='romantic'?'4 250 kr för två':'2 400 kr/person';
  const exitDate=isPackage?nextDay(arrival):departure;
  const dates=(isCamping||isVenue||isPackage) && arrival && exitDate ? dateText(arrival)+' – '+dateText(exitDate) : dateText(arrival);
  const times=['12:00–13:30','10:00–11:30','14:00–15:30'];
  const names=['Välj datum','Dina uppgifter','Granska','Bekräftelse'];

  function updateStep(next){
    setError('');setStep(next);
    window.scrollTo({top:0,behavior:'instant'});
    requestAnimationFrame(()=>headingRef.current?.focus());
  }
  function validateFirst(){
    if(capacityError)return capacityError;
    if(!arrival) return 'Välj ett datum för att fortsätta.';
    if(arrival<today())return 'Välj dagens datum eller ett framtida datum.';
    if(isCamping && !departure)return 'Ange avresedatum.';
    if((isCamping||isVenue)&&departure&&nights(arrival,departure)<1)return 'Slutdatum måste vara efter ankomstdatum.';
    if(capacityError)return capacityError;
    if(!Number.isInteger(people))return 'Antalet personer måste vara ett heltal.';
    if(isSauna&&!time)return 'Välj en önskad tid.';
    if(isSauna&&time===times[2])return 'Den här tiden är fullbokad. Välj en annan tid.';
    if(isVenue&&!occasion)return 'Välj typ av arrangemang.';
    if(isVenue&&occasion==='Annat'&&!otherOccasion.trim())return 'Beskriv kort vilken typ av arrangemang det gäller.';
    if(isVenue&&!notes.trim())return 'Beskriv era önskemål.';
    if(option==='romantic'&&people!==2)return 'Romantisk getaway bokas för två personer.';
    return '';
  }
  function goNext(e){
    e?.preventDefault();
    if(step===1){
      const message=validateFirst();
      if(message){setError(message);formRef.current?.querySelector(':invalid')?.focus();return;}
      updateStep(2);return;
    }
    if(step===2){
      if(!formRef.current?.reportValidity())return;
      if(!contact.name.trim()||!contact.email.trim()){setError('Namn och e-post måste fyllas i.');return;}
      updateStep(3);return;
    }
    if(step===3){
      // Local interactive prototype. No messages, bookings or personal information are stored.
      updateStep(4);
    }
  }


  return <main className="loimos-booking" id="main">
    <div className="lo-book-wrap">
      <A className="lo-book-logo" to="/" aria-label="Loimos – tillbaka till startsidan">LOIMOS</A>
      <A className="lo-book-return" to="/"><ArrowLeft size={17} aria-hidden="true"/> Till startsidan</A>
      <h1 tabIndex="-1" ref={headingRef}>{knownType==='bastu'&&step>1?'Boka '+label.toLowerCase():TYPE_NAMES[knownType]}</h1>
      <p className="lo-step-label">{step} av 4 · {names[step-1]}</p>
      <div className={'lo-book-columns'+(step===3?' lo-book-columns--single':'')}>
        <section className="lo-book-panel" aria-label="Bokningsuppgifter">
          {step<4?<form ref={formRef} onSubmit={goNext} noValidate={step!==2}>
            {step===1&&<>
              {OPTIONS[knownType]&&<div className="lo-choice-pills" role="group" aria-label="Välj alternativ">
                {OPTIONS[knownType].map(([value,text])=><button type="button" className={option===value?'selected':''} aria-pressed={option===value} key={value} onClick={()=>{
                  setOption(value);setTime(knownType==='bastu'?'10:00–11:30':'');setError('');
                  if(value==='romantic')setPeople(2);
                  if(value==='privat')setPeople(Math.min(people,10));
                  history.replaceState(null,'',window.location.pathname+'?val='+value);
                }}>{text}</button>)}
              </div>}
              <h2>{isVenue?'Planera ert arrangemang':'Välj datum och antal'}</h2>
              <p className="lo-book-intro">{INTRO[option]||INTRO[knownType]}</p>
              <div className="lo-info lo-info--inline">
                <button type="button" aria-expanded={openInfo} aria-controls="lo-info-body" onClick={()=>setOpenInfo(!openInfo)}>
                  <span>{isVenue?'Lokaler och möjligheter':isCamping?'Om naturcampingen':'Vad som ingår'}</span>
                  <ChevronDown size={22} className={openInfo?'lo-info-chevron is-open':'lo-info-chevron'} aria-hidden="true"/>
                </button>
                {openInfo&&<div id="lo-info-body"><ul>{DESCRIPTIONS[option]?.map(item=><li key={item}>{item}</li>)}</ul></div>}
              </div>
              <FormField id="arrival" label={isCamping?'Ankomst':'Datum'} required>
                <input id="arrival" type="date" min={today()} value={arrival} required onChange={e=>setArrival(e.target.value)}/>
              </FormField>
              {isCamping&&<FormField id="departure" label="Avresa" required><input id="departure" type="date" min={nextDay(arrival)||today()} value={departure} required onChange={e=>setDeparture(e.target.value)}/></FormField>}
              {isVenue&&<FormField id="departure" label="Önskat slutdatum (valfritt)"><input id="departure" type="date" min={nextDay(arrival)||today()} value={departure} onChange={e=>setDeparture(e.target.value)}/></FormField>}
              {isPackage&&<FormField id="departure" label="Avresa (nästa dag)"><input id="departure" type="date" value={exitDate} readOnly aria-readonly="true" aria-describedby="lo-package-checkout-note"/><small className="lo-capacity-hint" id="lo-package-checkout-note">Paketet inkluderar en övernattning.</small></FormField>}
              {isSauna&&<>
                <div className="lo-time-caption">Lediga tider</div>
                <div className="lo-time-grid" role="group" aria-label="Välj önskad tid">
                  {times.map((slot,index)=><button key={slot} type="button" disabled={index===2} aria-pressed={slot===time} className={slot===time?'selected':''} onClick={()=>setTime(slot)}>
                    <span className="lo-time-hour">{slot}</span><span className="lo-time-state">{index===2?'Fullbokat':slot===time?'Vald':'Välj'}</span>
                    <small>{index===2?'Fullbokat':index===0?'4 platser kvar':'8 platser kvar'}</small>
                  </button>)}
                </div>
              </>}
              <FormField id="people" label="Antal personer" required><input id="people" type="number" min="1" max={maxPeople} step="1" required aria-describedby="people-guidance" aria-invalid={Boolean(capacityError)} value={people} onChange={e=>{setPeople(Number(e.target.value));setError('')}}/>
                <small className={capacityError?'lo-capacity-error':'lo-capacity-hint'} id="people-guidance" role={capacityError?'alert':undefined}>{capacityError||('Max '+maxPeople+' personer'+(option==='romantic'?' – paketet gäller två personer':' per bokning')+'.')}</small>
              </FormField>
              {isVenue&&<>
                <FormField id="occasion" label="Typ av arrangemang" required><select required id="occasion" value={occasion} onChange={e=>setOccasion(e.target.value)}>
                  <option value="">Välj arrangemang</option>{['Bröllop','Företagsretreat','Företagsevent','Familjefirande','Träningsläger','Annat'].map(x=><option key={x}>{x}</option>)}
                </select></FormField>
                {occasion==='Annat'&&<FormField id="lo-other-occasion" label="Beskriv typ av arrangemang" required><input id="lo-other-occasion" type="text" maxLength="160" required placeholder="Till exempel: födelsedagsfest" value={otherOccasion} onChange={e=>setOtherOccasion(e.target.value)}/></FormField>}
                <FormField id="venue-notes" label="Berätta om era önskemål" required><textarea id="venue-notes" rows="3" required placeholder="Beskriv arrangemanget" value={notes} onChange={e=>setNotes(e.target.value)}/></FormField>
              </>}
              
            </>}
            {step===2&&<>
              <h2>Dina kontaktuppgifter</h2>
              <p className="lo-hint">Fält markerade med * måste fyllas i.</p>
              <FormField id="lo-name" label="Namn" required><input id="lo-name" type="text" required minLength="2" autoComplete="name" value={contact.name} onChange={e=>setContact({...contact,name:e.target.value})}/></FormField>
              <FormField id="lo-email" label="E-post" required><input id="lo-email" type="email" required autoComplete="email" value={contact.email} onChange={e=>setContact({...contact,email:e.target.value})}/></FormField>
              <FormField id="lo-phone" label="Telefon (valfritt)"><input id="lo-phone" type="tel" autoComplete="tel" value={contact.phone} onChange={e=>setContact({...contact,phone:e.target.value})}/></FormField>
              {!isVenue&&<FormField id="lo-notes" label="Övriga önskemål (valfritt)"><textarea id="lo-notes" rows="3" value={notes} onChange={e=>setNotes(e.target.value)}/></FormField>}
            </>}
            {step===3&&<>
              <h2>{isVenue?'Granska förfrågan':'Granska bokningen'}</h2>
              <dl className="lo-review-details">
                <div><dt>Alternativ</dt><dd>{label}</dd></div>
                <div><dt>{isCamping||isVenue||isPackage?'Vistelse':'Datum'}</dt><dd>{dates}</dd></div>
                {isSauna&&<div><dt>Tid</dt><dd>{time}</dd></div>}
                <div><dt>Antal personer</dt><dd>{people}</dd></div>
                <div><dt>Pris</dt><dd>{price===null?'Enligt offert':money(price)}</dd></div>
              </dl>
              <h3>Kontaktuppgifter</h3>
              <dl className="lo-review-details">
                <div><dt>Namn</dt><dd>{contact.name}</dd></div>
                <div><dt>E-post</dt><dd>{contact.email}</dd></div>
                {contact.phone&&<div><dt>Telefon</dt><dd>{contact.phone}</dd></div>}
                {occasion&&<div><dt>Arrangemang</dt><dd>{occasion}{occasion==='Annat'&&otherOccasion?' – '+otherOccasion:''}</dd></div>}
                {notes&&<div><dt>Önskemål</dt><dd>{notes}</dd></div>}
              </dl>
              <p>{isVenue?'Vi återkommer med en offert.':'Kontrollera uppgifterna innan du bekräftar.'}</p>
            </>}
            {error&&<p className="lo-error" role="alert">{error}</p>}

            <div className="lo-book-actions">
              {step>1?<button type="button" className="lo-outline" onClick={()=>updateStep(step-1)}><ArrowLeft size={16} aria-hidden="true"/> Tillbaka</button>:<A className="lo-outline" to="/boka"><ArrowLeft size={16} aria-hidden="true"/> Tillbaka</A>}
              <button type="submit" className="lo-primary">{step===1?'Fortsätt':step===2?'Granska':isVenue?'Skicka förfrågan':'Bekräfta bokning'} <ArrowRight size={16}/></button>
            </div>
          </form>:<div aria-live="polite">
            <h2>{isVenue?'Förfrågan mottagen!':'Tack för din bokning!'} <Check size={18} aria-hidden="true"/></h2>
            <p>{isVenue?'I det riktiga bokningssystemet återkommer Loimos med en offert.':'Välkommen till Loimos på Holmön.'}</p>
            <p className="lo-demo-confirmation">Prototypvisning – ingen bokning har skickats.</p>
            <A className="lo-outline lo-home-cta" to="/">Till startsidan <ArrowRight size={16}/></A>
          </div>}
        </section>
        {step!==3&&<aside className="lo-book-summary" aria-label="Sammanfattning av din bokning">
          <h2>Din bokning</h2>
          <dl className="lo-summary-details">
            <div className="lo-summary-row"><dt>Alternativ</dt><dd>{label}</dd></div>
            <div className="lo-summary-row"><dt>{isCamping?'Datum':'Datum'}</dt><dd>{dates}</dd></div>
            {isSauna&&time&&<div className="lo-summary-row"><dt>Tid</dt><dd>{time}</dd></div>}
            <div className="lo-summary-row"><dt>Antal personer</dt><dd>{people}</dd></div>
            {price!==null&&<div className="lo-summary-row"><dt>Pris</dt><dd>{unit}</dd></div>}
          </dl>
          {price===null?<div className="lo-price"><small>Totalt</small><strong>Pris enligt offert</strong></div>:<div className="lo-price"><small>Totalt</small><strong>{price>0?money(price):'–'}</strong></div>}

        </aside>}
      </div>
    </div>
  </main>;
}
