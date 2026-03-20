'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { deleteNote, fetchNotes } from '@/lib/notes/service';
import { formatDateTime } from '@/lib/utils/format';
import type { Note } from '@/types/notes';
import { Button, SecondaryButton, TextInput } from './ui';

export function NotesList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [page, setPage] = useState(Number(searchParams.get('page') ?? '1'));
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [items, setItems] = useState<Note[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const result = await fetchNotes({ page, search });
      setItems(result.items);
      setTotal(result.total);
      setPageSize(result.pageSize);
    } catch (error) {
      const message = error instanceof Error ? error.message : '一覧の取得に失敗しました';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [page]);

  const onSearch = () => {
    setPage(1);
    const query = new URLSearchParams();
    if (search.trim()) query.set('q', search.trim());
    query.set('page', '1');
    router.replace(`/dashboard/notes?${query.toString()}`);
    void load();
  };

  const onDelete = async (id: string) => {
    const ok = window.confirm('このメモを削除しますか？');
    if (!ok) return;

    try {
      await deleteNote(id);
      toast.success('削除しました');
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : '削除に失敗しました';
      toast.error(message);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex gap-2">
          <TextInput
            placeholder="タイトル・内容で検索"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSearch();
            }}
          />
          <Button type="button" className="whitespace-nowrap px-4" onClick={onSearch}>
            検索
          </Button>
        </div>
      </div>

      {loading ? (
        <p className="rounded-xl bg-white p-4 text-sm text-slate-600">読み込み中...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <p className="text-sm text-slate-500">データがありません。下のボタンから追加してください。</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((note) => (
            <article key={note.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <Link href={`/dashboard/notes/${note.id}`} className="block">
                <h3 className="line-clamp-1 text-lg font-semibold">{note.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-slate-700">{note.content}</p>
              </Link>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>状態: {note.status}</span>
                <span>更新: {formatDateTime(note.updated_at)}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <Link href={`/dashboard/notes/${note.id}/edit`} className="flex-1">
                  <SecondaryButton type="button" className="w-full">
                    編集
                  </SecondaryButton>
                </Link>
                <Button type="button" className="flex-1 bg-red-500 hover:bg-red-600" onClick={() => onDelete(note.id)}>
                  削除
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between rounded-xl bg-white p-3 text-sm">
        <button
          type="button"
          className="rounded-lg px-3 py-2 disabled:text-slate-400"
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          disabled={page <= 1}
        >
          前へ
        </button>
        <span>
          {page} / {totalPages}
        </span>
        <button
          type="button"
          className="rounded-lg px-3 py-2 disabled:text-slate-400"
          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          disabled={page >= totalPages}
        >
          次へ
        </button>
      </div>

      <Link href="/dashboard/notes/new" className="fixed bottom-6 right-4 z-20">
        <Button type="button" className="rounded-full px-5 shadow-lg">
          + 新規追加
        </Button>
      </Link>
    </div>
  );
}
