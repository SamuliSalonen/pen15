import{r as e}from"./rolldown-runtime-XKyaHtl9.js";import{f as t,l as n}from"./react-BxANR9Fq.js";import{A as r,C as i,D as a,E as o,F as s,M as c,N as l,O as u,P as d,S as f,T as p,d as m,f as h,g,h as _,j as v,m as y,n as ee,o as te,r as ne,t as re,u as ie,v as b,w as ae,x,y as S}from"./three-CMKzd2HN.js";import{n as C,r as oe,t as se}from"./modern-RoC1Ytiv.js";import{d as w,f as T,o as E,u as ce}from"./preload-helper-DSt7TqaL.js";import{n as D,r as le,t as O}from"./fifteen-Dff1LwId.js";var k=e(t(),1),A=n(),j=()=>new c({uniforms:{uOpacity:{value:1},uTime:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 14.0;
        float r = length(p);
        float photon = exp(-pow((r - 2.12) / 0.05, 2.0)) * 3.0;
        float lensed = exp(-pow((r - 2.75) / 0.42, 2.0));
        float doppler = 0.55 + 0.45 * (-p.x / max(r, 0.001));
        float flicker = 0.9 + 0.1 * sin(uTime * 3.0 + atan(p.y, p.x) * 6.0);
        float glow = exp(-r * 0.55) * 0.25;
        vec3 col = vec3(1.0, 0.85, 0.65) * photon
          + vec3(1.0, 0.55, 0.22) * lensed * doppler * flicker * 1.3
          + vec3(1.0, 0.5, 0.25) * glow;
        gl_FragColor = vec4(col * uOpacity, 1.0);
      }`,transparent:!0,depthWrite:!1,blending:2});function ue(){let e=(0,k.useRef)(),t=(0,k.useMemo)(j,[]);return g(()=>{let n=C.shape===4;e.current.visible=n,t.uniforms.uOpacity.value=C.fade,t.uniforms.uTime.value=w()}),(0,A.jsxs)(`group`,{ref:e,visible:!1,children:[(0,A.jsxs)(`mesh`,{children:[(0,A.jsx)(`sphereGeometry`,{args:[2,48,32]}),(0,A.jsx)(`meshBasicMaterial`,{color:`#000000`})]}),(0,A.jsx)(y,{children:(0,A.jsx)(`mesh`,{material:t,raycast:()=>null,children:(0,A.jsx)(`planeGeometry`,{args:[14,14]})})})]})}var M={transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1};function de(){let e=(0,k.useRef)(),t=(0,k.useMemo)(()=>{let e=[];for(let t of D)for(let n=0;n<t.length-1;n++)e.push(t[n][0],t[n][1],-.4,t[n+1][0],t[n+1][1],-.4);let t=[];for(let e of[4,8,13])for(let n=0;n<96;n++){let r=n/96*Math.PI*2,i=(n+1)/96*Math.PI*2;t.push(Math.cos(r)*e,Math.sin(r)*e,-6,Math.cos(i)*e,Math.sin(i)*e,-6)}for(let e=0;e<12;e++){let n=e/12*Math.PI*2;t.push(Math.cos(n)*2,Math.sin(n)*2,-6,Math.cos(n)*15,Math.sin(n)*15,-6)}let n=D.flat().flatMap(([e,t])=>[e,t,-.4]),i=e=>new S().setAttribute(`position`,new ae(e,3));return{figure:i(e),grid:i(t),stars:i(n),figureMat:new p({color:new x(.4,.9,1.4),...M}),gridMat:new p({color:new x(.4,.6,1.2),...M}),starMat:new r({color:new x(2,2,2.4),size:.3,...M})}},[]);return g(()=>{let n=C.shape===3?C.fade:0;e.current.visible=n>.01,t.figureMat.opacity=n*.8,t.gridMat.opacity=n*.16,t.starMat.opacity=n}),(0,A.jsxs)(`group`,{ref:e,visible:!1,children:[(0,A.jsx)(`lineSegments`,{geometry:t.grid,material:t.gridMat,raycast:()=>null}),(0,A.jsx)(`lineSegments`,{geometry:t.figure,material:t.figureMat,raycast:()=>null}),(0,A.jsx)(`points`,{geometry:t.stars,material:t.starMat,raycast:()=>null})]})}var N=typeof innerWidth<`u`&&innerWidth<768?6e4:12e4,fe=`
  uniform float uTime;
  uniform float uShape;
  uniform float uFade;
  uniform float uSwirl;
  uniform float uPixelRatio;
  attribute vec4 aRand;
  attribute vec3 aText;
  varying vec3 vColor;
  varying float vAlpha;

  const float TAU = 6.28318530718;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  vec3 rotY(vec3 p, float a) {
    float c = cos(a), s = sin(a);
    return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  }

  vec3 sphereDir(float u, float v) {
    float th = u * TAU;
    float z = v * 2.0 - 1.0;
    float r = sqrt(1.0 - z * z);
    return vec3(r * cos(th), z, r * sin(th));
  }

  // 0 — three-armed spiral with a warm bulge
  void spiral(out vec3 p, out vec3 c) {
    float h = hash(aRand.x * 91.7 + aRand.z * 13.1);
    if (h < 0.16) {
      p = sphereDir(aRand.z, aRand.w) * pow(aRand.x, 2.0) * 2.4;
      p.y *= 0.6;
      c = vec3(1.0, 0.78, 0.5);
    } else {
      float r = 0.6 + pow(aRand.x, 1.4) * 14.0;
      float arm = floor(aRand.y * 3.0);
      float ang = arm / 3.0 * TAU + r * 0.42 - uTime * 0.35 / (0.6 + r * 0.12);
      float spread = pow(aRand.z, 2.5) * (0.4 + r * 0.12);
      float sa = aRand.w * TAU;
      float hy = hash(aRand.y * 57.3 + aRand.w * 7.1) - 0.5;
      p = vec3(cos(ang) * r + cos(sa) * spread, hy * (0.25 + 1.2 * exp(-r * 0.3)), sin(ang) * r + sin(sa) * spread);
      c = mix(vec3(1.0, 0.8, 0.6), mix(vec3(0.3, 0.5, 1.0), vec3(0.75, 0.35, 1.0), aRand.y), smoothstep(1.0, 7.0, r));
      c = mix(c, vec3(1.0, 0.45, 0.8), step(0.985, h));
    }
  }

  // 1 — clumpy emission nebula
  void nebula(out vec3 p, out vec3 c) {
    float lump = floor(aRand.y * 9.0);
    vec3 center = (vec3(hash(lump * 3.1), hash(lump * 5.7), hash(lump * 9.3)) - 0.5) * vec3(22.0, 9.0, 26.0) - vec3(0.0, 0.0, 10.0);
    float size = 2.5 + hash(lump * 2.3) * 4.5;
    p = center + sphereDir(aRand.z, aRand.w) * pow(aRand.x, 0.6) * size;
    p += vec3(sin(p.y * 0.35 + uTime * 0.15), sin(p.z * 0.3 + uTime * 0.11), cos(p.x * 0.3 + uTime * 0.13)) * 1.4;
    c = mix(vec3(1.0, 0.3, 0.65), vec3(0.2, 0.85, 1.0), hash(lump * 7.7));
    c = mix(c, vec3(0.55, 0.35, 1.0), smoothstep(0.6, 1.0, aRand.x) * 0.6);
    c = mix(c, vec3(1.0), pow(1.0 - aRand.x, 10.0));
  }

  // 2 — giant gold elliptical with globular clusters, set back behind the flagship
  void elliptical(out vec3 p, out vec3 c) {
    float h = hash(aRand.y * 77.7 + aRand.x * 3.3);
    if (h < 0.1) {
      float cl = floor(aRand.y * 8.0);
      vec3 center = rotY(sphereDir(hash(cl * 1.7), hash(cl * 4.1)) * (9.0 + hash(cl * 6.3) * 6.0), uTime * 0.04);
      p = center + sphereDir(aRand.z, aRand.w) * pow(aRand.x, 2.0) * 0.8;
      c = vec3(1.0, 0.9, 0.75);
    } else {
      p = sphereDir(aRand.z, aRand.w) * pow(aRand.x, 2.2) * 13.0;
      p.y *= 0.7;
      p = rotY(p, uTime * 0.04);
      c = mix(vec3(1.0, 0.88, 0.6), vec3(1.0, 0.5, 0.22), smoothstep(0.0, 10.0, length(p)));
    }
    p.z -= 14.0;
  }

  // 3 — a ring galaxy facing the camera, framing the 15
  void ring(out vec3 p, out vec3 c) {
    float h = hash(aRand.x * 41.3 + aRand.w * 17.9);
    if (h < 0.12) {
      p = sphereDir(aRand.z, aRand.w) * pow(aRand.x, 2.0) * 1.6 + vec3(0.0, 0.0, -6.0);
      c = vec3(1.0, 0.85, 0.55);
    } else {
      float r = 11.5 + (aRand.x - 0.5) * 3.0 * aRand.z;
      float ang = aRand.y * TAU + uTime * 0.06;
      p = vec3(cos(ang) * r, sin(ang) * r, (aRand.w - 0.5) * 1.4 - 6.0);
      c = mix(vec3(0.45, 0.7, 1.0), vec3(0.85, 0.95, 1.0), aRand.z);
      c = mix(c, vec3(1.0, 0.5, 0.9), step(0.97, h));
    }
  }

  // 4 — accretion disk with relativistic jets
  void disk(out vec3 p, out vec3 c) {
    float h = hash(aRand.z * 63.1 + aRand.y * 9.7);
    if (h < 0.06) {
      float side = aRand.w < 0.5 ? -1.0 : 1.0;
      float y = 2.0 + pow(aRand.x, 0.8) * 22.0;
      float w = (0.1 + y * 0.05) * aRand.z;
      float a = aRand.y * TAU + uTime * 2.0;
      p = vec3(cos(a) * w, side * y, sin(a) * w);
      c = vec3(0.45, 0.65, 1.0) * (1.2 - aRand.x * 0.8);
    } else {
      float r = 2.6 + pow(aRand.x, 1.7) * 12.0;
      float ang = aRand.y * TAU + uTime * 8.8 / pow(r, 1.5);
      p = vec3(cos(ang) * r, (aRand.w - 0.5) * 0.05 * r, sin(ang) * r);
      float heat = 1.0 - smoothstep(2.6, 11.0, r);
      c = mix(vec3(0.85, 0.22, 0.06), vec3(1.0, 0.78, 0.45), heat);
      c = mix(c, vec3(1.0, 0.97, 0.9), pow(heat, 5.0));
    }
  }

  // 5 — the stars spell PEN 15, inside a faint halo
  void words(out vec3 p, out vec3 c) {
    float h = hash(aRand.y * 23.9 + aRand.z * 5.1);
    if (h < 0.3) {
      float r = 17.0 + pow(aRand.x, 0.5) * 10.0;
      float ang = aRand.w * TAU + uTime * 0.03;
      p = vec3(cos(ang) * r, sin(ang) * r * 0.55, (aRand.z - 0.5) * 3.0 - 4.0);
      c = mix(vec3(0.35, 0.45, 1.0), vec3(0.8, 0.4, 1.0), aRand.y) * 0.7;
    } else {
      p = aText + vec3(sin(uTime * 1.7 + aRand.x * 50.0), cos(uTime * 1.3 + aRand.y * 50.0), sin(uTime * 1.1 + aRand.z * 50.0)) * 0.05;
      c = mix(vec3(0.35, 0.85, 1.0), vec3(1.0, 0.4, 0.95), smoothstep(-10.0, 10.0, aText.x));
    }
  }

  void main() {
    vec3 p;
    vec3 c;
    int s = int(uShape + 0.5);
    if (s == 0) spiral(p, c);
    else if (s == 1) nebula(p, c);
    else if (s == 2) elliptical(p, c);
    else if (s == 3) ring(p, c);
    else if (s == 4) disk(p, c);
    else words(p, c);

    // Arriving galaxies spin down into place.
    p = rotY(p, uSwirl / (1.0 + length(p) * 0.15));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    float size = mix(0.5, 1.6, pow(hash(aRand.x * 17.3 + aRand.w * 3.7), 3.0));
    gl_PointSize = min(size * uPixelRatio * 55.0 / max(depth, 0.1), 42.0);
    float twinkle = 0.75 + 0.25 * sin(uTime * (1.5 + aRand.y * 3.0) + aRand.x * 80.0);
    vAlpha = uFade * twinkle * smoothstep(0.5, 5.0, depth);
    vColor = c;
  }
`,pe=`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vColor * a * a * vAlpha, 1.0);
  }
`;function me(e,t){let n=document.createElement(`canvas`).getContext(`2d`);n.font=t;let r=Math.ceil(n.measureText(`PEN 15`).width),i=r+40;n.canvas.width=i,n.canvas.height=300,n.font=t,n.fillStyle=`#fff`,n.textAlign=`center`,n.textBaseline=`middle`,n.fillText(`PEN 15`,i/2,150);let a=n.getImageData(0,0,i,300).data,o=[];for(let e=0;e<300;e+=2)for(let t=0;t<i;t+=2)a[(e*i+t)*4+3]>128&&o.push(t,e);if(!o.length)return!1;let s=22/r;for(let t=0;t<e.length/3;t++){let n=Math.floor(Math.random()*(o.length/2))*2;e[t*3]=(o[n]+Math.random()*2-i/2)*s,e[t*3+1]=-(o[n+1]+Math.random()*2-150)*s,e[t*3+2]=(Math.random()-.5)*.8}return!0}function he(){let e=(0,k.useRef)(),{geometry:t,material:n}=(0,k.useMemo)(()=>{let e=new S,t=new Float32Array(N*4);for(let e=0;e<t.length;e++)t[e]=Math.random();return e.setAttribute(`position`,new b(new Float32Array(N*3),3)),e.setAttribute(`aRand`,new b(t,4)),e.setAttribute(`aText`,new b(new Float32Array(N*3),3)),{geometry:e,material:new c({uniforms:{uTime:{value:0},uShape:{value:0},uFade:{value:1},uSwirl:{value:0},uPixelRatio:{value:1}},vertexShader:fe,fragmentShader:pe,transparent:!0,depthWrite:!1,blending:2})}},[]);return(0,k.useEffect)(()=>{let e=!0,n=`700 200px Unbounded`;return(document.fonts?document.fonts.load(n).catch(()=>{}):Promise.resolve()).then(()=>{e&&me(t.attributes.aText.array,`${n}, sans-serif`)&&(t.attributes.aText.needsUpdate=!0)}),()=>{e=!1}},[t]),g(({camera:t,gl:r})=>{let i=n.uniforms;i.uTime.value=w(),i.uShape.value=C.shape,i.uFade.value=C.fade,i.uSwirl.value=C.incoming*3,i.uPixelRatio.value=r.getPixelRatio(),e.current.position.copy(t.position).normalize().multiplyScalar(C.away*180-C.incoming*260)}),(0,A.jsxs)(`group`,{ref:e,children:[(0,A.jsx)(`points`,{geometry:t,material:n,frustumCulled:!1}),(0,A.jsx)(ue,{}),(0,A.jsx)(de,{})]})}var ge=3.1,P=Math.PI*2,F=()=>({p:new s,d:new s(0,1,0),spin:0,scale:1,stretch:1,thrust:0});function I(e,t,n,r){let i=e/t*P+n*.3,a=6.5+Math.sin(e*1.7)*.7;r.p.set(Math.cos(i)*a,Math.sin(n*.8+e)*.3,Math.sin(i)*a),r.d.set(-Math.sin(i),0,Math.cos(i)),r.spin=n*.8+e,r.scale=.7,r.stretch=1,r.thrust=.35}function L(e,t,n,r){let i=Math.ceil(e/2),a=e%2?-1:1;r.p.set(a*i*.62,-i*.16+Math.sin(n*1.3+i*.7)*.15,i*.9-5),r.d.set(Math.sin(n*.5+i)*.05,.03,-1),r.spin=a*Math.sin(n*.9+i)*.35,r.scale=.7,r.stretch=1,r.thrust=1}function _e(e,t,n,r){if(e===t-1)r.p.set(-2.2,Math.sin(n*.8)*.15,1.5),r.d.set(1,Math.sin(n*.4)*.08,Math.sin(n*.25)*.3),r.spin=n*.5,r.scale=1.5,r.thrust=.15;else{let i=e/(t-1)*P+n*.12;r.p.set(Math.cos(i)*10,Math.sin(i)*5,-9+Math.sin(i*2+n)*.6),r.d.set(-Math.sin(i),Math.cos(i),0),r.spin=n+e,r.scale=.55,r.thrust=.6}r.stretch=1}function ve(e,t,n,r){let i=(e+.5)/t*O,a=le(i),o=i-a.start;r.p.set(a.ax+a.dx*o,a.ay+a.dy*o,Math.sin(n*.7+e)*.2),r.d.set(a.dx,a.dy,0),r.spin=n*1.5+e,r.scale=O/t/ge*.8,r.stretch=1,r.thrust=0}function ye(e,t,n,r){let i=(e/t+n*.035)%1,a=10.5-i*7.8,o=e*2.39996+n*.2+9*i*i,s=i*i;r.p.set(Math.cos(o)*a,Math.sin(n*2+e)*.08,Math.sin(o)*a),r.d.set(-Math.sin(o)*(1-s)-Math.cos(o)*s,0,Math.cos(o)*(1-s)-Math.sin(o)*s),r.spin=n*3,r.scale=.6*T(0,.08,i)*(1-T(.88,1,i))+1e-4,r.stretch=1+i**3*4,r.thrust=.6}function be(e,t,n,r){let i=e/t*P+n*.25;r.p.set(Math.cos(i)*15,Math.sin(i)*7.5,Math.sin(i*2+n)*.6),r.d.set(-Math.sin(i)*15,Math.cos(i)*7.5,0),r.spin=n*1.2+e,r.scale=.75,r.stretch=1,r.thrust=.3}function xe(e,t,n,r){let i=Math.ceil(e/2),a=e%2?-1:1;r.p.set(a*i*.55,-1.3-i*.12+Math.sin(n*7+e)*.03,-12+i*.8),r.d.set(0,0,-1),r.spin=a*Math.sin(n*2+i)*.25,r.scale=.55,r.stretch=1,r.thrust=1}var R=[I,L,_e,ve,ye,be],z={tip:new f(.11,.45,32),nib:new l(.035,12,8),grip:new i(.12,.15,.5,32),band:new d(.158,.014,8,48),glass:new i(.158,.158,.9,32,1,!0),core:new i(.05,.05,.86,12),body:new i(.16,.16,1.1,32),cap:new i(.16,.11,.12,32),nozzle:new d(.1,.02,8,32),plume:new f(.12,1,24,1,!0).rotateX(Math.PI).translate(0,-.5,0)},B={shell:new a({color:`#1b1f2a`,metalness:.85,roughness:.28,clearcoat:1,clearcoatRoughness:.08}),chrome:new a({color:`#ffffff`,metalness:1,roughness:.06}),grip:new u({color:`#0d0f14`,metalness:.3,roughness:.7}),glass:new a({color:`#cfe8ff`,roughness:.05,transparent:!0,opacity:.22,clearcoat:1,side:2,depthWrite:!1}),nib:new o({color:new x(4,4,4),toneMapped:!1})},V=e=>new c({uniforms:{uColor:{value:e},uIntensity:{value:1}},vertexShader:`
      varying float vH;
      void main() {
        vH = -position.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      uniform vec3 uColor;
      uniform float uIntensity;
      varying float vH;
      void main() {
        float a = pow(clamp(1.0 - vH, 0.0, 1.0), 2.5);
        gl_FragColor = vec4(uColor * a * uIntensity, 1.0);
      }`,transparent:!0,depthWrite:!1,blending:2,side:2}),H=new s(0,1,0),U=F(),W=F(),G=F(),Se=new v,Ce=new v,we=new v,Te=new v,Ee=e=>e*e*(3-2*e),K=(e,t,n)=>e+(t-e)*n;function q(e,t){return t.setFromUnitVectors(H,e.d.normalize()),t.multiply(Te.setFromAxisAngle(H,e.spin))}function De({i:e,n:t}){let n=(0,k.useRef)(),r=(0,k.useRef)(),i=(0,k.useRef)(),a=(0,k.useRef)(0),c=(0,k.useRef)(0),l=(0,k.useRef)(!1),u=(0,k.useRef)(0),d=(0,k.useMemo)(()=>({p:new s,q:new v,s:1,stretch:1,thrust:0}),[]),f=(0,k.useMemo)(()=>{let n=new x().setHSL(e===t-1?.11:.5+e/(t-2)*.36,1,.6);return{accent:n,band:new o({color:n.clone().multiplyScalar(3),toneMapped:!1}),core:new o({color:n.clone(),toneMapped:!1}),plume:V(n.clone().multiplyScalar(1.5))}},[e,t]),p=2.5+ce(e)*3;return g(({camera:o},s)=>{let m=n.current,h=w(),g=Ee(C.frac);R[C.k](e,t,h,U),R[Math.min(C.k+1,R.length-1)](e,t,h,W),d.p.lerpVectors(U.p,W.p,g),d.q.slerpQuaternions(q(U,Se),q(W,Ce),g),d.s=K(U.scale,W.scale,g),d.stretch=K(U.stretch,W.stretch,g),d.thrust=K(U.thrust,W.thrust,g),C.J>.001&&(xe(e,t,h,G),G.p.applyMatrix4(o.matrixWorld),G.d.transformDirection(o.matrixWorld),d.p.lerp(G.p,C.J),d.q.slerp(q(G,we),C.J),d.s=K(d.s,G.scale,C.J),d.stretch=K(d.stretch,1,C.J),d.thrust=K(d.thrust,1,C.J));let _=p+C.J*25;m.position.lerp(d.p,1-Math.exp(-s*_)),m.quaternion.slerp(d.q,1-Math.exp(-s*_*1.3)),a.current*=Math.exp(-s*2),c.current+=a.current*s*30,r.current.rotation.y=c.current,u.current+=(+!!l.current-u.current)*Math.min(1,s*10);let v=d.s*(1+a.current*.3+u.current*.12);m.scale.set(v,v*d.stretch,v),f.core.color.copy(f.accent).multiplyScalar(1.4+Math.sin(h*3+e)*.5+a.current*5);let y=d.thrust+a.current;i.current.scale.set(1+y*.4,.3+y*2.4+C.J*3,1+y*.4),f.plume.uniforms.uIntensity.value=.5+y*1.2+C.J}),(0,A.jsx)(`group`,{ref:n,onClick:t=>{t.stopPropagation(),a.current=1,se.blip(e),dispatchEvent(new CustomEvent(`pen-scan`,{detail:{x:t.nativeEvent.clientX,y:t.nativeEvent.clientY,i:e}}))},onPointerOver:e=>{e.stopPropagation(),l.current=!0,E.hoverPen=!0},onPointerOut:()=>{l.current=!1,E.hoverPen=!1},children:(0,A.jsxs)(`group`,{ref:r,children:[(0,A.jsx)(`mesh`,{geometry:z.tip,material:B.chrome,"position-y":1.375}),(0,A.jsx)(`mesh`,{geometry:z.nib,material:B.nib,"position-y":1.6}),(0,A.jsx)(`mesh`,{geometry:z.grip,material:B.grip,"position-y":.9}),(0,A.jsx)(`mesh`,{geometry:z.band,material:f.band,"position-y":.62,"rotation-x":Math.PI/2}),(0,A.jsx)(`mesh`,{geometry:z.glass,material:B.glass,"position-y":.15}),(0,A.jsx)(`mesh`,{geometry:z.core,material:f.core,"position-y":.15}),(0,A.jsx)(`mesh`,{geometry:z.band,material:f.band,"position-y":-.3,"rotation-x":Math.PI/2}),(0,A.jsx)(`mesh`,{geometry:z.body,material:B.shell,"position-y":-.85}),(0,A.jsx)(`mesh`,{geometry:z.cap,material:B.shell,"position-y":-1.46}),(0,A.jsx)(`mesh`,{geometry:z.nozzle,material:f.band,"position-y":-1.53,"rotation-x":Math.PI/2}),(0,A.jsx)(`group`,{ref:i,"position-y":-1.53,children:(0,A.jsx)(`mesh`,{geometry:z.plume,material:f.plume,raycast:()=>null})})]})})}var J=1400,Y=240,Oe=`
  uniform float uTravel;
  uniform float uLen;
  uniform float uOpacity;
  attribute vec4 aSeed; // x, y, phase, 0 for the head / tail length for the tail
  attribute float aHue;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float z = -241.0 + mod(aSeed.z * ${Y}.0 + uTravel, ${Y}.0);
    z -= aSeed.w * uLen;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(aSeed.x, aSeed.y, z, 1.0);
    vColor = mix(vec3(0.6, 0.8, 1.0), vec3(1.0, 0.5, 1.0), aHue) * 2.0;
    vAlpha = uOpacity * step(aSeed.w, 0.0) * smoothstep(-${Y}.0, -150.0, z);
  }
`,ke=`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor * vAlpha, 1.0);
  }
`;function Ae(){let e=(0,k.useRef)(),t=(0,k.useRef)(0),{geometry:n,material:r}=(0,k.useMemo)(()=>{let e=new Float32Array(J*2*4),t=new Float32Array(J*2);for(let n=0;n<J;n++){let r=Math.random()*Math.PI*2,i=1.5+Math.random()**.7*16,a=Math.random(),o=.5+Math.random(),s=Math.random()<.8?0:Math.random();e.set([Math.cos(r)*i,Math.sin(r)*i,a,0,Math.cos(r)*i,Math.sin(r)*i,a,o],n*8),t[n*2]=t[n*2+1]=s}let n=new S;return n.setAttribute(`position`,new b(new Float32Array(J*2*3),3)),n.setAttribute(`aSeed`,new b(e,4)),n.setAttribute(`aHue`,new b(t,1)),{geometry:n,material:new c({uniforms:{uTravel:{value:0},uLen:{value:0},uOpacity:{value:0}},vertexShader:Oe,fragmentShader:ke,transparent:!0,depthWrite:!1,blending:2})}},[]);return g(({camera:n},i)=>{let a=Math.min(1,C.J+E.speed/12e3);t.current+=i*(C.J*420+E.speed*.02);let o=r.uniforms;o.uTravel.value=t.current,o.uLen.value=2+C.J*60,o.uOpacity.value=Math.min(1,a*1.5),e.current.visible=a>.01,e.current.position.copy(n.position),e.current.quaternion.copy(n.quaternion)}),(0,A.jsx)(`lineSegments`,{ref:e,geometry:n,material:r,frustumCulled:!1,raycast:()=>null})}var X=[e=>[Math.sin(e*.05)*2,7.5,19,0,-.5,0,0,0],e=>[Math.sin(e*.3)*.5,2.2,8.5,0,0,-8,2.4,0],e=>[Math.sin(e*.2)*.8,.3,9,0,0,0,1.6,-2.2],()=>[0,-2.6,23,0,-2.6,0,.4,0],e=>[-3.5+Math.sin(e*.1)*1.5,3.2,17,-3.5,0,0,1,3.5],()=>[0,0,27,0,0,0,0,0]],Z=new s,Q=new s,$=new s,je=e=>e*e*(3-2*e);function Me(){return g(({camera:e,size:t},n)=>{let r=w(),i=je(C.frac),a=X[C.k](r),o=X[Math.min(C.k+1,X.length-1)](r),s=a.map((e,t)=>e+(o[t]-e)*i),c=t.width/t.height,l=Math.max(1,1.15/c);if(Q.set(s[3],s[4],s[5]),Z.set(s[0],s[1],s[2]).sub(Q).multiplyScalar(l).add(Q),c<1){let e=s[6]*(1/c-1)*3;Z.x+=s[7],Q.x+=s[7],Z.y-=e,Q.y-=e}Z.x+=E.mouse.x*.6,Z.y+=E.mouse.y*.4;let u=E.calm?0:C.J*.08;Z.x+=(Math.random()-.5)*u,Z.y+=(Math.random()-.5)*u;let d=1-Math.exp(-n*3);e.position.lerp(Z,d),$.lerp(Q,d),e.lookAt($),e.rotateZ(C.J*Math.sin(r*1.5)*(E.calm?0:.08));let f=48+C.J*(E.calm?8:38)+Math.min(E.speed/150,10);e.fov+=(f-e.fov)*Math.min(1,n*5),e.updateProjectionMatrix(),e.updateMatrixWorld()},-1),null}function Ne(){return g(()=>Object.assign(C,oe(E.formation)),-1),null}function Pe(){let e=(0,k.useRef)();return g((t,n)=>{e.current.rotation.y+=n*(.004+C.J*.25)}),(0,A.jsx)(`group`,{ref:e,children:(0,A.jsx)(ie,{radius:180,depth:80,count:6e3,factor:6,saturation:.6,fade:!0,speed:.6})})}function Fe(){let e=(0,k.useRef)(),t=(0,k.useRef)();return g(()=>{let n=6e-4+C.J*(E.calm?.002:.006)+Math.min(E.speed/3e3,1)*.003;e.current?.offset.set(n,n*.6),t.current&&(t.current.intensity=1.3+C.flash*2)}),(0,A.jsxs)(ne,{multisampling:0,children:[(0,A.jsx)(re,{ref:t,mipmapBlur:!0,intensity:1.3,luminanceThreshold:.25,luminanceSmoothing:.3}),(0,A.jsx)(ee,{ref:e,radialModulation:!0,modulationOffset:.15}),(0,A.jsx)(te,{eskil:!1,offset:.25,darkness:.75})]})}function Ie(){return(0,A.jsx)(`div`,{className:`space-canvas`,"aria-hidden":`true`,children:(0,A.jsxs)(_,{dpr:[1,1.75],camera:{position:[0,7.5,19],fov:48,near:.1,far:1200},gl:{antialias:!1,powerPreference:`high-performance`},onCreated:({gl:e})=>e.toneMapping=4,children:[(0,A.jsx)(Ne,{}),(0,A.jsx)(Me,{}),(0,A.jsx)(`color`,{attach:`background`,args:[`#02030a`]}),(0,A.jsx)(`ambientLight`,{intensity:.25}),(0,A.jsx)(`directionalLight`,{position:[4,6,8],intensity:1.6,color:`#dfe8ff`}),(0,A.jsx)(`pointLight`,{position:[0,0,0],intensity:60,distance:30,color:`#9ab8ff`}),(0,A.jsxs)(h,{resolution:256,frames:1,children:[(0,A.jsx)(m,{form:`rect`,color:`#cfe0ff`,intensity:4,position:[0,5,-6],scale:[10,2,1]}),(0,A.jsx)(m,{form:`rect`,color:`#5ef0ff`,intensity:3,position:[-7,1,3],"rotation-y":Math.PI/2,scale:[8,1.2,1]}),(0,A.jsx)(m,{form:`rect`,color:`#ff5ad9`,intensity:3,position:[7,-1,3],"rotation-y":-Math.PI/2,scale:[8,1.2,1]}),(0,A.jsx)(m,{form:`ring`,color:`#ffffff`,intensity:2,position:[0,-5,5],scale:4})]}),(0,A.jsx)(Pe,{}),(0,A.jsx)(he,{}),Array.from({length:15},(e,t)=>(0,A.jsx)(De,{i:t,n:15},t)),(0,A.jsx)(Ae,{}),(0,A.jsx)(Fe,{})]})})}export{Ie as default};