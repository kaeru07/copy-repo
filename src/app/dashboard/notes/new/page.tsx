import { NotesForm } from '@/components/notes-form';
import { Breadcrumb, MobileShell } from '@/components/shell';

export default function NewNotePage() {
  return (
    <MobileShell title="notes" >
      <Breadcrumb items={[{ href: '/dashboard', label: 'トップ' }, { href: '/dashboard/notes', label: 'notes' }]} />
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <NotesForm mode="create" />
      </div>
    </MobileShell>
  );
}
