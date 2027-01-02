import { api } from '../lib/api'

export { getProductsByCategory } from './ProductsService'

const STORAGE_KEY = 'shelfy.category-overrides.v1'

function emptyOverrides() {
  return { added: [], renamed: {}, deleted: [] }
}

function readOverrides() {
  if (typeof window === 'undefined') return emptyOverrides()

  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      added: Array.isArray(stored.added) ? stored.added : [],
      renamed: stored.renamed && typeof stored.renamed === 'object' ? stored.renamed : {},
      deleted: Array.isArray(stored.deleted) ? stored.deleted : [],
    }
  } catch {
    return emptyOverrides()
  }
}

function saveOverrides(overrides) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
}

function normalizeCategory(category) {
  if (typeof category === 'string') {
    return { slug: category, name: category }
  }

  return category
}

export async function getCategories() {
  const { data } = await api.get('/products/categories')
  const apiCategories = Array.isArray(data) ? data : []
  const overrides = readOverrides()
  const categories = []
  const existingSlugs = new Set()

  for (const item of apiCategories) {
    const category = normalizeCategory(item)

    if (overrides.deleted.includes(category.slug)) continue

    categories.push({
      ...category,
      name: overrides.renamed[category.slug] || category.name,
    })
    existingSlugs.add(category.slug)
  }

  for (const category of overrides.added) {
    if (!existingSlugs.has(category.slug)) {
      categories.push(category)
    }
  }

  return categories
}

export async function addCategory(category) {
  const overrides = readOverrides()

  if (overrides.added.some((item) => item.slug === category.slug)) {
    throw new Error('A category with this name already exists.')
  }

  overrides.added.push(category)
  overrides.deleted = overrides.deleted.filter((slug) => slug !== category.slug)
  saveOverrides(overrides)

  return category
}

export async function editCategory(id, payload) {
  const overrides = readOverrides()
  const addedIndex = overrides.added.findIndex((category) => category.slug === id)
  const updatedCategory = { slug: id, name: payload.name }

  if (addedIndex !== -1) {
    overrides.added[addedIndex] = updatedCategory
  } else {
    overrides.renamed[id] = payload.name
  }

  saveOverrides(overrides)
  return updatedCategory
}

export async function deleteCategory(id) {
  const overrides = readOverrides()
  const isAdded = overrides.added.some((category) => category.slug === id)

  overrides.added = overrides.added.filter((category) => category.slug !== id)
  delete overrides.renamed[id]

  if (!isAdded && !overrides.deleted.includes(id)) {
    overrides.deleted.push(id)
  }

  saveOverrides(overrides)
}
