import { LogoutButton } from '@/components/logout-button';
import { NotesList } from '@/components/notes-list';
import { MobileShell } from '@/components/shell';

export default function NotesPage() {
  return (
    <MobileShell title="notes 一覧" right={<LogoutButton />}>
      <NotesList />
    </MobileShell>
  );
}
