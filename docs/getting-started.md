# Getting Started with Acme Cloud

Welcome to Acme Cloud! This guide will help you set up your account and start using our platform.

## Creating Your Account

To create an Acme Cloud account:

1. Visit [acmecloud.io/signup](https://acmecloud.io/signup)
2. Enter your email address and choose a strong password
3. Verify your email by clicking the confirmation link
4. Complete your profile with your name and organization

Your account comes with a **14-day free trial** of the Pro plan. No credit card required.

## Setting Up Your First Project

Once logged in, you can create your first project:

1. Click **"New Project"** on the dashboard
2. Choose a project template (Blank, Web App, API, or Data Pipeline)
3. Name your project and select a region (US-East, EU-West, or AP-Southeast)
4. Click **"Create"** — your project will be ready in under 30 seconds

### Project Settings

Each project has configurable settings:

- **Environment Variables**: Store secrets securely in the Settings > Environment panel
- **Custom Domains**: Add your own domain under Settings > Domains
- **Team Access**: Invite collaborators under Settings > Team

## Managing Your API Keys

API keys are required to interact with Acme Cloud programmatically.

### Generating an API Key

1. Go to **Settings > API Keys**
2. Click **"Generate New Key"**
3. Give your key a descriptive name (e.g., "Production Backend")
4. Copy the key immediately — it will only be shown once

### API Key Best Practices

- Never commit API keys to version control
- Use environment variables to store keys
- Rotate keys every 90 days
- Use separate keys for development and production

## Your First API Call

Here's a quick example using curl:

```bash
curl -X GET https://api.acmecloud.io/v1/projects \
  -H "Authorization: Bearer YOUR_API_KEY"
```

This returns a JSON list of all your projects.

## Getting Help

If you need assistance:

- **Documentation**: Visit [docs.acmecloud.io](https://docs.acmecloud.io)
- **Community Forum**: Join discussions at [community.acmecloud.io](https://community.acmecloud.io)
- **Email Support**: Reach us at support@acmecloud.io
- **Live Chat**: Available Mon-Fri, 9am-6pm EST via the chat widget
