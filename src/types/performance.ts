export interface BenchmarkResult {
  unoptimizedTimeMs: number;
  optimizedTimeMs: number;
  itemCount: number;
  renderCount: number;
  savedTimeMs: number;
  memoryUsageMB?: number;
}

export interface PerformanceLogEntry {
  id: number;
  timestamp: string;
  action: string;
  renderTimeMs: number;
  optimization: 'useMemo' | 'useCallback' | 'Virtualization' | 'Unoptimized';
  status: 'optimal' | 'warning' | 'slow';
}
