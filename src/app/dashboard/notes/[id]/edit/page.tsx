import { notFound } from 'next/navigation';
import { NotesForm } from '@/components/notes-form';
import { Breadcrumb, MobileShell } from '@/components/shell';
import { createClient } from '@/lib/supabase/server';

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.from('notes').select('*').eq('id', id).single();

  if (error || !data) {
    notFound();
  }

  return (
    <MobileShell title="メモ編集">
      <Breadcrumb items={[{ href: '/dashboard', label: 'トップ' }, { href: '/dashboard/notes', label: 'notes' }]} />
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <NotesForm mode="edit" note={data} />
      </div>
    </MobileShell>
  );
}
