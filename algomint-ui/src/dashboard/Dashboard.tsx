import { apiFetch } from '../utils/api';
/**
 * Dashboard.tsx — Root dashboard shell.
 *
 * Renders a fixed sidebar on desktop (collapsible on mobile) and
 * a content area that swaps between sub-pages based on activeSection state.
 * Header shows clickable course pills — clicking one switches the active course dashboard.
 */

import { useState, useEffect, type FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardHome from './DashboardHome';
import Training from './Training';
import Assignments from './Assignments';
import Attendance from './Attendance';
import Project from './Project';
import Progress from './Progress';
import Assessments from './Assessments';
import Certificates from './Certificates';
import Profile from './Profile';
import Notifications from './Notifications';
import ProfileCompletionModal from './ProfileCompletionModal';
import AdminPanel from './AdminPanel';

interface DashboardProps {
  userName: string;
  userEmail: string;
  isAdmin?: boolean;
  onLogout: () => void;
  onBackToHome: () => void;
}

type Section =
  | 'home'
  | 'training'
  | 'assignments'
  | 'project'
  | 'progress'
  | 'attendance'
  | 'assessments'
  | 'certificates'
  | 'profile'
  | 'notifications'
  | 'admin';

interface NavItem {
  id: Section;
  label: string;
  icon: React.ReactNode;
}

const COURSE_META: Record<string, { title: string; icon: string }> = {
  'python': { title: 'Python Programming', icon: '🐍' },
  'full-stack': { title: 'Full Stack Web Dev', icon: '⚡' },
  'dsa-cpp': { title: 'DSA with C++', icon: '🧮' },
  'java': { title: 'Java Development', icon: '☕' },
};

// ─── Sidebar nav items ────────────────────────────────────────────────────────
const navItems: NavItem[] = [
  {
    id: 'home',
    label: 'Dashboard',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    id: 'training',
    label: 'Training',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
    ),
  },
  {
    id: 'assignments',
    label: 'Assignments',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
  {
    id: 'project',
    label: 'Project',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
  },
  {
    id: 'progress',
    label: 'Progress',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
  },
  {
    id: 'attendance',
    label: 'Attendance',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
  },
  {
    id: 'assessments',
    label: 'Assessments',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  },
  {
    id: 'certificates',
    label: 'Certificates',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
      </svg>
    ),
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
      </svg>
    ),
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      </svg>
    ),
  },
];

// ─── Dashboard ────────────────────────────────────────────────────────────────
const Dashboard: FC<DashboardProps> = ({ userName, userEmail, isAdmin, onLogout, onBackToHome }) => {
  const [activeSection, setActiveSection] = useState<Section>('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userCourses, setUserCourses] = useState<string[]>([]);
  const [activeCourse, setActiveCourse] = useState<string>('');
  const [profileLoading, setProfileLoading] = useState(true);

  // Profile Modal State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isProfileModalDismissible, setIsProfileModalDismissible] = useState(false);
  const [profileInitialData, setProfileInitialData] = useState<any>(null);

  // ACCESS CONTROL STATE: tracks if user has paid, verified, or is pending verification
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'verified' | 'none' | null>(null);

  // Fetch profile to get enrolled courses and check completion status
  useEffect(() => {
    const token = "cookie";
    if (!token) {
      onLogout();
      setProfileLoading(false);
      return;
    }

    // Fetch user payment status on component mount to toggle dashboard lock
    apiFetch('/api/user/payment-status', {
      headers: { Authorization: token },
    })
      .then((r) => {
        if (r.status === 401) {
          onLogout();
          throw new Error('Unauthorized');
        }
        return r.json();
      })
      .then((data) => {
        if (data && data.paymentStatus) {
          setPaymentStatus(data.paymentStatus);
        } else {
          setPaymentStatus('none');
        }
      })
      .catch((err) => {
        console.error('Error fetching payment status:', err);
        setPaymentStatus('none');
      });

    // Check completion status for auto-popup
    apiFetch('/api/user/profile/completion-status', {
      headers: { Authorization: token },
    })
      .then((r) => {
        if (r.status === 401) {
          onLogout();
          throw new Error('Unauthorized');
        }
        return r.json();
      })
      .then((statusData) => {
        if (statusData && !statusData.isComplete) {
          let shouldShow = true;
          if (statusData.skippedAt) {
            const skipDate = new Date(statusData.skippedAt);
            const now = new Date();
            const daysSinceSkip = (now.getTime() - skipDate.getTime()) / (1000 * 3600 * 24);
            if (daysSinceSkip < 3) {
              shouldShow = false;
            }
          }
          if (shouldShow) {
            setShowProfileModal(true);
            setIsProfileModalDismissible(false);
          }
        }
      })
      .catch((err) => console.error('Error fetching completion status:', err));

    apiFetch('/dashboard/profile', {
      headers: { Authorization: token },
    })
      .then((r) => {
        if (r.status === 401) {
          onLogout();
          throw new Error('Unauthorized');
        }
        return r.json();
      })
      .then((data) => {
        if (data && data.courses && data.courses.length > 0) {
          setUserCourses(data.courses);
          setActiveCourse(data.courses[0]);
        }
        setProfileInitialData(data);
        setProfileLoading(false);
      })
      .catch(() => setProfileLoading(false));
  }, []);

  // Get initials for avatar
  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const navigate = (section: Section) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

    const renderContent = () => {
    if (profileLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      );
    }
    switch (activeSection) {
      case 'home':        return <DashboardHome userName={userName} onNavigate={navigate} activeCourse={activeCourse} userCourses={userCourses} onSelectCourse={setActiveCourse} />;
      case 'training':    return <Training activeCourse={activeCourse} />;
      case 'assignments': return <Assignments activeCourse={activeCourse} />;
      case 'attendance':  return <Attendance activeCourse={activeCourse} />;
      case 'project':     return <Project activeCourse={activeCourse} />;
      case 'progress':    return <Progress activeCourse={activeCourse} />;
      case 'assessments': return <Assessments activeCourse={activeCourse} />;
      case 'certificates':return <Certificates activeCourse={activeCourse} />;
      case 'profile':     return <Profile />;
      case 'notifications': return <Notifications activeCourse={activeCourse} />;
      case 'admin':         return <AdminPanel />;
      default:            return <DashboardHome userName={userName} onNavigate={navigate} activeCourse={activeCourse} />;
    }
  };

  // FULL SCREEN LOADER: Display a spinner while user profile and payment status is being fetched from the backend
  if (profileLoading || paymentStatus === null) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // SECURITY/ACCESS GATE: If the payment has not been manually verified by the team, block access to the full dashboard.
  // Instead, render a standalone page showing the user's payment state (either pending verification or unpaid).
  if (paymentStatus !== 'verified' && !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col">
        <header className="border-b border-gray-700 bg-gray-900">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-[10px] font-bold text-gray-900">
                AM
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Algomint</p>
                <p className="text-[10px] text-gray-500">Student Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackToHome}
                className="rounded-lg border border-gray-700 px-3 py-1.5 text-xs text-gray-400 transition-colors hover:border-gray-600 hover:text-white"
              >
                ← Home
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg border border-gray-700 px-3 py-1.5 text-xs text-red-400 transition-colors hover:border-gray-600 hover:text-red-300"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          {paymentStatus === 'pending' ? (
            /* STATE A: User submitted receipt/screenshot, but admin verification is still pending */
            <div className="card w-full max-w-md p-8 text-center space-y-5 shadow-2xl border-amber-500/30">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-950/40 text-amber-400 text-3xl animate-pulse">
                ⏳
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white">Payment Verification in Progress</h2>
                <p className="text-sm leading-relaxed text-gray-400">
                  Your payment receipt has been successfully received and is currently being verified by our administration team. 
                  Your student portal will be fully unlocked as soon as the transaction is manually confirmed.
                </p>
              </div>
              <p className="text-xs text-gray-500">
                This verification process usually takes a few hours. Thank you for your patience.
              </p>
              <button 
                type="button" 
                onClick={onBackToHome} 
                className="btn-outline w-full py-2.5 text-sm"
              >
                Go back to Home
              </button>
            </div>
          ) : (
            /* STATE B: No payment record found for this user's email */
            <div className="card w-full max-w-md p-8 text-center space-y-5 shadow-2xl border-red-500/30">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-950/40 text-red-400 text-3xl">
                ⚠️
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white">Payment Required</h2>
                <p className="text-sm leading-relaxed text-gray-400">
                  No active enrollment payment was found for your account. Please complete your registration payment to activate your account and unlock the student dashboard.
                </p>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <button 
                  type="button" 
                  onClick={onBackToHome} 
                  className="btn-primary w-full py-2.5 text-sm"
                >
                  Proceed to Payment
                </button>
                <button 
                  type="button" 
                  onClick={onBackToHome} 
                  className="btn-outline w-full py-2.5 text-sm"
                >
                  Back to Home
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">

      {/* ── Mobile sidebar backdrop ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-gray-700 bg-gray-900 transition-transform duration-200 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between border-b border-gray-700 px-4 py-4">
          <button
            type="button"
            onClick={onBackToHome}
            className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-[10px] font-bold text-gray-900">
              AM
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Algomint</p>
              <p className="text-[10px] text-gray-500">Student Portal</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-gray-500 hover:text-white transition-colors md:hidden"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-100 ${
                activeSection === 'admin'
                  ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/30'
                  : 'text-amber-500/70 hover:bg-gray-800 hover:text-amber-400'
              }`}
            >
              <span className={activeSection === 'admin' ? 'text-amber-400' : ''}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </span>
              Admin Panel
            </button>
          )}
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-100 ${
                activeSection === item.id
                  ? 'bg-accent/15 text-accent font-semibold'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className={activeSection === item.id ? 'text-accent' : ''}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Sidebar footer — user info + logout */}
        <div className="border-t border-gray-700 p-3 space-y-2">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-gray-900">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{userName}</p>
              <p className="truncate text-[10px] text-gray-500">{userEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-400 transition-colors hover:bg-gray-800 hover:text-red-300"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* ── Main content area ── */}
      <div className="flex flex-1 flex-col md:ml-60">

        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-700 bg-gray-900 px-4 py-3.5 md:px-6">
          {/* Left: hamburger + section title */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-gray-700 p-2 text-gray-400 transition-colors hover:text-white md:hidden"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <p className="text-sm font-semibold text-white capitalize">
              {navItems.find(n => n.id === activeSection)?.label ?? 'Dashboard'}
            </p>
          </div>

          {/* Center: Course selector pills */}
          {userCourses.length > 0 && (
            <div className="hidden sm:flex items-center gap-1.5">
              {userCourses.map((slug) => {
                const meta = COURSE_META[slug] || { title: slug, icon: '📚' };
                const isActive = activeCourse === slug;
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => setActiveCourse(slug)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-accent/20 text-accent border border-accent/40'
                        : 'bg-gray-800 text-gray-400 border border-gray-700 hover:border-gray-600 hover:text-gray-300'
                    }`}
                  >
                    <span className="text-sm">{meta.icon}</span>
                    <span className="hidden lg:inline">{meta.title}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Right side: notification bell + back */}
          <div className="flex items-center gap-2">
            {/* Mobile course selector dropdown */}
            {userCourses.length > 1 && (
              <select
                value={activeCourse}
                onChange={(e) => setActiveCourse(e.target.value)}
                className="sm:hidden rounded-lg border border-gray-700 bg-gray-800 px-2 py-1.5 text-xs text-gray-300 outline-none"
              >
                {userCourses.map((slug) => {
                  const meta = COURSE_META[slug] || { title: slug, icon: '📚' };
                  return (
                    <option key={slug} value={slug}>
                      {meta.icon} {meta.title}
                    </option>
                  );
                })}
              </select>
            )}
            <button
              type="button"
              onClick={() => navigate('notifications')}
              className="rounded-lg border border-gray-700 p-2 text-gray-400 transition-colors hover:text-white"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </button>
            <button
              type="button"
              onClick={onBackToHome}
              className="rounded-lg border border-gray-700 px-3 py-2 text-xs text-gray-400 transition-colors hover:border-gray-600 hover:text-white"
            >
              ← Home
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection + activeCourse}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <ProfileCompletionModal
        isOpen={showProfileModal}
        isDismissible={isProfileModalDismissible}
        initialData={profileInitialData || {}}
        onClose={() => setShowProfileModal(false)}
        onComplete={() => {
          setShowProfileModal(false);
          // Optional: re-fetch profile data or show a toast
        }}
      />
    </div>
  );
};

export default Dashboard;