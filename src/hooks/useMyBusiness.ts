import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { Business } from './useBusinesses';

export function useMyBusinesses() {
  const { user } = useAuth();
  const [data, setData]       = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    if (!user) { setData([]); setLoading(false); return; }
    setLoading(true);
    const { data } = await supabase
      .from('businesses').select('*').eq('owner_id', user.id)
      .order('created_at', { ascending: false });
    setData((data as Business[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { refresh(); /* eslint-disable-line */ }, [user?.id]);

  return { data, loading, refresh };
}
