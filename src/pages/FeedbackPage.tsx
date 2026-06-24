import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAuditoriums } from '@/hooks/useAuditoriums';
import { useFeedback } from '@/hooks/useFeedback';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { MessageSquare, Star, Send, Filter, BarChart3, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import DashboardLayout from '@/components/DashboardLayout';

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" onClick={() => onChange(n)} className="transition-transform hover:scale-110">
          <Star className={`h-6 w-6 ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
        </button>
      ))}
    </div>
  );
}

function StarDisplay({ value }: { value: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} className={`h-3 w-3 ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
      ))}
    </div>
  );
}

export default function FeedbackPage() {
  const { user, role } = useAuth();
  const { auditoriums } = useAuditoriums();
  const { feedbacks, refetch } = useFeedback();

  const isAdminOrMgmt = role === 'admin' || role === 'management';

  // Auditorium review state
  const [auditoriumId, setAuditoriumId] = useState('');
  const [rating, setRating] = useState(0);
  const [reviewMsg, setReviewMsg] = useState('');

  // General feedback state
  const [generalMsg, setGeneralMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Admin filter state
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [auditoriumFilter, setAuditoriumFilter] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');

  const submitAuditoriumReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !auditoriumId || rating === 0) {
      toast.error('Please select an auditorium and rating');
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from('feedback').insert({
      user_id: user.id,
      type: 'auditorium',
      auditorium_id: auditoriumId,
      rating,
      message: reviewMsg,
    });
    if (error) toast.error('Failed to submit review');
    else {
      toast.success('Review submitted!');
      setAuditoriumId(''); setRating(0); setReviewMsg('');
      refetch();
    }
    setSubmitting(false);
  };

  const submitGeneralFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !generalMsg.trim()) {
      toast.error('Please enter your feedback');
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from('feedback').insert({
      user_id: user.id,
      type: 'general',
      message: generalMsg,
    });
    if (error) toast.error('Failed to submit feedback');
    else {
      toast.success('Feedback submitted!');
      setGeneralMsg('');
      refetch();
    }
    setSubmitting(false);
  };

  // Admin analytics
  const analytics = useMemo(() => {
    const auditoriumFeedbacks = feedbacks.filter(f => f.type === 'auditorium' && f.rating);
    const avgRating = auditoriumFeedbacks.length > 0
      ? (auditoriumFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / auditoriumFeedbacks.length).toFixed(1)
      : '—';

    const ratingDist = [1, 2, 3, 4, 5].map(r => ({
      rating: r,
      count: auditoriumFeedbacks.filter(f => f.rating === r).length,
    }));

    const byAuditorium = auditoriums.map(a => {
      const reviews = auditoriumFeedbacks.filter(f => f.auditorium_id === a.id);
      const avg = reviews.length > 0
        ? (reviews.reduce((s, f) => s + (f.rating || 0), 0) / reviews.length).toFixed(1)
        : null;
      return { name: a.name, count: reviews.length, avg };
    }).filter(a => a.count > 0).sort((a, b) => b.count - a.count);

    return {
      total: feedbacks.length,
      auditoriumCount: auditoriumFeedbacks.length,
      generalCount: feedbacks.filter(f => f.type === 'general').length,
      avgRating,
      ratingDist,
      byAuditorium,
    };
  }, [feedbacks, auditoriums]);

  // Filtered feedbacks for admin view
  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter(f => {
      if (typeFilter !== 'all' && f.type !== typeFilter) return false;
      if (auditoriumFilter !== 'all' && f.auditorium_id !== auditoriumFilter) return false;
      if (ratingFilter !== 'all' && f.rating !== Number(ratingFilter)) return false;
      return true;
    });
  }, [feedbacks, typeFilter, auditoriumFilter, ratingFilter]);

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-3xl font-display font-bold text-foreground mb-8">Feedback</h2>
      </motion.div>

      <Tabs defaultValue={isAdminOrMgmt ? 'admin' : 'auditorium'} className="space-y-6">
        <TabsList>
          {isAdminOrMgmt && <TabsTrigger value="admin">All Feedback</TabsTrigger>}
          {isAdminOrMgmt && <TabsTrigger value="analytics">Analytics</TabsTrigger>}
          <TabsTrigger value="auditorium">Rate Auditorium</TabsTrigger>
          <TabsTrigger value="general">General Feedback</TabsTrigger>
          <TabsTrigger value="history">My Feedback</TabsTrigger>
        </TabsList>

        {/* Admin: All Feedback */}
        {isAdminOrMgmt && (
          <TabsContent value="admin">
            <div className="space-y-4">
              {/* Filters */}
              <div className="glass-card p-4 flex flex-wrap items-center gap-3">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[150px]"><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="auditorium">Auditorium</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={auditoriumFilter} onValueChange={setAuditoriumFilter}>
                  <SelectTrigger className="w-[180px]"><SelectValue placeholder="Auditorium" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Auditoriums</SelectItem>
                    {auditoriums.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger className="w-[130px]"><SelectValue placeholder="Rating" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    {[5, 4, 3, 2, 1].map(r => <SelectItem key={r} value={String(r)}>{r} Star{r > 1 ? 's' : ''}</SelectItem>)}
                  </SelectContent>
                </Select>
                <span className="text-sm text-muted-foreground ml-auto">{filteredFeedbacks.length} result{filteredFeedbacks.length !== 1 ? 's' : ''}</span>
              </div>

              {filteredFeedbacks.length === 0 ? (
                <div className="glass-card p-8 text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No feedback matches filters</p>
                </div>
              ) : (
                filteredFeedbacks.map((f, i) => (
                  <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="glass-card p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${f.type === 'auditorium' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'}`}>
                            {f.type === 'auditorium' ? f.auditoriums?.name || 'Auditorium' : 'General'}
                          </span>
                          <span className="text-xs text-muted-foreground">by {f.profiles?.name || 'Unknown'}</span>
                          <span className="text-xs text-muted-foreground">({f.profiles?.email || ''})</span>
                        </div>
                        {f.rating && <StarDisplay value={f.rating} />}
                        <p className="text-sm text-foreground mt-1">{f.message || <span className="italic text-muted-foreground">No message</span>}</p>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">{new Date(f.created_at).toLocaleDateString()}</span>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </TabsContent>
        )}

        {/* Admin: Analytics */}
        {isAdminOrMgmt && (
          <TabsContent value="analytics">
            <div className="space-y-6">
              {/* Summary cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: <MessageSquare className="h-6 w-6 text-primary-foreground" />, label: 'Total Feedback', value: analytics.total },
                  { icon: <Star className="h-6 w-6 text-primary-foreground" />, label: 'Avg Rating', value: analytics.avgRating },
                  { icon: <BarChart3 className="h-6 w-6 text-primary-foreground" />, label: 'Auditorium Reviews', value: analytics.auditoriumCount },
                  { icon: <Users className="h-6 w-6 text-primary-foreground" />, label: 'General Feedback', value: analytics.generalCount },
                ].map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center">{s.icon}</div>
                      <div>
                        <p className="text-2xl font-display font-bold text-foreground">{s.value}</p>
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Rating distribution */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
                <h3 className="text-lg font-display font-semibold mb-4">Rating Distribution</h3>
                <div className="space-y-3">
                  {analytics.ratingDist.reverse().map(({ rating: r, count }) => {
                    const maxCount = Math.max(...analytics.ratingDist.map(d => d.count), 1);
                    return (
                      <div key={r} className="flex items-center gap-3">
                        <div className="flex items-center gap-1 w-20">
                          <span className="text-sm font-medium">{r}</span>
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        </div>
                        <div className="flex-1 h-6 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(count / maxCount) * 100}%` }}
                            transition={{ delay: 0.5, duration: 0.5 }}
                            className="h-full gradient-primary rounded-full"
                          />
                        </div>
                        <span className="text-sm font-medium text-muted-foreground w-8 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Per-auditorium breakdown */}
              {analytics.byAuditorium.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
                  <h3 className="text-lg font-display font-semibold mb-4">Auditorium Ratings</h3>
                  <div className="space-y-3">
                    {analytics.byAuditorium.map(a => (
                      <div key={a.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                        <div>
                          <p className="font-medium text-foreground">{a.name}</p>
                          <p className="text-xs text-muted-foreground">{a.count} review{a.count > 1 ? 's' : ''}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          <span className="text-lg font-bold text-foreground">{a.avg}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </TabsContent>
        )}

        <TabsContent value="auditorium">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card-strong p-8 max-w-lg">
            <h3 className="text-lg font-display font-semibold mb-6">Rate an Auditorium</h3>
            <form onSubmit={submitAuditoriumReview} className="space-y-5">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">Auditorium</label>
                <Select value={auditoriumId} onValueChange={setAuditoriumId} required>
                  <SelectTrigger><SelectValue placeholder="Select auditorium" /></SelectTrigger>
                  <SelectContent>
                    {auditoriums.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">Rating</label>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">Review (optional)</label>
                <Textarea value={reviewMsg} onChange={e => setReviewMsg(e.target.value)} placeholder="Share your experience..." maxLength={500} />
              </div>
              <Button type="submit" disabled={submitting} className="w-full gradient-primary text-primary-foreground">
                <Send className="h-4 w-4 mr-2" />{submitting ? 'Submitting...' : 'Submit Review'}
              </Button>
            </form>
          </motion.div>
        </TabsContent>

        <TabsContent value="general">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card-strong p-8 max-w-lg">
            <h3 className="text-lg font-display font-semibold mb-6">General Feedback</h3>
            <form onSubmit={submitGeneralFeedback} className="space-y-5">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">Your Feedback</label>
                <Textarea value={generalMsg} onChange={e => setGeneralMsg(e.target.value)} placeholder="Suggestions, complaints, or ideas..." required maxLength={1000} rows={5} />
              </div>
              <Button type="submit" disabled={submitting} className="w-full gradient-primary text-primary-foreground">
                <Send className="h-4 w-4 mr-2" />{submitting ? 'Submitting...' : 'Submit Feedback'}
              </Button>
            </form>
          </motion.div>
        </TabsContent>

        <TabsContent value="history">
          <div className="space-y-4">
            {feedbacks.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No feedback submitted yet</p>
              </div>
            ) : (
              feedbacks.map((f, i) => (
                <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${f.type === 'auditorium' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'}`}>
                        {f.type === 'auditorium' ? f.auditoriums?.name || 'Auditorium' : 'General'}
                      </span>
                      {f.rating && <StarDisplay value={f.rating} />}
                      <p className="text-sm text-foreground mt-1">{f.message}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{new Date(f.created_at).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
