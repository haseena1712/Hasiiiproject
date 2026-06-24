import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { Mail, Lock, ShieldCheck, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await signIn(email, password);
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    // Verify user has admin or management role
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('Authentication failed.');
      setLoading(false);
      return;
    }

    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (!roleData || (roleData.role !== 'admin' && roleData.role !== 'management')) {
      toast.error('Access denied. This login is for administrators only.');
      await supabase.auth.signOut();
      setLoading(false);
      return;
    }

    toast.success('Welcome back, Admin!');
    navigate('/dashboard');
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Admin Branding (dark slate + amber) */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 gradient-admin relative overflow-hidden items-center justify-center p-12"
      >
        <div className="absolute inset-0 opacity-10">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-[hsl(var(--admin-primary))]/20 animate-float"
              style={{
                width: `${80 + i * 60}px`,
                height: `${80 + i * 60}px`,
                top: `${10 + i * 15}%`,
                left: `${10 + i * 18}%`,
                animationDelay: `${i * 1.2}s`,
              }}
            />
          ))}
        </div>

        {/* Decorative geometric shapes */}
        <div className="absolute top-10 right-10 w-32 h-32 border border-[hsl(var(--admin-primary))]/20 rounded-2xl rotate-12" />
        <div className="absolute bottom-20 left-10 w-24 h-24 border border-[hsl(var(--admin-primary))]/15 rounded-full" />
        <div className="absolute top-1/3 right-1/4 w-16 h-16 bg-[hsl(var(--admin-primary))]/10 rounded-lg rotate-45" />

        <div className="relative z-10 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Link to="/" className="block">
              <div className="w-24 h-24 gradient-admin-accent rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[hsl(var(--admin-primary))]/30">
                <ShieldCheck className="w-14 h-14 text-[hsl(var(--admin-primary-foreground))]" />
              </div>
              <h1 className="text-4xl font-display font-bold text-white mb-4">
                Admin Portal
              </h1>
            </Link>
            <p className="text-white/60 text-lg max-w-md">
              Manage auditoriums, approve bookings, and oversee the entire system from one place.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-12 grid grid-cols-3 gap-6"
          >
            {[
              { label: 'Manage', value: 'Users' },
              { label: 'Approve', value: 'Bookings' },
              { label: 'Control', value: 'System' },
            ].map((item) => (
              <div key={item.label} className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <p className="text-[hsl(var(--admin-primary))] font-semibold">{item.value}</p>
                <p className="text-white/40 text-sm">{item.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Right Panel - Form */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        // className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 gradient-admin-bg"
        className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-[url('/bg4.jpg')] bg-cover bg-center"
      >
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-[hsl(var(--admin-primary))] transition-colors mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <Link to="/" className="lg:hidden text-center mb-8 block">
            <div className="w-14 h-14 gradient-admin-accent rounded-xl flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-8 h-8 text-[hsl(var(--admin-primary-foreground))]" />
            </div>
            <h1 className="text-2xl font-display font-bold gradient-admin-text">Admin Portal</h1>
          </Link>

          <div className="glass-card-strong p-8 border-[hsl(var(--admin-primary))]/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 gradient-admin-accent rounded-lg flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-[hsl(var(--admin-primary-foreground))]" />
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground">
                Admin Sign In
              </h2>
            </div>
            <p className="text-muted-foreground mb-6">
              Sign in with your administrator credentials
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Admin email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full gradient-admin-accent text-[hsl(var(--admin-primary-foreground))] font-semibold h-11 shadow-lg shadow-[hsl(var(--admin-primary))]/20 hover:shadow-xl hover:shadow-[hsl(var(--admin-primary))]/30 transition-shadow"
              >
                {loading ? 'Verifying...' : 'Sign In as Admin'}
              </Button>
            </form>

            <div className="mt-6 text-center space-y-2">
              <div>
                <Link
                  to="/change-password"
                  className="text-sm text-muted-foreground hover:text-[hsl(var(--admin-primary))] transition-colors"
                >
                  Forgot Password? Change it here
                </Link>
              </div>
              <div>
                <Link
                  to="/login"
                  className="text-sm text-muted-foreground hover:text-[hsl(var(--admin-primary))] transition-colors"
                >
                  Not an admin? Sign in as User
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}