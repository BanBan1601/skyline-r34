import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

// Each vertex carries its own ray-traced visibility in the rest pose.
export async function loadVehicleScene(lamps) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.loadAsync("./models/r34.glb");
  const materials = new Map();
  scene.traverse((m) => {
    if (!m.isMesh) return;
    if (!m.geometry.hasAttribute("_visibility")) {
      const count = m.geometry.attributes.position.count;
      m.geometry.setAttribute(
        "_visibility",
        new T.BufferAttribute(new Uint8Array(count).fill(255), 1, true),
      );
    }
    const key = m.material.name + (m.userData.part === "light" ? "-lamp" : "");
    if (!materials.has(key)) {
      const mat = m.material.clone();
      tuneMaterial(mat, m.userData.part, lamps);
      materials.set(key, mat);
    }
    m.material = materials.get(key);
  });
  return scene;
}

function tuneMaterial(mat, part, lamps) {
  const name = mat.name;
  const head = /LightC_/.test(name) && part === "light";
  const tail = name === "red_glass";
  const paint = /PaintTNR/.test(name);
  const glass = /Window_Material1/.test(name);
  if (paint) {
    mat.metalness = 0.67;
    mat.roughness = 0.203;
    mat.clearcoat = 0.94;
    mat.clearcoatRoughness = 0.068;
    mat.specularIntensity = 0.85;
    mat.side = T.FrontSide;
  } else if (/Nismo_alloy/.test(name)) {
    mat.color.set("#94949a");
    mat.metalness = 0.96;
    mat.roughness = 0.23;
    mat.clearcoat = 0.32;
    mat.clearcoatRoughness = 0.14;
  } else if (part === "tyre") {
    mat.metalness = 0;
    mat.roughnessMap = null;
    mat.roughness = 0.71;
    mat.specularIntensity = 0.36;
    mat.color.set("#afafb2");
  } else if (part === "rotor") {
    mat.roughness = 0.5;
  } else if (/CallipersCalliperGloss/.test(name)) {
    mat.color.set("#d99338");
    mat.metalness = 0.44;
  } else if (glass || tail || name === "orange_glass") {
    mat.transmission = 0;
    mat.transparent = true;
    mat.depthWrite = false;
    mat.forceSinglePass = true;
    mat.roughness = 0.085;
    mat.metalness = 0.02;
    mat.specularIntensity = 0.9;
    mat.opacity = glass ? (part === "light" ? 0.21 : 0.51) : 0.82;
    if (glass) mat.color.set(part === "light" ? "#95a4b2" : "#10202a");
    if (tail) mat.color.set("#a10004");
  } else if (head) {
    mat.specularIntensity = 0.95;
    mat.roughness = 0.19;
  } else if (part === "seat") {
    mat.metalness = 0.04;
    mat.roughness = 0.82;
  }

  // Ambient shadow affects the reflection lobe as well as the base coat.
  const shade = `
    float ao = mix(0.072, 1.0, pow(vVisibility, 1.34));
    outgoingLight *= ao;
  `;
  const finish = paint
    ? `
    // Subtle mica highlights in the base coat, fixed to panels in model space.
    vec3 seed = fract(floor(vBody * 1450.0) * vec3(0.1031,0.1030,0.0973));
    seed += dot(seed, seed.yzx + 33.33);
    float fleck = fract((seed.x + seed.y) * seed.z);
    outgoingLight *= 1.0 + 0.044 * (fleck - 0.5);
  `
    : "";
  // Emit directly from the real curved projector bowls and rear lenses.
  const grille = /Grille1C/.test(name);
  const cooling = grille
    ? `
    // A fine aluminium core is visible behind the mesh at the lower air intake.
    if (vBody.z > 2.12 && vBody.y < .46 && abs(vBody.x) < .35) {
      float fin = .5 + .5*cos(vBody.y * 538.);
      float rows = mix(.5,fin,1. - smoothstep(.003,.008,fwidth(vBody.y)));
      float weave = sin(655.*vBody.x)*cos(655.*vBody.y);
      float edge = 1.-smoothstep(.24,.33,abs(vBody.x));
      float shadeMask = smoothstep(.22,.32,vBody.y)*(1.-smoothstep(.38,.46,vBody.y));
      outgoingLight += vec3(.78,.84,.96) * (.012 + edge*shadeMask*(.015 + .058*rows + .008*weave));
    }
  `
    : "";
  const housing = /EngineA_/.test(name);
  const scatter = housing
    ? `
    vec3 pos = vec3(abs(vBody.x), vBody.yz);
    float dist = length(pos-vec3(.585,.627,2.025));
    outgoingLight += vec3(.41,.64,1.)*lightsOn*(1.0-smoothstep(.045,.086,dist));
  `
    : "";
  const emitter =
    glass && part === "light"
      ? `
    vec2 p = vec2(abs(vBody.x),vBody.y);
    float r = length((p - vec2(.609,.62)) / vec2(.054,.051));
    float strength = lightsOn * exp(-3.0*r*r)*step(1.95,vBody.z);
    outgoingLight += strength * vec3(2.25,3.75,5.);
    diffuseColor.a = max(diffuseColor.a, smoothstep(.07,.55,strength));
  `
      : tail
        ? `
    vec2 p = vec2(abs(vBody.x), vBody.y);
    float inner = length((p - vec2(.463, .8)) / vec2(.073, .074));
    float outer = length((p - vec2(.655, .82)) / vec2(.1, .099));
    float radius = min(inner, outer);
    float ring = 1.0 - smoothstep(.065, .23, abs(radius - .78));
    float dotMask = .8 + .2 * cos(atan(p.y-.82,p.x-.655)*28.0);
    outgoingLight += lightsOn * (1.0 - smoothstep(.92, 1.01, radius)) *
      (vec3(.25, .001, .0005) + vec3(1.57, .003, .001) * ring * dotMask);
  `
        : head
          ? `
    vec2 p = vec2(abs(vBody.x), vBody.y);
    float beam = length((p-vec2(.61,.62))/vec2(.062,.054));
    float high = length((p-vec2(.47,.616))/vec2(.052,.051));
    if (vBody.z > 1.95) outgoingLight += lightsOn * vec3(.69,.875,1.) *
      (1.4 * exp(-2.95*beam*beam) + .7*exp(-3.0*high*high) + .038);
  `
          : "";
  mat.customProgramCacheKey = () =>
    [paint, head, tail, glass && part === "light", grille, housing].join("/");
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.lightsOn = lamps;
    const pass = "varying vec3 vBody; varying float vVisibility;\n";
    shader.vertexShader =
      pass +
      "attribute float _visibility;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        vBody = (modelMatrix * vec4(position, 1.)).xyz;
        vVisibility = _visibility;
      `,
      );
    shader.fragmentShader =
      pass +
      "uniform float lightsOn;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        [
          shade,
          finish,
          cooling,
          scatter,
          emitter,
          "#include <opaque_fragment>",
        ].join("\n"),
      );
  };
}
