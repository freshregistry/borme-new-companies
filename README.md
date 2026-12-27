# New companies in Spain, from the BORME

A small script, with no dependencies, that counts the new companies published each day in the Spanish companies gazette (*Boletín Oficial del Registro Mercantil*, BORME). It also includes a weekly report made with the same data.

*Cuenta las empresas nuevas que publica cada día el BORME, por provincia, usando los datos abiertos del BOE.*

## Use it

You need Node 18 or newer.

```
node borme.mjs 20261218
node borme.mjs 20261218 --csv > 2026-12-18.csv
```

Output:

```
  131 MADRID
  107 MÁLAGA
   75 BARCELONA
   50 ILLES BALEARS
   22 GIRONA
  ...
  564 TOTAL
```

## How it works

1. It asks the BOE open data service for the summary of the day: `https://www.boe.es/datosabiertos/api/borme/sumario/YYYYMMDD`.
2. The summary lists one document per province, such as `BORME-A-2026-241-28`.
3. Each document is also available as XML: `https://www.boe.es/diario_borme/xml.php?id=BORME-A-2026-241-28`.
4. New companies are the entries that start with `Constitución.`.

## Good to know

- There is no issue on weekends and holidays. The service answers 404.
- The server answers 503 if you send many requests at once. The script reads one document at a time and retries.
- Register sheet numbers appear in two ways: `H M 855000` and `H PM109029`, without a space. If your parser expects the space, you lose whole provinces, such as Málaga and Illes Balears. We made that mistake.
- The gazette does not publish the tax number (NIF).
- The notices name directors and partners. This script does not read or store them. If you do, GDPR applies.

## Reports

- [14–18 December 2026](reports/2026-12-14.md): 2,957 new companies

## Source and licence

Based on data from the Agencia Estatal Boletín Oficial del Estado (*Basado en datos de la Agencia Estatal Boletín Oficial del Estado*), <https://www.boe.es>. This project is independent and has no relation with the BOE. Check the [reuse conditions](https://www.boe.es/informacion/aviso_legal/index.php) before you publish the data.

The code is under the [MIT licence](LICENSE). Code and texts were written with the help of AI, and the figures were checked against the published notices.

## About us

We are Fresh Registry. We also make a paid tool with company details for Spain, France, Norway and Finland: [New Company Leads Europe](https://apify.com/freshregistry/european-new-companies-feed). You do not need it to use this project.
