# Deployment Guide for HoloHand

## Step 1: Push to GitHub

1. Go to [GitHub](https://github.com) and create a new repository
2. Copy the repository URL (e.g., `https://github.com/yourusername/holohand.git`)
3. Run these commands in your terminal:

```bash
git remote add origin YOUR_GITHUB_REPO_URL
git branch -M main
git push -u origin main
```

## Step 2: Deploy to Netlify

### Method A: Via Netlify Website (Easiest)

1. Go to [Netlify](https://app.netlify.com) and sign up/login
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect to **GitHub** (authorize Netlify if needed)
4. Select your `holohand` repository
5. Netlify will auto-detect settings:
   - **Build command:** `npm run build` ✅
   - **Publish directory:** (auto-handled by Next.js plugin) ✅
6. Click **"Deploy site"**
7. Wait 2-3 minutes for build to complete
8. Your site will be live at `https://your-site-name.netlify.app` 🎉

### Method B: Via Netlify CLI

1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Login to Netlify:
   ```bash
   netlify login
   ```

3. Deploy:
   ```bash
   netlify deploy --prod
   ```

## Optional: Environment Variables

If you want to use Sanity CMS (optional - mock data works fine):

1. Go to Netlify Dashboard → Your Site → **Site settings** → **Environment variables**
2. Add these variables:
   - `NEXT_PUBLIC_CMS_PROJECT_ID` = your Sanity project ID
   - `NEXT_PUBLIC_CMS_DATASET` = production (or your dataset name)
   - `SANITY_READ_TOKEN` = your Sanity read token (optional)

## Important Notes

✅ **HTTPS Required:** Netlify provides HTTPS automatically (needed for camera access)
✅ **Mock Data Works:** The app works without Sanity CMS - it uses mock data by default
✅ **Camera Permissions:** Users need to grant webcam access when using the app

## Troubleshooting

- **Build fails?** Check Netlify build logs in the Deploys tab
- **Camera not working?** Make sure you're accessing via HTTPS (Netlify provides this)
- **Need help?** Check Netlify documentation or Next.js deployment guide

