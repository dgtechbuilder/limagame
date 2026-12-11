import * as THREE from 'three';

/* A small kit for the atlas's built models (tools, machines, tanks, animals): coloured three.js shapes placed in
   metres, so a model is a short list of parts and its marker spots are written in the same numbers.
   A model stands on y = 0 and faces +z (the camera's front). */

export type V3 = [number, number, number];

const MATS = new Map<string, THREE.MeshStandardMaterial>();
/** A shared material: a colour, how metallic, how rough. */
export function mat(color: string, metal = 0, rough = 0.7) {
  const key = `${color}|${metal}|${rough}`;
  let m = MATS.get(key);
  if (!m) MATS.set(key, (m = new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough })));
  return m;
}

/** Colours the models share. */
export const K = {
  wood: mat('#a8743c', 0, 0.8),
  woodDark: mat('#7a5128', 0, 0.85),
  steel: mat('#a9b2ba', 0.75, 0.35),
  steelDark: mat('#5f676e', 0.7, 0.45),
  blade: mat('#c9d0d6', 0.85, 0.25),
  rubber: mat('#26272a', 0, 0.9),
  black: mat('#1c1c1e', 0, 0.6),
  red: mat('#c8372d', 0.2, 0.5),
  green: mat('#2f8f4e', 0.2, 0.5),
  yellow: mat('#f2b81b', 0.15, 0.5),
  blue: mat('#2f7fc4', 0.1, 0.5),
  orange: mat('#e8742a', 0.15, 0.5),
  white: mat('#f4f1ea', 0, 0.6),
  glass: mat('#bfe3ee', 0.1, 0.1),
  plastic: mat('#e9e4d6', 0, 0.55),
};

type Rot = V3 | undefined;

function put(geo: THREE.BufferGeometry, m: THREE.Material, p: V3, r?: Rot, s?: V3) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(...p);
  if (r) mesh.rotation.set(...r);
  if (s) mesh.scale.set(...s);
  return mesh;
}

/** A model being built: add parts, then take `g`. */
export class Kit {
  g = new THREE.Group();
  add(o: THREE.Object3D) {
    this.g.add(o);
    return o;
  }
  /** a box: centre, size */
  box(m: THREE.Material, p: V3, size: V3, r?: Rot) {
    return this.add(put(new THREE.BoxGeometry(...size), m, p, r));
  }
  /** a rounded box (a few bevels): centre, size, corner radius */
  rbox(m: THREE.Material, p: V3, size: V3, radius: number, r?: Rot) {
    const [w, h, d] = size;
    const rr = Math.min(radius, w / 2, h / 2);
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2 + rr, -h / 2);
    sh.lineTo(w / 2 - rr, -h / 2);
    sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr);
    sh.lineTo(w / 2, h / 2 - rr);
    sh.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2);
    sh.lineTo(-w / 2 + rr, h / 2);
    sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr);
    sh.lineTo(-w / 2, -h / 2 + rr);
    sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2);
    const b = Math.min(rr * 0.6, d / 4);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 });
    geo.translate(0, 0, -(d - 2 * b) / 2);
    return this.add(put(geo, m, p, r));
  }
  /** a cylinder along y unless rotated: centre, radius, height (radiusTop for a taper) */
  cyl(m: THREE.Material, p: V3, radius: number, height: number, r?: Rot, radiusTop = radius, seg = 20) {
    return this.add(put(new THREE.CylinderGeometry(radiusTop, radius, height, seg), m, p, r));
  }
  /** a rod from a to b */
  rod(m: THREE.Material, a: V3, b: V3, radius: number, seg = 10) {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const len = va.distanceTo(vb);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, seg), m);
    mesh.position.copy(va).add(vb).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.sub(va).normalize());
    return this.add(mesh);
  }
  sphere(m: THREE.Material, p: V3, radius: number, s?: V3, r?: Rot) {
    return this.add(put(new THREE.SphereGeometry(radius, 20, 14), m, p, r, s));
  }
  cone(m: THREE.Material, p: V3, radius: number, height: number, r?: Rot, seg = 16) {
    return this.add(put(new THREE.ConeGeometry(radius, height, seg), m, p, r));
  }
  /** a ring in the xy plane unless rotated */
  torus(m: THREE.Material, p: V3, radius: number, tube: number, r?: Rot, arc = Math.PI * 2) {
    return this.add(put(new THREE.TorusGeometry(radius, tube, 10, 28, arc), m, p, r));
  }
  /** a smooth tube through points */
  tube(m: THREE.Material, pts: V3[], radius: number, closed = false) {
    const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), closed);
    return this.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(16, pts.length * 10), radius, 10, closed), m));
  }
  /** a turned shape around y: [radius, height] pairs */
  lathe(m: THREE.Material, p: V3, profile: [number, number][], r?: Rot, seg = 28) {
    return this.add(put(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg), m, p, r));
  }
  /** a flat shape (x, y outline) given a thickness along z */
  plate(m: THREE.Material, p: V3, outline: [number, number][], depth: number, r?: Rot) {
    const sh = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
    geo.translate(0, 0, -depth / 2);
    return this.add(put(geo, m, p, r));
  }
  /** a wheel facing x: tyre, rim and hub */
  wheel(p: V3, radius: number, width: number, rim: THREE.Material = K.yellow) {
    const w = new THREE.Group();
    w.position.set(...p);
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.78, radius * 0.22, 12, 32), K.rubber);
    tyre.scale.set(1, 1, width / (radius * 0.44));
    tyre.rotation.y = Math.PI / 2;
    w.add(tyre);
    // the tread: little blocks round the tyre
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(width * 0.9, radius * 0.08, radius * 0.16), K.rubber);
      lug.position.set(0, Math.cos(a) * radius, Math.sin(a) * radius);
      lug.rotation.x = -a;
      w.add(lug);
    }
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, width * 0.5, 24), rim);
    disc.rotation.z = Math.PI / 2;
    w.add(disc);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, width * 0.7, 12), K.steelDark);
    hub.rotation.z = Math.PI / 2;
    w.add(hub);
    return this.add(w);
  }
  /** a concave disc (plough or harrow), facing x, tilted by `tilt` around y */
  disc(m: THREE.Material, p: V3, radius: number, tilt = 0) {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const r = (i / 10) * radius;
      pts.push(new THREE.Vector2(r, (r * r) / (radius * 4)));
    }
    const geo = new THREE.LatheGeometry(pts, 28);
    const face = (m as THREE.MeshStandardMaterial).clone();
    face.side = THREE.DoubleSide;
    const mesh = new THREE.Mesh(geo, face);
    mesh.position.set(...p);
    mesh.rotation.set(0, tilt, Math.PI / 2);
    return this.add(mesh);
  }
}

/** A built model turned as a whole (a tool laid at an angle): the group, and the same turn for marker spots. */
export function turned(g: THREE.Object3D, r: V3, offset: V3 = [0, 0, 0]) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...offset), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1));
  const outer = new THREE.Group();
  g.applyMatrix4(m);
  outer.add(g);
  return outer;
}

/** A spot written in a tool's own (unturned) space, moved by the same turn as `turned`. */
export function spot(r: V3, offset: V3 = [0, 0, 0]) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...offset), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1));
  return (x: number, y: number, z: number): V3 => {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(m);
    return [v.x, v.y, v.z];
  };
}
