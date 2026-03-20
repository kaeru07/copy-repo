import { createClient } from '@/lib/supabase/client';
import type { Note, NoteInput } from '@/types/notes';

const PAGE_SIZE = 10;

function buildSearchFilter(search: string) {
  const trimmed = search.trim();
  if (!trimmed) return null;
  const escaped = trimmed.replace(/,/g, '\\,');
  return `title.ilike.%${escaped}%,content.ilike.%${escaped}%`;
}

export async function fetchNotes(params: { page: number; search: string }) {
  const supabase = createClient();
  const from = (params.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from('notes')
    .select('*', { count: 'exact' })
    .order('updated_at', { ascending: false })
    .range(from, to);

  const filter = buildSearchFilter(params.search);
  if (filter) {
    query = query.or(filter);
  }

  const { data, count, error } = await query;

  if (error) throw error;

  return {
    items: (data ?? []) as Note[],
    total: count ?? 0,
    pageSize: PAGE_SIZE
  };
}

export async function fetchNoteById(id: string) {
  const supabase = createClient();
  const { data, error } = await supabase.from('notes').select('*').eq('id', id).single();
  if (error) throw error;
  return data as Note;
}

export async function createNote(input: NoteInput) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('ログインセッションが切れています');
  }

  const { error } = await supabase.from('notes').insert({ ...input, user_id: user.id });
  if (error) throw error;
}

export async function updateNote(id: string, input: NoteInput) {
  const supabase = createClient();
  const { error } = await supabase.from('notes').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteNote(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('notes').delete().eq('id', id);
  if (error) throw error;
}
