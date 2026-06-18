import React, { useState } from 'react'
import { X, MapPin, CreditCard, QrCode, Receipt } from 'lucide-react'
import '../styles/CheckoutModal.css'

interface CheckoutModalProps {
  isOpen: boolean
  onClose: () => void
  totals: { subtotal: number; discount: number; shipping: number; total: number }
  onSuccess: () => void
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  totals,
  onSuccess
}) => {
  const [step, setStep] = useState<'info' | 'payment'>('info')
  const [method, setMethod] = useState<'pix' | 'card' | 'boleto'>('pix')
  const [loading, setLoading] = useState(false)

  // Form inputs
  const [form, setForm] = useState({
    nome: '',
    email: '',
    cep: '',
    endereco: '',
    cidade: '',
    cartao: '',
    validade: '',
    cvv: ''
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nome || !form.email || !form.endereco) {
      alert('Por favor, preencha as informações obrigatórias.')
      return
    }
    setStep('payment')
  }

  const handleSubmit = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      onSuccess()
    }, 2000)
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content checkout-modal" onClick={(e) => e.stopPropagation()}>
        <button className="btn-close-modal" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="checkout-header">
          Finalizar Compra - Total: R$ {totals.total.toFixed(2)}
        </div>

        {step === 'info' ? (
          <form onSubmit={handleNext}>
            <div className="checkout-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 'bold', fontSize: '15px' }}>
                <MapPin size={18} />
                Endereço de Entrega
              </div>

              <div className="form-group">
                <label>Nome Completo *</label>
                <input
                  type="text"
                  name="nome"
                  required
                  className="form-input"
                  placeholder="Ex: João Silva"
                  value={form.nome}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>E-mail *</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="form-input"
                  placeholder="joao@exemplo.com"
                  value={form.email}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>CEP *</label>
                  <input
                    type="text"
                    name="cep"
                    required
                    className="form-input"
                    placeholder="00000-000"
                    value={form.cep}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Cidade / Estado *</label>
                  <input
                    type="text"
                    name="cidade"
                    required
                    className="form-input"
                    placeholder="São Paulo - SP"
                    value={form.cidade}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Endereço Completo (Rua, Número, Bairro, Ap) *</label>
                <input
                  type="text"
                  name="endereco"
                  required
                  className="form-input"
                  placeholder="Av. Paulista, 1000 - Apto 51"
                  value={form.endereco}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="checkout-footer">
              <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn-primary">Continuar para o Pagamento</button>
            </div>
          </form>
        ) : (
          <div className="checkout-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 'bold', fontSize: '15px' }}>
              <CreditCard size={18} />
              Forma de Pagamento
            </div>

            <div className="payment-methods">
              <div className={`payment-method-card ${method === 'pix' ? 'active' : ''}`} onClick={() => setMethod('pix')}>
                <QrCode className="payment-method-icon" />
                <span className="payment-method-name">PIX</span>
              </div>
              <div className={`payment-method-card ${method === 'card' ? 'active' : ''}`} onClick={() => setMethod('card')}>
                <CreditCard className="payment-method-icon" />
                <span className="payment-method-name">Cartão</span>
              </div>
              <div className={`payment-method-card ${method === 'boleto' ? 'active' : ''}`} onClick={() => setMethod('boleto')}>
                <Receipt className="payment-method-icon" />
                <span className="payment-method-name">Boleto</span>
              </div>
            </div>

            {/* Pix payment screen */}
            {method === 'pix' && (
              <div className="pix-qrcode-area">
                <p style={{ fontSize: '13px', fontWeight: 'bold' }}>Pague via PIX com QR Code ou Copie o Código</p>
                <div className="pix-qr-mock">
                  <span style={{ fontSize: '72px' }}>📱</span>
                </div>
                <div style={{ width: '100%' }}>
                  <input
                    type="text"
                    readOnly
                    className="form-input"
                    value="00020101021226850014br.gov.bcb.pix2563qrcode.ollieshop.pagamentos.com.br5802BR5913OllieShopLTDA6009SaoPaulo62070503***6304"
                    style={{ fontSize: '11px', textAlign: 'center', backgroundColor: 'var(--bg-tertiary)', borderStyle: 'dashed' }}
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ width: '100%', padding: '10px', fontSize: '12px', marginTop: '10px' }}
                    onClick={() => {
                      navigator.clipboard.writeText("00020101021226850014br.gov.bcb.pix2563qrcode.ollieshop.pagamentos.com.br5802BR5913OllieShopLTDA6009SaoPaulo62070503***6304")
                      alert('Código PIX copiado!')
                    }}
                  >
                    Copiar Código PIX
                  </button>
                </div>
              </div>
            )}

            {/* Card payment screen */}
            {method === 'card' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label>Número do Cartão</label>
                  <input
                    type="text"
                    name="cartao"
                    placeholder="4444 5555 6666 7777"
                    className="form-input"
                    value={form.cartao}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Validade</label>
                    <input
                      type="text"
                      name="validade"
                      placeholder="MM/AA"
                      className="form-input"
                      value={form.validade}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV (Código de Segurança)</label>
                    <input
                      type="text"
                      name="cvv"
                      placeholder="123"
                      className="form-input"
                      value={form.cvv}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Ticket payment screen */}
            {method === 'boleto' && (
              <div className="pix-qrcode-area">
                <Receipt size={40} style={{ color: 'var(--text-secondary)' }} />
                <p style={{ fontSize: '14px', fontWeight: 'bold' }}>Boleto Bancário</p>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  O boleto será gerado após a confirmação. O prazo de vencimento é de 3 dias úteis e a compensação pode levar até 48 horas úteis.
                </p>
              </div>
            )}

            <div className="checkout-footer" style={{ borderTop: '1px solid var(--border)' }}>
              <button type="button" className="btn-secondary" onClick={() => setStep('info')}>Voltar</button>
              <button type="button" className="btn-primary" disabled={loading} onClick={handleSubmit}>
                {loading ? 'Processando...' : `Confirmar Pagamento - R$ ${totals.total.toFixed(2)}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CheckoutModal
