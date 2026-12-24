import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Code2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Project } from '../types/project';

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setProjects(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 px-6 py-16">
      <div className="max-w-5xl mx-auto">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <h1 className="text-4xl font-bold tracking-tight">Projects</h1>
          <p className="text-neutral-400 mt-2">
            Things I&apos;ve built, broken, and shipped.
          </p>
        </motion.header>

        {loading ? (
          <p className="text-neutral-500">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="text-neutral-500">
            No projects yet. Head to <code>/admin</code> to add your first one.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {projects.map((p, i) => (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-2xl border border-neutral-800 bg-neutral-900/60 overflow-hidden hover:border-neutral-700 transition-colors"
              >
                {p.image_url && (
                  <img
                    src={p.image_url}
                    alt={p.title}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                  />
                )}
                <div className="p-5">
                  <h2 className="text-xl font-semibold">{p.title}</h2>
                  <p className="text-neutral-400 text-sm mt-2">{p.description}</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {p.tech_stack.map((t) => (
                      <span
                        key={t}
                        className="text-xs px-2.5 py-1 rounded-full bg-neutral-800 text-neutral-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-4 mt-5 text-sm text-neutral-400">
                    {p.live_url && (
                      <a
                        href={p.live_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 hover:text-white"
                      >
                        <ExternalLink size={15} /> Live
                      </a>
                    )}
                    {p.repo_url && (
                      <a
                        href={p.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 hover:text-white"
                      >
                        <Code2 size={15} /> Code
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}