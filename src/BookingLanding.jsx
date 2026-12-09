import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './booking-landing.css';

const categories = [
  {
    id: 'bastu',
    title: 'Bastuträdgården',
    description: 'Vedeldad bastu, kallbad och en stund att bara vara. Boka en egen bastu eller dela värmen med andra.',
    detail: 'Från 250 kr/person',
    action: 'Boka bastu',
    image: '/art/sauna.svg',
    alt: 'Illustration av en vedeldad bastu med brygga vid havet',
    destination: '/boka/bastu'
  },
  {
    id: 'camping',
    title: 'Naturcamping',
    description: 'Vakna bland tallarna och njut av lugnet på Holmön, med naturen alldeles utanför tältet.',
    detail: '150 kr/person och dygn',
    action: 'Boka camping',
    image: '/art/camping.svg',
    alt: 'Illustration av naturcamping i skärgårdsmiljö',
    destination: '/boka/naturcamping'
  },
  {
    id: 'paket',
    title: 'Upplevelsepaket',
    description: 'En välkomponerad paus med bastu, mat, övernattning och tid tillsammans.',
    detail: 'Från 2 400 kr',
    action: 'Välj upplevelsepaket',
    image: '/art/reset.svg',
    alt: 'Illustration av avkoppling i naturen, som representerar upplevelsepaketen',
    destination: '/boka/upplevelsepaket'
  },
  {
    id: 'hela',
    title: 'Hela Loimos',
    description: 'Samla vänner, familj eller kollegor för ett eget arrangemang vid havet.',
    detail: 'Pris enligt offert',
    action: 'Boka hela Loimos',
    image: '/art/venue.svg',
    alt: 'Illustration av Loimos som mötesplats för grupper och arrangemang',
    destination: '/boka/hela-loimos'
  }
];

function BookingCategoryCard({ category, A }) {
  return (
    <article className={'lo-category-card lo-category-card--' + category.id}>
      <div className="lo-category-image">
        <img src={category.image} alt={category.alt} loading="lazy" decoding="async" />
      </div>
      <div className="lo-category-content">
        <h2>{category.title}</h2>
        <p>{category.description}</p>
        <div className="lo-category-card-bottom">
          <span className="lo-category-detail">{category.detail}</span>
          <A className="lo-category-action" to={category.destination}
             aria-label={category.action + ' – ' + category.title}>
            {category.action} <ArrowRight size={18} aria-hidden="true" />
          </A>
        </div>
      </div>
    </article>
  );
}

export default function BookingLanding({ Header, Footer, A }) {
  useEffect(() => {
    document.title = 'Välj din bokning | Loimos';
  }, []);

  return (
    <>
      <Header />
      <main className="lo-booking-landing" id="main">
        <div className="lo-booking-landing-inner">
          <A className="lo-booking-back" to="/">
            <ArrowLeft size={17} aria-hidden="true" /> Till startsidan
          </A>
          <div className="lo-booking-landing-intro">
            <span className="lo-booking-eyebrow">BOKA LOIMOS</span>
            <h1>Välj din upplevelse</h1>
            <p>Från värmen i bastun till nätter under tallarna. Hitta det som passar just er.</p>
          </div>
          <div className="lo-category-grid">
            {categories.map(category => <BookingCategoryCard key={category.id} category={category} A={A} />)}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
