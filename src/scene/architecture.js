import * as THREE from 'three';

/**
 * Creates a true Mediterranean semicircular archway using ExtrudeGeometry with bevels.
 */
export function createTrueArch({
  width = 10,
  height = 12,
  depth = 2.2,
  archRadius = 2.7,
  archSpringY = 5.4,
  mat,
}) {
  const shape = new THREE.Shape();
  const hw = width / 2;

  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  // Inner arch cutout
  const hole = new THREE.Path();
  hole.moveTo(-archRadius, 0);
  hole.lineTo(-archRadius, archSpringY);
  hole.absarc(0, archSpringY, archRadius, Math.PI, 0, true);
  hole.lineTo(archRadius, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.08,
    curveSegments: 32,
  });
  geo.translate(0, 0, -depth / 2);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Creates a curved colonnade wall with multiple arched openings.
 */
export function createCurvedColonnade({
  radius = 15.5,
  count = 9,
  arcSpan = Math.PI * 1.15,
  startAngle = -Math.PI * 0.88,
  height = 9.5,
  mat,
  trimMat,
}) {
  const group = new THREE.Group();
  const stepAng = arcSpan / (count - 1);

  for (let i = 0; i < count; i++) {
    const ang = startAngle + i * stepAng;
    const x = Math.cos(ang) * radius;
    const z = Math.sin(ang) * radius;

    // Pier with base plinth and capital
    const pierGroup = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.7, 1.75),
      trimMat
    );
    base.position.y = 0.35;
    base.castShadow = true;
    base.receiveShadow = true;
    pierGroup.add(base);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.72, height - 1.3, 12),
      mat
    );
    shaft.position.y = (height - 1.3) / 2 + 0.7;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    pierGroup.add(shaft);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.6, 1.8),
      trimMat
    );
    cap.position.y = height - 0.3;
    cap.castShadow = true;
    pierGroup.add(cap);

    pierGroup.position.set(x, 0, z);
    pierGroup.lookAt(0, 0, 0);
    group.add(pierGroup);
  }

  // Curved entablature ring
  const entablature = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.92, 12, 64, arcSpan + 0.08),
    mat
  );
  entablature.rotation.x = Math.PI / 2;
  entablature.rotation.z = -startAngle - arcSpan - 0.04;
  entablature.position.y = height + 0.45;
  entablature.castShadow = true;
  group.add(entablature);

  return group;
}

/**
 * Sculpted Mediterranean agave plant in a terracotta planter.
 */
export function createAgavePlanter(potMat, leafMat) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.6, 1.15, 16),
    potMat
  );
  pot.position.y = 0.58;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.08, 8, 20),
    potMat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.15;
  g.add(rim);

  // Rosette blades
  const bladeGeo = new THREE.ConeGeometry(0.16, 1.25, 5);
  bladeGeo.translate(0, 0.62, 0);
  for (let ring = 0; ring < 2; ring++) {
    const blades = ring === 0 ? 7 : 5;
    const tilt = ring === 0 ? 0.68 : 0.32;
    for (let i = 0; i < blades; i++) {
      const ang = (i / blades) * Math.PI * 2 + ring * 0.4;
      const blade = new THREE.Mesh(bladeGeo, leafMat);
      blade.position.y = 1.05;
      blade.rotation.order = 'YXZ';
      blade.rotation.y = ang;
      blade.rotation.x = tilt;
      blade.castShadow = true;
      g.add(blade);
    }
  }
  return g;
}

/**
 * Sculpted Mediterranean olive tree.
 */
export function createOliveTree(woodMat, foliageMat, scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.34 * scale, 2.6 * scale, 9),
    woodMat
  );
  trunk.position.y = 1.3 * scale;
  trunk.rotation.z = 0.06;
  trunk.castShadow = true;
  g.add(trunk);

  const puffs = [
    [0, 2.8, 0, 1.25],
    [-0.75, 2.5, 0.35, 0.95],
    [0.8, 2.6, -0.3, 1.0],
    [0.2, 3.25, 0.45, 0.85],
    [-0.35, 3.1, -0.5, 0.82],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(pr * scale, 1),
      foliageMat
    );
    crown.position.set(px * scale, py * scale, pz * scale);
    crown.scale.y = 0.72;
    crown.castShadow = true;
    g.add(crown);
  }
  return g;
}

/**
 * Tall slender Mediterranean cypress tree.
 */
export function createCypress(woodMat, cypressMat, height = 6.5) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 1.2, 8),
    woodMat
  );
  trunk.position.y = 0.6;
  g.add(trunk);

  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.85 - i * 0.18, height * (0.55 + i * 0.15), 12),
      cypressMat
    );
    cone.position.y = 1.6 + i * (height * 0.22);
    cone.castShadow = true;
    g.add(cone);
  }
  return g;
}

/**
 * Sculpted stone pedestal with a warm gilded lantern/brazier.
 */
export function createLanternPedestal(stoneMat, goldMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.35, 1.15),
    stoneMat
  );
  base.position.y = 0.175;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 1.65, 0.78),
    stoneMat
  );
  shaft.position.y = 1.17;
  shaft.castShadow = true;
  g.add(shaft);

  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.22, 1.05),
    stoneMat
  );
  cap.position.y = 2.1;
  cap.castShadow = true;
  g.add(cap);

  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.24, 0.28, 12),
    goldMat
  );
  bowl.position.y = 2.34;
  g.add(bowl);

  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 14),
    new THREE.MeshBasicMaterial({ color: '#ffe4b5' })
  );
  flame.position.y = 2.6;
  g.add(flame);

  return g;
}

/**
 * Circular marble coping rim around reflecting pools.
 */
export function createPoolRim(radius, mat) {
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.32, 10, 56),
    mat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.14;
  rim.receiveShadow = true;
  rim.castShadow = true;
  return rim;
}

/**
 * Distant classical pavilion silhouette floating in the clouds.
 */
export function createClassicalPavilion(terraMat, marbleMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(14, 1.6, 10),
    marbleMat
  );
  base.position.y = 0.8;
  g.add(base);

  for (let x = -5; x <= 5; x += 2.5) {
    for (let z = -3.5; z <= 3.5; z += 7) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.38, 6.2, 10),
        marbleMat
      );
      col.position.set(x, 4.7, z);
      g.add(col);
    }
  }

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(14.8, 1.4, 10.8),
    terraMat
  );
  roof.position.y = 8.5;
  g.add(roof);

  return g;
}
