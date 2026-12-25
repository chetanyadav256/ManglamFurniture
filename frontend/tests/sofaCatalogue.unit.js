import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import {
  filterCatalogueProducts,
  isSofaCategory,
  isSofaQuery,
  parseSofaCatalogue,
  sofaFilters,
} from '../src/data/sofaCatalogue.js';

const csv = await readFile(new URL('../src/data/sofa-products.csv', import.meta.url), 'utf8');
const products = parseSofaCatalogue(csv);

test('CSV schema is preserved and every supplied sofa product is loaded', () => {
  assert.equal(products.length, 29);
  assert.deepEqual(
    sofaFilters.map(({ label }) => label),
    ['All Sofas', '3 Seater Sofas', '5 Seater Sofas', 'L-Shaped Sofas'],
  );
  assert.equal(products.filter((product) => product.product_category === 'sofa').length, 29);
  assert.ok(products.every((product) => product.name === product.product_name));
  assert.ok(products.every((product) => product.image === `/images/sofas/${product.filename}`));
  assert.equal(products.filter((product) => product.type === 'sofa-3-seater').length, 7);
  assert.equal(products.filter((product) => product.type === 'sofa-5-seater').length, 7);
  assert.equal(products.filter((product) => product.type === 'sofa-l-shaped').length, 15);
});

test('search matches names, category, and tags and combines with the selected type', () => {
  assert.equal(filterCatalogueProducts(products, { query: '3-seater sofa' }).length, 7);
  assert.equal(filterCatalogueProducts(products, { query: 'sofa' }).length, 29);
  assert.deepEqual(
    filterCatalogueProducts(products, {
      category: 'sofa-5-seater',
      query: '005',
    }).map(({ id }) => id),
    ['sofa-5-seater-005'],
  );
  assert.equal(
    filterCatalogueProducts(products, {
      category: 'sofa-l-shaped',
      query: '3-seater',
    }).length,
    0,
  );
  const futureCategoryProduct = {
    ...products[0],
    product_category: 'bed',
    product_name: 'Bed 005',
    name: 'Bed 005',
    tags: ['bed'],
  };
  assert.equal(
    filterCatalogueProducts([...products, futureCategoryProduct], { query: 'bed' }).length,
    0,
  );
  assert.equal(
    filterCatalogueProducts([...products, futureCategoryProduct], {
      productCategory: 'bed',
      query: 'bed',
    }).length,
    1,
  );
});

test('search is case-insensitive and handles hyphens, spaces, and plurals', () => {
  assert.equal(filterCatalogueProducts(products, { query: 'sofas' }).length, 29);
  assert.equal(filterCatalogueProducts(products, { query: 'SOFA' }).length, 29);
  assert.equal(filterCatalogueProducts(products, { query: 'L-shaped sofa' }).length, 15);
  assert.equal(filterCatalogueProducts(products, { query: 'L shaped sofa' }).length, 15);
  assert.equal(filterCatalogueProducts(products, { query: 'l   shaped-sofas' }).length, 15);
  assert.equal(filterCatalogueProducts(products, { query: '3 seater sofa' }).length, 7);
  assert.equal(filterCatalogueProducts(products, { query: '5 seater sofas' }).length, 7);
  assert.equal(filterCatalogueProducts(products, { query: 'living room furniture' }).length, 29);
  assert.equal(filterCatalogueProducts(products, { query: 'l' }).length, 15);
  assert.equal(filterCatalogueProducts(products, { category: 'sofas' }).length, 29);
  assert.deepEqual(
    filterCatalogueProducts(products, { query: '3-seater-002' }).map(({ id }) => id),
    ['sofa-3-seater-002'],
  );
  assert.equal(isSofaCategory('sofas'), true);
  assert.equal(isSofaCategory('sofa-l-shaped'), true);
  assert.equal(isSofaCategory('beds'), false);
  assert.equal(isSofaQuery('L shaped sofa'), true);
  assert.equal(isSofaQuery('sofas'), true);
  assert.equal(isSofaQuery('oak'), false);
});

test('CSV parser rejects schema drift and malformed quoted fields', () => {
  assert.throws(() => parseSofaCatalogue(csv.replace('dominant_colour', 'price')), /columns/);
  assert.throws(() => parseSofaCatalogue(`${csv}\n"unterminated`), /unterminated/);
});
