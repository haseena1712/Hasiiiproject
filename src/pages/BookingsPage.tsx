import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAuditoriums } from '@/hooks/useAuditoriums';
import { useBookings } from '@/hooks/useBookings';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, Building2, FileText, Trash2, Square, CheckSquare, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import DashboardLayout from '@/components/DashboardLayout';
import { TIME_SLOTS } from '@/types';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function BookingsPage() {
  const { user, profile } = useAuth();
  const { auditoriums } = useAuditoriums();
  const { bookings, refetch } = useBookings();
  const [auditoriumId, setAuditoriumId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [purpose, setPurpose] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [selectMode, setSelectMode] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredBookings = statusFilter === 'all'
    ? bookings
    : bookings.filter(b => b.status === statusFilter);

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selected.size === filteredBookings.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filteredBookings.map(b => b.id)));
    }
  };

  const confirmDelete = () => setConfirmOpen(true);
  const confirmDeleteSingle = (id: string) => {
    setDeleteTargetId(id);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    const ids = deleteTargetId ? [deleteTargetId] : Array.from(selected);
    const { error } = await supabase.from('bookings').delete().in('id', ids);
    if (error) {
      toast.error('Failed to delete bookings');
    } else {
      toast.success(`${ids.length} booking${ids.length > 1 ? 's' : ''} deleted`);
      refetch();
    }
    setSelected(new Set());
    setSelectMode(false);
    setDeleteTargetId(null);
    setConfirmOpen(false);
  };

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelected(new Set());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Check for conflicts
    const { data: conflicts } = await supabase
      .from('bookings')
      .select('id')
      .eq('auditorium_id', auditoriumId)
      .eq('date', date)
      .eq('time_slot', timeSlot)
      .in('status', ['pending', 'approved']);

    if (conflicts && conflicts.length > 0) {
      toast.error('This hall is already booked for the selected date & time slot. Please choose a different time, date, or book another hall.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('bookings').insert({
      user_id: user.id,
      auditorium_id: auditoriumId,
      date,
      time_slot: timeSlot,
      purpose,
    });

    if (error) {
      toast.error('Failed to submit booking');
    } else {
      toast.success('Booking request submitted!');
      setAuditoriumId('');
      setDate('');
      setTimeSlot('');
      setPurpose('');
      refetch();
    }
    setSubmitting(false);
  };

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-3xl font-display font-bold text-foreground mb-8">Book an Auditorium</h2>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Booking Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card-strong p-8"
        >
          <h3 className="text-lg font-display font-semibold mb-6">New Booking Request</h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Auditorium</label>
              <Select value={auditoriumId} onValueChange={setAuditoriumId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select auditorium" />
                </SelectTrigger>
                <SelectContent>
                  {auditoriums.filter(a => a.status === 'available').map(a => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name} (Cap: {a.capacity})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Date</label>
              <div className="relative">
                <CalendarDays className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="pl-10"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Time Slot</label>
              <Select value={timeSlot} onValueChange={setTimeSlot} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select time slot" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map(slot => (
                    <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Purpose</label>
              <Textarea
                value={purpose}
                onChange={e => setPurpose(e.target.value)}
                placeholder="Describe the purpose of booking..."
                required
                maxLength={500}
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full gradient-primary text-primary-foreground font-semibold h-11"
            >
              {submitting ? 'Submitting...' : 'Submit Booking Request'}
            </Button>
          </form>
        </motion.div>

        {/* My Bookings */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="text-lg font-display font-semibold">My Bookings</h3>
            <div className="flex items-center gap-2 flex-wrap">
              {selectMode ? (
                <>
                  <Button variant="outline" size="sm" onClick={selectAll}>
                    {selected.size === filteredBookings.length ? (
                      <><CheckSquare className="h-4 w-4 mr-2" />Deselect All</>
                    ) : (
                      <><Square className="h-4 w-4 mr-2" />Select All</>
                    )}
                  </Button>
                  {selected.size > 0 && (
                    <Button variant="destructive" size="sm" onClick={confirmDelete}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete ({selected.size})
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={exitSelectMode}>
                    Cancel
                  </Button>
                </>
              ) : (
                filteredBookings.length > 0 && (
                  <Button variant="outline" size="sm" onClick={() => setSelectMode(true)}>
                    <Square className="h-4 w-4 mr-2" />
                    Select
                  </Button>
                )
              )}
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <Filter className="h-4 w-4 text-muted-foreground" />
            {['all', 'pending', 'approved', 'rejected'].map(status => (
              <Button
                key={status}
                variant={statusFilter === status ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setStatusFilter(status); setSelected(new Set()); setSelectMode(false); }}
                className="capitalize"
              >
                {status}
              </Button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredBookings.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {statusFilter === 'all' ? 'No bookings yet' : `No ${statusFilter} bookings`}
                </p>
              </div>
            ) : (
              filteredBookings.map((b, i) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`glass-card p-4 cursor-pointer transition-colors ${selected.has(b.id) ? 'ring-2 ring-primary/50 bg-primary/5' : ''}`}
                  onClick={() => selectMode && toggleSelect(b.id)}
                >
                  <div className="flex items-start gap-3">
                    {selectMode && (
                      <div className="pt-1 shrink-0">
                        <Checkbox
                          checked={selected.has(b.id)}
                          onCheckedChange={() => toggleSelect(b.id)}
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-foreground">{b.auditoriums?.name}</p>
                          <p className="text-sm text-muted-foreground">{b.date} • {b.time_slot}</p>
                          <p className="text-sm text-muted-foreground mt-1">{b.purpose}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`status-${b.status} text-xs px-3 py-1 rounded-full font-medium`}>
                            {b.status}
                          </span>
                          {!selectMode && (
                            <Button variant="ghost" size="sm" onClick={() => confirmDeleteSingle(b.id)} className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => { if (!open) { setConfirmOpen(false); setDeleteTargetId(null); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Booking{deleteTargetId ? '' : 's'}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTargetId
                ? 'Are you sure you want to delete this booking? This action cannot be undone.'
                : `Are you sure you want to delete ${selected.size} booking${selected.size > 1 ? 's' : ''}? This action cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
