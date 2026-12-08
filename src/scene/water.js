import * as THREE from 'three';

export function createWaterMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uStoryMix: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.35).normalize() },
      uDayDeep: { value: new THREE.Color('#1f5e7d') },
      uDayShallow: { value: new THREE.Color('#5fb2cc') },
      uNightDeep: { value: new THREE.Color('#07111f') },
      uNightShallow: { value: new THREE.Color('#19283d') },
      uSkyDay: { value: new THREE.Color('#e6edf5') },
      uSkyNight: { value: new THREE.Color('#161324') },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float w1 = sin(pos.x * 1.4 + uTime * 1.6) * 0.025;
        float w2 = cos(pos.y * 1.9 - uTime * 1.3) * 0.02;
        pos.z += w1 + w2;

        float dx = cos(pos.x * 1.4 + uTime * 1.6) * 1.4 * 0.025;
        float dy = -sin(pos.y * 1.9 - uTime * 1.3) * 1.9 * 0.02;
        vec3 n = normalize(vec3(-dx, -dy, 1.0));
        vNormal = normalize(mat3(modelMatrix) * n);

        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uStoryMix;
      uniform vec3 uSunDir;
      uniform vec3 uDayDeep;
      uniform vec3 uDayShallow;
      uniform vec3 uNightDeep;
      uniform vec3 uNightShallow;
      uniform vec3 uSkyDay;
      uniform vec3 uSkyNight;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);

        // Micro-ripples in fragment normal
        float r1 = sin(vWorldPos.x * 4.5 + uTime * 2.2) * cos(vWorldPos.z * 4.1 - uTime * 1.7);
        float r2 = sin(vWorldPos.x * 9.0 - uTime * 2.8) * 0.5;
        vec3 N = normalize(vNormal + vec3(r1 * 0.045, 0.0, r2 * 0.045));

        float fresnel = pow(1.0 - max(dot(viewDir, N), 0.0), 3.2);
        vec3 baseDeep = mix(uDayDeep, uNightDeep, uStoryMix);
        vec3 baseShallow = mix(uDayShallow, uNightShallow, uStoryMix);
        vec3 skyRef = mix(uSkyDay, uSkyNight, uStoryMix);

        vec3 waterCol = mix(baseDeep, baseShallow, 0.35 + 0.25 * sin(vUv.x * 6.0 + uTime * 0.7));
        waterCol = mix(waterCol, skyRef, clamp(fresnel * 0.85, 0.12, 0.88));

        // Sun / moon specular shimmer
        vec3 halfVec = normalize(uSunDir + viewDir);
        float spec = pow(max(dot(N, halfVec), 0.0), 140.0);
        vec3 specCol = mix(vec3(1.0, 0.94, 0.82), vec3(0.95, 0.72, 0.42), uStoryMix);
        waterCol += specCol * spec * mix(1.4, 0.85, uStoryMix);

        // Subtle golden ember shimmer in Story Mode
        float emberGlow = pow(max(0.0, sin(vWorldPos.x * 2.1 + uTime) * cos(vWorldPos.z * 2.3 - uTime * 0.8)), 6.0);
        waterCol += vec3(0.95, 0.65, 0.32) * emberGlow * uStoryMix * 0.35;

        gl_FragColor = vec4(waterCol, 0.9);
      }
    `,
  });
}

export function createSunbeamMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uStoryMix: { value: 0 },
      uColor: { value: new THREE.Color('#ffe5bd') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uStoryMix;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float edge = smoothstep(0.0, 0.45, vUv.x) * smoothstep(1.0, 0.55, vUv.x);
        float vert = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.1, vUv.y);
        float pulse = 0.85 + 0.15 * sin(uTime * 0.9 + vUv.x * 4.0);
        float alpha = edge * vert * pulse * 0.14 * (1.0 - uStoryMix * 0.75);
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}
