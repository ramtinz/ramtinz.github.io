const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),tabs=[...document.querySelectorAll('.tabs button')],pause=$('#pause')
let topic=0,mode=0,t=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0
const {sin,cos,exp,PI}=Math
function draw(){
const css=getComputedStyle(document.documentElement),color=k=>css.getPropertyValue('--'+k),blue=color('blue'),orange=color('accent')
g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,600,385)
function line(points,col,w=1,a=1){g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.strokeStyle=col;g.globalAlpha=a;g.lineWidth=w;g.stroke();g.globalAlpha=1}
function dot(x,y,r,col){g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=col;g.fill()}
for(let x=20;x<600;x+=20)for(let y=20;y<380;y+=20)dot(x,y,.75,color('rule'))
for(let x of [20,580])for(let y of [20,360]){line([[x-5,y],[x+5,y]],blue);line([[x,y-5],[x,y+5]],blue)}
const path=f=>Array.from({length:301},(_,i)=>[2*i,f(i/300)])
const ink=color('ink'),bg=color('bg'),soft=color('mute'),sky='#5388c9'
function label(str,x,y,size=21,col=ink,align='center'){
 g.save();g.textAlign=align;g.fillStyle=col;g.font='500 '+size+'px Arial';g.fillText(str,x,y);g.restore()
}
function ring(x,y,r,col,w=1,start=0,end=2*PI){
 g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=col;g.lineWidth=w;g.stroke()
}
if(topic===0){
 if(mode===0){
  g.save();g.translate(300,190)
  for(let i=0;i<5;i++)ring(0,0,162+i*3,blue,i===0?1.6:.4)
  for(let i=0;i<120;i++){let a=i*PI/60;line([[176*cos(a),176*sin(a)],[(i%10?179:185)*cos(a),(i%10?179:185)*sin(a)]],blue,.9)}
  g.beginPath();g.arc(0,0,161,0,PI*2);g.clip()
  for(let i=1;i<=330;i++){let a=i*2.4,r=Math.sqrt(i)*9;dot(r*cos(a)+4*cos(t+i),r*sin(a)+3*sin(t+i),i%4*.42,color('rule'))}
  for(let i=0;i<34;i++){
   let a=i*2.4,r=Math.sqrt(i)*28.5,x=r*cos(a)+5*sin(t*.55+i),y=r*sin(a)+5*cos(t*.62+i),col=[orange,blue,sky][i%3]
   g.save();g.translate(x,y);g.rotate(i*5+.38*sin(t*.65+i))
   if(i%3===0){
    for(let j=0;j<20;j++){let h=PI*j/10;line([[13*cos(h),13*sin(h)],[19*cos(h),19*sin(h)]],col,1.3);dot(19*cos(h),19*sin(h),1.4,col)}
    dot(0,0,14,bg);ring(0,0,14,col,2);ring(0,0,11,col)
    for(let j=0;j<8;j++)dot(7*cos(j*2.4),7*sin(j*2.4),1.5,col)
   }else if(i%3===1){
    for(let j=-1;j<2;j++)line(Array.from({length:36},(_,k)=>[17+k,j*2+(3+k*.11)*sin(.28*k-t*2+j*.4)]),col,.8)
    g.lineCap='round';line([[-12,0],[12,0]],col,21);line([[-12,0],[12,0]],bg,17)
    line(Array.from({length:40},(_,k)=>[k*.87-17,4.5*sin(k*.65+t)]),col,1.8)
   }else{
    g.lineCap='round'
    for(let j=0;j<3;j++)line(Array.from({length:50},(_,k)=>[k-25,8*sin(k*.24+t*.8+i)+j*2]),col,1.8)
   }
   g.restore()
  }
  g.restore()
 }else if(mode===1){
  const strand=(x,k)=>[x,126+54*sin(x/44+t+k*PI)]
  for(let x=45;x<=555;x+=10)line([strand(x,0),strand(x,1)],sky,2,.65)
  for(let k=0;k<2;k++)line(Array.from({length:511},(_,x)=>strand(x+45,k)),k?orange:blue,5)
  label('DNA',300,44)
  for(let j=0;j<6;j++)for(let i=0;i<7;i++){
   let x=40+74*i+(j*29+t*13)%55,y=226+17*j
   for(let h=0;h<9;h++)line([[x+h*6,y],[x+h*6+4,y]],[orange,blue,sky,soft][(i+j*j+h*3)%4],7)
  }
  label('Short sequence reads',300,357)
 }else{
  let start=-PI/2
  ;[.5,.3,.2].forEach((v,i)=>{
   let end=start+v*2*PI,col=[blue,sky,orange][i]
   ring(195,190,115,col,43,start+.018,end-.018)
   ring(195,190,144,col,2,start+.018,end-.018)
   let a=start+.05+(end-start-.1)*((t*.16+i*.25)%1)
   dot(195+144*cos(a),190+144*sin(a),5,col)
   dot(380,125+i*65,7,col);label('Group '+'ABC'[i],401,132+i*65,21,ink,'left');label(v*100+'%',558,132+i*65,22,col,'right')
   start=end
  })
  label('100',195,194,44);label('assigned reads',195,221,18)
 }
 return
}
if(topic===1){
 if(mode===0){
  const vals=[50,68,59,63],names=['Prior score','Tutoring','Attendance']
  label('Starting score   50',300,46,22)
  for(let i=0;i<3;i++){
   let x=183+(vals[i]-48)*15,y=94+i*84,w=(vals[i+1]-vals[i])*15,col=w>0?blue:orange
   label(names[i],30,y+7,21,ink,'left')
   line([[x,y],[x+w,y]],col,38)
   label((w>0?'+':'')+w/15,x+w/2,y+7,21,bg)
   line([[x,y+16],[x+w,y+16]],sky,2)
   dot(x+w*((t*.36+i*.25)%1),y+16,3.5,bg)
   if(i<2){g.setLineDash([4,4]);line([[x+w,y+20],[x+w,y+65]],soft,1.5);g.setLineDash([])}
  }
  label('Predicted score   63',300,344,26,blue)
 }else if(mode===1){
  const nodes=[[300,78,'Prior score'],[125,279,'Tutoring'],[475,279,'Final score']]
  for(let [i,j] of [[0,1],[0,2],[1,2]]){
   let [x,y]=nodes[i],[u,v]=nodes[j],a=Math.atan2(v-y,u-x),len=Math.hypot(v-y,u-x),col=i?orange:blue
   g.save();g.translate(x,y);g.rotate(a)
   line([[66,0],[len-69,0]],col,2)
   line([[len-81,-7],[len-68,0],[len-81,7]],col,2.4)
   dot(68+(len-149)*((t*.32+j*.21)%1),0,5,col);g.restore()
  }
  for(let [x,y,title] of nodes){dot(x,y,65,color('panel'));ring(x,y,65,blue,2);ring(x,y,60,sky,.7);label(title,x,y+7,21)}
  label('Assumed effect',300,317,18,orange)
 }else{
  label('Average score in the same population',300,46,23)
  for(let i=0;i<2;i++){
   let y=151+i*117,col=i?orange:blue
   label(i?'With tutoring':'Without tutoring',32,y-35,21,col,'left')
   for(let j=0;j<48;j++){
    let x=296+i*84+(j%2?1:-1)*(sin(Math.floor(j/2)*3.4)*58+sin(Math.floor(j/2)*7.7)*50+3*sin(Math.floor(j/2)+t))
    dot(x,y+21*cos(j*2.4)+3*sin(j+t),3.7,col)
   }
   line([[296+i*84,y-33],[296+i*84,y+33]],ink,2)
   label(i?'64':'60',296+i*84,y-44,22,ink)
  }
  label('Illustrative average effect   +4 points',300,350,23)
 }
 return
}
if(!mode){
function wave(u,v){let a=sin(PI*u)**1.25;return 190+v*93+ a*(97*sin(11*u+v*3.4+t*.38)+37*cos(19*u-v*2+t*.44)+13*sin(34*u+3*v-t*.33))}
for(let k=-48;k<=48;k++){let v=k/48;line(path(u=>wave(u,v)),blue,k%9?.85:1.45,.38+.45*(1-Math.abs(v)))}
let f=u=>wave(u,.08),x=.48+.31*sin(t*.4)
line(path(f),orange,2);line([[600*x,35],[600*x,350]],orange,.85,.7);dot(x*600,f(x),8,color('bg'));dot(x*600,f(x),5,orange)
}else if(mode===1){
let f=u=>285-175*u+23*sin(12*u+t*.5)+9*cos(25*u)
for(let i=0;i<50;i++)line(path(u=>f(u)+sin(i*7+u*28)*12+cos(u*10+i)*24),blue,.8,.23)
line(path(f),blue,3);line([[0,150],[600,150]],orange,2);g.fillStyle=orange;g.font='17px monospace';g.fillText('Example threshold',26,136)
}else{
for(let i=0;i<36;i++){g.beginPath();g.ellipse(300,190,75+i*3+9*sin(t+i*.09),75+i*2,0,0,2*PI);g.strokeStyle=blue;g.stroke()}
g.fillStyle=orange;for(let x of [278,309])g.fillRect(x,157,13,66)
}}
function tick(now){if(playing&&now-last>32){t+=Math.min(.08,(now-last)/1000);last=now;draw()}if(playing)raf=requestAnimationFrame(tick)}
let raf;function state(){cancelAnimationFrame(raf);pause.textContent=playing?'Ⅱ':'▶';pause.setAttribute('aria-label',playing?'Pause animation':'Play animation');draw();if(playing)raf=requestAnimationFrame(tick)}
pause.onclick=()=>{playing=!playing;state()};state()
$('#theme').addEventListener('click',draw)
const stories=[
 [['Community','DNA reads','Profile'],[
 'A microbiome contains many kinds of organisms. The shapes in this illustration represent a mixed community.',
 'Metagenomics examines DNA from a whole community. Sequencing yields short pieces of information called reads.',
 'Of 100 fictional reads, 50 are assigned to group A, 30 to B and 20 to C. Read proportions can differ from organism proportions.']],
 [['Explain','Causal map','Compare'],[
 'In this fictional example, tutoring lowers one predicted score by 9 points. That contribution alone cannot tell us whether tutoring helps.',
 'A student’s prior score may influence both access to tutoring and the final score. The arrows show assumptions we would need to examine.',
 'Imagine the same population with and without tutoring. Here the average rises from 60 to 64. This fictional effect is separate from the model explanation.']],
 [['Signal','Estimate','Break'],[
 'An eye tracker records movement during computer work. The traces here are illustrative.',
 'The prototype used changes in eye movements to estimate fatigue. The curve and threshold are illustrative.',
 'When the estimate indicated fatigue, the system prompted a short break. The study compared this with choosing your own breaks.']]
]
function renderStage(i){
 mode=i;t=0
 tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));b.innerHTML='<span>0'+(j+1)+'</span>'+stories[topic][0][j]})
 const msg=stories[topic][1][i]
 $('figcaption').textContent=msg;c.setAttribute('aria-label',msg);draw()
}
tabs.forEach((b,i)=>b.onclick=()=>renderStage(i))
selectGroup('#scenes',i=>{topic=i;renderStage(0)})
function selectGroup(id,fn){
 const buttons=Array.from($(id).querySelectorAll('button'))
 function choose(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));fn(i)}
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));choose(0);return choose
}
const borrowers=[
 {points:[18,-9,4],data:['3 in the past year','15% of gross income','1 month of expenses'],note:'Three late payments add 18 points. Low monthly debt payments offset half of that increase.'},
 {points:[3,15,-5],data:['1 in the past year','48% of gross income','4 months of expenses'],note:'Person B scores the same as Person A. Here, debt payments take up nearly half of monthly income and contribute most to the score.'},
 {points:[-14,-8,6],data:['None in the past year','18% of gross income','2 weeks of expenses'],note:'Person C has little saved, which adds 6 points. A year of on-time payments and a low debt burden more than offset that increase.'}
]
selectGroup('#cases',i=>{
 const {points,data,note}=borrowers[i],score=points.reduce((sum,v)=>sum+v,50)
 const factors=['Late payments','Monthly debt payments','Cash savings']
 const rows=points.map((v,j)=>'<div class="metric"><div><strong>'+factors[j]+'</strong><span>'+data[j]+'</span></div><div class="track" aria-hidden="true"><i style="left:'+(50+Math.min(0,v)*2.5)+'%;width:'+Math.abs(v)*2.5+'%;background:var('+(v>0?'--blue':'--accent')+')"></i></div><b>'+(v>0?'+':'')+v+'</b></div>').join('')
 const sum='50'+points.map(v=>(v>0?' + ':' − ')+Math.abs(v)).join('')+' = '+score
 $('#explain').innerHTML='<div class="row"><small>Person '+'ABC'[i]+' · Risk score</small><span class="score">'+score+' / 100</span></div>'+rows+'<div class="sum">'+sum+'</div><p>'+note+'</p>'
})
function pearson(data){
 const avg=k=>data.reduce((s,p)=>s+p[k],0)/data.length
 const x=avg(0),y=avg(1)
 let xx=0,yy=0,xy=0
 for(const [a,b] of data){xx+=(a-x)**2;yy+=(b-y)**2;xy+=(a-x)*(b-y)}
 return xy/Math.sqrt(xx*yy)
}
function graph(data,xLabel,yLabel,xMax,yMax,xt,yt,lines,alt){
 const X=v=>55+365*(xMax===32?(v-8)/24:v/xMax),Y=v=>229-176*v/yMax
 const txt=(x,y,s,anchor='middle',fill='#dcecff')=>'<text x="'+x+'" y="'+y+'" font-size="15" text-anchor="'+anchor+'" fill="'+fill+'">'+s+'</text>'
 let out='<svg viewBox="0 0 450 297" role="img" aria-label="'+alt+'">'+txt(22,28,yLabel,'start')+txt(238,284,xLabel)
 for(const x of xt)out+='<path stroke="#304c70" d="M'+X(x)+' 53V229"/>'+txt(X(x),251,x)
 for(const y of yt)out+='<path stroke="#304c70" d="M55 '+Y(y)+'H420"/>'+txt(44,Y(y)+5,y,'end')
 for(const [x,y,a,b] of lines)out+='<line stroke="#ffa579" stroke-width="2.5" stroke-dasharray="6 4" x1="'+X(x)+'" y1="'+Y(y)+'" x2="'+X(a)+'" y2="'+Y(b)+'"/>'
 for(const [x,y,k] of data)out+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5.1" stroke="#102749" fill="'+['#a6d6ff','#ffd0a5','#f8f9fc'][k]+'"><title>'+x+' · '+y+'</title></circle>'
 return out+'</svg>'
}
const eventsData=[]
for(let k=0;k<3;k++)for(let dx of [-16,-8,0,8,16])for(let dy of [-12,0,12])eventsData.push([40+60*k+dx,30+45*k+dy,k])
selectGroup('#crowd',i=>{
 const groups=[0,1,2].map(k=>eventsData.filter(p=>p[2]===k))
 const r=pearson(eventsData),slope=r*Math.sqrt(1446/2528)
 const ls=i?[0,1,2].map(k=>[17+60*k,30+45*k,63+60*k,30+45*k]):[[12,75-88*slope,188,75+88*slope]]
 $('#events').innerHTML=graph(eventsData.map(([x,y,k])=>[x,y,i?k:0]),'Coffees sold','Parked cars',200,150,[0,50,100,150,200],[0,30,60,90,120,150],ls,i?'Three attendance groups with flat trend lines':'Coffee sales and parked cars rise together across 45 events')+
 '<div class="stat">'+(i?'Within each group · r = '+pearson(groups[0]).toFixed(2):'All 45 events · Pearson r = '+r.toFixed(2))+'</div><p>'+(i?'From left to right, the groups have 100, 250 and 400 attendees. Each orange line is flat. Attendance drives both measures in this simulation.':'The orange line suggests a strong relationship. It cannot tell us whether selling more coffee would bring more cars. Try grouping by attendance.')+'</p>'
})
selectGroup('#curve',i=>{
 const data=Array.from({length:21},(_,j)=>[i?(j-10)**2:j+10,Number((1+(j-10)**2/10).toFixed(1)),0])
 $('#defects').innerHTML=graph(data,i?'Squared distance from 20°C (°C²)':'Temperature (°C)','Defect rate (%)',i?100:32,12,i?[0,25,50,75,100]:[10,15,20,25,30],[0,3,6,9,12],i?[[0,1,100,11]]:[[10,14/3,30,14/3]],i?'Defect rate rises linearly with squared distance from 20 degrees':'A U-shaped relationship with a flat linear fit')+
 '<div class="stat">Pearson r = '+(Math.abs(pearson(data))<1e-10?0:pearson(data)).toFixed(2)+'</div><p>'+(i?'The same 21 observations now fall on a line. Temperatures equally far above and below 20°C overlap. The simulated defect rate is 1 + 0.1 × (temperature − 20)² percent.':'The straight line is flat, yet the defect rate rises from 1% at 20°C to 11% at both extremes. Zero Pearson correlation can hide a strong nonlinear association.')+'</p>'
})
const tiers=['Compact','Standard','Advanced']
const jobs=[
 ['Label a request','Simple',60,[[97,.01,1],[99,.04,2],[99,.12,4]]],
 ['Find and verify a policy','Moderate',30,[[91,.03,2],[96,.09,4],[99,.25,7]]],
 ['Resolve conflicting records','Complex',10,[[70,.06,3],[91,.18,8],[96,.56,16]]]
]
let floorRate=95,deadline=20
function routeJobs(){
 let cost=0,seconds=0,manual=0,failures=0,baseCost=0,baseTime=0,baseErrors=0,late=false
 const rows=jobs.map(([name,level,n,models])=>{
  const k=models.map(([rate,price,time],j)=>({rate,price,time,j})).filter(m=>m.rate>=floorRate&&m.time<=deadline).sort((a,b)=>a.price-b.price)[0]
  let start='<div class="routing"><div><b>'+name+'</b><span>'+level+' · '+n+' requests</span></div>'
  if(!k){manual+=n;return start+'<strong class="human">Human review</strong><div style="grid-column:span 3">No model meets both limits.</div></div>'}
  const [rate,price,time]=models[2]
  baseCost+=price*n;baseTime+=time*n;baseErrors+=n*(100-rate)/100
  if(time>deadline)late=true
  cost+=n*k.price;seconds+=n*k.time;failures+=n*(100-k.rate)/100
  return start+'<strong>→ '+tiers[k.j]+'</strong><div><span>Success</span>'+k.rate+'%</div><div><span>Mean time</span>'+k.time+' s</div><div><span>Per task</span>$'+k.price.toFixed(2)+'</div></div>'
 }).join('')
 const auto=100-manual
 const extra=failures-baseErrors
 const summary='Routing saves $'+(baseCost-cost).toFixed(2)+' in model costs and '+((baseTime-seconds)/auto).toFixed(1)+' seconds per automated request on average.'+(extra>0.001?' The trade-off is '+extra.toFixed(1)+' more expected failures across those '+auto+' requests.':' Both strategies have the same expected number of failures.')
 const metrics=[['Total model cost','$'+baseCost.toFixed(2),'$'+cost.toFixed(2)],['Mean time per request',(baseTime/auto).toFixed(1)+' s',(seconds/auto).toFixed(1)+' s'],['Expected failures',baseErrors.toFixed(1),failures.toFixed(1)]]
 $('#route').innerHTML=rows+'<div class="comparison"><small>Same '+auto+' automated requests · Two strategies</small><p>'+auto+' of 100 requests are automated. '+(manual?manual+' go to human review. Both columns exclude that work and its cost.':'No human review is needed under these rules.')+'</p><table aria-label="Comparison for the same automated requests"><thead><tr><th scope="col">Metric</th><th scope="col">Advanced only</th><th scope="col">Routed</th></tr></thead><tbody>'+metrics.map(([l,b,r])=>'<tr><th scope="row">'+l+'</th><td>'+b+'</td><td>'+r+'</td></tr>').join('')+'</tbody></table><p><strong>'+summary+'</strong></p>'+(late?'<p>The advanced model alone exceeds your time limit on at least one task type.</p>':'')+'</div>'
}
$('#bench').innerHTML=jobs.map(([name,level,n,models])=>'<div class="routing"><div>'+name+'</div>'+models.map(([rate,price,time],j)=>'<div><b>'+tiers[j]+'</b><span>'+rate+'% success</span>$'+price.toFixed(2)+' · '+time+' s</div>').join('')+'</div>').join('')
selectGroup('#quality',i=>{floorRate=[95,90,98][i];routeJobs()})
selectGroup('#speed',i=>{deadline=[20,8,4][i];routeJobs()})
