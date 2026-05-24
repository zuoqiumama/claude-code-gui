# Claude Code GUI

A desktop GUI wrapper for Claude Code CLI, featuring multi-agent visualization, session management, and task scheduling.

Built with **Electron + React + TypeScript**.

## Features

- **Terminal Chat** — Interact with Claude Code CLI through a built-in xterm.js terminal
- **Agent Office** — Visualize multi-agent workflows with an interactive office scene
- **Session Management** — Create, switch, and resume Claude conversations
- **Task Scheduler** — Schedule recurring prompts with cron expressions
- **Split Screen** — Work with terminal and agent view side by side
- **Frameless Window** — Custom title bar for a clean desktop experience

## Tech Stack

| Layer | Technology |
|-------|------------|
| Desktop | Electron 33 |
| Frontend | React 18, TypeScript, Vite 6 |
| Styling | Tailwind CSS 3 |
| State | Zustand |
| Terminal | xterm.js 5 |
| Animations | Framer Motion |
| Icons | Lucide React |
| Task Scheduling | node-cron |

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed and authenticated

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (Vite + Electron)
npm run dev

# Build for production
npm run build
```

## Project Structure

```
├── electron/              # Electron main process
│   ├── main.ts            # Window management, IPC handlers
│   ├── preload.ts         # Context bridge preload script
│   └── services/
│       ├── session-store.ts   # Session persistence
│       └── task-scheduler.ts  # Cron-based task runner
├── src/                   # Renderer process (React)
│   ├── components/
│   │   ├── agent-office/  # Agent visualization (3D office scene)
│   │   ├── layout/        # App shell (sidebar, title bar, split screen)
│   │   ├── tasks/         # Task form and scheduler UI
│   │   ├── terminal/      # CLI chat input and xterm terminal
│   │   └── views/         # Chat, Tasks, Knowledge, Skills views
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utilities (ANSI parsing, agent output parsing)
│   ├── state/             # Zustand store
│   └── types/             # TypeScript type definitions
├── electron-builder.json  # Electron Builder config
└── vite.config.ts         # Vite + electron plugin config
```

## License

MIT
