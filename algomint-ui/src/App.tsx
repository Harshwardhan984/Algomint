/**
 * App.tsx — Root of the Algomint Technologies frontend.
 *
 * Component tree:
 *   App
 *   ├── PaymentPage        (full-page, shown when user proceeds from enroll form)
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
// Manages global auth state, auth modal visibility, and payment page routing.
// When paymentData is set the entire view switches to PaymentPage.
const App: FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [authOpen, setAuthOpen] = useState(false);
  const [paymentData, setPaymentData] = useState<EnrollData | null>(null);
  const [testNudge, setTestNudge] = useState(false); // drives the test popup button

  // Close auth modal automatically on successful login
  const handleLogin = (v: boolean) => { setIsLoggedIn(v); if (v) setAuthOpen(false); };
  const handleLogout = () => { localStorage.removeItem("token"); setIsLoggedIn(false); };

  // Full-page payment flow — replaces the main layout entirely
  if (paymentData) {
    return <PaymentPage data={paymentData} isLoggedIn={isLoggedIn} onBack={() => setPaymentData(null)} />;
  }

  return (
    <>
      <MainApp
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
        onOpenAuth={() => setAuthOpen(true)}
        onProceedToPayment={setPaymentData}
      />
      {authOpen && (
        <AuthPage setIsLoggedIn={handleLogin} onClose={() => setAuthOpen(false)} />
      )}
      <SignupNudge
        isLoggedIn={isLoggedIn}
        onOpenAuth={() => setAuthOpen(true)}
        forceVisible={testNudge}
        onForceClose={() => setTestNudge(false)}
      />
      {/* TEST BUTTON — remove when done */}
      <button
        type="button"
        onClick={() => setTestNudge(true)}
        className="fixed bottom-4 right-4 z-40 rounded-lg bg-gray-700 px-3 py-2 text-xs text-white opacity-60 hover:opacity-100"
      >
        Test Popup
      </button>
    </>
  );
};

// ─── Main layout ──────────────────────────────────────────────────────────────
// Renders all page sections in order. Passes auth and payment callbacks down
// to the components that need them (Navbar, Enroll).
interface MainAppProps { isLoggedIn: boolean; onLogout: () => void; onOpenAuth: () => void; onProceedToPayment: (d: EnrollData) => void; }

const MainApp: FC<MainAppProps> = ({ isLoggedIn, onLogout, onOpenAuth, onProceedToPayment }) => (
  <div className="min-h-screen bg-gray-900 text-white">
    <Navbar isLoggedIn={isLoggedIn} onLogout={onLogout} onOpenAuth={onOpenAuth} />
    <main>
      <Hero />
      <Courses />
      <WhyUs />
      <DailyFormat />
      <Pricing />
      <Trainer />
      <Enroll isLoggedIn={isLoggedIn} onOpenAuth={onOpenAuth} onProceedToPayment={onProceedToPayment} />
      <ContactFooter />
    </main>
  </div>
);

// ─── Navbar ───────────────────────────────────────────────────────────────────
// Sticky top bar with logo, section links, Book Free Demo CTA, and
// a context-aware auth button (Sign In when logged out, Logout when logged in).
interface NavbarProps { isLoggedIn: boolean; onLogout: () => void; onOpenAuth: () => void; }

const Navbar: FC<NavbarProps> = ({ isLoggedIn, onLogout, onOpenAuth }) => (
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
          <button
            type="button"
            onClick={onLogout}
            className="ml-2 flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-gray-300 transition-colors duration-150 hover:border-gray-500 hover:text-white"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="text-gray-900">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </span>
            Logout
          </button>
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
// Displays the three course offerings as cards. Clicking a card opens
// CourseDetailsModal with the full curriculum and a demo booking link.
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
// Individual course tile. Entire card is keyboard-accessible (Enter to open).
// Shows icon, title, badge, description, outcomes, and optional brochure link.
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
// Full-screen overlay showing the selected course's curriculum, who should
// join, daily practice details, tech stack, and career outcomes.
// Clicking the backdrop or Close button dismisses it.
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

          <div className="mt-5 rounded-lg border border-gray-700 bg-gray-800 p-4">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent">Curriculum</h4>
            <ul className="space-y-2.5">
              {course.highlights.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-gray-300">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 space-y-3">
            {course.whoShouldJoin && (
              <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-accent">Who should join</p>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-300">{course.whoShouldJoin}</p>
              </div>
            )}
            {course.extra && (
              <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-accent">Daily practice</p>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-300">{course.extra}</p>
              </div>
            )}
            {course.techStack && (
              <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-accent">Tech stack</p>
                <p className="mt-1.5 text-sm font-medium text-gray-300">{course.techStack}</p>
              </div>
            )}
            <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">Career outcomes</p>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-300">{course.outcomes}</p>
            </div>
          </div>

          <a
            href="https://forms.cloud.microsoft/r/qTrwWKqwde?origin=lprLink"
            target="_blank"
            rel="noreferrer"
            className="mt-5 block w-full rounded-lg bg-accent py-3 text-center text-sm font-semibold text-gray-900 transition-colors hover:bg-amber-400"
          >
            Book Free Demo
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── WhyUs ────────────────────────────────────────────────────────────────────
// Six-card grid explaining what students actually get — written as specific
// facts rather than generic marketing claims.
const WhyUs: FC = () => {
  const items = [
    {
      title: 'Live sessions, every day',
      text: '1–1.5 hour class on Google Meet or Microsoft Teams. Structured, not pre-recorded.',
    },
    {
      title: 'A real project',
      text: 'You build one complete project across the 90 days and get written feedback on your code.',
    },
    {
      title: 'Placement guidance',
      text: 'Resume review, LinkedIn profile, and mock interviews structured for Indian tech companies.',
    },
    {
      title: 'Day-by-day roadmap',
      text: 'The curriculum maps out exactly what to learn and when. No guessing what comes next.',
    },
    {
      title: 'Doubts cleared next class',
      text: 'Questions from one class are answered at the start of the next. No doubt stays open.',
    },
    {
      title: 'Internship guidance',
      text: 'Help with applications, referrals, and building a profile that gets interviews.',
    },
  ];

  return (
    <section id="why-us" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Why Algomint</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">What you actually get</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-400">
            Structured curriculum, daily live teaching, and internship and placement guidance — not just access to recorded videos.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {items.map((item) => (
            <div key={item.title} className="card p-4">
              <h3 className="text-sm font-semibold text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── DailyFormat ──────────────────────────────────────────────────────────────
// Five-step numbered grid showing a student's typical day — sets expectations
// clearly so prospective students know what they're signing up for.
const DailyFormat: FC = () => {
  const steps = [
    { num: 1, title: 'Live session (1–1.5 hrs)', text: 'Concept explanation with live coding.' },
    { num: 2, title: 'Live demo', text: 'Theory applied through practical, industry examples.' },
    { num: 3, title: 'Practice & assignments', text: 'Problems to solve and features to build the same day.' },
    { num: 4, title: 'Doubt clearing', text: 'Dedicated time at the start of the next class.' },
    { num: 5, title: 'Weekly project review', text: 'Feedback on your code, progress, and understanding.' },
  ];

  return (
    <section id="format" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Daily Schedule</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">What a typical day looks like</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-400">
            The same structure every day so you know what to expect and can build a study habit.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-5">
          {steps.map((step) => (
            <div key={step.num} className="card flex flex-col p-4">
              <span className="mb-3 flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-gray-900">
                {step.num}
              </span>
              <h3 className="text-xs font-semibold text-white">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Pricing ──────────────────────────────────────────────────────────────────
// Three flat-price tiers: ₹999 / ₹1,999 / ₹2,999 for 1 / 2 / 3 courses.
// The all-three tier is visually distinguished with an accent border.
// "Enroll Now" scrolls to the enroll form.
const Pricing: FC = () => {
  const plans = [
    {
      name: 'One Course',
      price: '₹999',
      description: 'Pick any single course that fits your goal.',
      includes: ['1 course of your choice', '90-day live program', 'Real project', 'Resume & placement guidance'],
      featured: false,
    },
    {
      name: 'Two Courses',
      price: '₹1,999',
      description: 'Combine any two courses for broader skill coverage.',
      includes: ['2 courses of your choice', '90-day live program each', 'Real projects', 'Resume & placement guidance'],
      featured: false,
    },
    {
      name: 'All Three Courses',
      price: '₹2,999',
      description: 'Complete access to all programs — the full stack of skills.',
      includes: ['Python Programming', 'DSA with C++', 'Full Stack Web Development', 'Resume & placement guidance'],
      featured: true,
    },
  ];

  return (
    <section id="pricing" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Pricing</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Simple, flat pricing</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-400">
            One price per bundle.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col rounded-xl border p-6 ${
                plan.featured
                  ? 'border-accent bg-accent/5'
                  : 'border-gray-700 bg-gray-800'
              }`}
            >
              <p className="text-sm font-semibold text-gray-300">{plan.name}</p>
              <p className="mt-2 text-4xl font-bold text-white">{plan.price}</p>
              <p className="mt-2 text-xs leading-relaxed text-gray-400">{plan.description}</p>

              <ul className="mt-5 flex-1 space-y-2">
                {plan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-gray-300">
                    <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>

              <a
                href="#enroll"
                className={`mt-6 block rounded-lg py-2.5 text-center text-sm font-semibold transition-colors ${
                  plan.featured
                    ? 'bg-accent text-gray-900 hover:bg-amber-400'
                    : 'border border-gray-600 text-gray-300 hover:border-gray-500 hover:text-white'
                }`}
              >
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
// Profile of the instructor — Rajvardhan Mane (Associate Developer 2, PwC).
// Lists real skills and international clients to back the credential claim.
const Trainer: FC = () => {
  const tags = ['Oracle CPQ', 'Enterprise Systems', 'Automation', 'Project Lifecycle', 'Client Coordination'];
  const clients = ['Extreme Networks', 'United Airlines', 'Omnissa', 'FIS Bank'];

  return (
    <section id="trainer" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-5xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Trainer</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Who teaches you</h2>
        </div>

        <div className="card grid gap-8 p-6 md:grid-cols-[auto_1fr] md:p-8">
          <div className="flex justify-center md:block">
            <img
              src={trainerImage}
              alt="Rajvardhan Mane"
              className="h-28 w-28 rounded-full border-2 border-gray-700 object-cover object-[center_8%]"
              loading="lazy"
            />
          </div>

          <div className="space-y-4">
            <div>
              <span className="rounded-md border border-gray-700 bg-gray-900 px-2.5 py-1 text-xs font-semibold text-gray-300">
                Associate Developer 2 — PwC (Big 4)
              </span>
              <h3 className="mt-3 text-lg font-bold text-white">Rajvardhan Mane</h3>
              <p className="mt-0.5 text-xs text-gray-400">
                IT Graduate — Pune Institute of Computer Technology (PICT)
              </p>
            </div>

            <p className="text-sm leading-relaxed text-gray-400">
              Rajvardhan works at PricewaterhouseCoopers (PwC), one of the Big 4 consulting firms.
              His work covers Oracle CPQ development, enterprise systems, automation, and project delivery.
              He has worked directly with international clients across the US and Europe.
            </p>

            <div>
              <p className="mb-2 text-xs font-semibold text-gray-300">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-gray-700 bg-gray-900 px-2.5 py-1 text-xs text-gray-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-gray-300">International clients</p>
              <div className="flex flex-wrap gap-1.5">
                {clients.map((client) => (
                  <span
                    key={client}
                    className="rounded-md border border-accent/30 bg-accent/5 px-2.5 py-1 text-xs text-accent"
                  >
                    {client}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ─── Enroll ───────────────────────────────────────────────────────────────────
// Registration form. Validates name, email, phone, and course selection
// client-side before proceeding. If the user is not logged in, clicking
// Register Now opens the auth modal instead of proceeding.
// On successful validation, calls onProceedToPayment which switches the
// entire view to PaymentPage — nothing is written to the DB at this stage.
interface EnrollProps { isLoggedIn: boolean; onOpenAuth: () => void; onProceedToPayment: (d: EnrollData) => void; }

const Enroll: FC<EnrollProps> = ({ isLoggedIn, onOpenAuth, onProceedToPayment }) => {
  const [isAbilitySupport, setIsAbilitySupport] = useState(false);
  const [isAcknowledged, setIsAcknowledged] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [formStatus, setFormStatus] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const courseOptions = [
    { value: 'python', label: 'Python Programming' },
    { value: 'dsa-cpp', label: 'DSA with C++' },
    { value: 'full-stack', label: 'Full Stack Web Development' },
  ];

  const toggleCourse = (value: string) =>
    setSelectedCourses(prev =>
      prev.includes(value) ? prev.filter(c => c !== value) : [...prev, value]
    );

  // Returns an error string if invalid, empty string if valid
  const validateName  = (v: string) => v.trim() ? '' : 'Full name is required.';
  const validateEmail = (v: string) => {
    if (!v) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address.';
    return '';
  };
  const validatePhone = (v: string) => {
    // Accepts 10-digit Indian mobile numbers, optionally prefixed with +91
    if (!v) return 'Phone number is required.';
    if (!/^(\+91[\-\s]?)?[6-9]\d{9}$/.test(v.replace(/\s/g, '')))
      return 'Enter a valid 10-digit Indian mobile number.';
    return '';
  };

  // Clears a single field's error when the user starts correcting it
  const clearFieldError = (field: string) =>
    setFieldErrors(prev => ({ ...prev, [field]: '' }));

  const handleSubmit = (e: { currentTarget: HTMLFormElement; preventDefault(): void }) => {
    e.preventDefault();
    setFormStatus(null);

    // Guard: unauthenticated users must sign in before enrolling
    if (!isLoggedIn) {
      onOpenAuth();
      return;
    }

    const fd = new FormData(e.currentTarget);
    const name  = (fd.get('name')  as string) ?? '';
    const email = (fd.get('email') as string) ?? '';
    const phone = (fd.get('phone') as string) ?? '';

    const errors: Record<string, string> = {
      name:  validateName(name),
      email: validateEmail(email),
      phone: validatePhone(phone),
      course: selectedCourses.length === 0 ? 'Please select at least one course.' : '',
    };

    const hasFieldErrors = Object.values(errors).some(Boolean);
    if (hasFieldErrors) {
      setFieldErrors(errors);
      return;
    }

    if (isAbilitySupport && !isAcknowledged) {
      setFormStatus({ type: 'error', message: 'Please acknowledge the Ability Support Program terms before submitting.' });
      return;
    }

    onProceedToPayment({
      name,
      email,
      phone,
      message: (fd.get('message') as string) ?? '',
      courses: selectedCourses,
      abilitySupport: isAbilitySupport,
      acknowledged: isAcknowledged,
    });
  };

  return (
    <section id="enroll" className="border-b border-gray-700 py-16 md:py-20">
      <div className="mx-auto max-w-3xl px-4">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">Enroll</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">Sign up for a course</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            Fill in your details and we will follow up with next steps.
          </p>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} noValidate className="card space-y-5 p-5 md:p-7">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Full Name" id="name" error={fieldErrors.name}>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                className={`form-input ${fieldErrors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                onBlur={(e) => setFieldErrors(prev => ({ ...prev, name: validateName(e.target.value) }))}
                onChange={() => fieldErrors.name && clearFieldError('name')}
              />
            </FormField>
            <FormField label="Email Address" id="email" error={fieldErrors.email}>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                className={`form-input ${fieldErrors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                onBlur={(e) => setFieldErrors(prev => ({ ...prev, email: validateEmail(e.target.value) }))}
                onChange={() => fieldErrors.email && clearFieldError('email')}
              />
            </FormField>
          </div>

          <FormField label="Phone Number" id="phone" error={fieldErrors.phone}>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="+91 XXXXX XXXXX"
              className={`form-input ${fieldErrors.phone ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
              onBlur={(e) => setFieldErrors(prev => ({ ...prev, phone: validatePhone(e.target.value) }))}
              onChange={() => fieldErrors.phone && clearFieldError('phone')}
            />
          </FormField>

          <div>
            <p className="mb-2 text-xs font-medium text-gray-300">Course</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {courseOptions.map((course) => (
                <label
                  key={course.value}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                    selectedCourses.includes(course.value)
                      ? 'border-green-500 bg-green-500/10'
                      : fieldErrors.course
                      ? 'border-red-500/60 hover:border-red-500'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedCourses.includes(course.value)}
                    onChange={() => { toggleCourse(course.value); clearFieldError('course'); }}
                    className="h-4 w-4 shrink-0 rounded border-gray-600 bg-gray-800 text-green-500 focus:ring-green-500 focus:ring-offset-gray-900"
                  />
                  <span className="text-sm font-medium text-white">{course.label}</span>
                </label>
              ))}
            </div>
            {fieldErrors.course && (
              <p className="mt-1.5 text-xs text-red-400">{fieldErrors.course}</p>
            )}
          </div>

          <FormField label="Message" id="message">
            <textarea
              id="message"
              name="message"
              rows={3}
              placeholder="Tell us about your goals or questions"
              className="form-input resize-none"
            />
          </FormField>

          <div className="space-y-3">
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-700 p-3 transition-colors hover:border-gray-600">
              <input
                type="checkbox"
                checked={isAbilitySupport}
                onChange={(e) => setIsAbilitySupport(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-600 bg-gray-800 text-accent focus:ring-accent focus:ring-offset-gray-900"
              />
              <div>
                <p className="text-sm font-semibold text-white">Apply for Ability Support Program</p>
                <p className="mt-0.5 text-xs text-gray-400">
                  Requires a valid disability certificate and UDID card. Provides financial assistance for inclusive education.
                </p>
              </div>
            </label>

            {isAbilitySupport && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="overflow-hidden"
              >
                <div className={`space-y-3 rounded-lg border bg-gray-900 p-4 transition-colors ${
                  isAbilitySupport && !isAcknowledged && formStatus?.type === 'error'
                    ? 'border-red-500'
                    : 'border-gray-700'
                }`}>
                  <p className="text-xs font-semibold uppercase tracking-widest text-accent">Program Terms</p>
                  <p className="text-xs leading-relaxed text-gray-400">
                    No upfront discount is applied. You pay 100% of the course fee at enrollment.
                    Upon successfully completing the program, a 50% refund is processed.
                    Dropping out or not completing the program voids the refund.
                  </p>
                  <label className="flex cursor-pointer items-start gap-3 border-t border-gray-700 pt-3">
                    <input
                      type="checkbox"
                      checked={isAcknowledged}
                      onChange={(e) => { setIsAcknowledged(e.target.checked); setFormStatus(null); }}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-600 bg-gray-800 text-accent focus:ring-accent focus:ring-offset-gray-900"
                    />
                    <span className={`text-xs ${isAbilitySupport && !isAcknowledged && formStatus?.type === 'error' ? 'text-red-400' : 'text-gray-300'}`}>
                      I understand and agree to the 100% upfront payment and 50% post-completion refund.
                    </span>
                  </label>
                  {isAbilitySupport && !isAcknowledged && formStatus?.type === 'error' && (
                    <p className="text-xs text-red-400">You must tick this box to continue.</p>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {formStatus && (
            <div className={`rounded-lg border px-4 py-3 text-sm font-medium ${
              formStatus.type === 'error'
                ? 'border-red-800 bg-red-950 text-red-400'
                : 'border-green-800 bg-green-950 text-green-400'
            }`}>
              {formStatus.message}
            </div>
          )}

          {!isLoggedIn && (
            <p className="rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-sm text-gray-400">
              You need to{' '}
              <button type="button" onClick={onOpenAuth} className="font-semibold text-accent underline underline-offset-2 hover:text-amber-400">
                sign in
              </button>
              {' '}before submitting your registration.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="submit" className="btn-primary px-6 py-2.5 text-sm">
              Register Now
            </button>
            <a
              href="https://wa.me/919373498973"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#25D366]/50 bg-[#25D366]/10 px-5 py-2.5 text-sm font-semibold text-[#25D366] transition-colors hover:bg-[#25D366]/15"
            >
              Chat on WhatsApp
            </a>
          </div>
        </form>
      </div>
    </section>
  );
};

// ─── FormField ────────────────────────────────────────────────────────────────
// Reusable label wrapper used in the Enroll form. Renders the field label,
// the input/select/textarea child, and an optional red error message below.
interface FormFieldProps {
  label: string;
  id: string;
  children: React.ReactNode;
  error?: string;
}

const FormField: FC<FormFieldProps> = ({ label, id, children, error }) => (
  <label htmlFor={id} className="block space-y-1.5">
    <span className="text-xs font-medium text-gray-300">{label}</span>
    {children}
    {error && <p className="text-xs text-red-400">{error}</p>}
  </label>
);

// ─── ContactFooter ────────────────────────────────────────────────────────────
// Site footer with contact details, section links, social links, and copyright.
const ContactFooter: FC = () => (
  <footer id="contact" className="border-t border-gray-700 py-10 text-sm text-gray-400">
    <div className="mx-auto max-w-6xl px-4">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-semibold text-white">Algomint Technologies</p>
          <div className="mt-3 space-y-1 text-xs">
            <p>+91 93734 98973</p>
            <p>rajvardhanmane891@outlook.com</p>
            <p>India · www.algominttech.in</p>
          </div>
        </div>

        <nav className="flex flex-wrap gap-4 text-sm">
          {[
            { href: '#home', label: 'Home' },
            { href: '#courses', label: 'Courses' },
            { href: '#why-us', label: 'Why Us' },
            { href: '#trainer', label: 'Trainer' },
            { href: '#enroll', label: 'Enroll' },
          ].map((link) => (
            <a key={link.href} href={link.href} className="transition-colors duration-150 hover:text-white">
              {link.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-gray-700 pt-4 md:flex-row md:items-center md:justify-between">
        <p className="text-xs">© 2026 Algomint Technologies. All rights reserved.</p>
        <div className="flex flex-wrap gap-4 text-xs">
          {[
            { href: '#', label: 'Instagram' },
            { href: '#', label: 'LinkedIn' },
            { href: '#', label: 'YouTube' },
            { href: 'https://wa.me/919373498973', label: 'WhatsApp' },
          ].map((link) => (
            <a key={link.label} href={link.href} className="transition-colors duration-150 hover:text-white">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  </footer>
);

// Converts a File object to a base64 data-URL string for MongoDB storage
const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

// Pricing tiers: 1 course ₹999, 2 courses ₹1,999, 3 courses ₹2,999
const calcTotal = (courses: string[]) =>
  courses.length === 1 ? 999 : courses.length === 2 ? 1999 : 2999;

// ─── PaymentPage ──────────────────────────────────────────────────────────────
// Full-page checkout shown after the enroll form is validated.
// Flow: order summary → UPI QR (with 5-min timer) → Google Form confirmation
//       → screenshot upload → Confirm Payment (POST to /payment-confirm).
// Screenshot is stored as base64 in MongoDB with paymentStatus: "pending".
// Admin manually updates paymentStatus to "verified" after checking payment.
interface PaymentPageProps { data: EnrollData; isLoggedIn: boolean; onBack: () => void; }

const PaymentPage: FC<PaymentPageProps> = ({ data, isLoggedIn, onBack }) => {
  const total = calcTotal(data.courses);

  const [showQR, setShowQR] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [timerActive, setTimerActive] = useState(false);

  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotError, setScreenshotError] = useState('');
  const [screenshotPreview, setScreenshotPreview] = useState('');

  const [formClicked, setFormClicked] = useState(false);
  const [formError, setFormError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!timerActive) return;
    if (timeLeft <= 0) { setShowQR(false); setTimerActive(false); return; }
    const id = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timerActive, timeLeft]);

  // Reveals QR and resets the 5-minute countdown each time it is called
  const handleShowQR = () => {
    setShowQR(true);
    setTimeLeft(300);
    setTimerActive(true);
  };

  // Formats seconds into MM:SS display for the countdown timer
  const fmt = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setScreenshotError('');
    setScreenshot(null);
    setScreenshotPreview('');
    if (!file) return;
    // Only accept image types
    if (!file.type.startsWith('image/')) { setScreenshotError('Please upload an image file (PNG, JPG, etc.).'); return; }
    // Reject files over 1 MB to keep base64 payload reasonable for MongoDB
    if (file.size > 1_048_576) { setScreenshotError('Image must be under 1 MB.'); return; }
    setScreenshot(file);
    setScreenshotPreview(URL.createObjectURL(file));
  };

  const handleConfirm = async () => {
    // Both the Google Form and screenshot are mandatory before submission
    if (!formClicked) { setFormError(true); setSubmitError(''); return; }
    if (!screenshot) { setSubmitError('Please attach your payment screenshot before confirming.'); return; }
    setSubmitError('');
    setSubmitting(true);
    try {
      const base64 = await toBase64(screenshot);
      const res = await fetch('http://localhost:5000/payment-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: localStorage.getItem('token') ?? '' },
        body: JSON.stringify({ ...data, course: data.courses, amount: total, paymentScreenshot: base64 }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Something went wrong. Please try again.');
      }
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not confirm payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-900 px-4 text-center">
        <div className="card max-w-md w-full p-8 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500/15 border border-green-500/30">
            <svg className="h-7 w-7 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
          </div>
          <h2 className="text-xl font-bold text-white">Payment submitted</h2>
          <p className="text-sm leading-relaxed text-gray-400">
            Your payment screenshot has been received. We will verify it and confirm your enrollment shortly.
          </p>
          <p className="text-sm text-gray-400">
            For queries: <span className="text-white">+91 93734 98973</span>
          </p>
          <button onClick={onBack} className="btn-primary w-full py-2.5 text-sm mt-2">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-700 bg-gray-900">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-3.5">
          <span className="text-sm font-semibold text-white">Complete Payment</span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">

        {/* Order summary */}
        <div className="card p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">Order Summary</h2>
          <div className="space-y-2">
            {data.courses.map(c => (
              <div key={c} className="text-sm text-gray-300">{COURSE_LABELS[c] ?? c}</div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-gray-700 pt-4 text-base font-bold">
            <span className="text-white">Total</span>
            <span className="text-accent">₹{total.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* UPI payment */}
        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-accent">Pay via UPI</h2>

          {showQR && timerActive && (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-red-800 bg-red-950 py-2 text-sm font-semibold text-red-400">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              {fmt(timeLeft)}
            </div>
          )}

          {timeLeft === 0 && !showQR && (
            <p className="text-center text-xs text-gray-500">QR expired. Click Show QR to generate a new one.</p>
          )}

          <div className="relative mx-auto w-fit">
            <img
              src={payQR}
              alt="Payment QR"
              className={`h-56 w-56 rounded-xl border border-gray-700 object-cover transition-all duration-500 ${showQR ? '' : 'blur-lg'}`}
            />
            {!showQR && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                <button type="button" onClick={handleShowQR} className="btn-primary px-5 py-2 text-sm">
                  Show QR
                </button>
              </div>
            )}
          </div>

          {showQR && (
            <div className="rounded-lg border border-amber-800 bg-amber-950 px-4 py-2.5 text-center text-xs font-medium text-amber-400">
              Please pay within the timer.
            </div>
          )}
        </div>

        {/* Google Form */}
        <div className={`card p-5 space-y-3 transition-colors ${formError && !formClicked ? 'border-red-500' : ''}`}>
          <h2 className={`text-sm font-semibold uppercase tracking-widest ${formError && !formClicked ? 'text-red-400' : 'text-accent'}`}>
            Confirm via Form <span className="text-red-500">*</span>
          </h2>
          <p className="text-sm leading-relaxed text-gray-400">
            To complete your enrollment, you must submit your payment details via the form below.
            Click the link to open the form and fill in your transaction details.
          </p>
          <button
            type="button"
            onClick={() => {
              setFormClicked(true);
              setFormError(false);
              window.open(PAYMENT_FORM_URL, '_blank', 'noopener,noreferrer');
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-600"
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
// Popup that appears 210 seconds after a visitor's first page load (wall-clock,
// so it persists across reloads). Once dismissed it never shows again.
// Completely suppressed when the user is already logged in.

// localStorage key marking that the nudge has been shown and dismissed
const NUDGE_KEY = 'algomint_nudge_shown';
// localStorage key recording the timestamp of the user's very first visit
const NUDGE_VISIT_KEY = 'algomint_first_visit';

interface SignupNudgeProps { isLoggedIn: boolean; onOpenAuth: () => void; forceVisible?: boolean; onForceClose?: () => void; }

const SignupNudge: FC<SignupNudgeProps> = ({ isLoggedIn, onOpenAuth, forceVisible, onForceClose }) => {
  const [visible, setVisible] = useState(false);
  const showing = forceVisible || visible;

  useEffect(() => {
    // Hide immediately if the user logs in while the timer is still running
    if (isLoggedIn) { setVisible(false); return; }
    // Don't show again if already dismissed in a previous session
    if (localStorage.getItem(NUDGE_KEY)) return;

    const now = Date.now();
    // Record first visit time so the countdown survives page reloads
    if (!localStorage.getItem(NUDGE_VISIT_KEY)) {
      localStorage.setItem(NUDGE_VISIT_KEY, String(now));
    }

    const firstVisit = parseInt(localStorage.getItem(NUDGE_VISIT_KEY)!);
    // Calculate how much of the 210s window remains since first visit
    const remaining = Math.max(0, 210_000 - (now - firstVisit));

    if (remaining === 0) {
      setVisible(true); // 210s already elapsed — show immediately
      return;
    }

    const timer = setTimeout(() => setVisible(true), remaining);
    return () => clearTimeout(timer); // cleanup cancels timer if user logs in early
  }, [isLoggedIn]);

  const dismiss = () => {
    setVisible(false);
    onForceClose?.(); // notify parent when dismissed via test button
    localStorage.setItem(NUDGE_KEY, '1');
  };

  const handleSignIn = () => {
    dismiss();
    onOpenAuth();
  };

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
          <button
            type="button"
            onClick={handleSignIn}
            className="btn-primary flex-1 px-4 py-2 text-sm"
          >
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
