export interface Project {
  id: string;
  title: string;
  description: string;
  tech_stack: string[];
  image_url?: string;
  gallery_urls?: string[];
  live_url?: string;
  repo_url?: string;
  featured: boolean;
  created_at: string;
}