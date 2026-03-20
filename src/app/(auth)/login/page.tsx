'use client';

import { useState } from 'react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Button, TextInput } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast.error(`ログイン失敗: ${error.message}`);
      setLoading(false);
      return;
    }

    const nextPath = new URLSearchParams(window.location.search).get('next');
    const destination: Route = nextPath?.startsWith('/') ? (nextPath as Route) : '/dashboard';

    toast.success('ログインしました');
    router.push(destination);
    router.refresh();
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center bg-slate-50 p-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold">Supabase 管理UI</h1>
        <p className="mb-6 text-sm text-slate-600">メールアドレスとパスワードでログインしてください。</p>
        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="block space-y-2">
            <span className="text-sm font-medium">メールアドレス</span>
            <TextInput
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium">パスワード</span>
            <TextInput
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </label>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'ログイン中...' : 'ログイン'}
          </Button>
        </form>
      </div>
    </div>
  );
}
