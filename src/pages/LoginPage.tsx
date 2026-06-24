import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Building2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isSignUp) {
      // Check if email already exists by trying to sign in first
      const { error: signInCheck } = await signIn(email, password);
      if (!signInCheck) {
        // Sign in succeeded — account already exists
        toast.error('An account with this email already exists. Try signing in or use a different email.');
        await (await import('@/integrations/supabase/client')).supabase.auth.signOut();
        setLoading(false);
        return;
      }
      
      const { error } = await signUp(email, password, name);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Account created successfully!');
        navigate('/dashboard');
      }
    } else {
      const { error } = await signIn(email, password);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Welcome back!');
        navigate('/dashboard');
      }
    }
    setLoading(false);
  };

  return (
    // <div className="min-h-screen flex">
    <div className="min-h-screen flex bg-[url('/bg.jepg')] bg-cover bg-center">
      {/* Left Panel - Branding */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 gradient-hero relative overflow-hidden items-center justify-center p-12"
      >
        <div className="absolute inset-0 opacity-20">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-primary-foreground/10 animate-float"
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

        <div className="relative z-10 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Link to="/" className="block">
              <Building2 className="w-20 h-20 text-primary-foreground mx-auto mb-6" />
              <h1 className="text-4xl font-display font-bold text-primary-foreground mb-4">
                Auditorium Utilization & Alert System
              </h1>
            </Link>
            <p className="text-primary-foreground/80 text-lg max-w-md">
              Streamline your auditorium bookings with real-time availability,
              smart scheduling, and automated alerts.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-12 grid grid-cols-3 gap-6"
          >
            {[
              { label: 'Real-time', value: 'Updates' },
              { label: 'Smart', value: 'Scheduling' },
              { label: 'Instant', value: 'Alerts' },
            ].map((item) => (
              <div key={item.label} className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-primary-foreground font-semibold">{item.value}</p>
                <p className="text-primary-foreground/60 text-sm">{item.label}</p>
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
  className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-[url('/bg.jpeg')] bg-cover bg-center"
>
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <Link to="/" className="lg:hidden text-center mb-8 block">
            <Building2 className="w-12 h-12 text-primary mx-auto mb-3" />
            <h1 className="text-2xl font-display font-bold gradient-text">AUAS</h1>
          </Link>

          <div className="glass-card-strong p-8">
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {isSignUp ? 'Sign up to get started' : 'Sign in to your account'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="relative"
                >
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10"
                    required
                  />
                </motion.div>
              )}

              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Email address"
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
                className="w-full gradient-primary text-primary-foreground font-semibold h-11"
              >
                {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 text-center space-y-2">
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
              </button>
              {!isSignUp && (
                <div className="space-y-1">
                  <div>
                    <Link
                      to="/change-password"
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      Forgot Password? Change it here
                    </Link>
                  </div>
                  <div>
                    <Link
                      to="/admin-login"
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      Admin? Sign in here
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
