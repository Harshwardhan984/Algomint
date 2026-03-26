import type { FC } from 'react';
import { useState } from "react";
import { motion } from 'framer-motion';
import './index.css';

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

const App: FC = () => {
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

const Navbar: FC = () => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-navy/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:py-4">
        <a href="#home" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-electric to-gold text-xs font-bold tracking-widest shadow-glow-blue">
            AS
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-[0.18em] text-electric">
              ALGOMINT <span className="text-gold">TECHNOLOGIES</span>
            </p>
            <p className="text-[11px] text-white/60">Pune · Coding & Internship Programs</p>
          </div>
        </a>

        <nav className="hidden items-center gap-8 text-xs font-medium text-white/70 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-gold"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#enroll"
            className="btn-primary-gradient whitespace-nowrap text-xs font-semibold"
          >
            Book Free Demo
          </a>
        </nav>
      </div>
    </header>
  );
};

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
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/80 shadow-glow-blue">
            <span className="text-base">🚀</span>
            <span className="uppercase tracking-[0.18em] text-[10px] font-semibold text-gold">
              Training & Internship Program
            </span>
          </div>

          <h1 className="text-balance text-3xl font-semibold leading-[1.1] text-white md:text-4xl lg:text-5xl">
            Become a{' '}
            <span className="bg-gradient-to-r from-gold via-[#ffe9b3] to-gold bg-clip-text text-transparent">
              Coding Expert
            </span>
            !
          </h1>

          <p className="text-sm font-medium text-gold md:text-base">
            Kickstart your tech career with expert-led live courses in Pune.
          </p>

          <p className="max-w-md text-sm text-white/70 md:text-[15px]">
            Live training programs with hands-on projects, internship support, and placement
            preparation — designed for students and aspiring developers.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a href="#enroll" className="btn-primary-gradient text-xs md:text-sm">
              Enroll Now
            </a>
            <a href="#enroll" className="btn-outline-electric text-xs md:text-sm">
              Book Free Demo Class
            </a>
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
          <div className="glass-card relative mx-auto max-w-md border-white/10 bg-white/5 p-5 shadow-glow-blue">
            <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full border border-electric/60 bg-electric/20 blur-xl" />
            <div className="absolute -bottom-10 left-10 h-24 w-24 rounded-full border border-gold/60 bg-gold/15 blur-3xl" />

            <div className="relative space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-2xl border border-gold/60 bg-white/5">
                  <img
                    src="/algomint.jpeg"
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
                <div className="rounded-xl bg-black/40 p-3">
                  <p className="text-lg font-semibold text-gold">500+</p>
                  <p className="mt-1 text-white/60">Students</p>
                </div>
                <div className="rounded-xl bg-black/40 p-3">
                  <p className="text-lg font-semibold text-electric">3</p>
                  <p className="mt-1 text-white/60">Courses</p>
                </div>
                <div className="rounded-xl bg-black/40 p-3">
                  <p className="text-lg font-semibold text-gold">90</p>
                  <p className="mt-1 text-white/60">Days</p>
                </div>
              </div>

              <p className="text-[11px] text-white/60">
                Structured live classes · Dedicated doubt support · Internship & placement
                preparation tailored for Indian tech careers.
              </p>
            </div>
          </div>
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
  <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 backdrop-blur">
    <span className="text-[11px] font-semibold text-gold">{value}</span>
    <span className="text-[10px] uppercase tracking-[0.16em] text-white/50">{label}</span>
  </div>
);

const Courses: FC = () => {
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
            highlights={[
              'Month 1 — Python Foundations: Variables, loops, functions, lists, tuples, sets, dictionaries, debugging',
              'Month 2 — Intermediate Python: OOP, file handling, exceptions, APIs, modules, data structures',
              'Month 3 — Project + Career: Real-world project, Git, deployment basics, resume prep, mock interviews',
            ]}
            whoShouldJoin="Beginners, college students, graduates, and career switchers looking for a solid Python base."
            outcomes="Python Developer, automation scripts, backend fundamentals, strong foundation for internships."
          />
          <CourseCard
            icon="⚡"
            title="DSA with C++ (Placement Focused)"
            badge="Placement Ready"
            duration="3 Months · Live Daily Sessions"
            description="Master Data Structures and Algorithms with C++ — from zero to placement ready in 90 days."
            highlights={[
              'Month 1 — C++ Foundations: Variables, loops, functions, arrays, strings, recursion, time & space complexity',
              'Month 2 — Advanced DSA: Linked list, stack, queue, binary search, trees, BST, heaps, hashing, graphs, DP',
              'Month 3 — Project + Placements: Real project, optimization, resume, LinkedIn, mock interviews, company prep',
            ]}
            extra="Daily practice on LeetCode, CodeStudio, GeeksforGeeks, and CodeChef with structured tracking."
            outcomes="Preparation for product & service-based company interviews, on-campus and off-campus drives."
          />
          <CourseCard
            icon="🌐"
            title="Full Stack Web Development (Industry Ready)"
            badge="Industry Ready"
            duration="3 Months · Live Daily Sessions"
            description="Frontend to backend mastery — build and deploy complete web applications from scratch."
            highlights={[
              'Month 1 — Frontend: HTML5, CSS3, Flexbox/Grid, JavaScript, DOM, responsive design, Git & GitHub, mini projects',
              'Month 2 — Backend: Node.js, Express.js, REST APIs, JWT auth, MongoDB/SQL, CRUD, middleware',
              'Month 3 — Full Stack Project: API integration, deployment (Vercel/Render/Netlify), portfolio, resume, mocks',
            ]}
            techStack="HTML5 · CSS3 · JavaScript · React.js · Node.js · MongoDB · Git"
            outcomes="Frontend, backend, or full stack development roles and strong internship profiles."
          />
        </div>
      </div>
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
}

const CourseCard: FC<CourseCardProps> = ({
  icon,
  title,
  badge,
  duration,
  description,
  highlights,
  whoShouldJoin,
  extra,
  techStack,
  outcomes,
}) => {
  return (
    <motion.article
      className="glass-card group flex flex-col border-t-2 border-t-gold/80 bg-gradient-to-b from-white/10 via-white/5 to-black/40 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.85)] transition hover:-translate-y-2 hover:shadow-glow-gold"
      whileHover={{ y: -6 }}
      {...fadeInUp}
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

      <div className="mt-3 space-y-1.5 rounded-xl bg-black/40 p-3 text-[11px] text-white/70">
        {highlights.map((item) => (
          <p key={item} className="leading-relaxed">
            {item}
          </p>
        ))}
      </div>

      {whoShouldJoin && (
        <p className="mt-2 text-[11px] text-white/65">
          <span className="font-semibold text-gold">Who should join:</span> {whoShouldJoin}
        </p>
      )}

      {extra && (
        <p className="mt-1.5 text-[11px] text-white/65">
          <span className="font-semibold text-electric">Daily practice:</span> {extra}
        </p>
      )}

      {techStack && (
        <p className="mt-1.5 text-[11px] text-white/65">
          <span className="font-semibold text-electric">Tech stack:</span> {techStack}
        </p>
      )}

      <p className="mt-2 text-[11px] text-white/65">
        <span className="font-semibold text-gold">Career outcomes:</span> {outcomes}
      </p>

      <details className="mt-3 rounded-xl border border-white/10 bg-black/40 p-3 text-[11px] text-white/70">
        <summary className="cursor-pointer list-none text-[11px] font-semibold text-electric">
          View Full Curriculum
        </summary>
        <p className="mt-2 text-[11px] text-white/65">
          Get the complete month-by-month breakdown, project details, and practice schedules during
          the counseling call or via the downloadable curriculum PDF.
        </p>
      </details>

      <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
        <button type="button" className="btn-primary-gradient px-4 py-2 text-[11px]">
          Enroll Now
        </button>
        <button
          type="button"
          className="btn-outline-electric px-4 py-2 text-[11px]"
        >
          Download Curriculum
        </button>
      </div>
    </motion.article>
  );
};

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
          {items.map((item) => (
            <motion.div
              key={item.title}
              className="glass-card border border-gold/20 bg-white/5 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.9)]"
              whileHover={{ y: -4 }}
              {...fadeInUp}
            >
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 text-lg">
                  {item.icon}
                </div>
                <h3 className="text-sm font-semibold">{item.title}</h3>
              </div>
              <p className="mt-2 text-[11px] text-white/70">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const DailyFormat: FC = () => {
  const steps = [
    { title: 'Live Session (1–1.5 hrs)', text: 'Concept explanation + live coding walkthrough.' },
    { title: 'Concept + Live Demo', text: 'Understand theory through practical, industry examples.' },
    { title: 'Practice & Assignments', text: 'Solve problems and build mini-features the same day.' },
    { title: 'Doubt Clearing Next Class', text: 'Dedicated time to clarify all previous doubts.' },
    { title: 'Weekly Project Review', text: 'Feedback on your code, project progress, and clarity.' },
  ];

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

        <div className="mt-10 grid gap-4 md:grid-cols-5">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="glass-card relative flex flex-col border-white/10 bg-gradient-to-b from-white/10 via-white/5 to-black/40 p-4 text-[11px]"
              {...fadeInUp}
              transition={{ duration: 0.6, delay: index * 0.06 }}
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
        </div>
      </div>
    </section>
  );
};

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
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-gold via-electric to-gold blur-xl opacity-60" />
              <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-gold/70 bg-black/80 shadow-glow-gold">
                <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-b from-slate-900 to-black text-4xl font-semibold text-gold">
                  RM
                </div>
              </div>
            </div>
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
                <span
                  key={tag}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white/75"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <p className="text-[11px] font-semibold text-gold">International Clients:</p>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-white/70">
                {clients.map((client) => (
                  <span
                    key={client}
                    className="rounded-full border border-gold/30 bg-gold/5 px-2.5 py-1"
                  >
                    {client}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Enroll: FC = () => {
 const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const formData = new FormData(e.currentTarget);

  const data = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    course: formData.get("course"),
    message: formData.get("message"),
  };

  try {
    const res = await fetch("http://localhost:5000/api/enroll", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    console.log(result);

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
            Limited seats available — book your free demo class today and get a personalized
            counseling session.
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
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-electric/40 placeholder:text-white/40 focus:border-electric focus:ring-2"
              />
            </FormField>
            <FormField label="Email Address" id="email">
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-electric/40 placeholder:text-white/40 focus:border-electric focus:ring-2"
              />
            </FormField>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Phone Number" id="phone">
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+91 XXXXX XXXXX"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-electric/40 placeholder:text-white/40 focus:border-electric focus:ring-2"
              />
            </FormField>
            <FormField label="Course Selection" id="course">
              <select
                id="course"
                name="course"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-electric/40 focus:border-electric focus:ring-2"
                defaultValue=""
              >
                <option value="" disabled className="bg-navy">
                  Select a course
                </option>
                <option className="bg-navy" value="python">
                  Python Programming (Job-Oriented)
                </option>
                <option className="bg-navy" value="dsa-cpp">
                  DSA with C++ (Placement Focused)
                </option>
                <option className="bg-navy" value="full-stack">
                  Full Stack Web Development (Industry Ready)
                </option>
              </select>
            </FormField>
          </div>

          <FormField label="Message" id="message">
            <textarea
              id="message"
              name="message"
              rows={3}
              placeholder="Tell us about your background and goals..."
              className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-electric/40 placeholder:text-white/40 focus:border-electric focus:ring-2"
            />
          </FormField>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="btn-primary-gradient px-6 py-2.5 text-xs md:text-sm"
            >
              Register Now
            </button>
            <a
              href="https://wa.me/919377498973"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-5 py-2.5 text-xs font-semibold text-[#25D366] hover:bg-[#25D366]/20"
            >
              <span>Chat on WhatsApp</span>
            </a>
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
              <span>📧 info@algominttech.in</span>
              <span>📍 Pune, India</span>
              <span>🌐 www.algominttech.in</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a href="#home" className="hover:text-gold">
              Home
            </a>
            <a href="#courses" className="hover:text-gold">
              Courses
            </a>
            <a href="#why-us" className="hover:text-gold">
              Why Us
            </a>
            <a href="#trainer" className="hover:text-gold">
              Trainer
            </a>
            <a href="#enroll" className="hover:text-gold">
              Contact
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric/20 text-xs font-semibold text-electric">
              AS
            </div>
            <p className="text-[11px] text-white/60">
              © 2025 Algomint Technologies. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a href="#" className="hover:text-gold">
              Instagram
            </a>
            <a href="#" className="hover:text-gold">
              LinkedIn
            </a>
            <a href="#" className="hover:text-gold">
              YouTube
            </a>
            <a href="https://wa.me/919377498973" className="hover:text-gold">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default App;

