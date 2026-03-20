import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button, SecondaryButton } from '@/components/ui';
import { Breadcrumb, MobileShell } from '@/components/shell';
import { createClient } from '@/lib/supabase/server';
import { formatDateTime } from '@/lib/utils/format';

export default async function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.from('notes').select('*').eq('id', id).single();

  if (error || !data) {
    notFound();
  }

  return (
    <MobileShell title="メモ詳細">
      <Breadcrumb items={[{ href: '/dashboard', label: 'トップ' }, { href: '/dashboard/notes', label: 'notes' }]} />
      <article className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-bold">{data.title}</h2>
        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{data.content}</p>
        <dl className="rounded-xl bg-slate-50 p-3 text-sm">
          <div className="flex justify-between py-1">
            <dt className="text-slate-500">ステータス</dt>
            <dd>{data.status}</dd>
          </div>
          <div className="flex justify-between py-1">
            <dt className="text-slate-500">作成日</dt>
            <dd>{formatDateTime(data.created_at)}</dd>
          </div>
          <div className="flex justify-between py-1">
            <dt className="text-slate-500">更新日</dt>
            <dd>{formatDateTime(data.updated_at)}</dd>
          </div>
        </dl>

        <div className="flex gap-2">
          <Link href="/dashboard/notes" className="flex-1">
            <SecondaryButton type="button" className="w-full">
              一覧へ戻る
            </SecondaryButton>
          </Link>
          <Link href={`/dashboard/notes/${data.id}/edit`} className="flex-1">
            <Button type="button" className="w-full">
              編集する
            </Button>
          </Link>
        </div>
      </article>
    </MobileShell>
  );
}
