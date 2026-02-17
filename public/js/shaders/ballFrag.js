// Ball Fragment Shader
export default `
uniform vec3 u_color;
uniform vec3 u_lightDirection;
uniform vec3 u_cameraPosition;
uniform float u_emissiveIntensity;
uniform float u_specularPower;
uniform float u_fresnelPower;

varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(u_cameraPosition - vWorldPos);
  
  // Diffuse lighting
  float diffuse = max(dot(normal, u_lightDirection), 0.0);
  diffuse = diffuse * 0.7 + 0.3;
  
  // Specular highlight
  vec3 halfDir = normalize(u_lightDirection + viewDir);
  float spec = pow(max(dot(normal, halfDir), 0.0), u_specularPower);
  vec3 specular = vec3(1.0) * spec * 0.5;
  
  // Fresnel rim light
  float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), u_fresnelPower);
  vec3 rimLight = vec3(1.0) * fresnel * 0.3;
  
  // Emissive glow
  vec3 emissive = u_color * u_emissiveIntensity;
  
  // Combine all lighting
  vec3 color = u_color * diffuse + specular + rimLight + emissive;
  
  gl_FragColor = vec4(color, 1.0);
}
`;
