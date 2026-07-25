# Task Manager Frontend

A small React and Vite interface for the Task Manager FastAPI microservice.

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

The frontend expects the backend at `http://localhost:8000`. Override this with
the `VITE_API_URL` environment variable.

## Developer validation

```bash
npm run lint
npm test
npm run build
```

The frontend pipeline will later automate these same checks and publish the
compiled `dist/` directory as its deployable artifact.
React frontend for the Task Manager learning platform
