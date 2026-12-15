import * as T from 'three'
import { material } from '../render.js'
import { Carving } from '../carving.js'
export { group, halos, shadow, tau } from '../carving.js'

// The colours in the garden are painted in display space. Keep the foxes in
// that palette, with a warm key from the stall and a cool rim from the sky.
const ink = material(
  `
attribute vec3 pigment;
attribute float light;
varying vec3 world, hue;
varying float glow;
void main(){
  vec3 norm = normalize(normalMatrix*normal);
  vec3 down = normalize(mat3(viewMatrix)*vec3(0.,-1.,0.));
  vec3 local = position;
  world = (modelMatrix*vec4(local,1.)).xyz;
  vec3 look = normalize((viewMatrix*vec4(world,1.)).xyz);
  vec3 N = norm * (dot(norm,look)>0.? -1.:1.);
  float top = dot(N,-down);
  float key = max(0.,dot(N,normalize(vec3(-.6,.67,.6))));
  float edge = pow(1.-abs(dot(N,look)),3.);
  float lightness = .76 + .28*key + .17*top;
  hue = pigment*lightness + vec3(.12,.20,.31)*edge*max(.0,.5+.5*top);
  float pool = max(0.,1.-abs(abs(world.x)-2.65)*.3);
  float lane = max(0.,1.-abs(world.y-2.54)*.32);
  hue += vec3(.13,.044,.012)*pool*lane*(.4+.6*key);
  glow = light;
  if(light>.5) hue=pigment*(1.+.047*sin(time*3.1+world.z)+.023*sin(6.*time+world.x));
  if(light>1.5) hue=pigment;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,
  `
varying vec3 world, hue;
varying float glow;
void main(){
  vec3 color=hue;
  float d=distance(world,cameraPosition);
  vec2 st=vec2(world.x+world.y,world.z-world.y);
  if(glow<.5) color*=.89+.135*fbm(st*6.)+.08*n(st*86.);
  if(glow>.5 && glow<1.5) color*=.95+.08*n(st*90.);
  float mist=1.-exp(-max(0.,d-4.)*.032);
  vec3 fog=mix(vec3(.25,.225,.382),vec3(.105,.195,.36),smoothstep(0.,21.,world.y));
  gl_FragColor=vec4(mix(color,fog,mist*(glow>.5?.79:1.)),1.);
}`,
  { side: T.DoubleSide },
)

export class Paint extends Carving {
  mesh(parent, shader = ink) {
    return super.mesh(parent, shader)
  }
}
