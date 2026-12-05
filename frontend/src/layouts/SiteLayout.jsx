
import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { business } from '../data/site';

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'FurnitureStore',
  '@id': 'https://www.manglamfurniture.co.in/#business',
  name: business.name,
  url: 'https://www.manglamfurniture.co.in/',
  telephone: business.phones[0].label,
  contactPoint: business.phones.map((phone) => ({
    '@type': 'ContactPoint',
    telephone: phone.label,
    contactType: 'customer service',
  })),
  address: {
    '@type': 'PostalAddress',
    streetAddress:
      '10, Kalwar Road, near Rawan Gate Road, Officers Enclave, Jhotwara',
    addressLocality: 'Jaipur',
    addressRegion: 'Rajasthan',
    postalCode: '302012',
    addressCountry: 'IN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 26.9481105,
    longitude: 75.7179243,
  },
  hasMap: business.mapsUrl,
  sameAs: [business.instagramUrl],
};

export default function SiteLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(localBusinessSchema)}
        </script>
      </Helmet>

      <a
        href="#main-content"
        className="sr-only z-50 bg-white p-4 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <Header />

      <main
        id="main-content"
        className="flex-1 focus:outline-none"
        tabIndex={-1}
      >
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
