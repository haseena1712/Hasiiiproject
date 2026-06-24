import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Feedback {
  id: string;
  user_id: string;
  type: 'general' | 'auditorium';
  auditorium_id: string | null;
  rating: number | null;
  message: string;
  created_at: string;
  auditoriums?: { name: string } | null;
  profiles?: { name: string; email: string } | null;
}

export function useFeedback() {
  const { user } = useAuth();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeedback = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('feedback')
      .select('*, auditoriums(name), profiles(name, email)')
      .order('created_at', { ascending: false });
    if (data) setFeedbacks(data as any[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  return { feedbacks, loading, refetch: fetchFeedback };
}
