import * as T from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { Reflector } from "three/addons/objects/Reflector.js";

// Shape the studio HDR with a bank of long softboxes, black flags and a ceiling sail.
// The narrow diffusers draw uninterrupted lines over the curved panels and glass.
export async function studioLight(renderer) {
  const hdr = await new HDRLoader()
    .setDataType(T.FloatType)
    .loadAsync("./models/studio.hdr")
    .catch(() => null);
  const w = 1024,
    h = 512;
  const map = new Uint16Array(w * h * 4);
  const boxes = [
    // centre, tangent, half widths, intensity and colour temperature offset
    [[4, 2.95, 0], [0, 0, 1], 7.6, 0.21, 6.8, 0.09],
    [[-4, 3.45, 0], [0, 0, 1], 8.2, 0.23, 7.8, 0.12],
    [[-2, 1.4, 5], [1, 0, 0], 2.8, 0.75, 3.5, -0.04],
    [[1.4, 1.25, -4], [1, 0, 0.35], 3.3, 0.31, 4.8, 0.08],
    // Two low, continuous strips trace the doors below the shoulder.
    [[4.2, 0.62, 0], [0, 0, 1], 6.2, 0.089, 5.4, 0.13],
    [[-4.2, 0.62, 0], [0, 0, 1], 6.2, 0.089, 5.4, 0.13],
    [[0, 5, -2.05], [1, 0, 0], 4.25, 0.97, 2.3, 0.01],
    [[0, 5, 1.75], [1, 0, 0], 4.25, 0.13, 6.9, 0.09],
    [[3.9, 1.2, 1.9], [0.5, 0, -1], 0.095, 1.2, 4.6, 0.07],
    [[-3.5, 1.4, -3.6], [0.8, 0, -1], 0.18, 1.35, 6, 0.24],
  ].map(([pos, axis, width, height, lum, tint]) => {
    const normal = new T.Vector3(...pos);
    const depth = normal.length();
    normal.normalize();
    const up = new T.Vector3(...axis).cross(normal).normalize();
    const side = normal.clone().cross(up);
    return { normal, side, up, depth, width, height, lum, tint };
  });
  const d = new T.Vector3();
  for (let y = 0; y < h; y++) {
    const el = Math.PI * ((y + 0.5) / h - 0.5);
    const dy = Math.sin(el),
      r = Math.cos(el);
    const wall =
      0.016 +
      0.22 * Math.exp(-(((dy - 0.2) * 4) ** 2)) +
      0.12 * Math.max(0, dy);
    for (let x = 0; x < w; x++) {
      const off = (w * y + x) * 4,
        a = Math.PI * ((2 * (x + 0.5)) / w - 1);
      d.set(Math.cos(a) * r, dy, Math.sin(a) * r);
      let intensity = wall,
        blue = wall * 0.12;
      for (const box of boxes) {
        const facing = d.dot(box.normal);
        if (facing <= 0) continue;
        const dist = box.depth / facing;
        const u = (d.dot(box.side) * dist) / box.width;
        const v = (d.dot(box.up) * dist) / box.height;
        const boundary = Math.max(Math.abs(u), Math.abs(v));
        if (boundary > 1.15) continue;
        const value =
          box.lum *
          (1 - 0.54 * u * u + 0.72 * v) *
          (1 - T.MathUtils.smoothstep(boundary, 0.42, 1.06));
        intensity += value;
        blue += value * box.tint;
      }
      for (let i = 0; i < 3; i++) {
        const original = hdr ? Math.min(9, hdr.image.data[off + i]) : 0;
        map[off + i] = T.DataUtils.toHalfFloat(
          intensity + (i - 1) * blue + original * 0.092,
        );
      }
      map[off + 3] = 15360;
    }
  }
  hdr?.dispose();
  const texture = new T.DataTexture(map, w, h, T.RGBAFormat, T.HalfFloatType);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  const gen = new T.PMREMGenerator(renderer);
  try {
    return gen.fromEquirectangular(texture);
  } finally {
    gen.dispose();
    texture.dispose();
  }
}

export async function floorMirror(renderer, lamps) {
  const buffer = await fetch("./models/shadow.bin")
    .then((r) => r.arrayBuffer())
    .catch(() => null);
  const baked = buffer?.byteLength === 384 * 384;
  const n = baked ? 384 : 1;
  const shade = new T.DataTexture(
    baked ? new Uint8Array(buffer) : new Uint8Array([255]),
    n,
    n,
    T.RedFormat,
  );
  shade.minFilter = shade.magFilter = T.LinearFilter;
  shade.needsUpdate = true;
  const resolution = new T.Vector2();
  const floor = new Reflector(new T.PlaneGeometry(240, 240), {
    textureWidth: 512,
    textureHeight: 256,
    multisample: 0,
    shader: {
      name: "SatinFloor",
      uniforms: {
        ...Reflector.ReflectorShader.uniforms,
        shadowMapR34: { value: null },
        size: { value: null },
        lightsOn: { value: 1 },
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 reflection;
        varying vec2 world;
        void main(){
          reflection = textureMatrix * vec4(position,1.);
          world = (modelMatrix * vec4(position,1.)).xz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform sampler2D shadowMapR34;
        uniform vec2 size;
        uniform float lightsOn;
        varying vec4 reflection;
        varying vec2 world;
        void main() {
          vec2 uv = reflection.xy / reflection.w;
          float occlusion = texture2D(shadowMapR34, world / 8.0 + .5).r;
          vec2 xy = gl_FragCoord.xy / size;
          float radial = length((xy - vec2(.50,.55))*vec2(1.15,1.85));
          float grain = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          float noise = grain-.5;
          float pool = exp(-.095*dot(world,world));
          float glow = exp(-2.2*radial*radial);
          float ambient = .012 + .046*glow + pool*.028;
          vec3 base = vec3(.73,.86,1.05)*ambient*(1.+noise*.12);
          vec2 lamp = vec2(abs(world.x)-.72, world.y-3.3);
          vec2 tail = vec2(abs(world.x)-.67, world.y+2.68);
          base += lightsOn*(vec3(.033,.052,.08)*exp(-dot(lamp,lamp)*1.4)
                          +vec3(.093,.001,.002)*exp(-dot(tail,tail)*3.4));
          float mip = 1.52 + 1.68*smoothstep(1.5,4.6,length(world));
          vec3 mirror = textureLod(tDiffuse,uv+noise*vec2(.004,.013),mip).rgb;
          vec3 colour = base * pow(occlusion,2.3) +
             min(mirror,vec3(2.))*(.068+.129*pool)*occlusion;
          gl_FragColor = vec4(colour, 1.-smoothstep(6.,16.,length(world)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  });
  const texture = floor.getRenderTarget().texture;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  if (!renderer.extensions.has("EXT_color_buffer_float"))
    texture.type = T.UnsignedByteType;
  const u = floor.material.uniforms;
  u.shadowMapR34.value = shade;
  u.size.value = resolution;
  u.lightsOn = lamps;
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.001;
  floor.material.transparent = true;
  floor.renderOrder = -10;
  const before = floor.onBeforeRender;
  floor.onBeforeRender = function (r, ...args) {
    r.getDrawingBufferSize(resolution);
    before.call(this, r, ...args);
  };
  floor.addEventListener("removed", () => shade.dispose());
  return floor;
}

// Diffusion on the cover glass, with most intensity in the beam direction.
export function lenses(scene) {
  const group = new T.Group();
  const texture = document.createElement("canvas");
  texture.width = texture.height = 192;
  const ctx = texture.getContext("2d");
  const bloom = ctx.createRadialGradient(96, 96, 0, 96, 96, 96);
  for (const [offset, alpha] of [
    [0, 1],
    [0.07, 0.96],
    [0.16, 0.57],
    [0.3, 0.22],
    [0.55, 0.06],
    [1, 0],
  ]) {
    bloom.addColorStop(offset, "rgba(255,255,255," + alpha + ")");
  }
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, 192, 192);
  const map = new T.CanvasTexture(texture);
  const front = new T.SpriteMaterial({
    map,
    color: 0xbeddff,
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    toneMapped: false,
  });
  const back = front.clone();
  back.color.set("#ff1606");
  const lens = new T.MeshPhysicalMaterial({
    color: 0x273945,
    metalness: 0.42,
    roughness: 0.11,
    clearcoat: 1,
    emissive: 0xd6ecff,
  });
  const glass = new T.SphereGeometry(0.041, 36, 18);
  const rim = new T.TorusGeometry(0.042, 0.003, 8, 48);
  const chrome = new T.MeshStandardMaterial({
    color: 0x8492a0,
    metalness: 0.95,
    roughness: 0.21,
  });
  for (const side of [-1, 1]) {
    const emitter = new T.Mesh(glass, lens);
    emitter.scale.set(1, 1, 0.58);
    emitter.position.set(side * 0.609, 0.627, 2.08);
    emitter.rotation.y = side * 0.27;
    const frame = new T.Mesh(rim, chrome);
    frame.position.copy(emitter.position);
    frame.rotation.y = emitter.rotation.y;
    scene.add(emitter, frame);
    const flare = new T.Sprite(front);
    flare.position.set(side * 0.616, 0.627, 2.107);
    flare.scale.setScalar(0.53);
    flare.renderOrder = 20;
    group.add(flare);
    for (const [x, y, z] of [
      [0.463, 0.8, -2.158],
      [0.655, 0.82, -2.12],
    ]) {
      const brake = new T.Sprite(back);
      brake.position.set(side * x, y, z);
      brake.scale.setScalar(0.52);
      brake.renderOrder = 20;
      group.add(brake);
    }
  }
  scene.add(group);
  return {
    update(camera, power) {
      const dir = camera.getWorldDirection(new T.Vector3());
      lens.emissiveIntensity = power * 6;
      front.opacity = power * T.MathUtils.smoothstep(-dir.z, 0.06, 0.85) * 0.82;
      back.opacity = power * T.MathUtils.smoothstep(dir.z, 0.2, 0.95) * 0.32;
      group.visible = !!power;
    },
    dispose() {
      map.dispose();
      front.dispose();
      back.dispose();
      lens.dispose();
      chrome.dispose();
      glass.dispose();
      rim.dispose();
    },
  };
}
