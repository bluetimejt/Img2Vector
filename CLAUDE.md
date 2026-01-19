# n8n to Web App - Claude Instructions

## Project Purpose
Convert n8n automation workflows into production web applications. Each workflow becomes a standalone Next.js app deployed on Vercel.

## Pipeline
```
1. OPTIMIZE → Prepare n8n workflow for web integration
2. BUILD    → Create Next.js frontend with Tailwind + shadcn/ui
3. TEST     → Run locally, verify end-to-end
4. DEPLOY   → Push to GitHub → Auto-deploy to Vercel
```

## Available Tools

### MCP Servers
- **n8n MCP**: Inspect/modify workflows, validate configs, test executions
- **GitHub MCP**: Create repos, commit code, manage deployments

### Skills (Auto-Activate)
- **n8n Skills**: Workflow patterns, expression syntax, validation
- **Frontend Designer**: Production-grade UI with distinctive aesthetics

## Phase 1: Workflow Optimization

### Requirements for Web-Ready Workflows
1. **Webhook Trigger** - Must use Webhook node (not manual/cron)
2. **Structured Input** - Define expected JSON body schema
3. **JSON Response** - Return data in consistent format via Respond to Webhook node

### Webhook Pattern
```
Webhook (POST) → Process Data → Respond to Webhook (JSON)
```

### Data Contract Template
```javascript
// Input (what frontend sends)
{
  "field1": "string",
  "field2": "number"
}

// Output (what workflow returns)
{
  "success": true,
  "data": { ... },
  "error": null
}
```

### Validation Checklist
- [ ] Workflow has Webhook trigger node
- [ ] Webhook configured for POST method
- [ ] Response node returns JSON
- [ ] Error handling returns structured error response
- [ ] Test with `test_workflow` MCP tool

## Phase 2: Frontend Build

### Tech Stack
- Next.js 14+ (App Router)
- React 18+
- Tailwind CSS
- shadcn/ui components

### Project Structure
```
/[app-name]/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   └── ui/           # shadcn components
│   └── lib/
│       └── n8n.ts        # Webhook API calls
├── .env.local            # N8N_WEBHOOK_URL
├── package.json
├── tailwind.config.ts
└── README.md
```

### Environment Variables
```env
N8N_WEBHOOK_URL=https://n8n.srv1236913.hstgr.cloud/webhook/[path]
```

### API Call Pattern
```typescript
// src/lib/n8n.ts
export async function callWorkflow(data: InputType): Promise<OutputType> {
  const res = await fetch(process.env.N8N_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}
```

### Design Principles (Frontend Designer Skill)
- Bold aesthetic choices over generic templates
- Distinctive typography (not Inter/Roboto defaults)
- Intentional color with sharp accents
- Motion on page load and interactions
- Asymmetric layouts where appropriate

## Phase 3: Deployment

### Local Testing
```bash
npm run dev          # Start dev server
# Test form submissions hit n8n webhook
# Verify responses display correctly
```

### GitHub Setup
1. Create new repo: `[app-name]`
2. Initialize with README
3. Push Next.js project

### Vercel Deployment
1. Import GitHub repo to Vercel
2. Configure environment variables (N8N_WEBHOOK_URL)
3. Deploy - auto-updates on git push

## Quick Reference

### Starting a New App
1. `list_workflows` - Find the target workflow
2. `get_workflow` - Inspect structure
3. Verify/add Webhook + Response nodes
4. `validate_workflow` - Check configuration
5. `test_workflow` - Confirm it works
6. Create Next.js project with shadcn/ui
7. Build form matching workflow input schema
8. Display output from workflow response
9. Test locally
10. Push to GitHub → Vercel auto-deploys

### n8n Webhook Data Access
- In expressions: `{{$json.body.fieldName}}`
- In Code nodes: `$json.body.fieldName`
- NOT `$json.fieldName` (common mistake)

### Commands
```bash
# Create Next.js app
npx create-next-app@latest [name] --typescript --tailwind --eslint --app

# Add shadcn/ui
npx shadcn@latest init
npx shadcn@latest add button input card form
```
