# Troubleshooting Guide

Common issues and solutions for Acme Cloud users.

## Account Issues

### Resetting Your Password

If you've forgotten your password:

1. Go to [acmecloud.io/reset-password](https://acmecloud.io/reset-password)
2. Enter the email address associated with your account
3. Check your email for a password reset link (check spam/junk folders)
4. Click the link and enter a new password
5. The link expires after 1 hour

If you don't receive the reset email within 5 minutes:
- Verify you're using the correct email address
- Check your spam/junk folder
- Contact support@acmecloud.io for assistance

### Two-Factor Authentication (2FA)

If you're locked out due to 2FA:

1. Use one of your **backup recovery codes** (provided during 2FA setup)
2. If you've lost your recovery codes, contact support@acmecloud.io
3. We'll verify your identity and help you regain access within 24 hours

### Account Suspended

Your account may be suspended for:
- Unpaid invoices (more than 15 days overdue)
- Terms of Service violations
- Suspected unauthorized access

To reactivate a suspended account, contact support@acmecloud.io.

## Deployment Issues

### Build Failures

Common causes of build failures:

1. **Missing dependencies**: Ensure all dependencies are listed in your `package.json` or `requirements.txt`
2. **Node.js version mismatch**: Specify your Node version in a `.node-version` file or `engines` field
3. **Build command errors**: Check your build command in Settings > Build Configuration
4. **Memory limits**: Free plan builds have a 512 MB memory limit; upgrade to Pro for 2 GB

View build logs at **Project > Deployments > [deployment] > Build Logs**.

### Deployment Timeouts

If your deployment times out:

- **Health check failures**: Ensure your app responds to `GET /health` with a 200 status code within 30 seconds
- **Slow startup**: Optimize your application's cold start time
- **Port binding**: Make sure your app listens on the port specified by the `PORT` environment variable

## API Issues

### Error Code Reference

| Error Code | Meaning | Solution |
|---|---|---|
| 401 | Invalid or expired API key | Generate a new API key in Settings |
| 403 | Insufficient permissions | Check your API key's scope and permissions |
| 404 | Resource not found | Verify the endpoint URL and resource ID |
| 429 | Rate limit exceeded | Reduce request frequency or upgrade your plan |
| 500 | Internal server error | Retry after a few minutes; contact support if persistent |
| 503 | Service temporarily unavailable | Check [status.acmecloud.io](https://status.acmecloud.io) for outage information |

### Rate Limiting

API rate limits depend on your plan:

- **Free**: 100 requests/minute
- **Pro**: 1,000 requests/minute
- **Enterprise**: Custom limits

When rate-limited, you'll receive a `429` response with a `Retry-After` header indicating when you can retry.

### CORS Issues

If you're getting CORS errors in the browser:

1. Add your domain to the allowed origins in **Settings > API > CORS Configuration**
2. Ensure you're not sending credentials (cookies) unless you've enabled `Access-Control-Allow-Credentials`
3. For development, add `http://localhost:3000` to allowed origins

## Performance Issues

### Slow Response Times

If your application is responding slowly:

1. Check your resource usage in the **Metrics** dashboard
2. Enable caching for static assets and API responses
3. Optimize database queries — use the **Query Analyzer** in your project dashboard
4. Consider upgrading to a higher plan for more compute resources
5. Use our CDN for serving static files — enable in Settings > Performance > CDN

### High Memory Usage

If you're seeing memory warnings:

- Review your application for memory leaks
- Reduce the size of in-memory caches
- Use streaming for large file operations
- Check for circular references in your data structures

## Connectivity Issues

### Cannot Connect to Database

1. Verify your database credentials in environment variables
2. Check if your database is running in the **Databases** panel
3. Ensure your application is in the same region as your database
4. Check for connection pool exhaustion — limit concurrent connections

### SSL Certificate Errors

If you see SSL-related errors with custom domains:

1. Verify your domain's DNS settings point to Acme Cloud
2. SSL certificates are auto-provisioned and may take up to 15 minutes
3. Check certificate status in **Settings > Domains**
4. If issues persist, try removing and re-adding the domain

## Still Need Help?

If you couldn't find a solution here:

1. Search our [Knowledge Base](https://docs.acmecloud.io/kb)
2. Post on the [Community Forum](https://community.acmecloud.io)
3. Contact support@acmecloud.io with:
   - Your account email
   - Project ID (found in Settings > General)
   - Description of the issue
   - Any relevant error messages or screenshots
4. For urgent issues, use the live chat widget (Pro and Enterprise plans)
