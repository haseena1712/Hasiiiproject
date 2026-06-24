import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Booking } from '@/types';

export function useBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchRef = useRef(false);

  const fetchBookings = useCallback(async () => {
    if (!user || fetchRef.current) return;
    fetchRef.current = true;
    try {
      const { data } = await supabase
        .from('bookings')
        .select('*, auditoriums(*), profiles(*)')
        .order('created_at', { ascending: false });
      if (data) setBookings(data as unknown as Booking[]);
    } finally {
      setLoading(false);
      fetchRef.current = false;
    }
  }, [user]);

  useEffect(() => {
    fetchBookings();

    const channel = supabase
      .channel('bookings-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        fetchBookings();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchBookings]);

  return { bookings, loading, refetch: fetchBookings };
}
