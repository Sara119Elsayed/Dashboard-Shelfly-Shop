import { api } from '../lib/api'

const STORAGE_KEY = 'shelfy.product-overrides.v1'

function emptyOverrides() {
  return { added: [], updated: {}, deleted: [] }
}

function readOverrides() {
  if (typeof window === 'undefined') return emptyOverrides()

  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}')

    return {
      added: Array.isArray(stored.added) ? stored.added : [],
      updated: stored.updated && typeof stored.updated === 'object' ? stored.updated : {},
      deleted: Array.isArray(stored.deleted) ? stored.deleted : [],
    }
  } catch {
    return emptyOverrides()
  }
}

function saveOverrides(overrides) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
  }
}

function matchesSearch(product, searchTerm) {
  if (!searchTerm) return true

  const searchableFields = [
    product.title,
    product.description,
    product.category,
    product.brand,
  ]

  return searchableFields.some((field) =>
    String(field || '').toLowerCase().includes(searchTerm)
  )
}

function applyOverrides(products, query = '') {
  const overrides = readOverrides()
  const deletedIds = new Set(overrides.deleted.map(String))
  const searchTerm = query.toLowerCase()
  const visibleProducts = []

  for (const product of products) {
    const productId = String(product.id)
    if (deletedIds.has(productId)) continue

    const updatedProduct = {
      ...product,
      ...(overrides.updated[productId] || {}),
    }

    if (matchesSearch(updatedProduct, searchTerm)) {
      visibleProducts.push(updatedProduct)
    }
  }

  const existingIds = new Set(visibleProducts.map((product) => String(product.id)))

  for (const product of overrides.added) {
    const productId = String(product.id)

    if (
      !deletedIds.has(productId) &&
      !existingIds.has(productId) &&
      matchesSearch(product, searchTerm)
    ) {
      visibleProducts.push(product)
    }
  }

  return visibleProducts
}

export async function getProducts(limit = 30, skip = 0) {
  const { data } = await api.get('/products', { params: { limit, skip } })

  return {
    ...data,
    products: applyOverrides(data.products || []),
  }
}

export async function getProduct(id) {
  const overrides = readOverrides()
  const productId = String(id)

  if (overrides.deleted.some((deletedId) => String(deletedId) === productId)) {
    throw new Error('Product not found.')
  }

  const addedProduct = overrides.added.find(
    (product) => String(product.id) === productId
  )

  if (addedProduct) return addedProduct

  const { data } = await api.get(`/products/${id}`)

  return {
    ...data,
    ...(overrides.updated[productId] || {}),
  }
}

export async function searchProducts(query) {
  const { data } = await api.get('/products/search', { params: { q: query } })

  return {
    ...data,
    products: applyOverrides(data.products || [], query),
  }
}

export async function getCategories() {
  const { data } = await api.get('/products/categories')
  return data
}

export async function getProductsByCategory(category) {
  const encodedCategory = encodeURIComponent(category)
  const { data } = await api.get(`/products/category/${encodedCategory}`)
  const products = applyOverrides(data.products || [])
  const categoryName = String(category).toLowerCase()

  return {
    ...data,
    products: products.filter(
      (product) => String(product.category).toLowerCase() === categoryName
    ),
  }
}

export async function addProduct(payload) {
  const { data } = await api.post('/products/add', payload)
  const product = { ...data, ...payload }
  const overrides = readOverrides()
  const productId = String(product.id)

  overrides.added = overrides.added.filter(
    (item) => String(item.id) !== productId
  )
  overrides.added.push(product)
  overrides.deleted = overrides.deleted.filter(
    (id) => String(id) !== productId
  )

  saveOverrides(overrides)
  return product
}

export async function editProduct(id, payload, currentProduct = {}) {
  const overrides = readOverrides()
  const productId = String(id)
  const isAdded = overrides.added.some(
    (product) => String(product.id) === productId
  )

  let serverChanges = {}
  if (!isAdded) {
    const { data } = await api.put(`/products/${id}`, payload)
    serverChanges = data
  }

  const updatedProduct = {
    ...currentProduct,
    ...serverChanges,
    ...payload,
  }

  if (isAdded) {
    overrides.added = overrides.added.map((product) =>
      String(product.id) === productId ? updatedProduct : product
    )
  } else {
    overrides.updated[productId] = updatedProduct
  }

  saveOverrides(overrides)
  return updatedProduct
}

export async function deleteProduct(id) {
  const overrides = readOverrides()
  const productId = String(id)
  const isAdded = overrides.added.some(
    (product) => String(product.id) === productId
  )

  if (!isAdded) {
    await api.delete(`/products/${id}`)
  }

  overrides.added = overrides.added.filter(
    (product) => String(product.id) !== productId
  )
  delete overrides.updated[productId]

  const isAlreadyDeleted = overrides.deleted.some(
    (deletedId) => String(deletedId) === productId
  )

  if (!isAdded && !isAlreadyDeleted) {
    overrides.deleted.push(id)
  }

  saveOverrides(overrides)
}
