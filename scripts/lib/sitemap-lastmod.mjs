import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';

const CONTENT_ROUTES = [
  {
    directory: 'routine-actions',
    route: ({ id }) => `/routine/actions/${id}/`,
  },
  {
    directory: 'manual-forms',
    route: ({ id }) => `/classics/chaoxian-shifa/${id.replace(/^form-\d+-/, '')}/`,
  },
  {
    directory: 'techniques',
    route: ({ data }) => data.category === 'core-technique' ? `/techniques/${data.key}/` : undefined,
  },
  {
    directory: 'routine-sections',
    route: ({ data }) => `/routine/section-${data.sectionNumber}/`,
  },
  {
    directory: 'verses',
    route: ({ id }) => `/koujue/${id}/`,
  },
  {
    directory: 'people',
    route: ({ id }) => `/person/${id}/`,
  },
];

function maxDate(dates) {
  return dates.filter(Boolean).sort().at(-1);
}

async function readContentEntries(contentRoot, collection) {
  const directory = path.join(contentRoot, collection.directory);
  const files = (await readdir(directory)).filter((file) => /\.(?:json|md|mdx)$/.test(file));

  return Promise.all(files.map(async (file) => {
    const source = await readFile(path.join(directory, file), 'utf8');
    const data = file.endsWith('.json') ? JSON.parse(source) : matter(source).data;
    const id = file.replace(/\.(?:json|md|mdx)$/, '');
    return { id, data, route: collection.route({ id, data }) };
  }));
}

export async function sitemapLastmodMap(projectRoot = process.cwd()) {
  const contentRoot = path.join(projectRoot, 'src', 'content');
  const entriesByCollection = new Map();
  const lastmodByPath = new Map();

  for (const collection of CONTENT_ROUTES) {
    const entries = await readContentEntries(contentRoot, collection);
    entriesByCollection.set(collection.directory, entries);
    for (const entry of entries) {
      if (entry.route && entry.data.updatedAt) lastmodByPath.set(entry.route, entry.data.updatedAt);
    }
  }

  const datesFor = (collection) => entriesByCollection.get(collection)?.map((entry) => entry.data.updatedAt) ?? [];
  const techniques = maxDate(datesFor('techniques'));
  const routine = maxDate([...datesFor('routine-sections'), ...datesFor('routine-actions')]);
  const verses = maxDate(datesFor('verses'));
  const classics = maxDate(datesFor('manual-forms'));
  const people = maxDate(datesFor('people'));
  const latest = maxDate([techniques, routine, verses, classics, people]);

  const aggregatePages = {
    '/': latest,
    '/learn/': techniques,
    '/techniques/': techniques,
    '/routine/': routine,
    '/practice/full-routine/': routine,
    '/koujue/': verses,
    '/classics/chaoxian-shifa/': classics,
    '/sources/': maxDate([people, latest]),
  };

  for (const [route, updatedAt] of Object.entries(aggregatePages)) {
    if (updatedAt) lastmodByPath.set(route, updatedAt);
  }

  return lastmodByPath;
}
