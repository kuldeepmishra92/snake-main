# Deployment Instructions

## Quick Deploy to Vercel

### Option 1: Vercel CLI (Recommended)

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   cd c:\Users\kulde\Downloads\procedural-snake-main\procedural-snake-main
   vercel --prod
   ```

4. **Follow prompts:**
   - Set up and deploy: Yes
   - Which scope: Your account
   - Link to existing project: No
   - Project name: (press enter for default)
   - Directory: `./` (current directory)
   - Override settings: No

### Option 2: GitHub + Vercel Dashboard

1. **Create GitHub repository**
2. **Push code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Flask + Vanilla JS conversion"
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

3. **Import in Vercel:**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Vercel auto-detects `vercel.json`
   - Click "Deploy"

## Testing Locally Before Deploy

```bash
# Install dependencies
pip install -r requirements.txt

# Run Flask server
python api/index.py

# Or use Vercel dev
vercel dev
```

## Environment Variables (if needed)

No environment variables required for basic deployment.

## Post-Deployment

After deployment, Vercel will provide:
- **Production URL:** `https://your-project.vercel.app`
- **Preview URLs:** For each deployment

## Troubleshooting

### Build Fails
- Check Python version in Vercel settings (should be 3.9+)
- Verify `requirements.txt` is in root directory
- Check `vercel.json` configuration

### Static Files Not Loading
- Ensure `public/` directory exists
- Check file paths in HTML (should be absolute: `/css/style.css`)
- Verify `vercel.json` routes configuration

### API Routes Not Working
- Check `api/index.py` exists
- Verify Flask app is named `app`
- Check Vercel logs for Python errors
