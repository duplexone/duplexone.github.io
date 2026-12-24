// The header is drawn at the viewport width so every thread stays sharp.
function waves() {
  const c = document.querySelector('#waves')
  if (!c) return
  const g = c.getContext('2d')
  const w = c.clientWidth, h = c.clientHeight, ratio = Math.min(2,devicePixelRatio)
  c.width=w*ratio; c.height=h*ratio; g.scale(ratio,ratio)
  for(let side=0;side<2;side++){
    g.save()
    if(side){g.translate(w,0);g.scale(-1,1)}
    const width=Math.max(50,Math.min(w*.315,w*.5-205)), mobile=w<710
    const fade=g.createLinearGradient(0,0,width,0)
    const a=mobile?.28:.72
    fade.addColorStop(0,'rgba(54,182,230,'+a+')')
    fade.addColorStop(.52,'rgba(55,105,252,'+a*.78+')')
    fade.addColorStop(.99,'rgba(75,111,250,0)')
    g.strokeStyle=fade;g.lineWidth=.85
    g.translate(0,mobile?78:h*.42)
    g.scale(width/500,(side?-1:1)*(mobile?.48:1))
    for(let j=0;j<43;j++){
      const f=j/42
      g.beginPath();g.moveTo(-10,-42+175*f)
      g.bezierCurveTo(92,-240+256*f,153,223-340*f,288,20-f*20)
      g.bezierCurveTo(380,-136+215*f,427,40-90*f,510,-23)
      g.stroke()
    }
    g.restore()
  }
}
waves()
addEventListener('resize',waves)

// Deterministic layered ridgelines for the silent video poster.
function poster(){
  const c=document.querySelector('#land')
  if (!c) return
  const g=c.getContext('2d')
  const w=c.width=1920,h=c.height=1080
  let seed=567
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function fill(colors,y=0){
    const grad=g.createLinearGradient(0,y,0,h)
    colors.forEach(([offset,color])=>grad.addColorStop(offset,color))
    g.fillStyle=grad
  }
  fill([[0,'#05102b'],[.23,'#113c85'],[.45,'#328aea'],[.6,'#9ce7fb'],[1,'#0f2548']])
  g.fillRect(0,0,w,h)
  let glow=g.createRadialGradient(990,625,0,990,625,785)
  glow.addColorStop(0,'#fffbe8');glow.addColorStop(.35,'#85deff80');glow.addColorStop(1,'#4657ff00')
  g.fillStyle=glow;g.fillRect(0,0,w,h)
  for(let i=0;i<1700;i++){
    const x=rand()*w,y=rand()*565,r=rand()**5*1.75+.45
    g.fillStyle='rgba(255,255,255,'+rand()*(1-y/570)+')'
    g.beginPath();g.arc(x,y,r,0,7);g.fill()
  }
  // An arc of light crosses the sky above the valley.
  for(let j=0;j<72;j++){
    g.beginPath();g.moveTo(0,455-j*2)
    g.bezierCurveTo(585,310+j*4,1160,85+j*2,1920,302-j*2.5)
    g.strokeStyle='rgba(162,231,255,'+(.12*(1-j/72)**2)+')';g.stroke()
  }
  const shades=['#5f9dda','#407bc2','#22559c','#173e7f','#112c5b','#0c2044','#07132e','#050e20']
  shades.forEach((color,i)=>{
    const base=630+i*68
    const heights=new Float32Array(w)
    for(let d=512;d>=1;d/=2){
      let a=rand()-.5,b=rand()-.5
      for(let x=0;x<w;x++){
        if(x%d===0){a=b;b=rand()-.5}
        heights[x]+=(a+(b-a)*(x%d)/d)*Math.pow(d,.78)*1.32
      }
    }
    g.beginPath();g.moveTo(0,h)
    for(let x=0;x<w;x++){
      const edge=Math.abs(x-960)/960
      g.lineTo(x,base-(170+75*Math.sin(x/370+i*1.5))*edge+heights[x]+36*Math.sin(x/250+2*i))
    }
    g.lineTo(w,h);g.closePath()
    fill([[0,color],[.43,color],[1,i<5?'#89c9fb':'#030e23']],base-260)
    g.fill()
  })
  const img=g.getImageData(0,0,w,h)
  for(let i=0;i<img.data.length;i+=4){
    const n=(rand()-.5)*9
    for(let j=0;j<3;j++)img.data[i+j]+=n
  }
  g.putImageData(img,0,0)
}
poster()
