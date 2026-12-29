import {
  CanvasTexture, CircleGeometry, CylinderGeometry, DirectionalLight, Group,
  HemisphereLight, Mesh, MeshBasicMaterial, MeshPhongMaterial, OrthographicCamera,
  Scene, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { featured } from './demo';

// The label rotates independently of the reflections in the vinyl grooves.
function labelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8f7f5';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#d41446';
  ctx.textAlign = 'center';
  ctx.font = '900 104px Arial';
  ctx.fillText('MUZIX', 256, 198);
  ctx.fillStyle = '#151515';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(featured.name.toUpperCase(), 256, 348);
  ctx.fillText(featured.artist, 256, 396);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function createDeck() {
  const body = new Group();
  const plastic = (color, specular = 0x685460, shininess = 44) =>
    new MeshPhongMaterial({ color, specular, shininess });
  const enamel = plastic(0xcd063a, 0x563237, 40);
  const rubber = plastic(0x121119, 0x22232b);
  const silver = plastic(0xbabac4, 0xffffff, 75);
  const glass = plastic(0x16141e, 0x413946, 24);
  const led = new MeshBasicMaterial({ color: 0xffdeb4 });
  function add(geometry, material, x, y, z) {
    const part = new Mesh(geometry, material);
    part.position.set(x, y, z);
    body.add(part);
    return part;
  }
  const box = (w, h, d, r, ...args) => add(new RoundedBoxGeometry(w, h, d, 2, r), ...args);
  function disc(radius, depth, ...args) {
    const part = add(new CylinderGeometry(radius, radius, depth, radius > 1 ? 120 : 48), ...args);
    part.rotation.x = Math.PI / 2;
    return part;
  }
  box(6.38, 4.7, .48, .21, rubber, 0, 0, -.26);
  box(6.48, 4.8, .48, .18, enamel, 0, 0, .05);
  for (const x of [-2.6, 2.6]) for (const y of [-1.85, 1.85]) disc(.34, .2, rubber, x, y, -.52);

  const spindle = -.53;
  const platter = (r, d, material, z) => disc(r, d, material, spindle, 0, z);
  platter(2.24, .11, rubber, .32);
  platter(2.17, .19, silver, .42);
  platter(2.12, .08, rubber, .54);
  platter(2.07, .04, glass, .59);
  // Concentric channels with narrow highlights make the surface read as vinyl.
  for (let i = 0; i < 37; i++) {
    add(new TorusGeometry(.76 + i * .035, i % 9 ? .006 : .014, 4, 112), rubber, spindle, 0, .613);
  }
  const map = labelTexture();
  const label = add(new CircleGeometry(.68, 64), new MeshBasicMaterial({ map }), spindle, 0, .625);
  platter(.08, .14, silver, .67);

  // Counterweight, pivot and tonearm.
  disc(.53, .1, rubber, 2.34, 1.4, .33);
  disc(.44, .26, silver, 2.34, 1.4, .49);
  disc(.36, .23, glass, 2.34, 1.4, .69);
  const arm = new Group();
  arm.position.set(2.34, 1.4, .86);
  body.add(arm);
  arm.add(box(.13, 3.7, .13, .06, silver, 0, -1.13, 0));
  arm.add(box(.41, .46, .34, .09, rubber, 0, .5, .03));
  arm.add(box(.34, .68, .24, .05, rubber, 0, -2.86, -.06));
  arm.add(box(.26, .21, .18, .03, enamel, 0, -3.12, -.13));
  disc(.2, .16, silver, 2.34, 1.4, .89);
  disc(.09, .025, rubber, 2.34, 1.4, .98);
  box(.21, 1.76, .03, .01, rubber, 2.79, -.96, .3);
  box(.41, .22, .12, .04, silver, 2.79, -.83, .38);
  box(.035, .17, .14, .01, rubber, 2.79, -.83, .38);
  disc(.29, .08, rubber, -2.75, -1.85, .34);
  disc(.23, .09, silver, -2.75, -1.85, .41);
  for (let i = 0; i < 3; i++) disc(.045, .04, i === 0 ? led : rubber, -2.92 + .15 * i, 1.99, .31);
  return { body, arm, label, map };
}

export function mountTurntable(host, progress, audio) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 4, -4, .1, 30);
  camera.position.z = 12;
  const { body, label, arm, map } = createDeck();
  scene.add(body, new HemisphereLight(0xffeeee, 0x866581, 1.4));
  function light(color, intensity, x, y, z) {
    const lamp = new DirectionalLight(color, intensity);
    lamp.position.set(x, y, z);
    scene.add(lamp);
    return lamp;
  }
  const key = light(0xfff2e2, 2.2, -4, 6, 5);
  light(0xff194c, 4, -3, -4, -1);
  light(0xa4caff, 3, 5, 2, 1);
  let active = false;
  function render() {
    if (!active || document.hidden) return;
    const t = progress?.get() ?? .5;
    body.rotation.set(-.94 + .56 * t, -.17 + t * .32, -.27 + .47 * t);
    label.rotation.z = progress ? -audio.currentTime * Math.PI / 3 : 0;
    arm.rotation.z = -.18 - .49 * Math.min(1, t * 2.5);
    key.position.x = -4 + 7 * t;
    renderer.render(scene, camera);
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    const unit = Math.max(4.1 / width, 3.1 / height);
    camera.left = -unit * width;
    camera.right = unit * width;
    camera.top = unit * height;
    camera.bottom = -unit * height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }
  const size = new ResizeObserver(resize);
  function updatePlayback() {
    const spinning = progress && active && !document.hidden && !audio.paused;
    renderer.setAnimationLoop(spinning ? render : null);
    render();
  }
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active) resize();
    updatePlayback();
  });
  size.observe(host);
  visibility.observe(host);
  host.append(canvas);
  const unsubscribe = progress?.on('change', render);
  const mediaEvents = ['play', 'pause', 'seeked', 'ended'];
  mediaEvents.forEach(event => audio.addEventListener(event, updatePlayback));
  document.addEventListener('visibilitychange', updatePlayback);
  return () => {
    active = false;
    unsubscribe?.();
    renderer.setAnimationLoop(null);
    mediaEvents.forEach(event => audio.removeEventListener(event, updatePlayback));
    document.removeEventListener('visibilitychange', updatePlayback);
    size.disconnect();
    visibility.disconnect();
    body.traverse(part => {
      part.geometry?.dispose();
      part.material?.dispose();
    });
    map.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
