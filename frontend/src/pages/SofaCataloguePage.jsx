import { useMemo } from 'react';
import { Search, SearchX, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductCard from '../components/ProductCard';
import usePageTitle from '../hooks/usePageTitle';
import { filterCatalogueProducts, sofaFilters } from '../data/sofaCatalogue';
import { localSofaProducts as products } from '../data/localCatalogue';

export default function SofaCataloguePage() {
  const [params, setParams] = useSearchParams();
  const selectedCategory = sofaFilters.some((filter) => filter.id === params.get('category'))
    ? params.get('category')
    : 'all';
  const query = params.get('q') || '';
  const results = useMemo(
    () =>
      filterCatalogueProducts(products, {
        productCategory: 'sofa',
        category: selectedCategory,
        query,
      }),
    [selectedCategory, query],
  );

  usePageTitle('Sofa Catalogue');

  function updateParam(key, value, replace = false) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace, preventScrollReset: true });
  }

  return (
    <>
      <Helmet>
        <title>Sofa Catalogue | Manglam Furniture</title>
        <meta
          name="description"
          content="Browse the Manglam Furniture sofa catalogue, including 3 seater, 5 seater, and L-shaped sofas."
        />
      </Helmet>
      <section className="bg-cream">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: 'Sofas' }]} />
          <div className="pb-10 pt-2 text-center sm:pb-14">
            <p className="eyebrow mb-4 text-bark">Thoughtfully chosen for your home</p>
            <h1 className="page-title">Sofa Catalogue</h1>
          </div>
        </div>
      </section>

      <section className="container-shell pb-16 pt-10 sm:pb-20" aria-label="Sofa catalogue">
        <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow mb-3 text-bark">Explore the collection</p>
            <h2 className="font-display text-4xl text-walnut">
              {sofaFilters.find((filter) => filter.id === selectedCategory)?.label}
            </h2>
          </div>
          <form
            role="search"
            className="relative w-full lg:w-80 lg:shrink-0"
            onSubmit={(event) => event.preventDefault()}
          >
            <label htmlFor="sofa-search" className="sr-only">
              Search sofa names, categories, or tags
            </label>
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-4 text-bark"
              aria-hidden="true"
            />
            <input
              id="sofa-search"
              type="search"
              className="field pl-11 pr-11"
              placeholder="Search sofas, categories, tags…"
              value={query}
              onChange={(event) => updateParam('q', event.target.value, true)}
            />
            {query && (
              <button
                type="button"
                className="absolute right-1 top-0.5 flex size-11 items-center justify-center"
                aria-label="Clear search"
                onClick={() => updateParam('q', '')}
              >
                <X size={16} />
              </button>
            )}
          </form>
        </div>

        <div className="mb-7 flex flex-wrap gap-2" aria-label="Sofa category filters">
          {sofaFilters.map((filter) => (
            <button
              key={filter.id}
              className={`chip ${selectedCategory === filter.id ? 'chip-active' : ''}`}
              aria-pressed={selectedCategory === filter.id}
              onClick={() => updateParam('category', filter.id === 'all' ? '' : filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="mb-8 border-y border-sand py-4">
          <p role="status" className="text-xs text-bark">
            {results.length} {results.length === 1 ? 'sofa' : 'sofas'} to explore
          </p>
        </div>

        {results.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-9 xl:grid-cols-3">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} showPrice={false} />
            ))}
          </div>
        ) : (
          <div className="rounded-sm border border-sand bg-cream/50 px-6 py-16 text-center">
            <SearchX size={34} strokeWidth={1.2} className="mx-auto mb-5 text-bark" />
            <h3 className="font-display text-3xl text-walnut">No sofas found.</h3>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-bark">
              No sofas match this search and category. Try another word or choose a different
              category.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
