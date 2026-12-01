# Query Builder

This project is a Query Builder application built with Vite, React, TypeScript, and Express. It allows you to create and manage query rules and save them to a JSON file.

## Getting Started

Follow these steps to set up and run the project locally.

### Prerequisites

- Node.js (20.12 or higher)
- npm (v10.5 or higher)

### Installation

```bash
npm install
```

### Running the project

Run the frontend and backend in two terminals:

```bash
npm run dev          # frontend (Vite) – http://localhost:5173
npm run dev:server   # backend (Express) – http://localhost:3000
```

Or start both at once:

```bash
npm run start
```

The frontend proxies `/api` requests to the backend on port 3000, so the server must be running for saving queries to work.

### Other scripts

```bash
npm test         # run tests (Vitest)
npm run lint     # lint (ESLint)
npm run build    # type-check and build for production
```
