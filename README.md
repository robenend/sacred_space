# Sacred Space

A daily prayer app inspired by Ignatian spirituality — guided six-stage prayer sessions, scripture reflection, and a personal journal.

## Stack

| App | Tech |
|-----|------|
| **API** | NestJS |
| **Mobile** | Expo (React Native) |
| **Web** | React + Vite |

## Quick Start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start the API

```bash
pnpm api
# or from api/:  pnpm start:dev
```

API runs at `http://localhost:3000/api`

### 3. Start the web app

```bash
pnpm web
```

Web app runs at `http://localhost:5173` (proxies `/api` to the NestJS server)

### 4. Start the mobile app

```bash
pnpm mobile
```

For physical devices, set the API URL to your machine's LAN IP:

```bash
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000/api npx expo start
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/prayers/today` | Today's prayer session |
| GET | `/api/prayers` | Recent prayer sessions |
| GET | `/api/prayers/:id` | Single prayer session |
| GET | `/api/journal` | Journal entries |
| POST | `/api/journal` | Create journal entry |
| GET | `/api/profile` | User profile |

## Project Structure

```
├── api/          NestJS backend
├── mobile/       Expo React Native app
├── web/          React web app
└── shared/       Shared TypeScript types & constants
```

## Stitch Design

This implementation follows the Sacred Space daily prayer concept. If you have exported screens from your [Stitch project](https://stitch.withgoogle.com/projects/13230614733471089286), share the export (React/HTML/ZIP) and the UI can be aligned to match your exact design tokens and layouts.
