import { parseSofaCatalogue } from './sofaCatalogue';
import sofaCsv from './sofa-products.csv?raw';

export const localSofaProducts = parseSofaCatalogue(sofaCsv).map((product) => ({
  ...product,
  isSample: false,
}));

// Registry structured so additional local furniture categories can be added later.
export const localCatalogueByCategory = {
  sofa: localSofaProducts,
};

export const localCatalogueProducts = Object.values(localCatalogueByCategory).flat();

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
