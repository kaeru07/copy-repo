# Supabase モバイル管理UI（Next.js 14 / App Router）

iPhone Safari から使いやすいことを最優先にした、Supabase 用の簡易管理画面です。  
現時点では `notes` テーブルの CRUD を実装しています。

## 機能

- Supabase Auth（メール+パスワード）ログイン
- ログイン必須の管理画面
- ダッシュボード（テーブルカード表示）
- `notes` 一覧（検索、ページング、編集、削除）
- `notes` 詳細
- `notes` 新規追加
- `notes` 編集
- 削除確認ダイアログ
- ローディング/エラー/成功トースト表示
- iPhone 操作を意識した大きめUI

## 画面構成

- `/login`
- `/dashboard`
- `/dashboard/notes`
- `/dashboard/notes/new`
- `/dashboard/notes/[id]`
- `/dashboard/notes/[id]/edit`

## ローカルセットアップ手順

1. Node.js 20 以上を用意
2. 依存関係をインストール
   ```bash
   npm install
   ```
3. 環境変数を作成
   ```bash
   cp .env.local.example .env.local
   ```
4. `.env.local` に Supabase の値を設定
5. 開発サーバー起動
   ```bash
   npm run dev
   ```
6. `http://localhost:3000/login` を開く

## Vercel デプロイ手順

1. GitHub に push
2. Vercel で対象リポジトリを Import
3. Build Command: `npm run build`（デフォルト）
4. Environment Variables に以下を設定
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. デプロイ後、`/login` から動作確認

## Supabase プロジェクト作成手順

1. Supabase で新規プロジェクト作成
2. SQL Editor で下記 SQL を順に実行
3. Authentication > Providers で Email を有効化
4. Authentication > Users からテストユーザー作成

## Supabase 側で実行する SQL

### 1) notes テーブル作成 SQL

```sql
create extension if not exists "pgcrypto";

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notes_status_check check (status in ('draft', 'active', 'done'))
);

create index if not exists notes_user_id_idx on public.notes(user_id);
create index if not exists notes_updated_at_idx on public.notes(updated_at desc);
```

### 2) updated_at 自動更新 SQL

```sql
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_notes_updated_at on public.notes;
create trigger set_notes_updated_at
before update on public.notes
for each row
execute function public.set_updated_at();
```

### 3) RLS 有効化 SQL

```sql
alter table public.notes enable row level security;
```

### 4) 自分のデータだけ扱えるポリシー例

```sql
drop policy if exists "notes_select_own" on public.notes;
create policy "notes_select_own"
on public.notes
for select
using (auth.uid() = user_id);

drop policy if exists "notes_insert_own" on public.notes;
create policy "notes_insert_own"
on public.notes
for insert
with check (auth.uid() = user_id);

drop policy if exists "notes_update_own" on public.notes;
create policy "notes_update_own"
on public.notes
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "notes_delete_own" on public.notes;
create policy "notes_delete_own"
on public.notes
for delete
using (auth.uid() = user_id);
```

### 5) user_id カラム追加案（既存テーブル向け）

```sql
alter table public.notes add column if not exists user_id uuid;
update public.notes set user_id = auth.uid() where user_id is null;
alter table public.notes alter column user_id set not null;
```

> 補足: アプリの `insert` で `user_id` をセットする実装が必要です（RLSポリシーと合わせるため）。

## サンプルデータ SQL

```sql
insert into public.notes (user_id, title, content, status)
values
  (auth.uid(), '最初のメモ', 'iPhone Safari で見やすいUIを確認', 'active'),
  (auth.uid(), '買い物メモ', '牛乳 / 卵 / パン', 'draft'),
  (auth.uid(), '完了メモ', 'デザイン調整', 'done');
```

## 必要な環境変数

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## iPhone Safari で使う想定の補足

- 最大幅を絞ったモバイル中心レイアウト
- 主要ボタンは高さを確保（タップしやすい）
- 下部固定の「新規追加」ボタン
- フォームは縦並びで余白大きめ
- iOS safe-area を考慮した下部余白

## 今後 tasks テーブルなどを追加する方法

1. `src/types` にテーブル型を追加
2. `src/lib/<table>/schema.ts` でバリデーション定義
3. `src/lib/<table>/service.ts` に CRUD 実装
4. `src/components` に `<Table>List`, `<Table>Form` を追加
5. `src/app/dashboard/<table>` 配下に
   - `page.tsx`
   - `new/page.tsx`
   - `[id]/page.tsx`
   - `[id]/edit/page.tsx`
6. `src/app/dashboard/page.tsx` のカードへリンク追加

## フォルダ構成（主要）

```text
src/
  app/
    (auth)/login/page.tsx
    dashboard/
      layout.tsx
      page.tsx
      notes/
        page.tsx
        new/page.tsx
        [id]/page.tsx
        [id]/edit/page.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    logout-button.tsx
    notes-form.tsx
    notes-list.tsx
    shell.tsx
    ui.tsx
  lib/
    notes/
      constants.ts
      schema.ts
      service.ts
    supabase/
      client.ts
      env.ts
      server.ts
    utils/
      format.ts
  types/
    notes.ts
middleware.ts
.env.local.example
```
