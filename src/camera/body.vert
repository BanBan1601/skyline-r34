precision highp float;
in vec3 position;
in vec3 normal;
in float _visibility;
in vec2 uv;
uniform mat4 modelMatrix;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat3 worldNormal;
uniform vec3 cameraPosition;
out vec3 world;
out vec3 direction;
out vec2 coord;
out float visibility;
void main(){
  world=(modelMatrix*vec4(position,1.)).xyz;
  direction=worldNormal*normal;
  coord=uv;
  visibility=_visibility;
  // Foreshorten the reflected car on the textured floor. Keep the
  // full-size world coordinates for the lights and shading.
  vec3 projected=world;
  if(cameraPosition.y<0.) projected.y*=.255;
  gl_Position=projectionMatrix*viewMatrix*vec4(projected,1.);
}
