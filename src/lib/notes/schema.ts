import { z } from 'zod';

export const noteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'タイトルは必須です')
    .max(120, 'タイトルは120文字以内で入力してください'),
  content: z
    .string()
    .trim()
    .min(1, '本文は必須です')
    .max(2000, '本文は2000文字以内で入力してください'),
  status: z.enum(['draft', 'active', 'done'], {
    errorMap: () => ({ message: 'ステータスを選択してください' })
  })
});

export type NoteFormValues = z.infer<typeof noteSchema>;
