// Curve Generator - Steering forces and Bézier curve generation
import { CubicBezierCurve3, Vector3 } from 'three';

// Wander force: returns noise-based direction for organic movement
function wanderForce(currentDir, noise2D, noiseTime, wanderStrength, tiltStrength) {
    const result = currentDir.clone();

    // Horizontal wander
    const wanderNoise = noise2D(noiseTime, 0);
    const wanderAngle = wanderNoise * wanderStrength;
    const up = new Vector3(0, 1, 0);
    result.applyAxisAngle(up, wanderAngle);

    // Vertical tilt
    const tiltNoise = noise2D(noiseTime, 100);
    const tiltAngle = tiltNoise * tiltStrength;
    const side = new Vector3().crossVectors(up, result);
    if (side.lengthSq() > 0.01) {
        side.normalize();
        result.applyAxisAngle(side, tiltAngle);
    }

    return result.normalize();
}

// Limit turn rate: rotate toward desired direction, capped at maxRate
function limitTurnRate(current, desired, maxRate) {
    const angle = current.angleTo(desired);
    if (angle <= maxRate) return desired.clone();
    if (angle < 0.001) return current.clone();

    const axis = new Vector3().crossVectors(current, desired);

    if (axis.lengthSq() < 0.0001) {
        axis.set(0, 1, 0);
        if (Math.abs(current.y) > 0.9) axis.set(1, 0, 0);
        axis.crossVectors(current, axis).normalize();
    } else {
        axis.normalize();
    }

    return current.clone().applyAxisAngle(axis, maxRate);
}

// Creates a boids-style curve generator
export function createCurveGenerator(options = {}) {
    // Set defaults
    options.segmentLength = options.segmentLength ?? { min: 4, max: 8 };
    options.maxTurnRate = options.maxTurnRate ?? Math.PI / 6;
    options.orbitRadius = options.orbitRadius ?? 8;
    options.orbitWeight = options.orbitWeight ?? 1.0;
    options.wanderWeight = options.wanderWeight ?? 0.15;
    options.wanderStrength = options.wanderStrength ?? Math.PI / 24;
    options.tiltStrength = options.tiltStrength ?? Math.PI / 48;
    options.coilAmplitude = options.coilAmplitude ?? 3.0;
    options.coilFrequency = options.coilFrequency ?? 0.25;

    // Use global createNoise2D from CDN
    const noise2D = window.createNoise2D();

    // State
    let lastPoint = new Vector3(0, 0, 0);
    let lastDir = new Vector3(1, 0, 0);
    let noiseTime = 0;
    let orbitAngle = 0;
    let coilActivation = 0;

    return function nextCurve(target) {
        const segmentLength = options.segmentLength;
        const maxTurnRate = options.maxTurnRate;
        const orbitRadius = options.orbitRadius;
        const orbitWeight = options.orbitWeight;
        const wanderWeight = options.wanderWeight;
        const wanderStrength = options.wanderStrength;
        const tiltStrength = options.tiltStrength;
        const coilAmplitude = options.coilAmplitude;
        const coilFrequency = options.coilFrequency;

        const length = segmentLength.min + Math.random() * (segmentLength.max - segmentLength.min);

        noiseTime += 0.01;

        let desiredDir = new Vector3();

        if (target) {
            const toTarget = target.clone().sub(lastPoint);
            const dist = toTarget.length();
            const targetDir = toTarget.normalize();
            const tangent = new Vector3(-targetDir.z, 0, targetDir.x);

            const isOrbiting = dist < orbitRadius * 1.5;
            if (isOrbiting) {
                const circumference = 2 * Math.PI * orbitRadius;
                const arcFraction = length / circumference;
                orbitAngle += arcFraction * 2 * Math.PI;
                coilActivation = Math.min(1, coilActivation + 0.15);
            } else {
                coilActivation = Math.max(0, coilActivation - 0.15);
            }

            if (dist > orbitRadius * 1.5) {
                desiredDir = targetDir;
            } else {
                const radiusError = dist - orbitRadius;
                const radialStrength = radiusError * 0.1;

                const coilY = coilAmplitude * coilFrequency * Math.cos(coilFrequency * orbitAngle) * coilActivation;
                const coilTangent = new Vector3(tangent.x, coilY, tangent.z);

                desiredDir = coilTangent.clone().addScaledVector(targetDir, radialStrength).normalize();
            }
        } else {
            desiredDir.add(lastDir.clone().multiplyScalar(orbitWeight));
        }

        const wander = wanderForce(lastDir, noise2D, noiseTime, wanderStrength, tiltStrength);
        const wanderDelta = wander.clone().sub(lastDir);
        desiredDir.add(wanderDelta.multiplyScalar(wanderWeight));

        if (desiredDir.lengthSq() > 0.001) {
            desiredDir.normalize();
        } else {
            desiredDir = lastDir.clone();
        }

        const newDir = limitTurnRate(lastDir, desiredDir, maxTurnRate);

        const endPoint = lastPoint.clone().add(newDir.clone().multiplyScalar(length));

        const turnAngle = lastDir.angleTo(newDir);
        const turnFactor = Math.min(1, turnAngle / (Math.PI / 2));
        const controlDist = length * (0.33 + 0.34 * turnFactor);

        const cp1 = lastPoint.clone().add(lastDir.clone().multiplyScalar(controlDist));
        const cp2 = endPoint.clone().sub(newDir.clone().multiplyScalar(controlDist));

        const curve = new CubicBezierCurve3(lastPoint.clone(), cp1, cp2, endPoint.clone());

        lastPoint = endPoint.clone();
        lastDir = newDir.clone();

        return curve;
    };
}
