import { useRoomProductsStore } from '../store/roomProductsStore'

interface Props {
  stayId: string
  roomTotal?: number           // costo de la habitación (para mostrar desglose total)
  readOnly?: boolean           // en checkout no se puede eliminar
}

export function RoomProductsList({ stayId, roomTotal, readOnly = false }: Props) {
  const { getProducts, removeProduct, getTotal } = useRoomProductsStore()
  const products = getProducts(stayId)
  const consumosTotal = getTotal(stayId)
  const grandTotal = roomTotal !== undefined ? roomTotal + consumosTotal : null

  if (products.length === 0) {
    return (
      <div className="no-products-msg">
        <i className="fas fa-utensils" style={{ marginRight: 6, opacity: 0.4 }} />
        Sin consumos registrados
      </div>
    )
  }

  return (
    <div className="products-list">
      {products.map((p) => (
        <div key={p.id} className="product-item">
          <div className="product-item-info">
            <span className="product-item-name">{p.name}</span>
            <span className="product-item-qty">x{p.quantity}</span>
          </div>
          <div className="product-item-right">
            <span className="product-item-subtotal">S/ {(p.price * p.quantity).toFixed(2)}</span>
            {!readOnly && (
              <button
                className="product-item-remove"
                onClick={() => removeProduct(stayId, p.id)}
                title="Eliminar consumo"
              >
                <i className="fas fa-xmark" />
              </button>
            )}
          </div>
        </div>
      ))}

      {/* Totals */}
      <div className="product-totals">
        <div className="product-total-row consumos">
          <span>Consumos</span>
          <span>S/ {consumosTotal.toFixed(2)}</span>
        </div>
        {grandTotal !== null && (
          <>
            <div className="product-total-row room">
              <span>Habitación</span>
              <span>S/ {roomTotal!.toFixed(2)}</span>
            </div>
            <div className="product-total-row grand">
              <span>Total general</span>
              <span>S/ {grandTotal.toFixed(2)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
