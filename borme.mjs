#!/usr/bin/env node
// Count the new companies published in one issue of the Spanish companies gazette (BORME).
// Usage: node borme.mjs YYYYMMDD [--csv]      Needs Node 18 or newer. No dependencies.

const [day, format] = process.argv.slice(2);
if (!/^\d{8}$/.test(day ?? '') || (format && format !== '--csv')) {
    console.error('Usage: node borme.mjs YYYYMMDD [--csv]');
    process.exit(2);
}

async function get(url, accept) {
    for (let attempt = 1; ; attempt++) {
        const res = await fetch(url, { headers: { accept } });
        if (res.ok || res.status === 404) return res;
        if (attempt === 4) throw new Error(`HTTP ${res.status} from ${url}`);
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt)); // the server answers 503 when it is busy
    }
}

const summary = await get(`https://www.boe.es/datosabiertos/api/borme/sumario/${day}`, 'application/json');
if (summary.status === 404) {
    console.error('There is no issue for that day (weekend, holiday or future date).');
    process.exit(1);
}

// One document per province. The one that ends in 99 is an index.
const ids = [...new Set((await summary.text()).match(/BORME-A-\d{4}-\d+-\d{2}/g))].filter((id) => !id.endsWith('-99'));
const rows = [];
for (const id of ids) {
    const xml = await (await get(`https://www.boe.es/diario_borme/xml.php?id=${id}`, 'application/xml')).text();
    const province = xml.match(/<titulo>(.*?)<\/titulo>/)?.[1];
    if (!province) throw new Error(`Unexpected document: ${id}`);
    rows.push([province, (xml.match(/<p class="parrafo">Constitución\./g) ?? []).length]);
}

rows.sort((a, b) => b[1] - a[1]);
const total = rows.reduce((sum, row) => sum + row[1], 0);
if (format === '--csv') {
    console.log(['date,province,new_companies', ...rows.map(([p, n]) => `${day},"${p}",${n}`)].join('\n'));
} else {
    for (const [province, count] of rows) console.log(String(count).padStart(5), province);
    console.log(String(total).padStart(5), 'TOTAL');
}
