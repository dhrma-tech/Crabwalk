// Redesign §5: photo candidates for our places from Wikimedia Commons. For each place with a location, ask Commons
// for files taken within 1 km (geosearch) and files matching the place name, keep only licences we may use
// (CC0, public domain, CC BY, CC BY-SA) and write a review sheet. Nothing is uploaded or shown: the team marks the
// rows to keep, and only approved photos go live, with their credit (CLAUDE.md §2: real photos of the place only,
// no stock). Read-only on the database. Usage: node photos/run.ts [--live] [--limit 50]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA, db, logger, target } from '../lib/common.ts';

const log = logger('photos');
const API = 'https://commons.wikimedia.org/w/api.php';
// Commons asks automated clients to identify themselves; a generic name, no personal details.
const UA = 'CrabwalkPhotoReview/1.0 (open-source travel guide; review script)';
const OK = /^(cc0|public domain|pd|cc by(-sa)? \d(\.\d)?)/i;
const limitArg = process.argv.indexOf('--limit');
const LIMIT = limitArg > 0 ? Number(process.argv[limitArg + 1]) : 500;

type Candidate = { title: string; thumb: string; width: number; height: number; licence: string; author: string; how: 'near' | 'name' };

async function api(params: Record<string, string>) {
	const url = `${API}?${new URLSearchParams({ action: 'query', format: 'json', ...params })}`;
	for (let attempt = 0; attempt < 3; attempt++) {
		const res = await fetch(url, { headers: { 'User-Agent': UA } });
		if (res.status === 429) {
			await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
			continue;
		}
		if (!res.ok) throw new Error(`Commons ${res.status}`);
		return (await res.json()) as { query?: { pages?: Record<string, Page> } };
	}
	throw new Error('Commons kept answering 429');
}
type Page = {
	title: string;
	imageinfo?: { thumburl: string; width: number; height: number; extmetadata?: Record<string, { value: string }> }[];
};
const info = { prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '640', iiextmetadatafilter: 'LicenseShortName|Artist' };
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function pick(pages: Record<string, Page> | undefined, how: Candidate['how']): Candidate[] {
	return Object.values(pages ?? {}).flatMap((p) => {
		const i = p.imageinfo?.[0];
		const licence = strip(i?.extmetadata?.LicenseShortName?.value);
		if (!i || !OK.test(licence) || !/\.(jpe?g|png|webp)$/i.test(p.title)) return [];
		if (Math.min(i.width, i.height) < 800) return []; // too small for a 4:3 hero
		return [{ title: p.title, thumb: i.thumburl, width: i.width, height: i.height, licence, author: strip(i.extmetadata?.Artist?.value), how }];
	});
}

const client = await db();
const { rows } = await client.query<{ slug: string; name: string; lon: number; lat: number }>(
	`select p.slug, coalesce(t.name, p.slug) as name,
	        extensions.st_x(p.location::extensions.geometry) as lon, extensions.st_y(p.location::extensions.geometry) as lat
	   from public.places p
	   left join public.place_translations t on t.place_id = p.id and t.lang = 'en'
	  where p.location is not null and p.slug not like 'e2e-%'
	  order by p.slug limit $1`,
	[LIMIT]
);
await client.end();
log(`${rows.length} places (${target()})`);

const out: string[] = ['slug,place,how,file,thumbnail,author,licence,source,keep'];
const csv = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
for (const r of rows) {
	const near = await api({ generator: 'geosearch', ggscoord: `${r.lat}|${r.lon}`, ggsradius: '1000', ggslimit: '12', ggsnamespace: '6', ...info });
	const named = await api({ generator: 'search', gsrsearch: `${r.name} Ratnagiri`, gsrnamespace: '6', gsrlimit: '8', ...info });
	const seen = new Set<string>();
	const found = [...pick(near.query?.pages, 'near'), ...pick(named.query?.pages, 'name')].filter((c) => !seen.has(c.title) && seen.add(c.title));
	for (const c of found)
		out.push(
			[r.slug, r.name, c.how, c.title, c.thumb, c.author, c.licence, `https://commons.wikimedia.org/wiki/${encodeURIComponent(c.title.replace(/ /g, '_'))}`, '']
				.map(csv)
				.join(',')
		);
	log(`${r.slug}: ${found.length} candidates`);
	await new Promise((res) => setTimeout(res, 300)); // be gentle with the API
}

const dir = join(DATA, 'photos');
mkdirSync(dir, { recursive: true });
const file = join(dir, `review-${target()}.csv`);
writeFileSync(file, '﻿' + out.join('\n'));
log(`wrote ${out.length - 1} candidates → ${file}. Mark keep=yes, then import the approved rows.`);
