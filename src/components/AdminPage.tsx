import React, { useState } from 'react'
import { ShieldCheck, Package, Upload, Trash2, Plus, X, Pencil } from 'lucide-react'
import type { Product, Category, Banner } from '../types'
import '../styles/AdminPage.css'

interface AdminPageProps {
  products: Product[]
  categories: Category[]
  banners: Banner[]
  onAddProduct: (p: Omit<Product, 'id' | 'rating' | 'ratingCount' | 'salesCount'>) => Promise<boolean>
  onEditProduct: (id: string, p: Omit<Product, 'id' | 'rating' | 'ratingCount' | 'salesCount'>) => Promise<boolean>
  onDeleteProduct: (id: string) => Promise<boolean>
  onAddBanner: (b: Omit<Banner, 'id'>) => Promise<boolean>
  onDeleteBanner: (id: string) => Promise<boolean>
  onBack: () => void
}

// ─── Tipo do formulário de produto ───────────────────────────────────────────
type ProdFormState = {
  name: string
  brand: string
  category: string
  customCategory: string
  price: string
  originalPrice: string
  description: string
  stock: string
  inStock: boolean
  stockLocation: 'brasil' | 'internacional' | 'ambos'
  freeShipping: boolean
  freeShippingMinValue: string
  featured: boolean
  flashDeal: boolean
}

const EMPTY_FORM: ProdFormState = {
  name: '',
  brand: '',
  category: '',
  customCategory: '',
  price: '',
  originalPrice: '',
  description: '',
  stock: '10',
  inStock: true,
  stockLocation: 'brasil',
  freeShipping: false,
  freeShippingMinValue: '',
  featured: false,
  flashDeal: false,
}

// ─── Componente Principal ─────────────────────────────────────────────────────
const AdminPage: React.FC<AdminPageProps> = ({
  products,
  categories,
  banners,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onAddBanner,
  onDeleteBanner,
  onBack
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'banners'>('products')

  // Product form state
  const [prodForm, setProdForm] = useState<ProdFormState>(EMPTY_FORM)
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([])
  const [currentSpec, setCurrentSpec] = useState({ key: '', value: '' })
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [productSearch, setProductSearch] = useState('')

  // Edit modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Banner state
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    link: '#sales',
    order: '1'
  })
  const [bannerDesktopImg, setBannerDesktopImg] = useState('')
  const [bannerMobileImg, setBannerMobileImg] = useState('')

  // ─── Form handlers ───────────────────────────────────────────────────────────
  const handleProdChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setProdForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleProdToggle = (field: keyof ProdFormState) => {
    setProdForm(prev => ({ ...prev, [field]: !prev[field] }))
  }

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBannerForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  // ─── Image upload com compressão automática via Canvas ────────────────────
  // Redimensiona para max 900px e comprime a JPEG 80% — necessário para
  // manter o payload do JSON pequeno quando há múltiplas imagens.
  const compressAndAddImage = (file: File) => {
    if (!file.type.startsWith('image/')) return

    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => {
        const MAX_SIDE = 900
        let { width, height } = img

        // Redimensiona proporcionalmente se necessário
        if (width > MAX_SIDE || height > MAX_SIDE) {
          if (width > height) {
            height = Math.round((height / width) * MAX_SIDE)
            width = MAX_SIDE
          } else {
            width = Math.round((width / height) * MAX_SIDE)
            height = MAX_SIDE
          }
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0, width, height)

        // Comprime como JPEG a 80% de qualidade (~4–10× menor que o original)
        const compressed = canvas.toDataURL('image/jpeg', 0.80)
        setUploadedImages(prev => [...prev, compressed])
      }
      img.src = ev.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  const processFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    Array.from(files).forEach(compressAndAddImage)
  }

  const handleProdImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files)
    // Reset para permitir selecionar os mesmos arquivos novamente
    e.target.value = ''
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    processFiles(e.dataTransfer.files)
  }

  const handleBannerDesktopUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => { setBannerDesktopImg(reader.result as string) }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleBannerMobileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => { setBannerMobileImg(reader.result as string) }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  // ─── Specs ───────────────────────────────────────────────────────────────────
  const addSpec = () => {
    if (!currentSpec.key.trim() || !currentSpec.value.trim()) return
    setSpecs(prev => [...prev, { key: currentSpec.key.trim(), value: currentSpec.value.trim() }])
    setCurrentSpec({ key: '', value: '' })
  }

  const removeSpec = (index: number) => {
    setSpecs(prev => prev.filter((_, idx) => idx !== index))
  }

  // ─── Build product payload ────────────────────────────────────────────────
  const buildProductPayload = (form: ProdFormState, images: string[], existingSpecs: { key: string; value: string }[]) => {
    const finalCategory = form.category === 'new' ? form.customCategory : form.category
    const priceNum = parseFloat(form.price)
    const originalPriceNum = form.originalPrice ? parseFloat(form.originalPrice) : priceNum
    const discount = originalPriceNum > priceNum
      ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100)
      : 0

    const specRecord: Record<string, string> = {}
    existingSpecs.forEach(s => { specRecord[s.key] = s.value })
    specRecord['Marca'] = form.brand

    const freeShippingMinVal = form.freeShipping && form.freeShippingMinValue
      ? parseFloat(form.freeShippingMinValue)
      : undefined

    return {
      name: form.name,
      category: finalCategory,
      brand: form.brand,
      images,
      price: priceNum,
      originalPrice: originalPriceNum,
      discountPercentage: discount,
      description: form.description || 'Nenhuma descrição inserida.',
      specifications: specRecord,
      stock: parseInt(form.stock) || 0,
      inStock: form.inStock,
      stockLocation: form.stockLocation,
      freeShipping: form.freeShipping,
      freeShippingMinValue: freeShippingMinVal,
      featured: form.featured,
      flashDeal: form.flashDeal,
    }
  }

  // ─── Submit: Cadastrar produto ────────────────────────────────────────────
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const finalCategory = prodForm.category === 'new' ? prodForm.customCategory : prodForm.category

    if (!prodForm.name || !finalCategory || !prodForm.brand || !prodForm.price) {
      alert('Por favor, preencha todos os campos obrigatórios.')
      return
    }
    if (uploadedImages.length === 0) {
      alert('Por favor, faça upload de pelo menos uma imagem.')
      return
    }

    const payload = buildProductPayload(prodForm, uploadedImages, specs)
    const success = await onAddProduct(payload)

    if (success) {
      setProdForm(EMPTY_FORM)
      setSpecs([])
      setUploadedImages([])
    }
  }

  // ─── Abrir modal de edição ────────────────────────────────────────────────
  const openEditModal = (product: Product) => {
    setEditingProduct(product)
    const existingSpecs = Object.entries(product.specifications)
      .filter(([k]) => k !== 'Marca')
      .map(([key, value]) => ({ key, value }))

    setProdForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      customCategory: '',
      price: String(product.price),
      originalPrice: String(product.originalPrice),
      description: product.description,
      stock: String(product.stock),
      inStock: product.inStock ?? true,
      stockLocation: product.stockLocation ?? 'brasil',
      freeShipping: product.freeShipping ?? false,
      freeShippingMinValue: product.freeShippingMinValue ? String(product.freeShippingMinValue) : '',
      featured: product.featured,
      flashDeal: product.flashDeal,
    })
    setSpecs(existingSpecs)
    setUploadedImages([...product.images])
  }

  // ─── Submit: Editar produto ───────────────────────────────────────────────
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return

    const finalCategory = prodForm.category === 'new' ? prodForm.customCategory : prodForm.category
    if (!prodForm.name || !finalCategory || !prodForm.brand || !prodForm.price) {
      alert('Por favor, preencha todos os campos obrigatórios.')
      return
    }
    if (uploadedImages.length === 0) {
      alert('Mantenha pelo menos uma imagem no produto.')
      return
    }

    const payload = buildProductPayload(prodForm, uploadedImages, specs)
    const success = await onEditProduct(editingProduct.id, payload)

    if (success) {
      setEditingProduct(null)
      setProdForm(EMPTY_FORM)
      setSpecs([])
      setUploadedImages([])
    }
  }

  const closeEditModal = () => {
    setEditingProduct(null)
    setProdForm(EMPTY_FORM)
    setSpecs([])
    setUploadedImages([])
  }

  // ─── Banner submit ────────────────────────────────────────────────────────
  const handleBannerSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bannerForm.title || !bannerDesktopImg) {
      alert('Por favor, preencha o título e faça upload do banner para desktop.')
      return
    }

    const success = await onAddBanner({
      title: bannerForm.title,
      subtitle: bannerForm.subtitle,
      image: bannerDesktopImg,
      mobileImage: bannerMobileImg || bannerDesktopImg,
      link: bannerForm.link
    })

    if (success) {
      setBannerForm({ title: '', subtitle: '', link: '#sales', order: '1' })
      setBannerDesktopImg('')
      setBannerMobileImg('')
    }
  }

  const filteredTableProducts = products.filter(p => {
    const q = productSearch.toLowerCase()
    return p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
  })

  // ─── Formulário reutilizável (cadastro + edição) ──────────────────────────
  const renderProductForm = (isEdit: boolean) => (
    <form onSubmit={isEdit ? handleEditSubmit : handleProductSubmit} className="admin-form">
      {/* Nome / Marca / Categoria */}
      <div className="admin-form-row-3">
        <div className="form-group">
          <label>Nome do Produto *</label>
          <input
            type="text"
            name="name"
            required
            className="form-input"
            placeholder="Ex: iPhone 15 Pro Max"
            value={prodForm.name}
            onChange={handleProdChange}
          />
        </div>
        <div className="form-group">
          <label>Marca / Fabricante *</label>
          <input
            type="text"
            name="brand"
            required
            className="form-input"
            placeholder="Ex: Apple"
            value={prodForm.brand}
            onChange={handleProdChange}
          />
        </div>
        <div className="form-group">
          <label>Categoria *</label>
          <select
            name="category"
            required
            className="form-input"
            value={prodForm.category}
            onChange={handleProdChange}
          >
            <option value="">Selecione...</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
            <option value="new">+ Criar Nova Categoria</option>
          </select>
        </div>
      </div>

      {prodForm.category === 'new' && (
        <div className="form-group" style={{ animation: 'toastSlideIn 0.2s forwards' }}>
          <label>Nome da Nova Categoria *</label>
          <input
            type="text"
            name="customCategory"
            required
            className="form-input"
            placeholder="Ex: Acessórios Gamer"
            value={prodForm.customCategory}
            onChange={handleProdChange}
          />
        </div>
      )}

      {/* Preços */}
      <div className="admin-form-row-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="form-group">
          <label>Preço de Venda (R$) *</label>
          <input
            type="number"
            step="0.01"
            min="0"
            name="price"
            required
            className="form-input"
            placeholder="Ex: 5499.00"
            value={prodForm.price}
            onChange={handleProdChange}
          />
        </div>
        <div className="form-group">
          <label>Preço Original / Sem Desconto (R$) <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>(Opcional)</span></label>
          <input
            type="number"
            step="0.01"
            min="0"
            name="originalPrice"
            className="form-input"
            placeholder="Ex: 6499.00"
            value={prodForm.originalPrice}
            onChange={handleProdChange}
          />
        </div>
      </div>

      {/* Descrição */}
      <div className="form-group">
        <label>Descrição do Produto</label>
        <textarea
          name="description"
          className="form-input"
          rows={3}
          placeholder="Descrição comercial e detalhada do produto..."
          value={prodForm.description}
          onChange={handleProdChange}
        />
      </div>

      {/* ── Estoque & Disponibilidade ── */}
      <div className="admin-section-divider">
        <span>Estoque &amp; Disponibilidade</span>
      </div>

      <div className="admin-form-row-3">
        {/* Quantidade em estoque */}
        <div className="form-group">
          <label>Quantidade em Estoque</label>
          <input
            type="number"
            name="stock"
            min="0"
            className="form-input"
            placeholder="Ex: 50"
            value={prodForm.stock}
            onChange={handleProdChange}
          />
        </div>

        {/* Localização */}
        <div className="form-group">
          <label>Origem do Estoque</label>
          <select
            name="stockLocation"
            className="form-input"
            value={prodForm.stockLocation}
            onChange={handleProdChange}
          >
            <option value="brasil">🇧🇷 Estoque Brasil</option>
            <option value="internacional">🌍 Envio Internacional</option>
            <option value="ambos">🇧🇷🌍 Brasil + Internacional</option>
          </select>
        </div>

        {/* Disponível? */}
        <div className="form-group">
          <label>Disponível para Compra?</label>
          <div className="toggle-row">
            <button
              type="button"
              className={`toggle-btn ${prodForm.inStock ? 'active-success' : ''}`}
              onClick={() => setProdForm(prev => ({ ...prev, inStock: true }))}
            >
              ✓ Disponível
            </button>
            <button
              type="button"
              className={`toggle-btn ${!prodForm.inStock ? 'active-danger' : ''}`}
              onClick={() => setProdForm(prev => ({ ...prev, inStock: false }))}
            >
              ✕ Indisponível
            </button>
          </div>
        </div>
      </div>

      {/* ── Frete ── */}
      <div className="admin-section-divider">
        <span>Frete</span>
      </div>

      <div className="admin-form-row-3">
        <div className="form-group">
          <label>Frete Grátis?</label>
          <div className="toggle-row">
            <button
              type="button"
              className={`toggle-btn ${prodForm.freeShipping ? 'active-success' : ''}`}
              onClick={() => setProdForm(prev => ({ ...prev, freeShipping: true }))}
            >
              ✓ Grátis
            </button>
            <button
              type="button"
              className={`toggle-btn ${!prodForm.freeShipping ? 'active-danger' : ''}`}
              onClick={() => setProdForm(prev => ({ ...prev, freeShipping: false }))}
            >
              ✕ Não
            </button>
          </div>
        </div>

        {prodForm.freeShipping && (
          <div className="form-group" style={{ animation: 'toastSlideIn 0.2s forwards' }}>
            <label>Frete grátis a partir de (R$) <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>(deixe vazio = sempre grátis)</span></label>
            <input
              type="number"
              step="0.01"
              min="0"
              name="freeShippingMinValue"
              className="form-input"
              placeholder="Ex: 150.00"
              value={prodForm.freeShippingMinValue}
              onChange={handleProdChange}
            />
          </div>
        )}
      </div>

      {/* ── Destaques ── */}
      <div className="admin-section-divider">
        <span>Destaques</span>
      </div>

      <div className="admin-form-row-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="form-group">
          <label>Produto em Destaque?</label>
          <div className="toggle-row">
            <button type="button" className={`toggle-btn ${prodForm.featured ? 'active-primary' : ''}`} onClick={() => handleProdToggle('featured')}>
              ⭐ Sim
            </button>
            <button type="button" className={`toggle-btn ${!prodForm.featured ? 'active-muted' : ''}`} onClick={() => handleProdToggle('featured')}>
              Não
            </button>
          </div>
        </div>
        <div className="form-group">
          <label>Oferta Relâmpago (Flash Deal)?</label>
          <div className="toggle-row">
            <button type="button" className={`toggle-btn ${prodForm.flashDeal ? 'active-primary' : ''}`} onClick={() => handleProdToggle('flashDeal')}>
              ⚡ Sim
            </button>
            <button type="button" className={`toggle-btn ${!prodForm.flashDeal ? 'active-muted' : ''}`} onClick={() => handleProdToggle('flashDeal')}>
              Não
            </button>
          </div>
        </div>
      </div>

      {/* Especificações */}
      <div className="admin-section-divider">
        <span>Especificações Técnicas</span>
      </div>

      <div className="form-group">
        <div className="specs-builder-row">
          <input
            type="text"
            className="form-input"
            placeholder="Chave (Ex: Processador, Resolução)"
            value={currentSpec.key}
            onChange={(e) => setCurrentSpec(prev => ({ ...prev, key: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSpec())}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Valor (Ex: M3 Max, 4K Ultra HD)"
            value={currentSpec.value}
            onChange={(e) => setCurrentSpec(prev => ({ ...prev, value: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSpec())}
          />
          <button type="button" className="btn-secondary" style={{ padding: '12px' }} onClick={addSpec}>
            <Plus size={18} />
          </button>
        </div>

        {specs.length > 0 && (
          <div style={{ marginTop: '8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
            <table className="specs-table">
              <tbody>
                {specs.map((s, idx) => (
                  <tr key={idx}>
                    <td>{s.key}</td>
                    <td>{s.value}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn-remove-item" onClick={() => removeSpec(idx)}>
                        <X size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload de imagens */}
      <div className="admin-section-divider">
        <span>Fotos do Produto</span>
      </div>

      <div className="form-group">
        <div
          className={`upload-zone ${isDragging ? 'dragging' : ''}`}
          onClick={() => document.getElementById(isEdit ? 'prod-images-uploader-edit' : 'prod-images-uploader')?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload size={28} color="var(--primary)" />
          <span style={{ fontWeight: 'bold' }}>Arraste ou Clique para Adicionar Imagens</span>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Suporta múltiplas imagens — PNG, JPG, WEBP
          </span>
          <input
            type="file"
            id={isEdit ? 'prod-images-uploader-edit' : 'prod-images-uploader'}
            multiple
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleProdImagesUpload}
          />
        </div>

        {uploadedImages.length > 0 && (
          <div className="upload-previews">
            {uploadedImages.map((img, idx) => (
              <div key={idx} className="upload-preview-card">
                {idx === 0 && <div className="upload-preview-badge">Principal</div>}
                <img src={img} className="upload-preview-img" alt={`Foto ${idx + 1}`} />
                <button
                  type="button"
                  className="btn-remove-preview"
                  onClick={() => setUploadedImages(prev => prev.filter((_, i) => i !== idx))}
                >✖</button>
              </div>
            ))}
          </div>
        )}
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
          A primeira imagem será usada como foto principal do produto.
        </p>
      </div>

      {/* Ações do formulário */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
        {isEdit && (
          <button type="button" className="btn-secondary" style={{ padding: '14px 28px' }} onClick={closeEditModal}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn-primary" style={{ padding: '14px 40px' }}>
          {isEdit ? '💾 Salvar Alterações' : 'Cadastrar Produto'}
        </button>
      </div>
    </form>
  )

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={20} color="var(--primary)" />
          <span>Painel Admin</span>
        </h3>
        <div className="admin-nav-list">
          <button
            className={`admin-nav-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={18} />
            <span>Produtos</span>
          </button>
          <button
            className={`admin-nav-btn ${activeTab === 'banners' ? 'active' : ''}`}
            onClick={() => setActiveTab('banners')}
          >
            <Upload size={18} />
            <span>Banners Carrossel</span>
          </button>
          <button
            className="admin-nav-btn"
            style={{ marginTop: '24px', color: 'var(--primary)', borderColor: 'var(--primary)', borderStyle: 'solid' }}
            onClick={onBack}
          >
            Voltar ao Site
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        {activeTab === 'products' ? (
          <div>
            <div className="admin-header-row">
              <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Gerenciamento de Produtos</h2>
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Total: {products.length} itens</span>
            </div>

            {/* Modal de Edição */}
            {editingProduct && (
              <div className="edit-modal-overlay" onClick={(e) => e.target === e.currentTarget && closeEditModal()}>
                <div className="edit-modal">
                  <div className="edit-modal-header">
                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>
                      <Pencil size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                      Editando: {editingProduct.name}
                    </h3>
                    <button className="btn-remove-item" onClick={closeEditModal}>
                      <X size={20} />
                    </button>
                  </div>
                  <div className="edit-modal-body">
                    {renderProductForm(true)}
                  </div>
                </div>
              </div>
            )}

            {/* Formulário de Cadastro */}
            <div className="admin-card">
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Cadastrar Novo Produto</h3>
              {renderProductForm(false)}
            </div>

            {/* Tabela de produtos */}
            <div className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Lista de Produtos</h3>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Buscar nesta tabela..."
                  style={{ maxWidth: '280px', padding: '8px 16px' }}
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                />
              </div>

              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Foto</th>
                      <th>Produto</th>
                      <th>Marca</th>
                      <th>Preço</th>
                      <th>Estoque</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTableProducts.map(p => (
                      <tr key={p.id}>
                        <td>
                          <img src={p.images[0]} className="admin-table-img" alt="" />
                        </td>
                        <td>
                          <div style={{ fontWeight: 'bold' }}>{p.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{p.category}</div>
                        </td>
                        <td>{p.brand}</td>
                        <td style={{ fontWeight: 'bold' }}>R$ {p.price.toFixed(2)}</td>
                        <td>
                          <div style={{ fontSize: '13px' }}>{p.stock} un.</div>
                          {p.stockLocation && (
                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                              {p.stockLocation === 'brasil' ? '🇧🇷 BR' : p.stockLocation === 'internacional' ? '🌍 INT' : '🇧🇷🌍 Ambos'}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className={`status-badge ${p.inStock !== false ? 'badge-success' : 'badge-danger'}`}>
                            {p.inStock !== false ? 'Disponível' : 'Indisponível'}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn-remove-item"
                              style={{ color: 'var(--primary)', padding: '6px' }}
                              title="Editar produto"
                              onClick={() => openEditModal(p)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              className="btn-remove-item"
                              style={{ color: 'var(--danger)', padding: '6px' }}
                              title="Excluir produto"
                              onClick={() => {
                                if (confirm(`Excluir o produto "${p.name}"?`)) {
                                  onDeleteProduct(p.id)
                                }
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="admin-header-row">
              <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Gerenciamento de Banners</h2>
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Total: {banners.length} banners ativos</span>
            </div>

            <div className="admin-card">
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Adicionar Novo Banner</h3>
              <form onSubmit={handleBannerSubmit} className="admin-form">
                <div className="admin-form-row-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
                  <div className="form-group">
                    <label>Título do Banner *</label>
                    <input
                      type="text"
                      name="title"
                      required
                      className="form-input"
                      placeholder="Ex: Especial de Inverno / Dia das Mães"
                      value={bannerForm.title}
                      onChange={handleBannerChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Link de Destino</label>
                    <input
                      type="text"
                      name="link"
                      className="form-input"
                      value={bannerForm.link}
                      onChange={handleBannerChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Subtítulo do Banner</label>
                  <input
                    type="text"
                    name="subtitle"
                    className="form-input"
                    placeholder="Ex: Descontos de até 30% em toda a linha gamer"
                    value={bannerForm.subtitle}
                    onChange={handleBannerChange}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Foto Banner Desktop (Largo) *</label>
                    <div className="upload-zone" onClick={() => document.getElementById('banner-desktop-uploader')?.click()}>
                      <Upload size={24} color="var(--primary)" />
                      <span style={{ fontWeight: 'bold', fontSize: '13px' }}>Carregar Banner Desktop</span>
                      <input
                        type="file"
                        id="banner-desktop-uploader"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleBannerDesktopUpload}
                      />
                    </div>
                    {bannerDesktopImg && (
                      <div className="upload-preview-card" style={{ width: '100%', height: '100px', marginTop: '10px' }}>
                        <img src={bannerDesktopImg} className="upload-preview-img" alt="Desktop Preview" />
                        <button type="button" className="btn-remove-preview" onClick={() => setBannerDesktopImg('')}>✖</button>
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Foto Banner Mobile (Vertical) <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>(Opcional)</span></label>
                    <div className="upload-zone" onClick={() => document.getElementById('banner-mobile-uploader')?.click()}>
                      <Upload size={24} color="var(--primary)" />
                      <span style={{ fontWeight: 'bold', fontSize: '13px' }}>Carregar Banner Mobile</span>
                      <input
                        type="file"
                        id="banner-mobile-uploader"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleBannerMobileUpload}
                      />
                    </div>
                    {bannerMobileImg && (
                      <div className="upload-preview-card" style={{ width: '80px', height: '100px', marginTop: '10px', marginInline: 'auto' }}>
                        <img src={bannerMobileImg} className="upload-preview-img" alt="Mobile Preview" />
                        <button type="button" className="btn-remove-preview" onClick={() => setBannerMobileImg('')}>✖</button>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '12px 36px' }}>
                    Salvar Banner
                  </button>
                </div>
              </form>
            </div>

            <div className="admin-card">
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Banners Cadastrados</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                {banners.map((b, idx) => (
                  <div key={b.id} className="product-card" style={{ height: 'auto', border: '1px solid var(--border)' }}>
                    <div style={{ aspectRatio: '2.5/1', position: 'relative', overflow: 'hidden', backgroundColor: 'var(--bg-primary)' }}>
                      <img src={b.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                    </div>
                    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 'bold' }}>Ordem: {idx + 1}</div>
                      <h4 style={{ fontSize: '14px', fontWeight: 'bold' }}>{b.title}</h4>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{b.subtitle}</p>
                      <button
                        className="btn-secondary"
                        style={{ color: 'var(--danger)', borderColor: 'var(--danger)', padding: '6px', fontSize: '12px', marginTop: '8px' }}
                        onClick={() => {
                          if (confirm(`Excluir o banner ${b.title}?`)) {
                            onDeleteBanner(b.id)
                          }
                        }}
                      >
                        Remover Banner
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default AdminPage
