// Properties - Quality settings and configuration
export class Properties {
    static viewportWidth = 0;
    static viewportHeight = 0;
    static dpr = Math.min(2, window.devicePixelRatio) ?? 1;

    static isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    static isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    static qualityLevel = Properties.detectQualityLevel();
    static gui = null; // No GUI in production

    static detectQualityLevel() {
        if (this.isMobile) {
            console.log('[Properties] Detected quality: low (mobile device)');
            return 'low';
        }

        console.log(`[Properties] Detected quality: high (desktop, DPR: ${this.dpr})`);
        return 'high';
    }

    static getSnakeConfig() {
        const config = (() => {
            switch (this.qualityLevel) {
                case 'low':
                    return {
                        length: 10,
                        spineSegments: 50,
                        radialSegments: 6,
                        texturePoints: 50,
                        dpr: 1,
                        enableDebug: false,
                        shaderQuality: 'low',
                        scaleMin: 0.05,
                        scaleMax: 0.4,
                    };
                case 'medium':
                    return {
                        length: 16,
                        spineSegments: 75,
                        radialSegments: 6,
                        texturePoints: 75,
                        dpr: Math.min(1.5, this.dpr),
                        enableDebug: false,
                        shaderQuality: 'medium',
                        scaleMin: 0.1,
                        scaleMax: 0.49,
                    };
                case 'high':
                    return {
                        length: 26,
                        spineSegments: 100,
                        radialSegments: 8,
                        texturePoints: 100,
                        dpr: this.dpr,
                        enableDebug: false,
                        shaderQuality: 'high',
                        scaleMin: 0.13,
                        scaleMax: 0.65,
                    };
            }
        })();

        console.log('[Properties] Snake config:', config);
        return config;
    }
}
