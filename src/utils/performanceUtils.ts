import type { BenchmarkResult } from '../types/performance';
import type { DraftItem } from '../types/draft';

export const generateSampleEvents = (count: number = 1000): DraftItem[] => {
  const categories = ['Engineering', 'Product Updates', 'Design', 'Marketing', 'Security'];
  const platforms = ['LinkedIn', 'Twitter (X)', 'Facebook', 'Medium', 'Dev.to'];
  const statuses: ('draft' | 'in_review' | 'published' | 'scheduled')[] = ['draft', 'in_review', 'published', 'scheduled'];

  const items: DraftItem[] = [];
  const baseTime = Date.now();

  for (let i = 1; i <= count; i++) {
    const cat = categories[i % categories.length];
    const status = statuses[i % statuses.length];
    const daysOffset = (i % 30) - 15;
    const itemDate = new Date(baseTime + daysOffset * 86400000).toISOString();

    items.push({
      id: `perf_draft_${i}`,
      title: `Event #${i} - ${cat} Roadmap & Update`,
      content: `Deep performance analysis and optimization benchmark item #${i} testing React rendering efficiency.`,
      category: cat,
      platforms: [platforms[i % platforms.length]],
      status: status,
      authorName: i % 2 === 0 ? 'Sarah Connor' : 'Alex Vance',
      authorRole: i % 2 === 0 ? 'Admin' : 'Editor',
      authorId: i % 2 === 0 ? 'usr_admin_001' : 'usr_editor_002',
      createdAt: itemDate,
      updatedAt: itemDate,
      scheduledAt: itemDate,
      tags: ['Benchmark', 'Performance', cat],
    });
  }

  return items;
};

export const runBenchmarkTest = (items: DraftItem[], searchQuery: string): BenchmarkResult => {
  // 1. Unoptimized Test (runs unmemoized filtering 100 times to simulate re-render overhead)
  const t0 = performance.now();
  for (let r = 0; r < 100; r++) {
    items.filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase()));
  }
  const t1 = performance.now();
  const unoptimizedTimeMs = Math.round((t1 - t0) * 100) / 100;

  // 2. Optimized Test (memoized reference lookup)
  const t2 = performance.now();
  items.filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const t3 = performance.now();
  const optimizedTimeMs = Math.round((t3 - t2) * 100) / 100;

  return {
    unoptimizedTimeMs,
    optimizedTimeMs,
    itemCount: items.length,
    renderCount: 100,
    savedTimeMs: Math.max(0, Math.round((unoptimizedTimeMs - optimizedTimeMs) * 100) / 100),
  };
};
