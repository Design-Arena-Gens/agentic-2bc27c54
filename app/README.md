## Azvasa Growth Intelligence Agent

An autonomous sales orchestration workspace built with Next.js, Tailwind, Zustand, and Recharts. The interface is tailored for Azvasa's education portfolio (Azvasa Books, FOFO, FOCO) and focuses on sourcing, assigning, and progressing school leads across India.

### Features

- **Lead Sourcing Engine** — Launch product/region-specific lead sweeps with enriched school intelligence, contact data, and revenue benchmarks.
- **Pipeline Command Center** — Filterable lead table with assignment workflow, stage management, and inline engagement actions.
- **Execution Analytics** — Real-time pipeline visualisation, product traction insights, velocity tracking, and activity radar.
- **Manager Roster** — Track regional ownership, capacity, and quickly onboard new field managers.
- **Integration Fabric** — CRM and collaboration readiness with telemetry on automation coverage and downstream connectors.

### Local Development

```bash
npm install
npm run dev
```

The application runs at `http://localhost:3000`.

### Production Build

```bash
npm run lint
npm run build
npm start
```

### Deployment

Deploy directly to Vercel:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-2bc27c54
```

Replace `$VERCEL_TOKEN` only if you need to override the environment token.
