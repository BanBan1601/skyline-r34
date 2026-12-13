import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import bodyVertex from './body.vert?raw';
import bodyFragment from './body.frag?raw';
import floorVertex from './floor.vert?raw';
import floorFragment from './floor.frag?raw';
import glowVertex from './glow.vert?raw';
import glowFragment from './glow.frag?raw';
import { cameraAt } from './path.js';

// Mirror the same car in a small offscreen buffer. Roughness and shadow
// are applied at the ground plane, so nothing has to be read back to JS.
export async function makeOrbit(canvas, context, failed) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [asset, shadowBytes, grain] = await Promise.all([
    loader.loadAsync('./models/r34.glb'),
    fetch('./models/shadow.bin').then(res=>res.arrayBuffer()),
    fetch('./models/night/grain.bin').then(res=>res.arrayBuffer()),
  ]);
  const renderer = new T.WebGLRenderer({canvas,context,alpha:false,antialias:true});
  let error = false;
  renderer.debug.onShaderError = () => {error=true};
  canvas.addEventListener('webglcontextlost', failed, {once:true});
  const camera = new T.PerspectiveCamera(22,16/9,.04,100);
  const reflected = camera.clone();
  const mirror = new T.WebGLRenderTarget(576,324,{
    generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, magFilter:T.LinearFilter,
  });
  renderer.setClearColor(0,0);
  const scene = asset.scene;
  const noise = new T.DataTexture(new Uint8Array(grain),256,256,T.RedFormat);
  noise.magFilter=T.LinearFilter;
  noise.minFilter=T.LinearMipmapLinearFilter;
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.generateMipmaps=true;
  noise.needsUpdate=true;
  const white = new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  white.needsUpdate = true;
  const shadow = new T.DataTexture(new Uint8Array(shadowBytes),384,384,T.RedFormat);
  shadow.magFilter=shadow.minFilter=T.LinearFilter;
  shadow.needsUpdate = true;
  const inverseVP = new T.Matrix4();
  const floor = new T.Mesh(new T.BufferGeometry().setAttribute('position',
    new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3)),
    new T.RawShaderMaterial({
      glslVersion:T.GLSL3, vertexShader:floorVertex, fragmentShader:floorFragment,
      uniforms:{
        inverseVP:{value:inverseVP}, shadow:{value:shadow}, lights:{value:1},
        mirrorMap:{value:mirror.texture}, noiseMap:{value:noise}
      },
      depthTest:false,depthWrite:false,
    }));
  const glow=new T.Mesh(floor.geometry,new T.RawShaderMaterial({
    glslVersion:T.GLSL3, vertexShader:glowVertex, fragmentShader:glowFragment,
    uniforms:{inverseVP:{value:inverseVP}},
    depthTest:false,depthWrite:false,transparent:true,
    blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  }));
  // Only the viewing camera can see the floor and the lens bloom.
  floor.layers.set(1);
  glow.layers.set(1);
  camera.layers.enable(1);
  glow.renderOrder=10;
  glow.frustumCulled=floor.frustumCulled=false;
  floor.renderOrder=-5;
  scene.updateMatrixWorld(true);
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const src = mesh.material;
    let kind = asset.parser.associations.get(src)?.materials;
    if(kind===undefined) throw Error("Missing model material index");
    if(kind===14 && mesh.userData.part==='light') kind=30;
    const map=src.map||white;
    // The shader samples authored base colours and linearises them itself.
    map.colorSpace=T.NoColorSpace;
    const glass=[14,15,30].includes(kind);
    mesh.material=new T.RawShaderMaterial({
      glslVersion:T.GLSL3, vertexShader:bodyVertex, fragmentShader:bodyFragment,
      uniforms:{
        kind:{value:kind}, worldNormal:{value:new T.Matrix3().getNormalMatrix(mesh.matrixWorld)},
        baseMap:{value:map}, lights:{value:1}, paint:{value:new T.Vector3(.003,.039,.334)}
      },
      side:glass||kind===13?T.FrontSide:T.DoubleSide, transparent:glass, depthWrite:true,
    });
    mesh.renderOrder=kind===13?-1:kind===15?2:kind===14?3:kind===30?4:0;
    // The compressed reflection extends past the original bounding spheres.
    mesh.frustumCulled=false;
    mesh.matrixAutoUpdate=false;
  });
  scene.add(floor,glow);
  function resize() {
    // Size once per actual width change, never on toolbar motion or scroll.
    const desired=Math.ceil(canvas.clientWidth*Math.min(window.devicePixelRatio||1,2));
    const width=Math.min(1920,Math.max(720,Math.ceil(desired/16)*16));
    if(canvas.width!==width) renderer.setSize(width,width*9/16,false);
  }
  function pose(t) {
    const {eye,target,fov}=cameraAt(t);
    camera.fov=fov;
    camera.position.set(...eye);
    camera.lookAt(...target);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    reflected.projectionMatrix.copy(camera.projectionMatrix);
    reflected.position.set(eye[0],-eye[1],eye[2]);
    reflected.lookAt(target[0],-target[1],target[2]);
    reflected.updateMatrixWorld(true);
    inverseVP.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
  }
  resize();
  pose(0);
  await renderer.compileAsync(scene,camera);
  if(error||context.isContextLost())throw Error("Camera shader unavailable");
  return (t,size=false)=>{
    if(size)resize();
    pose(t);
    renderer.setRenderTarget(mirror);
    renderer.render(scene,reflected);
    renderer.setRenderTarget(null);
    renderer.render(scene,camera);
    if(error) failed();
  };
}
