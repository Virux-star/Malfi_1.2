const fold = value => String(value || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('es');

export async function variantReservations(db, productIds) {
  if (!productIds.length) return new Map();
  const { rows } = await db.query(`SELECT oi.product_id, oi.selected_variant, SUM(oi.quantity)::int AS quantity
    FROM order_items oi JOIN orders o ON o.id=oi.order_id
    WHERE o.inventory_reserved AND oi.product_id=ANY($1::int[]) AND oi.selected_variant IS NOT NULL
    GROUP BY oi.product_id,oi.selected_variant`, [productIds]);
  const result = new Map();
  for (const row of rows) {
    let reservations = result.get(row.product_id);
    if (!reservations) result.set(row.product_id, reservations = {});
    const key = fold(row.selected_variant);
    reservations[key] = (reservations[key] || 0) + Number(row.quantity);
  }
  return result;
}

export async function fulfillReservedOrder(db, orderId) {
  const { rows: items } = await db.query(`SELECT product_id,selected_variant,SUM(quantity)::int AS quantity
    FROM order_items WHERE order_id=$1 GROUP BY product_id,selected_variant ORDER BY product_id,selected_variant`, [orderId]);
  if (!items.length) return false;

  const productIds = [...new Set(items.map(item => item.product_id))];
  const { rows: products } = await db.query(`SELECT id,stock,reserved_stock,variants FROM products
    WHERE id=ANY($1::int[]) ORDER BY id FOR UPDATE`, [productIds]);
  const byId = new Map(products.map(product => [product.id, product]));
  const grouped = new Map();
  for (const item of items) {
    let group = grouped.get(item.product_id);
    if (!group) grouped.set(item.product_id, group = []);
    group.push(item);
  }

  for (const [productId, lines] of grouped) {
    const product = byId.get(productId);
    const total = lines.reduce((sum, item) => sum + Number(item.quantity), 0);
    if (!product || product.stock < total || product.reserved_stock < total) return false;
    const variants = product.variants || [];
    if (variants.length) {
      for (const item of lines) {
        const variant = variants.find(option => fold(option.name) === fold(item.selected_variant));
        if (!variant || variant.stock < item.quantity) return false;
      }
    } else if (lines.some(item => item.selected_variant)) return false;
  }

  for (const [productId, lines] of grouped) {
    const product = byId.get(productId);
    const quantities = new Map();
    for (const item of lines) {
      const key = fold(item.selected_variant);
      quantities.set(key, (quantities.get(key) || 0) + Number(item.quantity));
    }
    const variants = (product.variants || []).map(option => ({
      ...option,
      stock: option.stock - (quantities.get(fold(option.name)) || 0)
    }));
    const total = lines.reduce((sum, item) => sum + Number(item.quantity), 0);
    await db.query(`UPDATE products SET stock=stock-$1,reserved_stock=reserved_stock-$1,variants=$2::jsonb WHERE id=$3`,
      [total, JSON.stringify(variants), productId]);
  }
  return true;
}
