ALTER TABLE products
  ADD COLUMN variants jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD CONSTRAINT product_variants_array CHECK (jsonb_typeof(variants) = 'array'),
  ADD CONSTRAINT product_variants_category CHECK (category = 'Insumos' OR jsonb_array_length(variants) = 0);

ALTER TABLE order_items
  ADD COLUMN selected_variant varchar(60);
