export interface Product {
  id: string
  name: string
  category: string
  images: string[]
  price: number
  originalPrice: number
  discountPercentage: number
  rating: number
  ratingCount: number
  brand: string
  description: string
  specifications: Record<string, string>
  stock: number
  inStock: boolean
  stockLocation: 'brasil' | 'internacional' | 'ambos'
  freeShipping: boolean
  freeShippingMinValue?: number
  featured: boolean
  flashDeal: boolean
  salesCount: number
}

export interface Category {
  id: string
  name: string
  icon: string
}

export interface Banner {
  id: string
  title: string
  subtitle: string
  image: string
  mobileImage: string
  link: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface UserProfile {
  name: string
  email: string
  avatar: string
}

export interface Toast {
  id: number
  message: string
  type: 'success' | 'danger'
}
