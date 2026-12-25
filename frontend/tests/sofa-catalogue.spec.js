import { expect, test } from '@playwright/test';

test('sofa catalogue shows all local products and every WebP image loads without prices or dimensions', async ({
  page,
}) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/sofas');

  await expect(page.getByTestId('product-card')).toHaveCount(29);
  await expect(page.getByRole('button', { name: 'All Sofas' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByTestId('product-price')).toHaveCount(0);
  await expect(page.getByTestId('product-card').getByText(/dimensions|cm\b|₹|price/i)).toHaveCount(
    0,
  );

  await page.evaluate(async () => {
    const images = [...document.images];
    images.forEach((image) => {
      image.loading = 'eager';
    });
    await Promise.all(images.map((image) => image.decode()));
  });
  const imageResults = await page
    .locator('[data-testid="product-card"] img')
    .evaluateAll((images) =>
      images.map((image) => ({
        src: new URL(image.src).pathname,
        complete: image.complete,
        width: image.naturalWidth,
      })),
    );
  expect(imageResults).toHaveLength(29);
  expect(imageResults.every((image) => image.src.startsWith('/images/sofas/'))).toBe(true);
  expect(imageResults.every((image) => image.complete && image.width > 0)).toBe(true);
  expect(pageErrors).toEqual([]);
});

test('sofa category filters show the expected records and work with search', async ({ page }) => {
  await page.goto('/sofas');
  await page.getByRole('button', { name: '3 Seater Sofas' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(7);
  await page.getByRole('button', { name: '5 Seater Sofas' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(7);
  await page.getByRole('button', { name: 'L-Shaped Sofas' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(15);
  await page.getByRole('button', { name: 'All Sofas' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(29);

  await page.getByRole('button', { name: '5 Seater Sofas' }).click();
  await expect(page.getByRole('button', { name: '5 Seater Sofas' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('searchbox', { name: 'Search sofa names, categories, or tags' }).fill('005');
  await expect(page.getByTestId('product-card')).toHaveCount(1);
  await expect(page.getByTestId('product-card').first()).toContainText('5-Seater Sofa 005');
  await expect(page).toHaveURL(/category=sofa-5-seater.*q=005|q=005.*category=sofa-5-seater/);

  await page
    .getByRole('searchbox', { name: 'Search sofa names, categories, or tags' })
    .fill('no match');
  await expect(page.getByRole('heading', { name: 'No sofas found.' })).toBeVisible();
  await expect(page.getByRole('button', { name: '5 Seater Sofas' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('the existing sofa category card opens the catalogue without changing its presentation', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore Sofas' }).click();
  await expect(page).toHaveURL('/sofas');
  await expect(page.getByTestId('product-card')).toHaveCount(29);
});

test('sofa catalogue remains responsive at phone, tablet, and desktop widths', async ({ page }) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/sofas');
    await expect(page.getByTestId('product-card')).toHaveCount(29);
    await expect(
      page.getByRole('searchbox', { name: 'Search sofa names, categories, or tags' }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  }
});

test('homepage shows local sofa products without prices when backend API is unavailable', async ({
  page,
}) => {
  await page.route(/\/api\//, (route) => route.abort('failed'));
  await page.goto('/');
  await expect(page.getByText('Unable to load the collection.')).toHaveCount(0);
  await expect(page.getByTestId('product-card')).toHaveCount(4);
  await expect(page.getByTestId('product-price')).toHaveCount(0);
});

test('navbar Shop dropdown Sofas opens the local sofa catalogue from any page', async ({
  page,
}) => {
  await page.route(/\/api\//, (route) => route.abort('failed'));
  await page.goto('/about');
  await page.locator('summary[aria-label="Shop categories"]').click();
  await page.locator('nav[aria-label="Main navigation"]').getByRole('link', { name: 'Sofas' }).click();
  await expect(page).toHaveURL('/sofas');
  await expect(page.getByTestId('product-card')).toHaveCount(29);
});

test('Shop page search and sofa category filters work locally when backend API is unavailable', async ({
  page,
}) => {
  await page.route(/\/api\//, (route) => route.abort('failed'));
  await page.goto('/shop?q=sofas');
  await expect(page.getByTestId('product-card')).toHaveCount(29);
  await expect(page.getByTestId('product-price')).toHaveCount(0);

  const search = page.getByRole('searchbox', { name: 'Search product names, descriptions, or tags' });
  await search.fill('L-shaped sofa');
  await expect(page.getByTestId('product-card')).toHaveCount(15);

  await search.fill('L shaped sofa');
  await expect(page.getByTestId('product-card')).toHaveCount(15);

  await search.fill('');
  await expect(search).toHaveValue('');
  await page.getByRole('button', { name: '3 Seater Sofas' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(7);
  await page.getByRole('button', { name: '5 Seater Sofas' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(7);
  await page.getByRole('button', { name: 'L-Shaped Sofas' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(15);

  await page.getByRole('button', { name: '5 Seater Sofas' }).click();
  await search.fill('005');
  await expect(page.getByTestId('product-card')).toHaveCount(1);
  await expect(page.getByTestId('product-card').first()).toContainText('5-Seater Sofa 005');

  await page.getByRole('button', { name: 'All Sofas' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(3);
});

test('clicking a sofa opens its product detail page without invented prices or dimensions', async ({
  page,
}) => {
  await page.route(/\/api\//, (route) => route.abort('failed'));
  await page.goto('/sofas');
  await page.getByRole('link', { name: 'View L-Shaped Sofa 003' }).click();
  await expect(page).toHaveURL('/products/sofa-l-shaped-003');
  await expect(page.getByRole('heading', { level: 1, name: 'L-Shaped Sofa 003' })).toBeVisible();
  await expect(page.getByTestId('main-product-image')).toHaveAttribute(
    'src',
    '/images/sofas/sofa-l-shaped-003.webp',
  );
  await expect(page.locator('main')).not.toContainText(/₹|NaN|Dimensions \(W × D × H\)/);
});

for (const [label, products] of [
  ['empty', []],
  ['unusable', [null, {}, { id: '', name: '   ' }]],
]) {
  test(`homepage shows local sofa images when backend returns ${label} products`, async ({
    page,
  }) => {
    await page.route(/\/api\/products(\?|$)/, (route) =>
      route.fulfill({
        headers: { 'access-control-allow-origin': '*' },
        json: { products, pagination: { total: 0, page: 1, limit: 4, totalPages: 0 } },
      }),
    );
    await page.goto('/');
    await expect(
      page.getByText('Our furniture collection is taking shape. Please check back soon.'),
    ).toHaveCount(0);
    const cards = page.getByTestId('product-card');
    await expect(cards).toHaveCount(4);
    await expect(page.getByTestId('product-price')).toHaveCount(0);
    const srcs = await cards.locator('img').evaluateAll((imgs) => imgs.map((img) => new URL(img.src).pathname));
    expect(srcs.every((src) => src.startsWith('/images/sofas/'))).toBe(true);
  });

  test(`Shop page shows local sofa products when backend returns ${label} products`, async ({
    page,
  }) => {
    await page.route(/\/api\/categories(\?|$)/, (route) =>
      route.fulfill({
        headers: { 'access-control-allow-origin': '*' },
        json: { categories: [] },
      }),
    );
    await page.route(/\/api\/products(\?|$)/, (route) =>
      route.fulfill({
        headers: { 'access-control-allow-origin': '*' },
        json: { products, pagination: { total: 0, page: 1, limit: 100, totalPages: 0 } },
      }),
    );
    await page.goto('/shop');
    await expect(page.getByText('0 pieces to explore')).toHaveCount(0);
    await expect(page.getByText('A little room to try again.')).toHaveCount(0);
    const cards = page.getByTestId('product-card');
    await expect(cards).toHaveCount(29);
    await expect(page.getByTestId('product-price')).toHaveCount(0);
    const srcs = await cards.locator('img').evaluateAll((imgs) => imgs.map((img) => new URL(img.src).pathname));
    expect(srcs.every((src) => src.startsWith('/images/sofas/'))).toBe(true);
  });
}

test('Shop page shows local sofa products when backend API is unavailable', async ({ page }) => {
  await page.route(/\/api\//, (route) => route.abort('failed'));
  await page.goto('/shop');
  await expect(page.getByText('Unable to load the collection.')).toHaveCount(0);
  await expect(page.getByTestId('product-card')).toHaveCount(29);
  await expect(page.getByTestId('product-price')).toHaveCount(0);
});

test('non-sofa categories bypass backend API and show existing empty state without fake items', async ({
  page,
}) => {
  const apiRequests = [];
  await page.route(/\/api\//, (route) => {
    apiRequests.push(route.request().url());
    return route.abort('failed');
  });
  for (const slug of ['beds', 'chairs', 'tables']) {
    await page.goto(`/shop?category=${slug}`);
    await expect(page.getByText('0 pieces to explore')).toBeVisible();
    await expect(page.getByText('A little room to try again.')).toBeVisible();
    await expect(page.getByTestId('product-card')).toHaveCount(0);
    await expect(page.getByRole('button', { name: '3 Seater Sofas' })).toHaveCount(0);
  }
  expect(apiRequests).toEqual([]);
});
