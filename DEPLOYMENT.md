# 🚀 Claude AI Chatbot — Azure Deployment Guide

## Architecture Overview
```
[React Frontend]  →  [Node.js Backend]  →  [Claude API]
  Azure Static        Azure App Service      Anthropic
  Web Apps            (Node 20)
```

---

## ✅ STEP 1: Prerequisites
Install these tools first:
- **Node.js 20+**: https://nodejs.org
- **Azure CLI**: https://docs.microsoft.com/cli/azure/install-azure-cli
- **Git**: https://git-scm.com

```bash
# Verify installations
node --version   # should be 20+
az --version
git --version
```

---

## ✅ STEP 2: Get Your API Key
1. Go to https://console.anthropic.com
2. Create account → Go to "API Keys"
3. Click "Create Key" → Copy it
4. Save it as: `ANTHROPIC_API_KEY=sk-ant-...`

---

## ✅ STEP 3: Local Setup & Test

```bash
# Clone/enter project
cd claude-chatbot

# Setup backend
cd backend
npm install
echo "ANTHROPIC_API_KEY=your_key_here" > .env
npm start
# → Server running on port 3001

# In new terminal — setup frontend
cd ../frontend
npm install
cp .env.example .env
npm run dev
# → Frontend at http://localhost:3000
```
Test the chat works locally before deploying!

---

## ✅ STEP 4: Deploy Backend to Azure App Service

```bash
# 1. Login to Azure
az login

# 2. Create Resource Group
az group create \
  --name claude-chatbot-rg \
  --location eastus

# 3. Create App Service Plan (Free tier)
az appservice plan create \
  --name claude-chatbot-plan \
  --resource-group claude-chatbot-rg \
  --sku F1 \
  --is-linux

# 4. Create Web App (Node 20)
az webapp create \
  --name claude-chatbot-api \
  --resource-group claude-chatbot-rg \
  --plan claude-chatbot-plan \
  --runtime "NODE:20-lts"

# 5. Set your API key as environment variable
az webapp config appsettings set \
  --name claude-chatbot-api \
  --resource-group claude-chatbot-rg \
  --settings ANTHROPIC_API_KEY="your_api_key_here"

# 6. Deploy backend code
cd backend
zip -r backend.zip . -x "node_modules/*"

az webapp deployment source config-zip \
  --name claude-chatbot-api \
  --resource-group claude-chatbot-rg \
  --src backend.zip

# 7. Set startup command
az webapp config set \
  --name claude-chatbot-api \
  --resource-group claude-chatbot-rg \
  --startup-file "node server.js"
```

Your backend is now live at:
`https://claude-chatbot-api.azurewebsites.net`

Test it: `curl https://claude-chatbot-api.azurewebsites.net/health`
→ Should return: `{"status":"ok"}`

---

## ✅ STEP 5: Deploy Frontend to Azure Static Web Apps

```bash
# 1. Update frontend .env with your backend URL
cd frontend
echo "VITE_API_URL=https://claude-chatbot-api.azurewebsites.net" > .env

# 2. Build the React app
npm run build
# → Creates 'dist' folder

# 3. Install Azure Static Web Apps CLI
npm install -g @azure/static-web-apps-cli

# 4. Deploy to Azure Static Web Apps
az staticwebapp create \
  --name claude-chatbot-ui \
  --resource-group claude-chatbot-rg \
  --location eastus2 \
  --source ./dist \
  --login-with-github
```

OR deploy via Azure Portal:
1. Go to portal.azure.com
2. Search "Static Web Apps" → Create
3. Upload the `dist` folder
4. Get your live URL!

---

## ✅ STEP 6: Configure CORS (Important!)

In your backend `server.js`, update CORS to allow your frontend URL:

```javascript
app.use(cors({
  origin: ["https://your-frontend.azurestaticapps.net", "http://localhost:3000"]
}));
```

Then redeploy the backend.

---

## ✅ STEP 7: Verify Everything Works

1. Open your frontend URL in browser
2. Type a message → Should get response from Claude
3. Check Azure Portal → Monitor logs if issues

---

## 🎯 Quick Reference — Your Live URLs

| Service | URL |
|---------|-----|
| Backend API | `https://claude-chatbot-api.azurewebsites.net` |
| Health Check | `https://claude-chatbot-api.azurewebsites.net/health` |
| Frontend | `https://claude-chatbot-ui.azurestaticapps.net` |

---

## 🔧 Troubleshooting

| Issue | Fix |
|-------|-----|
| 500 Error from API | Check ANTHROPIC_API_KEY is set in App Service settings |
| CORS error | Add frontend URL to cors origin list |
| App not starting | Check startup command is `node server.js` |
| Build fails | Make sure Node 20 is selected |

---

## 🎤 Interview Presentation Tips

1. **Show the live URL first** — opens strong
2. **Explain the architecture** (React → Node → Claude → Anthropic)
3. **Show the Azure Portal** — Resource Group, App Service, logs
4. **Highlight key decisions**:
   - Why Node/Express backend (separates API key from frontend)
   - Session-based conversation history
   - Environment variables for secrets (never hardcoded)
5. **Demo a real conversation** — ask something complex to show Claude's intelligence

---

## 📁 Project Structure
```
claude-chatbot/
├── backend/
│   ├── server.js          # Express + Claude API
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # React chat UI
│   │   ├── App.css        # Styles
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── DEPLOYMENT.md          # This file
```
