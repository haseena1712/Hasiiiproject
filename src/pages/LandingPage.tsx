import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, CalendarDays, Bell, Shield, Users, ArrowRight, ArrowLeft, CheckCircle, Activity, Zap, X, LogIn, ClipboardList, UserCheck, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

const APP_NAME = 'Auditorium Utilization & Alert System';

const features = [
  {
    icon: CalendarDays,
    title: 'Smart Scheduling',
    description: 'Book auditoriums with real-time availability and conflict detection.',
  },
  {
    icon: Bell,
    title: 'Instant Alerts',
    description: 'Get notified when your booking is approved, rejected, or updated.',
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    description: 'Admin, management, and user roles with appropriate permissions.',
  },
  {
    icon: Users,
    title: 'Multi-User Support',
    description: 'Handle bookings across departments with centralized management.',
  },
];

const benefits = [
  'Real-time auditorium availability tracking',
  'Automated approval workflows',
  'Calendar view with color-coded bookings',
  'Responsive design for all devices',
];

const floatingVariants = {
  animate: (i: number) => ({
    y: [0, -20, 0],
    transition: {
      duration: 4 + i,
      repeat: Infinity,
      ease: 'easeInOut' as const,
      delay: i * 0.5,
    },
  }),
};

const staggerContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
};

const demoSlides = [
  {
    icon: LogIn,
    title: 'Step 1: Sign Up / Sign In',
    description: 'Create your account or sign in with your email and password. New users are assigned a default "User" role.',
  },
  {
    icon: LayoutDashboard,
    title: 'Step 2: Dashboard Overview',
    description: 'View real-time auditorium status, available halls, pending requests, and your notifications — all at a glance.',
  },
  {
    icon: CalendarDays,
    title: 'Step 3: Book an Auditorium',
    description: 'Select your preferred auditorium, date, time slot, and purpose. Your booking request is submitted for approval.',
  },
  {
    icon: UserCheck,
    title: 'Step 4: Approval Process',
    description: 'Management and admins review booking requests. They can approve or reject with a single click.',
  },
  {
    icon: Bell,
    title: 'Step 5: Get Notified',
    description: 'Receive instant notifications when your booking is approved, rejected, or when there are schedule changes.',
  },
  {
    icon: ClipboardList,
    title: 'Step 6: Track & Manage',
    description: 'Use the calendar view to see all bookings color-coded by status. Admins can manage users, roles, and auditoriums.',
  },
];

export default function LandingPage() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  const openDemo = () => { setSlideIndex(0); setDemoOpen(true); };
  const nextSlide = () => setSlideIndex((i) => Math.min(i + 1, demoSlides.length - 1));
  const prevSlide = () => setSlideIndex((i) => Math.max(i - 1, 0));

  return (
    // <div className="min-h-screen gradient-bg overflow-hidden">
    <div className="min-h-screen overflow-hidden bg-[url('/bg2.jpeg')] bg-cover bg-center">
      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full px-6 py-4 flex items-center justify-between max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-2">
          <Building2 className="h-8 w-8 text-primary" />
          <span className="text-lg font-display font-bold gradient-text hidden sm:block">
            {APP_NAME}
          </span>
          <span className="text-lg font-display font-bold gradient-text sm:hidden">AUAS</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin-login">
            <Button variant="ghost" className="font-medium">Admin Login</Button>
          </Link>
          <Link to="/login">
            <Button variant="ghost" className="font-medium">User Sign In</Button>
          </Link>
          <Link to="/login">
            <Button className="gradient-primary text-primary-foreground font-semibold">
              Get Started
            </Button>
          </Link>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-16 pb-28 text-center">
        {/* Floating background shapes */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              custom={i}
              variants={floatingVariants}
              animate="animate"
              className="absolute rounded-full bg-primary/5 blur-xl"
              style={{
                width: `${100 + i * 80}px`,
                height: `${100 + i * 80}px`,
                top: `${5 + i * 12}%`,
                left: `${5 + i * 20}%`,
              }}
            />
          ))}
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="relative z-10"
        >
          <motion.div variants={fadeUp}>
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 border border-primary/20">
              <Activity className="h-4 w-4 animate-pulse" />
              Streamline your auditorium management
            </div>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-4xl sm:text-5xl lg:text-7xl font-display font-bold text-foreground leading-tight mb-6"
          >
            <span className="block">Auditorium Utilization</span>
            <span className="gradient-text">&amp; Alert System</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12"
          >
            A modern platform for scheduling auditoriums with real-time status tracking,
            role-based approvals, and instant notifications — all in one place.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/login">
              <Button size="lg" className="gradient-primary text-primary-foreground font-semibold h-14 px-10 text-base shadow-lg hover:shadow-xl transition-shadow">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-14 px-10 text-base border-border/60" onClick={openDemo}>
              <Zap className="mr-2 h-5 w-5 text-primary" />
              View Demo
            </Button>
          </motion.div>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="relative z-10 mt-20 grid grid-cols-3 gap-4 max-w-xl mx-auto"
        >
          {[
            { value: '100%', label: 'Real-time' },
            { value: '24/7', label: 'Availability' },
            { value: 'Instant', label: 'Alerts' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-4 text-center hover-scale">
              <p className="text-xl sm:text-2xl font-display font-bold gradient-text">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-3">
            Everything You Need
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Powerful features to simplify auditorium booking and management.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className="glass-card-strong p-6 text-center hover:shadow-xl transition-shadow cursor-default"
              >
                <motion.div
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="h-14 w-14 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4"
                >
                  <Icon className="h-7 w-7 text-primary-foreground" />
                </motion.div>
                <h3 className="font-display font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card-strong p-8 sm:p-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
        >
          <div>
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">
              Why Choose AUAS?
            </h2>
            <p className="text-muted-foreground mb-6">
              Designed to make auditorium management simple, transparent, and efficient for everyone.
            </p>
            <ul className="space-y-4">
              {benefits.map((b, i) => (
                <motion.li
                  key={b}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 text-foreground"
                >
                  <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                  <span className="text-sm">{b}</span>
                </motion.li>
              ))}
            </ul>
          </div>
          <div className="flex justify-center">
            <motion.div
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="gradient-hero rounded-2xl p-10 text-center w-full max-w-xs relative overflow-hidden"
            >
              <div className="absolute inset-0 opacity-20">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute rounded-full bg-primary-foreground/20"
                    animate={{ y: [0, -15, 0] }}
                    transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                      width: `${60 + i * 40}px`,
                      height: `${60 + i * 40}px`,
                      top: `${20 + i * 20}%`,
                      left: `${10 + i * 25}%`,
                    }}
                  />
                ))}
              </div>
              <div className="relative z-10">
                <Building2 className="h-16 w-16 text-primary-foreground mx-auto mb-4" />
                <p className="text-2xl font-display font-bold text-primary-foreground mb-1">Simple</p>
                <p className="text-primary-foreground/70 text-sm">Book in seconds, manage with ease</p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <span className="font-display font-semibold text-foreground">{APP_NAME}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Demo Dialog */}
      <Dialog open={demoOpen} onOpenChange={setDemoOpen}>
        <DialogContent className="sm:max-w-lg p-0 overflow-hidden border-border/50">
          <div className="relative">
            {/* Progress bar */}
            <div className="h-1 bg-muted">
              <motion.div
                className="h-full gradient-primary"
                initial={false}
                animate={{ width: `${((slideIndex + 1) / demoSlides.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slideIndex}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.25 }}
                  className="text-center"
                >
                  {(() => {
                    const slide = demoSlides[slideIndex];
                    const Icon = slide.icon;
                    return (
                      <>
                        <div className="h-16 w-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6">
                          <Icon className="h-8 w-8 text-primary-foreground" />
                        </div>
                        <h3 className="text-xl font-display font-bold text-foreground mb-3">
                          {slide.title}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {slide.description}
                        </p>
                      </>
                    );
                  })()}
                </motion.div>
              </AnimatePresence>

              {/* Dots */}
              <div className="flex items-center justify-center gap-2 mt-8">
                {demoSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlideIndex(i)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === slideIndex ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={prevSlide}
                  disabled={slideIndex === 0}
                  className="gap-1"
                >
                  <ArrowLeft className="h-4 w-4" /> Previous
                </Button>

                {slideIndex === demoSlides.length - 1 ? (
                  <Link to="/login">
                    <Button size="sm" className="gradient-primary text-primary-foreground gap-1">
                      Get Started <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <Button
                    size="sm"
                    onClick={nextSlide}
                    className="gradient-primary text-primary-foreground gap-1"
                  >
                    Next <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
