# AlgoTrace

A Codeforces analytics dashboard I built to check stats and figure out what to upsolve next.

Live: https://algotrace-sigma.vercel.app/

## What it does

- Look up any Codeforces handle to see current rating, max rating, rank, and total unique problems solved.
- Shows a rating distribution bar chart and a verdict breakdown donut chart using Recharts.
- Finds your 3 weakest tags (among tags with at least 3 attempts, sorted by lowest solve rate).
- Suggests unsolved problems rated `+100` to `+300` above your current rating that match those tags.
- Caches the Codeforces problemset in memory after the first fetch so searching another handle is faster.

## Built with

- React + Vite
- Recharts
- Plain CSS
- Codeforces REST API (`user.info`, `user.status`, `problemset.problems`)
- Vercel

## Files

```text
src/
├── components/
│   ├── StatsCharts.jsx     # rating bar chart and verdict donut chart
│   └── UpsolveQueue.jsx    # weakest tags and suggested problems table
├── utils/
│   ├── cfParser.js         # parses submissions into stats and solvedSet
│   └── upsolveEngine.js    # picks weak tags and filters problemset
├── App.jsx
├── App.css
└── index.css
```

## Run locally

```bash
git clone [https://github.com/kalitarajdeep442-star/algotrace.git](https://github.com/kalitarajdeep442-star/algotrace.git)
cd algotrace
npm install
npm run dev
```

## Notes

I built this while learning React to practice working with REST APIs, data parsing in JavaScript, and deploying with Vercel.
