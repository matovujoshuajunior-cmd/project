import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export type Business = {
  id: string;
  slug: string;
  name: string;
  category_slug: string;
  zone_slug: string;
  whatsapp: string;
  description: string | null;
  approved: boolean;
  verified: boolean;
  owner_id: string | null;
  tagline: string | null;
  phone_secondary: string | null;
  email: string | null;
  address: string | null;
  hours: Record<string, string> | null;
  service_areas: string[] | null;
  gallery_urls: string[] | null;
  years_experience: number | null;
  rating_avg: number;
  rating_count: number;
  website: string | null;
  logo_url: string | null;
  social_youtube: string | null;
  social_facebook: string | null;
  social_instagram: string | null;
  social_tiktok: string | null;
  featured: boolean;
  partner_agency_id: string | null;
  website_status: string;
};

type Params = { category?: string; zone?: string };

export function useBusinesses({ category, zone }: Params) {
  const [data, setData]       = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true); setError(null);
      let q = supabase.from('businesses').select('*').eq('approved', true);
      if (category) q = q.eq('category_slug', category);
      if (zone)     q = q.eq('zone_slug', zone);
      const { data, error } = await q
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false });
      if (!alive) return;
      if (error) setError(error.message); else setData((data as Business[]) ?? []);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [category, zone]);

  return { data, loading, error };
}
