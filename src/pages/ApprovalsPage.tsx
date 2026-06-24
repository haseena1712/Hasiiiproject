import { useBookings } from '@/hooks/useBookings';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import DashboardLayout from '@/components/DashboardLayout';

export default function ApprovalsPage() {
  const { bookings, refetch } = useBookings();
  const pendingBookings = bookings.filter(b => b.status === 'pending');

  const handleAction = async (bookingId: string, userId: string, status: 'approved' | 'rejected', audName: string) => {
    const { error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', bookingId);

    if (error) {
      toast.error('Failed to update booking');
      return;
    }

    // Create notifications for both user and admin
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    const notifications = [
      {
        user_id: userId,
        message: `Your booking for ${audName} has been ${status}.`,
      },
    ];
    // Notify admin too (if admin is not the same user)
    if (currentUser && currentUser.id !== userId) {
      notifications.push({
        user_id: currentUser.id,
        message: `You ${status} a booking for ${audName}.`,
      });
    }
    await supabase.from('notifications').insert(notifications);

    toast.success(`Booking ${status}`);
    refetch();
  };

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-3xl font-display font-bold text-foreground mb-8">Booking Approvals</h2>
      </motion.div>

      {pendingBookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-12 text-center"
        >
          <CheckCircle className="h-16 w-16 text-status-approved mx-auto mb-4" />
          <h3 className="text-xl font-display font-semibold mb-2">All Caught Up!</h3>
          <p className="text-muted-foreground">No pending booking requests</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {pendingBookings.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card-strong p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-status-pending" />
                    <span className="status-pending text-xs px-2 py-0.5 rounded-full font-medium">Pending</span>
                  </div>
                  <h4 className="font-display font-semibold text-foreground">{b.auditoriums?.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {b.date} • {b.time_slot}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    <span className="font-medium">Requested by:</span> {b.profiles?.name || b.profiles?.email}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    <span className="font-medium">Purpose:</span> {b.purpose}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleAction(b.id, b.user_id, 'approved', b.auditoriums?.name || '')}
                    className="gradient-accent text-accent-foreground"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleAction(b.id, b.user_id, 'rejected', b.auditoriums?.name || '')}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* All Bookings Table */}
      {bookings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <h3 className="text-xl font-display font-semibold text-foreground mb-4">All Bookings</h3>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">User</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Auditorium</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Time</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id} className="border-b border-border/30 last:border-0">
                      <td className="p-4 text-sm">{b.profiles?.name || '—'}</td>
                      <td className="p-4 text-sm">{b.auditoriums?.name || '—'}</td>
                      <td className="p-4 text-sm text-muted-foreground">{b.date}</td>
                      <td className="p-4 text-sm text-muted-foreground">{b.time_slot}</td>
                      <td className="p-4">
                        <span className={`status-${b.status} text-xs px-3 py-1 rounded-full font-medium`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </DashboardLayout>
  );
}
