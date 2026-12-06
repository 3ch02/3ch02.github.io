import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Content collections.
 * Drop a Markdown/MDX file in the matching folder under src/content/ and the
 * site picks it up automatically (listing, detail page, tags, categories).
 * Files whose name starts with "_" are ignored.
 */

const pattern = '**/[^_]*.{md,mdx}';

export const WRITEUP_CATEGORIES = [
  'Forensics',
  'Cryptography',
  'Web',
  'Reverse Engineering',
  'Steganography',
  'OSINT',
  'Pwn',
  'Misc',
  'Boot2Root',
  'Mobile',
  'Network',
  'Cloud',
  'Hardware',
  'IoT',
  'ICS',
  'AI',
  'CTI',
] as const;

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Insane'] as const;

const tags = z
  .array(z.string())
  .default([])
  .transform((list) => list.map((t) => t.trim().toLowerCase().replace(/\s+/g, '-')));

const writeups = defineCollection({
  loader: glob({ pattern, base: './src/content/writeups' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(WRITEUP_CATEGORIES),
    /** Leave out when the challenge has no official difficulty */
    difficulty: z.enum(DIFFICULTIES).optional(),
    ctf: z.string(),
    /** Optional link to a competition in src/content/ctf (file name without extension) */
    competition: reference('ctf').optional(),
    date: z.coerce.date(),
    tags,
    summary: z.string().optional(),
    points: z.number().optional(),
    /** Highlighted in "Featured" sections (static replacement for "popular") */
    featured: z.boolean().default(false),
    /** Language of the article body */
    lang: z.enum(['en', 'fr']).default('en'),
    /** Drafts are visible with `npm run dev` only, never in the production build */
    draft: z.boolean().default(false),
    /** Set by scripts/import-obsidian.py — imported files are regenerated on each import */
    imported: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern, base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      status: z.enum(['in-progress', 'completed', 'planned', 'archived']),
      date: z.coerce.date(),
      tags,
      stack: z.array(z.string()).default([]),
      repo: z.url().optional(),
      demo: z.url().optional(),
      /** Screenshot or diagram shown on the card and at the top of the project page. Optional. */
      cover: image().optional(),
      /** Alt text for `cover` (defaults to the project title) */
      coverAlt: z.string().optional(),
      featured: z.boolean().default(false),
      /** Lower comes first */
      order: z.number().default(100),
      draft: z.boolean().default(false),
    }),
});

const stage = z.object({
  /** e.g. "Qualification stage", "Final", "Final ranking" */
  name: z.string(),
  status: z.enum(['completed', 'ongoing', 'upcoming']),
  rank: z.number().int().positive().optional(),
  /** Number of teams, if known */
  outOf: z.number().int().positive().optional(),
  score: z.number().optional(),
  date: z.coerce.date().optional(),
  note: z.string().optional(),
});

/** A track of a competition's format (e.g. Defense, Jeopardy, Code Review). */
const discipline = z.object({
  name: z.string(),
  /** Icon key from src/components/Icon.astro */
  icon: z.string().optional(),
  summary: z.string(),
  /** What the track asked participants to do */
  tasks: z.array(z.string()).default([]),
  /** Skills or categories involved, shown as chips */
  skills: z.array(z.string()).default([]),
});

const ctf = defineCollection({
  loader: glob({ pattern, base: './src/content/ctf' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      year: z.number().int(),
      /** Optional exact date — leave it out rather than guessing */
      date: z.coerce.date().optional(),
      /** Handle used during this competition (omit if unsure) */
      handle: z.string().optional(),
      /** The team represented. Omit for an individual (solo) competition. */
      team: z.string().optional(),
      role: z.string().optional(),
      format: z.string().optional(),
      organizer: z.string().optional(),
      url: z.url().optional(),
      categories: z.array(z.string()).default([]),
      /** Ordered stages. The last completed stage is the "current" result. */
      stages: z.array(stage).min(1),
      /** Cover photo shown on the Achievements card, before clicking through. Optional. */
      cover: image().optional(),
      /** Pinned first on the home page (otherwise the most recent competitions are shown) */
      featured: z.boolean().default(false),
      /** Title earned, e.g. "National Champions". Set it and the competition gets the spotlight presentation. */
      honor: z.string().optional(),
      /** Where the competition (or its final) took place */
      location: z.string().optional(),
      /** Tracks of the competition format, shown on the competition page */
      disciplines: z.array(discipline).default([]),
      /** Overrides for the competition page's <title> (used as-is) and meta description */
      seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
      draft: z.boolean().default(false),
    }),
});

const achievements = defineCollection({
  loader: glob({ pattern, base: './src/content/achievements' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      year: z.number().int(),
      date: z.coerce.date().optional(),
      /**
       * If set, placement / team / stage status are read from the CTF entry,
       * so results only need to be updated in one place.
       */
      competition: reference('ctf').optional(),
      /** Used when there is no linked competition */
      headline: z.string().optional(),
      medal: z.enum(['gold', 'silver', 'bronze', 'none']).default('none'),
      /** Cover photo for this achievement. Falls back to the linked competition's `cover` if unset. */
      cover: image().optional(),
      draft: z.boolean().default(false),
    }),
});

const certifications = defineCollection({
  loader: glob({ pattern, base: './src/content/certifications' }),
  schema: z.object({
    title: z.string(),
    issuer: z.string(),
    /**
     * certification = exam passed and credential issued.
     * training      = course / program followed (NOT a certification).
     */
    kind: z.enum(['certification', 'training']),
    status: z.enum(['obtained', 'completed', 'in-progress', 'planned']),
    date: z.coerce.date().optional(),
    credentialUrl: z.url().optional(),
    credentialId: z.string().optional(),
    /** Expiry date for credentials that expire */
    expires: z.coerce.date().optional(),
    skills: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }).refine((c) => (c.kind === 'certification' ? c.status !== 'completed' : c.status !== 'obtained'), {
    message:
      'A certification is "obtained" (not "completed"); a training is "completed" and can never be "obtained".',
    path: ['status'],
  }),
});

/**
 * French versions of projects, competitions and achievements:
 *   src/content/translations/fr/<collection>/<same file name>.md
 * Only the text is translated here (frontmatter fields below + the Markdown body).
 * Facts — ranks, scores, dates, status, links — always come from the original entry,
 * so they are never duplicated. A missing translation falls back to English.
 */
const translations = defineCollection({
  loader: glob({ pattern, base: './src/content/translations' }),
  schema: z.object({
    title: z.string().optional(),
    /** Competition name (ctf entries use `name` rather than `title`) */
    name: z.string().optional(),
    summary: z.string().optional(),
    format: z.string().optional(),
    role: z.string().optional(),
    headline: z.string().optional(),
    /** Same order as the original `stages` */
    stages: z.array(z.object({ name: z.string().optional(), note: z.string().optional() })).optional(),
    honor: z.string().optional(),
    location: z.string().optional(),
    /** Same order as the original `disciplines` */
    disciplines: z
      .array(
        z.object({
          name: z.string().optional(),
          summary: z.string().optional(),
          tasks: z.array(z.string()).optional(),
          skills: z.array(z.string()).optional(),
        }),
      )
      .optional(),
    seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
  }),
});

export const collections = { writeups, projects, ctf, achievements, certifications, translations };
