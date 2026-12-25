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
