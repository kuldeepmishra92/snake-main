// Snake Component - Main snake with instanced rendering
import {
    BufferGeometry,
    Color,
    DataTexture,
    DoubleSide,
    FloatType,
    Group,
    InstancedBufferAttribute,
    InstancedMesh,
    LinearFilter,
    Matrix4,
    Mesh,
    OctahedronGeometry,
    Plane,
    Raycaster,
    RGBAFormat,
    ShaderMaterial,
    SphereGeometry,
    Vector3,
} from 'three';
import snakeVert from '../shaders/snakeVert.js';
import snakeFrag from '../shaders/snakeFrag.js';
import ballVert from '../shaders/ballVert.js';
import ballFrag from '../shaders/ballFrag.js';
import { createCurveGenerator } from '../curves/CurveGenerator.js';
import { EndlessCurve } from '../curves/EndlessCurve.js';
import { Input } from '../utils/input.js';
import { Properties } from '../utils/properties.js';

// Snake Object
class SnakeObject {
    constructor() {
        this.curve = null;
        this.mesh = null;
        this.material = null;
        this.positionTex = null;
        this.normalTex = null;
        this.distance = 0;
        this.spineSegments = null;
        this.radialSegments = null;
        this.texturePoints = null;

        this.config = {
            length: 10,
            speed: 24,  // Increased speed for faster movement
            spineSegments: 100,
            radialSegments: 8,
        };

        this.uniforms = {
            u_tPosition: { value: null },
            u_tNormal: { value: null },
            u_tailRampEnd: { value: 0.74 },
            u_scaleMin: { value: 0.13 },
            u_scaleMax: { value: 0.65 },
            u_neckStart: { value: 0.74 },
            u_neckEnd: { value: 0.95 },
            u_neckDepth: { value: 0.3 },
            u_headStart: { value: 0.85 },
            u_headEnd: { value: 1.0 },
            u_headRadius: { value: 0.75 },
            u_headBulge: { value: 0.75 },
            u_radiusN: { value: 0.5 },
            u_radiusB: { value: 0.8 },
            u_zOffset: { value: 0.2 },
            u_twistAmount: { value: 3.0 },
            u_instanceScaleX: { value: 0.5 },
            u_instanceScaleY: { value: 0.43 },
            u_instanceScaleZ: { value: 0.1 },
            u_baseColor: { value: new Color(0x4a6b3a) },  // Olive green (realistic snake base)
            u_spotColor: { value: new Color(0x2d1f0f) },  // Dark brown (realistic snake spots)
            u_spotScale: { value: 5.0 },
            u_spotThreshold: { value: 0.6 },
            u_spotSmoothness: { value: 0.1 },
            u_spotIntensity: { value: 0.8 },
            u_spotOctaves: { value: 2 },
            u_spotPersistence: { value: 0.5 },
            u_spotLacunarity: { value: 2.0 },
            u_timeOffset: { value: 0.0 },
            u_animationSpeed: { value: 0.0 },
            u_cameraPosition: { value: new Vector3() },
            u_lightDirection: { value: new Vector3(0.5, 1.0, 0.3).normalize() },
            u_specularPower: { value: 27.0 },
            u_specularIntensity: { value: 0.5 },
            u_fresnelPower: { value: 3.5 },
            u_fresnelIntensity: { value: 0.3 },
            u_normalPerturbScale: { value: 20.0 },
            u_normalPerturbStrength: { value: 0.05 },
            u_normalPerturbOctaves: { value: 4 },
            u_anisotropicStrength: { value: 0.35 },
            u_anisotropicRoughness: { value: 0.5 },
            u_bellyLightness: { value: 1 },
            u_bellyWidth: { value: 0.5 },
        };
    }

    createDataTexture() {
        const data = new Float32Array(this.texturePoints * 4);
        const texture = new DataTexture(data, this.texturePoints, 1, RGBAFormat, FloatType);
        texture.minFilter = LinearFilter;
        texture.magFilter = LinearFilter;
        texture.needsUpdate = true;
        return texture;
    }

    createGeometry() {
        const spineSegments = this.spineSegments;
        const radialSegments = this.radialSegments;

        const instanceCount = spineSegments * radialSegments;
        const geometry = new OctahedronGeometry(1, 1);

        const spineUs = new Float32Array(instanceCount);
        const thetas = new Float32Array(instanceCount);

        for (let row = 0; row < spineSegments; row++) {
            const u = spineSegments > 1 ? row / (spineSegments - 1) : 0;
            for (let col = 0; col < radialSegments; col++) {
                const angle = (col / radialSegments) * Math.PI * 2;
                const idx = row * radialSegments + col;
                spineUs[idx] = u;
                thetas[idx] = angle;
            }
        }

        geometry.setAttribute('spineU', new InstancedBufferAttribute(spineUs, 1));
        geometry.setAttribute('theta', new InstancedBufferAttribute(thetas, 1));

        return geometry;
    }

    updateTextures() {
        if (!this.curve || !this.positionTex || !this.normalTex) return;

        const posData = this.positionTex.image.data;
        const normData = this.normalTex.image.data;

        const texturePoints = this.texturePoints;
        for (let i = 0; i < texturePoints; i++) {
            const u = i / (texturePoints - 1);
            const basis = this.curve.getBasisAtLocal(u);

            const idx = i * 4;
            posData[idx] = basis.position.x;
            posData[idx + 1] = basis.position.y;
            posData[idx + 2] = basis.position.z;
            posData[idx + 3] = 1.0;

            normData[idx] = basis.normal.x * 0.5 + 0.5;
            normData[idx + 1] = basis.normal.y * 0.5 + 0.5;
            normData[idx + 2] = basis.normal.z * 0.5 + 0.5;
            normData[idx + 3] = 1.0;
        }

        this.positionTex.needsUpdate = true;
        this.normalTex.needsUpdate = true;
    }

    buildScene(curve, options = {}) {
        this.curve = curve;
        this.config.length = options.length ?? 10;
        this.config.speed = options.speed ?? 2;
        this.config.spineSegments = options.spineSegments ?? 100;
        this.config.radialSegments = options.radialSegments ?? 8;
        this.spineSegments = this.config.spineSegments;
        this.radialSegments = this.config.radialSegments;
        this.texturePoints = options.texturePoints ?? 100;

        this.positionTex = this.createDataTexture();
        this.normalTex = this.createDataTexture();

        const geometry = this.createGeometry();
        const instanceCount = this.spineSegments * this.radialSegments;

        this.uniforms.u_tPosition.value = this.positionTex;
        this.uniforms.u_tNormal.value = this.normalTex;
        this.material = new ShaderMaterial({
            vertexShader: snakeVert,
            fragmentShader: snakeFrag,
            uniforms: this.uniforms,
            side: DoubleSide,
        });

        this.mesh = new InstancedMesh(geometry, this.material, instanceCount);
        this.mesh.frustumCulled = false;

        const matrix = new Matrix4();
        for (let i = 0; i < instanceCount; i++) {
            this.mesh.setMatrixAt(i, matrix);
        }

        const group = new Group();
        group.add(this.mesh);
        return group;
    }

    update(delta) {
        this.distance += delta * this.config.speed;
        this.curve?.configureStartEnd(this.distance, this.config.length);
        this.updateTextures();
        this.uniforms.u_timeOffset.value = this.distance * 0.1;
    }

    dispose() {
        this.mesh?.geometry.dispose();
        this.material?.dispose();
        this.positionTex?.dispose();
        this.normalTex?.dispose();
    }

    getUniforms() {
        return this.uniforms;
    }
}

// Ball Component
class Ball {
    constructor() {
        this.config = {
            radius: 0.3,
            color: 0x44ddff,
            lerpFactor: 0.1,
        };

        this.sphere = null;

        this.uniforms = {
            u_color: { value: new Color(this.config.color) },
            u_lightDirection: { value: new Vector3(0.5, 1.0, 0.3).normalize() },
            u_cameraPosition: { value: new Vector3() },
            u_emissiveIntensity: { value: 0.6 },
            u_specularPower: { value: 32.0 },
            u_fresnelPower: { value: 2.5 },
        };
    }

    buildScene() {
        const geometry = new SphereGeometry(this.config.radius, 32, 32);

        const material = new ShaderMaterial({
            vertexShader: ballVert,
            fragmentShader: ballFrag,
            uniforms: this.uniforms,
        });

        this.sphere = new Mesh(geometry, material);

        return this.sphere;
    }
}

// Main Snake Component
export class Snake {
    constructor() {
        this.snakeObject = new SnakeObject();
        this.endlessCurve = null;
        this.curveOptions = {};
        this.ball = null;

        this.targetSpherePosition = new Vector3();

        this.raycaster = new Raycaster();
        this.groundPlane = new Plane(new Vector3(0, 1, 0), 0);
        this.mouseTarget = new Vector3();
    }

    buildScene() {
        const group = new Group();

        const config = Properties.getSnakeConfig();

        const orbitRadius = Math.max(1.0, Math.min(2.5, Properties.viewportWidth / 800));

        this.curveOptions = {
            segmentLength: { min: 4, max: 8 },
            maxTurnRate: 1.15,
            orbitRadius: orbitRadius,
            orbitWeight: 1.0,
            wanderWeight: 0.2,
            wanderStrength: Math.PI / 12,
            tiltStrength: Math.PI / 24,
            coilAmplitude: 3.0,
            coilFrequency: 0.25,
        };
        const curveGenerator = createCurveGenerator(this.curveOptions);
        const endlessCurve = new EndlessCurve(curveGenerator);
        this.endlessCurve = endlessCurve;

        this.snakeObject.uniforms.u_scaleMin.value = config.scaleMin;
        this.snakeObject.uniforms.u_scaleMax.value = config.scaleMax;

        const snakeGroup = this.snakeObject.buildScene(endlessCurve, {
            length: config.length,
            speed: 4,
            spineSegments: config.spineSegments,
            radialSegments: config.radialSegments,
            texturePoints: config.texturePoints,
        });
        group.add(snakeGroup);

        this.ball = new Ball();
        group.add(this.ball.buildScene());

        return group;
    }

    resize() { }

    update(camera, delta) {
        this.raycaster.setFromCamera(Input.mouseXY, camera);
        this.raycaster.ray.intersectPlane(this.groundPlane, this.mouseTarget);

        this.targetSpherePosition.lerp(this.mouseTarget, 0.1);

        if (this.ball) {
            this.ball.sphere?.position.copy(this.targetSpherePosition);
            this.ball.uniforms.u_cameraPosition.value.copy(camera.position);
        }

        this.endlessCurve?.setTarget(this.targetSpherePosition);

        this.snakeObject?.update(delta);
        this.snakeObject.uniforms.u_cameraPosition.value.copy(camera.position);
    }
}
