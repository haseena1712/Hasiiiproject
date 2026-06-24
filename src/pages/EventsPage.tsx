import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useEvents } from '@/hooks/useEvents';
import { useAuditoriums } from '@/hooks/useAuditoriums';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { CalendarDays, Users, Plus, MapPin, Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import DashboardLayout from '@/components/DashboardLayout';
import { TIME_SLOTS } from '@/types';

export default function EventsPage() {
  const { user, role } = useAuth();
  const { events, loading, refetch, rsvp, unrsvp, deleteEvent } = useEvents();
  const { auditoriums } = useAuditoriums();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [auditoriumId, setAuditoriumId] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = role === 'admin';

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    const { error } = await supabase.from('events').insert({
      title,
      description,
      auditorium_id: auditoriumId || null,
      event_date: eventDate,
      time_slot: timeSlot,
      created_by: user.id,
    });
    if (error) {
      toast.error('Failed to create event');
    } else {
      toast.success('Event created!');
      setTitle(''); setDescription(''); setAuditoriumId(''); setEventDate(''); setTimeSlot('');
      setOpen(false);
      refetch();
    }
    setSubmitting(false);
  };

  const handleRsvp = async (eventId: string, alreadyRsvped: boolean) => {
    if (alreadyRsvped) {
      await unrsvp(eventId);
      toast.success('RSVP cancelled');
    } else {
      await rsvp(eventId);
      toast.success('RSVP confirmed!');
    }
  };

  const handleDeleteEvent = async (eventId: string, eventTitle: string) => {
    if (window.confirm(`Are you sure you want to delete the event "${eventTitle}"? This action cannot be undone.`)) {
      try {
        await deleteEvent(eventId);
        toast.success('Event deleted successfully');
      } catch (error) {
        toast.error('Failed to delete event');
      }
    }
  };

  const upcomingEvents = events.filter(e => new Date(e.event_date) >= new Date(new Date().toDateString()));
  const pastEvents = events.filter(e => new Date(e.event_date) < new Date(new Date().toDateString()));

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-display font-bold text-foreground">Events</h2>
          {isAdmin && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="gradient-primary text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" /> Create Event
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Event</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <Input placeholder="Event title" value={title} onChange={e => setTitle(e.target.value)} required />
                  <Textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} maxLength={500} />
                  <Select value={auditoriumId} onValueChange={setAuditoriumId}>
                    <SelectTrigger><SelectValue placeholder="Select venue (optional)" /></SelectTrigger>
                    <SelectContent>
                      {auditoriums.map(a => (
                        <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required />
                  <Select value={timeSlot} onValueChange={setTimeSlot} required>
                    <SelectTrigger><SelectValue placeholder="Time slot" /></SelectTrigger>
                    <SelectContent>
                      {TIME_SLOTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button type="submit" disabled={submitting} className="w-full gradient-primary text-primary-foreground">
                    {submitting ? 'Creating...' : 'Create Event'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </motion.div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <CalendarDays className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">No events yet</p>
        </div>
      ) : (
        <>
          {upcomingEvents.length > 0 && (
            <div className="mb-8">
              <h3 className="text-xl font-display font-semibold text-foreground mb-4">Upcoming Events</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingEvents.map((ev, i) => (
                  <motion.div key={ev.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-6">
                    <h4 className="text-lg font-semibold text-foreground mb-2">{ev.title}</h4>
                    {ev.description && <p className="text-sm text-muted-foreground mb-3">{ev.description}</p>}
                    <div className="space-y-1 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{ev.event_date}</div>
                      <div className="flex items-center gap-2"><Clock className="h-4 w-4" />{ev.time_slot}</div>
                      {ev.auditoriums && <div className="flex items-center gap-2"><MapPin className="h-4 w-4" />{ev.auditoriums.name}</div>}
                      <div className="flex items-center gap-2"><Users className="h-4 w-4" />{ev.rsvp_count} attending</div>
                    </div>
                    {ev.user_rsvped ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRsvp(ev.id, true)}
                      >
                        Cancel Registration
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="gradient-primary text-primary-foreground"
                        onClick={() => handleRsvp(ev.id, false)}
                      >
                        RSVP
                      </Button>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {pastEvents.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-display font-semibold text-muted-foreground">Past Events</h3>
                {isAdmin && pastEvents.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete all ${pastEvents.length} past events? This action cannot be undone.`)) {
                        Promise.all(pastEvents.map(ev => deleteEvent(ev.id)))
                          .then(() => toast.success('All past events deleted successfully'))
                          .catch(() => toast.error('Failed to delete some events'));
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete All Past Events
                  </Button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
                {pastEvents.map(ev => (
                  <div key={ev.id} className="glass-card p-6">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-lg font-semibold text-foreground">{ev.title}</h4>
                      {isAdmin && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteEvent(ev.id, ev.title)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{ev.event_date} • {ev.time_slot}</p>
                    <p className="text-sm text-muted-foreground">{ev.rsvp_count} attended</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
