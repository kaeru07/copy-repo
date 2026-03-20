'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { NOTE_STATUSES } from '@/lib/notes/constants';
import { noteSchema, type NoteFormValues } from '@/lib/notes/schema';
import { createNote, updateNote } from '@/lib/notes/service';
import type { Note } from '@/types/notes';
import { Button, SecondaryButton, TextArea, TextInput } from './ui';

type Props = {
  mode: 'create' | 'edit';
  note?: Note;
};

export function NotesForm({ mode, note }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<NoteFormValues>({
    title: note?.title ?? '',
    content: note?.content ?? '',
    status: (note?.status as NoteFormValues['status']) ?? 'draft'
  });
  const [errors, setErrors] = useState<Partial<Record<keyof NoteFormValues, string>>>({});
  const [saving, setSaving] = useState(false);

  const isEdit = mode === 'edit';

  const heading = useMemo(() => (isEdit ? 'メモを編集' : '新規メモを追加'), [isEdit]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = noteSchema.safeParse(values);

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        title: flat.title?.[0],
        content: flat.content?.[0],
        status: flat.status?.[0]
      });
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      if (isEdit && note) {
        await updateNote(note.id, parsed.data);
        toast.success('更新しました');
      } else {
        await createNote(parsed.data);
        toast.success('作成しました');
      }
      router.push('/dashboard/notes');
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : '保存に失敗しました';
      toast.error(message);
      setSaving(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <h2 className="text-lg font-bold">{heading}</h2>

      <label className="block space-y-2">
        <span className="text-sm font-medium">タイトル</span>
        <TextInput
          placeholder="例: 買い物メモ"
          value={values.title}
          onChange={(e) => setValues((prev) => ({ ...prev, title: e.target.value }))}
          required
        />
        {errors.title && <p className="text-sm text-red-600">{errors.title}</p>}
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium">内容</span>
        <TextArea
          placeholder="内容を入力"
          rows={6}
          value={values.content}
          onChange={(e) => setValues((prev) => ({ ...prev, content: e.target.value }))}
          required
        />
        {errors.content && <p className="text-sm text-red-600">{errors.content}</p>}
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium">ステータス</span>
        <select
          className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base"
          value={values.status}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, status: e.target.value as NoteFormValues['status'] }))
          }
        >
          {NOTE_STATUSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        {errors.status && <p className="text-sm text-red-600">{errors.status}</p>}
      </label>

      <div className="sticky bottom-0 flex gap-2 bg-slate-50 py-2">
        <SecondaryButton
          type="button"
          className="flex-1"
          onClick={() => router.push('/dashboard/notes')}
          disabled={saving}
        >
          キャンセル
        </SecondaryButton>
        <Button type="submit" className="flex-1" disabled={saving}>
          {saving ? '保存中...' : '保存'}
        </Button>
      </div>
    </form>
  );
}
