import Link from 'next/link';
import type { Route } from 'next';
import type { ReactNode } from 'react';

export function MobileShell({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-xl bg-slate-50">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <h1 className="text-lg font-bold">{title}</h1>
        {right}
      </header>
      <main className="space-y-4 p-4 safe-bottom">{children}</main>
    </div>
  );
}

export function Breadcrumb({ items }: { items: { href: Route; label: string }[] }) {
  return (
    <nav className="text-sm text-slate-500">
      <ol className="flex items-center gap-2">
        {items.map((item, idx) => (
          <li key={item.href} className="flex items-center gap-2">
            {idx > 0 && <span>/</span>}
            <Link href={item.href} className="underline-offset-2 hover:underline">
              {item.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
