'use strict';
const $ = id => document.getElementById(id);
const {steps,rows,baseline}=window.study;
const acts=['relu','g04','g08','g16','g32','g64'];
const avg=a=>a.reduce((p,q)=>p+q,0)/a.length;
const sd=a=>Math.sqrt(a.reduce((p,q)=>p+(q-avg(a))**2,0)/(a.length-1));
const fix=x=>Math.abs(x)<.005?'0.00':x.toFixed(2);
const num=x=>x.toLocaleString('en-US');
const cap=x=>x[0].toUpperCase()+x.slice(1);
const label=a=>a==='relu'?'ReLU':'Gaussian '+fix(+a.slice(1)/100);
function group(act,budget=12000,img='all'){
  return rows.filter(r=>r.activation===act && r.step===budget && (img==='all'||img===r.image));
}
const mean=(act,k='held_db')=>avg(group(act).map(r=>r[k]));
$('delta').textContent=fix(mean('g08')-mean('relu'))+' dB';
$('summary').textContent='At 12,000 updates, the narrowest Gaussian (σ = 0.04) scored '+fix(mean('g04','train_db'))+' dB on observed pixels and '+fix(mean('g04'))+' dB on hidden ones. Doubling the width to 0.08 brought the held-out score to '+fix(mean('g08'))+' dB. The setting with the highest stable rank left a larger gap.';
function table(){
  const img=$('filter').value,b=+$('budget').value;
  const means=acts.map(a=>{
    const rs=group(a,b,img),values=k=>rs.map(r=>r[k]);
    const t=avg(values('train_db')),h=avg(values('held_db'));
    return {name:label(a),t,h,spread:sd(values('held_db')),gap:t-h,rank:avg(values('stable_rank'))};
  });
  const hi=Math.max(...means.map(r=>r.h));
  const local=img==='all'?Object.values(baseline):[baseline[img]];
  $('resultsTable').innerHTML=means.map(r=>'<tr class="'+(r.h===hi?'best':'')+'"><td>'+r.name+'</td><td>'+fix(r.t)+'</td><td>'+fix(r.h)+' ± '+fix(r.spread)+'</td><td>'+fix(r.gap)+'</td><td>'+fix(r.rank)+'</td></tr>').join('')+
  '<tr><td>Neighbor mean</td><td>—</td><td>'+fix(avg(local))+'</td><td>—</td><td>—</td></tr>';
  $('tableCaption').textContent='Held-out network scores show mean ± sample SD over '+(img==='all'?'nine runs per setting (three images × three seeds). This spread includes image differences.':'three seeds on '+cap(img)+'.')+' Neighbor averaging uses no training.';
}
$('filter').onchange=$('budget').onchange=table; table();
function hero(pic){
  $('heroPic').textContent=cap(pic);
  document.querySelectorAll('[data-pic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pic===pic));
  $('leftImg').style.backgroundImage='url('+pic+'-relu.png)';
  $('rightImg').style.backgroundImage='url('+pic+'-g08.png)';
  $('split').setAttribute('aria-label',cap(pic)+' compared after 12,000 updates');
}
$('wipe').oninput=()=>{$('split').style.setProperty('--pct',$('wipe').value+'%')};
document.querySelectorAll('[data-pic]').forEach(b=>b.onclick=()=>hero(b.dataset.pic));
hero('coffee');

const ink='#282f3d',blue='#2b43c8',orange='#ce5622',grid='#dfe2e7';
const line=(x,y,u,v,c,w=1,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
const txt=(x,y,t,c=ink,anchor='middle',size=13)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+anchor+'" font-family="Consolas,monospace" font-size="'+size+'">'+t+'</text>';
const path=(pts,c,w=2,extra='')=>'<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" '+extra+'/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function pipeline(){
  let g='',edges='',nodes='';
  for(let y=0;y<6;y++)for(let x=0;x<10;x++)g+='<rect x="'+(36+17*x)+'" y="'+(12+17*y)+'" width="14" height="14" rx="2" fill="'+((x+y)%2?'none':blue)+'" stroke="'+((x+y)%2?'#a8afbf':blue)+'"/>';
  $('grid').innerHTML=g;
  const layers=[2,5,5,5,3].map((n,i)=>Array.from({length:n},(_,j)=>[22+49*i,62+23*(j-(n-1)/2)]));
  layers.forEach((layer,i)=>layer.forEach(([x,y],j)=>{
    nodes+=dot(x,y,6,i===4?['#c54e37','#248361','#3b5ed0'][j]:i?blue:ink);
    if(i)for(const [a,b] of layers[i-1])edges+=line(a,b,x,y,'#b6bfd4',.9);
  }));
  $('net').innerHTML=edges+path([layers[0][0],layers[1][3],layers[2][1],layers[3][3],layers[4][0]],blue,2,'class="flow"')+nodes;
  // Every third target pixel along zero-based row 47, Coffee.
  const rgb=[[207,140,91],[191,121,74],[198,133,86],[181,107,61],[175,106,63],[200,128,79],[180,79,37],[186,57,24],[167,40,14],[166,40,13],[166,41,14],[169,43,16],[200,111,68],[189,89,54],[178,57,22],[127,24,7],[153,64,32],[104,14,5],[105,18,8],[158,80,55],[243,224,204],[250,254,255],[247,246,248],[248,245,244],[248,243,237],[248,244,244],[248,243,240],[250,229,200],[123,55,36],[66,14,5],[177,106,60],[139,78,56],[170,39,12],[175,41,14],[180,44,16],[182,45,15],[185,46,16],[193,51,17],[189,87,38],[175,90,43],[183,97,49],[170,90,47],[168,92,48],[181,109,64],[172,110,68],[181,112,69],[184,114,71],[183,96,53]];
  $('signal').innerHTML=line(10,110,230,110,'#a5aab4')+['#c54e37','#248361','#3b5ed0'].map((c,j)=>path(rgb.map((p,i)=>[10+i*4.67,110-p[j]*.37]),c,1.9)).join('');
}
pipeline();
function bell(){
 const s=+$('sigma').value/100, a=Math.exp(-.5), m=a/s;
 const X=x=>240+x*195,Y=y=>194-y*162;
 let g='';
 for(const x of [-1,-.5,0,.5,1])g+=line(X(x),21,X(x),194,grid)+txt(X(x),217,x);
 for(const y of [0,.5,1])g+=line(45,Y(y),435,Y(y),grid)+txt(34,Y(y)+4,y,ink,'end');
 const pts=Array.from({length:401},(_,i)=>{const z=i/200-1;return [X(z),Y(Math.exp(-.5*(z/s)**2))]});
 g+=path(pts,blue,3.5)+line(X(s-.34/m),Y(a+.34),X(s+.34/m),Y(a-.34),orange,2.6)+dot(X(s),Y(a),5,orange)+txt(453,198,'z');
 $('bell').innerHTML=g;
 $('sigmaText').textContent=fix(s);
 $('slope').textContent='Peak |slope| '+fix(m);
}
$('sigma').oninput=bell;bell();
const cache=new Map();
function loadImage(name){
 if(!cache.has(name))cache.set(name,new Promise((resolve,reject)=>{
  const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=''+name+'.png';
 }));
 return cache.get(name);
}
let error=false, timer=null, drawId=0;
function chart(a,b,idx){
 const X=x=>43+x*535/12000,Y=y=>173-y*4.48;
 const t='#c5cbda',r='#ffa478',g='#a4b9ff';
 let p='';
 for(const value of [0,10,20,30])p+=line(43,Y(value),578,Y(value),'#394459')+txt(32,Y(value)+5,value,t,'end',15);
 for(const value of [0,3000,6000,9000,12000])p+=txt(X(value),198,value?value/1000+'k':0,t,'middle',15);
 for(const [series,color] of [[a,r],[b,g]])p+=path(series.map(d=>[X(d.step),Y(d.held_db)]),color,2.7);
 let x=X(steps[idx]);
 p+=line(x,12,x,173,t,1,'stroke-dasharray="4 4"')+dot(x,Y(a[idx].held_db),5,r)+dot(x,Y(b[idx].held_db),5,g);
 $('chart').innerHTML=p;
}
async function render(){
 const token=++drawId,n=$('scene').value,w=$('width').value,idx=+$('step').value;
 const series=act=>rows.filter(r=>r.image===n && r.seed===7 && r.activation===act);
 const a=series('relu'),b=series(w);
 $('counter').textContent=num(steps[idx])+' updates';
 $('step').setAttribute('aria-valuetext',$('counter').textContent);
 const diff=b[idx].held_db-a[idx].held_db;
 $('readout').textContent='At this checkpoint, the Gaussian model scores '+fix(Math.abs(diff))+' dB '+(diff>0?'above':'below')+' ReLU on '+cap(n)+'.';
 $('mapNote').textContent=error?'Brighter pixels indicate larger absolute RGB differences across the full image, amplified 4× for display. Scores use only hidden pixels.':'Scores use only the 6,912 hidden pixels. Higher PSNR means lower mean squared error.';
 $('reluScore').textContent=fix(a[idx].held_db)+' dB';
 $('gaussScore').textContent=fix(b[idx].held_db)+' dB';
 chart(a,b,idx);
 try{
  const [ref,one,two]=await Promise.all([loadImage(n),loadImage(n+'-relu'),loadImage(n+'-'+w)]);
  if(token!==drawId)return;
  $('ref').getContext('2d').drawImage(ref,0,0);
  for(const [id,im] of [['relu',one],['gauss',two]]){
   const c=$(id).getContext('2d');
   c.globalCompositeOperation='source-over';
   c.drawImage(im,0,96*idx,144,96,0,0,144,96);
   if(error){c.globalCompositeOperation='difference';c.drawImage(ref,0,0)}
   $(id).style.filter=error?'brightness(4)':'none';
  }
 }catch(e){stop();$('mapNote').textContent='Image unavailable. Please reload the page.'}
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶  Play'}
$('play').onclick=()=>{
 if(timer){stop();return}
 if(+$('step').value===steps.length-1)$('step').value=0;
 render();$('play').textContent='Ⅱ  Pause';
 timer=setInterval(()=>{$('step').stepUp();render();if(+$('step').value>=steps.length-1)stop()},360);
};
$('step').oninput=$('scene').onchange=$('width').onchange=()=>{stop();render()};
$('error').onclick=()=>{error=!error;$('error').setAttribute('aria-pressed',error);$('error').textContent=error?'Show predictions':'Show error maps';render()};
render();
