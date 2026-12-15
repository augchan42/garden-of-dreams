import * as T from 'three'
import { material } from '../render.js'
import { tau } from './art.js'

// A second scene shares the garden's mirror and post-processing targets.
// The sky is centred on the camera, even when flying out above the roofs.
export function midnight(scene) {
  const sky = new T.Mesh(
    new T.SphereGeometry(215, 48, 24),
    material(
      `
    varying vec3 dir;
    void main(){
      dir=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
    }`,
      `
    varying vec3 dir;
    uniform float crescent;
    void main(){
      vec3 d=normalize(dir);
      float h=max(d.y,0.);
      vec3 moon=normalize(vec3(-.128,.535,-1.));
      float r=distance(d,moon);
      vec3 c=mix(vec3(.635,.342,.443),vec3(.173,.285,.517),smoothstep(.01,.39,h));
      c=mix(c,vec3(.055,.084,.231),smoothstep(.3,.89,h));
      vec2 uv=d.xz/(.12+h)*vec2(1.7,4.4)+time*vec2(.007,.004);
      float clouds=fbm(uv+1.1*fbm(uv*.51));
      c=mix(c,vec3(.546,.37,.54),smoothstep(.42,.89,clouds)*.58);
      vec2 s=d.xz/(h+.65)*347.;
      float star=pow(n(floor(s)),103.)*pow(1.-length(fract(s)-.5),6.);
      c+=star*smoothstep(.19,.58,h)*(.96+.26*sin(time*2.+s.x));
      c+=vec3(.52,.335,.197)*exp(-4.8*r)+vec3(.35,.212,.08)*exp(-19.*abs(r-.096));
      vec3 ivory=vec3(1.13,1.06,.87)-fbm(d.xy*47.)*vec3(.113,.137,.145);
      float arc=distance(d,normalize(moon+vec3(.047,.017,0.)));
      vec3 dark=vec3(.24,.27,.464)+.036*clouds;
      ivory=mix(ivory,dark,crescent*(1.-smoothstep(.092,.095,arc)));
      c=mix(c,ivory,1.-smoothstep(.098,.0998,r));
      float silk=fbm(uv*vec2(1.8,7.)+clouds);
      c=mix(c,vec3(.91,.48,.46),.37*smoothstep(.48,.85,silk)*exp(-r*3.6));
      gl_FragColor=vec4(c,1.);
    }`,
      { side: T.BackSide, depthWrite: false },
    ),
  )
  const crescent = { value: 0 }
  sky.material.uniforms = { ...sky.material.uniforms, crescent }
  sky.frustumCulled = false
  sky.renderOrder = -20
  scene.add(sky)
  const pavement = new T.Mesh(
    new T.PlaneGeometry(80, 100),
    material(
      `
    varying vec3 w;
    void main(){
      w=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,
      `
    varying vec3 w;
    uniform vec2 resolution;
    uniform sampler2D reflection;
    void main(){
      vec2 st=w.xz;
      vec2 tex=gl_FragCoord.xy/resolution;
      float rough=fbm(st*4.9);
      float fleck=n(st*86.);
      vec2 tiles=st*vec2(1.17,2.38);
      tiles.x+=.5*mod(floor(tiles.y),2.);
      vec2 gap=abs(fract(tiles)-.5);
      float bevel=smoothstep(.46,.51,max(gap.x,gap.y));
      float tone=n(floor(tiles))-.5;
      float grain=(rough-.5)*.16+.052*(fleck-.5)+.088*tone;
      vec3 rock=vec3(.192,.188,.249)+grain;
      vec2 ripple=vec2(n(st*5.2)-.5,rough-.5)*vec2(.021,.095);
      ripple.y+=(fleck-.5)*.013+.014*bevel;
      vec3 mirror=texture2D(reflection,vec2(tex.x,1.-tex.y)+ripple).rgb;
      float angle=normalize(cameraPosition-w).y;
      float sheen=(.23+.51*pow(1.-angle,2.))*(.52+rough+tone*.23);
      vec3 c=mix(rock,mirror*vec3(.97,.84,.8),sheen);
      c+=vec3(.22,.058,.019)*smoothstep(1.3,3.5,abs(w.x));
      c*=1.-bevel*.38;
      float gutter=abs(abs(w.x)-2.08);
      if(gutter<.088) c*=.54;
      if(gutter<.014) c+=vec3(.47,.27,.083);
      c=mix(c,vec3(.17,.15,.24),smoothstep(11.,42.,distance(cameraPosition,w)));
      gl_FragColor=vec4(c,1.);
    }`,
    ),
  )
  pavement.rotation.x = -Math.PI / 2
  scene.add(pavement)
  return { pavement, crescent }
}

export function fireflies(scene, rand) {
  const geo = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  const seeds = []
  for (let i = 0; i < 465; i++) seeds.push(rand() * 12 - 6, rand() * 14, rand() * 46 - 28, rand() * tau)
  for (let i = 0; i < 1100; i++)
    seeds.push(rand() * 124 - 62, rand() * 42, rand() * 103 - 68, rand() * tau)
  geo.instanceCount = seeds.length / 4
  geo.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
  const mesh = new T.Mesh(
    geo,
    material(
      `
   attribute vec4 seed;
   varying vec2 st;
   varying vec3 light;
   uniform float release;
   void main(){
     vec3 p=seed.xyz;
     float faraway=step(8.,abs(p.x))+step(19.,p.y)+step(32.,abs(p.z));
     float lamp=min(1.,faraway);
     float t=seed.w+time*.81;
     p.x+=.39*sin(t*.7);
     p.z+=.24*cos(t);
     float y=mod(p.y+time*(.15+.06*seed.w)+release*lamp, mix(14.,42.,lamp));
     p.y=y+sin(t*.93)*.18;
     float w=(.67+.33*sin(time*1.91+seed.x+3.*seed.w))*smoothstep(.07,1.6,y);
     vec4 pos=viewMatrix*vec4(p,1.);
     pos.xy+=position.xy*mix(.104,1.13,lamp)*(.48+.08*seed.w);
     st=uv-.5;
     light=mix(vec3(1.21,1.,.48),vec3(1.,.33,.069),lamp)*w*smoothstep(.64,2.53,-pos.z);
     gl_Position=projectionMatrix*pos;
   }`,
      `
   varying vec2 st;
   varying vec3 light;
   void main(){
     float r=length(st*vec2(1.,.79));
     float a=(1.-smoothstep(.071,.143,r))+pow(max(0.,1.-r*2.),3.);
     gl_FragColor=vec4(a*light,1.);
   }`,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
  )
  mesh.material.uniforms = { ...mesh.material.uniforms, release: { value: 0 } }
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  scene.add(mesh)
  return mesh.material.uniforms.release
}
