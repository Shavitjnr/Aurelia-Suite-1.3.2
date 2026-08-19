import type { UserRole } from '../routes/roles';

export type DraftStatus = 'draft' | 'in_review' | 'published' | 'scheduled';

export interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  name: string;
}

export interface DraftItem {
  id: string;
  title: string;
  content: string;
  category: string;
  platforms: string[];
  media?: MediaItem[];
  status: DraftStatus;
  authorName: string;
  authorRole: UserRole;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  scheduledAt?: string;
  tags: string[];
}
