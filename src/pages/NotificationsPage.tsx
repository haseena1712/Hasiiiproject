import { useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { motion } from 'framer-motion';
import { Bell, BellOff, Check, CheckCheck, Trash2, Square, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardLayout from '@/components/DashboardLayout';
import { formatDistanceToNow } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, deleteNotifications, unreadCount } = useNotifications();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [selectMode, setSelectMode] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selected.size === notifications.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(notifications.map(n => n.id)));
    }
  };

  const confirmDelete = () => setConfirmOpen(true);

  const confirmDeleteSingle = (id: string) => {
    setDeleteTargetId(id);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    const ids = deleteTargetId ? [deleteTargetId] : Array.from(selected);
    await deleteNotifications(ids);
    toast.success(`${ids.length} notification${ids.length > 1 ? 's' : ''} deleted`);
    setSelected(new Set());
    setSelectMode(false);
    setDeleteTargetId(null);
    setConfirmOpen(false);
  };

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelected(new Set());
  };

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8 flex-wrap gap-3"
      >
        <h2 className="text-3xl font-display font-bold text-foreground">Notifications</h2>
        <div className="flex items-center gap-2 flex-wrap">
          {selectMode ? (
            <>
              <Button variant="outline" size="sm" onClick={selectAll}>
                {selected.size === notifications.length ? (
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
            <>
              {notifications.length > 0 && (
                <Button variant="outline" size="sm" onClick={() => setSelectMode(true)}>
                  <Square className="h-4 w-4 mr-2" />
                  Select
                </Button>
              )}
              {unreadCount > 0 && (
                <Button variant="outline" size="sm" onClick={markAllAsRead}>
                  <CheckCheck className="h-4 w-4 mr-2" />
                  Mark all read
                </Button>
              )}
            </>
          )}
        </div>
      </motion.div>

      {notifications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-12 text-center"
        >
          <BellOff className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-display font-semibold mb-2">No Notifications</h3>
          <p className="text-muted-foreground">You're all caught up!</p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`glass-card p-5 flex items-start gap-4 cursor-pointer transition-colors ${
                !n.read ? 'border-l-4 border-l-primary' : ''
              } ${selected.has(n.id) ? 'ring-2 ring-primary/50 bg-primary/5' : ''}`}
              onClick={() => selectMode && toggleSelect(n.id)}
            >
              {selectMode && (
                <div className="pt-1 shrink-0">
                  <Checkbox
                    checked={selected.has(n.id)}
                    onCheckedChange={() => toggleSelect(n.id)}
                  />
                </div>
              )}
              <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${n.read ? 'bg-muted' : 'gradient-primary'}`}>
                <Bell className={`h-5 w-5 ${n.read ? 'text-muted-foreground' : 'text-primary-foreground'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${n.read ? 'text-muted-foreground' : 'text-foreground font-medium'}`}>
                  {n.message}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                </p>
              </div>
              {!selectMode && (
                <div className="flex items-center gap-1 shrink-0">
                  {!n.read && (
                    <Button variant="ghost" size="sm" onClick={() => markAsRead(n.id)}>
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => confirmDeleteSingle(n.id)} className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={(open) => { if (!open) { setConfirmOpen(false); setDeleteTargetId(null); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Notification{deleteTargetId ? '' : 's'}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTargetId
                ? 'Are you sure you want to delete this notification? This action cannot be undone.'
                : `Are you sure you want to delete ${selected.size} notification${selected.size > 1 ? 's' : ''}? This action cannot be undone.`}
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
