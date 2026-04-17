import { useState, type FC } from 'react';
import { motion } from 'framer-motion';
import './index.css';
import logoImage from '../logo.png';
import trainerImage from '../picture.png';
import AuthPage from "./AuthPage";

const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#courses', label: 'Courses' },
  { href: '#why-us', label: 'Why Us' },
  { href: '#trainer', label: 'Trainer' },
  { href: '#contact', label: 'Contact' },
];

const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] },
};

// ----------------------------------------------------------------------
// MAIN APP COMPONENT
// Acts as the root layout container. Groups all sections in order.
// ----------------------------------------------------------------------
// harsh : 10/4/26 login page
const App: FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  return (
    <>
      {isLoggedIn ? (
        <MainApp />
      ) : (
        <AuthPage setIsLoggedIn={setIsLoggedIn} />
      )}
    </>
  );
};
const MainApp: FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020617] via-navy to-black text-white">
      <Navbar />
      <main className="relative overflow-hidden">
        <Hero />
        <Courses />
        <WhyUs />
        <DailyFormat />
        <Trainer />
        <Enroll />
        <ContactFooter />
      </main>
    </div>
  );
};

// ----------------------------------------------------------------------
// NAVBAR COMPONENT
// Top navigation bar with logo, page links, and "Book Free Demo" button.
// Sticky positioned to stay at the top during scroll.
// ----------------------------------------------------------------------
const Navbar: FC = () => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-navy/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:py-4">
        <motion.a
          href="#home"
          className="flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-electric to-gold shadow-glow-blue">
            <img
              src={logoImage}
              alt="Algomint Technologies logo"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-[0.18em] text-electric">
              ALGOMINT <span className="text-gold">TECHNOLOGIES</span>
            </p>
            <p className="text-[11px] text-white/60">Coding & Internship Programs</p>
          </div>
        </motion.a>

        <nav className="hidden items-center gap-8 text-xs font-medium text-white/70 md:flex">
          {navLinks.map((link) => (
            <motion.a
              key={link.href}
              href={link.href}
              className="hover-link hover:text-gold"
              whileHover={{ y: -1 }}
              whileTap={{ y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {link.label}
            </motion.a>
          ))}
          <motion.a
            href="https://forms.cloud.microsoft/r/qTrwWKqwde?origin=lprLink"
            target="_blank"
            rel="noreferrer"
            className="btn-primary-gradient whitespace-nowrap text-xs font-semibold"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            Book Free Demo
          </motion.a>
          <button
  onClick={() => {
    localStorage.removeItem("token");
    window.location.reload();
  }}
>
  Logout
</button>
        </nav>
      </div>
    </header>
  );
};

// ----------------------------------------------------------------------
// HERO SECTION
// The landing/top section ("Become a Coding Expert!") with primary CTAs,
// background gradients, and summary statistics badges.
// ----------------------------------------------------------------------
const Hero: FC = () => {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-navy via-[#02091b] to-black"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-80 w-80 rounded-full bg-electric/20 blur-3xl" />
        <div className="absolute -right-40 top-0 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_1px_1px,#1E90FF_1px,transparent_0)] [background-size:36px_36px]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.16),transparent_60%)]" />
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-10 px-4 py-16 md:flex-row md:py-24 lg:py-28">
        <motion.div
          className="relative z-10 max-w-xl space-y-6"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <motion.div
            className="inline-flex cursor-default items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/80 shadow-glow-blue"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <span className="uppercase tracking-[0.18em] text-[10px] font-semibold text-gold">
              Training & Internship Program
            </span>
          </motion.div>

          <h1 className="text-balance text-3xl font-semibold leading-[1.1] text-white md:text-4xl lg:text-5xl">
            Become a{' '}
            <span className="bg-gradient-to-r from-gold via-[#ffe9b3] to-gold bg-clip-text text-transparent">
              Coding Expert
            </span>
            !
          </h1>

          <p className="text-sm font-medium text-gold md:text-base">
            Kickstart your tech career with expert-led live courses.
          </p>

          <p className="max-w-md text-sm text-white/70 md:text-[15px]">
            Live training programs with hands-on projects, internship support, and placement
            preparation — designed for students and aspiring developers.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <motion.a
              href="#enroll"
              className="btn-primary-gradient text-xs md:text-sm"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              Enroll Now
            </motion.a>
            <motion.a
              href="https://forms.cloud.microsoft/r/qTrwWKqwde?origin=lprLink"
              target="_blank"
              rel="noreferrer"
              className="btn-outline-electric text-xs md:text-sm"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              Book Free Demo Class
            </motion.a>
          </div>

          <motion.div
            className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-white/60 md:text-xs"
            {...fadeInUp}
          >
            <StatBadge label="Courses" value="3" />
            <StatBadge label="Duration" value="90 Days" />
            <StatBadge label="Mode" value="Live Online" />
            <StatBadge label="Support" value="Placement + Internship" />
          </motion.div>
        </motion.div>

        <motion.div
          className="relative z-10 flex-1"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
        >
          <motion.div
            className="glass-card relative mx-auto max-w-md cursor-default border-white/10 bg-white/5 p-5 shadow-glow-blue"
            whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
          >
            <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full border border-electric/60 bg-electric/20 blur-xl" />
            <div className="absolute -bottom-10 left-10 h-24 w-24 rounded-full border border-gold/60 bg-gold/15 blur-3xl" />

            <div className="relative space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-2xl border border-gold/60 bg-white/5">
                  <img
                    src={logoImage}
                    alt="Algomint Technologies logo"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] text-electric">
                    ALGOMINT <span className="text-gold">TECHNOLOGIES</span>
                  </p>
                  <p className="text-[11px] text-white/50">Premium Coding & Internship Programs</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                {[
                  { value: 'Live', label: 'Interactive Sessions', color: 'text-gold' },
                  { value: '3', label: 'Courses', color: 'text-electric' },
                  { value: '90', label: 'Days', color: 'text-gold' },
                ].map((stat) => (
                  <motion.div
                    key={stat.label}
                    className="cursor-default rounded-xl bg-black/40 p-3"
                    whileHover={{ scale: 1.03, y: -2 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  >
                    <p className={`text-lg font-semibold ${stat.color}`}>{stat.value}</p>
                    <p className="mt-1 text-white/60">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              <p className="text-[11px] text-white/60">
                Structured live classes · Dedicated doubt support · Internship & placement
                preparation tailored for Indian tech careers.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

interface StatBadgeProps {
  label: string;
  value: string;
}

const StatBadge: FC<StatBadgeProps> = ({ label, value }) => (
  <motion.div
    className="flex cursor-default items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 backdrop-blur"
    whileHover={{ scale: 1.05, y: -1 }}
    transition={{ duration: 0.2, ease: 'easeOut' }}
  >
    <span className="text-[11px] font-semibold text-gold">{value}</span>
    <span className="text-[10px] uppercase tracking-[0.16em] text-white/50">{label}</span>
  </motion.div>
);

// ----------------------------------------------------------------------
// COURSES SECTION
// Displays the 3 main programs (Python, DSA, Full Stack) offered.
// Manages the state for the CourseDetailsModal popup.
// ----------------------------------------------------------------------
const Courses: FC = () => {
  const [selectedCourse, setSelectedCourse] = useState<CourseCardProps | null>(null);

  return (
    <section
      id="courses"
      className="border-b border-white/5 bg-gradient-to-b from-black via-[#020617] to-navy py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-4">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          {...fadeInUp}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric">
            Our Programs
          </p>
          <h2 className="mt-2 text-2xl font-semibold md:text-3xl">
            Choose Your Path to a Tech Career
          </h2>
          <p className="mt-3 text-sm text-white/70">
            Job-oriented, placement-focused programs designed for students, freshers, and career
            switchers in India&apos;s tech ecosystem.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <CourseCard
            icon="🐍"
            title="Python Programming (Job-Oriented)"
            badge="Most Popular"
            duration="3 Months · Live Daily Sessions"
            description="From beginner to job-ready Python developer with real-world projects and career preparation."
            // harsh : 30/03/2026 adding brochur pdfs to view button
            brochure="/brochures/python_programming_program.pdf" 
            highlights={[
              'Month 1 — Python Foundations',
              'Month 2 — Intermediate Python',
              'Month 3 — Project + Career: Real-world project, Git, deployment basics, resume prep, mock interviews',
            ]}
            whoShouldJoin="Beginners, college students, graduates, and career switchers looking for a solid Python base."
            outcomes="Python Developer, automation scripts, backend fundamentals, strong foundation for internships."
            onOpen={() => setSelectedCourse({
              icon: '🐍',
              title: 'Python Programming (Job-Oriented)',
              badge: 'Most Popular',
              duration: '3 Months · Live Daily Sessions',
              description: 'From beginner to job-ready Python developer with real-world projects and career preparation.',
              // harsh : 30/03/2026 adding brochur pdfs to view button
              brochure:"/brochures/python_programming_program.pdf",
              highlights: [
                'Month 1 — Python Foundations',
                'Month 2 — Intermediate Python',
                'Month 3 — Project + Career: Real-world project, Git, deployment basics, resume prep, mock interviews',
              ],
              whoShouldJoin: 'Beginners, college students, graduates, and career switchers looking for a solid Python base.',
              outcomes: 'Python Developer, automation scripts, backend fundamentals, strong foundation for internships.',
            })}
          />
          <CourseCard
            icon="⚡"
            title="DSA with C++ (Placement Focused)"
            badge="Placement Ready"
            duration="3 Months · Live Daily Sessions"
            description="Master Data Structures and Algorithms with C++ — from zero to placement ready in 90 days."
            // harsh : 30/03/2026 adding brochur pdfs to view button
            brochure="/brochures/DSA_with_CPP_Professional_Presentation.pdf"
            highlights={[
              'Month 1 — C++ Foundations',
              'Month 2 — Advanced DSA',
              'Month 3 — Project + Placements: Real project, optimization, resume, LinkedIn, mock interviews, company prep',
            ]}
            extra="Daily practice on LeetCode, CodeStudio, GeeksforGeeks, and CodeChef with structured tracking."
            outcomes="Preparation for product & service-based company interviews, on-campus and off-campus drives."
            onOpen={() => setSelectedCourse({
              icon: '⚡',
              title: 'DSA with C++ (Placement Focused)',
              badge: 'Placement Ready',
              duration: '3 Months · Live Daily Sessions',
              description: 'Master Data Structures and Algorithms with C++ — from zero to placement ready in 90 days.',
              // harsh : 30/03/2026 adding brochur pdfs to view button
              brochure: "/brochures/DSA_with_CPP_Professional_Presentation.pdf",
              highlights: [
                'Month 1 — C++ Foundations',
                'Month 2 — Advanced DSA',
                'Month 3 — Project + Placements: Real project, optimization, resume, LinkedIn, mock interviews, company prep',
              ],
              extra: 'Daily practice on LeetCode, CodeStudio, GeeksforGeeks, and CodeChef with structured tracking.',
              outcomes: 'Preparation for product & service-based company interviews, on-campus and off-campus drives.',
            })}
          />
          <CourseCard
            icon="🌐"
            title="Full Stack Web Development (Industry Ready)"
            badge="Industry Ready"
            duration="3 Months · Live Daily Sessions"
            description="Frontend to backend mastery — build and deploy complete web applications from scratch."
            // harsh : 30/03/2026 adding brochur pdfs to view button
            brochure="/brochures/full_stack_web_development_program_renew.pdf"
            highlights={[
              'Month 1 — Frontend: HTML5, CSS3, Flexbox/Grid, JavaScript, DOM, responsive design, Git & GitHub, mini projects',
              'Month 2 — Backend: Node.js, Express.js, REST APIs, JWT auth, MongoDB/SQL, CRUD, middleware',
              'Month 3 — Full Stack Project: API integration, deployment (Vercel/Render/Netlify), portfolio, resume, mocks',
            ]}
            techStack="HTML5 · CSS3 · JavaScript · React.js · Node.js · MongoDB · Git"
            outcomes="Frontend, backend, or full stack development roles and strong internship profiles."
            onOpen={() => setSelectedCourse({
              icon: '🌐',
              title: 'Full Stack Web Development (Industry Ready)',
              badge: 'Industry Ready',
              duration: '3 Months · Live Daily Sessions',
              description: 'Frontend to backend mastery — build and deploy complete web applications from scratch.',
              highlights: [
                'Month 1 — Frontend: HTML5, CSS3, Flexbox/Grid, JavaScript, DOM, responsive design, Git & GitHub, mini projects',
                'Month 2 — Backend: Node.js, Express.js, REST APIs, JWT auth, MongoDB/SQL, CRUD, middleware',
                'Month 3 — Full Stack Project: API integration, deployment (Vercel/Render/Netlify), portfolio, resume, mocks',
              ],
              techStack: 'HTML5 · CSS3 · JavaScript · React.js · Node.js · MongoDB · Git',
              outcomes: 'Frontend, backend, or full stack development roles and strong internship profiles.',
            })}
          />
        </div>
      </div>
      <CourseDetailsModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
    </section>
  );
};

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
  // harsh : 30/03/2026 adding brochur pdfs to view button
  brochure?: string;
  onOpen?: () => void;
}

const CourseCard: FC<CourseCardProps> = ({
  icon,
  title,
  badge,
  duration,
  description,
  outcomes,
  // harsh : 30/03/2026 adding brochur pdfs to view button
  brochure,
  onOpen,
}) => {
  return (
    <motion.article
      className="glass-card group flex cursor-pointer flex-col border-t-2 border-t-gold/80 bg-gradient-to-b from-white/10 via-white/5 to-black/40 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.85)]"
      whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
      {...fadeInUp}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => event.key === 'Enter' && onOpen?.()}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-black/80 text-lg">
            {icon}
          </div>
          <div>
            <h3 className="text-sm font-semibold leading-tight md:text-[15px]">{title}</h3>
            <p className="mt-1 text-[11px] text-white/60">{duration}</p>
          </div>
        </div>
        <span className="rounded-full bg-gold/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold border border-gold/40">
          {badge}
        </span>
      </div>

      <p className="mt-3 text-xs text-white/70">{description}</p>

      <p className="mt-2 text-[11px] text-white/65">
        <span className="font-semibold text-gold">Career outcomes:</span> {outcomes}
      </p>

      <p className="mt-3 rounded-xl border border-white/10 bg-black/40 p-3 text-[11px] text-white/65">
        Tap the card to view full curriculum and details.
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
        <motion.button
          type="button"
          className="btn-primary-gradient px-4 py-2 text-[11px]"
          onClick={(e) => { e.stopPropagation(); onOpen?.(); }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          View Details
        </motion.button>
        {brochure && (
  <motion.a
    href={brochure}
    target="_blank"
    rel="noopener noreferrer"
    className="rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-[11px] font-semibold text-gold transition-colors duration-200 hover:bg-gold/20 inline-block"
    onClick={(e) => e.stopPropagation()}
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.98 }}
  >
    View Brochure
  </motion.a>
)}
      </div>
    </motion.article>
  );
};
// harsh : 30/03/2026 adding brochur pdfs to view button
interface CourseDetailsModalProps {
  course: CourseCardProps | null;
  onClose: () => void;
}

const CourseDetailsModal: FC<CourseDetailsModalProps> = ({ course, onClose }) => {
  if (!course) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative my-6 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gold/20 bg-gradient-to-b from-[#0a0f1a] via-[#020617] to-black shadow-[0_0_60px_rgba(212,175,55,0.15),0_25px_80px_rgba(0,0,0,0.8)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-electric/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-gold/10 blur-3xl" />

        <div className="relative sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-[#020617]/95 px-6 py-5 backdrop-blur md:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-black/60 text-2xl ring-1 ring-gold/30">
              {course.icon}
            </div>
            <div>
              <span className="inline-block rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold ring-1 ring-gold/30">
                {course.badge}
              </span>
              <h3 className="mt-2 text-xl font-bold text-white md:text-2xl">{course.title}</h3>
              <p className="mt-1 text-sm text-gold/90">{course.duration}</p>
            </div>
          </div>
          <motion.button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition-colors duration-200 hover:border-gold/40 hover:text-gold hover:bg-gold/5"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            Close
          </motion.button>
        </div>

        <div className="relative overflow-y-auto px-6 py-5 md:px-8 md:py-6">
          <p className="text-base leading-relaxed text-white/90 md:text-lg">{course.description}</p>

          <div className="relative mt-6 rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
            <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-electric">Curriculum</h4>
            <ul className="space-y-2.5">
              {course.highlights.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm leading-relaxed text-white/85 md:text-base"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold/80" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-5 space-y-4">
            {course.whoShouldJoin && (
              <div className="rounded-xl border border-gold/20 bg-gold/5 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-gold">Who should join</p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/90 md:text-base">
                  {course.whoShouldJoin}
                </p>
              </div>
            )}
            {course.extra && (
              <div className="rounded-xl border border-electric/20 bg-electric/5 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-electric">
                  Daily practice
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/90 md:text-base">
                  {course.extra}
                </p>
              </div>
            )}
            {course.techStack && (
              <div className="rounded-xl border border-electric/20 bg-electric/5 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-electric">Tech stack</p>
                <p className="mt-1.5 text-sm font-medium text-white/90 md:text-base">
                  {course.techStack}
                </p>
              </div>
            )}
            <div className="rounded-xl border border-gold/20 bg-gold/5 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-gold">Career outcomes</p>
              <p className="mt-1.5 text-sm leading-relaxed text-white/90 md:text-base">
                {course.outcomes}
              </p>
            </div>
          </div>

          <motion.a
            href="https://forms.cloud.microsoft/r/qTrwWKqwde?origin=lprLink"
            target="_blank"
            rel="noreferrer"
            className="relative mt-6 block w-full rounded-xl bg-gradient-to-r from-electric to-electric/80 py-3.5 text-center text-sm font-semibold text-white shadow-glow-blue transition hover:from-electric/90 hover:to-electric/70 hover:shadow-[0_0_30px_rgba(30,144,255,0.4)]"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            Book Free Demo
          </motion.a>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ----------------------------------------------------------------------
// WHY CHOOSE US SECTION
// A grid of features/benefits (Expert-Led, Placement, etc.) showcasing 
// the value of Algomint's programs.
// ----------------------------------------------------------------------
const WhyUs: FC = () => {
  const items = [
    {
      icon: '🎯',
      title: 'Expert-Led Live Sessions',
      text: 'Daily 1–1.5 hr live sessions on Google Meet / MS Teams with structured explanations.',
    },
    {
      icon: '🛠️',
      title: 'Hands-On Projects',
      text: 'Build real-world projects every month to showcase in your portfolio and resume.',
    },
    {
      icon: '🏆',
      title: 'Placement Assistance',
      text: 'Mock interviews, resume building, and LinkedIn optimization tailored for Indian companies.',
    },
    {
      icon: '📚',
      title: 'Structured Roadmap',
      text: 'Beginner to advanced progression with clear weekly milestones and checkpoints.',
    },
    {
      icon: '💬',
      title: 'Dedicated Mentorship',
      text: 'Personal doubt resolution after every session through chat and live support.',
    },
    {
      icon: '🌐',
      title: 'Internship Support',
      text: 'Guidance on internships, referrals, and building job-ready profiles.',
    },
  ];

  return (
    <section
      id="why-us"
      className="border-b border-white/5 bg-gradient-to-b from-navy via-black to-navy py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-4">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          {...fadeInUp}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric">
            Why Choose Algomint Technologies?
          </p>
          <h2 className="mt-2 text-2xl font-semibold md:text-3xl">
            Premium, High-Impact Learning Experience
          </h2>
          <p className="mt-3 text-sm text-white/70">
            We blend structured curriculum, live mentorship, and project-based learning so that you
            are truly job-ready — not just certificate-ready.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {items.map((item, index) => (
            <motion.div key={item.title} {...fadeInUp}>
              <motion.div
                className="glass-card relative overflow-hidden border border-gold/30 bg-white/5 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.9),inset_0_1px_0_0_rgba(255,255,255,0.08),0_0_40px_rgba(212,175,55,0.08)]"
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 1 + index * 0.12,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  repeatType: 'loop',
                }}
                whileHover={{ y: -4, scale: 1.01 }}
              >
                <div className="why-us-card-shine pointer-events-none" aria-hidden />
                <div className="relative">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 text-lg">
                      {item.icon}
                    </div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                  </div>
                  <p className="mt-2 text-[11px] text-white/70">{item.text}</p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ----------------------------------------------------------------------
// DAILY FORMAT SECTION
// "What Your Day Looks Like" - displays a timeline/caterpillar animation
// of the daily learning routine and structure.
// ----------------------------------------------------------------------
const DailyFormat: FC = () => {
  const steps = [
    { title: 'Live Session (1–1.5 hrs)', text: 'Concept explanation + live coding walkthrough.' },
    { title: 'Concept + Live Demo', text: 'Understand theory through practical, industry examples.' },
    { title: 'Practice & Assignments', text: 'Solve problems and build mini-features the same day.' },
    { title: 'Doubt Clearing Next Class', text: 'Dedicated time to clarify all previous doubts.' },
    { title: 'Weekly Project Review', text: 'Feedback on your code, project progress, and clarity.' },
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.18,
        delayChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, x: -60, scale: 0.92 },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] },
    },
  };

  return (
    <section
      id="format"
      className="border-b border-white/5 bg-gradient-to-b from-black via-[#020617] to-black py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-4">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          {...fadeInUp}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric">
            Daily Learning Flow
          </p>
          <h2 className="mt-2 text-2xl font-semibold md:text-3xl">What Your Day Looks Like</h2>
          <p className="mt-3 text-sm text-white/70">
            A predictable, outcome-driven routine that helps you stay consistent without feeling
            overwhelmed.
          </p>
        </motion.div>

        {/* Snake trail connecting dots */}
        <motion.div
          className="mx-auto mt-10 hidden max-w-5xl items-center md:flex"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          {steps.map((_, i) => (
            <div key={i} className="flex flex-1 items-center last:flex-none">
              <div className="daily-dot h-3 w-3 rounded-full bg-electric/70 shadow-[0_0_10px_rgba(30,144,255,0.5)]" />
              {i < steps.length - 1 && (
                <div className="daily-trail mx-0 h-[2px] flex-1" />
              )}
            </div>
          ))}
        </motion.div>

        {/* Step cards with staggered caterpillar entrance */}
        <motion.div
          className="mt-4 grid gap-4 md:grid-cols-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="daily-card-float glass-card relative flex cursor-default flex-col border-white/10 bg-gradient-to-b from-white/10 via-white/5 to-black/40 p-4 text-[11px]"
              variants={cardVariants}
              whileHover={{ y: -6, scale: 1.03, transition: { duration: 0.25, ease: 'easeOut' } }}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-electric/20 text-[11px] font-semibold text-electric">
                  {index + 1}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-electric/40 via-gold/50 to-transparent" />
              </div>
              <h3 className="text-xs font-semibold">{step.title}</h3>
              <p className="mt-2 text-white/70">{step.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// ----------------------------------------------------------------------
// TRAINER PROFILE SECTION
// Details about the instructor (Rajvardhan Mane), including skills, 
// past companies, and international clients.
// ----------------------------------------------------------------------
const Trainer: FC = () => {
  const tags = [
    'Oracle CPQ',
    'Enterprise Systems',
    'Automation',
    'Project Lifecycle',
    'Client Coordination',
  ];

  const clients = ['Extreme Networks', 'United Airlines', 'Omnissa', 'FIS Bank'];

  return (
    <section
      id="trainer"
      className="border-b border-white/5 bg-gradient-to-b from-navy via-black to-navy py-16 md:py-20"
    >
      <div className="mx-auto max-w-5xl px-4">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          {...fadeInUp}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric">
            Trainer Profile
          </p>
          <h2 className="mt-2 text-2xl font-semibold md:text-3xl">Learn from an Industry Expert</h2>
        </motion.div>

        <motion.div
          className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)] items-center"
          {...fadeInUp}
        >
          <div className="flex justify-center">
            <motion.div
              className="relative cursor-default"
              whileHover={{ scale: 1.03 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-gold via-electric to-gold blur-xl opacity-60" />
              <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-gold/70 bg-black/80 shadow-glow-gold">
                <div className="h-32 w-32 overflow-hidden rounded-full border border-gold/40">
                  <img
                    src={trainerImage}
                    alt="Rajvardhan Mane"
                    className="h-full w-full object-cover object-[center_8%]"
                    loading="lazy"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="inline-flex items-center gap-2 rounded-full border border-electric/40 bg-electric/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-electric">
              Associate Developer 2 — PwC (Big 4 MNC)
            </div>
            <h3 className="text-lg font-semibold text-white">Rajvardhan Mane</h3>
            <p className="text-xs text-white/60">
              Digital Core | Oracle Lead to Revenue · IT Graduate — Pune Institute of Computer
              Technology (PICT)
            </p>
            <p className="text-xs text-white/70">
              Rajvardhan Mane brings real-world industry expertise from PricewaterhouseCoopers
              (PwC), a globally recognized Big 4 MNC. With hands-on experience in Oracle CPQ
              development, enterprise systems, automation, and full project lifecycle, he
              translates industry knowledge into structured, practical training.
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.map((tag) => (
                <motion.span
                  key={tag}
                  className="inline-block cursor-default rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white/75"
                  whileHover={{ scale: 1.05, y: -1 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  {tag}
                </motion.span>
              ))}
            </div>

            <div className="pt-2">
              <p className="text-[11px] font-semibold text-gold">International Clients:</p>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-white/70">
                {clients.map((client) => (
                  <motion.span
                    key={client}
                    className="inline-block cursor-default rounded-full border border-gold/30 bg-gold/5 px-2.5 py-1"
                    whileHover={{ scale: 1.05, y: -1 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  >
                    {client}
                  </motion.span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
// this secton have been changed by backend team
// ----------------------------------------------------------------------
// ENROLL / CONTACT FORM SECTION
// Form at the bottom for users to register or request a call back.
// Sends data to the backend API.
// ----------------------------------------------------------------------
const Enroll: FC = () => {
  // State for the Ability Support Program (Inclusive Education Discount)
  const [isAbilitySupport, setIsAbilitySupport] = useState(false);
  const [isAcknowledged, setIsAcknowledged] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const formData = new FormData(e.currentTarget);
  //harsh : 5/4/2026 abilitySupport and has an acknowledgment flow
  const data = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    course: formData.get("course"),
    message: formData.get("message"),
    abilitySupport: isAbilitySupport,
    acknowledged: isAcknowledged, 
  };

  if (isAbilitySupport && !isAcknowledged) {
    alert("Please acknowledge the Ability Support Program terms before submitting.");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error("Server error");

    alert("Form submitted successfully!");
  } catch (err) {
    console.error(err);
    alert("Error submitting form");
  }
};

  return (
    <section
      id="enroll"
      className="relative border-b border-white/5 bg-gradient-to-br from-black via-navy to-black py-16 md:py-20"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-10 h-56 w-56 rounded-full bg-electric/25 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          {...fadeInUp}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric">
            Enroll Now
          </p>
          <h2 className="mt-2 text-2xl font-semibold md:text-3xl">
            Join Now to Become a PRO CODER!
          </h2>
          <p className="mt-3 text-sm text-white/70">
            Limited seats available — book your free demo class today.
          </p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-6 rounded-2xl border border-white/10 bg-black/60 p-5 shadow-glow-blue md:p-7"
          {...fadeInUp}
        >
          <div className="grid gap-4 md:grid-cols-2">

            <FormField label="Full Name" id="name">
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-electric focus:ring-2"
              />
            </FormField>

            <FormField label="Email Address" id="email">
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-electric focus:ring-2"
              />
            </FormField>

          </div>

          <div className="grid gap-4 md:grid-cols-2">

            <FormField label="Phone Number" id="phone">
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                placeholder="+91 XXXXX XXXXX"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-electric focus:ring-2"
              />
            </FormField>

            <FormField label="Course Selection" id="course">
              <select
                id="course"
                name="course"
                required
                defaultValue=""
                className="w-full rounded-lg border border-white/10 bg-[#0a0f1a] px-3 py-2 text-sm text-white outline-none focus:border-electric focus:ring-2 [&>option]:bg-[#0a0f1a] [&>option]:text-white"
              >
                <option value="" disabled>Select a course</option>
                <option value="python">Python Programming</option>
                <option value="dsa-cpp">DSA with C++</option>
                <option value="full-stack">Full Stack</option>
              </select>
            </FormField>

          </div>

          <FormField label="Message" id="message">
            <textarea
              id="message"
              name="message"
              rows={3}
              placeholder="Tell us about your goals..."
              className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-electric focus:ring-2"
            />
          </FormField>

          {/* --- Ability Support Program (Inclusive Education) UI --- */}
          <div className="space-y-4">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-electric/20 bg-electric/5 p-4 transition-colors hover:bg-electric/10">
              <input
                type="checkbox"
                checked={isAbilitySupport}
                onChange={(e) => setIsAbilitySupport(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-white/20 bg-black/50 text-electric focus:ring-electric focus:ring-offset-black"
              />
              <div className="text-sm">
                <p className="font-semibold text-white">Apply for Ability Support Program</p>
                <p className="mt-1 text-xs text-white/60">Requires valid disability certificate and UDID card. Supports inclusive education by providing financial assistance.</p>
              </div>
            </label>

            {isAbilitySupport && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3 rounded-xl border border-gold/20 bg-gold/5 p-4"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-gold">Program Terms & Conditions</p>
                <p className="leading-relaxed text-xs text-white/80">
                  Under the Ability Support Program, no upfront discount is applied. You must pay 100% of the course fee during enrollment. Upon successful completion of the program, a 50% post-completion refund will be processed to support your learning journey. Dropping out or failing to complete the program voids this refund.
                </p>
                <label className="mt-3 flex cursor-pointer items-start gap-3 border-t border-gold/10 pt-3">
                  <input
                    type="checkbox"
                    checked={isAcknowledged}
                    onChange={(e) => setIsAcknowledged(e.target.checked)}
                    required={isAbilitySupport}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-black/50 text-gold focus:ring-gold focus:ring-offset-black"
                  />
                  <span className="text-[11px] font-medium uppercase tracking-wide text-white/90">
                    I acknowledge and agree to the 100% upfront payment and 50% post-completion refund model.
                  </span>
                </label>
              </motion.div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">

            <motion.button
              type="submit"
              className="btn-primary-gradient px-6 py-2.5 text-xs md:text-sm"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              Register Now
            </motion.button>

            <motion.a
              href="https://wa.me/919373498973"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-5 py-2.5 text-xs font-semibold text-[#25D366]"
            >
              Chat on WhatsApp
            </motion.a>

          </div>
        </motion.form>
      </div>
    </section>
  );
};
interface FormFieldProps {
  label: string;
  id: string;
  children: React.ReactNode;
}

const FormField: FC<FormFieldProps> = ({ label, id, children }) => (
  <label htmlFor={id} className="space-y-1 text-xs text-white/70">
    <span className="block text-[11px] font-medium">{label}</span>
    {children}
  </label>
);

// ----------------------------------------------------------------------
// FOOTER SECTION
// Bottom-most component containing contact details, social links, and 
// copyright information.
// ----------------------------------------------------------------------
const ContactFooter: FC = () => {
  return (
    <footer
      id="contact"
      className="border-t border-white/10 bg-black/95 py-10 text-[11px] text-white/70"
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-electric">
              ALGOMINT <span className="text-gold">TECHNOLOGIES</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-4">
              <span>📞 +91 93774 98973</span>
              <span>📧 rajvardhanmane891@outlook.com</span>
              <span>📍 India</span>
              <span>🌐 www.algominttech.in</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {[
              { href: '#home', label: 'Home' },
              { href: '#courses', label: 'Courses' },
              { href: '#why-us', label: 'Why Us' },
              { href: '#trainer', label: 'Trainer' },
              { href: '#enroll', label: 'Contact' },
            ].map((link) => (
              <motion.a
                key={link.href}
                href={link.href}
                className="hover-link hover:text-gold"
                whileHover={{ y: -1 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {link.label}
              </motion.a>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              className="flex h-8 w-8 cursor-default items-center justify-center rounded-lg bg-electric/20 text-xs font-semibold text-electric"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              AS
            </motion.div>
            <p className="text-[11px] text-white/60">
              © 2025 Algomint Technologies. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {[
              { href: '#', label: 'Instagram' },
              { href: '#', label: 'LinkedIn' },
              { href: '#', label: 'YouTube' },
              { href: 'https://wa.me/919373498973', label: 'WhatsApp' },
            ].map((link) => (
              <motion.a
                key={link.label}
                href={link.href}
                className="hover-link hover:text-gold"
                whileHover={{ y: -1 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {link.label}
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default App;

