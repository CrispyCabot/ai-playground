import * as THREE from 'three';
import { Avatar } from './Avatar.js';
import { CameraRig } from './CameraRig.js';
import { City } from './City.js';
import { Input } from './Input.js';
import { Player } from './Player.js';
import { Traffic } from './Traffic.js';

const DAY = { top: '#5e9fd6', bottom: '#e9dcc6', fog: '#d9d6cc', sky: 1.1, sun: 2.4, sunColor: '#fff1dc' };
const NIGHT = { top: '#060b1a', bottom: '#1d2740', fog: '#141b2c', sky: 0.18, sun: 0.25, sunColor: '#9fb4ff' };
const SUN_OFFSET = new THREE.Vector3(-40, 70, 30);

function skyDome(): THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial> {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } },
    vertexShader: `varying vec3 vPosition;
      void main() {
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform vec3 top;
      uniform vec3 bottom;
      varying vec3 vPosition;
      void main() {
        float h = clamp(normalize(vPosition).y * 1.6, 0.0, 1.0);
        gl_FragColor = vec4(mix(bottom, top, h), 1.0);
      }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), material);
}

export class Game {
  readonly input: Input;
  night = false;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
  private readonly rig = new CameraRig(this.camera);
  private readonly city = new City();
  private readonly traffic = new Traffic();
  private readonly avatar = new Avatar();
  private readonly player: Player;
  private readonly sky = skyDome();
  private readonly hemisphere = new THREE.HemisphereLight('#cfe3ff', '#6b6254', 1);
  private readonly sun = new THREE.DirectionalLight('#ffffff', 2);
  private readonly fog = new THREE.Fog('#ffffff', 70, 280);
  private readonly resizeObserver: ResizeObserver;
  private readonly clock = new THREE.Clock();
  private frame = 0;
  private readonly wish = new THREE.Vector2();

  constructor(private readonly container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(this.renderer.domElement);
    this.input = new Input(this.renderer.domElement);
    this.input.onToggleNight = () => this.setNight(!this.night);

    this.player = new Player(this.city.spawn);
    this.scene.fog = this.fog;
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    Object.assign(this.sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
    this.scene.add(this.sky, this.hemisphere, this.sun, this.sun.target, this.city.group, this.traffic.group, this.avatar.root);
    this.setNight(false);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  start() {
    this.clock.start();
    const tick = () => {
      this.frame = requestAnimationFrame(tick);
      this.step(Math.min(this.clock.getDelta(), 0.05));
    };
    tick();
  }

  setNight(night: boolean) {
    this.night = night;
    const mood = night ? NIGHT : DAY;
    this.sky.material.uniforms.top?.value.set(mood.top);
    this.sky.material.uniforms.bottom?.value.set(mood.bottom);
    this.fog.color.set(mood.fog);
    this.hemisphere.intensity = mood.sky;
    this.sun.intensity = mood.sun;
    this.sun.color.set(mood.sunColor);
    this.city.setNight(night);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.input.dispose();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
          material.dispose();
        }
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private resize() {
    const { clientWidth, clientHeight } = this.container;
    this.renderer.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / Math.max(1, clientHeight);
    this.camera.updateProjectionMatrix();
  }

  private step(dt: number) {
    const look = this.input.takeLook();
    this.rig.look(look.x, look.y, 0.0025);
    this.rig.zoom(this.input.takeZoom());

    const move = this.input.move();
    const forward = this.rig.forward();
    this.wish.set(forward.x * move.y - forward.y * move.x, forward.y * move.y + forward.x * move.x);

    this.traffic.update(dt, this.player.position);
    const colliders = [...this.city.colliders, ...this.traffic.colliders];
    const now = performance.now() / 1000;
    this.player.update(
      dt,
      this.wish,
      this.input.sprinting(),
      this.input.crouching(),
      (window) => this.input.takeJump(now, window),
      colliders,
    );

    const { position, velocity } = this.player;
    this.avatar.root.position.copy(position);
    this.avatar.root.rotation.y = this.player.heading;
    this.avatar.update(dt, Math.hypot(velocity.x, velocity.z), this.player.crouching, !this.player.onGround);

    this.rig.update(dt, position, this.player.height, this.city.colliders);
    this.sky.position.copy(this.camera.position);
    this.sun.position.copy(position).add(SUN_OFFSET);
    this.sun.target.position.copy(position);
    this.renderer.render(this.scene, this.camera);
  }
}
