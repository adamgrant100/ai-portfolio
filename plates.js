// Four parametric studies. Mesh lines follow the surface in parameter space.
// Orthographic projection, sorted back to front. No remote graphics or libraries.
(() => {
  const canvas = document.querySelector('[data-plate]');
  if (!canvas) return;
  const buffer=document.createElement('canvas');
  const ctx=buffer.getContext('2d');
  if (!ctx) return;
  const {sin, cos, PI, hypot} = Math;
  const tau = 2*PI;
  const unit = v => v.map(n => n/hypot(...v));
  const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
  const sub = (a,b) => a.map((n,i) => n-b[i]);
  function turn([x,y,z],a,b,c) {
    const p = y*cos(a)-z*sin(a), q=y*sin(a)+z*cos(a);
    const w = x*cos(b)+q*sin(b);
    return [w*cos(c)-p*sin(c),w*sin(c)+p*cos(c),q*cos(b)-x*sin(b)];
  }
  // Sweep a circular cross-section along the standard trefoil.
  function knot(u,v) {
    const point=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.14*sin(3*t)];
    const origin=point(u);
    const tangent=unit(sub(point(u+.001),point(u-.001)));
    const n=unit(cross(tangent,[0,0,1])), m=cross(tangent,n);
    return origin.map((p,k) => p+.712*(n[k]*cos(v)+m[k]*sin(v)));
  }
  function helix(u,v) {
    const r = 1.95+.74*cos(5*u)+.39*cos(v);
    return [r*cos(2*u),r*sin(2*u),.82*sin(5*u)+.39*sin(v)];
  }
  function torus(u,v) {
    const r=1.56+.86*cos(v);
    return [r*cos(u),r*sin(u),.86*sin(v)+.48*cos(3*u)];
  }
  function wave(u,v) {
    const r=1.9+.54*cos(6*u)+.48*cos(v);
    return [r*cos(u),r*sin(u),.62*sin(3*u)+.48*sin(v)];
  }
  const models = [
    ['Trefoil',knot,[-.21,.32,.34]],
    ['Ripple',torus,[.61,.12,-.41]],
    ['Rosette',wave,[.37,.7,-.4]],
    ['Cinquefoil',helix,[.12,.31,-.2]]
  ];
  let index=Number(canvas.dataset.plate), small=!canvas.closest('.cover');
  const W=640,H=490;
  // Fixed supersampled backing store keeps the engraved lines crisp when scaled.
  const res=small?1.5:2.5;
  buffer.width=W*res;buffer.height=H*res;
  ctx.scale(res,res);
  // Downsample once per size to avoid moiré in the small illustrations.
  function display() {
    const w=Math.round(canvas.clientWidth*Math.min(devicePixelRatio || 1,3));
    if (!w) return;
    canvas.width=w;
    canvas.height=Math.round(w*H/W);
    const output=canvas.getContext('2d');
    output.imageSmoothingQuality='high';
    output.drawImage(buffer,0,0,w,canvas.height);
  }
  const label=document.querySelector('.plate-label');
  function render(id) {
    const [name,shape,angles]=models[id];
    const U=small?168:312,V=small?28:52;
    const grid=[];
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(let i=0;i<U;i++){
      const row=[];
      for(let j=0;j<V;j++){
        const p=turn(shape(tau*i/U,tau*j/V),...angles);
        left=Math.min(left,p[0]);right=Math.max(right,p[0]);
        top=Math.min(top,p[1]);bottom=Math.max(bottom,p[1]);
        row.push(p);
      }
      grid.push(row);
    }
    const factor=Math.min((W-32)/(right-left),(H-16)/(bottom-top));
    for(const row of grid) for(const p of row){
      p[0]=(p[0]-(left+right)/2)*factor+W/2;
      p[1]=(p[1]-(top+bottom)/2)*factor+H/2;
      p[2]*=factor;
    }
    const faces=[];
    for(let i=0;i<U;i++){
      for(let j=0;j<V;j++){
        const I=(i+1)%U,J=(j+1)%V;
        const a=grid[i][j],b=grid[I][j],c=grid[I][J],d=grid[i][J];
        const n=unit(cross(sub(b,a),sub(d,a)));
        const sign=n[2]<0?-1:1;
        const light=Math.max(0,Math.min(1,sign*(-.42*n[0]-.62*n[1]+.63*n[2])));
        faces.push({a,b,c,d,depth:a[2]+b[2]+c[2]+d[2],light});
      }
    }
    faces.sort((a,b)=>a.depth-b.depth);
    ctx.clearRect(0,0,W,H);
    ctx.lineJoin='round';ctx.lineCap='round';
    for(const {a,b,c,d,light} of faces){
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
      ctx.fillStyle='#f6f5ee';ctx.fill();
      ctx.strokeStyle='#161615';ctx.lineWidth=(small?1.4:1)*(.47+1.24*(1-light)**2);ctx.stroke();
    }
    display();
    if(label) label.textContent='Fig. 0'+(id+1)+'  /  '+name;
    canvas.setAttribute('aria-label',name+', a three-dimensional wireframe study');
  }
  render(index);
  if (window.ResizeObserver) new ResizeObserver(display).observe(canvas);
  document.querySelectorAll('[data-step]').forEach(btn=>{
    btn.hidden=false;
    btn.addEventListener('click',()=>{
      index=(index+Number(btn.dataset.step)+models.length)%models.length;
      render(index);
    });
  });
})();
