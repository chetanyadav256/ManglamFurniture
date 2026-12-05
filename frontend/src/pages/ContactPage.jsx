
import { ArrowUpRight, Camera, Mail, MapPin, Phone } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Breadcrumbs from '../components/Breadcrumbs';
import { business } from '../data/site';
import { products } from '../data/catalog';
import usePageTitle from '../hooks/usePageTitle';

export default function ContactPage() {
  usePageTitle('Furniture Showroom in Jaipur');

  const [params] = useSearchParams();
  const product = products.find((item) => item.id === params.get('product'));

  const pageTitle = 'Furniture Showroom in Jhotwara, Jaipur | Manglam Furniture';
  const pageDescription =
    'Visit Manglam Furniture, a furniture showroom in Jhotwara, Jaipur. Explore sofas, beds, dining furniture, chairs and more. Find our address, contact numbers and Google Maps directions.';

  const canonicalUrl = 'https://www.manglamfurniture.co.in/contact';

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="robots" content="index,follow" />
        <link rel="canonical" href={canonicalUrl} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonicalUrl} />

        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
      </Helmet>

      <section className="bg-cream">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: 'Contact' }]} />
          <div className="pb-12 pt-3 text-center sm:pb-16">
            <p className="eyebrow mb-4 text-bark">
              Visit Manglam Furniture in Jaipur
            </p>
            <h1 className="page-title">
              Your next chapter starts here.
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-bark">
              Looking for a furniture showroom in Jhotwara, Jaipur?
              Visit Manglam Furniture, explore our collection and find
              our showroom and contact information below.
            </p>
          </div>
        </div>
      </section>

      <section className="container-shell section-space">
        {product && (
          <div className="mb-9 flex items-center gap-4 rounded-sm border border-sand bg-cream p-4 sm:p-5">
            <img
              src={product.image}
              alt=""
              width="64"
              height="64"
              className="size-16 rounded-sm object-cover"
            />
            <div className="min-w-0">
              <p className="eyebrow mb-1 text-bark">Your selected piece</p>
              <Link
                to={`/products/${product.id}`}
                className="font-display text-2xl text-walnut underline decoration-sand underline-offset-4"
              >
                {product.name}
              </Link>
              <p className="mt-1 text-[10px] text-bark">
                Mention this piece when contacting us.
              </p>
            </div>
          </div>
        )}

        <div className="grid items-start gap-12 md:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow mb-4 text-bark">Visit Manglam Furniture</p>
            <h2 className="section-title">
              Come in.
              <br />
              Feel at home.
            </h2>

            <div className="mt-8 space-y-7">
              <a
                href={business.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${business.address} in Google Maps`}
                className="flex gap-4 border-b border-sand pb-6"
              >
                <MapPin size={22} strokeWidth={1.4} className="mt-1 shrink-0 text-walnut" />
                <div>
                  <h3 className="mb-2 text-sm font-medium">Our showroom in Jhotwara, Jaipur</h3>
                  <p className="whitespace-pre-line text-sm leading-7 text-bark">
                    {business.address}
                  </p>
                </div>
              </a>

              <div className="flex gap-4 border-b border-sand pb-6">
                <Phone size={21} strokeWidth={1.4} className="mt-1 shrink-0 text-walnut" />
                <div>
                  <h3 className="mb-2 text-sm font-medium">Give us a call</h3>
                  <div className="flex flex-col items-start">
                    {business.phones.map((phone) => (
                      <a
                        key={phone.href}
                        href={phone.href}
                        className="inline-flex min-h-11 items-center text-sm text-walnut underline"
                      >
                        {phone.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Camera size={22} strokeWidth={1.4} className="mt-1 shrink-0 text-walnut" />
                <div>
                  <h3 className="mb-2 text-sm font-medium">Follow us on Instagram</h3>
                  <a
                    href={business.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-sm text-walnut underline"
                  >
                    {business.instagramHandle}
                  </a>
                </div>
              </div>

              {business.email && (
                <div className="flex gap-4">
                  <Mail size={22} strokeWidth={1.4} className="mt-1 shrink-0" />
                  <div>
                    <h3 className="mb-2 text-sm font-medium">Write to us</h3>
                    <a href={`mailto:${business.email}`} className="break-all text-sm underline">
                      {business.email}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <img
              src="/images/living-room.webp"
              alt="Interior inspiration: a sunlit living space with warm wood furniture"
              width="1000"
              height="700"
              loading="lazy"
              className="aspect-[4/3] w-full rounded-t-sm object-cover"
            />
            <div className="rounded-b-sm bg-cream p-6 sm:p-8">
              <p className="eyebrow mb-3 text-bark">Find your way to us</p>
              <h3 className="font-display text-3xl text-walnut">We’ll save you a seat.</h3>
              <p className="mt-3 text-sm leading-7 text-bark">
                Visit our furniture showroom in Jhotwara, Jaipur.
                Open our Google Maps location to plan your route.
              </p>
              <a
                href={business.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-6"
              >
                <MapPin size={16} />
                Open in Google Maps
                <ArrowUpRight size={16} />
              </a>
              <p className="mt-5 border-t border-sand pt-4 text-[10px] leading-6 text-bark">
                Interior image is for inspiration and does not depict our showroom.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-sand">
        <div className="container-shell flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-3xl text-walnut">
              In the meantime, find a little inspiration.
            </h2>
            <p className="mt-3 text-sm text-bark">
              Explore our furniture collection and discover your favourites.
            </p>
          </div>
          <Link to="/shop" className="btn-outline shrink-0">
            Explore the collection
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
