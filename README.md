# Neo Terra YouTube Studio

Open-source, local-first workspace for planning and producing YouTube content.

## Current MVP
- Dashboard with local content statistics
- Idea backlog with category, notes, status, and delete
- Script editor with local SQLite persistence
- Export scripts to Markdown

## Requirements
- Node.js 22.13+ (tested target: Node.js 26)
- npm

## Install
```bash
npm install
```

## Run locally
```bash
npm run dev
```
Open the frontend at http://localhost:5173. The API runs at http://localhost:3000.

## Data storage
The SQLite database is created automatically at `data/youtube-studio.sqlite`.
The `data/` directory is local application data and should not be committed.

## Production API
```bash
npm start
```

## License
MIT
