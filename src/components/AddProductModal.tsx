import { useState, useMemo } from 'react'
import { Modal, ModalHeader, ModalBody, ModalFooter } from './Modal'
import { useCatalogStore } from '../store/catalogStore'
import { useRoomProductsStore } from '../store/roomProductsStore'

interface Props {
  stayId: string
  isOpen: boolean
  onClose: () => void
}

export function AddProductModal({ stayId, isOpen, onClose }: Props) {
  const { items: catalog, addItem: addToCatalog } = useCatalogStore()
  const { addProduct } = useRoomProductsStore()

  const [search, setSearch]       = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [customName, setCustomName] = useState('')
  const [price, setPrice]         = useState('')
  const [quantity, setQuantity]   = useState('1')
  const [saveToCatalog, setSaveToCatalog] = useState(false)

  const filtered = useMemo(
    () => catalog.filter((i) => i.name.toLowerCase().includes(search.toLowerCase())),
    [catalog, search],
  )

  const selectedItem = catalog.find((i) => i.id === selectedId)

  function handleSelectItem(id: string) {
    const item = catalog.find((i) => i.id === id)
    if (!item) return
    setSelectedId(id)
    setCustomName(item.name)
    setPrice(String(item.defaultPrice))
  }

  function handleSubmit() {
    const name = customName.trim()
    const priceNum = parseFloat(price)
    const qtyNum   = parseInt(quantity, 10)
    if (!name || isNaN(priceNum) || priceNum <= 0 || isNaN(qtyNum) || qtyNum < 1) return

    if (saveToCatalog && !selectedId) {
      addToCatalog(name, priceNum)
    }

    addProduct(stayId, { name, price: priceNum, quantity: qtyNum })
    handleClose()
  }

  function handleClose() {
    setSearch('')
    setSelectedId(null)
    setCustomName('')
    setPrice('')
    setQuantity('1')
    setSaveToCatalog(false)
    onClose()
  }

  const subtotal = (parseFloat(price) || 0) * (parseInt(quantity, 10) || 0)
  const canSubmit = customName.trim() && parseFloat(price) > 0 && parseInt(quantity, 10) >= 1

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="sm">
      <ModalHeader>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800 }}>
          🛒 Agregar Consumo
        </div>
        <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: 4 }}>
          Selecciona del catálogo o escribe uno nuevo
        </div>
      </ModalHeader>

      <ModalBody>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Catalog search */}
          <div>
            <div className="product-section-label">Catálogo del hotel</div>
            <div style={{ position: 'relative', marginBottom: 8 }}>
              <i className="fas fa-search" style={{
                position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-muted)', fontSize: 12,
              }} />
              <input
                className="modal-input"
                style={{ paddingLeft: 30 }}
                placeholder="Buscar producto..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="catalog-grid">
              {filtered.length === 0 && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '8px 0' }}>
                  Sin resultados
                </div>
              )}
              {filtered.map((item) => (
                <button
                  key={item.id}
                  className={`catalog-chip ${selectedId === item.id ? 'selected' : ''}`}
                  onClick={() => handleSelectItem(item.id)}
                  type="button"
                >
                  <span className="catalog-chip-name">{item.name}</span>
                  <span className="catalog-chip-price">S/ {item.defaultPrice}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
            <div className="product-section-label">Detalle del consumo</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label className="product-label">Nombre del producto</label>
                <input
                  className="modal-input"
                  placeholder="ej. Hamburguesa, Vino, Agua..."
                  value={customName}
                  onChange={(e) => { setCustomName(e.target.value); setSelectedId(null) }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="product-label">Precio unitario (S/)</label>
                  <input
                    className="modal-input"
                    type="number"
                    min="0"
                    step="0.50"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
                <div>
                  <label className="product-label">Cantidad</label>
                  <input
                    className="modal-input"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
              </div>

              {/* Subtotal preview */}
              {subtotal > 0 && (
                <div className="product-subtotal-preview">
                  <span>Subtotal:</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-available)' }}>S/ {subtotal.toFixed(2)}</span>
                </div>
              )}

              {/* Save to catalog checkbox — only when it's a new product */}
              {!selectedItem && customName.trim() && (
                <label className="product-save-label">
                  <input
                    type="checkbox"
                    checked={saveToCatalog}
                    onChange={(e) => setSaveToCatalog(e.target.checked)}
                    style={{ marginRight: 6 }}
                  />
                  Guardar en catálogo del hotel
                </label>
              )}
            </div>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <button className="modal-btn modal-btn-cancel" onClick={handleClose}>
          Cancelar
        </button>
        <button
          className="modal-btn modal-btn-primary"
          onClick={handleSubmit}
          disabled={!canSubmit}
        >
          <i className="fas fa-plus" style={{ marginRight: 6 }} />
          Agregar consumo
        </button>
      </ModalFooter>
    </Modal>
  )
}
