import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Event {
  id: string;
  title: string;
  description: string;
  auditorium_id: string | null;
  event_date: string;
  time_slot: string;
  created_by: string;
  created_at: string;
  auditoriums?: { name: string } | null;
  rsvp_count?: number;
  user_rsvped?: boolean;
}

export function useEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    if (!user) return;
    const { data: eventsData } = await supabase
      .from('events')
      .select('*, auditoriums(name)')
      .order('event_date', { ascending: true });

    if (eventsData) {
      // Fetch RSVP counts and user's RSVPs
      const { data: rsvps } = await supabase.from('event_rsvps').select('*');
      
      const enriched = (eventsData as any[]).map(e => ({
        ...e,
        rsvp_count: rsvps?.filter(r => r.event_id === e.id).length || 0,
        user_rsvped: rsvps?.some(r => r.event_id === e.id && r.user_id === user.id) || false,
      }));
      setEvents(enriched);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const rsvp = async (eventId: string) => {
    if (!user) return;
    await supabase.from('event_rsvps').insert({ event_id: eventId, user_id: user.id });
    fetchEvents();
  };

  const unrsvp = async (eventId: string) => {
    if (!user) return;
    await supabase.from('event_rsvps').delete().eq('event_id', eventId).eq('user_id', user.id);
    fetchEvents();
  };

  const deleteEvent = async (eventId: string) => {
    if (!user) return;
    // First delete all RSVPs for this event
    await supabase.from('event_rsvps').delete().eq('event_id', eventId);
    // Then delete the event
    await supabase.from('events').delete().eq('id', eventId);
    fetchEvents();
  };

  return { events, loading, refetch: fetchEvents, rsvp, unrsvp, deleteEvent };
}
