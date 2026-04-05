export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: 'Writing Techniques' | 'Healing Journal' | 'Creative Journaling' | 'New Feature' | 'Healing Process' | 'AI Companion' | 'Mental Health';
  date: string;
  image: string;
}

export type Page = 'home' | 'blog' | 'contact';
export type Language = 'vi' | 'en';
