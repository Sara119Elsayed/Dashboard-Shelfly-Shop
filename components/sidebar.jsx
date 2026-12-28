'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  FolderTree,
  LogOut,
} from 'lucide-react'
import { clearAuthSession, getAuthSession } from '../lib/auth'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/products', label: 'Products', icon: Package },
  { href: '/dashboard/categories', label: 'Categories', icon: FolderTree },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const session = getAuthSession()

  function logout() {
    clearAuthSession()
    router.replace('/login')
  }

  return (
    <aside className="flex w-full flex-none flex-col border-b border-[#e2e8e3] bg-white md:h-screen md:w-60 md:border-b-0 md:border-r">
      <div className="flex h-14 flex-none items-center gap-3 px-4 md:h-16 md:border-b md:border-[#e2e8e3] md:px-5">
        <Image src="/favicon.svg" alt="" width={32} height={32} priority />
        <div className="min-w-0">
          <span className="block text-sm font-semibold text-[#17211d]">Shelfy</span>
        </div>
      </div>

      <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:gap-1 md:overflow-visible md:px-3 md:py-5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/dashboard'
              ? pathname === href
              : pathname.startsWith(href)

          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-10 flex-none items-center gap-2.5 rounded-md px-3 text-sm font-medium transition-colors md:w-full ${
                isActive
                  ? 'bg-[#eaf3ee] text-[#176b52]'
                  : 'text-[#56635c] hover:bg-[#f3f6f3] hover:text-[#17211d]'
              }`}
            >
              <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="hidden border-t border-[#e2e8e3] p-4 md:block">
        <div className="mb-2 flex items-center gap-2.5 rounded-md bg-[#f6f8f6] px-3 py-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#176b52] text-xs font-semibold text-white">
            {session?.name?.charAt(0).toUpperCase() || 'S'}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#26342d]">{session?.name || 'Shelfy Admin'}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#77827c]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2c9b69]" aria-hidden="true" />
              Online
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-xs font-medium text-[#68766e] hover:bg-[#fff5f4] hover:text-[#a23d3d]"
        >
          <LogOut size={15} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>
  )
}