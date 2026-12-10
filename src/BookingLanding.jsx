import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './booking.css';
import './booking-landing.css';

const categories = [
  {
    id: 'bastu',
    title: 'Bastuträdgården',
    description: 'Vedeldad bastu och kallbad. Dela värmen med andra eller boka hela bastun för ditt sällskap.',
    price: 'Från 250 kr/person',
    action: 'Boka bastu',
    image: 'https://raw.githubusercontent.com/ahrirubin/loimos/c69ef0c49b71dac7871bbaf8e556865b8090cd23/public/art/sauna.svg',
    alt: 'Illustration av en vedeldad bastu vid havet',
    destination: '/boka/bastu'
  },
  {
    id: 'camping',
    title: 'Naturcamping',
    description: 'Övernatta bland tallarna och vakna nära havet på Holmön.',
    price: '150 kr/person och dygn',
    action: 'Boka naturcamping',
    image: 'https://raw.githubusercontent.com/ahrirubin/loimos/c69ef0c49b71dac7871bbaf8e556865b8090cd23/public/art/camping.svg',
    alt: 'Illustration av naturcamping på Holmön',
    destination: '/boka/naturcamping'
  },
  {
    id: 'paket',
    title: 'Upplevelsepaket',
    description: 'Kombinera bastu, övernattning och måltider till en upplevelse.',
    price: 'Från 2 400 kr',
    action: 'Välj paket',
    image: 'https://raw.githubusercontent.com/ahrirubin/loimos/c69ef0c49b71dac7871bbaf8e556865b8090cd23/public/art/reset.svg',
    alt: 'Illustration av ett av Loimos upplevelsepaket',
    destination: '/boka/upplevelsepaket'
  },
  {
    id: 'hela',
    title: 'Hela Loimos',
    description: 'Samla vänner, familj eller kollegor för ett eget arrangemang.',
    price: 'Pris enligt offert',
    action: 'Skicka förfrågan',
    image: 'https://raw.githubusercontent.com/ahrirubin/loimos/c69ef0c49b71dac7871bbaf8e556865b8090cd23/public/art/venue.svg',
    alt: 'Illustration av en samlingsplats vid havet',
    destination: '/boka/hela-loimos'
  }
];

function CategoryCard({ category, A }) {
  return (
    <article className={'lo-category-card lo-category-card--' + category.id}>
      <div className="lo-category-image">
        <img src={category.image} alt={category.alt} loading="lazy" decoding="async" draggable={false} onContextMenu={e=>e.preventDefault()} />
      </div>
      <div className="lo-category-content">
        <h2>{category.title}</h2>
        <p>{category.description}</p>
        <div className="lo-category-bottom">
          <span className="lo-category-detail">{category.price}</span>
          <A className="lo-category-action" to={category.destination}
             aria-label={category.action + ' – ' + category.title}>
            {category.action} <ArrowRight size={17} aria-hidden="true"/>
          </A>
        </div>
      </div>
    </article>
  );
}

export default function BookingLanding({ A }) {
  return (
    <main className="loimos-booking lo-booking-landing" id="main">
      <div className="lo-book-wrap">
        <A className="lo-book-logo" to="/" aria-label="Loimos – tillbaka till startsidan">LOIMOS</A>
        <A className="lo-book-return" to="/">
          <ArrowLeft size={17} aria-hidden="true"/> Till startsidan
        </A>
        <h1>Välj din upplevelse</h1>
        <p className="lo-booking-landing-intro">
          Vad vill du boka? Välj ett alternativ för att fortsätta.
        </p>
        <div className="lo-category-grid">
          {categories.map(category => <CategoryCard key={category.id} category={category} A={A}/>)}
        </div>
      </div>
    </main>
  );
}
