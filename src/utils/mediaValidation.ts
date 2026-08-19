import type { MediaItem } from '../types/draft';

export interface PlatformLimitConfig {
  max: number;
  label: string;
  allowedMedia: ('image' | 'video')[];
  maxMediaCount: number;
}

export const PLATFORM_CHAR_LIMITS: Record<string, PlatformLimitConfig> = {
  Facebook: {
    max: 5000,
    label: 'Facebook (5,000 chars)',
    allowedMedia: ['image', 'video'],
    maxMediaCount: 10,
  },
  'Twitter (X)': {
    max: 280,
    label: 'Twitter / X (280 chars)',
    allowedMedia: ['image', 'video'],
    maxMediaCount: 4,
  },
  LinkedIn: {
    max: 3000,
    label: 'LinkedIn (3,000 chars)',
    allowedMedia: ['image', 'video'],
    maxMediaCount: 9,
  },
  Instagram: {
    max: 2200,
    label: 'Instagram (2,200 chars)',
    allowedMedia: ['image', 'video'],
    maxMediaCount: 10,
  },
  Medium: {
    max: 10000,
    label: 'Medium (10,000 chars)',
    allowedMedia: ['image', 'video'],
    maxMediaCount: 20,
  },
  'Dev.to': {
    max: 8000,
    label: 'Dev.to (8,000 chars)',
    allowedMedia: ['image'],
    maxMediaCount: 8,
  },
};

export interface ValidationFeedback {
  platform: string;
  type: 'error' | 'warning' | 'info';
  message: string;
}

export const validatePlatformMedia = (
  selectedPlatforms: string[],
  mediaItems: MediaItem[] = [],
  content: string = ''
): ValidationFeedback[] => {
  const feedbacks: ValidationFeedback[] = [];

  selectedPlatforms.forEach((platform) => {
    const config = PLATFORM_CHAR_LIMITS[platform];
    if (!config) return;

    // Character length validation
    if (content.length > config.max) {
      feedbacks.push({
        platform,
        type: 'error',
        message: `${platform} content exceeds limit (${content.length}/${config.max} chars).`,
      });
    }

    // Media count validation
    if (mediaItems.length > config.maxMediaCount) {
      feedbacks.push({
        platform,
        type: 'error',
        message: `${platform} allows max ${config.maxMediaCount} files (attached: ${mediaItems.length}).`,
      });
    }

    // Media type validation
    const unsupportedMedia = mediaItems.filter((m) => !config.allowedMedia.includes(m.type));
    if (unsupportedMedia.length > 0) {
      feedbacks.push({
        platform,
        type: 'error',
        message: `${platform} does not support ${unsupportedMedia.map((m) => m.type).join(', ')} attachments.`,
      });
    }
  });

  return feedbacks;
};
