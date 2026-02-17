# WebGL Snake Animation - Flask + Vanilla JS

> Converted from TypeScript/Vite to Flask backend with Vanilla JavaScript frontend

## 🚀 Tech Stack

- **Backend:** Flask (Python)
- **Frontend:** Vanilla JavaScript (ES6 Modules)
- **3D Graphics:** Three.js (from CDN)
- **Deployment:** Vercel (Serverless)
- **No Build Step:** Direct ES modules

## 📁 Project Structure

```
procedural-snake-main/
├── api/
│   └── index.py              # Flask backend
├── public/
│   ├── index.html            # Main HTML
│   ├── css/
│   │   └── style.css         # Styles
│   └── js/
│       ├── main.js           # Application entry
│       ├── components/
│       │   └── Snake.js      # Snake component
│       ├── curves/
│       │   ├── CurveGenerator.js
│       │   └── EndlessCurve.js
│       ├── utils/
│       │   ├── input.js
│       │   ├── properties.js
│       │   └── RAFCollection.js
│       └── shaders/
│           ├── snakeVert.js
│           ├── snakeFrag.js
│           ├── ballVert.js
│           └── ballFrag.js
├── requirements.txt          # Python dependencies
└── vercel.json              # Vercel configuration
```

## 🛠️ Local Development

### Prerequisites
- Python 3.8+
- Modern web browser with WebGL support

### Setup & Run

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run Flask development server:**
   ```bash
   python api/index.py
   ```

3. **Open in browser:**
   ```
   http://localhost:5000
   ```

### Alternative: Use Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Run local dev server
vercel dev
```

## 🌐 Deployment to Vercel

### Method 1: Vercel CLI

```bash
# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

### Method 2: GitHub Integration

1. Push code to GitHub repository
2. Import repository in Vercel dashboard
3. Vercel will auto-detect configuration from `vercel.json`
4. Deploy automatically

## 🎮 Features

- **Procedural Motion** - Steering-based direction with boids-style AI
- **Endless Curve Generation** - Incremental Bézier curves with sliding window
- **Parallel Transport Frames** - Twist-free surface alignment
- **GPU Instanced Rendering** - Efficient rendering (300-800 instances)
- **Advanced Shading** - Procedural spots, anisotropic lighting, fresnel effects
- **Quality-Based LOD** - Adaptive detail for mobile vs desktop
- **Mouse/Touch Control** - Interactive snake following cursor

## 📦 Dependencies

### Python (Backend)
- Flask 3.0.0
- Werkzeug 3.0.1

### JavaScript (Frontend - CDN)
- Three.js 0.182.0
- simplex-noise 4.0.3

## 🔧 Configuration

### Quality Settings
Automatically detected based on device:
- **Mobile:** Low quality (50 spine segments, 6 radial)
- **Desktop:** High quality (100 spine segments, 8 radial)

### Vercel Settings
- Python runtime: `@vercel/python`
- Static files served from `public/`
- API routes under `/api/`

## 🐛 Troubleshooting

### WebGL Not Working
- Ensure browser supports WebGL
- Check browser console for errors
- Try different browser (Chrome/Firefox recommended)

### Flask Server Issues
- Verify Python version (3.8+)
- Check if port 5000 is available
- Install dependencies: `pip install -r requirements.txt`

### Vercel Deployment Issues
- Verify `vercel.json` configuration
- Check Python version in Vercel settings
- Review deployment logs in Vercel dashboard

## 📝 API Endpoints

- `GET /` - Serve main HTML page
- `GET /<path>` - Serve static files
- `GET /api/config` - Get configuration settings
- `GET /api/health` - Health check endpoint

## 🎨 Customization

### Change Snake Colors
Edit `public/js/components/Snake.js`:
```javascript
u_baseColor: { value: new Color(0x2a9d8f) },  // Teal
u_spotColor: { value: new Color(0xe76f51) },  // Coral
```

### Adjust Movement Speed
Edit `public/js/components/Snake.js`:
```javascript
speed: 4,  // Increase for faster movement
```

### Modify Curve Behavior
Edit `public/js/components/Snake.js`:
```javascript
this.curveOptions = {
  orbitRadius: orbitRadius,  // Distance from target
  wanderWeight: 0.2,         // Randomness factor
  // ... more options
};
```

## 📄 License

MIT

## 🙏 Credits

Original TypeScript version by [Sujen](https://github.com/Sujenphea)  
Featured on [Codrops](https://tympanus.net/codrops/)  
Converted to Flask + Vanilla JS

## 🔗 Links

- [Original Demo](https://tympanus.net/Tutorials/WebGLSnakeAnimation/)
- [Codrops Article](https://tympanus.net/codrops/?p=108307)
- [Three.js Documentation](https://threejs.org/docs/)
- [Vercel Documentation](https://vercel.com/docs)
