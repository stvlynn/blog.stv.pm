import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { topicSlugs } from '@entities/topic';
import { locales } from '@shared/i18n';

const localized = z.object(Object.fromEntries(locales.map((locale) => [locale, z.string()])) as Record<(typeof locales)[number], z.ZodString>);

const posts = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: '../../content/posts',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: localized,
      summary: localized,
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
      topics: z.array(z.enum(topicSlugs)).min(1),
      icon: z.string().optional(),
      cover: image(),
      lang: z.enum(locales),
      notion: z.string().optional(),
      draft: z.boolean().default(false),
      /** The body was polished with AI; the post then ends with a note saying so. */
      aiAssisted: z.boolean().default(false),
      /** Names, identifying details or circumstances were changed; the closing note says so. */
      detailsAltered: z.boolean().default(false),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: '../../content/pages' }),
  schema: z.object({
    title: localized,
    summary: localized,
    order: z.number(),
    lang: z.enum(locales),
    notion: z.string().optional(),
  }),
});

export const collections = { posts, pages };
