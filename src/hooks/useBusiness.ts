import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Business } from './useBusinesses';

export function useBusiness(slug: string | undefined) {
  const [data, setData]     = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('businesses').select('*')
        .eq('slug', slug).eq('approved', true).maybeSingle();
      if (!alive) return;
      if (error) setError(error.message);
      setData(data as Business | null);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [slug]);

  return { data, loading, error };
}
