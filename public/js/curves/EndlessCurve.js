// Endless Curve - Infinite curve with parallel transport frames
import { CubicBezierCurve3, CurvePath, Vector3 } from 'three';

// Get analytical tangent for cubic bezier curve
function getAnalyticalTangent(curve, t) {
    if (t === 0) {
        return curve.v1.clone().sub(curve.v0).normalize();
    } else if (t === 1) {
        return curve.v3.clone().sub(curve.v2).normalize();
    } else {
        return curve.getTangentAt(t).normalize();
    }
}

export class EndlessCurve extends CurvePath {
    constructor(nextCurveFn) {
        super();
        this.nextCurveFn = nextCurveFn;
        this.distanceOffset = 0;
        this.uStart = 0;
        this.uLength = 1;
        this.target = null;

        this.frameCache = { normals: [], uValues: [] };
        this.samplesPerCurve = 10;
        this.lastNormal = new Vector3(0, 1, 0);
    }

    setTarget(target) {
        this.target = target;
    }

    localDistance(globalDistance) {
        return globalDistance - this.distanceOffset;
    }

    getLengthSafe() {
        if (!this.curves.length) return 0;
        return this.getLength();
    }

    addCurve(curve) {
        const curveIndex = this.curves.length;
        this.curves.push(curve);

        this.cacheLengths = null;

        this.computeFramesForCurve(curveIndex);
    }

    computeFramesForCurve(curveIndex) {
        const curve = this.curves[curveIndex];

        let prevNormal = this.lastNormal.clone();
        let prevTangent;

        if (curveIndex > 0) {
            const prevCurve = this.curves[curveIndex - 1];
            prevTangent = getAnalyticalTangent(prevCurve, 1);
        } else {
            prevTangent = getAnalyticalTangent(curve, 0);
            prevNormal = this.getArbitraryPerpendicular(prevTangent);
        }

        for (let i = 0; i <= this.samplesPerCurve; i++) {
            const localU = i / this.samplesPerCurve;
            const tangent = getAnalyticalTangent(curve, localU);

            const normal = this.parallelTransport(prevNormal, prevTangent, tangent);

            this.frameCache.normals.push(normal.clone());
            this.frameCache.uValues.push(0);

            prevNormal = normal;
            prevTangent = tangent;
        }

        this.lastNormal = prevNormal.clone();

        this.recalculateUValues();
    }

    parallelTransport(prevNormal, prevTangent, newTangent) {
        const dot = prevTangent.dot(newTangent);

        if (dot > 0.9999) {
            return prevNormal.clone();
        }

        const axis = new Vector3().crossVectors(prevTangent, newTangent);

        if (axis.lengthSq() < 0.0001) {
            axis.set(1, 0, 0);
            if (Math.abs(prevTangent.dot(axis)) > 0.9) {
                axis.set(0, 1, 0);
            }
            axis.crossVectors(axis, prevTangent).normalize();
        } else {
            axis.normalize();
        }

        const angle = Math.acos(Math.max(-1, Math.min(1, dot)));

        const rotatedNormal = prevNormal.clone();
        rotatedNormal.applyAxisAngle(axis, angle);

        rotatedNormal.sub(newTangent.clone().multiplyScalar(rotatedNormal.dot(newTangent)));
        rotatedNormal.normalize();

        return rotatedNormal;
    }

    getArbitraryPerpendicular(v) {
        const up = new Vector3(0, 1, 0);
        if (Math.abs(v.dot(up)) > 0.9) {
            up.set(1, 0, 0);
        }
        return new Vector3().crossVectors(v, up).normalize();
    }

    recalculateUValues() {
        if (this.curves.length === 0) return;

        const totalLength = this.getLength();
        const curveLengths = this.getCurveLengths();

        let frameIndex = 0;
        for (let curveIndex = 0; curveIndex < this.curves.length; curveIndex++) {
            const startLength = curveIndex > 0 ? curveLengths[curveIndex - 1] : 0;
            const endLength = curveLengths[curveIndex];
            const curveLength = endLength - startLength;

            for (let i = 0; i <= this.samplesPerCurve; i++) {
                if (frameIndex >= this.frameCache.uValues.length) break;
                const localU = i / this.samplesPerCurve;
                this.frameCache.uValues[frameIndex] = (startLength + curveLength * localU) / totalLength;
                frameIndex++;
            }
        }
    }

    interpolateNormal(u) {
        const cache = this.frameCache;

        if (cache.normals.length === 0) {
            const tangent = this.getTangentAt(u).normalize();
            return this.getArbitraryPerpendicular(tangent);
        }

        if (cache.normals.length === 1) {
            return cache.normals[0].clone();
        }

        let low = 0;
        let high = cache.uValues.length - 1;

        if (u <= cache.uValues[0]) {
            return cache.normals[0].clone();
        }
        if (u >= cache.uValues[high]) {
            return cache.normals[high].clone();
        }

        while (low < high - 1) {
            const mid = Math.floor((low + high) / 2);
            if (cache.uValues[mid] <= u) {
                low = mid;
            } else {
                high = mid;
            }
        }

        const uLow = cache.uValues[low];
        const uHigh = cache.uValues[high];
        const t = uHigh > uLow ? (u - uLow) / (uHigh - uLow) : 0;

        const normal = cache.normals[low].clone().lerp(cache.normals[high], t).normalize();

        return normal;
    }

    getBasisAt(u) {
        const position = this.getPointAt(u);
        const tangent = this.getTangentAt(u).normalize();
        const normal = this.interpolateNormal(u);

        return { position, normal, tangent };
    }

    fillLength(length) {
        const localLen = this.localDistance(length);
        const currentLen = this.getLengthSafe();

        if (localLen < currentLen) return;

        const newCurve = this.nextCurveFn(this.target);
        this.addCurve(newCurve);
        this.fillLength(length);
    }

    removeCurvesBefore(position) {
        const p = this.localDistance(position);
        const lengths = this.getCurveLengths();

        let remove = 0;
        let distanceOffset = 0;

        for (let i = 0; i < lengths.length; i++) {
            if (p < lengths[i]) break;
            distanceOffset = lengths[i];
            remove++;
        }

        if (remove) {
            this.distanceOffset += distanceOffset;
            this.curves = this.curves.slice(remove);

            const framesToRemove = remove * (this.samplesPerCurve + 1);
            this.frameCache.normals = this.frameCache.normals.slice(framesToRemove);
            this.frameCache.uValues = this.frameCache.uValues.slice(framesToRemove);

            this.cacheLengths = null;

            this.recalculateUValues();
        }
    }

    configureStartEnd(position, length) {
        this.fillLength(position + length);
        this.removeCurvesBefore(position);

        const localPos = this.localDistance(position);
        const totalLen = this.getLengthSafe();

        this.uStart = totalLen > 0 ? localPos / totalLen : 0;
        this.uLength = totalLen > 0 ? length / totalLen : 1;
    }

    getPointAtLocal(u) {
        const u2 = this.uStart + this.uLength * u;
        return this.getPointAt(Math.min(u2, 1));
    }

    getBasisAtLocal(u) {
        const u2 = this.uStart + this.uLength * u;
        return this.getBasisAt(Math.min(u2, 1));
    }
}
