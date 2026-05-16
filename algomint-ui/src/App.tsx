import { useState, useRef, type FC } from 'react';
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

const App: FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  return isLoggedIn ? <MainApp /> : <AuthPage setIsLoggedIn={setIsLoggedIn} />;
};

const MainApp: FC = () => (
  <div className="min-h-screen bg-gray-900 text-white">
    <Navbar />
    <main>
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

const Navbar: FC = () => (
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
        <button
          type="button"
          onClick={() => { localStorage.removeItem("token"); window.location.reload(); }}
          className="text-sm text-gray-400 transition-colors duration-150 hover:text-white"
        >
          Logout
        </button>
      </nav>
    </div>
  </header>
);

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

const Enroll: FC = () => {
  const [isAbilitySupport, setIsAbilitySupport] = useState(false);
  const [isAcknowledged, setIsAcknowledged] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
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

  const validateEmail = (v: string) => {
    if (!v) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address.';
    return '';
  };

  const validatePhone = (v: string) => {
    if (!v) return 'Phone number is required.';
    if (!/^(\+91[\-\s]?)?[6-9]\d{9}$/.test(v.replace(/\s/g, '')))
      return 'Enter a valid 10-digit Indian mobile number.';
    return '';
  };

  const clearFieldError = (field: string) =>
    setFieldErrors(prev => ({ ...prev, [field]: '' }));

  const handleSubmit = async (e: { currentTarget: HTMLFormElement; preventDefault(): void }) => {
    e.preventDefault();
    setFormStatus(null);

    const fd = new FormData(e.currentTarget);
    const email = (fd.get('email') as string) ?? '';
    const phone = (fd.get('phone') as string) ?? '';

    const emailErr = validateEmail(email);
    const phoneErr = validatePhone(phone);

    if (emailErr || phoneErr) {
      setFieldErrors({ email: emailErr, phone: phoneErr });
      return;
    }

    if (selectedCourses.length === 0) {
      setFormStatus({ type: 'error', message: 'Please select at least one course.' });
      return;
    }

    if (isAbilitySupport && !isAcknowledged) {
      setFormStatus({ type: 'error', message: 'Please acknowledge the Ability Support Program terms before submitting.' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/enroll', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: localStorage.getItem('token') ?? '',
        },
        body: JSON.stringify({
          name: fd.get('name'),
          email,
          phone,
          course: selectedCourses,
          message: fd.get('message'),
          abilitySupport: isAbilitySupport,
          acknowledged: isAcknowledged,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Something went wrong. Please try again.');
      }

      setFormStatus({ type: 'success', message: 'Registration submitted. We will be in touch shortly.' });
      formRef.current?.reset();
      setIsAbilitySupport(false);
      setIsAcknowledged(false);
      setSelectedCourses([]);
      setFieldErrors({});
    } catch (err) {
      setFormStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not submit the form. Please try again.',
      });
    } finally {
      setLoading(false);
    }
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
            <FormField label="Full Name" id="name">
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Enter your full name"
                className="form-input"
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
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedCourses.includes(course.value)}
                    onChange={() => toggleCourse(course.value)}
                    className="h-4 w-4 shrink-0 rounded border-gray-600 bg-gray-800 text-green-500 focus:ring-green-500 focus:ring-offset-gray-900"
                  />
                  <span className="text-sm font-medium text-white">{course.label}</span>
                </label>
              ))}
            </div>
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

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="submit" disabled={loading} className="btn-primary px-6 py-2.5 text-sm">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Submitting…
                </span>
              ) : 'Register Now'}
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

export default App;
