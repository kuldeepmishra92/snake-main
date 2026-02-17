// Main Application
import {
    NoToneMapping,
    PerspectiveCamera,
    Scene,
    SRGBColorSpace,
    WebGLRenderer
} from 'three';
import { Snake } from './components/Snake.js';
import { RAFCollection } from './utils/RAFCollection.js';
import { Input } from './utils/input.js';
import { Properties } from './utils/properties.js';

class App {
    constructor() {
        this.dateTime = performance.now();
        this.size = { width: 0, height: 0 };
        this.isContextLost = false;

        this.boundUpdate = this.update.bind(this);
        this.boundResize = this.resize.bind(this);

        // Init viewport
        Properties.viewportWidth = window.innerWidth;
        Properties.viewportHeight = window.innerHeight;

        // Get config
        const config = Properties.getSnakeConfig();

        // Setup WebGL renderer
        this.gl = new WebGLRenderer({
            alpha: false,
            antialias: config.shaderQuality === 'high',
            powerPreference: 'high-performance',
            premultipliedAlpha: false,
        });
        this.gl.outputColorSpace = SRGBColorSpace;
        this.gl.toneMapping = NoToneMapping;
        this.gl.setSize(window.innerWidth, window.innerHeight);

        this.gl.domElement.id = 'canvas';
        this.gl.domElement.setAttribute('aria-hidden', 'true');
        this.gl.domElement.style.position = 'fixed';
        this.gl.domElement.style.left = '0px';
        this.gl.domElement.style.top = '0px';
        this.gl.domElement.style.pointerEvents = 'none';
        this.gl.setPixelRatio(config.dpr);
        document.body.prepend(this.gl.domElement);

        // Handle WebGL context loss
        this.gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            console.warn('WebGL context lost');
            this.isContextLost = true;
        });

        this.gl.domElement.addEventListener('webglcontextrestored', () => {
            console.log('WebGL context restored');
            this.isContextLost = false;
            this.buildScene();
        });

        // Setup scene
        this.scene = new Scene();
        this.camera = new PerspectiveCamera(
            45,
            Properties.viewportWidth / Properties.viewportHeight,
            0.1,
            200
        );
        this.camera.position.set(0, 15, 20);
        this.camera.lookAt(0, 0, 0);

        // Pre init
        Input.preInit();

        // Init components
        this.snake = new Snake();
        this.buildScene();

        // Add resize listener
        this.resize();
        window.addEventListener('resize', this.boundResize);
        this.update();
    }

    load() { }

    resize() {
        const sizerEl = document.getElementById('sizer');

        const newWidth = sizerEl
            ? sizerEl.getBoundingClientRect().width
            : window.innerWidth;
        const newHeight = sizerEl
            ? sizerEl.getBoundingClientRect().height
            : window.innerHeight;

        if (this.size.width !== newWidth || this.size.height !== newHeight) {
            Properties.viewportWidth = newWidth;
            Properties.viewportHeight = newHeight;

            Input.updateViewportCache();

            this.size.width = newWidth;
            this.size.height = newHeight;

            this.gl.setSize(newWidth, newHeight);

            this.camera.aspect = newWidth / newHeight;
            this.camera.updateProjectionMatrix();
        }
    }

    buildScene() {
        this.scene.add(this.snake.buildScene());
    }

    update() {
        window.requestAnimationFrame(this.boundUpdate);

        if (this.isContextLost) {
            return;
        }

        const currDateTime = performance.now();
        let delta = (currDateTime - this.dateTime) / 1e3;
        this.dateTime = currDateTime;
        delta = Math.min(delta, 1 / 20);

        RAFCollection.forEach((callback) => callback(delta));

        this.snake.update(this.camera, delta);

        this.gl.render(this.scene, this.camera);

        Input.postUpdate();
    }

    destroy() {
        window.removeEventListener('resize', this.boundResize);
        Input.destroy();
        this.gl.dispose();
    }
}

// Store app instance for cleanup
let app = null;

window.addEventListener('load', () => {
    app = new App();
});

window.addEventListener('beforeunload', () => {
    if (app) {
        app.destroy();
    }
});
