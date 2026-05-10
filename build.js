#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'articles.json'), 'utf8'));
const outDir = path.join(ROOT, 'feeds');
fs.mkdirSync(outDir, { recursive: true });

const baseUrl = (process.env.DEMO_FEED_BASE_URL || data.baseUrl || 'https://beyondgitcom.github.io/roofeed-demo-feed').replace(/\/$/, '');

function xmlEscape(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rfc822(iso) {
  return new Date(iso).toUTCString();
}

const itemsByOutlet = {};
for (const item of data.items) {
  (itemsByOutlet[item.outlet] ||= []).push(item);
}

for (const [slug, outlet] of Object.entries(data.outlets)) {
  const items = (itemsByOutlet[slug] || []).sort(
    (a, b) => new Date(b.pubDate) - new Date(a.pubDate)
  );

  const lastBuild = items[0] ? rfc822(items[0].pubDate) : new Date().toUTCString();
  const channelLink = `${baseUrl}/${slug}/`;
  const feedUrl = `${baseUrl}/feeds/${slug}.xml`;

  const itemsXml = items
    .map((it) => {
      const articleUrl = `${channelLink}${it.guid}`;
      const imageUrl = it.image ? `${baseUrl}/${it.image}` : null;
      const bodyHtml = it.body
        .split('\n\n')
        .map((p) => `<p>${xmlEscape(p)}</p>`)
        .join('\n');
      const fullHtml = imageUrl
        ? `<p><img src="${xmlEscape(imageUrl)}" alt="${xmlEscape(it.title)}" /></p>\n${bodyHtml}`
        : bodyHtml;

      const lines = [
        '    <item>',
        `      <title>${xmlEscape(it.title)}</title>`,
        `      <link>${xmlEscape(articleUrl)}</link>`,
        `      <guid isPermaLink="false">${xmlEscape(`${slug}-${it.guid}`)}</guid>`,
        `      <pubDate>${rfc822(it.pubDate)}</pubDate>`,
      ];
      if (it.author) lines.push(`      <dc:creator>${xmlEscape(it.author)}</dc:creator>`);
      lines.push(`      <description>${xmlEscape(it.summary)}</description>`);
      lines.push(`      <content:encoded><![CDATA[${fullHtml}]]></content:encoded>`);
      if (imageUrl) {
        lines.push(`      <media:content url="${xmlEscape(imageUrl)}" medium="image" />`);
        lines.push(`      <enclosure url="${xmlEscape(imageUrl)}" type="image/jpeg" length="0" />`);
      }
      lines.push('    </item>');
      return lines.join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${xmlEscape(outlet.name)}</title>
    <link>${xmlEscape(channelLink)}</link>
    <atom:link href="${xmlEscape(feedUrl)}" rel="self" type="application/rss+xml" />
    <description>${xmlEscape(outlet.description)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${itemsXml}
  </channel>
</rss>
`;

  fs.writeFileSync(path.join(outDir, `${slug}.xml`), xml);
  console.log(`wrote feeds/${slug}.xml (${items.length} items)`);
}
