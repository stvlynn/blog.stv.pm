import type { MessageKey } from '@shared/i18n';

export const topicSlugs = [
  'agent-engineering',
  'ai-product',
  'ai-market',
  'ai-tools',
  'models',
  'dev-practice',
  'web-infra',
  'self-hosting',
  'math-modeling',
  'learning',
  'career',
  'life',
  'travel',
  'finance',
  'gadgets',
  'culture',
] as const;

export type Topic = (typeof topicSlugs)[number];

export const topicMessage = (topic: Topic) => `topic.${topic}` as MessageKey;

export const topicPath = (topic: Topic) => `/topics/${topic}/`;
