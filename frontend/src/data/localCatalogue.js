import { filterCatalogueProducts, isSofaCategory, parseSofaCatalogue } from './sofaCatalogue';
import sofaCsv from './sofa-products.csv?raw';

export const localSofaProducts = parseSofaCatalogue(sofaCsv).map((product) => ({
  ...product,
  isSample: false,
}));

// Registry structured so additional local furniture categories and manually supplied
// image catalogues can be added later without changing Homepage or Shop logic.
// Empty arrays represent categories whose local catalogue has not been supplied yet.
export const localCatalogueByCategory = {
  sofa: localSofaProducts,
  bed: [],
  dining: [],
  chair: [],
  table: [],
  storage: [],
  'home-office': [],
};

// Maps Shop/URL category slugs to their key in localCatalogueByCategory.
export const localCategoryKeyBySlug = {
  sofas: 'sofa',
  beds: 'bed',
  dining: 'dining',
  chairs: 'chair',
  tables: 'table',
  storage: 'storage',
  'home-office': 'home-office',
};

export const localCatalogueProducts = Object.values(localCatalogueByCategory).flat();

const priceRanges = {
  'under-20000': (price) => price < 20000,
  '20000-50000': (price) => price >= 20000 && price <= 50000,
  'over-50000': (price) => price > 50000,
};

export function filterLocalCatalogueProducts({
  category = '',
  query = '',
  material = '',
  price = '',
  sort = 'featured',
} = {}) {
  const sofaCategorySelected = isSofaCategory(category);
  const categoryKey = sofaCategorySelected ? 'sofa' : localCategoryKeyBySlug[category];
  const entries = !category
    ? Object.entries(localCatalogueByCategory)
    : categoryKey
      ? [[categoryKey, localCatalogueByCategory[categoryKey] || []]]
      : [];

  let results = entries.flatMap(([key, products]) =>
    filterCatalogueProducts(products, {
      productCategory: key,
      category: sofaCategorySelected ? category : 'all',
      query,
    }),
  );

  if (material) {
    const targetMaterial = material.toLocaleLowerCase();
    results = results.filter(
      (product) => (product.material || '').toLocaleLowerCase() === targetMaterial,
    );
  }

  if (price && priceRanges[price]) {
    results = results.filter(
      (product) => typeof product.price === 'number' && priceRanges[price](product.price),
    );
  }

  if (sort === 'name') {
    return [...results].sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sort === 'price-asc') {
    return [...results].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  }
  if (sort === 'price-desc') {
    return [...results].sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
  }
  return results;
}

export function getHomepageLocalProducts(limit = 4) {
  const byType = new Map();
  for (const product of localSofaProducts) {
    if (!byType.has(product.type)) byType.set(product.type, []);
    byType.get(product.type).push(product);
  }
  const picks = [];
  let index = 0;
  while (picks.length < limit) {
    let added = false;
    for (const group of byType.values()) {
      if (index < group.length && picks.length < limit) {
        picks.push(group[index]);
        added = true;
      }
    }
    if (!added) break;
    index += 1;
  }
  return picks;
}

export function getLocalProductById(id) {
  const product = localCatalogueProducts.find((item) => item.id === id);
  if (!product) return null;
  return {
    ...product,
    isSample: false,
    material: product.material || 'Not specified',
    color: product.dominant_colour || 'Not specified',
    tags: product.tags || [],
    dimensions: '',
    images: [{ src: product.image, label: product.name, position: 'center', zoom: 1 }],
  };
}

export function isUsableBackendProduct(product) {
  return Boolean(
    product &&
      typeof product === 'object' &&
      product.id != null &&
      String(product.id).trim() &&
      typeof product.name === 'string' &&
      product.name.trim(),
  );
}

export function getLocalRelatedProducts(product, limit = 4) {
  if (!product) return [];
  return localCatalogueProducts
    .filter(
      (item) => item.id !== product.id && item.product_category === product.product_category,
    )
    .sort((a, b) => Number(b.type === product.type) - Number(a.type === product.type))
    .slice(0, limit);
}
