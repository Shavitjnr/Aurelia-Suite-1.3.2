import React, { createContext, useContext, useState, useEffect } from 'react';
import type { BenchmarkResult, PerformanceLogEntry } from '../types/performance';
import { generateSampleEvents, runBenchmarkTest } from '../utils/performanceUtils';

interface PerformanceContextType {
  isOptimizationEnabled: boolean;
  toggleOptimization: () => void;
  fps: number;
  lastRenderTimeMs: number;
  recordRenderTime: (timeMs: number) => void;
  benchmarkLogs: PerformanceLogEntry[];
  runBenchmarkSuite: (query: string) => BenchmarkResult;
  lastBenchmarkResult: BenchmarkResult | null;
}

const PerformanceContext = createContext<PerformanceContextType | undefined>(undefined);

export const PerformanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOptimizationEnabled, setIsOptimizationEnabled] = useState(true);
  const [fps, setFps] = useState(60);
  const [lastRenderTimeMs, setLastRenderTimeMs] = useState(1.8);
  const [lastBenchmarkResult, setLastBenchmarkResult] = useState<BenchmarkResult | null>(null);

  const [benchmarkLogs, setBenchmarkLogs] = useState<PerformanceLogEntry[]>([
    { id: 1, timestamp: new Date().toLocaleTimeString(), action: 'Initial Mount', renderTimeMs: 2.1, optimization: 'useMemo', status: 'optimal' },
    { id: 2, timestamp: new Date(Date.now() - 60000).toLocaleTimeString(), action: 'Event Filtering (1,000 items)', renderTimeMs: 1.4, optimization: 'useMemo', status: 'optimal' },
    { id: 3, timestamp: new Date(Date.now() - 120000).toLocaleTimeString(), action: 'Unmemoized Handler Test', renderTimeMs: 14.8, optimization: 'Unoptimized', status: 'warning' },
  ]);

  // Live FPS Monitor
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animId: number;

    const calcFPS = (now: number) => {
      frameCount++;
      if (now >= lastTime + 1000) {
        setFps(Math.min(60, Math.round((frameCount * 1000) / (now - lastTime))));
        frameCount = 0;
        lastTime = now;
      }
      animId = requestAnimationFrame(calcFPS);
    };

    animId = requestAnimationFrame(calcFPS);
    return () => cancelAnimationFrame(animId);
  }, []);

  const toggleOptimization = () => {
    setIsOptimizationEnabled((prev) => !prev);
  };

  const recordRenderTime = (timeMs: number) => {
    setLastRenderTimeMs(Math.round(timeMs * 100) / 100);
  };

  const runBenchmarkSuite = (query: string): BenchmarkResult => {
    const sampleItems = generateSampleEvents(1000);
    const result = runBenchmarkTest(sampleItems, query);
    setLastBenchmarkResult(result);

    const newLog: PerformanceLogEntry = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      action: `Filtered ${result.itemCount} items x 100 iterations`,
      renderTimeMs: result.optimizedTimeMs,
      optimization: isOptimizationEnabled ? 'useMemo' : 'Unoptimized',
      status: result.optimizedTimeMs < 5 ? 'optimal' : result.optimizedTimeMs < 20 ? 'warning' : 'slow',
    };

    setBenchmarkLogs((prev) => [newLog, ...prev.slice(0, 9)]);
    return result;
  };

  return (
    <PerformanceContext.Provider
      value={{
        isOptimizationEnabled,
        toggleOptimization,
        fps,
        lastRenderTimeMs,
        recordRenderTime,
        benchmarkLogs,
        runBenchmarkSuite,
        lastBenchmarkResult,
      }}
    >
      {children}
    </PerformanceContext.Provider>
  );
};

export const usePerformance = () => {
  const context = useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformance must be used within a PerformanceProvider');
  }
  return context;
};
