import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthProvider';
import { useDrafts } from '../../contexts/DraftContext';
import type { DraftItem, DraftStatus, MediaItem } from '../../types/draft';
import { validatePlatformMedia, PLATFORM_CHAR_LIMITS } from '../../utils/mediaValidation';
import {
  FileEdit,
  Save,
  Send,
  Trash2,
  Lock,
  Share2,
  Sparkles,
  CheckCircle,
  Clock,
  AlertTriangle,
  Tag,
  Paperclip,
  X,
  Search,
  Zap,
} from 'lucide-react';

const CATEGORIES = ['Engineering', 'Product Updates', 'Design', 'Marketing', 'Security'];
const AVAILABLE_PLATFORMS = ['LinkedIn', 'Twitter (X)', 'Facebook', 'Instagram', 'Medium', 'Dev.to'];

export const DraftManager: React.FC = () => {
  const { user, permissions } = useAuth();
  const { drafts, saveDraft, updateDraftStatus, deleteDraft } = useDrafts();

  // Form State
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['LinkedIn', 'Twitter (X)']);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [status, setStatus] = useState<DraftStatus>('draft');
  const [scheduledAt, setScheduledAt] = useState<string>('');

  // Search & Filter State (Optimized with useMemo)
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTabFilter, setActiveTabFilter] = useState<string>('all');
  const [searchLatencyMs, setSearchLatencyMs] = useState<number>(0.12);

  // Auto-Save & Toast State
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [toast, setToast] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (type: 'success' | 'info' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const isOwnerOfDraft = (draft: DraftItem): boolean => {
    if (!user) return false;
    return draft.authorId === user.id || draft.authorName === user.name;
  };

  // Rule 1 & Rule 2: Admin CANNOT create or edit any posts (own or someone else's). Admin can ONLY delete posts!
  const canUserEditDraft = (draft: DraftItem): boolean => {
    if (!user) return false;
    if (user.role === 'Admin') return false; // Admin cannot edit posts!
    if (user.role === 'Editor') return isOwnerOfDraft(draft); // Editors edit their own posts
    return false;
  };

  // Performance Optimized Filter using useMemo
  const filteredDrafts = useMemo(() => {
    const t0 = performance.now();

    const result = drafts.filter((d) => {
      // Tab filter
      if (activeTabFilter === 'my' && !isOwnerOfDraft(d)) return false;
      if (activeTabFilter !== 'all' && activeTabFilter !== 'my' && d.status !== activeTabFilter) return false;

      // Text search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = d.title.toLowerCase().includes(query);
        const matchesContent = d.content.toLowerCase().includes(query);
        const matchesCategory = d.category.toLowerCase().includes(query);
        const matchesAuthor = d.authorName.toLowerCase().includes(query);
        if (!matchesTitle && !matchesContent && !matchesCategory && !matchesAuthor) {
          return false;
        }
      }

      return true;
    });

    const t1 = performance.now();
    setSearchLatencyMs(Math.round((t1 - t0) * 100) / 100);

    return result;
  }, [drafts, activeTabFilter, searchQuery, user]);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  }, []);

  const validationFeedbacks = validatePlatformMedia(selectedPlatforms, mediaItems, content);
  const hasValidationErrors = validationFeedbacks.some((f) => f.type === 'error');

  // Auto-Save Effect (1.5s timer)
  useEffect(() => {
    if (!title.trim() && !content.trim()) return;
    if (!permissions.canCreateDrafts) return; // Admin cannot create/edit drafts!

    if (activeDraftId) {
      const activeItem = drafts.find((d) => d.id === activeDraftId);
      if (activeItem && !canUserEditDraft(activeItem)) return;
    }

    setAutoSaveStatus('saving');
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);

    autoSaveTimerRef.current = setTimeout(() => {
      const saved = saveDraft({
        id: activeDraftId || undefined,
        title: title.trim() || 'Untitled Post Draft',
        content,
        category,
        platforms: selectedPlatforms,
        media: mediaItems,
        status,
        scheduledAt: scheduledAt || undefined,
      });

      if (!activeDraftId) {
        setActiveDraftId(saved.id);
      }
      setAutoSaveStatus('saved');
      setTimeout(() => setAutoSaveStatus('idle'), 2000);
    }, 1500);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [title, content, category, selectedPlatforms, mediaItems, status, scheduledAt]);

  const handleSelectDraftToEdit = (draft: DraftItem) => {
    if (user?.role === 'Admin') {
      showToast('error', 'Admins cannot edit posts. Admins can only delete/moderate posts.');
      return;
    }
    if (!canUserEditDraft(draft)) {
      showToast('error', 'Permission Denied! Editors can only edit their own posts.');
      return;
    }

    setActiveDraftId(draft.id);
    setTitle(draft.title);
    setContent(draft.content);
    setCategory(draft.category);
    setSelectedPlatforms(draft.platforms || ['LinkedIn']);
    setMediaItems(draft.media || []);
    setStatus(draft.status);
    setScheduledAt(draft.scheduledAt || '');
    showToast('info', `Loaded draft "${draft.title}" for editing.`);
  };

  const handleCreateNew = () => {
    if (user?.role === 'Admin') {
      showToast('error', 'Admins cannot create posts. Only Editors can create posts.');
      return;
    }
    setActiveDraftId(null);
    setTitle('');
    setContent('');
    setCategory(CATEGORIES[0]);
    setSelectedPlatforms(['LinkedIn', 'Twitter (X)']);
    setMediaItems([]);
    setStatus('draft');
    setScheduledAt('');
  };

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.role === 'Admin') {
      showToast('error', 'Admins cannot create or edit posts. Admins can only delete/moderate posts.');
      return;
    }

    if (!title.trim()) {
      showToast('error', 'Please enter a draft title.');
      return;
    }

    if (hasValidationErrors) {
      showToast('error', 'Please fix platform validation errors before saving.');
      return;
    }

    const saved = saveDraft({
      id: activeDraftId || undefined,
      title,
      content,
      category,
      platforms: selectedPlatforms,
      media: mediaItems,
      status,
      scheduledAt: scheduledAt || undefined,
    });

    setActiveDraftId(saved.id);
    showToast('success', `Saved draft "${saved.title}" successfully!`);
  };

  const handlePublishNow = (draftId?: string) => {
    if (user?.role === 'Admin') {
      showToast('error', 'Admins cannot publish posts. Only Editors can publish their own posts.');
      return;
    }

    const idToPublish = draftId || activeDraftId;
    if (!idToPublish) return;

    const targetDraft = drafts.find((d) => d.id === idToPublish);
    if (!targetDraft) return;

    if (!canUserEditDraft(targetDraft)) {
      showToast('error', 'Permission Denied! Editors can only publish their own posts.');
      return;
    }

    updateDraftStatus(idToPublish, 'published');
    if (activeDraftId === idToPublish) setStatus('published');
    showToast('success', `🚀 Published post "${targetDraft.title}" across selected platforms!`);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (user?.role !== 'Admin') {
      showToast('error', 'Permission Denied! Only Admin can delete posts.');
      return;
    }

    deleteDraft(id);
    if (activeDraftId === id) handleCreateNew();
    showToast('info', 'Deleted draft from system repository.');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (user?.role === 'Admin') {
      showToast('error', 'Admins cannot upload media or create posts.');
      return;
    }
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newMedia: MediaItem[] = Array.from(files).map((file, idx) => ({
      id: `media_${Date.now()}_${idx}`,
      url: URL.createObjectURL(file),
      type: file.type.startsWith('video/') ? 'video' : 'image',
      name: file.name,
    }));

    setMediaItems((prev) => [...prev, ...newMedia]);
    showToast('success', `Attached ${newMedia.length} media file(s).`);
  };

  const handleRemoveMedia = (mediaId: string) => {
    setMediaItems((prev) => prev.filter((m) => m.id !== mediaId));
  };

  return (
    <div className="draft-workspace-grid">
      {/* Toast Notification */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`}>
          <Sparkles size={16} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Editor Column */}
      <div className="editor-card-container">
        <div className="card-header-styled">
          <div className="header-left">
            <FileEdit className="text-accent" size={22} />
            <div>
              <h3>{activeDraftId ? 'Edit Post Workspace' : 'Create New Multi-Platform Post'}</h3>
              <p className="subtitle">
                {user?.role === 'Admin'
                  ? '🔒 Admins cannot create or edit posts. Admins can only delete posts.'
                  : 'Exp 1.2 Character Progress • Media Validation • 1.5s Auto-Save'}
              </p>
            </div>
          </div>

          <div className="header-right flex-gap">
            {autoSaveStatus === 'saving' && (
              <span className="auto-save-pill status-saving">
                <Clock size={12} className="spin" /> Auto-Saving...
              </span>
            )}
            {autoSaveStatus === 'saved' && (
              <span className="auto-save-pill status-saved">
                <CheckCircle size={12} /> Auto-Saved
              </span>
            )}
            {activeDraftId && permissions.canCreateDrafts && (
              <button type="button" className="btn btn-sm btn-outline" onClick={handleCreateNew}>
                + New Post
              </button>
            )}
          </div>
        </div>

        {user?.role === 'Admin' && (
          <div className="alert-box alert-error mb-4">
            <AlertTriangle size={18} />
            <span>
              <strong>Admin Role Notice:</strong> Admins cannot create or edit posts. Admins can only delete and moderate posts in the repository and Admin Panel.
            </span>
          </div>
        )}

        <form onSubmit={handleManualSave} className="editor-form">
          <div className="form-group">
            <label>Post Title</label>
            <input
              type="text"
              placeholder="e.g. Next-Gen Product Release & Multi-Channel Marketing"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!permissions.canCreateDrafts}
              required
              className="input-field"
            />
          </div>

          <div className="form-group">
            <div className="flex-between mb-1">
              <label>Post Message Content</label>
              <span className="char-count-text">
                {content.length} characters typed
              </span>
            </div>
            <textarea
              placeholder={user?.role === 'Admin' ? 'Post creation disabled for Admin role.' : 'Write your article or social post draft here...'}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={!permissions.canCreateDrafts}
              rows={6}
              className="textarea-field"
            />
          </div>

          {/* Target Platforms Chips & Char Limits Progress */}
          <div className="form-group">
            <label>Target Social Platforms</label>
            <div className="platform-chips-group">
              {AVAILABLE_PLATFORMS.map((platform) => {
                const isSelected = selectedPlatforms.includes(platform);
                const limit = PLATFORM_CHAR_LIMITS[platform]?.max || 3000;
                const percent = Math.min(100, Math.round((content.length / limit) * 100));
                const isExceeded = content.length > limit;

                return (
                  <div
                    key={platform}
                    className={`platform-card-chip ${isSelected ? 'selected' : ''} ${isExceeded ? 'exceeded' : ''}`}
                    onClick={() => {
                      if (!permissions.canCreateDrafts) return;
                      setSelectedPlatforms((prev) =>
                        prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
                      );
                    }}
                  >
                    <div className="platform-chip-top">
                      <Share2 size={13} />
                      <span>{platform}</span>
                    </div>
                    {isSelected && (
                      <div className="progress-bar-bg">
                        <div
                          className={`progress-bar-fill ${isExceeded ? 'bg-rose-500' : 'bg-indigo-500'}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Validation Warnings / Errors */}
          {validationFeedbacks.length > 0 && (
            <div className="validation-feedbacks-box">
              {validationFeedbacks.map((f, i) => (
                <div key={i} className={`feedback-alert feedback-${f.type}`}>
                  <AlertTriangle size={14} />
                  <span>{f.message}</span>
                </div>
              ))}
            </div>
          )}

          {/* Media Attachments Section (Exp 1.2) */}
          <div className="form-group">
            <div className="flex-between mb-1">
              <label className="flex-gap">
                <Paperclip size={14} /> Attached Media Files ({mediaItems.length})
              </label>
              {permissions.canCreateDrafts && (
                <label className="btn-upload-label">
                  + Upload Files
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    hidden
                    disabled={!permissions.canCreateDrafts}
                  />
                </label>
              )}
            </div>

            {mediaItems.length > 0 && (
              <div className="media-previews-grid">
                {mediaItems.map((media) => (
                  <div key={media.id} className="media-preview-card">
                    {media.type === 'image' ? (
                      <img src={media.url} alt={media.name} className="media-img-thumb" />
                    ) : (
                      <div className="video-thumb-placeholder">
                        <span>{media.name}</span>
                      </div>
                    )}
                    {permissions.canCreateDrafts && (
                      <button
                        type="button"
                        className="btn-remove-media"
                        onClick={() => handleRemoveMedia(media.id)}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-row-2col">
            <div className="form-group">
              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={!permissions.canCreateDrafts}
                className="select-field"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Publication Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as DraftStatus)}
                disabled={!permissions.canCreateDrafts}
                className="select-field"
              >
                <option value="draft">📝 Draft</option>
                <option value="in_review">⏳ In Review</option>
                <option value="scheduled">📅 Scheduled</option>
                <option value="published">🚀 Published</option>
              </select>
            </div>
          </div>

          <div className="form-actions-row flex-between">
            <button
              type="submit"
              disabled={!permissions.canCreateDrafts || hasValidationErrors}
              className="btn btn-primary"
            >
              <Save size={16} />
              <span>{activeDraftId ? 'Update Draft' : 'Save Draft'}</span>
            </button>

            {activeDraftId && permissions.canPublishDrafts && (
              <button
                type="button"
                className="btn btn-success"
                onClick={() => handlePublishNow(activeDraftId)}
              >
                <Send size={16} />
                <span>Publish Post</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Repository & Live Optimized Search Column */}
      <div className="repository-card-container">
        <div className="card-header-styled">
          <div>
            <h3>Draft Repository ({filteredDrafts.length})</h3>
            <p className="subtitle">
              {user?.role === 'Admin'
                ? '👑 Admin Mode: Click delete button to remove any post'
                : 'Instant search & role-based post ownership'}
            </p>
          </div>

          {/* Performance Search Badge */}
          <div className="perf-mini-badge" title="useMemo cached search filter time">
            <Zap size={13} className="text-amber-400" />
            <span>Search Latency: {searchLatencyMs}ms (useMemo)</span>
          </div>
        </div>

        {/* Search Bar Input */}
        <div className="repo-search-bar">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search saved drafts by title, content, or category..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="input-field repo-search-input"
          />
          {searchQuery && (
            <button type="button" className="clear-search-btn" onClick={() => setSearchQuery('')}>
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="draft-tabs">
          {['all', 'my', 'draft', 'in_review', 'scheduled', 'published'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`tab-btn ${activeTabFilter === tab ? 'active' : ''}`}
              onClick={() => setActiveTabFilter(tab)}
            >
              {tab === 'all'
                ? 'All Posts'
                : tab === 'my'
                ? '⭐ My Posts'
                : tab === 'draft'
                ? '📝 Drafts'
                : tab === 'in_review'
                ? '⏳ Review'
                : tab === 'scheduled'
                ? '📅 Scheduled'
                : '🚀 Published'}
            </button>
          ))}
        </div>

        <div className="draft-cards-scroll">
          {filteredDrafts.length === 0 ? (
            <div className="empty-repository-state">
              <Tag size={32} className="text-muted" />
              <p>No drafts found matching search or filter criteria.</p>
            </div>
          ) : (
            filteredDrafts.map((draft) => {
              const isOwner = isOwnerOfDraft(draft);
              const canEdit = canUserEditDraft(draft);
              const isCurrentActive = draft.id === activeDraftId;

              return (
                <div
                  key={draft.id}
                  className={`draft-item-card ${isCurrentActive ? 'active-editing' : ''}`}
                  onClick={() => handleSelectDraftToEdit(draft)}
                >
                  <div className="draft-card-top">
                    <div className="draft-title-group">
                      <h4>{draft.title}</h4>
                      <div className="badge-row">
                        <span className={`status-badge status-${draft.status}`}>
                          {draft.status}
                        </span>
                        <span className="category-tag">{draft.category}</span>
                        {isOwner && <span className="owner-chip">⭐ Your Post</span>}
                      </div>
                    </div>

                    <div className="draft-card-actions" onClick={(e) => e.stopPropagation()}>
                      {canEdit ? (
                        <button
                          type="button"
                          className="btn-action-icon edit-action"
                          onClick={() => handleSelectDraftToEdit(draft)}
                          title="Edit Post"
                        >
                          <FileEdit size={14} />
                        </button>
                      ) : (
                        <span
                          className="disabled-icon"
                          title={
                            user?.role === 'Admin'
                              ? 'Admins cannot edit posts (Delete/Moderate only)'
                              : 'Locked! Editors can only edit their own posts.'
                          }
                        >
                          <Lock size={14} />
                        </span>
                      )}

                      {user?.role === 'Admin' && (
                        <button
                          type="button"
                          className="btn-action-icon delete-action"
                          onClick={(e) => handleDelete(draft.id, e)}
                          title="Delete Post (Admin Privileges)"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="draft-excerpt">{draft.content}</p>

                  <div className="draft-footer-row">
                    <div className="meta-author">
                      <span>By {draft.authorName}</span>
                      <span className="role-mini-badge">{draft.authorRole}</span>
                    </div>

                    <div className="platforms-mini-list">
                      {draft.platforms.map((p) => (
                        <span key={p} className="platform-mini">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
