'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { SecondaryButton } from './ui';

export function LogoutButton() {
  const router = useRouter();

  const onLogout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error(`ログアウトに失敗しました: ${error.message}`);
      return;
    }
    toast.success('ログアウトしました');
    router.push('/login');
    router.refresh();
  };

  return (
    <SecondaryButton type="button" className="h-10 min-h-0 px-3 py-2 text-sm" onClick={onLogout}>
      ログアウト
    </SecondaryButton>
  );
}
