/* The wind in the 3D farm's plants. Every plant geometry built in crops.ts carries an `aSway` attribute (how far the
   point leans, how much it flutters, and the plant's own phase); this material bends those points in the vertex
   shader. One shared clock moves them all, so a whole farm in the wind costs nothing per plant on the main thread.

   The motion follows Dean's reference recording (2026-12-26): each plant leans a few percent of its height and back
   in a little over two seconds, out of step with its neighbours, with the leaf tips trembling on top. */

import * as THREE from 'three';

const WIND = {
  limaWindTime: { value: 0 },
  limaWindPower: { value: 1 },
};

/** Moves the wind on (once a frame). */
export function setWindTime(seconds: number) {
  WIND.limaWindTime.value = seconds;
}

/** How hard it blows: 1 as drawn, 0 still (Settings → Reduce motion). */
export function setWindPower(power: number) {
  WIND.limaWindPower.value = power;
}

/** The wind as it stands (for the play-tests). */
export const windNow = () => ({ time: WIND.limaWindTime.value, power: WIND.limaWindPower.value });

const HEAD = `#include <common>
attribute vec3 aSway;
uniform float limaWindTime;
uniform float limaWindPower;`;

/* aSway.x: lean in metres · aSway.y: flutter in metres · aSway.z: phase. `at` is where the point stands on the farm,
   so gusts travel across the beds. */
const BEND = `#include <begin_vertex>
{
  vec4 limaAt = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    limaAt = instanceMatrix * limaAt;
  #endif
  limaAt = modelMatrix * limaAt;
  float t = limaWindTime;
  float ph = aSway.z + limaAt.x * 0.45;
  float gust = 0.7 + 0.3 * sin( t * 0.6 - limaAt.x * 0.22 - limaAt.z * 0.15 );
  float lean = 0.7 * sin( t * 2.7 - ph ) + 0.3 * sin( t * 1.6 + ph * 1.7 ) + 0.2;
  float tremble = sin( t * 6.1 + ph * 3.1 + position.y * 9.0 );
  transformed.x += limaWindPower * gust * ( aSway.x * lean + aSway.y * tremble );
  transformed.z += limaWindPower * gust * ( aSway.x * 0.4 * cos( t * 2.1 + ph ) + aSway.y * 0.5 * tremble );
  transformed.y += limaWindPower * gust * aSway.y * 0.6 * sin( t * 5.3 + ph * 2.3 );
}`;

function bend<M extends THREE.Material>(m: M, key: string): M {
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, WIND);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', HEAD).replace('#include <begin_vertex>', BEND);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

/** The plants' material: flat facets, a colour per vertex, both sides of a leaf drawn, bending in the wind. */
export const swayMaterial = () => bend(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), 'lima-sway');

let depth: THREE.MeshDepthMaterial | null = null;
/** The same bend for the plants' shadows (a mesh's customDepthMaterial), so a shadow moves with its plant. */
export function swayDepth() {
  depth ??= bend(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'lima-sway-depth');
  return depth;
}
