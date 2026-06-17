import { apiFetch } from './utils/api';
/**
 * App.tsx — Root of the Algomint Technologies frontend.
 *
 * Component tree:
 *   App
 *   ├── PaymentPage        (full-page, shown when user proceeds from enroll form)
 *   ├── Dashboard          (full-page, shown when logged-in user clicks Dashboard)
 *   ├── MainApp            (home page with all sections)
 *   │   ├── Navbar
 *   │   ├── Hero
 *   │   ├── Courses        (course cards + CourseDetailsModal)
 *   │   ├── WhyUs
 *   │   ├── DailyFormat
 *   │   ├── Pricing
 *   │   ├── Trainer
 *   │   ├── Enroll         (registration form → triggers PaymentPage)
 *   │   └── ContactFooter
 *   ├── AuthPage           (modal overlay — sign in / create account)
 *   └── SignupNudge        (timed popup for unauthenticated visitors)
 */

import { useState, useRef, useEffect, type FC } from 'react';
import { motion } from 'framer-motion';
import './index.css';
import logoImage from '../logo.png';
import trainerImage from '../picture.png';
import payQR from '../pay.jpeg';
import AuthPage from "./AuthPage";
import Dashboard from "./dashboard/Dashboard";
import UserProfileModal from "./UserProfileModal";

// Google Form URL for payment confirmation — filled by student after UPI payment
const PAYMENT_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScf2MkzTPxqrql7M_o3nCecbKMDof1js2SeFAGthc17DiySEw/viewform?usp=publish-editor';

// Maps internal course slugs to display names used throughout the UI
const COURSE_LABELS: Record<string, string> = {
  python: 'Python Programming',
  'dsa-cpp': 'DSA with C++',
  'full-stack': 'Full Stack Web Development',
};

// Shape of data collected from the enroll form and passed to PaymentPage
interface EnrollData {
  name: string; email: string; phone: string; message: string;
  courses: string[]; abilitySupport: boolean; acknowledged: boolean;
}

const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#courses', label: 'Courses' },
  { href: '#why-us', label: 'Why Us' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#trainer', label: 'Trainer' },
  { href: '#contact', label: 'Contact' },
];

// ─── Root component ───────────────────────────────────────────────────────────
// Manages global auth state, auth modal visibility, payment page routing,
// and dashboard routing. Dashboard replaces the main layout when showDashboard is true.
const App: FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [paymentData, setPaymentData] = useState<EnrollData | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);

  // Derive user name from localStorage
  const userName = localStorage.getItem("algomint_user_name") || "";
  const userEmail = localStorage.getItem("algomint_user_email") || "";

  useEffect(() => {
    apiFetch('/auth/status')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then(data => {
        if (data.isLoggedIn) {
          setIsLoggedIn(true);
          setIsAdmin(!!data.isAdmin);
          if (data.name) localStorage.setItem("algomint_user_name", data.name);
          if (data.email) localStorage.setItem("algomint_user_email", data.email);
          localStorage.setItem("algomint_user_is_admin", String(!!data.isAdmin));
        }
      })
      .catch(() => setIsLoggedIn(false))
      .finally(() => setAuthChecking(false));
  }, []);

  // Close auth modal automatically on successful login
  const handleLogin = (v: boolean, name?: string, email?: string, adminFlag?: boolean) => {
    setIsLoggedIn(v);
    if (v) {
      setAuthOpen(false);
      setIsAdmin(!!adminFlag);
      if (name) localStorage.setItem("algomint_user_name", name);
      if (email) localStorage.setItem("algomint_user_email", email);
      localStorage.setItem("algomint_user_is_admin", String(!!adminFlag));
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/logout', { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem("algomint_user_name");
    localStorage.removeItem("algomint_user_email");
    localStorage.removeItem("algomint_user_is_admin");
    setIsLoggedIn(false);
    setIsAdmin(false);
    setShowDashboard(false);
  };

  if (authChecking) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Loading...</div>;
  }
  // Dashboard view — replaces main layout entirely
  if (showDashboard && isLoggedIn) {
    return (
      <Dashboard
        userName={userName}
        userEmail={userEmail}
        isAdmin={isAdmin}
        onLogout={handleLogout}
        onBackToHome={() => setShowDashboard(false)}
      />
    );
  }

  // Full-page payment flow — replaces the main layout entirely
  if (paymentData) {
    return <PaymentPage data={paymentData} isLoggedIn={isLoggedIn} onBack={() => setPaymentData(null)} />;
  }

  return (
    <>
      <MainApp
        isLoggedIn={isLoggedIn}
        userName={userName}
        userEmail={userEmail}
        onLogout={handleLogout}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenDashboard={() => setShowDashboard(true)}
        onOpenUserProfile={() => setShowUserProfile(true)}
        onProceedToPayment={setPaymentData}
      />
      <UserProfileModal
        open={showUserProfile}
        onClose={() => setShowUserProfile(false)}
        userName={userName}
        userEmail={userEmail}
      />
      {authOpen && (
        <AuthPage setIsLoggedIn={handleLogin} onClose={() => setAuthOpen(false)} />
      )}
      <SignupNudge
        isLoggedIn={isLoggedIn}
        onOpenAuth={() => setAuthOpen(true)}
      />
    </>
  );
};

// ─── Main layout ──────────────────────────────────────────────────────────────
interface MainAppProps {
  isLoggedIn: boolean;
  userName: string;
  userEmail: string;
  onLogout: () => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
  onOpenUserProfile: () => void;
  onProceedToPayment: (d: EnrollData) => void;
}

const MainApp: FC<MainAppProps> = ({ isLoggedIn, userName, userEmail, onLogout, onOpenAuth, onOpenDashboard, onOpenUserProfile, onProceedToPayment }) => (
  <div className="min-h-screen bg-gray-900 text-white">
    <Navbar isLoggedIn={isLoggedIn} userName={userName} onLogout={onLogout} onOpenAuth={onOpenAuth} onOpenDashboard={onOpenDashboard} onOpenUserProfile={onOpenUserProfile} />
    <main>
      <Hero />
      <Courses />
      <WhyUs />
      <DailyFormat />
      <Pricing />
      <Trainer />
      <Enroll isLoggedIn={isLoggedIn} userName={userName} userEmail={userEmail} onOpenAuth={onOpenAuth} onProceedToPayment={onProceedToPayment} />
      <ContactFooter />
    </main>
  </div>
);

// ─── Navbar ───────────────────────────────────────────────────────────────────
// Sticky top bar with logo, section links, Book Free Demo CTA, and
// a context-aware auth button. When logged in, shows a user profile icon with
// a dropdown containing Dashboard and Logout options.
interface NavbarProps {
  isLoggedIn: boolean;
  userName: string;
  onLogout: () => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
  onOpenUserProfile: () => void;
}

const Navbar: FC<NavbarProps> = ({ isLoggedIn, userName, onLogout, onOpenAuth, onOpenDashboard, onOpenUserProfile }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Get initials from user name for avatar
  const initials = (userName || "User")
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-700 bg-gray-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 md:py-4">
        <a href="#home" className="flex items-center gap-2.5">
          <img
            src={logoImage}
            alt="Algomint Technologies"
            className="h-8 w-8 rounded-lg object-cover"
            loading="lazy"
          />
          <div>
            <p className="text-sm font-semibold text-white">Algomint Technologies</p>
            <p className="text-[11px] text-gray-400">Coding & Internship Guidance</p>
          </div>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-gray-400 transition-colors duration-150 hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <a
            href="https://forms.cloud.microsoft/r/qTrwWKqwde?origin=lprLink"
            target="_blank"
            rel="noreferrer"
            className="btn-primary whitespace-nowrap px-4 py-2 text-sm"
          >
            Book Free Demo
          </a>

          {isLoggedIn ? (
            /* ── User profile dropdown ── */
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="ml-2 flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-300 transition-colors duration-150 hover:border-gray-500 hover:text-white"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                {/* Avatar circle with initials */}
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-gray-900">
                  {initials}
                </span>
                <span className="max-w-[80px] truncate">{userName.split(' ')[0]}</span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`shrink-0 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {/* Dropdown menu */}
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-48 rounded-xl border border-gray-700 bg-gray-800 py-1 shadow-xl shadow-black/40"
                >
                  {/* User info header */}
                  <div className="border-b border-gray-700 px-4 py-3">
                    <p className="text-xs font-semibold text-white truncate">{userName}</p>
                    <p className="text-[10px] text-gray-400 truncate mt-0.5">Logged in</p>
                  </div>

                  {/* Dashboard link */}
                  <button
                    type="button"
                    onClick={() => { setDropdownOpen(false); onOpenDashboard(); }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 transition-colors hover:bg-gray-700 hover:text-white"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                      <rect x="14" y="14" width="7" height="7" rx="1" />
                    </svg>
                    Dashboard
                  </button>

                  {/* Profile link — opens standalone user profile modal */}
                  <button
                    type="button"
                    onClick={() => { setDropdownOpen(false); onOpenUserProfile(); }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 transition-colors hover:bg-gray-700 hover:text-white"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                    My Profile
                  </button>

                  <div className="mx-3 my-1 h-px bg-gray-700" />

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={() => { setDropdownOpen(false); onLogout(); }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 transition-colors hover:bg-gray-700 hover:text-red-300"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Logout
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 transition-colors duration-150 hover:border-gray-500 hover:text-white"
            >
              Sign In
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

// ─── Hero ─────────────────────────────────────────────────────────────────────
// Landing section. Shows headline, sub-copy, primary CTAs, and a trainer
// credential card on the right to establish credibility immediately.
const Hero: FC = () => (
  <section id="home" className="border-b border-gray-700">
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-16 md:flex-row md:items-center md:py-24">
      <div className="max-w-xl space-y-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-accent">
          Training & Internship Guidance
        </span>
        <h1 className="text-3xl font-bold text-white md:text-4xl lg:text-[3.25rem]">
          Learn to code.<br />Get job-ready in 90 days.
        </h1>
        <p className="text-base leading-relaxed text-gray-400">
          Live daily sessions in Python, DSA with C++, or Full Stack Web Development.
          Structured curriculum, real projects, and internship and placement guidance — taught by a
          working developer from PwC.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="#enroll" className="btn-primary px-5 py-2.5 text-sm">Enroll Now</a>
          <a
            href="https://forms.cloud.microsoft/r/qTrwWKqwde?origin=lprLink"
            target="_blank"
            rel="noreferrer"
            className="btn-outline px-5 py-2.5 text-sm"
          >
            Book Free Demo
          </a>
        </div>
        <div className="flex flex-wrap gap-6 pt-1 text-sm text-gray-400">
          <span><strong className="text-white">3</strong> courses</span>
          <span><strong className="text-white">90</strong> days</span>
          <span><strong className="text-white">Live</strong> daily sessions</span>
          <span><strong className="text-white">Internship & placement</strong> guidance</span>
        </div>
      </div>

      <div className="card w-full max-w-sm shrink-0 p-6">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-accent">Your trainer</p>
        <div className="mb-4 flex items-center gap-3">
          <img
            src={trainerImage}
            alt="Rajvardhan Mane"
            className="h-12 w-12 rounded-full border border-gray-700 object-cover object-[center_8%]"
            loading="lazy"
          />
          <div>
            <p className="text-sm font-semibold text-white">Rajvardhan Mane</p>
            <p className="text-xs text-gray-400">Associate Developer 2, PwC</p>
          </div>
        </div>
        <p className="mb-5 text-xs leading-relaxed text-gray-400">
          Industry experience at PwC (Big 4). Has worked with Extreme Networks,
          United Airlines, Omnissa, and FIS Bank. Graduate of PICT, Pune.
        </p>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          {[
            { value: '3', label: 'Courses' },
            { value: '90', label: 'Days' },
            { value: 'Live', label: 'Sessions' },
          ].map((s) => (
            <div key={s.label} className="rounded-lg bg-gray-900 p-3">
              <p className="text-base font-bold text-accent">{s.value}</p>
              <p className="mt-0.5 text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

interface CourseCardProps {
  icon: string;
  title: string;
  badge: string;
  duration: string;
  description: string;
  highlights: string[];
  whoShouldJoin?: string;
  extra?: string;
  techStack?: string;
  outcomes: string;
  brochure?: string;
  onOpen?: () => void;
}

// ─── Courses ──────────────────────────────────────────────────────────────────
const Courses: FC = () => {
  const [selectedCourse, setSelectedCourse] = useState<CourseCardProps | null>(null);

  return (
    <section id="courses" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Our Courses</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Choose your course</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-400">
            Three 90-day courses taught live every day. Each ends with a real project,
            resume prep, and internship and placement guidance.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <CourseCard
            icon="Py"
            title="Python Programming"
            badge="Most Popular"
            duration="3 months · live daily"
            description="From zero to job-ready Python developer. Covers fundamentals, intermediate Python, real projects, Git, and deployment basics."
            brochure="/brochures/python_programming_program.pdf"
            highlights={[
              'Month 1 — Python foundations',
              'Month 2 — Intermediate Python',
              'Month 3 — Real project, Git, deployment, resume prep, mock interviews',
            ]}
            whoShouldJoin="Beginners, college students, graduates, and career switchers."
            outcomes="Python developer roles, automation, backend fundamentals, internship readiness."
            onOpen={() => setSelectedCourse({
              icon: 'Py',
              title: 'Python Programming',
              badge: 'Most Popular',
              duration: '3 months · live daily',
              description: 'From zero to job-ready Python developer. Covers fundamentals, intermediate Python, real projects, Git, and deployment basics.',
              brochure: '/brochures/python_programming_program.pdf',
              highlights: [
                'Month 1 — Python foundations',
                'Month 2 — Intermediate Python',
                'Month 3 — Real project, Git, deployment, resume prep, mock interviews',
              ],
              whoShouldJoin: 'Beginners, college students, graduates, and career switchers.',
              outcomes: 'Python developer roles, automation, backend fundamentals, internship readiness.',
            })}
          />
          <CourseCard
            icon="C++"
            title="DSA with C++"
            badge="Placement Focused"
            duration="3 months · live daily"
            description="Data structures and algorithms with C++, from basics to placement-level. Daily practice on LeetCode, CodeStudio, and GeeksforGeeks."
            brochure="/brochures/DSA_with_CPP_Professional_Presentation.pdf"
            highlights={[
              'Month 1 — C++ foundations',
              'Month 2 — Advanced DSA',
              'Month 3 — Real project, resume, LinkedIn, mock interviews, company prep',
            ]}
            extra="Daily practice on LeetCode, CodeStudio, GeeksforGeeks, and CodeChef with structured tracking."
            outcomes="Placement preparation for product and service-based companies, on-campus and off-campus drives."
            onOpen={() => setSelectedCourse({
              icon: 'C++',
              title: 'DSA with C++',
              badge: 'Placement Focused',
              duration: '3 months · live daily',
              description: 'Data structures and algorithms with C++, from basics to placement-level. Daily practice on LeetCode, CodeStudio, and GeeksforGeeks.',
              brochure: '/brochures/DSA_with_CPP_Professional_Presentation.pdf',
              highlights: [
                'Month 1 — C++ foundations',
                'Month 2 — Advanced DSA',
                'Month 3 — Real project, resume, LinkedIn, mock interviews, company prep',
              ],
              extra: 'Daily practice on LeetCode, CodeStudio, GeeksforGeeks, and CodeChef with structured tracking.',
              outcomes: 'Placement preparation for product and service-based companies, on-campus and off-campus drives.',
            })}
          />
          <CourseCard
            icon="FS"
            title="Full Stack Web Development"
            badge="Industry Ready"
            duration="3 months · live daily"
            description="HTML to deployment — build and ship complete web applications using React, Node.js, and MongoDB."
            brochure="/brochures/full_stack_web_development_program_renew.pdf"
            highlights={[
              'Month 1 — Frontend: HTML5, CSS3, JavaScript, React, Git',
              'Month 2 — Backend: Node.js, Express, REST APIs, MongoDB',
              'Month 3 — Full stack project, deployment, portfolio, resume, mocks',
            ]}
            techStack="HTML5 · CSS3 · JavaScript · React.js · Node.js · MongoDB · Git"
            outcomes="Frontend, backend, or full stack developer roles and internship readiness."
            onOpen={() => setSelectedCourse({
              icon: 'FS',
              title: 'Full Stack Web Development',
              badge: 'Industry Ready',
              duration: '3 months · live daily',
              description: 'HTML to deployment — build and ship complete web applications using React, Node.js, and MongoDB.',
              highlights: [
                'Month 1 — Frontend: HTML5, CSS3, JavaScript, React, Git',
                'Month 2 — Backend: Node.js, Express, REST APIs, MongoDB',
                'Month 3 — Full stack project, deployment, portfolio, resume, mocks',
              ],
              techStack: 'HTML5 · CSS3 · JavaScript · React.js · Node.js · MongoDB · Git',
              outcomes: 'Frontend, backend, or full stack developer roles and internship readiness.',
            })}
          />
        </div>
      </div>
      <CourseDetailsModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
    </section>
  );
};

// ─── CourseCard ───────────────────────────────────────────────────────────────
const CourseCard: FC<CourseCardProps> = ({ icon, title, badge, duration, description, outcomes, brochure, onOpen }) => (
  <article
    className="card flex cursor-pointer flex-col p-5 transition-colors duration-150 hover:border-gray-600"
    onClick={onOpen}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => e.key === 'Enter' && onOpen?.()}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-xs font-bold text-accent">
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-semibold leading-snug text-white">{title}</h3>
          <p className="mt-0.5 text-xs text-gray-400">{duration}</p>
        </div>
      </div>
      <span className="shrink-0 rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
        {badge}
      </span>
    </div>

    <p className="mt-3 text-xs leading-relaxed text-gray-400">{description}</p>

    <p className="mt-2 text-xs text-gray-400">
      <span className="font-medium text-gray-300">Outcomes:</span> {outcomes}
    </p>

    <p className="mt-3 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-[11px] text-gray-500">
      Click to view the full curriculum.
    </p>

    <div className="mt-4 flex flex-wrap gap-2">
      <button
        type="button"
        className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-1.5 text-xs font-semibold text-gray-900 transition-colors hover:bg-amber-400"
        onClick={(e) => { e.stopPropagation(); onOpen?.(); }}
      >
        View Details
      </button>
      {brochure && (
        <a
          href={brochure}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-lg border border-accent bg-transparent px-4 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-amber-500/10"
          onClick={(e) => e.stopPropagation()}
        >
          View Brochure
        </a>
      )}
    </div>
  </article>
);

interface CourseDetailsModalProps {
  course: CourseCardProps | null;
  onClose: () => void;
}

// ─── CourseDetailsModal ───────────────────────────────────────────────────────
const CourseDetailsModal: FC<CourseDetailsModalProps> = ({ course, onClose }) => {
  if (!course) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative my-6 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-gray-700 bg-gray-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-700 bg-gray-900 px-6 py-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-800 text-sm font-bold text-accent">
              {course.icon}
            </div>
            <div>
              <span className="inline-block rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-accent">
                {course.badge}
              </span>
              <h3 className="mt-1.5 text-xl font-bold text-white">{course.title}</h3>
              <p className="mt-0.5 text-sm text-gray-400">{course.duration}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-400 transition-colors hover:border-gray-600 hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">
          <p className="text-base leading-relaxed text-gray-300">{course.description}</p>

          <div className="mt-6 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Curriculum</p>
            <ul className="space-y-2">
              {course.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="mt-1 text-accent">✓</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>

          {course.whoShouldJoin && (
            <div className="mt-6 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">Who Should Join</p>
              <p className="text-sm text-gray-300">{course.whoShouldJoin}</p>
            </div>
          )}

          {course.extra && (
            <div className="mt-6 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">Daily Practice</p>
              <p className="text-sm text-gray-300">{course.extra}</p>
            </div>
          )}

          {course.techStack && (
            <div className="mt-6 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">Tech Stack</p>
              <p className="text-sm text-gray-300">{course.techStack}</p>
            </div>
          )}

          <div className="mt-6 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Career Outcomes</p>
            <p className="text-sm text-gray-300">{course.outcomes}</p>
          </div>

          <div className="mt-8 flex gap-3">
            <a
              href="https://forms.cloud.microsoft/r/qTrwWKqwde?origin=lprLink"
              target="_blank"
              rel="noreferrer"
              className="btn-primary px-5 py-2.5 text-sm"
            >
              Book Free Demo
            </a>
            <a href="#enroll" onClick={onClose} className="btn-outline px-5 py-2.5 text-sm">
              Enroll Now
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── WhyUs ────────────────────────────────────────────────────────────────────
const WhyUs: FC = () => {
  const features = [
    { icon: '🎯', title: 'Live Daily Sessions', desc: 'Not pre-recorded. Real-time teaching every single day so you can ask questions and get instant feedback.' },
    { icon: '🏗️', title: 'Real Projects', desc: 'Build portfolio-worthy projects that demonstrate your skills to employers during and after the program.' },
    { icon: '💼', title: 'Internship Guidance', desc: 'Dedicated internship application support, LinkedIn optimisation, and referral guidance from your trainer.' },
    { icon: '📋', title: 'Resume & Interview Prep', desc: 'Resume review, mock technical interviews, and company-specific preparation included in every course.' },
    { icon: '👨‍💻', title: 'Industry Trainer', desc: 'Learn directly from an Associate Developer at PwC with hands-on experience at global companies.' },
    { icon: '💰', title: 'Affordable Pricing', desc: 'Full-program access from ₹999 — structured training and mentorship at a fraction of bootcamp cost.' },
  ];

  return (
    <section id="why-us" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Why Algomint</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Why choose us</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-400">
            We combine live teaching, real-world projects, and career support in one affordable program.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card p-5">
              <p className="mb-3 text-2xl">{f.icon}</p>
              <h3 className="mb-1.5 text-sm font-semibold text-white">{f.title}</h3>
              <p className="text-xs leading-relaxed text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── DailyFormat ──────────────────────────────────────────────────────────────
const DailyFormat: FC = () => {
  const steps = [
    { n: '01', title: 'Concept Introduction', desc: 'Trainer explains the day\'s topic with real-world context and worked examples.' },
    { n: '02', title: 'Live Coding', desc: 'Code written live — no copy-paste. You see every keystroke and can ask questions in real time.' },
    { n: '03', title: 'Guided Practice', desc: 'Work through practice problems together. Trainer walks through solutions step by step.' },
    { n: '04', title: 'Assignment', desc: 'Take-home task to reinforce the day\'s learning. Reviewed in the next session.' },
    { n: '05', title: 'Q&A / Doubt Clearing', desc: 'Open Q&A at the end of every session. No question is too basic.' },
  ];

  return (
    <section id="format" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Daily Structure</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">What every session looks like</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-400">
            Every live session follows the same proven structure so you always know what to expect.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s) => (
            <div key={s.n} className="card p-5">
              <p className="mb-3 text-2xl font-bold text-accent/30">{s.n}</p>
              <h3 className="mb-1.5 text-sm font-semibold text-white">{s.title}</h3>
              <p className="text-xs leading-relaxed text-gray-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Pricing ──────────────────────────────────────────────────────────────────
const Pricing: FC = () => {
  const tiers = [
    {
      name: 'Single Course', price: '₹999', courses: 1,
      features: ['1 course of your choice', 'Live daily sessions', 'Course project', 'Resume prep', 'Internship guidance'],
      highlight: false,
    },
    {
      name: 'Double Course', price: '₹1,999', courses: 2,
      features: ['Any 2 courses', 'Live daily sessions', 'Both course projects', 'Resume prep', 'Internship guidance', 'Priority support'],
      highlight: false,
    },
    {
      name: 'Full Program', price: '₹2,999', courses: 3,
      features: ['All 3 courses', 'Live daily sessions', 'All projects', 'Resume prep', 'Internship guidance', 'Priority support', 'Mock interviews'],
      highlight: true,
      highlightText: 'All 3 Courses',
    },
  ];

  return (
    <section id="pricing" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Pricing</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Simple, flat pricing</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-400">
            No hidden fees. Pay once and get full access to your chosen courses for the entire 90-day program.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`card flex flex-col p-6 ${t.highlight ? 'border-accent/60 bg-accent/5 ring-1 ring-accent/20' : ''}`}
            >
              {t.highlight && (
                <span className="mb-3 self-start rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                  {t.highlightText}
                </span>
              )}
              <p className="text-sm font-semibold text-gray-300">{t.name}</p>
              <p className="mt-1 text-3xl font-bold text-white">{t.price}</p>
              <p className="mt-0.5 text-xs text-gray-500">one-time · 90 days</p>
              <ul className="mt-5 flex-1 space-y-2">
                {t.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-gray-300">
                    <span className="text-accent">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <a href="#enroll" className={`mt-6 ${t.highlight ? 'btn-primary' : 'btn-outline'} px-4 py-2.5 text-sm`}>
                Enroll Now
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Trainer ──────────────────────────────────────────────────────────────────
const Trainer: FC = () => (
  <section id="trainer" className="border-b border-gray-700 py-16 md:py-20">
    <div className="mx-auto max-w-6xl px-4">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Your Trainer</p>
        <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Meet your instructor</h2>
      </div>
      <div className="card flex flex-col gap-8 p-6 md:flex-row md:items-start md:p-8">
        <img
          src={trainerImage}
          alt="Rajvardhan Mane"
          className="h-32 w-32 shrink-0 rounded-xl border border-gray-700 object-cover object-[center_8%]"
          loading="lazy"
        />
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-bold text-white">Rajvardhan Mane</h3>
            <p className="mt-0.5 text-sm text-accent">Associate Developer 2, PwC</p>
          </div>
          <p className="text-sm leading-relaxed text-gray-400">
            Rajvardhan is a full-time developer at PwC (Big 4) with hands-on client experience across
            Extreme Networks, United Airlines, Omnissa, and FIS Bank. He graduated from PICT, Pune —
            one of Maharashtra's top engineering colleges — and has been teaching coding since his own
            college days.
          </p>
          <div className="flex flex-wrap gap-2">
            {['Python', 'C++', 'DSA', 'React', 'Node.js', 'MongoDB', 'Git', 'REST APIs'].map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-gray-700 bg-gray-900 px-2.5 py-1 text-xs text-gray-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ─── Enroll ───────────────────────────────────────────────────────────────────
interface EnrollProps { 
  isLoggedIn: boolean; 
  userName: string;
  userEmail: string;
  onOpenAuth: () => void; 
  onProceedToPayment: (d: EnrollData) => void; 
}

const Enroll: FC<EnrollProps> = ({ isLoggedIn, userName, userEmail, onOpenAuth, onProceedToPayment }) => {
  const [form, setForm] = useState({ name: userName || (isLoggedIn ? localStorage.getItem("algomint_user_name") || '' : ''), email: userEmail || (isLoggedIn ? localStorage.getItem("algomint_user_email") || '' : ''), phone: '', message: '' });

  useEffect(() => {
    if (isLoggedIn) {
      setForm(prev => ({
        ...prev,
        name: prev.name || userName || localStorage.getItem("algomint_user_name") || '',
        email: prev.email || userEmail || localStorage.getItem("algomint_user_email") || ''
      }));
    }
  }, [isLoggedIn, userName, userEmail]);
  const [courses, setCourses] = useState<string[]>([]);
  const [abilitySupport, setAbilitySupport] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const courseOptions = [
    { id: 'python', label: 'Python Programming' },
    { id: 'dsa-cpp', label: 'DSA with C++' },
    { id: 'full-stack', label: 'Full Stack Web Development' },
  ];

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!/^(\+91[\-\s]?)?[6-9]\d{9}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Enter a valid 10-digit Indian mobile number';
    if (courses.length === 0) e.courses = 'Select at least one course';
    if (abilitySupport && !acknowledged) e.acknowledged = 'Please acknowledge the Ability Support terms';
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    if (!isLoggedIn) { onOpenAuth(); return; }
    onProceedToPayment({ ...form, courses, abilitySupport, acknowledged });
  };

  const toggleCourse = (id: string) =>
    setCourses((prev) => prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]);

  return (
    <section id="enroll" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-2xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Enroll</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Start your 90-day journey</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            Fill in your details below and proceed to payment. Your spot is confirmed after payment verification.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6 md:p-8">
          {/* Name */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-300">Full Name <span className="text-red-500">*</span></label>
            <input
              className="form-input"
              placeholder="Your full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-300">Email Address <span className="text-red-500">*</span></label>
            <input
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-300">Phone Number <span className="text-red-500">*</span></label>
            <input
              type="tel"
              className="form-input"
              placeholder="10-digit Indian mobile number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone}</p>}
            <p className="mt-1.5 text-xs text-red-400/90 font-medium">
              * Please enter your correct phone number as this will be used for communication purposes.
            </p>
          </div>

          {/* Courses */}
          <div>
            <label className="mb-2 block text-xs font-medium text-gray-300">Select Course(s) <span className="text-red-500">*</span></label>
            <div className="space-y-2">
              {courseOptions.map((c) => (
                <label key={c.id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 transition-colors hover:border-gray-600">
                  <input
                    type="checkbox"
                    checked={courses.includes(c.id)}
                    onChange={() => toggleCourse(c.id)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  <span className="text-sm text-gray-300">{c.label}</span>
                </label>
              ))}
            </div>
            {errors.courses && <p className="mt-1 text-xs text-red-400">{errors.courses}</p>}
          </div>

          {/* Message */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-300">Message (optional)</label>
            <textarea
              className="form-input min-h-[80px] resize-y"
              placeholder="Any questions or special requirements?"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>

          {/* Ability Support */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 space-y-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={abilitySupport}
                onChange={(e) => setAbilitySupport(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-amber-500"
              />
              <div>
                <p className="text-sm font-medium text-gray-300">Apply for Ability Support Program</p>
                <p className="mt-0.5 text-xs text-gray-500">For students with financial constraints. Pay full fee upfront, receive 50% refund on course completion.</p>
              </div>
            </label>
            {abilitySupport && (
              <label className="flex cursor-pointer items-start gap-3 border-t border-gray-700 pt-3">
                <input
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-amber-500"
                />
                <p className="text-xs text-gray-400">
                  I understand that I must complete the full course to receive the 50% refund, and that this is subject to verification by Algomint Technologies.
                </p>
              </label>
            )}
            {errors.acknowledged && <p className="text-xs text-red-400">{errors.acknowledged}</p>}
          </div>

          <button type="submit" className="btn-primary w-full py-3 text-sm">
            {isLoggedIn ? 'Proceed to Payment' : 'Sign In to Enroll'}
          </button>
        </form>
      </div>
    </section>
  );
};

// ─── ContactFooter ────────────────────────────────────────────────────────────
const ContactFooter: FC = () => (
  <footer id="contact" className="py-12 md:py-16">
    <div className="mx-auto max-w-6xl px-4">
      <div className="mb-8 flex flex-col gap-8 md:flex-row md:justify-between">
        <div className="max-w-xs space-y-3">
          <div className="flex items-center gap-2.5">
            <img src={logoImage} alt="Algomint" className="h-7 w-7 rounded-lg object-cover" />
            <p className="text-sm font-semibold text-white">Algomint Technologies</p>
          </div>
          <p className="text-xs leading-relaxed text-gray-400">
            Coding training and internship guidance. Live daily sessions, real projects, career support.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent">Contact</p>
            <div className="space-y-2 text-xs text-gray-400">
              <p>+91 93734 98973</p>
              <a href="mailto:algominttechnologies@gmail.com" className="block hover:text-white transition-colors">
                algominttechnologies@gmail.com
              </a>
            </div>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent">Links</p>
            <div className="space-y-2 text-xs text-gray-400">
              <a href="https://wa.me/919373498973" target="_blank" rel="noreferrer" className="block hover:text-white transition-colors">WhatsApp</a>
              <a href="https://www.instagram.com/algomint_technologies/" target="_blank" rel="noreferrer" className="block hover:text-white transition-colors">Instagram</a>
              <a href="https://www.linkedin.com/in/rajvardhan-mane-3b3a32263/" target="_blank" rel="noreferrer" className="block hover:text-white transition-colors">LinkedIn</a>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-700 pt-6 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} Algomint Technologies. All rights reserved.
      </div>
    </div>
  </footer>
);

// ─── PaymentPage ──────────────────────────────────────────────────────────────
interface PaymentPageProps { data: EnrollData; isLoggedIn: boolean; onBack: () => void; }

const calcTotal = (courses: string[]) => {
  if (courses.length >= 3) return 2999;
  if (courses.length === 2) return 1999;
  return 999;
};

const PaymentPage: FC<PaymentPageProps> = ({ data, isLoggedIn, onBack }) => {
  const { name, email, phone, courses, message, abilitySupport, acknowledged } = data;
  const amount = calcTotal(courses);

  const [showQR, setShowQR] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  const [formClicked, setFormClicked] = useState(false);
  const [formError, setFormError] = useState(false);

  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [screenshotError, setScreenshotError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!timerActive) return;
    if (timeLeft <= 0) { setShowQR(false); setTimerActive(false); return; }
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timerActive, timeLeft]);

  const handleShowQR = () => { setShowQR(true); setTimeLeft(300); setTimerActive(true); };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_048_576) { setScreenshotError('File must be under 1 MB.'); return; }
    setScreenshotError(null);
    setScreenshot(file);
    const reader = new FileReader();
    reader.onload = () => setScreenshotPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleConfirm = async () => {
    if (!formClicked) { setFormError(true); return; }
    if (!screenshot) { setSubmitError('Please attach your payment screenshot.'); return; }
    setSubmitting(true);
    setSubmitError(null);

    const reader = new FileReader();
    reader.readAsDataURL(screenshot);
    reader.onload = async () => {
      try {
        const res = await apiFetch('/payment-confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: "cookie" || '',
          },
          body: JSON.stringify({
            name, email, phone, course: courses, message,
            abilitySupport, acknowledged, amount,
            paymentScreenshot: reader.result,
          }),
        });
        const result = await res.json();
        if (res.ok) {
          setSubmitted(true);
        } else {
          setSubmitError(result.error || 'Something went wrong. Please try again.');
        }
      } catch {
        setSubmitError('Could not connect to server. Make sure the backend is running.');
      } finally {
        setSubmitting(false);
      }
    };
  };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 px-4">
        <div className="card w-full max-w-md space-y-4 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-950 text-3xl">✓</div>
          <h2 className="text-xl font-bold text-white">Payment Submitted!</h2>
          <p className="text-sm leading-relaxed text-gray-400">
            Your enrollment has been received. We'll verify your payment and confirm your spot within a few business hours.
          </p>
          <p className="text-xs text-gray-500">Questions? WhatsApp us at +91 93734 98973.</p>
          <button type="button" onClick={onBack} className="btn-primary w-full py-2.5 text-sm">Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="mx-auto max-w-xl px-4 py-10 space-y-6">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="rounded-lg border border-gray-700 p-2 text-gray-400 hover:text-white transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <div>
            <h1 className="text-lg font-bold text-white">Complete Payment</h1>
            <p className="text-xs text-gray-400">Follow the steps below to confirm your enrollment.</p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="card p-5 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-accent">Order Summary</h2>
          <div className="space-y-1.5">
            {courses.map((c) => (
              <div key={c} className="flex items-center justify-between text-sm">
                <span className="text-gray-300">{COURSE_LABELS[c] ?? c}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-700 pt-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-300">Total</span>
            <span className="text-lg font-bold text-accent">₹{amount.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* UPI Payment */}
        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-accent">Pay via UPI</h2>
          <p className="text-sm text-gray-400">
            Scan the QR code with any UPI app (GPay, PhonePe, Paytm). QR is visible for 5 minutes.
          </p>
          <div className="relative flex items-center justify-center rounded-lg border border-gray-700 bg-gray-900 p-4">
            <img
              src={payQR}
              alt="UPI QR Code"
              className={`w-full max-w-[320px] aspect-[642/746] rounded-lg object-contain transition-all duration-300 ${showQR ? '' : 'blur-md'}`}
            />
            {!showQR && (
              <button
                type="button"
                onClick={handleShowQR}
                className="absolute btn-primary px-5 py-2.5 text-sm"
              >
                Show QR
              </button>
            )}
          </div>
          {timerActive && (
            <p className="text-center text-xs text-gray-400">
              QR visible for <span className="font-mono font-semibold text-accent">{mins}:{secs}</span>
            </p>
          )}
          {!timerActive && !showQR && timeLeft === 0 && screenshot === null && (
            <p className="text-center text-xs text-gray-500">QR expired. Click Show QR to reveal again.</p>
          )}
        </div>

        {/* Confirm via Form */}
        <div className={`card p-5 space-y-4 transition-colors ${formError && !formClicked ? 'border-red-700' : ''}`}>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-accent">
            Confirm via Form <span className="text-red-500">*</span>
          </h2>
          <p className="text-sm text-gray-400">
            After paying, fill the Google Form to register your payment details.
          </p>
          <button
            type="button"
            onClick={() => { setFormClicked(true); setFormError(false); window.open(PAYMENT_FORM_URL, '_blank'); }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              formClicked
                ? 'border border-green-700 bg-green-950 text-green-400'
                : 'btn-primary'
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
            Click here to confirm your payment details
          </button>
          {formError && !formClicked && (
            <p className="text-xs font-medium text-red-400">Please fill the form above before confirming your payment.</p>
          )}
        </div>

        {/* Screenshot upload */}
        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-accent">
            Attach Payment Screenshot <span className="text-red-500">*</span>
          </h2>
          <p className="text-sm text-gray-400">Upload a screenshot of your payment confirmation. PNG or JPG, max 1 MB.</p>

          <label className="flex cursor-pointer flex-col items-center gap-3 rounded-lg border border-dashed border-gray-600 p-6 transition-colors hover:border-gray-500">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <span className="text-sm text-gray-400">
              {screenshot ? screenshot.name : 'Click to upload screenshot'}
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </label>

          {screenshotError && <p className="text-xs text-red-400">{screenshotError}</p>}

          {screenshotPreview && (
            <img src={screenshotPreview} alt="Payment screenshot preview" className="h-40 w-full rounded-lg border border-gray-700 object-contain bg-gray-900" />
          )}
        </div>

        {/* Note + contact */}
        <div className="rounded-lg border border-amber-800/40 bg-amber-950/30 p-4 space-y-2">
          <p className="text-sm font-semibold text-amber-400">
            Your payment will be verified shortly after submission.
          </p>
          <p className="text-xs leading-relaxed text-gray-400">
            Once verified, your enrollment will be confirmed. This usually takes a few hours on business days.
          </p>
          <div className="pt-1 space-y-1 text-xs text-gray-400">
            <p>For queries: <span className="text-white font-medium">+91 93734 98973</span></p>
            <a
              href="https://wa.me/919373498973"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp us
            </a>
          </div>
        </div>

        {submitError && (
          <div className="rounded-lg border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-400">
            {submitError}
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={submitting || !isLoggedIn}
          className="btn-primary w-full py-3 text-sm"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Confirming…
            </span>
          ) : 'Confirm Payment'}
        </button>

      </div>
    </div>
  );
};

// ─── SignupNudge ───────────────────────────────────────────────────────────────
const NUDGE_KEY = 'algomint_nudge_shown';
const NUDGE_VISIT_KEY = 'algomint_first_visit';

interface SignupNudgeProps { isLoggedIn: boolean; onOpenAuth: () => void; forceVisible?: boolean; onForceClose?: () => void; }

const SignupNudge: FC<SignupNudgeProps> = ({ isLoggedIn, onOpenAuth, forceVisible, onForceClose }) => {
  const [visible, setVisible] = useState(false);
  const showing = forceVisible || visible;

  useEffect(() => {
    if (isLoggedIn) { setVisible(false); return; }
    if (localStorage.getItem(NUDGE_KEY)) return;

    const now = Date.now();
    if (!localStorage.getItem(NUDGE_VISIT_KEY)) {
      localStorage.setItem(NUDGE_VISIT_KEY, String(now));
    }

    const firstVisit = parseInt(localStorage.getItem(NUDGE_VISIT_KEY)!);
    const remaining = Math.max(0, 210_000 - (now - firstVisit));

    if (remaining === 0) { setVisible(true); return; }

    const timer = setTimeout(() => setVisible(true), remaining);
    return () => clearTimeout(timer);
  }, [isLoggedIn]);

  const dismiss = () => {
    setVisible(false);
    onForceClose?.();
    localStorage.setItem(NUDGE_KEY, '1');
  };

  const handleSignIn = () => { dismiss(); onOpenAuth(); };

  if (!showing) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={dismiss}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="card w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="mb-4 text-center text-base font-bold text-white">Ready to enroll?</h3>
        <p className="text-center text-sm leading-relaxed text-gray-400">
          Sign in or create an account to join the Algomint Technologies family and take the first step towards your tech career.
        </p>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={handleSignIn} className="btn-primary flex-1 px-4 py-2 text-sm">
            Sign In / Register
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-400 transition-colors hover:border-gray-600 hover:text-white"
          >
            OK
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default App;