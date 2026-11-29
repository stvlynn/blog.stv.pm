import type { MessageKey } from '@shared/i18n';

export const topicSlugs = [
  'ai-product',
  'agent-engineering',
  'ai-market',
  'career',
  'dev-practice',
  'models',
  'web-infra',
  'life',
  'travel',
  'gadgets',
  'finance',
  'learning',
  'ai-tools',
  'self-hosting',
  'math-modeling',
  'culture',
] as const;

export type Topic = (typeof topicSlugs)[number];

export const topicMessage = (topic: Topic) => `topic.${topic}` as MessageKey;

export const topicPath = (topic: Topic) => `/topics/${topic}/`;
