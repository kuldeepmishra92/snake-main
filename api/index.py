from flask import Flask, send_from_directory, send_file, jsonify
import os

app = Flask(__name__, static_folder='../public')

@app.route('/')
def index():
    """Serve the main HTML file"""
    return send_file('../public/index.html')

@app.route('/<path:path>')
def static_files(path):
    """Serve static files (CSS, JS, etc.)"""
    return send_from_directory('../public', path)

# Optional: API endpoint for configuration
@app.route('/api/config')
def get_config():
    """Return configuration settings"""
    return jsonify({
        'quality': 'auto',
        'version': '1.0.0',
        'features': {
            'debug': False,
            'analytics': False
        }
    })

# Optional: Health check endpoint
@app.route('/api/health')
def health_check():
    """Health check endpoint for monitoring"""
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
