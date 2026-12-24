import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LogOut, Trash2, Upload, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Project } from '../types/project';
import type { Session } from '@supabase/supabase-js';

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Projects state
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [featured, setFeatured] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) fetchProjects();
  }, [session]);

  async function fetchProjects() {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setProjects(data);
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  async function handleAddProject(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');

    try {
      let image_url: string | null = null;

      if (imageFile) {
        const ext = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('project-images')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('project-images')
          .getPublicUrl(fileName);
        image_url = urlData.publicUrl;
      }

      const slug = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const techArray = techStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const { error: insertError } = await supabase.from('projects').insert({
        title,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        description,
        tech_stack: techArray,
        image_url,
        live_url: liveUrl || null,
        repo_url: repoUrl || null,
        featured,
      });

      if (insertError) throw insertError;

      setTitle('');
      setDescription('');
      setTechStack('');
      setLiveUrl('');
      setRepoUrl('');
      setFeatured(false);
      setImageFile(null);
      setStatusMsg('Project added.');
      fetchProjects();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this project?')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (!error) setProjects((prev) => prev.filter((p) => p.id !== id));
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-neutral-400">
        Checking session...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-neutral-100 px-6">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl border border-neutral-800 bg-neutral-900 p-6 space-y-4"
        >
          <h1 className="text-2xl font-bold">Admin Login</h1>
          {authError && <p className="text-sm text-red-400">{authError}</p>}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-white text-black font-medium py-2 text-sm hover:bg-neutral-200 transition-colors"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 px-6 py-10">
      <div className="max-w-4xl mx-auto space-y-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white"
            >
              <ArrowLeft size={16} /> Back
            </Link>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </header>

        <form
          onSubmit={handleAddProject}
          className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Plus size={18} /> Add Project
          </h2>

          <input
            type="text"
            placeholder="Project Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />

          <textarea
            placeholder="Short description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={3}
            className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />

          <input
            type="text"
            placeholder="Tech stack (comma separated: React, TypeScript, Supabase)"
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="url"
              placeholder="Live URL (optional)"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-500"
            />
            <input
              type="url"
              placeholder="Repo URL (optional)"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm text-neutral-300 cursor-pointer">
              <Upload size={16} />
              <span>{imageFile ? imageFile.name : 'Upload cover image'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>

            <label className="flex items-center gap-2 text-sm text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Featured
            </label>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-white text-black font-medium px-5 py-2 text-sm hover:bg-neutral-200 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Add Project'}
            </button>
            {statusMsg && <span className="text-sm text-neutral-400">{statusMsg}</span>}
          </div>
        </form>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Existing Projects ({projects.length})</h2>
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-neutral-800 bg-neutral-900/50 p-4"
            >
              <div>
                <p className="font-medium">{p.title}</p>
                <p className="text-xs text-neutral-400">{p.tech_stack.join(' · ')}</p>
              </div>
              <button
                onClick={() => handleDelete(p.id)}
                className="p-2 text-neutral-400 hover:text-red-400 transition-colors"
                title="Delete project"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}