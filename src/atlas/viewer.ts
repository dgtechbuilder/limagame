import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Marker, View } from './types';

/* The atlas's 3D stage, outside React: a studio-lit model on a stand that the player turns and zooms, with its
   marker spots stuck to the surface. Ideas kept from the Seed Atlas (lima-seed-fork/src/three):
   - a GLB is planted on the stand and lifted a little clear of it, and its markers are written in that space;
   - each marker is "welded" to the surface once: a ray down the resting view finds the skin, so a dot does not float
     and slide as the model turns; the surface's facing then fades a dot that turns away (no ray casts per frame);
   - it draws only while something moves, so a still model costs nothing.
   WebGL (the farm's renderer), not the Seed Atlas's WebGPU. */

export interface Dot {
  id: string;
  x: number;
  y: number;
  /** 0 hidden (facing away or off-screen) to 1 */
  alpha: number;
}

const BASE: string = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './';
let gltf: GLTFLoader | null = null;
function loader() {
  if (!gltf) {
    const draco = new DRACOLoader().setDecoderPath(`${BASE}atlas/draco/`);
    draco.setWorkerLimit(2);
    gltf = new GLTFLoader().setDRACOLoader(draco);
  }
  return gltf;
}
const glbCache = new Map<string, Promise<THREE.Object3D>>();
function loadGlb(url: string) {
  let p = glbCache.get(url);
  if (!p) {
    p = loader()
      .loadAsync(url)
      .then(g => g.scene);
    p.catch(() => glbCache.delete(url));
    glbCache.set(url, p);
  }
  return p.then(s => s.clone(true));
}

/** A soft round shadow for under the model. */
function blobTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(60,35,15,0.42)');
  grad.addColorStop(0.55, 'rgba(60,35,15,0.16)');
  grad.addColorStop(1, 'rgba(60,35,15,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

interface Spot {
  id: string;
  pos: THREE.Vector3;
  normal: THREE.Vector3;
}

const LIFT = 0.075;

export class AtlasStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  private controls: OrbitControls;
  private holder = new THREE.Group();
  private stand = new THREE.Group();
  private spots: Spot[] = [];
  private raf = 0;
  private dirty = true;
  private tween: { from: THREE.Spherical; to: THREE.Spherical; t0: number; ms: number } | null = null;
  private ro: ResizeObserver;
  private token = 0;
  private radius = 1;
  private target = new THREE.Vector3();
  private disposed = false;
  private env: THREE.Texture;

  constructor(
    private canvas: HTMLCanvasElement,
    private onFrame: (dots: Dot[]) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    // a soft room for metal to reflect (steel looks black without one); kept low so it does not wash out the seeds
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.env;
    this.scene.environmentIntensity = 0.55;
    // studio light: key from the upper left, a low fill, little rim (the Seed Atlas's measured rig)
    this.scene.add(new THREE.HemisphereLight('#fff6e6', '#b59a78', 1.25));
    const key = new THREE.DirectionalLight('#fff1dc', 2.6);
    key.position.set(-3, 4, 3);
    const fill = new THREE.DirectionalLight('#e3ecff', 0.55);
    fill.position.set(3, 1.5, 2);
    const back = new THREE.DirectionalLight('#ffffff', 0.35);
    back.position.set(0, 2, -4);
    this.camera.add(key, fill);
    this.scene.add(this.camera, back, this.holder, this.stand);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.12;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.8;
    this.controls.addEventListener('change', () => (this.dirty = true));
    this.controls.addEventListener('start', () => (this.tween = null));
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement ?? canvas);
    this.resize();
    const loop = () => {
      this.raf = requestAnimationFrame(loop);
      this.tick();
    };
    loop();
  }

  private resize() {
    const box = (this.canvas.parentElement ?? this.canvas).getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width));
    const h = Math.max(1, Math.round(box.height));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  /** Puts a view on the stand. Resolves when it is showing (its markers welded). */
  async show(view: View): Promise<void> {
    const my = ++this.token;
    let root: THREE.Object3D;
    let normalized = false;
    if ('glb' in view.model) {
      root = await loadGlb(view.model.glb);
      normalized = true;
    } else root = view.model.build();
    if (my !== this.token || this.disposed) return;
    this.clear();
    root.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    if (normalized) {
      // the Seed Atlas's space: centred on x/z, the base lifted clear of the stand by 7.5% of the height
      root.position.x -= center.x;
      root.position.z -= center.z;
      root.position.y -= box.min.y - size.y * LIFT;
      center.x = center.z = 0;
    }
    this.holder.add(root);
    this.holder.updateWorldMatrix(true, true);
    const height = size.y * (normalized ? 1 + LIFT : 1);
    const foot = Math.max(size.x, size.z);
    this.radius = Math.max(size.length() * 0.5, 1e-3);
    // the stand: a low cream plinth and a soft shadow
    const plinthR = foot * 0.62;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(plinthR, plinthR * 1.04, plinthR * 0.08, 48), new THREE.MeshStandardMaterial({ color: '#efdfc2', roughness: 0.9 }));
    const base = normalized ? 0 : box.min.y;
    plinth.position.set(center.x, base - plinthR * 0.04, center.z);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(foot * 1.25, foot * 1.25), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.set(center.x, base + 0.001 * foot, center.z);
    this.stand.add(plinth, blob);
    // the camera: fitted to the model, at the view's resting angle
    this.target.set(center.x, (normalized ? 0 : box.min.y) + height * (view.targetY ?? 0.5), center.z);
    const fit = (this.radius / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2))) * 1.08 * (view.zoom ?? 1);
    const fitW = fit / Math.min(1, this.camera.aspect);
    const dist = Math.max(fit, fitW * 0.85);
    this.camera.near = dist / 100;
    this.camera.far = dist * 20;
    this.camera.updateProjectionMatrix();
    this.controls.target.copy(this.target);
    this.controls.minDistance = dist * 0.4;
    this.controls.maxDistance = dist * 2.2;
    this.controls.maxPolarAngle = Math.PI * 0.62;
    const rest = new THREE.Spherical(dist, Math.PI / 2 - view.pitch, view.yaw);
    this.camera.position.setFromSpherical(rest).add(this.target);
    this.camera.lookAt(this.target);
    this.controls.update();
    this.weld(root, view.markers, rest);
    this.dirty = true;
  }

  /** Sticks each marker to the skin of the model: one ray down the resting view, then a ring of tries if it misses. */
  private weld(root: THREE.Object3D, markers: Marker[], rest: THREE.Spherical) {
    const ray = new THREE.Raycaster();
    const view = new THREE.Vector3().setFromSpherical(new THREE.Spherical(1, rest.phi, rest.theta));
    const side = new THREE.Vector3().crossVectors(view, new THREE.Vector3(0, 1, 0)).normalize();
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    const up = new THREE.Vector3().crossVectors(side, view).normalize();
    const r = this.radius;
    this.spots = markers.map(m => {
      const p = this.holder.localToWorld(new THREE.Vector3(...m.at));
      const tries: THREE.Vector3[] = [p.clone()];
      for (const ring of [0.03, 0.06, 0.1])
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          tries.push(p.clone().addScaledVector(side, Math.cos(a) * ring * r).addScaledVector(up, Math.sin(a) * ring * r));
        }
      for (const q of tries) {
        ray.set(q.clone().addScaledVector(view, r * 3), view.clone().negate());
        const hits = ray.intersectObject(root, true).filter(h => h.face);
        if (!hits.length) continue;
        // the skin nearest the written spot (not a part that happens to stand in front of it), else the first skin
        const near = [...hits].sort((a, b) => a.point.distanceTo(q) - b.point.distanceTo(q))[0];
        const pick = near.point.distanceTo(q) < r * 0.35 ? near : hits[0];
        const n = pick.face!.normal.clone().transformDirection(pick.object.matrixWorld);
        if (n.dot(view) < 0) n.negate();
        return { id: m.id, pos: pick.point.clone().addScaledVector(n, r * 0.006), normal: n };
      }
      return { id: m.id, pos: p, normal: view.clone() };
    });
  }

  /** Draws again (the dots were just put on the page and need their places). */
  redraw() {
    this.dirty = true;
  }

  /** Turns the camera round to face a marker, without moving closer or further. */
  focus(id: string) {
    const s = this.spots.find(x => x.id === id);
    if (!s) return;
    const from = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.target));
    const dir = s.normal.clone();
    dir.y = THREE.MathUtils.clamp(dir.y, -0.2, 0.6);
    const to = new THREE.Spherical().setFromVector3(dir.normalize());
    to.radius = from.radius;
    to.phi = THREE.MathUtils.clamp(to.phi, 0.35, Math.PI * 0.6);
    // the short way round
    while (to.theta - from.theta > Math.PI) to.theta -= Math.PI * 2;
    while (to.theta - from.theta < -Math.PI) to.theta += Math.PI * 2;
    this.tween = { from, to, t0: performance.now(), ms: 650 };
  }

  private tick() {
    if (this.tween) {
      const { from, to, t0, ms } = this.tween;
      const k = Math.min(1, (performance.now() - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const s = new THREE.Spherical(from.radius + (to.radius - from.radius) * e, from.phi + (to.phi - from.phi) * e, from.theta + (to.theta - from.theta) * e);
      this.camera.position.setFromSpherical(s).add(this.target);
      this.camera.lookAt(this.target);
      if (k >= 1) this.tween = null;
      this.dirty = true;
    }
    if (this.controls.update()) this.dirty = true;
    if (!this.dirty) return;
    this.dirty = false;
    this.renderer.render(this.scene, this.camera);
    const w = this.renderer.domElement.clientWidth;
    const h = this.renderer.domElement.clientHeight;
    const eye = this.camera.position;
    const v = new THREE.Vector3();
    const to = new THREE.Vector3();
    this.onFrame(
      this.spots.map(s => {
        v.copy(s.pos).project(this.camera);
        to.copy(eye).sub(s.pos).normalize();
        const facing = s.normal.dot(to);
        const off = v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05;
        return { id: s.id, x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, alpha: off ? 0 : THREE.MathUtils.clamp((facing + 0.1) / 0.35, 0, 1) };
      }),
    );
  }

  private clear() {
    for (const o of [...this.holder.children, ...this.stand.children]) {
      o.removeFromParent();
      o.traverse(x => {
        const mesh = x as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
      });
    }
    this.spots = [];
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.controls.dispose();
    this.clear();
    this.env.dispose();
    this.renderer.dispose();
  }
}
