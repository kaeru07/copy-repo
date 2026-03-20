import Link from 'next/link';
import type { Route } from 'next';
import { LogoutButton } from '@/components/logout-button';
import { MobileShell } from '@/components/shell';

const tables: Array<{ key: string; label: string; description: string; href: Route }> = [
  { key: 'notes', label: 'notes', description: 'メモを管理します', href: '/dashboard/notes' },
  { key: 'tasks', label: 'tasks', description: '今後追加予定', href: '/dashboard' },
  { key: 'users', label: 'users', description: '今後追加予定', href: '/dashboard' }
];

export default function DashboardPage() {
  return (
    <MobileShell title="管理トップ" right={<LogoutButton />}>
      <section className="space-y-2">
        <h2 className="text-base font-semibold">管理テーブル</h2>
        <p className="text-sm text-slate-600">まずは notes を実装しています。</p>
      </section>

      <div className="space-y-3">
        {tables.map((table) => (
          <Link
            key={table.key}
            href={table.href}
            className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition active:scale-[0.99]"
          >
            <div className="text-lg font-semibold">{table.label}</div>
            <p className="mt-1 text-sm text-slate-600">{table.description}</p>
          </Link>
        ))}
      </div>
    </MobileShell>
  );
}
