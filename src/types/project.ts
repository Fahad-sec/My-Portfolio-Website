export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  tech_stack: string[];
  image_url: string | null;
  live_url: string | null;
  repo_url: string | null;
  featured: boolean;
  created_at: string;
}