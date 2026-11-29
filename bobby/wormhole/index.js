import * as THREE from 'three';
import { EffectComposer } from 'jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'jsm/postprocessing/RenderPass.js';
import { VRButton } from 'jsm/webxr/VRButton.js';
import spline from "./spline.js";
import { UnrealBloomPass } from "jsm/postprocessing/UnrealBloomPass.js"

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.02);
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 100);
camera.position.set(0, 1, 5);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(w, h);
renderer.xr.enabled = true; // ОБЯЗАТЕЛЬНО для VR
document.body.appendChild(renderer.domElement);

document.body.appendChild(VRButton.createButton(renderer));

// --- Пол (чтобы в VR было ощущение пространства) ---
const floorGeometry = new THREE.PlaneGeometry(20, 20);
const floorMaterial = new THREE.MeshPhysicalMaterial({
    color: 'lightgreen',
    roughness: 0.8,
});
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1;
scene.add(floor);

// some figure
// const geometry = new THREE.BoxGeometry();
// // --- задаём материал из которого "сделан" объект и его цвет ---
// const material = new THREE.MeshLambertMaterial({ color: 'orange' });

// create a line geometry from the spline
const points = spline.getPoints(100);
const geometry = new THREE.BufferGeometry().setFromPoints(points);
const material = new THREE.LineBasicMaterial({ color: 0xff0000 });
const line = new THREE.Line(geometry, material);
scene.add(line);

// create a tube geometry from the spline
const tubeGeo = new THREE.TubeGeometry(spline, 222, 0.65, 16, true);

// create edges geometry from the spline
const edges = new THREE.EdgesGeometry(tubeGeo, 0.2);
const lineMat = new THREE.LineBasicMaterial({ color: 0xff0000 });
// const tubeLines = new THREE.LineSegments(edges, lineMat);
// scene.add(tubeLines);

const mesh = new THREE.Mesh( geometry, material );
mesh.position.set(0, 1, -1);
scene.add(mesh);

// light
const hemiSphereLight = new THREE.HemisphereLight();
scene.add(hemiSphereLight);

renderer.setAnimationLoop(() => {
    renderer.render(scene, camera);
});

renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});

// Диагностика
console.log('XR enabled:', renderer.xr.enabled);
console.log('XR is presenting:', renderer.xr.isPresenting);
console.log('Scene children:', scene.children.length);
console.log('Tube triangles:', tubeGeo.index.count / 3);
console.log('Edges vertices:', edges.attributes.position.count);

renderer.xr.addEventListener('sessionstart', () => {
  console.log('✅ VR session started');
});
renderer.xr.addEventListener('sessionend', () => {
  console.log('❌ VR session ended');
});


