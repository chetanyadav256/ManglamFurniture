
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowUpRight, Info, MapPin, Ruler } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductGallery from '../components/ProductGallery';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import VisitBanner from '../components/VisitBanner';
import { formatPrice, getCategory, products } from '../data/catalog';
import { getLocalProductById, getLocalRelatedProducts } from '../data/localCatalogue';
import usePageTitle from '../hooks/usePageTitle';
import useProductDetails from '../hooks/useProductDetails';
import NotFoundPage from './NotFoundPage';

export default function ProductDetailsPage() {
  const { productId } = useParams();

  const preview = products.find((item) => item.id === productId);
  const localProduct = preview ? null : getLocalProductById(productId);
  const detail = useProductDetails(productId, !preview && !localProduct);
  const product = preview || localProduct || detail.product;

  usePageTitle(
    product?.name ||
      (detail.loading
        ? 'Loading furniture'
        : detail.missing
          ? 'Product not found'
          : 'Product unavailable')
  );

  if (!preview && !localProduct && detail.missing) return <NotFoundPage productMissing />;

  if (!product) {
    return (
      <div className="container-shell section-space">
        <div
          role={detail.loading ? 'status' : 'alert'}
          className="rounded-sm border border-sand bg-cream/50 px-6 py-16 text-center"
        >
          <h1 className="page-title">
            {detail.loading ? 'Loading furniture…' : 'Unable to load this piece.'}
          </h1>
          {!detail.loading && (
            <>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-bark">
                {detail.error}
              </p>
              <button className="btn-primary mt-6" onClick={detail.retry}>
                Try again
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const category = preview
    ? getCategory(product.category)
    : localProduct
      ? {
          name: product.categoryName || 'Sofas',
          id: 'sofas',
          to: '/sofas',
        }
      : {
          name: product.category?.name || 'Furniture',
          id: product.category?.slug || '',
        };

  const categoryName = category?.name || 'Furniture';

  const rawDescription =
    product.description ||
    `Explore ${product.name} at Manglam Furniture, a furniture showroom in Jaipur. Contact us for product details and enquiries.`;

  const locationDescription =
    /jaipur/i.test(rawDescription)
      ? rawDescription
      : `${rawDescription} Explore this furniture at Manglam Furniture, Jaipur.`;

  const pageDescription = locationDescription
    .replace(/\s+/g, ' ')
    .slice(0, 160);

  const pageTitle = `${product.name} in Jaipur | Manglam Furniture`;

  const canonicalUrl = `https://www.manglamfurniture.co.in/products/${product.id}`;

  const productImage =
    product.images?.[0]?.src ||
    product.images?.[0]?.url ||
    product.image ||
    '/images/living-room.webp';

  const absoluteImage = productImage.startsWith('http')
    ? productImage
    : `https://www.manglamfurniture.co.in${productImage}`;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: pageDescription,
    image: absoluteImage,
    sku: product.id,
    category: categoryName,
    ...(product.material &&
      product.material !== 'Not specified' && {
        material: product.material,
      }),
    ...(product.color &&
      product.color !== 'Not specified' && {
        color: product.color,
      }),
  };

  const related = preview
    ? products
        .filter((item) => item.id !== product.id)
        .sort(
          (a, b) =>
            Number(b.category === product.category) -
            Number(a.category === product.category)
        )
        .slice(0, 4)
    : localProduct
      ? getLocalRelatedProducts(localProduct, 4)
      : detail.related || [];

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta
          name="robots"
          content={preview ? 'noindex,follow' : 'index,follow'}
        />
        <link rel="canonical" href={canonicalUrl} />

        <meta property="og:type" content="product" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={absoluteImage} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={absoluteImage} />

        {!preview && (
          <script type="application/ld+json">
            {JSON.stringify(productSchema)}
          </script>
        )}
      </Helmet>

      <div className="container-shell">
        <Breadcrumbs
          items={[
            { label: 'Collection', to: '/shop' },
            { label: categoryName, to: category.to || `/shop?category=${category.id}` },
            { label: product.name },
          ]}
        />

        <section className="grid items-start gap-8 pb-14 pt-2 md:grid-cols-2 lg:gap-16 lg:pb-20">
          <ProductGallery key={product.id} product={product} />

          <div className="lg:pt-5">
            <Link
              to={category.to || `/shop?category=${category.id}`}
              className="eyebrow inline-flex min-h-8 items-center gap-2 text-bark"
            >
              {categoryName}
              <ArrowUpRight size={13} />
            </Link>

            <h1 className="page-title mt-3">{product.name}</h1>

            {product.price != null && (
              <div className="mt-5 flex items-baseline gap-3">
                <p className="text-2xl text-walnut">
                  {formatPrice(product.price)}
                </p>
                {preview && (
                  <span className="text-[10px] text-bark">
                    Illustrative price
                  </span>
                )}
              </div>
            )}

            {product.description && (
              <p className="mt-6 text-sm leading-8 text-bark">
                {product.description}
              </p>
            )}

            <dl className="mt-7 grid grid-cols-2 gap-x-5 gap-y-6 border-y border-sand py-6">
              <div>
                <dt className="eyebrow mb-2 text-bark">Material</dt>
                <dd className="text-xs leading-6">
                  {[product.material, product.wood].filter(Boolean).join(' · ')}
                </dd>
              </div>

              <div>
                <dt className="eyebrow mb-2 text-bark">Colour</dt>
                <dd className="flex items-center gap-2 text-xs leading-6">
                  {product.colorHex && (
                    <span
                      className="size-4 shrink-0 rounded-full border border-black/10"
                      style={{ backgroundColor: product.colorHex }}
                      aria-hidden="true"
                    />
                  )}
                  {product.color}
                </dd>
              </div>

              {product.dimensions && (
                <div className="col-span-2">
                  <dt className="eyebrow mb-2 flex items-center gap-2 text-bark">
                    <Ruler size={14} />
                    Dimensions (W × D × H)
                  </dt>
                  <dd className="text-xs">{product.dimensions}</dd>
                </div>
              )}
            </dl>

            <p className="mt-6 text-xs leading-6 text-bark">
              Interested in this furniture? Contact Manglam Furniture in
              Jhotwara, Jaipur, to enquire about this piece and confirm its
              current specifications, price and availability.
            </p>

            <Link
              to={`/contact?product=${product.id}`}
              className="btn-primary mt-5 w-full sm:w-auto"
            >
              <MapPin size={17} />
              Enquire about this piece
              <ArrowUpRight size={16} />
            </Link>

            <div className="mt-6 flex items-start gap-2.5 rounded-sm bg-cream p-4 text-[10px] leading-6 text-bark">
              <Info size={15} className="mt-1 shrink-0" />
              <p>
                {preview
                  ? 'This is a sample product. Images, materials, dimensions, colours, and prices are illustrative, and do not confirm current stock or availability.'
                  : 'Contact the showroom to confirm current specifications, prices, and availability.'}
              </p>
            </div>

            <div className="mt-7">
              <h2 className="eyebrow mb-3 text-bark">
                Explore similar details
              </h2>
              <div className="flex flex-wrap gap-2">
                {(product.tags || []).map((tag) => (
                  <Link
                    key={tag}
                    to={`/${preview ? 'search' : 'shop'}?q=${encodeURIComponent(tag)}`}
                    className="chip text-[10px] max-lg:min-w-0 max-lg:max-w-full max-lg:wrap-anywhere"
                  >
                    {tag}
                    <ArrowUpRight size={12} className="max-lg:shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="border-t border-sand">
        <div className="container-shell section-space">
          <SectionHeading
            eyebrow="A considered pairing"
            title="You might also love."
            link="View all furniture"
            to="/shop"
          />

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>

          {!preview && !related.length && (
            <p role="status" className="mt-3 text-sm leading-7 text-bark">
              {detail.relatedLoading
                ? 'Loading related furniture…'
                : detail.relatedError
                  ? 'Related furniture is unavailable right now. Browse the collection using the link above.'
                  : 'Explore the collection for more furniture.'}
            </p>
          )}
        </div>
      </section>

      <VisitBanner />
    </>
  );
}
