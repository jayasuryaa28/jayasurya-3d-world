import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createMarbleTexture,
  createTerracottaTexture,
  createGoldenOrbTexture,
  createCloudSpriteTexture,
} from './textures.js';
import { createWaterMaterial, createSunbeamMaterial } from './water.js';
import {
  createTrueArch,
  createCurvedColonnade,
  createAgavePlanter,
  createOliveTree,
  createCypress,
  createLanternPedestal,
  createPoolRim,
  createClassicalPavilion,
} from './architecture.js';

export class OrvaeWorld {
  constructor(canvas) {
    this.canvas = canvas;
    this.progress = 0;
    this.targetProgress = 0;
    this.storyMix = 0;
    this.targetStoryMix = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.clock = new THREE.Clock();

    this.birds = [];
    this.clouds = [];
    this.swayingTrees = [];
    this.rippleRings = [];
    this.dustMotes = null;
    this.embers = null;
    this.ch1Doors = null;

    this.initRenderer();
    this.initScene();
    this.initSkyAndLighting();
    this.buildMaterials();
    this.buildEnvironment();
    this.buildContinuousJourney();
    this.buildBirds();
    this.buildDustMotes();
    this.buildStoryEmbers();
    this.initCameraSpline();
    this.initPostProcessing();

    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('pointermove', (e) => {
      this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    });
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.dayFogColor = new THREE.Color('#cfdbe8');
    this.nightFogColor = new THREE.Color('#060810');
    this.scene.fog = new THREE.FogExp2(this.dayFogColor.clone(), 0.0032);

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      700
    );
  }

  initPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.28,
      0.65,
      0.86
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  initSkyAndLighting() {
    const sunDir = new THREE.Vector3(0.42, 0.7, 0.38).normalize();

    const skyGeo = new THREE.SphereGeometry(340, 40, 32);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopDay: { value: new THREE.Color('#326aa3') },
        uHorizonDay: { value: new THREE.Color('#f5e2cb') },
        uTopNight: { value: new THREE.Color('#04060d') },
        uHorizonNight: { value: new THREE.Color('#181320') },
        uSunDir: { value: sunDir },
        uStoryMix: { value: 0 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopDay;
        uniform vec3 uHorizonDay;
        uniform vec3 uTopNight;
        uniform vec3 uHorizonNight;
        uniform vec3 uSunDir;
        uniform float uStoryMix;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 1.4, 0.0, 1.0);
          vec3 dayCol = mix(uHorizonDay, uTopDay, pow(h, 0.62));
          vec3 nightCol = mix(uHorizonNight, uTopNight, pow(h, 0.78));

          float sunDot = max(dot(dir, uSunDir), 0.0);
          float halo = pow(sunDot, 7.0) * 0.28;
          dayCol += vec3(1.0, 0.9, 0.72) * halo;

          vec3 col = mix(dayCol, nightCol, uStoryMix);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, this.skyMat));

    this.hemiLight = new THREE.HemisphereLight('#fff7eb', '#8d6c53', 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#ffedd4', 2.55);
    this.sunLight.position.set(55, 95, -20);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 280;
    const d = 120;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight('#9abae6', 0.62);
    this.fillLight.position.set(-55, 32, -80);
    this.scene.add(this.fillLight);
  }

  buildMaterials() {
    const marbleTex = createMarbleTexture();
    const terraTex = createTerracottaTexture();
    const orbTex = createGoldenOrbTexture();

    this.marbleMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      color: '#f6efe2',
      roughness: 0.3,
      metalness: 0.06,
    });

    this.terraMat = new THREE.MeshStandardMaterial({
      map: terraTex,
      color: '#c8643c',
      roughness: 0.78,
      metalness: 0.03,
    });

    this.woodMat = new THREE.MeshStandardMaterial({
      color: '#4e2d1b',
      roughness: 0.68,
      metalness: 0.08,
    });

    this.goldMat = new THREE.MeshStandardMaterial({
      color: '#e6ad63',
      emissive: new THREE.Color('#9c4422'),
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.88,
    });

    this.waterMat = createWaterMaterial();
    this.sunbeamMat = createSunbeamMaterial();

    this.foliageMat = new THREE.MeshStandardMaterial({
      color: '#5a7346',
      roughness: 0.84,
    });

    this.cypressMat = new THREE.MeshStandardMaterial({
      color: '#2f4a2e',
      roughness: 0.86,
    });

    this.orbMat = new THREE.MeshStandardMaterial({
      map: orbTex,
      emissive: new THREE.Color('#e39b52'),
      emissiveIntensity: 0.75,
      roughness: 0.18,
      metalness: 0.55,
    });
  }

  buildEnvironment() {
    const mtnMat1 = new THREE.MeshStandardMaterial({
      color: '#8e9fb3',
      roughness: 0.95,
      flatShading: true,
    });
    const mtnMat2 = new THREE.MeshStandardMaterial({
      color: '#a3b3c4',
      roughness: 0.96,
      flatShading: true,
    });

    // Distant mountain ring centered around the linear complex (z = -75)
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      const dist = 165 + (i % 3) * 28;
      const h = 28 + (i % 5) * 11;
      const r = 26 + (i % 4) * 10;
      const m = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 6),
        i % 2 === 0 ? mtnMat1 : mtnMat2
      );
      m.position.set(
        Math.cos(ang) * dist,
        -13 + h * 0.3,
        Math.sin(ang) * dist - 75
      );
      m.rotation.y = i * 0.7;
      this.scene.add(m);
    }

    // Sea of clouds below the continuous floating complex
    const cloudTex = createCloudSpriteTexture();
    const cloudMat = new THREE.SpriteMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });

    for (let i = 0; i < 120; i++) {
      const sp = new THREE.Sprite(cloudMat);
      const x = (Math.random() - 0.5) * 220;
      const z = 30 - Math.random() * 230;
      const scale = 20 + Math.random() * 34;
      sp.scale.set(scale * 1.9, scale * 0.85, 1);
      sp.position.set(x, -6.5 - Math.random() * 7.5, z);
      this.scene.add(sp);
      this.clouds.push({
        sprite: sp,
        baseX: sp.position.x,
        speed: 0.14 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  addSunbeam(parent, x, y, z, rotZ = 0.28) {
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 18),
      this.sunbeamMat
    );
    beam.position.set(x, y, z);
    beam.rotation.z = rotZ;
    beam.rotation.y = 0.15;
    parent.add(beam);
  }

  /**
   * Builds ONE physically connected, continuous architectural journey along -Z:
   * Ch1 Entry Plaza & Archway (z: 14 -> -8)
   * -> Ch2 Ascending Marble Staircase & Top Portal (z: -10 -> -36, y: 0 -> 9.2)
   * -> Ch3 Circular Golden Orb Rotunda & Colonnade (z: -36 -> -72, y: 9.2)
   * -> Ch4 Curved Agave Marble Bridge & Portal (z: -72 -> -114, y: 9.2 -> 6.5)
   * -> Ch5 Twin Pools Plaza & Monumental Triple Portal (z: -114 -> -152, y: 6.5)
   */
  buildContinuousJourney() {
    const world = new THREE.Group();

    // =========================================================================
    // CHAPTER 1: Entry Plaza, Reflective Pool & Terracotta Archway (z = 14 to -8)
    // =========================================================================
    const ch1Plinth = new THREE.Mesh(
      new THREE.BoxGeometry(22, 1.5, 24),
      this.marbleMat
    );
    ch1Plinth.position.set(0, -0.75, 2);
    ch1Plinth.receiveShadow = true;
    world.add(ch1Plinth);

    // Twin reflective pools flanking a central dry marble walkway into the door
    const poolGeo1 = new THREE.PlaneGeometry(6.8, 19, 24, 24);
    const pool1L = new THREE.Mesh(poolGeo1, this.waterMat);
    pool1L.rotation.x = -Math.PI / 2;
    pool1L.position.set(-6.2, 0.06, 2.5);
    world.add(pool1L);

    const pool1R = pool1L.clone();
    pool1R.position.x = 6.2;
    world.add(pool1R);

    // Chapter 1 True Arched Gateway at z = -8
    const ch1Arch = createTrueArch({
      width: 12.6,
      height: 12.6,
      depth: 2.3,
      archRadius: 3.1,
      archSpringY: 5.8,
      mat: this.terraMat,
    });
    ch1Arch.position.set(0, 0, -8);
    world.add(ch1Arch);

    const ch1Trim = createTrueArch({
      width: 8.6,
      height: 10.0,
      depth: 2.55,
      archRadius: 2.8,
      archSpringY: 5.6,
      mat: this.marbleMat,
    });
    ch1Trim.position.set(0, 0, -8);
    world.add(ch1Trim);

    // Hinged Wooden Doors (opened wide so camera glides straight through!)
    const doorGeo = new THREE.BoxGeometry(2.7, 7.8, 0.22);
    const pivotL = new THREE.Group();
    pivotL.position.set(-2.8, 3.9, -6.9);
    const doorL = new THREE.Mesh(doorGeo, this.woodMat);
    doorL.position.x = 1.35;
    doorL.castShadow = true;
    pivotL.add(doorL);
    world.add(pivotL);

    const pivotR = new THREE.Group();
    pivotR.position.set(2.8, 3.9, -6.9);
    const doorR = new THREE.Mesh(doorGeo, this.woodMat);
    doorR.position.x = -1.35;
    doorR.castShadow = true;
    pivotR.add(doorR);
    world.add(pivotR);
    this.ch1Doors = { pivotL, pivotR };

    // Side parapet walls & agave planters
    const wallGeo1 = new THREE.BoxGeometry(1.1, 1.6, 22);
    const w1L = new THREE.Mesh(wallGeo1, this.terraMat);
    w1L.position.set(-10.2, 0.8, 2);
    w1L.castShadow = true;
    world.add(w1L);
    const w1R = w1L.clone();
    w1R.position.x = 10.2;
    world.add(w1R);

    // Chapter 1 Foundation Pier into clouds
    const ch1Pier = new THREE.Mesh(
      new THREE.BoxGeometry(19, 14, 21),
      this.terraMat
    );
    ch1Pier.position.set(0, -8.5, 2);
    ch1Pier.receiveShadow = true;
    world.add(ch1Pier);

    const ag1L = createAgavePlanter(this.terraMat, this.foliageMat);
    ag1L.position.set(-7.6, 0, 10);
    world.add(ag1L);
    this.swayingTrees.push({ obj: ag1L, phase: 0.2, amp: 0.025 });
    const ag1R = createAgavePlanter(this.terraMat, this.foliageMat);
    ag1R.position.set(7.6, 0, 10);
    world.add(ag1R);
    this.swayingTrees.push({ obj: ag1R, phase: 1.4, amp: 0.025 });

    // Lantern pedestals & cornice cap on Ch1 portal
    const lan1L = createLanternPedestal(this.marbleMat, this.goldMat);
    lan1L.position.set(-4.6, 0, -5.2);
    world.add(lan1L);
    const lan1R = createLanternPedestal(this.marbleMat, this.goldMat);
    lan1R.position.set(4.6, 0, -5.2);
    world.add(lan1R);

    const ch1Cornice = new THREE.Mesh(
      new THREE.BoxGeometry(13.4, 0.75, 2.9),
      this.marbleMat
    );
    ch1Cornice.position.set(0, 12.95, -8);
    ch1Cornice.castShadow = true;
    world.add(ch1Cornice);

    // Brass handles cleanly mounted on the wooden door panels
    const handleGeo = new THREE.TorusGeometry(0.16, 0.032, 8, 20);
    const hL = new THREE.Mesh(handleGeo, this.goldMat);
    hL.position.set(0.95, -0.2, 0.14);
    doorL.add(hL);
    const hR = new THREE.Mesh(handleGeo, this.goldMat);
    hR.position.set(-0.95, -0.2, 0.14);
    doorR.add(hR);

    this.addSunbeam(world, 0, 7.5, -5.5, 0.2);

    // =========================================================================
    // CHAPTER 2: Ascending Marble Staircase directly behind Ch1 Door (z = -10 to -36)
    // =========================================================================
    const steps = 20;
    for (let i = 0; i < steps; i++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(9.6, 0.5, 1.35),
        this.marbleMat
      );
      step.position.set(0, i * 0.46 + 0.25, -10.5 - i * 1.2);
      step.castShadow = true;
      step.receiveShadow = true;
      world.add(step);
    }

    // Sloped terracotta parapets flanking the staircase (rising from front z=-10 to back z=-36)
    const paraGeo = new THREE.BoxGeometry(1.3, 10.5, 26);
    const p2L = new THREE.Mesh(paraGeo, this.terraMat);
    p2L.position.set(-5.4, 2.2, -22);
    p2L.rotation.x = 0.365;
    p2L.castShadow = true;
    world.add(p2L);

    const p2R = p2L.clone();
    p2R.position.x = 5.4;
    world.add(p2R);

    // Solid terraced stone planter wings connected to the staircase parapets
    const terraceL = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 16, 12),
      this.marbleMat
    );
    terraceL.position.set(-8.6, -6.2, -16);
    terraceL.receiveShadow = true;
    terraceL.castShadow = true;
    world.add(terraceL);

    const terraceR = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 18, 12),
      this.marbleMat
    );
    terraceR.position.set(8.6, -4.5, -24);
    terraceR.receiveShadow = true;
    terraceR.castShadow = true;
    world.add(terraceR);

    // Solid staircase substructure cleanly tucked underneath the marble steps
    const stairBase = new THREE.Mesh(
      new THREE.BoxGeometry(11.8, 10, 26),
      this.terraMat
    );
    stairBase.position.set(0, -1.8, -23);
    stairBase.rotation.x = 0.365;
    world.add(stairBase);

    // Olive trees firmly planted on the connected stone terraces
    const o2L = createOliveTree(this.woodMat, this.foliageMat, 1.25);
    o2L.position.set(-8.4, 1.8, -16);
    world.add(o2L);
    this.swayingTrees.push({ obj: o2L, phase: 0.8, amp: 0.03 });

    const o2R = createOliveTree(this.woodMat, this.foliageMat, 1.15);
    o2R.position.set(8.4, 4.5, -24);
    world.add(o2R);
    this.swayingTrees.push({ obj: o2R, phase: 2.1, amp: 0.03 });

    // Chapter 2 Top Cream Stone Portal at z = -36, y = 9.2
    const ch2Portal = createTrueArch({
      width: 12.4,
      height: 13.5,
      depth: 2.4,
      archRadius: 3.1,
      archSpringY: 5.8,
      mat: this.marbleMat,
    });
    ch2Portal.position.set(0, 9.2, -36);
    world.add(ch2Portal);
    this.addSunbeam(world, 0, 15.5, -34, -0.22);

    // =========================================================================
    // CHAPTER 3: Circular Golden Orb Rotunda directly past Ch2 Portal (z = -56, y = 9.2)
    // =========================================================================
    const rotundaGroup = new THREE.Group();
    rotundaGroup.position.set(0, 9.2, -55);

    const rotundaBase = new THREE.Mesh(
      new THREE.CylinderGeometry(18.5, 19.5, 1.8, 56),
      this.marbleMat
    );
    rotundaBase.position.y = -0.9;
    rotundaBase.receiveShadow = true;
    rotundaGroup.add(rotundaBase);

    const rotundaPier = new THREE.Mesh(
      new THREE.CylinderGeometry(16.5, 14.5, 18, 32),
      this.terraMat
    );
    rotundaPier.position.y = -10.5;
    rotundaGroup.add(rotundaPier);

    const rotundaPool = new THREE.Mesh(
      new THREE.CircleGeometry(14.5, 48),
      this.waterMat
    );
    rotundaPool.rotation.x = -Math.PI / 2;
    rotundaPool.position.y = 0.06;
    rotundaGroup.add(rotundaPool);

    rotundaGroup.add(createPoolRim(14.5, this.marbleMat));

    // Connecting walkway bridge across the rotunda pool (left/right or central)
    const rotundaWalk = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.35, 36),
      this.marbleMat
    );
    rotundaWalk.position.y = 0.12;
    rotundaWalk.receiveShadow = true;
    rotundaGroup.add(rotundaWalk);

    // Curved colonnade arcs on left and right sides of the rotunda (leaving entry/exit open!)
    const colLeft = createCurvedColonnade({
      radius: 16.5,
      count: 6,
      arcSpan: Math.PI * 0.65,
      startAngle: Math.PI * 0.68,
      height: 9.4,
      mat: this.terraMat,
      trimMat: this.marbleMat,
    });
    rotundaGroup.add(colLeft);

    const colRight = createCurvedColonnade({
      radius: 16.5,
      count: 6,
      arcSpan: Math.PI * 0.65,
      startAngle: -Math.PI * 0.33,
      height: 9.4,
      mat: this.terraMat,
      trimMat: this.marbleMat,
    });
    rotundaGroup.add(colRight);

    const c3L = createCypress(this.woodMat, this.cypressMat, 7.2);
    c3L.position.set(-13.5, 0, -6);
    rotundaGroup.add(c3L);
    this.swayingTrees.push({ obj: c3L, phase: 0.4, amp: 0.028 });
    const c3R = createCypress(this.woodMat, this.cypressMat, 6.6);
    c3R.position.set(13.5, 0, -6);
    rotundaGroup.add(c3R);
    this.swayingTrees.push({ obj: c3R, phase: 1.9, amp: 0.028 });

    // Animated water ripple ring in rotunda pool
    const rip3 = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.58, 48),
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      })
    );
    rip3.rotation.x = -Math.PI / 2;
    rip3.position.y = 0.09;
    rotundaGroup.add(rip3);
    this.rippleRings.push({ mesh: rip3, phase: 0 });

    world.add(rotundaGroup);

    // =========================================================================
    // CHAPTER 4: Sweeping Curved Marble Bridge & Portal (z = -73 to -114)
    // =========================================================================
    const bridgeSegments = 18;
    for (let i = 0; i < bridgeSegments; i++) {
      const t = i / (bridgeSegments - 1);
      const x = Math.sin(t * Math.PI) * 7.5; // gentle S-curve returning to x=0
      const y = THREE.MathUtils.lerp(9.2, 6.5, t);
      const z = THREE.MathUtils.lerp(-74, -112, t);

      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 1.2, 2.75),
        this.marbleMat
      );
      tile.position.set(x, y - 0.6, z);
      tile.rotation.y = Math.cos(t * Math.PI) * -0.35;
      tile.receiveShadow = true;
      tile.castShadow = true;
      world.add(tile);

      // Supporting viaduct stone pier descending from every 3rd bridge segment
      if (i % 3 === 1) {
        const pier = new THREE.Mesh(
          new THREE.BoxGeometry(5.2, 18, 2.1),
          this.terraMat
        );
        pier.position.set(x, y - 9.8, z);
        pier.rotation.y = tile.rotation.y;
        world.add(pier);

        const planter = createAgavePlanter(this.terraMat, this.foliageMat);
        planter.position.set(x - 3.4, y, z);
        world.add(planter);
        this.swayingTrees.push({ obj: planter, phase: i * 0.5, amp: 0.025 });

        const lan = createLanternPedestal(this.marbleMat, this.goldMat);
        lan.position.set(x + 3.4, y, z);
        world.add(lan);
      }
    }

    // Solid landing terrace under Ch4 Portal
    const ch4Landing = new THREE.Mesh(
      new THREE.BoxGeometry(15, 16, 8),
      this.marbleMat
    );
    ch4Landing.position.set(0, -1.5, -114);
    ch4Landing.receiveShadow = true;
    world.add(ch4Landing);

    // Chapter 4 Terracotta Archway at z = -114, y = 6.5
    const ch4Portal = createTrueArch({
      width: 12.6,
      height: 13.0,
      depth: 2.5,
      archRadius: 3.1,
      archSpringY: 5.8,
      mat: this.terraMat,
    });
    ch4Portal.position.set(0, 6.5, -114);
    world.add(ch4Portal);

    const ch4Cornice = new THREE.Mesh(
      new THREE.BoxGeometry(13.5, 0.75, 3.0),
      this.marbleMat
    );
    ch4Cornice.position.set(0, 19.8, -114);
    world.add(ch4Cornice);
    this.addSunbeam(world, 0, 13.0, -112, 0.18);

    // =========================================================================
    // CHAPTER 5: Twin Circular Pools Plaza & Monumental Triple Portal (z = -116 to -152)
    // =========================================================================
    const ch5Group = new THREE.Group();
    ch5Group.position.set(0, 6.5, -134);

    const ch5Plaza = new THREE.Mesh(
      new THREE.BoxGeometry(30, 1.5, 38),
      this.marbleMat
    );
    ch5Plaza.position.y = -0.75;
    ch5Plaza.receiveShadow = true;
    ch5Group.add(ch5Plaza);

    const ch5Pier = new THREE.Mesh(
      new THREE.BoxGeometry(27, 18, 34),
      this.terraMat
    );
    ch5Pier.position.y = -10.5;
    ch5Group.add(ch5Pier);

    const pool5Geo = new THREE.CircleGeometry(6.5, 44);
    const pool5L = new THREE.Mesh(pool5Geo, this.waterMat);
    pool5L.rotation.x = -Math.PI / 2;
    pool5L.position.set(-7.8, 0.06, 2);
    ch5Group.add(pool5L);

    const pool5R = pool5L.clone();
    pool5R.position.x = 7.8;
    ch5Group.add(pool5R);

    const rim5L = createPoolRim(6.5, this.marbleMat);
    rim5L.position.set(-7.8, 0.14, 2);
    ch5Group.add(rim5L);
    const rim5R = createPoolRim(6.5, this.marbleMat);
    rim5R.position.set(7.8, 0.14, 2);
    ch5Group.add(rim5R);

    // Flanking cypresses & lantern pedestals in Ch5 courtyard
    const c5L = createCypress(this.woodMat, this.cypressMat, 7.6);
    c5L.position.set(-13.2, 0, -9);
    ch5Group.add(c5L);
    this.swayingTrees.push({ obj: c5L, phase: 0.7, amp: 0.026 });
    const c5R = createCypress(this.woodMat, this.cypressMat, 7.6);
    c5R.position.set(13.2, 0, -9);
    ch5Group.add(c5R);
    this.swayingTrees.push({ obj: c5R, phase: 2.3, amp: 0.026 });

    // Animated ripple rings in Ch5 twin pools
    [-7.8, 7.8].forEach((px, idx) => {
      const rip = new THREE.Mesh(
        new THREE.RingGeometry(1.1, 1.25, 40),
        new THREE.MeshBasicMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
        })
      );
      rip.rotation.x = -Math.PI / 2;
      rip.position.set(px, 0.09, 2);
      ch5Group.add(rip);
      this.rippleRings.push({ mesh: rip, phase: idx * 1.6 });
    });

    const lan5L = createLanternPedestal(this.marbleMat, this.goldMat);
    lan5L.position.set(-4.2, 0, -11.5);
    ch5Group.add(lan5L);
    const lan5R = createLanternPedestal(this.marbleMat, this.goldMat);
    lan5R.position.set(4.2, 0, -11.5);
    ch5Group.add(lan5R);

    // Connected side-wing classical pavilions linked by marble viaduct bridges
    const connectWing = (px, py, pz, rotY, bridgeTargetX, bridgeTargetZ) => {
      const pav = createClassicalPavilion(this.terraMat, this.marbleMat);
      pav.position.set(px, py, pz);
      pav.rotation.y = rotY;
      world.add(pav);

      const pavPier = new THREE.Mesh(
        new THREE.BoxGeometry(13.5, 22, 9.5),
        this.terraMat
      );
      pavPier.position.set(px, py - 11, pz);
      pavPier.rotation.y = rotY;
      world.add(pavPier);

      const dx = bridgeTargetX - px;
      const dz = bridgeTargetZ - pz;
      const len = Math.hypot(dx, dz);
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 1.1, len),
        this.marbleMat
      );
      bridge.position.set((px + bridgeTargetX) / 2, py - 0.5, (pz + bridgeTargetZ) / 2);
      bridge.rotation.y = Math.atan2(dx, dz);
      bridge.receiveShadow = true;
      world.add(bridge);
    };

    connectWing(-42, 9.2, -55, 0.15, -18, -55);
    connectWing(42, 9.2, -55, -0.15, 18, -55);

    // Monumental Triple-Stepped Portal at z = -150 (local z = -16)
    const outerWall = createTrueArch({
      width: 21.0,
      height: 16.5,
      depth: 2.8,
      archRadius: 5.4,
      archSpringY: 6.6,
      mat: this.terraMat,
    });
    outerWall.position.set(0, 0, -16);
    ch5Group.add(outerWall);

    const midStep = createTrueArch({
      width: 14.0,
      height: 12.6,
      depth: 3.1,
      archRadius: 4.2,
      archSpringY: 5.8,
      mat: this.marbleMat,
    });
    midStep.position.set(0, 0, -16);
    ch5Group.add(midStep);

    const innerStep = createTrueArch({
      width: 10.2,
      height: 10.4,
      depth: 3.35,
      archRadius: 3.2,
      archSpringY: 5.2,
      mat: this.terraMat,
    });
    innerStep.position.set(0, 0, -16);
    ch5Group.add(innerStep);

    this.addSunbeam(ch5Group, 0, 7.8, -14, -0.2);
    world.add(ch5Group);

    this.scene.add(world);
  }

  buildBirds() {
    const birdMat = new THREE.MeshBasicMaterial({
      color: '#222831',
      side: THREE.DoubleSide,
    });
    const wingGeo = new THREE.PlaneGeometry(0.95, 0.28);

    for (let i = 0; i < 18; i++) {
      const bird = new THREE.Group();
      const leftW = new THREE.Mesh(wingGeo, birdMat);
      leftW.position.x = -0.45;
      const rightW = new THREE.Mesh(wingGeo, birdMat);
      rightW.position.x = 0.45;
      bird.add(leftW, rightW);

      const ang = (i / 18) * Math.PI * 2;
      const rad = 28 + (i % 4) * 12;
      bird.position.set(
        Math.cos(ang) * rad,
        21 + (i % 5) * 3.2,
        Math.sin(ang) * rad - 80
      );
      this.scene.add(bird);
      this.birds.push({
        group: bird,
        leftW,
        rightW,
        ang,
        rad,
        y: bird.position.y,
        speed: 0.14 + (i % 3) * 0.04,
      });
    }
  }

  buildDustMotes() {
    const count = 260;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 80;
      pos[i * 3 + 1] = 1 + Math.random() * 24;
      pos[i * 3 + 2] = 20 - Math.random() * 190;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: '#fff1d6',
      size: 0.24,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustMotes = new THREE.Points(geo, mat);
    this.scene.add(this.dustMotes);
  }

  buildStoryEmbers() {
    const count = 240;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 80;
      pos[i * 3 + 1] = 1 + Math.random() * 24;
      pos[i * 3 + 2] = 20 - Math.random() * 190;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: '#f2c27a',
      size: 0.52,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.embers = new THREE.Points(geo, mat);
    this.scene.add(this.embers);
  }

  initCameraSpline() {
    // Continuous linear promenade spline:
    // Ch1 (z: 14 -> -6) -> through Ch1 Door -> Ch2 Stairs (z: -10 -> -34) ->
    // through Ch2 Portal -> Ch3 Orb Rotunda (z: -38 -> -70) ->
    // Ch4 Curved Bridge (z: -74 -> -112) -> through Ch4 Portal -> Ch5 Twin Pools (z: -116 -> -134)
    this.camCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 3.8, 13.5),   // Ch1 Entry Plaza
        new THREE.Vector3(0, 3.6, -2.0),   // Approaching Ch1 Open Doors
        new THREE.Vector3(0, 4.5, -11.5),  // Passing through Ch1 Door onto Stairs
        new THREE.Vector3(0, 10.6, -27.5), // Ch2 Climbing Marble Steps
        new THREE.Vector3(0, 12.5, -39.5), // Stepping through Ch2 Portal
        new THREE.Vector3(2.8, 13.4, -54), // Ch3 Inside Rotunda & Colonnade
        new THREE.Vector3(0, 12.4, -69),   // Exiting Rotunda onto Bridge
        new THREE.Vector3(7.2, 10.8, -93), // Ch4 Gliding along Curved Bridge
        new THREE.Vector3(0, 9.6, -111),   // Approaching Ch4 Portal
        new THREE.Vector3(0, 9.8, -124),   // Ch5 Twin Pools Courtyard
        new THREE.Vector3(0, 10.2, -148),  // Passing through Ch5 Monumental Portal
        new THREE.Vector3(42, 12.0, -75),  // Return cloud-arc back to Ch1
      ],
      true,
      'catmullrom',
      0.5
    );

    this.lookCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 4.4, -8),     // Ch1 Archway
        new THREE.Vector3(0, 4.6, -18),    // Through Door toward Stairs
        new THREE.Vector3(0, 8.8, -32),    // Up the Marble Steps
        new THREE.Vector3(0, 13.2, -45),   // Through Ch2 Portal
        new THREE.Vector3(0, 13.5, -55),   // Rotunda Center
        new THREE.Vector3(0, 12.8, -68),   // Far side of Rotunda
        new THREE.Vector3(6.5, 9.2, -92),  // Along Curved Bridge
        new THREE.Vector3(0, 9.5, -114),   // Ch4 Portal
        new THREE.Vector3(0, 10.2, -138),  // Through Ch4 Portal to Ch5 Plaza
        new THREE.Vector3(0, 11.2, -152),  // Monumental Triple Portal
        new THREE.Vector3(8, 11.5, -165),  // Beyond Monumental Portal
        new THREE.Vector3(0, 4.4, -8),     // Turning back to Ch1 Archway
      ],
      true,
      'catmullrom',
      0.5
    );
  }

  setScrollProgress(p) {
    this.targetProgress = ((p % 1) + 1) % 1;
  }

  setStoryMode(active) {
    this.targetStoryMix = active ? 1 : 0;
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.composer.setSize(window.innerWidth, window.innerHeight);
  }

  render() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // Shortest-path circular lerp on progress
    let diff = this.targetProgress - this.progress;
    if (diff > 0.5) diff -= 1;
    if (diff < -0.5) diff += 1;
    const velocity = diff * 0.085;
    this.progress = ((this.progress + velocity) % 1 + 1) % 1;

    this.storyMix += (this.targetStoryMix - this.storyMix) * 0.045;
    this.skyMat.uniforms.uStoryMix.value = this.storyMix;
    this.waterMat.uniforms.uTime.value = t;
    this.waterMat.uniforms.uStoryMix.value = this.storyMix;
    this.sunbeamMat.uniforms.uTime.value = t;
    this.sunbeamMat.uniforms.uStoryMix.value = this.storyMix;

    this.scene.fog.color.lerpColors(
      this.dayFogColor,
      this.nightFogColor,
      this.storyMix
    );
    this.sunLight.intensity = THREE.MathUtils.lerp(2.55, 0.32, this.storyMix);
    this.hemiLight.intensity = THREE.MathUtils.lerp(1.05, 0.22, this.storyMix);
    this.bloomPass.strength = THREE.MathUtils.lerp(0.28, 0.72, this.storyMix);
    this.embers.material.opacity = this.storyMix * 0.9;
    this.dustMotes.material.opacity = (1 - this.storyMix) * 0.45;
    this.dustMotes.rotation.y += dt * 0.012;

    // Camera along continuous promenade spline (uniform control-point parameterization)
    const camPos = this.camCurve.getPoint(this.progress);
    const lookPos = this.lookCurve.getPoint(this.progress);
    this.camera.position.set(
      camPos.x + this.mouseX * 0.85,
      camPos.y - this.mouseY * 0.45 + Math.sin(t * 0.7) * 0.1,
      camPos.z
    );
    this.camera.lookAt(lookPos);
    this.camera.rotation.z += THREE.MathUtils.clamp(velocity * 1.1, -0.05, 0.05);

    // Chapter 1 animated wooden doors swing wide open inward against the archway
    if (this.ch1Doors) {
      const approach = THREE.MathUtils.clamp(this.progress / 0.16, 0, 1);
      const openAngle = 1.28 + approach * 0.22 + Math.sin(t * 0.6) * 0.03;
      this.ch1Doors.pivotL.rotation.y = openAngle;
      this.ch1Doors.pivotR.rotation.y = -openAngle;
    }

    // Gentle wind sway on trees & plants
    for (const item of this.swayingTrees) {
      item.obj.rotation.z = Math.sin(t * 1.35 + item.phase) * item.amp;
      item.obj.rotation.x = Math.cos(t * 1.05 + item.phase) * item.amp * 0.6;
    }

    // Expanding water ripple rings in circular pools
    for (const r of this.rippleRings) {
      const cycle = ((t * 0.38 + r.phase) % 1 + 1) % 1;
      const sc = 0.6 + cycle * 2.8;
      r.mesh.scale.set(sc, sc, 1);
      r.mesh.material.opacity = (1 - cycle) * 0.34;
    }

    // Animate birds
    for (const b of this.birds) {
      b.ang += dt * b.speed;
      b.group.position.x = Math.cos(b.ang) * b.rad;
      b.group.position.z = Math.sin(b.ang) * b.rad - 80;
      b.group.rotation.y = -b.ang;
      const flap = Math.sin(t * 7.5 + b.ang * 3) * 0.45;
      b.leftW.rotation.z = flap;
      b.rightW.rotation.z = -flap;
    }

    // Gentle cloud drift
    for (const c of this.clouds) {
      c.sprite.position.x = c.baseX + Math.sin(t * c.speed + c.phase) * 4.2;
    }

    this.composer.render();
  }
}
