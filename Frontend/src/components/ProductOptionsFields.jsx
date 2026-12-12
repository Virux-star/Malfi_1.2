export const optionsFromText = value => value.split('\n').map(option => option.trim()).filter(Boolean);

export default function ProductOptionsFields({ colors, aromas, sandColors, onChange, disabled }) {
  return <fieldset className="product-options-fields" disabled={disabled}>
    <legend>Opciones del producto</legend>
    <p>Escribe una opción por línea, hasta 20. Deja el campo vacío cuando no corresponda. Los colores y aromas comparten el precio y stock del producto; las presentaciones de insumos se configuran aparte.</p>
    <label>Colores disponibles
      <textarea name="colors" value={colors} onChange={onChange} rows={3} maxLength={1220} placeholder={'Blanco\nBeige\nTerracota'} />
    </label>
    <label>Color de vela arena
      <textarea name="sandColors" value={sandColors} onChange={onChange} rows={3} maxLength={1220} placeholder={'Blanco\nRosa\nCeleste'} />
    </label>
    <label>Aromas disponibles
      <textarea name="aromas" value={aromas} onChange={onChange} rows={3} maxLength={1220} placeholder={'Vainilla\nLavanda\nSin aroma'} />
    </label>
  </fieldset>;
}
