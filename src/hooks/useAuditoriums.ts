import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Auditorium } from '@/types';

export function useAuditoriums() {
  const [auditoriums, setAuditoriums] = useState<Auditorium[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchRef = useRef(false);

  const fetchAuditoriums = useCallback(async () => {
    if (fetchRef.current) return;
    fetchRef.current = true;
    try {
      const { data } = await supabase.from('auditoriums').select('*').order('name');
      if (data) setAuditoriums(data as Auditorium[]);
    } finally {
      setLoading(false);
      fetchRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchAuditoriums();

    const channel = supabase
      .channel('auditoriums-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'auditoriums' }, () => {
        fetchAuditoriums();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchAuditoriums]);

  return { auditoriums, loading, refetch: fetchAuditoriums };
}
