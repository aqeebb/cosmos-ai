# Claude AI Chatbot

A full-stack AI chatbot powered by Anthropic's Claude, built with React + Node.js and deployed on Azure.

## Tech Stack
- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **AI**: Anthropic Claude (claude-sonnet-4)
- **Deployment**: Azure App Service + Azure Static Web Apps

## Quick Start

### Backend
```bash
cd backend
npm install
echo "ANTHROPIC_API_KEY=your_key" > .env
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deployment
See [DEPLOYMENT.md](./DEPLOYMENT.md) for full Azure deployment guide.
