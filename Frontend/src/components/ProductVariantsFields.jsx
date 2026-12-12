const emptyVariant = () => ({ name: '', price: '', stock: '' });

export default function ProductVariantsFields({ enabled, variants, onToggle, onChange, disabled }) {
  function setField(index, field, value) {
    onChange(variants.map((variant, row) => row === index ? { ...variant, [field]: value } : variant));
  }

  return <fieldset className="product-variants-fields" disabled={disabled}>
    <legend>Presentaciones del insumo (opcional)</legend>
    <label className="product-variants-toggle">
      <input type="checkbox" checked={enabled} onChange={event => onToggle(event.target.checked)} />
      Este insumo tiene distintas presentaciones
    </label>
    {enabled && <>
      <p>Agrega medidas o formatos. Cada presentación tendrá su propio precio y stock.</p>
      {variants.map((variant, index) => <div className="product-variant-row" key={index}>
        <label>Presentación
          <input value={variant.name} onChange={event => setField(index, 'name', event.target.value)}
            maxLength={60} placeholder="1 kg" required />
        </label>
        <label>Precio (CLP)
          <input type="number" value={variant.price} onChange={event => setField(index, 'price', event.target.value)}
            min="1" step="1" required />
        </label>
        <label>Stock
          <input type="number" value={variant.stock} onChange={event => setField(index, 'stock', event.target.value)}
            min="0" step="1" required />
        </label>
        <button type="button" className="product-variant-remove" onClick={() => onChange(variants.filter((_, row) => row !== index))}
          aria-label={`Eliminar presentación ${variant.name || index + 1}`}>Eliminar</button>
      </div>)}
      <button type="button" className="product-variant-add" onClick={() => onChange([...variants, emptyVariant()])}
        disabled={variants.length >= 20}>Agregar presentación</button>
      {!variants.length && <p role="alert">Agrega al menos una presentación o desactiva esta opción.</p>}
    </>}
  </fieldset>;
}
