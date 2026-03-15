# 🏜️ Mirage Demo Application Test

A minimal full-stack Express.js + Prisma application designed to showcase [Mirage](https://github.com/Titan-M/ephemeral-nexus) preview environments.

## What This Demonstrates

When you open a Pull Request on this repository, Mirage automatically:

1. 🏗️ **Builds** a Docker image via GitHub Actions
2. 📦 **Provisions** an isolated Kubernetes namespace (`pr-{number}`)
3. 🗄️ **Spins up** a dedicated PostgreSQL database
4. 🔄 **Runs migrations** (`prisma migrate deploy`)
5. 🌱 **Seeds the database** with demo data
6. 🚀 **Deploys** the application and posts a live preview URL on the PR

All of this happens in ~30 seconds, with zero configuration on your part.

## Try It Yourself

1. **Fork** this repository
2. **Create a branch** and make any change (e.g., edit this README)
3. **Open a Pull Request**
4. ⏳ Wait ~30 seconds
5. 🔗 Click the preview link posted by the Mirage bot

## Project Structure

```
mirage-demo/
├── mirage.yml              # Mirage configuration (database, hooks, resources)
├── Dockerfile              # Multi-stage Docker build
├── prisma/
│   ├── schema.prisma       # Database schema (User + Post models)
│   └── seed.js             # Seed script for demo data
├── src/
│   └── index.js            # Express API server
└── .github/
    └── workflows/
        └── build.yml       # CI: Build & push Docker image on PR
```

## API Endpoints

| Method | Path         | Description                              |
|--------|--------------|------------------------------------------|
| GET    | `/`          | Environment info + database stats        |
| GET    | `/health`    | Health check                             |
| GET    | `/api/users` | List all seeded users (with their posts) |
| GET    | `/api/posts` | List all seeded posts (with authors)     |
| POST   | `/api/posts` | Create a new post (proves read/write)    |

## The `mirage.yml` File

This is the only file Mirage needs in your repository:

```yaml
version: "1.0"

app:
  image_registry: ghcr.io/titan-m/mirage-demo
  port: 3000

database:
  enabled: true
  engine: postgres
  version: "16-alpine"
  hooks:
    migrate: "npm run db:migrate"
    seed: "npm run db:seed"
```

## Local Development

```bash
# Install dependencies
npm install

# Set up local Postgres and run migrations
export DATABASE_URL="postgresql://user:pass@localhost:5432/mirage_demo"
npx prisma migrate dev

# Start the dev server
npm run dev
```

## Local Production-Style Run (Docker)

```bash
cp .env.example .env
docker compose up -d --build
```

This starts:

- `postgres` (ephemeral demo DB)
- `app` (Express + Prisma)

The app container runs migrations and seed before starting:

```bash
npm run db:migrate && npm run db:seed && npm run start
```

Stop everything:

```bash
docker compose down
```

## License

MIT
