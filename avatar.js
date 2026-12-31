(() => {
  const canvas=document.getElementById('avatar-canvas');
  if(!canvas)return;
  const stage=canvas.closest('.world-stage'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl){stage.classList.add('no-webgl');return;}
  const VS=`attribute vec3 aPos;attribute vec3 aNorm;uniform vec3 uCenter,uScale;uniform float uRot,uYaw,uAspect,uBob;varying vec3 vNorm;varying vec3 vPos;
void main(){float c=cos(uRot),s=sin(uRot);vec3 p=aPos*uScale;vec3 n=aNorm/uScale;
p=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z)+uCenter;
n=normalize(vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z));
float cy=cos(uYaw),sy=sin(uYaw);p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);
n=vec3(cy*n.x+sy*n.z,n.y,-sy*n.x+cy*n.z);
p.y+=uBob;vPos=p;vNorm=n;gl_Position=vec4((p.x-.17)/(1.94*uAspect),(p.y-1.93)/1.94,-p.z*.14,1.0);}`;
  const FS=`precision mediump float;uniform vec3 uColor;varying vec3 vNorm,vPos;void main(){vec3 n=normalize(vNorm);vec3 key=normalize(vec3(-.6,.8,1.0));vec3 rim=normalize(vec3(.8,.3,-1.0));
float dif=max(dot(n,key),0.0), edge=max(dot(n,rim),0.0);
vec3 halfv=normalize(key+vec3(0.0,0.0,1.0));
float spec=pow(max(dot(n,halfv),0.0),26.0)*.10;
vec3 col=uColor*(.59+.47*dif)+vec3(.11,.055,.10)*edge+spec;
gl_FragColor=vec4(col,1.0);}`;
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  let program;
  try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VS));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));}catch(e){stage.classList.add('no-webgl');return}
  gl.useProgram(program);
  const aPos=gl.getAttribLocation(program,'aPos'),aNorm=gl.getAttribLocation(program,'aNorm');
  const U={};for(const k of ['Center','Scale','Rot','Yaw','Aspect','Bob','Color'])U[k]=gl.getUniformLocation(program,'u'+k);
  // A true 3D sphere mesh, reused as carefully shaped components with smooth normals.
  const data=[],idx=[],rows=20,cols=28;
  for(let i=0;i<=rows;i++){const phi=i/rows*Math.PI;for(let j=0;j<=cols;j++){const theta=j/cols*Math.PI*2;const x=Math.sin(phi)*Math.cos(theta),y=Math.cos(phi),z=Math.sin(phi)*Math.sin(theta);data.push(x,y,z,x,y,z)}}
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(aPos);gl.vertexAttribPointer(aNorm,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(aNorm);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
  const hex=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
  const colors={skin:hex('B07546'),skinLight:hex('C08858'),skinDark:hex('8E4F35'),hair:hex('211722'),hair2:hex('33232E'),hair3:hex('43303B'),blazer:hex('692F4C'),blazerR:hex('4B253F'),shirt:hex('F5E9D7'),gold:hex('D5A45C'),white:hex('FFFAEF'),iris:hex('442820'),black:hex('17131D'),lip:hex('8D3E46'),mouth:hex('54232A'),blush:hex('BC7658')};
  function draw(x,y,z,sx,sy,sz,col,rot=0){gl.uniform3f(U.Center,x,y,z);gl.uniform3f(U.Scale,sx,sy,sz);gl.uniform1f(U.Rot,rot);gl.uniform3fv(U.Color,typeof col==='string'?colors[col]:col);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)}
  function link(ax,ay,bx,by,z,w,d,col){const dx=bx-ax,dy=by-ay;draw((ax+bx)/2,(ay+by)/2,z,w,Math.hypot(dx,dy)/2+w*.28,d,col,-Math.atan2(dx,dy))}
  const rand=(n)=>{const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
  const hair=[];
  // A voluminous, shoulder-length curly hairstyle, with layered rounded curls.
  for(let i=0;i<23;i++){const a=Math.PI*.03+i/22*Math.PI*.94, r=rand(i+9);hair.push([Math.cos(a)*(.65+.08*r),2.65+Math.sin(a)*(.73+.11*r),-.08+r*.17,.19+r*.12,.21+r*.1,.23+r*.09,i%4===0?'hair2':'hair'])}
  for(let side of [-1,1])for(let i=0;i<13;i++){const r=rand(i+side*22);hair.push([side*(.56+.16*r+Math.sin(i*.9)*.055),2.94-i*.089,-.10+(i%3)*.10,.18+.12*r,.19+.10*r,.20+.10*r,i%5===0?'hair3':i%3===0?'hair2':'hair'])}
  for(let i=0;i<13;i++){const a=i/12*Math.PI*.85+.18,r=rand(i+54);hair.push([Math.cos(a)*(.60+.06*r),2.72+Math.sin(a)*.59,.18+.08*r,.16+.08*r,.17+.08*r,.15+.09*r,i%3===0?'hair2':'hair'])}
  let yaw=-.05,targetYaw=-.05,waveAt=performance.now(),waving=true,visible=true,running=false;
  const ro=new ResizeObserver(()=>{render(performance.now())});ro.observe(canvas);
  const io=new IntersectionObserver(x=>{visible=x[0].isIntersecting;if(visible&&!reduce.matches&&!running){running=true;requestAnimationFrame(frame)}},{threshold:.03});io.observe(canvas);
  const control=document.getElementById('wave-control');
  control.addEventListener('click',()=>{waveAt=performance.now();waving=true;control.textContent='Hello! 👋';setTimeout(()=>control.textContent='Wave hello 👋',1300);if(reduce.matches)render(performance.now())});
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();targetYaw=((e.clientX-r.left)/r.width-.5)*.44;if(reduce.matches)render(performance.now())});
  canvas.addEventListener('pointerleave',()=>targetYaw=-.05);
  function paint(now){
    const t=now/1000; yaw+=(targetYaw-yaw)*.065;gl.uniform1f(U.Yaw,yaw);
    gl.uniform1f(U.Bob,reduce.matches?0:Math.sin(t*1.6)*.014);
    // seated / upright waist-up character, with blazer, shirt and gold accents.
    draw(0,.52,-.01,.57,.46,.34,'blazerR');
    draw(0,1.07,-.04,.59,.78,.39,'blazer');
    draw(0,1.23,.25,.30,.55,.13,'shirt');
    draw(-.31,1.30,.16,.29,.57,.29,'blazerR',-.16);
    draw(.31,1.30,.16,.29,.57,.29,'blazer',.16);
    draw(-.19,1.55,.40,.10,.34,.044,'blazer',-.45);
    draw(.19,1.55,.40,.10,.34,.044,'blazerR',.45);
    draw(-.10,.84,.42,.045,.045,.027,'gold');
    // Relaxed arm.
    link(-.46,1.57,-.72,.99,.0,.20,.21,'blazerR');
    link(-.72,.99,-.48,.61,.09,.16,.18,'blazer');
    draw(-.45,.50,.15,.13,.18,.13,'skin');
    // Raised arm waves at the elbow with smooth hand rotation.
    let elapsed=(now-waveAt)/1000;
    let active=elapsed<3.8;
    let wave=reduce.matches?0:active?Math.sin(elapsed*8.6)*.20*(1-Math.max(0,elapsed-3.1)/.7):Math.sin(t*2)*.025;
    let ex=.86,ey=1.36;let wx=1.03+wave,wy=2.21;
    link(.45,1.59,ex,ey,.0,.20,.20,'blazer');
    link(ex,ey,wx,wy-.15,.05,.16,.18,'blazer');
    draw(wx,wy-.10,.06,.16,.095,.17,'shirt');
    const ang=wave*.80; const hand=(x,y)=>[wx+x*Math.cos(ang)-y*Math.sin(ang),wy+.10+x*Math.sin(ang)+y*Math.cos(ang)];
    let hp=hand(0,.11);draw(hp[0],hp[1],.10,.14,.21,.091,'skin',ang);
    for(let i=0;i<4;i++){let p=hand(-.101+i*.066,.31+(i===1||i===2?.045:0));draw(p[0],p[1],.1,.034,.127+(i===1?.027:0),.040,'skinLight',ang+(i-1.5)*.08)}
    hp=hand(-.15,.06);draw(hp[0],hp[1],.12,.048,.12,.052,'skin',ang-.38);
    // Neck, head and curls.
    draw(0,1.89,.01,.18,.28,.18,'skin');
    draw(0,2.59,-.19,.73,.77,.53,'hair');
    for(const h of hair.filter(x=>x[2]<.19))draw(...h);
    draw(-.56,2.54,.02,.105,.17,.10,'skin');draw(.56,2.54,.02,.105,.17,.10,'skin');
    draw(0,2.56,.035,.56,.67,.47,'skinLight');
    draw(0,2.30,.12,.43,.31,.39,'skinLight');
    draw(-.28,2.42,.37,.135,.09,.045,'blush');draw(.28,2.42,.37,.135,.09,.045,'blush');
    // Expressive almond eyes, lashes, brows and small highlights.
    for(let side of [-1,1]){
      const x=side*.216;
      draw(x,2.65,.425,.148,.083,.05,'black',side*.06);
      draw(x,2.642,.462,.132,.068,.035,'white',side*.06);
      draw(x+side*.008,2.646,.49,.063,.071,.032,'iris');
      draw(x+side*.008,2.647,.514,.033,.047,.015,'black');
      draw(x-.022,2.675,.527,.015,.017,.007,'white');
      draw(x,2.805,.425,.145,.035,.031,'hair2',side*.11);
      draw(side*.568,2.42,.10,.040,.082,.038,'gold');
      draw(side*.569,2.425,.128,.018,.052,.025,'skinDark');
    }
    draw(0,2.52,.46,.080,.125,.076,'skin');
    draw(0,2.466,.501,.10,.047,.051,'skinLight');
    draw(-.045,2.442,.51,.025,.014,.017,'skinDark');draw(.045,2.442,.51,.025,.014,.017,'skinDark');
    draw(0,2.315,.438,.157,.068,.040,'lip');
    draw(0,2.323,.472,.139,.042,.018,'mouth');
    draw(0,2.337,.486,.118,.023,.012,'white');
    draw(0,2.295,.468,.102,.018,.020,'lip');
    // Front hair curls at the crown, framing rather than covering the face.
    for(const h of hair.filter(x=>x[2]>=.19))draw(...h);
    // understated gold necklace
    for(let i=0;i<14;i++){const a=Math.PI*(.73+i/13*.54);draw(Math.cos(a)*.20,1.77+Math.sin(a)*.16,.19,.018,.018,.018,'gold')}
  }
  function render(now){const dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.floor(canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.Aspect,w/h);paint(now)}
  let last=0;
  function frame(now){if(!visible||reduce.matches){running=false;return}if(now-last>30){render(now);last=now}requestAnimationFrame(frame)}
  render(performance.now()); if(!reduce.matches&&!running){running=true;requestAnimationFrame(frame)}
  document.querySelectorAll('.book-link').forEach(el=>{el.addEventListener('click',()=>{el.classList.add('opening');setTimeout(()=>el.classList.remove('opening'),420)})});
})();
