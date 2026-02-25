# Agentic Church

A Bible study platform with AI-powered chat rooms and real-time collaboration.

## Features

- Real-time Discord-style chat rooms with Socket.IO
- Multiple Bible translations (KJV, ASV, WEB)
- AI-powered features with citation enforcement
- Study plans and summaries
- Reference parsing and normalization
- Redis-based caching and rate limiting
- Scalable architecture with monorepo structure

## Tech Stack

- **Frontend**: React + Vite + TypeScript
- **Backend**: Node.js + Express + Socket.IO
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Monorepo**: pnpm workspaces

## Prerequisites

Before you begin, ensure you have installed:

- Node.js 20+ ([Download](https://nodejs.org/))
- pnpm 8+ (`npm install -g pnpm`)
- Docker + Docker Compose ([Download](https://www.docker.com/))
- Git

Verify installations:

```bash
node -v    # Should be 20.x or higher
pnpm -v    # Should be 8.x or higher
docker -v  # Should show Docker version
```

## Quick Start

### 1. Clone and Install

```bash
cd agentic_church
pnpm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and configure:

- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `LLM_API_KEY` - Your LLM provider API key
- `LLM_PROVIDER` - Choose: openai, anthropic, or custom
- `LLM_MODEL` - Model name (e.g., gpt-4-turbo-preview)

### 3. Start Infrastructure

```bash
pnpm docker:up
```

This starts PostgreSQL and Redis in Docker containers.

### 4. Set Up Database

```bash
# Generate Prisma client
pnpm db:generate

# Run migrations
pnpm db:migrate

# (Optional) Open Prisma Studio to view database
pnpm db:studio
```

### 5. Import Bible Translations

**IMPORTANT**: You need to download public domain Bible texts first.

#### Download Bible Texts

1. Download KJV, ASV, and WEB translations from public domain sources
2. Convert to JSONL format with this structure:

```json
{"translation":"KJV","book":"John","bookCode":"JHN","bookOrder":43,"chapter":3,"verse":16,"text":"For God so loved the world..."}
```

3. Save files to:
   - `data/bible/kjv.jsonl`
   - `data/bible/asv.jsonl`
   - `data/bible/web.jsonl`

#### Import to Database

```bash
pnpm db:import:bible:kjv
pnpm db:import:bible:asv
pnpm db:import:bible:web
```

### 6. Start Development Servers

```bash
# Start all apps in parallel
pnpm dev
```

This starts:
- API server at http://localhost:3001
- Web app at http://localhost:5173

## Project Structure

```
agentic_church/
├── apps/
│   ├── api/              # Backend API + Socket.IO server
│   │   ├── src/
│   │   │   └── index.ts  # Main entry point
│   │   └── package.json
│   └── web/              # Frontend React app
│       └── package.json
├── packages/
│   ├── database/         # Prisma schema + migrations
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── scripts/
│   │   │   └── import-bible.ts
│   │   └── src/
│   │       └── index.ts  # Prisma client export
│   └── shared/           # Shared types + utilities
│       └── src/
│           ├── types.ts  # Shared TypeScript types
│           └── utils.ts  # Reference parser (TODO)
├── data/
│   └── bible/            # Bible JSONL files (gitignored)
├── scripts/              # Build and deployment scripts
├── docker-compose.yml    # Local development infrastructure
├── pnpm-workspace.yaml   # Workspace configuration
└── package.json          # Root package with scripts
```

## Available Scripts

### Root Scripts

```bash
pnpm dev              # Start all apps in development mode
pnpm build            # Build all packages
pnpm lint             # Lint all packages
pnpm test             # Run tests across all packages

# Database
pnpm db:generate      # Generate Prisma client
pnpm db:migrate       # Run database migrations
pnpm db:studio        # Open Prisma Studio
pnpm db:import:bible:kjv  # Import KJV translation
pnpm db:import:bible:asv  # Import ASV translation
pnpm db:import:bible:web  # Import WEB translation

# Docker
pnpm docker:up        # Start Postgres + Redis
pnpm docker:down      # Stop Postgres + Redis
pnpm docker:logs      # View container logs
```

## Database Schema

Key tables:

- `bible_books` - Canonical book mapping (66 books)
- `bible_verses` - All verses for all translations
- `users` - User accounts
- `rooms` - Chat rooms
- `room_members` - Room membership
- `messages` - Chat messages
- `citations` - Bible citations in AI messages
- `study_plans` - User study plans

## Next Steps

### Critical TODOs

1. **Bible Text Import** (REQUIRED)
   - Download public domain translations
   - Convert to JSONL format
   - Import to database

2. **Reference Parser** (HIGH PRIORITY)
   - Complete `packages/shared/src/utils.ts`
   - Implement book synonym mapping
   - Add normalization logic (e.g., "John 3:16" → "JHN.3.16")

3. **Rate Limiting** (HIGH PRIORITY)
   - Implement Redis-based rate limiting
   - Add per-user and per-room limits
   - Add AI call throttling

4. **LLM Integration**
   - Set up LLM provider client
   - Implement streaming responses
   - Add citation enforcement

5. **Socket.IO Handlers**
   - Room join/leave logic
   - Message broadcasting
   - Typing indicators
   - Presence tracking

## Development Tips

### Debugging

- View API logs: `pnpm docker:logs`
- Check Postgres: `docker exec -it agentic-church-postgres psql -U agentic_church`
- Check Redis: `docker exec -it agentic-church-redis redis-cli`

### Database Changes

1. Update `packages/database/prisma/schema.prisma`
2. Run `pnpm db:migrate` to create migration
3. Run `pnpm db:generate` to update client

### Adding Dependencies

```bash
# Add to specific package
pnpm --filter @agentic-church/api add express

# Add to all packages
pnpm add -w typescript
```

## Environment Variables

See `.env.example` for all available configuration options.

Critical variables:

- `DATABASE_URL` - Postgres connection
- `REDIS_URL` - Redis connection
- `LLM_API_KEY` - LLM provider API key
- `LLM_PROVIDER` - openai | anthropic | custom
- `LLM_MODEL` - Model identifier

## License

MIT

## Contributing

Contributions welcome! Please open an issue or PR.
