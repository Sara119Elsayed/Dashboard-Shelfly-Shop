import { apiFetch } from '../lib/api'

const STORAGE_KEY = 'shelfy.product-overrides.v1'

function emptyChanges() {
  return { added: [], updated: {}, deleted: [] }
}

function readChanges() {
  if (typeof window === 'undefined') return emptyChanges()
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      added: Array.isArray(stored.added) ? stored.added : [],
      updated: stored.updated && typeof stored.updated === 'object' ? stored.updated : {},
      deleted: Array.isArray(stored.deleted) ? stored.deleted : [],
    }
  } catch {
    return emptyChanges()
  }
}

function writeChanges(changes) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(changes))
  }
}

function applyChanges(products, query = '') {
  const { added, updated, deleted } = readChanges()
  const deletedIds = new Set(deleted.map(String))
  const searchTerm = query.toLowerCase()
  const matchesQuery = (product) => !searchTerm || [
    product.title,
    product.description,
    product.category,
    product.brand,
  ].some((value) => String(value || '').toLowerCase().includes(searchTerm))
  const merged = products
    .filter((product) => !deletedIds.has(String(product.id)))
    .map((product) => ({ ...product, ...(updated[String(product.id)] || {}) }))
    .filter(matchesQuery)
  const existing = new Set(merged.map((product) => String(product.id)))

  return [...merged, ...added.filter((product) => (
    !deletedIds.has(String(product.id)) &&
    !existing.has(String(product.id)) &&
    matchesQuery(product)
  ))]
}

export async function getProducts(limit = 30, skip = 0) {
  const response = await apiFetch(`/products?limit=${limit}&skip=${skip}`)
  return { ...response, products: applyChanges(response.products || []) }
}

export async function getProduct(id) {
  const changes = readChanges()
  if (changes.deleted.some((deletedId) => String(deletedId) === String(id))) {
    throw new Error('Product not found.')
  }
  const added = changes.added.find((product) => String(product.id) === String(id))
  if (added) return added

  const product = await apiFetch(`/products/${id}`)
  return { ...product, ...(changes.updated[String(id)] || {}) }
}

export async function searchProducts(q) {
  const response = await apiFetch(`/products/search?q=${encodeURIComponent(q)}`)
  return { ...response, products: applyChanges(response.products || [], q) }
}

export async function getCategories() {
  return apiFetch('/products/categories')
}

export async function getProductsByCategory(category) {
  const response = await apiFetch(`/products/category/${encodeURIComponent(category)}`)
  const products = applyChanges(response.products || []).filter((product) => (
    String(product.category).toLowerCase() === String(category).toLowerCase()
  ))
  return { ...response, products }
}

export async function addProduct(payload) {
  const response = await apiFetch('/products/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const product = { ...response, ...payload }
  const changes = readChanges()
  changes.added = [...changes.added.filter((item) => String(item.id) !== String(product.id)), product]
  changes.deleted = changes.deleted.filter((id) => String(id) !== String(product.id))
  writeChanges(changes)
  return product
}

export async function editProduct(id, payload, currentProduct = {}) {
  const changes = readChanges()
  const isAdded = changes.added.some((product) => String(product.id) === String(id))
  const response = isAdded ? {} : await apiFetch(`/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const product = { ...currentProduct, ...response, ...payload }

  if (isAdded) {
    changes.added = changes.added.map((item) => String(item.id) === String(id) ? product : item)
  } else {
    changes.updated = { ...changes.updated, [String(id)]: product }
  }
  writeChanges(changes)
  return product
}

export async function deleteProduct(id) {
  const changes = readChanges()
  const isAdded = changes.added.some((product) => String(product.id) === String(id))
  if (!isAdded) await apiFetch(`/products/${id}`, {
    method: 'DELETE',
  })

  changes.added = changes.added.filter((product) => String(product.id) !== String(id))
  delete changes.updated[String(id)]
  if (!isAdded && !changes.deleted.some((deletedId) => String(deletedId) === String(id))) {
    changes.deleted = [...changes.deleted, id]
  }
  writeChanges(changes)
}
