'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ExternalLink,
  LogOut,
  Layers,
  Wand2,
  FilePlus2,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface AdminSidebarProps {
  secretPath: string;
  adminUsername: string;
}

export function AdminSidebar({ secretPath, adminUsername }: AdminSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      href: `/${secretPath}/dashboard`,
    },
    {
      label: 'Products',
      icon: Package,
      href: `/${secretPath}/products`,
    },
    {
      label: 'Add Product',
      icon: PlusCircle,
      href: `/${secretPath}/products/new`,
    },
    {
      label: 'Prompts',
      icon: Wand2,
      href: `/${secretPath}/prompts`,
    },
    {
      label: 'Add Prompt',
      icon: FilePlus2,
      href: `/${secretPath}/prompts/new`,
    },
  ];

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/admin/logout', { method: 'POST' });
      if (res.ok) {
        toast.success('Admin session terminated');
        window.location.href = `/${secretPath}/login`;
      }
    } catch {
      toast.error('Failed to log out');
    }
  };

  return (
    <aside className="sticky top-0 flex h-screen w-[68px] shrink-0 flex-col justify-between border-r border-line bg-bg-1/70 backdrop-blur-2xl md:w-64">
      <div>
        {/* Brand header */}
        <div className="flex h-16 items-center gap-3 border-b border-line px-4 md:px-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bg-0 ring-1 ring-lime/40 shadow-lime-sm">
            <Layers className="h-4 w-4 text-lime" />
          </span>
          <div className="hidden md:block">
            <div className="font-heading text-sm font-bold tracking-tight text-txt-0">
              CRAFTORA <span className="text-lime">HQ</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-txt-2">
              <span className="h-1.5 w-1.5 rounded-full bg-lime motion-safe:animate-pulse" />
              Admin console
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav aria-label="Admin" className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors md:justify-start ${
                  isActive ? 'text-txt-0' : 'text-txt-1 hover:bg-bg-2/80 hover:text-txt-0'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="adminActive"
                    className="absolute inset-0 rounded-xl border border-line-strong bg-bg-3"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  >
                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-lime shadow-lime-sm" />
                  </motion.span>
                )}
                <Icon className={`relative z-10 h-4 w-4 shrink-0 ${isActive ? 'text-lime' : ''}`} />
                <span className="relative z-10 hidden md:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer controls */}
      <div className="space-y-2 border-t border-line p-3">
        <div className="hidden items-center gap-3 rounded-xl border border-line bg-bg-2/60 px-3 py-2.5 md:flex">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime/15 font-mono text-xs font-semibold uppercase text-lime">
            {adminUsername.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <div className="label-mono">Operator</div>
            <div className="truncate text-sm font-medium text-txt-0">{adminUsername}</div>
          </div>
        </div>

        <Link
          href="/"
          target="_blank"
          title="Public Store"
          className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm text-txt-1 transition-colors hover:bg-bg-2/80 hover:text-txt-0 md:justify-between"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="h-4 w-4" />
            <span className="hidden md:inline">Public Store</span>
          </span>
          <span className="hidden text-[10px] text-txt-2 md:inline">↗</span>
        </Link>

        <button
          onClick={handleLogout}
          type="button"
          title="Log out"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger/25 bg-danger/10 px-3 py-2.5 text-sm text-danger transition-colors hover:border-danger/50 hover:bg-danger/20"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden md:inline">Terminate Session</span>
        </button>
      </div>
    </aside>
  );
}
