import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from 'motion/react';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Project } from '../types/project';

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Project | null>(null);

  // Smooth scroll progress bar at top of viewport
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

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

  // Close modal with Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Dynamically collect unique tags from your projects
  const allTags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => p.tech_stack?.forEach((t) => set.add(t.trim())));
    return ['All', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesTag =
        activeTag === 'All' ||
        p.tech_stack?.some((t) => t.trim() === activeTag);
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tech_stack?.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [projects, activeTag, query]);

  return (
    <div className="min-h-screen bg-[#09090b] text-neutral-100 selection:bg-white/20">
      {/* Scroll progress indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 origin-left z-50"
      />

      {/* Ambient background glow (GPU-friendly static radial gradients) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[350px] rounded-full bg-sky-500/5 blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-[#09090b]/75 border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#" className="font-semibold tracking-tight text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            solvek<span className="text-neutral-500">.dev</span>
          </a>
          <div className="flex items-center gap-5 text-sm text-neutral-400">
            <a href="#projects" className="hover:text-white transition-colors">
              Projects
            </a>
            <a
              href="https://github.com/Fahad-sec"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors flex items-center gap-1"
            >
              GitHub <ArrowUpRight size={14} />
            </a>
            <Link
              to="/admin"
              className="px-3 py-1.5 rounded-full border border-white/10 hover:border-white/25 hover:text-white transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6">
        {/* Hero */}
        <section className="py-20 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-neutral-300 mb-6"
          >
            <Sparkles size={13} className="text-sky-400" />
            Software Engineer · Builder · Islamabad
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.08]"
          >
            Building fast apps,
            <br />
            <span className="bg-gradient-to-r from-neutral-200 via-sky-200 to-indigo-300 bg-clip-text text-transparent">
              games &amp; hardware.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="mt-5 max-w-xl text-neutral-400 text-base sm:text-lg leading-relaxed"
          >
            I&apos;m Fahad Akhtar — I ship projects across React, TypeScript,
            Kotlin, Unity, and ESP8266 electronics. Here&apos;s what I&apos;ve
            been building lately.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <a
              href="#projects"
              className="px-5 py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors"
            >
              Explore Projects
            </a>
            <a
              href="https://github.com/Fahad-sec"
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-full border border-white/15 text-sm font-medium text-neutral-200 hover:bg-white/5 transition-colors flex items-center gap-1.5"
            >
              <Code2 size={16} /> View GitHub
            </a>
          </motion.div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="pb-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Selected Work
              </h2>
              <p className="text-sm text-neutral-400 mt-1">
                {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
                {activeTag !== 'All' ? ` in ${activeTag}` : ''}
              </p>
            </div>

            {/* Search input */}
            <div className="relative w-full sm:w-64">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
              />
              <input
                type="text"
                placeholder="Search projects..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-white/25 transition-colors"
              />
            </div>
          </div>

          {/* Animated filter pills */}
          {allTags.length > 1 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {allTags.map((tag) => {
                const isActive = activeTag === tag;
                return (
                  <button
                    key={tag}
                    onClick={() => setActiveTag(tag)}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'text-black'
                        : 'text-neutral-400 hover:text-white border border-white/10'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeTagPill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white -z-10"
                      />
                    )}
                    {tag}
                  </button>
                );
              })}
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2">
              {[0, 1].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-2xl border border-white/5 bg-white/[0.03] animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center text-neutral-400">
              No projects match your filter.
            </div>
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {filtered.map((p, i) => (
                  <motion.article
                    layout
                    key={p.id}
                    initial={{ opacity: 0, y: 24, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.4,
                      delay: Math.min(i * 0.06, 0.25),
                    }}
                    whileHover={{ y: -4 }}
                    onClick={() => setSelected(p)}
                    className={`group cursor-pointer rounded-2xl border border-white/10 bg-neutral-900/60 overflow-hidden hover:border-white/25 transition-colors flex flex-col ${
                      p.featured && filtered.length > 2 ? 'sm:col-span-2 sm:grid sm:grid-cols-2' : ''
                    }`}
                  >
                    <div className="relative overflow-hidden bg-neutral-950 h-52 sm:h-56">
                      {p.image_url ? (
                        <img
                          src={p.image_url}
                          alt={p.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-neutral-600 text-sm">
                          No preview
                        </div>
                      )}
                      {p.featured && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[11px] font-medium text-sky-300 flex items-center gap-1">
                          <Sparkles size={11} /> Featured
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xl font-semibold text-white group-hover:text-sky-200 transition-colors">
                          {p.title}
                        </h3>
                        <ArrowUpRight
                          size={18}
                          className="text-neutral-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1"
                        />
                      </div>

                      <p className="text-neutral-400 text-sm mt-2 line-clamp-3 leading-relaxed">
                        {p.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {p.tech_stack?.map((t) => (
                          <span
                            key={t}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div
                        className="flex gap-4 mt-auto pt-5 text-xs text-neutral-400"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {p.live_url && (
                          <a
                            href={p.live_url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 hover:text-white transition-colors"
                          >
                            <ExternalLink size={14} /> Live Demo
                          </a>
                        )}
                        {p.repo_url && (
                          <a
                            href={p.repo_url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 hover:text-white transition-colors"
                          >
                            <Code2 size={14} /> Source
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Fahad Akhtar</p>
          <p>Built with React, TypeScript, Motion &amp; Supabase</p>
        </div>
      </footer>

      {/* Animated Project Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#111113] overflow-hidden shadow-2xl"
            >
              {selected.image_url && (
                <div className="relative h-60 sm:h-72 bg-black">
                  <img
                    src={selected.image_url}
                    alt={selected.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => setSelected(null)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/90 transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}

              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-bold text-white">
                    {selected.title}
                  </h3>
                  {!selected.image_url && (
                    <button
                      onClick={() => setSelected(null)}
                      className="p-1 text-neutral-400 hover:text-white"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>

                <p className="mt-3 text-neutral-300 text-sm sm:text-base leading-relaxed">
                  {selected.description}
                </p>

                <div className="flex flex-wrap gap-2 mt-5">
                  {selected.tech_stack?.map((t) => (
                    <span
                      key={t}
                      className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 mt-6">
                  {selected.live_url && (
                    <a
                      href={selected.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
                    >
                      <ExternalLink size={15} /> Open Live Project
                    </a>
                  )}
                  {selected.repo_url && (
                    <a
                      href={selected.repo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full border border-white/15 text-sm font-medium text-neutral-200 hover:bg-white/5 transition-colors flex items-center gap-1.5"
                    >
                      <Code2 size={15} /> View Source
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