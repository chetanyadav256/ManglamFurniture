import { useEffect, useState } from 'react';
import { getCategories, getProducts } from '../services/api';
import { categories as categoryArtwork } from '../data/catalog';
import {
  filterLocalCatalogueProducts,
  isUsableBackendProduct,
  localSofaProducts,
} from '../data/localCatalogue';
import { filterCatalogueProducts, isSofaCategory, isSofaQuery } from '../data/sofaCatalogue';

// Existing catalog artwork, not a fabricated product image from sample data.
const placeholder = '/images/living-room.webp';
// Temporary bypass to load /shop across ALL furniture categories from the local catalogue
// registry without backend API calls (getCategories / getProducts). Categories whose local
// catalogue has not been supplied yet render the existing empty state.
// Set to false to re-enable the backend API fetching code below.
const USE_LOCAL_CATALOGUE_ONLY = true;
const priceBounds = {
  'under-20000': { maxPrice: 20000 },
  '20000-50000': { minPrice: 20000, maxPrice: 50000 },
  'over-50000': { minPrice: 50000 },
};

function sortLocalProducts(items, sort) {
  if (sort === 'name') return [...items].sort((a, b) => a.name.localeCompare(b.name));
  return items;
}

export default function useShopCatalog(filters, enabled) {
  const [attempt, setAttempt] = useState(0);
  const [categoryState, setCategoryState] = useState({ loading: true, data: [], error: '' });
  const [productState, setProductState] = useState({ key: '', data: [], error: '' });

  const hasBackendOnlyFilter = Boolean(filters.material || filters.price);
  const sofaCategorySelected = isSofaCategory(filters.category);
  const localFilteredSofas =
    !hasBackendOnlyFilter && (!filters.category || sofaCategorySelected)
      ? filterCatalogueProducts(localSofaProducts, {
          productCategory: 'sofa',
          category: sofaCategorySelected ? filters.category : 'all',
          query: filters.query,
        })
      : [];
  const useLocalAll = enabled && USE_LOCAL_CATALOGUE_ONLY;
  const useLocalSofas =
    enabled &&
    !hasBackendOnlyFilter &&
    (sofaCategorySelected ||
      (!filters.category &&
        Boolean(filters.query.trim()) &&
        (isSofaQuery(filters.query) || localFilteredSofas.length > 0)));
  const skipBackend = useLocalAll || useLocalSofas;
  const canFallbackToLocal =
    enabled && !hasBackendOnlyFilter && !filters.category && !filters.query.trim();

  const requestKey = JSON.stringify({
    search: filters.query,
    category: filters.category,
    sort: { 'price-asc': 'price_asc', 'price-desc': 'price_desc' }[filters.sort] || 'newest',
    ...priceBounds[filters.price],
  });

  useEffect(() => {
    if (!enabled || skipBackend) return;
    const controller = new AbortController();
    setCategoryState({ loading: true, data: [], error: '' });
    getCategories({ signal: controller.signal }).then(({ categories }) => {
      if (controller.signal.aborted) return;
      setCategoryState({ loading: false, error: '', data: categories.map((category) => ({
        ...category,
        databaseId: category.id,
        id: category.slug,
        image: categoryArtwork.find((art) => art.id === category.slug)?.image || placeholder,
      })) });
    }).catch((error) => {
      if (!controller.signal.aborted) setCategoryState({ loading: false, data: [], error: error.message || 'Unable to load categories.' });
    });
    return () => controller.abort();
  }, [enabled, skipBackend, attempt]);

  useEffect(() => {
    if (!enabled || skipBackend) return;
    const controller = new AbortController();
    setProductState({ key: '', data: [], error: '' });
    // Keep the existing all-results grid: consume backend pagination rather than
    // filtering one page locally or adding new pagination controls to the design.
    const timer = setTimeout(async () => {
      try {
        const products = [];
        let page = 1;
        let totalPages;
        do {
          const response = await getProducts({ ...JSON.parse(requestKey), page, limit: 100 }, { signal: controller.signal });
          if (controller.signal.aborted) return;
          if (Array.isArray(response?.products)) products.push(...response.products);
          totalPages = Number(response?.pagination?.totalPages) || 1;
          page++;
        } while (page <= totalPages);
        const unique = [
          ...new Map(
            products.filter(isUsableBackendProduct).map((product) => [product.id, product]),
          ).values(),
        ];
        setProductState({ key: requestKey, error: '', data: unique.map((product) => ({
          ...product,
          category: product.category?.slug || '',
          categoryName: product.category?.name || 'Furniture',
          image: product.images?.[0]?.url || placeholder,
          isSample: false,
        })) });
      } catch (error) {
        if (!controller.signal.aborted) setProductState({ key: requestKey, data: [], error: error.message || 'Unable to load furniture.' });
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [enabled, skipBackend, requestKey, attempt]);

  if (useLocalAll) {
    const results = filterLocalCatalogueProducts(filters);
    const showSofaFilters =
      sofaCategorySelected ||
      (!filters.category &&
        !hasBackendOnlyFilter &&
        (!filters.query.trim() ||
          isSofaQuery(filters.query) ||
          results.some((item) => item.product_category === 'sofa')));
    return {
      categories: categoryArtwork,
      results,
      loading: false,
      error: '',
      isLocalSofas: showSofaFilters,
      retry: () => setAttempt((value) => value + 1),
    };
  }

  if (useLocalSofas) {
    return {
      categories: categoryArtwork,
      results: sortLocalProducts(localFilteredSofas, filters.sort),
      loading: false,
      error: '',
      isLocalSofas: true,
      retry: () => setAttempt((value) => value + 1),
    };
  }

  const backendLoading = categoryState.loading || productState.key !== requestKey;
  const backendError = categoryState.error || (productState.key === requestKey ? productState.error : '');

  if (!backendLoading && canFallbackToLocal && (backendError || productState.data.length === 0)) {
    return {
      categories: categoryArtwork,
      results: sortLocalProducts(localSofaProducts, filters.sort),
      loading: false,
      error: '',
      isLocalSofas: true,
      retry: () => setAttempt((value) => value + 1),
    };
  }

  const results = productState.data.filter((product) =>
    (!filters.material || product.material === filters.material)
    && (filters.price !== 'under-20000' || product.price < 20000)
    && (filters.price !== 'over-50000' || product.price > 50000));
  if (filters.sort === 'name') results.sort((a, b) => a.name.localeCompare(b.name));

  return {
    categories: categoryState.data,
    results,
    loading: backendLoading,
    error: backendError,
    isLocalSofas: false,
    retry: () => setAttempt((value) => value + 1),
  };
}
