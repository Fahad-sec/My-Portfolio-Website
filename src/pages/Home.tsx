import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Gamepad2,
  Globe,
  Mail,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Project } from '../types/project';

const CONTACT_EMAIL = 'fahadakhtar.vek@gmail.com';

const CAPABILITIES = [
  'Web Development',
  'Unity 2D & 3D Games',
  'Mobile Applications',
  'Reliable & Secure',
  'Interactive Design',
  'Built to Scale',
];

const SERVICES = [
  {
    icon: Globe,
    title: 'Web Development',
    text: 'Fast, responsive websites and web apps designed to look sharp on every screen.',
  },
  {
    icon: Gamepad2,
    title: 'Unity 2D & 3D Games',
    text: 'Smooth, engaging games with custom mechanics, physics, and clean UI.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Applications',
    text: 'Practical, snappy Android apps built for everyday reliability.',
  },
  {
    icon: ShieldCheck,
    title: 'Reliable & Secure',
    text: 'Clean code, sensible security practices, and builds that stay fast over time.',
  },
];

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showIntro, setShowIntro] = useState(true);
  const [activeTag, setActiveTag] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Project | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [modalImageIndex, setModalImageIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 1100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    supabase
      .from('projects')
      .select('*')
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setProjects(data);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    setModalImageIndex(0);
  }, [selected]);

  const slides = useMemo(() => {
    const withImages = projects.filter((p) => p.image_url);
    return withImages.length > 0 ? withImages : projects;
  }, [projects]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [slides.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) =>
      p.tech_stack?.forEach((t) => {
        const clean = t.trim().replace(/^and\s+/i, '').replace(/\.$/, '');
        if (clean) set.add(clean);
      })
    );
    return ['All', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesTag =
        activeTag === 'All' ||
        p.tech_stack?.some(
          (t) =>
            t.trim().replace(/^and\s+/i, '').replace(/\.$/, '') === activeTag
        );
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tech_stack?.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [projects, activeTag, query]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(CONTACT_EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeSlide = slides[slideIndex];

  const modalImages = useMemo(() => {
    if (!selected) return [];
    if (selected.gallery_urls && selected.gallery_urls.length > 0) {
      return selected.gallery_urls;
    }
    return selected.image_url ? [selected.image_url] : [];
  }, [selected]);

  return (
    <div className="min-h-screen w-full bg-[#FBF9F5] text-zinc-900 selection:bg-[#E05A47]/20 selection:text-[#18181B]">
      {/* Opening Curtain Animation */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[100] bg-[#18181B] text-[#FBF9F5] flex flex-col items-center justify-center px-6"
          >
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-xs uppercase tracking-[0.3em] text-zinc-400 mb-3"
            >
              Portfolio
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="text-4xl sm:text-6xl font-bold tracking-tight"
            >
              Fahad Akhtar<span className="text-[#E05A47]">.</span>
            </motion.h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#E05A47] origin-left z-50"
      />

      {/* Navbar */}
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-[#FBF9F5]/80 border-b border-zinc-200/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-end">
          <div className="flex items-center gap-5 sm:gap-6 text-sm font-medium text-zinc-600">
            <a
              href="#showcase"
              className="hidden sm:inline hover:text-zinc-900 transition-colors"
            >
              Showcase
            </a>
            <a href="#projects" className="hover:text-zinc-900 transition-colors">
              Work
            </a>
            <a
              href="#about"
              className="hidden sm:inline hover:text-zinc-900 transition-colors"
            >
              About
            </a>
            <a href="#contact" className="hover:text-zinc-900 transition-colors">
              Contact
            </a>
            <Link
              to="/admin"
              className="px-3.5 py-1.5 rounded-full bg-zinc-900 text-white text-xs hover:bg-[#E05A47] transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-dot-grid">
        <div className="pointer-events-none absolute -top-24 -right-24 w-[460px] h-[460px] rounded-full bg-[#FDE6D2]/80 blur-[90px]" />
        <div className="pointer-events-none absolute top-40 -left-24 w-[400px] h-[400px] rounded-full bg-[#DBEAFE]/80 blur-[90px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 w-[320px] h-[260px] rounded-full bg-[#E05A47]/10 blur-[100px]" />

        <div className="relative max-w-6xl mx-auto px-6 pt-16 pb-16 sm:pt-24 sm:pb-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.9 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur border border-zinc-200 shadow-xs text-xs font-medium text-zinc-700 mb-6"
            >
              <Sparkles size={13} className="text-[#E05A47]" />
              Available for freelance projects
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.95 }}
              className="text-4xl sm:text-6xl font-bold tracking-tight text-zinc-900 leading-[1.06]"
            >
              I turn ideas into{' '}
              <span className="text-[#E05A47]">apps, games</span> &amp; digital
              experiences people actually enjoy using.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.05 }}
              className="mt-6 max-w-xl text-zinc-600 text-base sm:text-lg leading-relaxed"
            >
              Hi, I&apos;m Fahad — a software builder focused on reliable, secure
              web development, mobile applications, and Unity 2D &amp; 3D games.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.15 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <a
                href="#projects"
                className="px-6 py-3 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-[#E05A47] transition-colors shadow-sm"
              >
                See My Work
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                onClick={() => {
                  document
                    .getElementById('contact')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3 rounded-full bg-white border border-zinc-200 text-zinc-900 text-sm font-medium hover:border-zinc-400 transition-colors flex items-center gap-2"
              >
                <Mail size={15} /> Email Me
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 1.1 }}
            className="hidden lg:block lg:col-span-5"
          >
            <div className="relative animate-float-slow">
              <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#E05A47]/20 via-amber-200/30 to-sky-200/40 rotate-3 -z-10" />

              <div
                onClick={() => activeSlide && setSelected(activeSlide)}
                className="cursor-pointer rounded-3xl bg-white border border-zinc-200/90 shadow-xl shadow-zinc-300/40 overflow-hidden"
              >
                <div className="h-56 bg-zinc-100 overflow-hidden">
                  {activeSlide?.image_url ? (
                    <img
                      src={activeSlide.image_url}
                      alt={activeSlide.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-zinc-100 to-zinc-200 flex items-center justify-center text-zinc-400 text-sm">
                      Featured Build
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-wider font-semibold text-[#E05A47]">
                      Latest Project
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900 mt-1">
                    {activeSlide ? activeSlide.title : 'Portfolio Ready'}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                    {activeSlide
                      ? activeSlide.description
                      : 'Add your featured projects in /admin to showcase them here.'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Infinite Scrolling Marquee */}
      <div className="w-full overflow-hidden border-y border-zinc-200 bg-white py-4">
        <div className="animate-marquee flex items-center gap-10 pr-10">
          {[...CAPABILITIES, ...CAPABILITIES].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="text-sm sm:text-base font-medium text-zinc-700 whitespace-nowrap flex items-center gap-10"
            >
              {item}
              <span className="w-1.5 h-1.5 rounded-full bg-[#E05A47]" />
            </span>
          ))}
        </div>
      </div>

      {/* Featured Project Slideshow */}
      {slides.length > 0 && activeSlide && (
        <section id="showcase" className="max-w-6xl mx-auto px-6 py-16 sm:py-24">
          <div className="flex items-end justify-between mb-6 gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#E05A47] font-semibold">
                Featured Spotlight
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mt-1">
                In the spotlight
              </h2>
            </div>

            {slides.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setSlideIndex(
                      (prev) => (prev - 1 + slides.length) % slides.length
                    )
                  }
                  aria-label="Previous slide"
                  className="p-2.5 rounded-full bg-white border border-zinc-200 hover:border-zinc-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  onClick={() =>
                    setSlideIndex((prev) => (prev + 1) % slides.length)
                  }
                  aria-label="Next slide"
                  className="p-2.5 rounded-full bg-white border border-zinc-200 hover:border-zinc-900 transition-colors cursor-pointer"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-white border border-zinc-200 shadow-lg shadow-zinc-200/60">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="grid md:grid-cols-2 min-h-[340px]"
              >
                <div className="relative h-64 md:h-auto bg-zinc-100 overflow-hidden">
                  {activeSlide.image_url ? (
                    <img
                      src={activeSlide.image_url}
                      alt={activeSlide.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400">
                      Preview coming soon
                    </div>
                  )}
                </div>

                <div className="p-6 sm:p-10 flex flex-col justify-center">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    {String(slideIndex + 1).padStart(2, '0')} /{' '}
                    {String(slides.length).padStart(2, '0')}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold mt-2 text-zinc-900">
                    {activeSlide.title}
                  </h3>
                  <p className="text-zinc-600 mt-3 leading-relaxed text-sm sm:text-base">
                    {activeSlide.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-5">
                    {activeSlide.tech_stack?.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="text-xs px-3 py-1 rounded-full bg-[#FBF9F5] border border-zinc-200 text-zinc-700"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 mt-7">
                    <button
                      onClick={() => setSelected(activeSlide)}
                      className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-[#E05A47] transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                    {activeSlide.live_url && (
                      <a
                        href={activeSlide.live_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-5 py-2.5 rounded-full border border-zinc-200 text-sm font-medium text-zinc-800 hover:border-zinc-900 transition-colors flex items-center gap-1.5"
                      >
                        Launch <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {slides.length > 1 && (
              <div className="flex justify-center gap-2 py-4 border-t border-zinc-100 bg-white">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIndex ? 'w-6 bg-[#E05A47]' : 'w-2 bg-zinc-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* All Projects Grid */}
      <section id="projects" className="max-w-6xl mx-auto px-6 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#E05A47] font-semibold">
              Portfolio
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mt-1">
              All Projects
            </h2>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              placeholder="Search projects..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900 transition-colors"
            />
          </div>
        </div>

        {/* Single-row horizontal scrollable filter strip */}
        {allTags.length > 1 && (
          <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 -mx-6 px-6 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {allTags.map((tag) => {
              const isActive = activeTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={`relative isolate shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-zinc-600 bg-white border border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeTagPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-900 -z-10"
                    />
                  )}
                  {tag}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="h-80 rounded-2xl bg-zinc-200/60 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center text-zinc-500">
            No projects match that search.
          </div>
        ) : (
          <motion.div
            layout
            className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((p, i) => (
                <motion.article
                  layout
                  key={p.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(i * 0.06, 0.25),
                  }}
                  whileHover={{ y: -6 }}
                  onClick={() => setSelected(p)}
                  className="group cursor-pointer rounded-2xl bg-white border border-zinc-200 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-zinc-200/80 transition-all flex flex-col"
                >
                  <div className="relative h-52 bg-zinc-100 overflow-hidden">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-400 text-sm">
                        No preview
                      </div>
                    )}
                    {p.featured && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-semibold text-[#E05A47] shadow-xs flex items-center gap-1">
                        <Sparkles size={11} /> Featured
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-zinc-900 group-hover:text-[#E05A47] transition-colors">
                        {p.title}
                      </h3>
                      <ArrowUpRight
                        size={18}
                        className="text-zinc-400 group-hover:text-[#E05A47] transition-colors shrink-0 mt-0.5"
                      />
                    </div>

                    <p className="text-zinc-600 text-sm mt-2 line-clamp-3 leading-relaxed">
                      {p.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-3 mt-auto">
                      {p.tech_stack?.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-[#FBF9F5] border border-zinc-200 text-zinc-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* About Section */}
      <section id="about" className="border-t border-zinc-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-20 sm:py-24 grid lg:grid-cols-12 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#E05A47] font-semibold">
              About Me
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2 text-zinc-900">
              A bit about who&apos;s behind the screen.
            </h2>
            <p className="mt-5 text-zinc-600 leading-relaxed">
              I&apos;m Fahad Akhtar, a Software Engineering student and independent
              developer based in Pakistan. I focus on building clean, dependable
              software that feels effortless for everyday users—whether that&apos;s a
              modern website, a mobile app, or a 2D/3D Unity game.
            </p>
            <p className="mt-4 text-zinc-600 leading-relaxed">
              When we work together, you get clear communication, fast turnaround,
              and a final product that is actually built to last.
            </p>
          </motion.div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {SERVICES.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.07 }}
                  className="p-6 rounded-2xl bg-[#FBF9F5] border border-zinc-200 hover:border-zinc-300 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-[#E05A47] mb-4">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-bold text-zinc-900">{s.title}</h3>
                  <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                    {s.text}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact CTA Section */}
      <section id="contact" className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="rounded-3xl bg-[#18181B] text-[#FBF9F5] p-8 sm:p-14 text-center relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#E05A47]/25 blur-[90px]" />
          <p className="text-xs uppercase tracking-[0.25em] text-[#E05A47] font-semibold">
            Get in Touch
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight mt-3 max-w-2xl mx-auto">
            Have an idea or project in mind? Let&apos;s build it.
          </h2>
          <p className="text-zinc-400 mt-4 max-w-lg mx-auto text-sm sm:text-base">
            Send a quick message with what you need and I&apos;ll get back to you
            as soon as possible.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="px-6 py-3 rounded-full bg-[#E05A47] text-white text-sm font-medium hover:bg-[#cf4c3a] transition-colors flex items-center gap-2"
            >
              <Mail size={16} /> {CONTACT_EMAIL}
            </a>
            <button
              onClick={handleCopyEmail}
              className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy Email'}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-zinc-500">
          <p>© {new Date().getFullYear()} Fahad Akhtar. Crafted with care.</p>
          <div className="flex items-center gap-5">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="hover:text-zinc-900 transition-colors"
            >
              {CONTACT_EMAIL}
            </a>
            <a
              href="https://github.com/Fahad-sec"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-900 transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      {/* Project Detail Modal with Full Uncropped Image Gallery */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-zinc-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-zinc-200"
            >
              {modalImages.length > 0 && (
                <div className="relative bg-zinc-950 flex items-center justify-center min-h-[240px]">
                  <img
                    src={modalImages[modalImageIndex]}
                    alt={`${selected.title} screenshot ${modalImageIndex + 1}`}
                    className="w-full max-h-[55vh] object-contain"
                  />
                  <button
                    onClick={() => setSelected(null)}
                    aria-label="Close modal"
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/95 text-zinc-900 hover:bg-white shadow-md cursor-pointer"
                  >
                    <X size={18} />
                  </button>

                  {modalImages.length > 1 && (
                    <>
                      <button
                        onClick={() =>
                          setModalImageIndex(
                            (prev) =>
                              (prev - 1 + modalImages.length) %
                              modalImages.length
                          )
                        }
                        aria-label="Previous screenshot"
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-zinc-900 shadow-md cursor-pointer"
                      >
                        <ArrowLeft size={16} />
                      </button>
                      <button
                        onClick={() =>
                          setModalImageIndex(
                            (prev) => (prev + 1) % modalImages.length
                          )
                        }
                        aria-label="Next screenshot"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-zinc-900 shadow-md cursor-pointer"
                      >
                        <ArrowRight size={16} />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/55 backdrop-blur px-2.5 py-1 rounded-full">
                        {modalImages.map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setModalImageIndex(i)}
                            aria-label={`Screenshot ${i + 1}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              i === modalImageIndex
                                ? 'w-5 bg-white'
                                : 'w-1.5 bg-white/50'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-bold text-zinc-900">
                    {selected.title}
                  </h3>
                  {modalImages.length === 0 && (
                    <button
                      onClick={() => setSelected(null)}
                      className="p-1 text-zinc-400 hover:text-zinc-900"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>

                <p className="mt-3 text-zinc-600 text-sm sm:text-base leading-relaxed">
                  {selected.description}
                </p>

                <div className="flex flex-wrap gap-2 mt-5">
                  {selected.tech_stack?.map((t) => (
                    <span
                      key={t}
                      className="text-xs px-3 py-1 rounded-full bg-[#FBF9F5] border border-zinc-200 text-zinc-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 mt-7">
                  {selected.live_url && (
                    <a
                      href={selected.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-[#E05A47] transition-colors flex items-center gap-1.5"
                    >
                      <ExternalLink size={15} /> Open Live Project
                    </a>
                  )}
                  {selected.repo_url && (
                    <a
                      href={selected.repo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-full border border-zinc-200 text-sm font-medium text-zinc-800 hover:border-zinc-900 transition-colors"
                    >
                      View Source
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}