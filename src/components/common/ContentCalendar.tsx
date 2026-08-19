import React, { useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthProvider';
import { useDrafts } from '../../contexts/DraftContext';
import type { DraftItem, DraftStatus } from '../../types/draft';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Share2,
  Lock,
  Edit,
  Trash2,
  CheckCircle,
  X,
  Sparkles,
  Filter,
  Tag,
  AlertCircle,
} from 'lucide-react';

type CalendarViewMode = 'month' | 'week' | 'day';

const CATEGORIES = ['Engineering', 'Product Updates', 'Design', 'Marketing', 'Security'];
const AVAILABLE_PLATFORMS = ['LinkedIn', 'Twitter (X)', 'Facebook', 'Medium', 'Dev.to'];

// Helper to check if a date/time is in the past
const isPastDateTime = (dateObj: Date): boolean => {
  const now = new Date();
  return dateObj.getTime() < now.getTime() - 60000;
};

const getMinDateTimeLocal = (): string => {
  const now = new Date();
  const pad = (n: number) => (n < 10 ? '0' + n : n);
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

export const ContentCalendar: React.FC = () => {
  const { user, permissions } = useAuth();
  const { drafts, saveDraft, scheduleDraftDate, deleteDraft } = useDrafts();

  // Calendar State
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');

  // Modals & Drag State
  const [activeModalDraft, setActiveModalDraft] = useState<DraftItem | null>(null);
  const [quickScheduleDate, setQuickScheduleDate] = useState<string | null>(null);
  const [draggedDraftId, setDraggedDraftId] = useState<string | null>(null);
  const [dragOverCellKey, setDragOverCellKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);

  // Modal Form State
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setContent] = useState('');
  const [formCategory, setCategory] = useState(CATEGORIES[0]);
  const [formPlatforms, setPlatforms] = useState<string[]>(['LinkedIn', 'Twitter (X)']);
  const [formStatus, setStatus] = useState<DraftStatus>('scheduled');
  const [formDateTime, setFormDateTime] = useState('');

  const showToast = (type: 'success' | 'info' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3800);
  };

  const isOwnerOfDraft = (draft: DraftItem): boolean => {
    if (!user) return false;
    return draft.authorId === user.id || draft.authorName === user.name;
  };

  // Rule 1 & Rule 2: Admin CANNOT edit or schedule posts. Only Editors can edit/schedule their own posts.
  const canUserEditDraft = (draft: DraftItem): boolean => {
    if (!user) return false;
    if (user.role === 'Admin') return false; // Admin cannot edit posts!
    if (user.role === 'Editor') return isOwnerOfDraft(draft);
    return false;
  };

  const canUserScheduleDraft = (draft: DraftItem): boolean => {
    if (!user) return false;
    if (user.role === 'Admin') return false; // Admin cannot schedule posts!
    if (user.role === 'Editor') return isOwnerOfDraft(draft);
    return false;
  };

  const filteredDrafts = useMemo(() => {
    return drafts.filter((d) => {
      if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
      if (selectedStatusFilter !== 'All' && d.status !== selectedStatusFilter) return false;
      return true;
    });
  }, [drafts, selectedCategory, selectedStatusFilter]);

  const draftsByDate = useMemo(() => {
    const map: Record<string, DraftItem[]> = {};
    filteredDrafts.forEach((draft) => {
      const dateStr = draft.scheduledAt || draft.updatedAt || draft.createdAt;
      const dateKey = new Date(dateStr).toISOString().split('T')[0];
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(draft);
    });
    return map;
  }, [filteredDrafts]);

  const handlePrev = () => {
    const newD = new Date(currentDate);
    if (viewMode === 'month') newD.setMonth(newD.getMonth() - 1);
    else if (viewMode === 'week') newD.setDate(newD.getDate() - 7);
    else newD.setDate(newD.getDate() - 1);
    setCurrentDate(newD);
  };

  const handleNext = () => {
    const newD = new Date(currentDate);
    if (viewMode === 'month') newD.setMonth(newD.getMonth() + 1);
    else if (viewMode === 'week') newD.setDate(newD.getDate() + 7);
    else newD.setDate(newD.getDate() + 1);
    setCurrentDate(newD);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const headerTitle = useMemo(() => {
    if (viewMode === 'month') {
      return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    } else if (viewMode === 'week') {
      const start = new Date(currentDate);
      start.setDate(start.getDate() - start.getDay());
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    } else {
      return currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
  }, [currentDate, viewMode]);

  const handleOpenDraftModal = (draft: DraftItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveModalDraft(draft);
    setFormTitle(draft.title);
    setContent(draft.content);
    setCategory(draft.category);
    setPlatforms(draft.platforms || []);
    setStatus(draft.status);

    const d = new Date(draft.scheduledAt || draft.updatedAt);
    const pad = (n: number) => (n < 10 ? '0' + n : n);
    const localIso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    setFormDateTime(localIso);
  };

  const handleOpenScheduleModal = (dateObj: Date, hour: number = 10) => {
    if (user?.role === 'Admin') {
      showToast('error', 'Admins cannot create or schedule posts. Admins can only delete/moderate posts.');
      return;
    }

    if (!permissions.canSchedulePosts) {
      showToast('error', 'Viewers cannot schedule new posts.');
      return;
    }

    const d = new Date(dateObj);
    d.setHours(hour, 0, 0, 0);

    if (isPastDateTime(d)) {
      showToast('error', 'Cannot schedule posts in the past. Please select a future date and time.');
      return;
    }

    const pad = (n: number) => (n < 10 ? '0' + n : n);
    const localIso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

    setActiveModalDraft(null);
    setFormTitle('');
    setContent('');
    setCategory(CATEGORIES[0]);
    setPlatforms(['LinkedIn', 'Twitter (X)']);
    setStatus('scheduled');
    setFormDateTime(localIso);
    setQuickScheduleDate(localIso);
  };

  const handleSaveModalForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.role === 'Admin') {
      showToast('error', 'Admins cannot create or edit posts. Admins can only delete/moderate posts.');
      return;
    }

    if (!formTitle.trim()) {
      showToast('error', 'Please enter a post title.');
      return;
    }

    const scheduledDateObj = new Date(formDateTime);
    if (formStatus === 'scheduled' && isPastDateTime(scheduledDateObj)) {
      showToast('error', 'Cannot schedule posts in the past. Please select a future date and time.');
      return;
    }

    const scheduledDate = scheduledDateObj.toISOString();

    if (activeModalDraft) {
      if (!canUserEditDraft(activeModalDraft)) {
        showToast('error', 'Permission Denied! Editors can only edit their own posts.');
        return;
      }

      saveDraft({
        id: activeModalDraft.id,
        title: formTitle,
        content: formContent,
        category: formCategory,
        platforms: formPlatforms,
        status: formStatus,
        scheduledAt: scheduledDate,
      });

      showToast('success', `Updated post "${formTitle}"!`);
    } else {
      if (!permissions.canSchedulePosts) return;

      saveDraft({
        title: formTitle,
        content: formContent,
        category: formCategory,
        platforms: formPlatforms,
        status: formStatus,
        scheduledAt: scheduledDate,
      });

      showToast('success', `Scheduled new post for ${new Date(scheduledDate).toLocaleString()}!`);
    }

    setActiveModalDraft(null);
    setQuickScheduleDate(null);
  };

  const handleDeleteFromModal = () => {
    if (!activeModalDraft) return;
    if (user?.role !== 'Admin') {
      showToast('error', 'Permission Denied! Only Admin can delete posts.');
      return;
    }
    deleteDraft(activeModalDraft.id);
    showToast('info', `Deleted post "${activeModalDraft.title}".`);
    setActiveModalDraft(null);
  };

  // Drag and Drop Handlers
  const handleDragStart = (draft: DraftItem, e: React.DragEvent) => {
    if (user?.role === 'Admin') {
      e.preventDefault();
      showToast('error', 'Admins cannot reschedule posts. Admins can only delete/moderate posts.');
      return;
    }
    if (!canUserScheduleDraft(draft)) {
      e.preventDefault();
      showToast('error', 'Permission Denied! Editors can only reschedule their own posts.');
      return;
    }
    setDraggedDraftId(draft.id);
    e.dataTransfer.setData('text/plain', draft.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (cellKey: string, e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCellKey !== cellKey) {
      setDragOverCellKey(cellKey);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverCellKey(null);
  };

  const handleDrop = (targetDate: Date, hour: number = 12, e: React.DragEvent) => {
    e.preventDefault();
    setDragOverCellKey(null);

    if (user?.role === 'Admin') {
      showToast('error', 'Admins cannot reschedule posts. Admins can only delete/moderate posts.');
      return;
    }

    const draftId = e.dataTransfer.getData('text/plain') || draggedDraftId;
    if (!draftId) return;

    const targetDraft = drafts.find((d) => d.id === draftId);
    if (!targetDraft) return;

    if (!canUserScheduleDraft(targetDraft)) {
      showToast('error', 'Permission Denied! Editors can only reschedule their own posts.');
      return;
    }

    const newScheduleDate = new Date(targetDate);
    newScheduleDate.setHours(hour, 0, 0, 0);

    if (isPastDateTime(newScheduleDate)) {
      showToast('error', 'Cannot reschedule posts to a past date or time. Please select a future date/time slot.');
      return;
    }

    scheduleDraftDate(draftId, newScheduleDate.toISOString());
    showToast('success', `Rescheduled "${targetDraft.title}" to ${newScheduleDate.toLocaleDateString()} at ${newScheduleDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}!`);
    setDraggedDraftId(null);
  };

  // Month Grid Calculation
  const monthGridDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startingDayOfWeek = firstDayOfMonth.getDay();
    const totalDaysInMonth = lastDayOfMonth.getDate();

    const days: { date: Date; isCurrentMonth: boolean; key: string; isPast: boolean }[] = [];
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const prevD = new Date(year, month, -i);
      const pad = (n: number) => (n < 10 ? '0' + n : n);
      const key = `${prevD.getFullYear()}-${pad(prevD.getMonth() + 1)}-${pad(prevD.getDate())}`;
      const isPast = prevD.getTime() < startOfToday.getTime();
      days.push({ date: prevD, isCurrentMonth: false, key, isPast });
    }

    for (let day = 1; day <= totalDaysInMonth; day++) {
      const currD = new Date(year, month, day);
      const pad = (n: number) => (n < 10 ? '0' + n : n);
      const key = `${year}-${pad(month + 1)}-${pad(day)}`;
      const isPast = currD.getTime() < startOfToday.getTime();
      days.push({ date: currD, isCurrentMonth: true, key, isPast });
    }

    const remainingCells = (7 - (days.length % 7)) % 7;
    for (let day = 1; day <= remainingCells; day++) {
      const nextD = new Date(year, month + 1, day);
      const pad = (n: number) => (n < 10 ? '0' + n : n);
      const key = `${nextD.getFullYear()}-${pad(nextD.getMonth() + 1)}-${pad(nextD.getDate())}`;
      const isPast = nextD.getTime() < startOfToday.getTime();
      days.push({ date: nextD, isCurrentMonth: false, key, isPast });
    }

    return days;
  }, [currentDate]);

  // Week Grid Calculation
  const weekDays = useMemo(() => {
    const days: { date: Date; key: string; dayName: string; isPast: boolean }[] = [];
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      const pad = (n: number) => (n < 10 ? '0' + n : n);
      const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
      const isPast = d.getTime() < startOfToday.getTime();
      days.push({ date: d, key, dayName, isPast });
    }
    return days;
  }, [currentDate]);

  const hoursList = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

  return (
    <div className="calendar-page-container">
      {/* Toast Notification */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`}>
          {toast.type === 'error' ? <AlertCircle size={16} /> : <Sparkles size={16} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header Controls */}
      <div className="calendar-header-card">
        <div className="calendar-header-top">
          <div className="calendar-title-group">
            <div className="header-icon-box icon-editor">
              <CalendarIcon size={24} />
            </div>
            <div>
              <h2>Interactive Content Calendar</h2>
              <p className="subtitle">
                Schedule, manage, and drag-and-drop posts across <strong>Month</strong>, <strong>Week</strong>, and <strong>Day</strong> views.
              </p>
            </div>
          </div>

          <div className="calendar-actions-group">
            {permissions.canSchedulePosts ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleOpenScheduleModal(new Date())}
              >
                <Plus size={16} />
                <span>Schedule New Post</span>
              </button>
            ) : user?.role === 'Admin' ? (
              <span className="security-badge text-rose-400">
                <Lock size={14} /> Admin Mode: Moderation & Deletion Only
              </span>
            ) : (
              <span className="security-badge text-amber-400">
                <Lock size={14} /> Read-Only Calendar Mode
              </span>
            )}
          </div>
        </div>

        {/* Toolbar Row */}
        <div className="calendar-toolbar">
          <div className="nav-btn-group">
            <button type="button" className="btn-nav" onClick={handlePrev} title="Previous">
              <ChevronLeft size={18} />
            </button>
            <button type="button" className="btn-today" onClick={handleToday}>
              Today
            </button>
            <button type="button" className="btn-nav" onClick={handleNext} title="Next">
              <ChevronRight size={18} />
            </button>
            <h3 className="current-date-title">{headerTitle}</h3>
          </div>

          <div className="filter-and-view-group">
            <div className="filter-select-wrapper">
              <Filter size={14} className="text-muted" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="select-filter-sm"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-select-wrapper">
              <Tag size={14} className="text-muted" />
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="select-filter-sm"
              >
                <option value="All">All Statuses</option>
                <option value="draft">📝 Drafts</option>
                <option value="in_review">⏳ In Review</option>
                <option value="scheduled">📅 Scheduled</option>
                <option value="published">🚀 Published</option>
              </select>
            </div>

            <div className="view-mode-toggle">
              <button
                type="button"
                className={`view-btn ${viewMode === 'month' ? 'active' : ''}`}
                onClick={() => setViewMode('month')}
              >
                Month
              </button>
              <button
                type="button"
                className={`view-btn ${viewMode === 'week' ? 'active' : ''}`}
                onClick={() => setViewMode('week')}
              >
                Week
              </button>
              <button
                type="button"
                className={`view-btn ${viewMode === 'day' ? 'active' : ''}`}
                onClick={() => setViewMode('day')}
              >
                Day
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MONTH VIEW */}
      {viewMode === 'month' && (
        <div className="month-calendar-card">
          <div className="month-grid-header">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          <div className="month-grid">
            {monthGridDays.map((dayItem) => {
              const dayDrafts = draftsByDate[dayItem.key] || [];
              const isToday = dayItem.key === new Date().toISOString().split('T')[0];
              const isDragOver = dragOverCellKey === dayItem.key;

              return (
                <div
                  key={dayItem.key}
                  className={`month-cell ${!dayItem.isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today-cell' : ''} ${dayItem.isPast ? 'past-cell' : ''} ${isDragOver ? 'drag-over-cell' : ''}`}
                  onDragOver={(e) => handleDragOver(dayItem.key, e)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(dayItem.date, 12, e)}
                  onClick={() => handleOpenScheduleModal(dayItem.date)}
                >
                  <div className="cell-top-bar">
                    <span className={`day-number ${isToday ? 'today-number' : ''}`}>
                      {dayItem.date.getDate()}
                    </span>
                    {dayDrafts.length > 0 && (
                      <span className="count-badge-mini">{dayDrafts.length} posts</span>
                    )}
                  </div>

                  <div className="cell-events-list">
                    {dayDrafts.slice(0, 3).map((draft) => {
                      const isOwner = isOwnerOfDraft(draft);
                      const canEdit = canUserEditDraft(draft);

                      return (
                        <div
                          key={draft.id}
                          draggable={canEdit}
                          onDragStart={(e) => handleDragStart(draft, e)}
                          onClick={(e) => handleOpenDraftModal(draft, e)}
                          className={`event-chip status-${draft.status} ${canEdit ? 'draggable-event' : ''}`}
                        >
                          <div className="event-chip-header">
                            <span className="status-mini-icon">
                              {draft.status === 'published'
                                ? '🚀'
                                : draft.status === 'scheduled'
                                ? '📅'
                                : draft.status === 'in_review'
                                ? '⏳'
                                : '📝'}
                            </span>
                            <span className="event-title-text">{draft.title}</span>
                          </div>
                          <div className="event-chip-footer">
                            <span className="event-time">
                              {new Date(draft.scheduledAt || draft.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {isOwner && <span className="owner-dot" title="Your post" />}
                          </div>
                        </div>
                      );
                    })}

                    {dayDrafts.length > 3 && (
                      <span className="more-events-link">
                        +{dayDrafts.length - 3} more items
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {viewMode === 'week' && (
        <div className="week-calendar-card">
          <div className="week-header-row">
            <div className="time-header-col">Time</div>
            {weekDays.map((wd) => {
              const isToday = wd.key === new Date().toISOString().split('T')[0];
              return (
                <div key={wd.key} className={`week-day-col-header ${isToday ? 'today-col' : ''} ${wd.isPast ? 'text-dim' : ''}`}>
                  <span>{wd.dayName}</span>
                </div>
              );
            })}
          </div>

          <div className="week-grid-body">
            {hoursList.map((hour) => (
              <div key={hour} className="week-time-row">
                <div className="time-cell">{hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}</div>
                {weekDays.map((wd) => {
                  const cellKey = `${wd.key}_h${hour}`;
                  const dayDrafts = draftsByDate[wd.key] || [];
                  const slotDrafts = dayDrafts.filter((d) => {
                    const h = new Date(d.scheduledAt || d.updatedAt).getHours();
                    return h === hour;
                  });
                  const isDragOver = dragOverCellKey === cellKey;

                  return (
                    <div
                      key={cellKey}
                      className={`week-slot-cell ${wd.isPast ? 'past-cell' : ''} ${isDragOver ? 'drag-over-cell' : ''}`}
                      onDragOver={(e) => handleDragOver(cellKey, e)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(wd.date, hour, e)}
                      onClick={() => handleOpenScheduleModal(wd.date, hour)}
                    >
                      {slotDrafts.map((draft) => {
                        const canEdit = canUserEditDraft(draft);
                        return (
                          <div
                            key={draft.id}
                            draggable={canEdit}
                            onDragStart={(e) => handleDragStart(draft, e)}
                            onClick={(e) => handleOpenDraftModal(draft, e)}
                            className={`event-chip slot-event status-${draft.status}`}
                          >
                            <span className="event-title-text">{draft.title}</span>
                            <span className="category-mini">{draft.category}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DAY VIEW */}
      {viewMode === 'day' && (
        <div className="day-calendar-card">
          <div className="day-header-banner">
            <h3>{currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h3>
            <span className="day-post-count">
              {(draftsByDate[currentDate.toISOString().split('T')[0]] || []).length} Scheduled Posts
            </span>
          </div>

          <div className="day-grid-body">
            {hoursList.map((hour) => {
              const dayKey = currentDate.toISOString().split('T')[0];
              const cellKey = `${dayKey}_day_h${hour}`;
              const dayDrafts = draftsByDate[dayKey] || [];
              const slotDrafts = dayDrafts.filter((d) => {
                const h = new Date(d.scheduledAt || d.updatedAt).getHours();
                return h === hour;
              });
              const isDragOver = dragOverCellKey === cellKey;

              const slotDate = new Date(currentDate);
              slotDate.setHours(hour, 0, 0, 0);
              const isPastSlot = isPastDateTime(slotDate);

              return (
                <div
                  key={cellKey}
                  className={`day-time-row ${isPastSlot ? 'past-cell' : ''} ${isDragOver ? 'drag-over-cell' : ''}`}
                  onDragOver={(e) => handleDragOver(cellKey, e)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(currentDate, hour, e)}
                  onClick={() => handleOpenScheduleModal(currentDate, hour)}
                >
                  <div className="day-time-label">
                    {hour > 12 ? `${hour - 12}:00 PM` : hour === 12 ? '12:00 PM' : `${hour}:00 AM`}
                  </div>

                  <div className="day-events-container">
                    {slotDrafts.length === 0 ? (
                      <span className="empty-slot-hint">
                        {isPastSlot
                          ? '🔒 Past time slot (scheduling disabled)'
                          : user?.role === 'Admin'
                          ? '🔒 Admin mode: post creation disabled'
                          : '+ Click or drop to schedule post'}
                      </span>
                    ) : (
                      slotDrafts.map((draft) => {
                        const canEdit = canUserEditDraft(draft);
                        return (
                          <div
                            key={draft.id}
                            draggable={canEdit}
                            onDragStart={(e) => handleDragStart(draft, e)}
                            onClick={(e) => handleOpenDraftModal(draft, e)}
                            className={`day-event-card status-${draft.status}`}
                          >
                            <div className="day-event-top">
                              <div className="day-event-title-row">
                                <strong>{draft.title}</strong>
                                <span className={`status-badge status-${draft.status}`}>
                                  {draft.status}
                                </span>
                              </div>
                              <span className="category-tag">{draft.category}</span>
                            </div>

                            <p className="day-event-excerpt">{draft.content}</p>

                            <div className="day-event-meta">
                              <span>By {draft.authorName} ({draft.authorRole})</span>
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
              );
            })}
          </div>
        </div>
      )}

      {/* QUICK EVENT INSPECTOR / MODERATION MODAL */}
      {(activeModalDraft || quickScheduleDate) && (
        <div className="modal-backdrop" onClick={() => { setActiveModalDraft(null); setQuickScheduleDate(null); }}>
          <div className="modal-content calendar-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <Clock className="text-accent" size={22} />
                <div>
                  <h3>
                    {user?.role === 'Admin'
                      ? 'Event Moderation & Details (Admin)'
                      : activeModalDraft
                      ? 'Edit Scheduled Event'
                      : 'Quick Schedule New Post'}
                  </h3>
                  <p className="subtitle">
                    {user?.role === 'Admin'
                      ? 'Admins can inspect post details and delete posts'
                      : 'Set post details, publishing target, and scheduled date/time'}
                  </p>
                </div>
              </div>
              <button type="button" className="close-btn" onClick={() => { setActiveModalDraft(null); setQuickScheduleDate(null); }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveModalForm} className="modal-body">
              {user?.role === 'Admin' && (
                <div className="alert-box alert-error mb-2">
                  <AlertCircle size={16} />
                  <span>Admins cannot edit or schedule posts. You can moderate or delete this event below.</span>
                </div>
              )}

              <div className="form-group">
                <label>Post Title</label>
                <input
                  type="text"
                  placeholder="e.g. Q3 Launch Announcement & Product Demo"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  disabled={user?.role === 'Admin'}
                  required
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <div className="flex-between">
                  <label>Scheduled Publication Date & Time</label>
                  <span className="text-xs text-amber-400 font-semibold">
                    🔒 Past dates/times disabled
                  </span>
                </div>
                <input
                  type="datetime-local"
                  value={formDateTime}
                  onChange={(e) => setFormDateTime(e.target.value)}
                  min={getMinDateTimeLocal()}
                  disabled={user?.role === 'Admin'}
                  required
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Content Summary / Body</label>
                <textarea
                  placeholder="Write post message content..."
                  value={formContent}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={user?.role === 'Admin'}
                  rows={4}
                  required
                  className="textarea-field"
                />
              </div>

              <div className="form-row-2col">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={user?.role === 'Admin'}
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
                  <label>Post Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setStatus(e.target.value as DraftStatus)}
                    disabled={user?.role === 'Admin'}
                    className="select-field"
                  >
                    <option value="draft">📝 Draft</option>
                    <option value="in_review">⏳ In Review</option>
                    <option value="scheduled">📅 Scheduled</option>
                    <option value="published">🚀 Published</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Target Channels</label>
                <div className="platform-chips-group">
                  {AVAILABLE_PLATFORMS.map((p) => {
                    const isSelected = formPlatforms.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        className={`platform-chip ${isSelected ? 'selected' : ''}`}
                        disabled={user?.role === 'Admin'}
                        onClick={() => {
                          if (user?.role === 'Admin') return;
                          setPlatforms((prev) =>
                            prev.includes(p) ? prev.filter((i) => i !== p) : [...prev, p]
                          );
                        }}
                      >
                        <Share2 size={12} />
                        <span>{p}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-actions-row flex-between">
                <div>
                  {activeModalDraft && user?.role === 'Admin' && (
                    <button type="button" className="btn btn-sm btn-danger" onClick={handleDeleteFromModal}>
                      <Trash2 size={14} /> Delete Event (Admin Privileges)
                    </button>
                  )}
                </div>

                <div className="flex-gap">
                  <button type="button" className="btn btn-outline" onClick={() => { setActiveModalDraft(null); setQuickScheduleDate(null); }}>
                    {user?.role === 'Admin' ? 'Close' : 'Cancel'}
                  </button>
                  {user?.role !== 'Admin' && (
                    <button type="submit" className="btn btn-primary">
                      <CheckCircle size={16} />
                      <span>{activeModalDraft ? 'Update Event' : 'Schedule Event'}</span>
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
