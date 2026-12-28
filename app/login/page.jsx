'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ArrowRight, Boxes, ChartNoAxesCombined, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { createAuthSession, getAuthSession } from '../../lib/auth'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (getAuthSession()) router.replace('/dashboard')
  }, [router])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    setLoading(true)
    try {
      const response = await fetch('https://dummyjson.com/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          expiresInMins: 30,
        }),
        credentials: 'include',
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Unable to sign in. Check your username and password.')
      }
      createAuthSession(data.email || `${data.username}@shelfy.local`, data)
      router.replace('/dashboard')
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f6f4] text-[#17211d]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <Image src="/favicon.svg" alt="" width={36} height={36} priority />
          <div>
            <p className="text-sm font-semibold tracking-tight">Shelfy</p>
            <p className="text-[11px] text-[#77827c]">Store management</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#e2e8e3] bg-white px-3 py-1.5 text-xs font-medium text-[#68766e]">
          <ShieldCheck size={14} className="text-[#368064]" aria-hidden="true" />
          Secure sign in
        </div>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-89px)] w-full max-w-7xl items-center gap-10 px-5 pb-12 pt-6 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="mx-auto w-full max-w-xl lg:mx-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#dce8df] bg-white px-3 py-1.5 text-xs font-medium text-[#368064]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2c9b69]" aria-hidden="true" />
            Admin workspace
          </p>
          <h1 className="mt-6 max-w-lg text-4xl font-semibold leading-[1.12] tracking-tight text-[#17211d] sm:text-5xl">
            Your store, all in one place.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[#68766e]">
            Sign in to manage your catalog, keep categories organized, and get a clear view of your store.
          </p>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#e2e8e3] bg-white p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#eaf3ee] text-[#176b52]">
                <Boxes size={18} aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-semibold">Catalog management</p>
              <p className="mt-1 text-xs leading-5 text-[#77827c]">Products and categories in one workspace.</p>
            </div>
            <div className="rounded-lg border border-[#e2e8e3] bg-white p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#fff4df] text-[#a66a13]">
                <ChartNoAxesCombined size={18} aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-semibold">Store overview</p>
              <p className="mt-1 text-xs leading-5 text-[#77827c]">Useful insights at a glance.</p>
            </div>
          </div>
          <p className="mt-8 text-xs text-[#89938d]">Shelfy Dashboard <span className="mx-1.5">·</span> Secure access for your store team</p>
        </div>

        <div className="mx-auto w-full max-w-md lg:mx-0 lg:ml-auto">
          <div className="rounded-xl border border-[#e2e8e3] bg-white p-6 shadow-[0_12px_36px_rgba(23,33,29,0.07)] sm:p-8">
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#368064]">Welcome back</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">Sign in to Shelfy</h2>
              <p className="mt-2 text-sm text-[#77827c]">Enter your account details to continue.</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block text-sm font-medium text-[#36443c]" htmlFor="username">
                Username
                <span className="relative mt-2 block">
                  <UserRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89938d]" size={17} aria-hidden="true" />
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    className="h-12 w-full rounded-md border border-[#d7dfd8] bg-white pl-11 pr-3 text-sm outline-none transition focus:border-[#368064] focus:ring-4 focus:ring-[#368064]/10"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                  />
                </span>
              </label>

              <label className="block text-sm font-medium text-[#36443c]" htmlFor="password">
                Password
                <span className="relative mt-2 block">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89938d]" size={17} aria-hidden="true" />
                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    className="h-12 w-full rounded-md border border-[#d7dfd8] bg-white pl-11 pr-3 text-sm outline-none transition focus:border-[#368064] focus:ring-4 focus:ring-[#368064]/10"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </span>
              </label>

              {error ? <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">{error}</p> : null}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#176b52] text-sm font-semibold text-white transition hover:bg-[#12583f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b52] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing in…' : 'Sign in'}
                {!loading ? <ArrowRight size={16} aria-hidden="true" /> : null}
              </button>
            </form>

            <div className="mt-6 border-t border-[#eef1ee] pt-5">
              <p className="text-xs font-semibold text-[#56635c]">Demo account</p>
              <p className="mt-1.5 text-xs text-[#77827c]">
                Username <code className="rounded bg-[#f3f6f3] px-1.5 py-0.5 font-medium text-[#36443c]">emilys</code>
                <span className="mx-2 text-[#c2cbc4]">/</span>
                Password <code className="rounded bg-[#f3f6f3] px-1.5 py-0.5 font-medium text-[#36443c]">emilyspass</code>
              </p>
            </div>
          </div>
          <p className="mt-5 text-center text-xs text-[#89938d]">Authentication provided by DummyJSON</p>
        </div>
      </section>
    </main>
  )
}
