import{a as e,i as t,n,r,t as i}from"./index-DZtzNmX0.js";import{a,c as o,i as s,l as c,n as l,o as u,r as d,s as f,t as p,u as m}from"./Wheel-C2-VhujA.js";var h=e(t(),1),ee=i(),g=152/170,_=.2,te=4500,v=[[`#f59e0b`,`#f59e0b`,`#f472b6`,`#ec4899`],[`#be123c`,`#e11d48`,`#fda4af`,`#f472b6`],[`#f47267`,`#e53e3e`,`#fbcfe8`,`#fda4af`],[`#06b6d4`,`#06b6d4`,`#a5f3fc`,`#a5f3fc`],[`#047857`,`#047857`,`#a7f3d0`,`#6ee7b7`],[`#84cc16`,`#84cc16`,`#fef3c7`,`#fde68a`],[`#e53e3e`,`#e53e3e`,`#e6d5b8`,`#f5f5f4`],[`#0f172a`,`#1e293b`,`#a5f3fc`,`#67e8f9`],[`#1e1b16`,`#44403c`,`#e5e7eb`,`#d6d3d1`]];function ne(e){return[parseInt(e.slice(1,3),16)/255,parseInt(e.slice(3,5),16)/255,parseInt(e.slice(5,7),16)/255]}function y(e,t,n){return[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]}function re(e){return(1-Math.cos(Math.PI*e))/2}function ie(e,t,n,r){let i=3*e,a=3*(n-e)-i,o=1-i-a,s=3*t,c=3*(r-t)-s,l=1-s-c,u=e=>((o*e+a)*e+i)*e,d=e=>((l*e+c)*e+s)*e,f=e=>(3*o*e+2*a)*e+i;return e=>{if(e<=0)return 0;if(e>=1)return 1;let t=e;for(let n=0;n<8;n++){let n=u(t)-e;if(Math.abs(n)<1e-6)break;let r=f(t);if(Math.abs(r)<1e-6)break;t-=n/r}return t=Math.min(1,Math.max(0,t)),d(t)}}var b=`
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,x=`
precision mediump float;

uniform vec2  u_res;      // Canvas-Größe in Gerätepixeln
uniform float u_time;     // Sekunden
uniform float u_rotation; // Rad, im Uhrzeigersinn (Bildschirm-Koords, y unten)
uniform float u_count;    // Anzahl Segmente
uniform float u_win;      // Gewinner-Segment oder -1
uniform float u_morph;    // Blob-Morph-Hüllkurve 0..1 (sin(pi*p) beim Dreh)
uniform float u_dim;      // 1 = leeres Rad abdunkeln
uniform vec2  u_gradOff;  // wanderender Gradient-Mittelpunkt (normalisiert)
uniform vec3  u_col0;
uniform vec3  u_col1;
uniform vec3  u_col2;
uniform vec3  u_col3;
uniform float u_grain;   // Filmkorn-Stärke gegen Banding

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Zwei statische Wobble-Felder (Fourier-Summen); der Shader mischt sie per
// u_morph — organische Blob-Form wie das Catmull-Rom in v1.
float wobA(float th) {
  return 0.050 * sin(3.0 * th)
       + 0.035 * sin(5.0 * th + 1.7)
       + 0.022 * sin(8.0 * th + 0.6)
       + 0.012 * sin(13.0 * th + 2.9);
}
float wobB(float th) {
  return 0.045 * sin(3.0 * th + 2.1)
       + 0.040 * sin(6.0 * th + 0.4)
       + 0.025 * sin(9.0 * th + 3.3)
       + 0.015 * sin(12.0 * th + 1.1);
}

void main() {
  // Bildschirm-Koords mit y nach unten (wie SVG), zentriert, auf Höhe normiert
  vec2 p = vec2(gl_FragCoord.x - 0.5 * u_res.x,
                0.5 * u_res.y - gl_FragCoord.y) / u_res.y;
  float r = length(p);
  float th = atan(p.y, p.x); // y unten -> Winkel läuft im Uhrzeigersinn

  float wob = mix(wobA(th), wobB(th), clamp(u_morph * 1.3, 0.0, 1.0));
  float rad = ${g.toFixed(5)} * (1.0 + wob);
  float d = r - rad; // ~ signierte Distanz zur Blob-Kante

  // Duotone-Verlauf: erste Farbe dominant bis 70 %, dann weich zu Farbe 2/3
  vec2 g = p - u_gradOff;
  float gt = clamp(length(g) / ${g.toFixed(5)}, 0.0, 1.0);
  vec3 col;
  if (gt < 0.7)      col = mix(u_col0, u_col1, smoothstep(0.0, 0.7, gt));
  else if (gt < 0.9) col = mix(u_col1, u_col2, smoothstep(0.7, 0.9, gt));
  else               col = mix(u_col2, u_col3, smoothstep(0.9, 1.0, gt));

  float inside = step(d, 0.0);

  // Segmente: weiße Trennlinien + Gewinner-Highlight (nur innerhalb des Blobs)
  if (u_count > 0.5 && inside > 0.5) {
    float seg = 6.28318530718 / u_count;
    float a = th - u_rotation;
    float f = fract(a / seg);
    float distPx = min(f, 1.0 - f) * seg * r * u_res.y; // Abstand zur Trennlinie in Pixeln
    float line = 1.0 - smoothstep(0.5, 1.5, distPx);
    col = mix(col, vec3(1.0), line * 0.35);
    float segIdx = mod(floor(a / seg), u_count);
    if (u_win > -0.5 && abs(segIdx - u_win) < 0.5) {
      col = mix(col, vec3(1.0), 0.25);
    }
  }

  // Hub: weiße Scheibe + rotes Fadenkreuz (Fadenkreuz nur ohne Gewinner)
  float hub = 1.0 - smoothstep(${_.toFixed(5)} - 0.004,
                                ${_.toFixed(5)} + 0.004, r);
  col = mix(col, vec3(1.0), hub);
  if (u_win < -0.5 && r < ${_.toFixed(5)}) {
    vec2 hp = p;
    float cross = max(
      step(abs(hp.x), 0.011) * step(abs(hp.y), 0.032),
      step(abs(hp.y), 0.011) * step(abs(hp.x), 0.032));
    col = mix(col, vec3(0.91, 0.20, 0.12), cross);
  }

  // Weicher, unscharfer Rand DIREKT auf dem Rad: innen deckend, außen
  // exponentiell auslaufend (GPU-Weichzeichnung statt CSS-blur-Layer)
  float blurW = 0.028; // ~10 px bei 340 px
  float aa = max(fwidth(d), 1e-5);
  float cover = exp(-max(d, 0.0) / blurW) * (1.0 - smoothstep(-aa, 0.0, d));
  cover *= mix(1.0, 0.3, u_dim);

  // Filmkorn gegen Banding (Vanta-Trick), nur wo das Rad sichtbar ist
  col += (hash(gl_FragCoord.xy + vec2(fract(u_time) * 61.7)) - 0.5) * u_grain * cover;

  gl_FragColor = vec4(col, cover);
}
`,S=r(),C=340,w=C/2,T=2,E=.035,ae=ie(.12,.8,.2,1);function D(e,t,n){let r=e.createShader(t);if(!r)throw Error(`kein Shader-Objekt`);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r)??`unbekannt`;throw e.deleteShader(r),Error(`Shader-Kompilierung fehlgeschlagen: ${t}`)}return r}function O(e,t,n){let r=v[e]??v[0],i=v[t]??v[0];return r.map((e,t)=>{let r=i[Math.min(t,i.length-1)]??e;return y(ne(e),ne(r),n)})}function oe({items:e,rotation:t,spinning:n,winIndex:r}){let i=(0,h.useRef)(null),a=(0,h.useRef)(null),o=(0,h.useRef)(null),s=(0,h.useRef)(0),l=(0,h.useRef)(0),u=(0,h.useRef)(0),[d,f]=(0,h.useState)(null),m=e.length,ee=r===null?null:e[r],g=(e,t,n,s)=>{let c=a.current,l=o.current,u=i.current;c&&l&&u&&u.width!==0&&(c.viewport(0,0,u.width,u.height),c.clearColor(0,0,0,0),c.clear(c.COLOR_BUFFER_BIT),c.uniform2f(l.u_res,u.width,u.height),c.uniform1f(l.u_time,s),c.uniform1f(l.u_rotation,e*Math.PI/180),c.uniform1f(l.u_count,m),c.uniform1f(l.u_win,r===null?-1:r),c.uniform1f(l.u_morph,t),c.uniform1f(l.u_dim,+(m===0)),c.uniform2f(l.u_gradOff,t*.059,t*.047),c.uniform3f(l.u_col0,...n[0]??[1,1,1]),c.uniform3f(l.u_col1,...n[1]??[1,1,1]),c.uniform3f(l.u_col2,...n[2]??[1,1,1]),c.uniform3f(l.u_col3,...n[3]??[1,1,1]),c.uniform1f(l.u_grain,E),c.drawArrays(c.TRIANGLES,0,3))};return(0,h.useEffect)(()=>{let e=i.current;if(!e)return;let t=null;try{t=e.getContext(`webgl`,{alpha:!0,antialias:!0,premultipliedAlpha:!1,preserveDrawingBuffer:!1})??e.getContext(`experimental-webgl`,{alpha:!0})}catch{t=null}if(!t)f(!1);else try{let e=D(t,t.VERTEX_SHADER,b),n=D(t,t.FRAGMENT_SHADER,x),r=t.createProgram();if(!r)throw Error(`kein Programm`);if(t.attachShader(r,e),t.attachShader(r,n),t.linkProgram(r),!t.getProgramParameter(r,t.LINK_STATUS))throw Error(t.getProgramInfoLog(r)??`Link fehlgeschlagen`);t.useProgram(r);let i=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,i),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let s=t.getAttribLocation(r,`a_pos`);t.enableVertexAttribArray(s),t.vertexAttribPointer(s,2,t.FLOAT,!1,0,0),t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA);let c=e=>t.getUniformLocation(r,e);o.current={u_res:c(`u_res`),u_time:c(`u_time`),u_rotation:c(`u_rotation`),u_count:c(`u_count`),u_win:c(`u_win`),u_morph:c(`u_morph`),u_dim:c(`u_dim`),u_gradOff:c(`u_gradOff`),u_col0:c(`u_col0`),u_col1:c(`u_col1`),u_col2:c(`u_col2`),u_col3:c(`u_col3`),u_grain:c(`u_grain`)},a.current=t,f(!0)}catch(e){console.warn(`shader-rad: WebGL nicht verfügbar, fallback auf svg`,e),a.current=null,o.current=null,f(!1)}},[]),(0,h.useEffect)(()=>{let e=i.current;if(!e||d!==!0)return;let t=()=>{let t=e.getBoundingClientRect(),n=Math.min(window.devicePixelRatio||1,T),r=Math.max(1,Math.round(t.width*n)),i=Math.max(1,Math.round(t.height*n));(e.width!==r||e.height!==i)&&(e.width=r,e.height=i)};t();let n=new ResizeObserver(t);return n.observe(e),()=>n.disconnect()},[d]),(0,h.useEffect)(()=>{if(d!==!0||n)return;let e=O(l.current,l.current,0);g(s.current,0,e,0)},[d,n,m,r]),(0,h.useEffect)(()=>{if(d!==!0||!n)return;let e=s.current,r=t,i=(l.current+1)%v.length,a=null,o=t=>{a===null&&(a=t);let n=Math.min((t-a)/te,1),c=ae(n),d=e+(r-e)*c;s.current=d,n>=1&&(l.current=i);let f=O(l.current,i,re(n));g(d,Math.sin(Math.PI*n),f,t/1e3),n<1?u.current=requestAnimationFrame(o):g(r,0,O(i,i,0),t/1e3)};return u.current=requestAnimationFrame(o),()=>cancelAnimationFrame(u.current)},[d,n,t]),d===!1?(0,S.jsx)(p,{items:e,rotation:t,spinning:n,winIndex:r}):(0,S.jsxs)(`div`,{className:`wheel-wrap`,children:[(0,S.jsx)(`canvas`,{ref:i,className:`wheel-canvas`,"aria-hidden":`true`}),(0,S.jsxs)(`svg`,{className:`wheel-layer`,viewBox:`0 0 ${C} ${C}`,role:`img`,"aria-label":`Speiserad (shader)`,style:{pointerEvents:`none`},children:[m>0&&(0,S.jsx)(`g`,{style:{transform:`rotate(${t}deg)`,transformOrigin:`${w}px ${w}px`,transition:n?`transform 4500ms cubic-bezier(0.12, 0.8, 0.2, 1)`:`none`},children:e.map((e,t)=>{let n=c(m),i=t*n+n/2,a=i*Math.PI/180,o=w+104*Math.cos(a),s=w+104*Math.sin(a);return(0,S.jsx)(`text`,{x:o,y:s,textAnchor:`middle`,dominantBaseline:`middle`,fontSize:20,fill:`#ffffff`,fillOpacity:r===t?1:.8,style:{transform:`rotate(${i+90}deg)`,transformOrigin:`${o}px ${s}px`,filter:`drop-shadow(0 1px 3px rgba(0,0,0,0.3))`},children:e.emoji},e.id)})}),ee&&(0,S.jsx)(`text`,{x:w,y:w,textAnchor:`middle`,dominantBaseline:`central`,fontSize:30,children:ee.emoji})]}),m===0&&(0,S.jsxs)(`div`,{className:`absolute inset-0 flex flex-col items-center justify-center gap-1 px-10 text-center`,children:[(0,S.jsx)(`p`,{style:{fontSize:14,fontWeight:700,color:`var(--text)`},children:`Noch keine Rezepte`}),(0,S.jsx)(`p`,{style:{fontSize:12,color:`var(--muted)`},children:`„+ Neues Rezept“ tippen`})]})]})}var se=`v2 · 2026-12-14 · webgl-shader-rad (blob, duotone, korn, weicher rand im shader)`,k=()=>{let e=(0,ee.c)(72),{ownRecipes:t,addRecipe:r,updateRecipe:i,deleteRecipe:c}=l(),[p,g]=(0,h.useState)(`own`),[_,te]=(0,h.useState)(0),[v,ne]=(0,h.useState)(!1),y;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(y=[],e[0]=y):y=e[0];let[re,ie]=(0,h.useState)(y),[b,x]=(0,h.useState)(null),[C,w]=(0,h.useState)(null),[T,E]=(0,h.useState)(null),[ae,D]=(0,h.useState)(!1),[O,k]=(0,h.useState)(!1),[A,j]=(0,h.useState)(!1),fe;e[1]===Symbol.for(`react.memo_cache_sentinel`)?(fe=[],e[1]=fe):fe=e[1];let[M,pe]=(0,h.useState)(fe),[N,me]=(0,h.useState)(`all`),he=p===`own`?t:d,ge;e[2]!==N||e[3]!==he?(ge=[...he].filter(e=>N===`all`||o(e.category)===N).sort(ce),e[2]=N,e[3]=he,e[4]=ge):ge=e[4];let P=ge,F,I;e[5]===P?(F=e[6],I=e[7]):(F=()=>{let e=[...P].sort(le);pe(e.slice(0,20))},I=[P],e[5]=P,e[6]=F,e[7]=I),(0,h.useEffect)(F,I);let _e=v?re:M,L;e[8]!==M||e[9]!==_||e[10]!==v?(L=()=>{if(M.length===0||v)return;let e=M;ie(e),ne(!0),x(null),w(null);let t=e.length,n=(5+Math.floor(Math.random()*4))*360,r=_+n+Math.random()*360,i=m(r,t),a=e[i];te(r),window.setTimeout(()=>{ne(!1),w(i),a&&x(a),typeof navigator<`u`&&`vibrate`in navigator&&navigator.vibrate(60)},4550)},e[8]=M,e[9]=_,e[10]=v,e[11]=L):L=e[11];let ve=L,R=p===`own`?t:d,ye,be,xe,Se;e[12]===Symbol.for(`react.memo_cache_sentinel`)?(be=()=>j(!0),xe=(0,S.jsx)(`i`,{}),Se=(0,S.jsx)(`i`,{}),ye=(0,S.jsx)(`i`,{}),e[12]=ye,e[13]=be,e[14]=xe,e[15]=Se):(ye=e[12],be=e[13],xe=e[14],Se=e[15]);let z;e[16]===A?z=e[17]:(z=(0,S.jsxs)(`button`,{type:`button`,className:`burger`,"aria-label":`Menü öffnen`,"aria-expanded":A,onClick:be,children:[xe,Se,ye]}),e[16]=A,e[17]=z);let Ce;e[18]===Symbol.for(`react.memo_cache_sentinel`)?(Ce=(0,S.jsxs)(`h1`,{className:`brand-top`,children:[`speiserad`,(0,S.jsx)(`span`,{className:`brand-dot`,children:`.`}),(0,S.jsx)(`span`,{style:{fontSize:`0.55em`,color:`var(--red)`,marginLeft:6},children:`v2`})]}),e[18]=Ce):Ce=e[18];let B;e[19]===z?B=e[20]:(B=(0,S.jsxs)(`div`,{className:`topbar`,children:[z,Ce]}),e[19]=z,e[20]=B);let we=M.length===0||v,Te;e[21]===Symbol.for(`react.memo_cache_sentinel`)?(Te=(0,S.jsx)(`div`,{className:`wheel-halo`,"aria-hidden":`true`}),e[21]=Te):Te=e[21];let V;e[22]!==_||e[23]!==v||e[24]!==_e||e[25]!==C?(V=(0,S.jsx)(oe,{items:_e,rotation:_,spinning:v,winIndex:C}),e[22]=_,e[23]=v,e[24]=_e,e[25]=C,e[26]=V):V=e[26];let Ee;e[27]===Symbol.for(`react.memo_cache_sentinel`)?(Ee=(0,S.jsx)(`div`,{className:`wheel-pointer`,"aria-hidden":`true`}),e[27]=Ee):Ee=e[27];let H;e[28]!==ve||e[29]!==we||e[30]!==V?(H=(0,S.jsxs)(`button`,{type:`button`,className:`wheel-btn`,onClick:ve,disabled:we,"aria-label":`Drehen!`,children:[Te,V,Ee]}),e[28]=ve,e[29]=we,e[30]=V,e[31]=H):H=e[31];let De=v?`Dreht …`:`Zum Drehen tippen · ${M.length}/${P.length} · ${f[p]} · shader`,U;e[32]===De?U=e[33]:(U=(0,S.jsx)(`p`,{className:`caption`,children:De}),e[32]=De,e[33]=U);let Oe;e[34]===Symbol.for(`react.memo_cache_sentinel`)?(Oe=[`own`,`external`],e[34]=Oe):Oe=e[34];let W;e[35]===p?W=e[36]:(W=(0,S.jsx)(`div`,{className:`tabs-minimal tabs-under-wheel`,role:`tablist`,"aria-label":`Rezeptquelle`,children:Oe.map(e=>(0,S.jsx)(`button`,{type:`button`,role:`tab`,"aria-selected":p===e,className:p===e?`active`:``,onClick:()=>g(e),children:f[e]},e))}),e[35]=p,e[36]=W);let G;e[37]===N?G=e[38]:(G=(0,S.jsx)(`div`,{className:`filter-chips`,role:`group`,"aria-label":`Nach Gang filtern`,children:[`all`,...u].map(e=>(0,S.jsx)(`button`,{type:`button`,className:N===e?`active`:``,onClick:()=>me(e),children:e===`all`?`alle`:e.toLowerCase()},e))}),e[37]=N,e[38]=G);let K;if(e[39]!==P){let t;e[41]===Symbol.for(`react.memo_cache_sentinel`)?(t=e=>(0,S.jsx)(`li`,{children:(0,S.jsxs)(`button`,{type:`button`,className:`pick-row`,onClick:()=>x(e),children:[(0,S.jsx)(`span`,{className:`em`,"aria-hidden":`true`,children:e.emoji}),(0,S.jsx)(`span`,{className:`t`,children:e.title}),(0,S.jsx)(`span`,{className:`c`,children:e.category})]})},e.id),e[41]=t):t=e[41],K=P.map(t),e[39]=P,e[40]=K}else K=e[40];let q;e[42]===K?q=e[43]:(q=(0,S.jsx)(`ul`,{className:`pick-list`,"aria-label":`Gerichte direkt auswählen`,children:K}),e[42]=K,e[43]=q);let J;e[44]!==A||e[45]!==p?(J=A&&(0,S.jsx)(`div`,{className:`modal-bg menu-bg`,onClick:()=>j(!1),role:`dialog`,"aria-modal":`true`,"aria-label":`Menü`,children:(0,S.jsxs)(`div`,{className:`modal menu`,onClick:ue,children:[(0,S.jsx)(`button`,{type:`button`,className:`menu-item`,onClick:()=>{j(!1),k(!0)},children:`Rezepte verwalten`}),(0,S.jsx)(`button`,{type:`button`,className:`menu-item`,disabled:p!==`own`,onClick:()=>{j(!1),E(null),D(!0)},children:`＋ Neues Rezept`}),(0,S.jsx)(n,{to:`/`,className:`menu-item`,onClick:()=>j(!1),children:`zur v1 (svg)`}),(0,S.jsxs)(`p`,{className:`menu-foot`,children:[`speiserad `,se]})]})}),e[44]=A,e[45]=p,e[46]=J):J=e[46];let Y;e[47]===b?Y=e[48]:(Y=b&&(0,S.jsx)(a,{recipe:b,onClose:()=>{x(null),w(null)}}),e[47]=b,e[48]=Y);let X;e[49]!==r||e[50]!==ae?(X=ae&&(0,S.jsx)(s,{existing:null,onClose:()=>D(!1),onSave:e=>{r(e),D(!1)}}),e[49]=r,e[50]=ae,e[51]=X):X=e[51];let Z;e[52]!==T||e[53]!==i?(Z=T&&(0,S.jsx)(s,{existing:T,onClose:()=>E(null),onSave:e=>{i(T.id,e),E(null)}}),e[52]=T,e[53]=i,e[54]=Z):Z=e[54];let Q;e[55]!==c||e[56]!==R||e[57]!==O||e[58]!==p?(Q=O&&(0,S.jsx)(`div`,{className:`modal-bg`,onClick:()=>k(!1),role:`dialog`,"aria-modal":`true`,"aria-label":`Rezeptliste`,children:(0,S.jsxs)(`div`,{className:`modal`,onClick:de,children:[(0,S.jsx)(`h2`,{children:f[p]}),R.length===0?(0,S.jsx)(`p`,{className:`empty-note`,children:`Noch keine Rezepte. Füge über „＋ Neues Rezept“ eines hinzu.`}):(0,S.jsx)(`ul`,{style:{marginTop:`0.8rem`},children:R.map(e=>(0,S.jsxs)(`li`,{className:`list-item`,children:[(0,S.jsx)(`span`,{className:`em`,children:e.emoji}),(0,S.jsxs)(`div`,{className:`meta`,children:[(0,S.jsx)(`p`,{className:`t`,children:e.title}),(0,S.jsx)(`p`,{className:`c`,children:e.category})]}),p===`own`&&(0,S.jsxs)(S.Fragment,{children:[(0,S.jsx)(`button`,{type:`button`,"aria-label":`${e.title} bearbeiten`,onClick:()=>{k(!1),E(e)},className:`btn-small`,children:`Bearbeiten`}),(0,S.jsx)(`button`,{type:`button`,"aria-label":`${e.title} löschen`,onClick:()=>c(e.id),className:`btn-small danger`,children:`Löschen`})]})]},e.id))}),(0,S.jsx)(`div`,{className:`btn-row`,children:(0,S.jsx)(`button`,{type:`button`,onClick:()=>k(!1),className:`btn-line`,children:`Schließen`})})]})}),e[55]=c,e[56]=R,e[57]=O,e[58]=p,e[59]=Q):Q=e[59];let $;return e[60]!==B||e[61]!==H||e[62]!==U||e[63]!==W||e[64]!==G||e[65]!==q||e[66]!==J||e[67]!==Y||e[68]!==X||e[69]!==Z||e[70]!==Q?($=(0,S.jsxs)(`main`,{className:`app-shell`,children:[B,H,U,W,G,q,J,Y,X,Z,Q]}),e[60]=B,e[61]=H,e[62]=U,e[63]=W,e[64]=G,e[65]=q,e[66]=J,e[67]=Y,e[68]=X,e[69]=Z,e[70]=Q,e[71]=$):$=e[71],$};function ce(e,t){return e.title.localeCompare(t.title,`de`)}function le(){return Math.random()-.5}function ue(e){return e.stopPropagation()}function de(e){return e.stopPropagation()}export{k as component};