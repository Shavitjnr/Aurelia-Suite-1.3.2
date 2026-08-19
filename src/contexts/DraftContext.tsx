import React, { createContext, useContext, useState, useEffect } from 'react';
import type { DraftItem, DraftStatus, MediaItem } from '../types/draft';
import { useAuth } from './AuthProvider';

const DRAFTS_STORAGE_KEY = 'final_suite_drafts_v1';

const getDateRelative = (daysOffset: number, hours: number = 10): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hours, 0, 0, 0);
  return d.toISOString();
};

const INITIAL_DRAFTS: DraftItem[] = [
  {
    id: 'draft_001',
    title: '🚀 Launching Product v2.0',
    content: 'We are thrilled to announce our next-gen release featuring real-time collaborative workspace, media attachments, and built-in AI analytics!',
    category: 'Product Updates',
    platforms: ['LinkedIn', 'Twitter (X)'],
    media: [
      { id: 'm1', url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400', type: 'image', name: 'dashboard_preview.jpg' }
    ],
    status: 'published',
    authorName: 'Sarah Connor',
    authorRole: 'Admin',
    authorId: 'usr_admin_001',
    createdAt: getDateRelative(-3, 9),
    updatedAt: getDateRelative(-3, 9),
    scheduledAt: getDateRelative(-3, 9),
    tags: ['Tech', 'Release', 'Product'],
  },
  {
    id: 'draft_002',
    title: '📝 Weekly Engineering Digest #42',
    content: 'Deep dive into Stateless JWT Token Authentication, Client-Side Secret Signatures, Performance Optimization with useMemo, and Role-Based Access Control.',
    category: 'Engineering',
    platforms: ['Medium', 'Dev.to'],
    media: [],
    status: 'in_review',
    authorName: 'Alex Vance',
    authorRole: 'Editor',
    authorId: 'usr_editor_002',
    createdAt: getDateRelative(-1, 14),
    updatedAt: getDateRelative(-1, 14),
    scheduledAt: getDateRelative(0, 14),
    tags: ['React', 'Security', 'JWT', 'Performance'],
  },
  {
    id: 'draft_003',
    title: '🎨 UI Design System Refresh Draft',
    content: 'Exploring neon accents, dark glassmorphic cards, fluid typography scale, and accessible contrast ratios for our component library.',
    category: 'Design',
    platforms: ['Instagram', 'Twitter (X)'],
    media: [],
    status: 'draft',
    authorName: 'Alex Vance',
    authorRole: 'Editor',
    authorId: 'usr_editor_002',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    scheduledAt: getDateRelative(2, 11),
    tags: ['UI/UX', 'Glassmorphism', 'DesignSystem'],
  },
  {
    id: 'draft_004',
    title: '🔒 Security Audit & Vulnerability Report',
    content: 'Annual security compliance review detailing token expiration strategies, CORS rules, and rate-limiting policies.',
    category: 'Security',
    platforms: ['Facebook', 'LinkedIn'],
    media: [],
    status: 'scheduled',
    authorName: 'Sarah Connor',
    authorRole: 'Admin',
    authorId: 'usr_admin_001',
    createdAt: getDateRelative(-2, 16),
    updatedAt: getDateRelative(-1, 10),
    scheduledAt: getDateRelative(4, 15),
    tags: ['Security', 'Audit', 'JWT'],
  },
];

interface DraftContextType {
  drafts: DraftItem[];
  saveDraft: (draft: Partial<DraftItem> & { title: string; content: string }) => DraftItem;
  updateDraftStatus: (id: string, status: DraftStatus) => void;
  scheduleDraftDate: (id: string, scheduledDateISO: string) => void;
  deleteDraft: (id: string) => void;
  resetDraftsToDefault: () => void;
}

const DraftContext = createContext<DraftContextType | undefined>(undefined);

export const DraftProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState<DraftItem[]>(() => {
    try {
      const saved = localStorage.getItem(DRAFTS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load drafts from storage', e);
    }
    return INITIAL_DRAFTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch (e) {
      console.error('Failed to persist drafts', e);
    }
  }, [drafts]);

  const saveDraft = (draftInput: Partial<DraftItem> & { title: string; content: string }): DraftItem => {
    const existingIndex = drafts.findIndex((d) => d.id === draftInput.id);
    const currentTime = new Date().toISOString();

    if (existingIndex >= 0) {
      const existing = drafts[existingIndex];
      const updatedItem: DraftItem = {
        ...existing,
        ...draftInput,
        authorId: existing.authorId,
        authorName: existing.authorName,
        authorRole: existing.authorRole,
        updatedAt: currentTime,
        scheduledAt: draftInput.scheduledAt || existing.scheduledAt || currentTime,
        media: draftInput.media !== undefined ? draftInput.media : existing.media,
      };
      const updatedList = [...drafts];
      updatedList[existingIndex] = updatedItem;
      setDrafts(updatedList);
      return updatedItem;
    } else {
      const newItem: DraftItem = {
        id: `draft_${Date.now()}`,
        title: draftInput.title,
        content: draftInput.content,
        category: draftInput.category || 'General',
        platforms: draftInput.platforms || ['Web App'],
        media: draftInput.media || [],
        status: draftInput.status || 'draft',
        authorName: user?.name || 'Anonymous',
        authorRole: user?.role || 'Editor',
        authorId: user?.id || 'guest',
        createdAt: currentTime,
        updatedAt: currentTime,
        scheduledAt: draftInput.scheduledAt || currentTime,
        tags: draftInput.tags || ['Draft'],
      };
      setDrafts([newItem, ...drafts]);
      return newItem;
    }
  };

  const updateDraftStatus = (id: string, status: DraftStatus) => {
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item
      )
    );
  };

  const scheduleDraftDate = (id: string, scheduledDateISO: string) => {
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              scheduledAt: scheduledDateISO,
              status: item.status === 'published' ? 'published' : 'scheduled',
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const deleteDraft = (id: string) => {
    setDrafts((prev) => prev.filter((item) => item.id !== id));
  };

  const resetDraftsToDefault = () => {
    setDrafts(INITIAL_DRAFTS);
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(INITIAL_DRAFTS));
  };

  return (
    <DraftContext.Provider
      value={{
        drafts,
        saveDraft,
        updateDraftStatus,
        scheduleDraftDate,
        deleteDraft,
        resetDraftsToDefault,
      }}
    >
      {children}
    </DraftContext.Provider>
  );
};

export const useDrafts = () => {
  const context = useContext(DraftContext);
  if (!context) {
    throw new Error('useDrafts must be used within a DraftProvider');
  }
  return context;
};
