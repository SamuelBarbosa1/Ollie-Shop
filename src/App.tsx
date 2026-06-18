import { useState, useEffect } from 'react'
import {
  ShoppingCart,
  Package,
  Check,
  X,
  CreditCard,
  QrCode,
  Receipt,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import confetti from 'canvas-confetti'

// Shared types
import type { Product, Category, Banner, CartItem, UserProfile, Toast } from './types'

// Component Imports
import Header from './components/Header'
import HeroCarousel from './components/HeroCarousel'
import CategoryNav from './components/CategoryNav'
import FlashSales from './components/FlashSales'
import ProductCard from './components/ProductCard'
import FiltersSidebar from './components/FiltersSidebar'
import CartSidebar from './components/CartSidebar'
import ProductDetailsModal from './components/ProductDetailsModal'
import WishlistModal from './components/WishlistModal'
import CheckoutModal from './components/CheckoutModal'
import AuthPage from './components/AuthPage'
import AdminPage from './components/AdminPage'

const API_BASE = 'http://localhost:3001'

function App() {
  // Application State
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [apiOnline, setApiOnline] = useState(false)

  // User & Routing State (Native Client-Side Routing)
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('ollie_user')
    return saved ? JSON.parse(saved) : null
  })
  const [currentPath, setCurrentPath] = useState(window.location.pathname)

  // Listen to popstate event (browser navigation back/forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (toPath: string) => {
    window.history.pushState(null, '', toPath)
    setCurrentPath(toPath)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Search, Category and Filter State
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [sortBy, setSortBy] = useState('salesCount') // default: popularity

  // Interactive panels
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('ollie_cart')
    return saved ? JSON.parse(saved) : []
  })
  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = localStorage.getItem('ollie_wishlist')
    return saved ? JSON.parse(saved) : []
  })

  // Modals visibility
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isWishlistOpen, setIsWishlistOpen] = useState(false)
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    const saved = localStorage.getItem('ollie_theme')
    return saved === 'dark'
  })

  // Coupon state
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; type: 'percent' | 'free_shipping' } | null>(null)

  // Toast notifications
  const [toasts, setToasts] = useState<Toast[]>([])

  // Load Theme
  useEffect(() => {
    if (isDarkTheme) {
      document.body.classList.add('dark')
    } else {
      document.body.classList.remove('dark')
    }
    localStorage.setItem('ollie_theme', isDarkTheme ? 'dark' : 'light')
  }, [isDarkTheme])

  // Save Cart & Wishlist in localStorage
  useEffect(() => {
    localStorage.setItem('ollie_cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('ollie_wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  // Fetch Data from JSON-Server or Fallback static db.json
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        // Tentar buscar do json-server
        const prodRes = await fetch(`${API_BASE}/products`)
        if (!prodRes.ok) throw new Error('Falha ao conectar ao servidor local')
        
        const catRes = await fetch(`${API_BASE}/categories`)
        const bannerRes = await fetch(`${API_BASE}/banners`)
        
        const productsData = await prodRes.json()
        const categoriesData = await catRes.json()
        const bannersData = await bannerRes.json()

        setProducts(productsData)
        setCategories(categoriesData)
        setBanners(bannersData)
        setApiOnline(true)
      } catch (err) {
        console.warn('json-server offline. Carregando dados estáticos de fallback...', err)
        // Fallback: buscar o arquivo estático db.json exposto no public
        try {
          const staticRes = await fetch('/db.json')
          const staticData = await staticRes.json()
          setProducts(staticData.products || [])
          setCategories(staticData.categories || [])
          setBanners(staticData.banners || [])
          setApiOnline(false)
        } catch (staticErr) {
          console.error('Falha ao carregar banco de dados estático', staticErr)
          showToast('Erro crítico ao carregar dados dos produtos', 'danger')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Show Toast Helper
  const showToast = (message: string, type: 'success' | 'danger' = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const productsPerPage = 8

  // Admin Actions
  const deleteProduct = async (id: string) => {
    try {
      if (apiOnline) {
        await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' })
      }
      setProducts(prev => prev.filter(p => p.id !== id))
      showToast('Produto excluído com sucesso!', 'success')
      return true
    } catch (err) {
      showToast('Erro ao excluir produto no servidor.', 'danger')
      return false
    }
  }

  const addProduct = async (newProduct: Omit<Product, 'id' | 'rating' | 'ratingCount' | 'salesCount'>) => {
    try {
      const id = `prod-${Date.now()}`
      const seed = newProduct.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
      const fullProduct: Product = {
        ...newProduct,
        id,
        rating: 4.5,
        ratingCount: Math.round(5 + (seed % 100)),
        salesCount: 0
      }

      if (apiOnline) {
        const res = await fetch(`${API_BASE}/products`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fullProduct)
        })
        if (!res.ok) throw new Error()
      }
      
      setProducts(prev => [fullProduct, ...prev])
      // Adicionar categoria se for nova
      if (!categories.some(c => c.id === newProduct.category)) {
        const newCat = { id: newProduct.category, name: newProduct.category, icon: 'Package' }
        if (apiOnline) {
          await fetch(`${API_BASE}/categories`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCat)
          })
        }
        setCategories(prev => [...prev, newCat])
      }
      showToast('Produto cadastrado com sucesso!', 'success')
      return true
    } catch (err) {
      showToast('Erro ao cadastrar produto no servidor.', 'danger')
      return false
    }
  }

  const editProduct = async (id: string, updated: Omit<Product, 'id' | 'rating' | 'ratingCount' | 'salesCount'>) => {
    try {
      const existing = products.find(p => p.id === id)
      if (!existing) throw new Error('Produto não encontrado')
      const fullProduct: Product = {
        ...existing,
        ...updated
      }
      if (apiOnline) {
        const res = await fetch(`${API_BASE}/products/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fullProduct)
        })
        if (!res.ok) throw new Error()
      }
      setProducts(prev => prev.map(p => p.id === id ? fullProduct : p))
      showToast('Produto atualizado com sucesso!', 'success')
      return true
    } catch (err) {
      showToast('Erro ao atualizar produto.', 'danger')
      return false
    }
  }

  const addBanner = async (newBanner: Omit<Banner, 'id'>) => {
    try {
      const id = `banner-${Date.now()}`
      const fullBanner: Banner = { ...newBanner, id }

      if (apiOnline) {
        const res = await fetch(`${API_BASE}/banners`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fullBanner)
        })
        if (!res.ok) throw new Error()
      }

      setBanners(prev => [...prev, fullBanner])
      showToast('Banner adicionado com sucesso!', 'success')
      return true
    } catch (err) {
      showToast('Erro ao salvar banner no servidor.', 'danger')
      return false
    }
  }

  const deleteBanner = async (id: string) => {
    try {
      if (apiOnline) {
        await fetch(`${API_BASE}/banners/${id}`, { method: 'DELETE' })
      }
      setBanners(prev => prev.filter(b => b.id !== id))
      showToast('Banner removido com sucesso!', 'success')
      return true
    } catch (err) {
      showToast('Erro ao remover banner no servidor.', 'danger')
      return false
    }
  }

  // Cart Management
  const addToCart = (product: Product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id)
      if (existing) {
        showToast(`Quantidade de ${product.name} atualizada no carrinho!`)
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      showToast(`${product.name} adicionado ao carrinho!`)
      return [...prev, { product, quantity }]
    })
  }

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta
          return newQty > 0 ? { ...item, quantity: newQty } : null
        }
        return item
      }).filter(Boolean) as CartItem[]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId))
    showToast('Produto removido do carrinho.', 'danger')
  }

  // Wishlist Management
  const toggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(item => item.id === product.id)
      if (exists) {
        showToast('Removido dos favoritos.', 'danger')
        return prev.filter(item => item.id !== product.id)
      } else {
        showToast('Adicionado aos favoritos!')
        return [...prev, product]
      }
    })
  }

  // Coupons
  const applyCoupon = () => {
    const cleanCode = couponCode.trim().toUpperCase()
    if (cleanCode === 'OLLIE10') {
      setAppliedCoupon({ code: 'OLLIE10', discount: 10, type: 'percent' })
      showToast('Cupom OLLIE10 aplicado! 10% de desconto.')
    } else if (cleanCode === 'BLACK20') {
      setAppliedCoupon({ code: 'BLACK20', discount: 20, type: 'percent' })
      showToast('Cupom BLACK20 aplicado! 20% de desconto.')
    } else if (cleanCode === 'FRETEGRATIS') {
      setAppliedCoupon({ code: 'FRETEGRATIS', discount: 15, type: 'free_shipping' })
      showToast('Cupom FRETEGRATIS aplicado! Frete grátis.')
    } else {
      showToast('Cupom inválido ou expirado.', 'danger')
    }
    setCouponCode('')
  }

  // Calculated Pricing
  const getCartTotals = () => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0)
    let discount = 0
    let shipping = subtotal > 150 ? 0 : 19.90

    if (appliedCoupon) {
      if (appliedCoupon.type === 'percent') {
        discount = subtotal * (appliedCoupon.discount / 100)
      } else if (appliedCoupon.type === 'free_shipping') {
        shipping = 0
      }
    }

    const total = Math.max(0, subtotal - discount + shipping)
    return { subtotal, discount, shipping, total }
  }

  // Filter & Sort Logic
  const filteredProducts = products.filter(product => {
    // Category Filter
    if (activeCategory && product.category !== activeCategory) return false

    // Search Query Filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const matchesName = product.name.toLowerCase().includes(query)
      const matchesBrand = product.brand.toLowerCase().includes(query)
      const matchesCategory = product.category.toLowerCase().includes(query)
      if (!matchesName && !matchesBrand && !matchesCategory) return false
    }

    // Price Range Filter
    const min = parseFloat(priceRange.min)
    const max = parseFloat(priceRange.max)
    if (!isNaN(min) && product.price < min) return false
    if (!isNaN(max) && product.price > max) return false

    return true
  })

  // Sort
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'priceAsc') return a.price - b.price
    if (sortBy === 'priceDesc') return b.price - a.price
    if (sortBy === 'rating') return b.rating - a.rating
    return b.salesCount - a.salesCount // salesCount (Mais vendidos)
  })

  // Pagination Calculations
  const indexOfLastProduct = currentPage * productsPerPage
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage
  const currentProducts = sortedProducts.slice(indexOfFirstProduct, indexOfLastProduct)
  const totalPages = Math.ceil(sortedProducts.length / productsPerPage)

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber)
    const element = document.getElementById('catalog-start')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Reset filters
  const resetFilters = () => {
    setPriceRange({ min: '', max: '' })
    setSortBy('salesCount')
    setActiveCategory(null)
    setSearchQuery('')
    setCurrentPage(1)
  }

  try {
    return (
      <>
        {/* Toast Notification Container */}
        <div className="toast-container">
          {toasts.map(t => (
            <div key={t.id} className={`toast ${t.type}`}>
              <span className="toast-icon">
                {t.type === 'success' ? <Check size={18} /> : <X size={18} />}
              </span>
              {t.message}
            </div>
          ))}
        </div>

        {/* App Header */}
        <Header
          user={user}
          cartCount={(cart || []).reduce((acc, item) => acc + item.quantity, 0)}
          wishlistCount={(wishlist || []).length}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenWishlist={() => setIsWishlistOpen(true)}
          onNavigate={(p) => {
            navigate(p === 'home' ? '/' : `/${p}`)
            setSelectedProduct(null)
          }}
          isDarkTheme={isDarkTheme}
          setIsDarkTheme={setIsDarkTheme}
          onLogout={() => {
            setUser(null)
            localStorage.removeItem('ollie_user')
            showToast('Você saiu da sua conta.', 'danger')
          }}
          apiOnline={apiOnline}
        />

        <div className="main-content">
          {currentPath === '/admin' ? (
            <AdminPage
              products={products}
              categories={categories}
              banners={banners}
              onAddProduct={addProduct}
              onEditProduct={editProduct}
              onDeleteProduct={deleteProduct}
              onAddBanner={addBanner}
              onDeleteBanner={deleteBanner}
              onBack={() => navigate('/')}
            />
          ) : currentPath === '/auth' ? (
            <AuthPage
              onLoginSuccess={(userProfile) => {
                setUser(userProfile)
                localStorage.setItem('ollie_user', JSON.stringify(userProfile))
                navigate('/')
                showToast(`Bem-vindo(a) de volta, ${userProfile.name}!`)
              }}
              onBack={() => navigate('/')}
            />
          ) : (
            <>
              {/* Carousel Banner */}
              {banners.length > 0 && (
                <HeroCarousel banners={banners} onScrollToProducts={() => {
                  const element = document.getElementById('catalog-start')
                  if (element) element.scrollIntoView({ behavior: 'smooth' })
                }} />
              )}

              {/* Horizontal Categories */}
              <CategoryNav
                categories={categories}
                activeCategory={activeCategory}
                setActiveCategory={(cat) => {
                  setActiveCategory(cat)
                }}
              />

              {/* Flash Sales Section */}
              <FlashSales
                products={products.filter(p => p.flashDeal)}
                onQuickView={setSelectedProduct}
                onAddToCart={addToCart}
              />

              {/* Catalog Head Marker */}
              <div id="catalog-start"></div>

              {/* E-Commerce Catalog Layout */}
              <div className="catalog-container">
                {/* Left Filters */}
                <FiltersSidebar
                  priceRange={priceRange}
                  setPriceRange={setPriceRange}
                  onReset={resetFilters}
                />

                {/* Products Side Panel */}
                <div className="products-panel">
                  <div className="panel-header">
                    <div className="results-count">
                      {loading ? 'Carregando produtos...' : `Exibindo ${sortedProducts.length} produtos`}
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <select
                        className="sort-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="salesCount">Mais Vendidos (Populares)</option>
                        <option value="priceAsc">Preço: Menor para Maior</option>
                        <option value="priceDesc">Preço: Maior para Menor</option>
                        <option value="rating">Melhor Avaliados</option>
                      </select>
                    </div>
                  </div>

                  {loading ? (
                    <div className="products-grid">
                      {Array.from({ length: 8 }).map((_, idx) => (
                        <div key={idx} className="product-card" style={{ height: '380px' }}>
                          <div className="skeleton" style={{ height: '200px', width: '100%' }}></div>
                          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div className="skeleton" style={{ height: '12px', width: '40%' }}></div>
                            <div className="skeleton" style={{ height: '18px', width: '90%' }}></div>
                            <div className="skeleton" style={{ height: '14px', width: '60%' }}></div>
                            <div className="skeleton" style={{ height: '24px', width: '50%', marginTop: '10px' }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : sortedProducts.length === 0 ? (
                    <div className="cart-empty" style={{ padding: '60px 0' }}>
                      <Package size={48} className="cart-empty-icon" />
                      <h3>Nenhum produto encontrado</h3>
                      <p>Experimente alterar os filtros de busca ou preço.</p>
                      <button className="btn-secondary" style={{ marginTop: '12px' }} onClick={resetFilters}>Limpar Filtros</button>
                    </div>
                  ) : (
                    <>
                      <div className="products-grid">
                        {currentProducts.map(product => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            isFavorite={(wishlist || []).some(w => w.id === product.id)}
                            onToggleWishlist={toggleWishlist}
                            onAddToCart={addToCart}
                            onQuickView={setSelectedProduct}
                          />
                        ))}
                      </div>

                      {/* Pagination */}
                      {totalPages > 1 && (
                        <div className="pagination">
                          <button
                            className="pagination-btn"
                            disabled={currentPage === 1}
                            onClick={() => paginate(currentPage - 1)}
                          >
                            <ChevronLeft size={16} />
                          </button>
                          
                          {Array.from({ length: totalPages }).map((_, idx) => (
                            <button
                              key={idx}
                              className={`pagination-btn ${currentPage === idx + 1 ? 'active' : ''}`}
                              onClick={() => paginate(idx + 1)}
                            >
                              {idx + 1}
                            </button>
                          ))}
                          
                          <button
                            className="pagination-btn"
                            disabled={currentPage === totalPages}
                            onClick={() => paginate(currentPage + 1)}
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <footer style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', padding: '40px 0', marginTop: 'auto' }}>
          <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '0 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '800', fontSize: '20px', color: 'var(--primary)', marginBottom: '16px' }}>
                <ShoppingCart style={{ strokeWidth: 2.5 }} />
                Ollie Shop
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Seu e-commerce completo com tecnologia de ponta, design premium e as melhores marcas globais reunidas em um só lugar.
              </p>
            </div>
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>Departamentos</h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <li style={{ cursor: 'pointer' }} onClick={() => { setActiveCategory('TV'); navigate('/'); }}>Smart TVs</li>
                <li style={{ cursor: 'pointer' }} onClick={() => { setActiveCategory('mobile'); navigate('/'); }}>Smartphones</li>
                <li style={{ cursor: 'pointer' }} onClick={() => { setActiveCategory('watches'); navigate('/'); }}>Smartwatches</li>
                <li style={{ cursor: 'pointer' }} onClick={() => { setActiveCategory('refrigerator'); navigate('/'); }}>Eletrodomésticos</li>
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>Atendimento</h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <li>Central de Ajuda</li>
                <li>Meus Pedidos</li>
                <li>Trocas e Devoluções</li>
                <li>Políticas de Envio</li>
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>Segurança & Pagamento</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Compre com segurança utilizando PIX, Boleto ou Cartão em até 12x sem juros.
              </p>
              <div style={{ display: 'flex', gap: '8px', color: 'var(--text-secondary)' }}>
                <CreditCard size={24} />
                <QrCode size={24} />
                <Receipt size={24} />
              </div>
            </div>
          </div>
          <div style={{ maxWidth: '1400px', width: '100%', margin: '24px auto 0', padding: '24px 24px 0', borderTop: '1px solid var(--border)', textAlign: 'center', fontSize: '12px', color: 'var(--text-secondary)' }}>
            © 2026 Ollie Shop Inc. Todos os direitos reservados. Projeto Acadêmico Simulado.
          </div>
        </footer>

        {/* Cart Sidebar Panel */}
        <CartSidebar
          isOpen={isCartOpen}
          cart={cart || []}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={updateQuantity}
          onRemove={removeFromCart}
          couponCode={couponCode}
          setCouponCode={setCouponCode}
          appliedCoupon={appliedCoupon}
          onApplyCoupon={applyCoupon}
          onRemoveCoupon={() => setAppliedCoupon(null)}
          totals={getCartTotals()}
          onCheckout={() => {
            if (!user) {
              setIsCartOpen(false)
              navigate('/auth')
              showToast('Você precisa fazer login para finalizar a compra.', 'danger')
            } else {
              setIsCartOpen(false)
              setIsCheckoutOpen(true)
            }
          }}
        />

        {/* Product Details Modal */}
        {selectedProduct && (
          <ProductDetailsModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={addToCart}
          />
        )}

        {/* Wishlist Modal */}
        {isWishlistOpen && (
          <WishlistModal
            wishlist={wishlist || []}
            onClose={() => setIsWishlistOpen(false)}
            onAddToCart={addToCart}
            onRemove={toggleWishlist}
          />
        )}

        {/* Checkout Modal */}
        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            totals={getCartTotals()}
            onSuccess={() => {
              setIsCheckoutOpen(false)
              setCart([]) // Clear cart
              setAppliedCoupon(null)
              
              // Shoot Confetti!
              confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.6 }
              })
              showToast('Pedido realizado com sucesso! Obrigado pela compra.', 'success')
            }}
          />
        )}
      </>
    )
  } catch (err) {
    console.error("App Render Error:", err)
    return (
      <div style={{ color: 'var(--danger)', padding: '40px', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', margin: '40px auto', maxWidth: '600px' }}>
        <h2 style={{ marginBottom: '16px' }}>Erro ao Carregar Ollie Shop</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Ocorreu um erro inesperado durante a renderização da página. Detalhes:
        </p>
        <pre style={{ backgroundColor: 'var(--bg-primary)', padding: '16px', borderRadius: 'var(--radius-sm)', overflowX: 'auto', textAlign: 'left', fontSize: '13px' }}>
          {err instanceof Error ? err.stack || err.message : String(err)}
        </pre>
        <button className="btn-primary" style={{ marginTop: '24px' }} onClick={() => { localStorage.clear(); window.location.reload(); }}>
          Limpar Cache e Recarregar
        </button>
      </div>
    )
  }
}

export default App
