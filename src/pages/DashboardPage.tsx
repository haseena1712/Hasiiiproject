import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { useAuditoriums } from '@/hooks/useAuditoriums';
import { useNotifications } from '@/hooks/useNotifications';
import { useEvents } from '@/hooks/useEvents';
import { motion } from 'framer-motion';
import {
  CalendarDays, Building2, Bell, CheckCircle, Clock, XCircle, Users, Activity, Calendar,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import DashboardLayout from '@/components/DashboardLayout';
import AuditoriumStatusGrid from '@/components/AuditoriumStatusGrid';
import BookingCalendar from '@/components/BookingCalendar';

const statCard = (icon: React.ReactNode, label: string, value: string | number, index: number) => (
  <motion.div
    key={label}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    className="glass-card p-6"
  >
    <div className="flex items-center gap-4">
    {/* <div
  className="min-h-screen"
  style={{
    backgroundImage: "url('publi/bg.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
  }}
> */}
      <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  </motion.div>
);

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const { role, profile } = useAuth();
  const { bookings } = useBookings();
  const { auditoriums } = useAuditoriums();
  const { unreadCount } = useNotifications();
  const { events } = useEvents();

  const pending = bookings.filter(b => b.status === 'pending').length;
  const approved = bookings.filter(b => b.status === 'approved').length;
  const rejected = bookings.filter(b => b.status === 'rejected').length;
  const available = auditoriums.filter(a => a.status === 'available').length;


  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-3xl font-display font-bold text-foreground mb-1">
          Welcome, {profile?.name || 'User'}!
        </h2>
        <p className="text-muted-foreground mb-8 capitalize">{role} Dashboard</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCard(
          <Building2 className="h-6 w-6 text-primary-foreground" />,
          'Available Halls',
          available,
          0
        )}
        {statCard(
          <Clock className="h-6 w-6 text-primary-foreground" />,
          'Pending Requests',
          pending,
          1
        )}
        {statCard(
          <CheckCircle className="h-6 w-6 text-primary-foreground" />,
          'Approved',
          approved,
          2
        )}
        {statCard(
          <Bell className="h-6 w-6 text-primary-foreground" />,
          'Notifications',
          unreadCount,
          3
        )}
      </div>

      {/* Auditorium Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h3 className="text-xl font-display font-semibold text-foreground mb-4">
          Real-Time Auditorium Status
        </h3>
        <AuditoriumStatusGrid selectedDate={selectedDate} />

        {/* Booking Calendar */}
        <div className="mt-8">
          <BookingCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        </div>
      </motion.div>

      {/* Recent Bookings */}
      {bookings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <h3 className="text-xl font-display font-semibold text-foreground mb-4">
            Recent Bookings
          </h3>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Auditorium</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Time</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.slice(0, 5).map((b) => (
                    <tr key={b.id} className="border-b border-border/30 last:border-0">
                      <td className="p-4 text-sm font-medium">{b.auditoriums?.name || '—'}</td>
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

      {/* Upcoming Events */}
      {events.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-display font-semibold text-foreground">Upcoming Events</h3>
            <Link to="/events">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.filter(e => new Date(e.event_date) >= new Date(new Date().toDateString())).slice(0, 3).map((ev, i) => (
              <div key={ev.id} className="glass-card p-5">
                <h4 className="font-semibold text-foreground">{ev.title}</h4>
                <div className="text-sm text-muted-foreground mt-2 space-y-1">
                  <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />{ev.event_date}</div>
                  <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" />{ev.time_slot}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </DashboardLayout>
  );
}
