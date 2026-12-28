'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import ProductForm from '../../../../../components/product'
import { editProduct, getProduct } from '../../../../../services/ProductsService'

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getProduct(params.id)
      .then((data) => { if (active) setProduct(data) })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load product.') })
    return () => { active = false }
  }, [params.id])

  async function saveProduct(payload) {
    await editProduct(params.id, payload, product)
    router.replace(`/dashboard/products/${params.id}`)
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-8">
      <header className="border-b border-[#dfe6e0] pb-5">
        <Link className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#68766e] hover:text-[#176b52]" href={`/dashboard/products/${params.id}`}>
          <ArrowLeft size={14} aria-hidden="true" /> Product details
        </Link>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#368064]">Catalog / Products</p>
        <h1 className="mt-1 text-2xl font-semibold text-[#17211d]">Edit product</h1>
      </header>

      <section className="rounded-md border border-[#e2e8e3] bg-white p-5 shadow-[0_1px_2px_rgba(23,33,29,0.03)] sm:p-6">
        {error ? (
          <p className="text-sm text-rose-700" role="alert">{error}</p>
        ) : product ? (
          <ProductForm
            initial={product}
            onSubmit={saveProduct}
            onCancel={() => router.push(`/dashboard/products/${params.id}`)}
            submitLabel="Save changes"
          />
        ) : (
          <p className="py-8 text-center text-sm text-[#77827c]" role="status">Loading product…</p>
        )}
      </section>
    </div>
  )
}
