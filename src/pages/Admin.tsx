import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  LogOut,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Project } from '../types/project';

const BUCKET_NAME = 'project-images';

type CoverSelection =
  | { type: 'existing'; url: string }
  | { type: 'new'; index: number }
  | null;

function extractStoragePath(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

function generateSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function Admin() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [listQuery, setListQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [coverSelection, setCoverSelection] = useState<CoverSelection>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [featured, setFeatured] = useState(false);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const newImagePreviews = useMemo(
    () =>
      galleryFiles.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [galleryFiles]
  );

  useEffect(() => {
    return () => {
      newImagePreviews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [newImagePreviews]);

  // Keep coverSelection valid if images are added/removed
  useEffect(() => {
    if (coverSelection) {
      if (
        coverSelection.type === 'existing' &&
        !existingImages.includes(coverSelection.url)
      ) {
        if (existingImages.length > 0) {
          setCoverSelection({ type: 'existing', url: existingImages[0] });
        } else if (galleryFiles.length > 0) {
          setCoverSelection({ type: 'new', index: 0 });
        } else {
          setCoverSelection(null);
        }
      } else if (
        coverSelection.type === 'new' &&
        coverSelection.index >= galleryFiles.length
      ) {
        if (galleryFiles.length > 0) {
          setCoverSelection({ type: 'new', index: 0 });
        } else if (existingImages.length > 0) {
          setCoverSelection({ type: 'existing', url: existingImages[0] });
        } else {
          setCoverSelection(null);
        }
      }
      return;
    }

    if (existingImages.length > 0) {
      setCoverSelection({ type: 'existing', url: existingImages[0] });
    } else if (galleryFiles.length > 0) {
      setCoverSelection({ type: 'new', index: 0 });
    }
  }, [existingImages, galleryFiles, coverSelection]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) fetchProjects();
  }, [session]);

  const fetchProjects = async () => {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (data) setProjects(data);
  };

  const resetForm = () => {
    setEditingId(null);
    setExistingImages([]);
    setCoverSelection(null);
    setTitle('');
    setDescription('');
    setTechStack('');
    setLiveUrl('');
    setRepoUrl('');
    setFeatured(false);
    setGalleryFiles([]);
  };

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setTechStack(p.tech_stack ? p.tech_stack.join(', ') : '');
    setLiveUrl(p.live_url || '');
    setRepoUrl(p.repo_url || '');
    setFeatured(Boolean(p.featured));
    setGalleryFiles([]);
    setStatusMsg(null);

    const imgs =
      p.gallery_urls && p.gallery_urls.length > 0
        ? p.gallery_urls
        : p.image_url
        ? [p.image_url]
        : [];
    setExistingImages(imgs);

    const currentCover = p.image_url && imgs.includes(p.image_url)
      ? p.image_url
      : imgs[0] || null;
    setCoverSelection(
      currentCover ? { type: 'existing', url: currentCover } : null
    );

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveExistingImage = (urlToRemove: string) => {
    setExistingImages((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const handleRemoveNewFile = (indexToRemove: number) => {
    setGalleryFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setCoverSelection((prev) => {
      if (!prev || prev.type !== 'new') return prev;
      if (prev.index === indexToRemove) return null;
      if (prev.index > indexToRemove) {
        return { type: 'new', index: prev.index - 1 };
      }
      return prev;
    });
  };

  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length > 0) {
      setGalleryFiles((prev) => [...prev, ...selected]);
    }
    e.target.value = '';
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setAuthError(error.message);
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleToggleFeatured = async (p: Project) => {
    const nextValue = !p.featured;
    const { error } = await supabase
      .from('projects')
      .update({ featured: nextValue })
      .eq('id', p.id);

    if (!error) {
      setProjects((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, featured: nextValue } : item
        )
      );
      if (editingId === p.id) setFeatured(nextValue);
    }
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);

    try {
      const uploadedUrls: string[] = [];

      for (const file of galleryFiles) {
        const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${cleanName}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(filePath);
        uploadedUrls.push(data.publicUrl);
      }

      // Resolve selected cover URL across existing and newly uploaded images
      let chosenCoverUrl: string | null = null;
      if (coverSelection?.type === 'existing') {
        chosenCoverUrl = coverSelection.url;
      } else if (coverSelection?.type === 'new') {
        chosenCoverUrl = uploadedUrls[coverSelection.index] || null;
      }

      const combinedImages = [...existingImages, ...uploadedUrls];
      const finalImages =
        chosenCoverUrl && combinedImages.includes(chosenCoverUrl)
          ? [
              chosenCoverUrl,
              ...combinedImages.filter((url) => url !== chosenCoverUrl),
            ]
          : combinedImages;

      const techArray = techStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: title.trim(),
        slug: generateSlug(title),
        description: description.trim(),
        tech_stack: techArray,
        live_url: liveUrl.trim() || null,
        repo_url: repoUrl.trim() || null,
        featured,
        image_url: finalImages[0] || null,
        gallery_urls: finalImages,
      };

      if (editingId) {
        const { error: updateError } = await supabase
          .from('projects')
          .update(payload)
          .eq('id', editingId);

        if (updateError) throw updateError;
        setStatusMsg({ text: 'Project updated successfully!' });
      } else {
        const { error: insertError } = await supabase
          .from('projects')
          .insert(payload);

        if (insertError) throw insertError;
        setStatusMsg({ text: 'Project added successfully!' });
      }

      resetForm();
      fetchProjects();
    } catch (err: any) {
      setStatusMsg({
        text: err.message || 'Something went wrong.',
        isError: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (p: Project) => {
    const { error } = await supabase.from('projects').delete().eq('id', p.id);
    if (error) {
      setStatusMsg({ text: error.message || 'Failed to delete.', isError: true });
      return;
    }

    const allUrls = new Set<string>([
      ...(p.gallery_urls || []),
      ...(p.image_url ? [p.image_url] : []),
    ]);
    const storagePaths = Array.from(allUrls)
      .map(extractStoragePath)
      .filter((path): path is string => Boolean(path));

    if (storagePaths.length > 0) {
      await supabase.storage.from(BUCKET_NAME).remove(storagePaths);
    }

    setProjects((prev) => prev.filter((item) => item.id !== p.id));
    setConfirmDeleteId(null);
    if (editingId === p.id) resetForm();
  };

  const filteredProjects = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tech_stack?.some((t) => t.toLowerCase().includes(q))
    );
  }, [projects, listQuery]);

  if (!session) {
    return (
      <div className="min-h-screen w-full bg-[#FBF9F5] text-zinc-900 flex items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-3xl bg-white border border-zinc-200 p-8 shadow-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 mb-6"
          >
            <ArrowLeft size={14} /> Back to Portfolio
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Admin Login</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Sign in to manage your projects.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            {authError && <p className="text-xs text-red-600">{authError}</p>}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-[#E05A47] transition-colors cursor-pointer disabled:opacity-50"
            >
              {authLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#FBF9F5] text-zinc-900">
      <header className="sticky top-0 z-20 bg-[#FBF9F5]/85 backdrop-blur border-b border-zinc-200">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900"
            >
              <ArrowLeft size={16} /> Back
            </Link>
            <h1 className="font-bold text-lg">Admin Panel</h1>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900 cursor-pointer"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Add / Edit Project Form */}
        <section className="rounded-3xl bg-white border border-zinc-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              {editingId ? (
                <>
                  <Pencil size={18} className="text-[#E05A47]" /> Edit Project
                </>
              ) : (
                <>
                  <Plus size={20} className="text-[#E05A47]" /> Add Project
                </>
              )}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setStatusMsg(null);
                }}
                className="text-xs px-3 py-1.5 rounded-full border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-400 cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitProject} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Project Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            <textarea
              required
              rows={4}
              placeholder="Project Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900 resize-none"
            />
            <input
              type="text"
              placeholder="Tech stack (comma separated, e.g. React, TypeScript, Unity)"
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="url"
                placeholder="Live URL (optional)"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
              />
              <input
                type="url"
                placeholder="Repo URL (optional)"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
              />
            </div>

            {/* Existing saved images */}
            {existingImages.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-medium text-zinc-500">
                  Current Images (click ★ to set as cover, × to remove)
                </p>
                <div className="flex flex-wrap gap-3">
                  {existingImages.map((url, idx) => {
                    const isCover =
                      coverSelection?.type === 'existing' &&
                      coverSelection.url === url;
                    return (
                      <div
                        key={url}
                        className={`relative group w-24 h-16 rounded-lg overflow-hidden border-2 bg-zinc-100 transition-colors ${
                          isCover ? 'border-[#E05A47]' : 'border-zinc-200'
                        }`}
                      >
                        <img
                          src={url}
                          alt={`Project image ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {!isCover && (
                          <button
                            type="button"
                            onClick={() =>
                              setCoverSelection({ type: 'existing', url })
                            }
                            aria-label="Set as cover"
                            title="Set as cover"
                            className="absolute top-1 left-1 p-0.5 rounded-full bg-black/70 text-white hover:bg-[#E05A47] transition-colors cursor-pointer"
                          >
                            <Star size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveExistingImage(url)}
                          aria-label="Remove existing image"
                          className="absolute top-1 right-1 p-0.5 rounded-full bg-black/70 text-white hover:bg-red-600 transition-colors cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                        {isCover && (
                          <span className="absolute bottom-0 inset-x-0 bg-[#E05A47]/95 text-white text-[9px] font-semibold text-center py-0.5">
                            Cover
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Newly selected images with cover selector + removable thumbnails */}
            {newImagePreviews.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-medium text-zinc-500">
                  New Images to Upload (click ★ to set as cover, × to remove)
                </p>
                <div className="flex flex-wrap gap-3">
                  {newImagePreviews.map((item, idx) => {
                    const isCover =
                      coverSelection?.type === 'new' &&
                      coverSelection.index === idx;
                    return (
                      <div
                        key={`${item.file.name}-${idx}`}
                        className={`relative group w-24 h-16 rounded-lg overflow-hidden border-2 bg-zinc-100 transition-colors ${
                          isCover ? 'border-[#E05A47]' : 'border-zinc-200'
                        }`}
                      >
                        <img
                          src={item.url}
                          alt={item.file.name}
                          className="w-full h-full object-cover"
                        />
                        {!isCover && (
                          <button
                            type="button"
                            onClick={() =>
                              setCoverSelection({ type: 'new', index: idx })
                            }
                            aria-label="Set as cover"
                            title="Set as cover"
                            className="absolute top-1 left-1 p-0.5 rounded-full bg-black/70 text-white hover:bg-[#E05A47] transition-colors cursor-pointer"
                          >
                            <Star size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveNewFile(idx)}
                          aria-label={`Remove ${item.file.name}`}
                          className="absolute top-1 right-1 p-0.5 rounded-full bg-black/70 text-white hover:bg-red-600 transition-colors cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                        {isCover && (
                          <span className="absolute bottom-0 inset-x-0 bg-[#E05A47]/95 text-white text-[9px] font-semibold text-center py-0.5">
                            Cover
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-zinc-700 cursor-pointer border border-dashed border-zinc-300 rounded-xl px-4 py-2.5 hover:border-zinc-900 transition-colors">
                <Upload size={16} />
                <span>
                  {editingId || existingImages.length > 0 || galleryFiles.length > 0
                    ? 'Add More Images'
                    : 'Upload Images (first is cover)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleAddFiles}
                />
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[#E05A47] w-4 h-4"
                />
                Featured
              </label>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-[#E05A47] transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? 'Saving...'
                  : editingId
                  ? 'Save Changes'
                  : 'Add Project'}
              </button>
              {statusMsg && (
                <span
                  className={`text-sm ${
                    statusMsg.isError ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  {statusMsg.text}
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Existing Projects List */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold">
              Existing Projects ({filteredProjects.length}
              {listQuery ? ` of ${projects.length}` : ''})
            </h2>
            {projects.length > 2 && (
              <div className="relative w-full sm:w-64">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={listQuery}
                  onChange={(e) => setListQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-full bg-white border border-zinc-200 text-xs outline-none focus:border-zinc-900"
                />
              </div>
            )}
          </div>

          <div className="space-y-3">
            {filteredProjects.map((p) => (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border transition-colors ${
                  editingId === p.id ? 'border-[#E05A47]' : 'border-zinc-200'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.title}
                      className="w-16 h-12 rounded-lg object-cover bg-zinc-100 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-12 rounded-lg bg-zinc-100 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold text-zinc-900 truncate flex items-center gap-2">
                      {p.title}
                      {p.featured && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E05A47]/10 text-[#E05A47] font-medium shrink-0">
                          Featured
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {p.gallery_urls && p.gallery_urls.length > 0
                        ? `${p.gallery_urls.length} image${p.gallery_urls.length > 1 ? 's' : ''}`
                        : p.image_url
                        ? '1 image'
                        : 'No images'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {p.live_url && (
                    <a
                      href={p.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
                      aria-label="Open live site"
                      title="Open live site"
                    >
                      <ExternalLink size={16} />
                    </a>
                  )}
                  <button
                    onClick={() => handleToggleFeatured(p)}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      p.featured
                        ? 'text-[#E05A47] hover:bg-[#E05A47]/10'
                        : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100'
                    }`}
                    aria-label={p.featured ? 'Unfeature project' : 'Feature project'}
                    title={p.featured ? 'Unfeature project' : 'Feature project'}
                  >
                    <Star size={17} fill={p.featured ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => startEdit(p)}
                    className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                    aria-label="Edit project"
                    title="Edit project"
                  >
                    <Pencil size={17} />
                  </button>

                  {confirmDeleteId === p.id ? (
                    <div className="flex items-center gap-1 pl-1">
                      <button
                        onClick={() => handleDelete(p)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-lg bg-zinc-100 text-zinc-600 text-xs hover:bg-zinc-200 cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(p.id)}
                      className="p-2 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      aria-label="Delete project"
                      title="Delete project"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}