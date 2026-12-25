const expectedColumns = [
  'filename',
  'product_category',
  'product_name',
  'tags',
  'dominant_colour',
  'material',
];

export const sofaFilters = [
  { id: 'all', label: 'All Sofas' },
  { id: 'sofa-3-seater', label: '3 Seater Sofas' },
  { id: 'sofa-5-seater', label: '5 Seater Sofas' },
  { id: 'sofa-l-shaped', label: 'L-Shaped Sofas' },
];

function parseCsvRows(csv) {
  if (csv.charCodeAt(0) === 0xfeff) csv = csv.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];
    if (quoted) {
      if (character === '"' && csv[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && csv[index + 1] === '\n') index += 1;
      row.push(field);
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error('Sofa catalogue CSV contains an unterminated quoted field.');
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.some((value) => value !== '')) rows.push(row);
  }
  return rows;
}

function productType(tags) {
  return sofaFilters.slice(1).find((filter) => tags.includes(filter.id));
}

export function parseSofaCatalogue(csv) {
  const [columns, ...rows] = parseCsvRows(csv);
  if (
    !columns ||
    columns.length !== expectedColumns.length ||
    columns.some((column, index) => column !== expectedColumns[index])
  ) {
    throw new Error('Sofa catalogue CSV columns do not match the supplied schema.');
  }

  return rows.map((values, index) => {
    if (values.length !== expectedColumns.length) {
      throw new Error(`Sofa catalogue row ${index + 2} has an invalid number of fields.`);
    }
    const record = Object.fromEntries(
      columns.map((column, columnIndex) => [column, values[columnIndex]]),
    );
    if (
      !/^[\w-]+\.webp$/.test(record.filename) ||
      !record.product_name.trim() ||
      !record.product_category.trim()
    ) {
      throw new Error(`Sofa catalogue row ${index + 2} is missing required product information.`);
    }
    record.tags = record.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    const type = productType(record.tags);
    return {
      ...record,
      id: record.filename.slice(0, -5),
      name: record.product_name,
      image: `/images/sofas/${record.filename}`,
      categoryName: type ? type.label.replace(/s$/, '') : record.product_category,
      type: type?.id ?? 'all',
    };
  });
}

export const sofaCategoryIds = ['sofas', ...sofaFilters.slice(1).map((filter) => filter.id)];

export function isSofaCategory(category = '') {
  return sofaCategoryIds.includes(category);
}

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toSearchTokens(value) {
  return normalizeSearchText(value)
    .split(' ')
    .filter(Boolean)
    .map((token) => (token.length > 3 && token.endsWith('s') ? token.slice(0, -1) : token));
}

export function isSofaQuery(query = '') {
  return toSearchTokens(query).some((token) => token === 'sofa');
}

export function filterCatalogueProducts(
  products,
  { productCategory = 'sofa', category = 'all', query = '' } = {},
) {
  const effectiveCategory = category === 'sofas' ? 'all' : category;
  const queryTokens = toSearchTokens(query);
  return products.filter((product) => {
    if (product.product_category !== productCategory) return false;
    if (effectiveCategory !== 'all' && !product.tags.includes(effectiveCategory)) return false;
    if (!queryTokens.length) return true;
    const searchableTokens = toSearchTokens(
      [product.product_name, product.product_category, ...product.tags].join(' '),
    );
    return queryTokens.every((queryToken) =>
      queryToken.length === 1
        ? searchableTokens.includes(queryToken)
        : searchableTokens.some((token) => token.includes(queryToken)),
    );
  });
}
