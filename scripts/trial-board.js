// Browser-side drawing source for the eight A4 tiles. Evaluate on /board-preview
// with the local game server running. window.emptyBoard = true omits sample pieces.
// window.showBoard(5) exports the preview PNG. For the tiles, crop window.sheet
// at (50 + 990 * col, 110 + 1425 * row), 990 x 1425 px each at 5 px/mm.
// The result contains the slot count, seam/overlap/route issues and font status.
(async()=>{
const {trialPort,portRows,trialLetters}=await import("/print-trial.js");
const {PORTS,ROUTES,DEPARTURE_ROUTE,CHAMPA_ROUTE}=await import('/game.js');
const {LEADERS}=await import('/leaders.js');
const demo = !window.emptyBoard; const ids=Object.keys(PORTS), imgs={};
const assets=['emperor','treasure-ship','resupply','sell','buy','explore','diplomacy','build','sea-chart',...ids,...Object.keys(LEADERS).map(id=>'leader-'+id),...[0,1,2,3,4].map(x=>'junk-'+x)];
await Promise.all(assets.map(async id=>{const img=imgs[id]=new Image();img.src='/assets/'+id+'.webp';await img.decode()}));
const slots=[], lanesToTest=[];

const W=792,H=570,F=5, pad=10, head=22, foot=21;
const sheet=document.createElement('canvas');sheet.width=F*(W+pad*2);sheet.height=F*(H+head+foot);
const c=sheet.getContext('2d');c.scale(F,F);c.translate(pad,head);
const Song='"Songti SC","STSong",serif',Kai='"Kaiti SC","STKaiti",serif',Bold='"Weibei SC","STKaiti",serif',Sans='"PingFang SC",sans-serif';
const gold='#e1bc76',sand='#ffebba',ink='#092e32',sea='#0c3c3d';
function scope(fn){c.save();fn();c.restore()}
function glow(blur=1.8,off=1,col='#02191ac2'){c.shadowColor=col;c.shadowBlur=blur*F;c.shadowOffsetY=off*F}
function txt(t,x,y,size,color=sand,font=Song,weight=600,align='center',sp=0){
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.letterSpacing=sp+'px';c.fillText(t,x,y+.15);c.letterSpacing='0px'
}
function shape(path,fill,stroke,w=.35){
 const p=typeof path==='string'?new Path2D(path):path;
 if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}return p
}
function box(x,y,w,h,fill,stroke,l=.35,r=0){let p=new Path2D();p.roundRect(x,y,w,h,r);return shape(p,fill,stroke,l)}
function dot(x,y,r,fill,stroke,w=.35){const p=new Path2D();p.arc(x,y,r,0,2*Math.PI);return shape(p,fill,stroke,w)}
function line(x,y,X,Y,col,w=.3){shape('M'+x+' '+y+'L'+X+' '+Y,null,col,w)}
function grad(y,h,...stops){let g=c.createLinearGradient(0,y,0,y+h);for(const [i,t] of stops.entries())g.addColorStop(i/(stops.length-1),t);return g}
function art(id,x,y,w,h,opacity=1,shadow=true){scope(()=>{let img=imgs[id],s=Math.min(w/img.width,h/img.height);c.globalAlpha=opacity;if(shadow)glow();c.drawImage(img,x-img.width*s/2,y-img.height*s/2,img.width*s,img.height*s)})}
function diamond(x,y,r,fill,stroke){shape('M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',fill,stroke)}
function ornate(x,y,w,h,fill,stroke,l=.36,a=2){
 let p=new Path2D();p.moveTo(x+a,y);p.lineTo(x+w-a,y);p.arc(x+w,y,a,Math.PI,Math.PI/2,true);p.lineTo(x+w,y+h-a);p.arc(x+w,y+h,a,-Math.PI/2,-Math.PI,true);p.lineTo(x+a,y+h);p.arc(x,y+h,a,0,-Math.PI/2,true);p.lineTo(x,y+a);p.arc(x,y,a,Math.PI/2,0,true);p.closePath();return shape(p,fill,stroke,l)
}
function waves(x,y,w,h,s,col){
 scope(()=>{c.clip(box(x,y,w,h));for(let i=0;i<h/s*2+3;i++){
 const p=new Path2D();for(let j=-1;j<w/s/2+1;j++)for(let k=1;k<=4;k++){let X=x+(j*2+i%2)*s,Y=y+i*s*.52;p.moveTo(X-k*s/4,Y);p.arc(X,Y,k*s/4,Math.PI,2*Math.PI)}
 shape(p,null,col,.17)
 }})
}
function rose(x,y,r,alpha){scope(()=>{
 c.translate(x,y);c.globalAlpha=alpha;for(const s of [1,.97,.85,.68,.52,.18]) dot(0,0,r*s,null,gold,.32);
 for(let i=0;i<64;i++){line(0,-r*.97,0,-r*(i%4?.91:.85),gold,.37);c.rotate(Math.PI/32)}
 for(let i=0;i<16;i++){let d=r*(i%4===0?1:i%2?.52:.76),a=r*(i%2?.065:.103);shape('M0 0L0 -'+d+'L'+a+' '+(-r*.19)+'Z',gold,gold,.19);shape('M0 0L0 -'+d+'L-'+a+' '+(-r*.19)+'Z',ink,gold,.2);c.rotate(Math.PI/8)}
 dot(0,0,r*.126,ink,gold,.5);diamond(0,0,r*.084,sand)
})}
box(-pad,-head,W+2*pad,H+head+foot,'#eee6d5');
txt('永乐宝船',0,-10.5,9,'#173e3a',Bold,600,'left',.7);
line(46,-16,46,-5,'#a18a5d',.5);
txt('九港海图  /  开局翻牌试摆版',53,-10.3,6.3,'#294941',Song,700,'left',.4);
txt('A4 竖向  4 × 2 张     ·     拼合净尺寸  792 × 570 mm',W,-10,5.6,'#37564b',Sans,500,'right',.2);
scope(()=>{
c.clip(box(0,0,W,H));
box(0,0,W,H,ink);
// Sea painting and inset lacquer panels
c.drawImage(imgs['sea-chart'],-42,65,862,472);
box(0,103,W,364,grad(103,364,'#082f32a0','#02323180','#03363752','#001f29aa'));
const horizon=c.createRadialGradient(381,301,15,381,301,430);
horizon.addColorStop(0,'#247d7510');horizon.addColorStop(.67,'#173b3218');horizon.addColorStop(1,'#051f24aa');
box(0,103,W,364,horizon);
box(0,104,W,33,grad(104,33,'#001c21a0','#001c2100'));box(0,426,W,41,grad(426,41,'#001c2100','#001c21ab'));
rose(152,320,32,.57);
function medallion(x,y,r,mark){
 dot(x,y,r,ink,'#d4ac68',.45);dot(x,y,r-1.1,null,'#b39958',.21);txt(mark,x,y,7,gold,Kai)
}
function corners(x,y,w,h,col){
 for(const [i,j] of [[1,1],[-1,1],[1,-1],[-1,-1]]) scope(()=>{
 c.translate(x+(i<0?w:0),y+(j<0?h:0));c.scale(i,j);
 shape('M1.8 9V1.8H9M1.8 6.3H6.3V1.8M4 4H8.6V8.6H4Z',null,col,.34);
 })
}
const suit=['#b5432d','#148768','#2d62a6','#945496','#d89225'];
const marks=['指','贸','通','记','匠'];

function slot(name,x,y,w,h){slots.push({name,x,y,w,h})}
function card(x,y,caption,asset){
 const w=65,h=85,mid=x+w/2;
 slot(caption,x,y,w,h);
 scope(()=>{
 glow(1,.7);
 box(x,y,w,h,'#061d21','#deb36e',.5,2)
 });
 scope(()=>{
 c.clip(box(x+1,y+1,w-2,h-2,null,null,.1,1.4));
 box(x,y,w,h,grad(y,h,'#573419','#8a5126','#35231a'));
 waves(x,y+55,w,33,5,'#eac7841b');
 dot(mid,y+32,21,null,'#f1d49344',.29);dot(mid,y+32,19.7,null,'#e5b96850',.19);
 for(let t=0;t<32;t++){let a=t*Math.PI/16;dot(mid+Math.cos(a)*20.3,y+32+Math.sin(a)*20.3,.25,'#ffe0a066')}
 art(asset,mid,y+32,39,37,.97,true);
 box(x,y+63,w,24,'#04222252')
 });
 corners(x,y,w,h,'#d3b47a9f');
 ornate(x+3.2,y+3.2,w-6.4,h-6.4,null,'#dbbc8170',.26,3.4);
 line(mid-18,y+56,mid-3,y+56,'#dcbd7e',.3);line(mid+3,y+56,mid+18,y+56,'#dcbd7e',.3);diamond(mid,y+56,1.35,gold);
 txt(caption,mid,y+66,7.5,'#ffedbb',Song,700,'center',.5);
 txt('公 示 牌',mid,y+75,4.2,'#dfc38e',Sans,400,'center',.7)
}
function portRow(y,ids){
 box(0,y,W,106,grad(y,106,'#191c1b','#263834','#152425'));
 waves(0,y,W,106,6,'#fed58c11')
 for(const [k,id] of ids.entries()){
 let X=k*198;
 if(k)line(X,y+2,X,y+104,'#c7965955',.45);
 let x=X+5,y0=y+5;
 const p=trialPort(id);
 slot(p.name+'港务',x,y0,133,64);
 box(x,y0,133,64,grad(y0,64,'#092e34','#14534d','#082b30'),gold,.5,2);
 waves(x+1,y0+43,53,19,4.5,'#f8c97e1c');
 rose(x+28,y0+24,21,.19);
 art(id,x+20,y0+25,35,37,1);
 art('leader-'+id,x+40,y0+24,27,38,1);
 ornate(x+3,y0+2,49,60,null,'#ddbd7660',.3,2);
 txt(p.title,x+27.5,y0+47,4.1,gold,Song,600,'center',.28);
 txt(p.leader,x+27.5,y0+55.5,5.5,sand,Song,700,'center',.3);
 const bx=x+55;
 box(bx,y0+1,77,62,grad(y0,64,'#fff3d4','#eddbac'),gold,.34,1);
 box(bx+1,y0+2,75,60,null,'#956b32',.25,1);
 for (const [i,v] of [p.buyText,p.sellText].entries()) {
   const start=bx+7+i*35;
   dot(start+2,y0+10,4.4,i?'#943a23':'#14504a',null);
   txt(i?'卖':'买',start+2,y0+10,5.1,'#fff3c5',Song,700);
   txt(v,start+8,y0+10,4.9,ink,Sans,600,'left');
 }
 line(bx+5,y0+17,bx+72,y0+17,'#936635',.3);
 diamond(bx+38.5,y0+17,1,'#936635');
 txt('献礼   '+p.offering+' ×1',bx+6,y0+25,5,ink,Song,700,'left');
 txt('免礼',bx+6,y0+35,5,ink,Song,700,'left');
 for (const [i,v] of [p.giftFame,p.waiverFame].entries())
   txt('+'+v+' 声望',bx+70,y0+25+10*i,5.25,'#8b311e',Sans,600,'right');
 txt(p.waiver,bx+6,y0+44,4.6,ink,Sans,500,'left');
 box(bx+2,y0+51,73,10,p.gold?'#86331d':'#194a40');
 txt(p.gold?'缔约回赠 1 金 · 首售领商票':'本船首次在此售货领商票',bx+38.5,y0+56,4.45,sand,Song,600);
 const sx=X+166;
 txt(p.name,sx,y+14,8,sand,Bold,600,'center',.6);
 line(sx-19,y+20,sx+19,y+20,'#c9a968',.35);diamond(sx,y+20,1.5,'#f2c780');
 if(id==='melaka'){
  rose(sx,y+40,15,.87);
  txt('售货后免礼',sx,y+62,5.1,sand,Song);
 }else{
  box(sx-23,y+23,46,46,'#0e2b29cf','#ba9359',.45,1.4);
  scope(()=>{c.setLineDash([1.4,1.3]);box(sx-22,y+24,44,44,null,'#ead096b0',.34,1)});
  art('diplomacy',sx,y+40,21,18,.67,false);
  txt('国书',sx,y+56,6.2,gold,Song,700,'center',.32);
  slot('国书',sx-23,y+23,46,46);
  const sample=trialLetters.find(letter=>letter.id===({champa:'fair',calicut:'bazaar',adan:'passage'})[id]);
  if(demo&&sample){
    box(sx-22,y+24,44,44,'#f6e7c2','#af7845',.5,1);
    box(sx-21.5,y+24.5,43,10,'#9b3825');
    txt(p.name+'国书',sx,y+29.5,5,sand,Song);
    txt(sample.title,sx,y+39.5,4.9,ink,Song);
    box(sx-21,y+45,42,10,'#f4d6b7');
    txt('缔约 +'+sample.fame+' 声望',sx,y+50,4.4,'#9b3825',Sans);
    box(sx-21,y+57,42,10,'#124b40');
    txt('首售'+sample.good+' +'+sample.gold+' 金',sx,y+62,4.4,sand,Song);
  }
 }
 const hops=p.distance;
 line(sx-19,y+75,sx+19,y+75,'#c9a968',.35);diamond(sx,y+75,1.3,gold);
 txt('返航 '+hops+' 段',sx,y+84,5.8,sand,Song);
 txt('含复命 '+(hops+1)+' 点',sx,y+94,4.6,gold,Sans,500);
 for (const [row,caption] of ['友港','本轮新印'].entries()){
  const top=y+73+row*16;
  txt(caption,x+32.5,top+6,5.35,row?gold:sand,Song,700,'center',.5);
  for(let q=0;q<5;q++){
   const mx=x+67+13.5*q;
   box(mx,top,12,12,row?'#182b2c':'#f7e6be','#c39953',.32,.65);
   box(mx+1,top+1,10,10,suit[q]+(row?'50':'1a'),suit[q],.27,.5);
   txt(marks[q],mx+6,top+6.1,5.45,row?'#fff2c6':ink,Kai,700);
   slot(caption,mx,top,12,12);
   if(row)shape('M'+(mx+6)+' '+(top-3.4)+'l2.1 2.7h-4.2Z',gold);
  }
 }
 }
}
portRow(0,portRows[0]);
portRow(464,portRows[1]);
for(const y of [105.6,464.4]){line(0,y,W,y,'#271a11',2.3);line(0,y,W,y,'#dcb472',1.1);line(0,y,W,y,'#6a492d',.38)}
// Discrete stops. The route points terminate at the sides of the five-place dock.
const coords={hormuz:[128,161],adan:[68,243],mogadishu:[63,387],calicut:[277,241],ceylon:[334,347],sumatra:[531,399],melaka:[649,342],champa:[653,242],liujiagang:[731,157]};
const lanes={
 'liujiagang-champa':'M680 176 C651 176 725 211 718 244 Q717 258 704 261',
 'liujiagang-melaka':'M782 176 C799 261 749 321 700 361',
 'champa-melaka':'M602 261 C575 300 562 334 598 361',
 'melaka-sumatra':'M649 372 C647 412 616 423 582 418',
 'sumatra-ceylon':'M480 418 C468 397 488 350 446 345 Q414 341 385 366',
 'ceylon-calicut':'M283 366 C244 360 262 318 284 303 C312 284 357 270 328 260',
 'calicut-hormuz':'M226 260 C198 240 208 206 179 180',
 'calicut-adan':'M226 260 Q172 284 119 262',
 'adan-hormuz':'M17 262 C-4 224 26 181 77 180',
 'adan-mogadishu':'M68 273 C101 302 123 358 114 406'
};
for(const [from,to] of [DEPARTURE_ROUTE,CHAMPA_ROUTE,...ROUTES]){
 const d=lanes[from+'-'+to];lanesToTest.push(d);
 scope(()=>{
  const p=new Path2D(d);c.lineCap='round';
  for(let i=12;i>2;i--)shape(p,null,'#003b4130',i*1.18);
  shape(p,null,'#1f777585',6.4);
 });
 scope(()=>{
 const p=new Path2D(d);c.lineCap='round';
 shape(p,null,'#062829a6',3.2);
 shape(p,null,'#ac9c6360',.45);
 c.setLineDash([.01,5.3]);shape(p,null,'#fce3a0',2.13)
 })
}
function nameplate(x,y,text,home){
 const w=text.length>3?55:46;
 scope(()=>{glow(1.2,.8);ornate(x-w/2,y-7.7,w,15.4,home?'#882b19':grad(y-7.7,15.4,'#143732','#082527'),gold,.72,2.5)});
 ornate(x-w/2+1.4,y-6.3,w-2.8,12.6,null,'#eac37c9c',.25,2);
 txt(text,x,y+.2,9.3,home?'#fff4c9':'#ffebb1',Bold,600,'center',.55);
}
function port(id,x,y){
 const home=id==='liujiagang';
 if(home){art(id,x,y-25,53,45);ornate(x-39,y-35,10,20,'#942c1d',gold,.4,1);txt('大',x-34,y-29.5,6.8,sand,Kai);txt('明',x-34,y-21,6.8,sand,Kai)}
 else art(id,x,y-23,51,40);
 const Y=y+19;
 slot(id+'城镇与港名',x-28,y-44,56,51.5);
 scope(()=>{glow(1.6,1);box(x-51,Y-11,102,22,grad(Y-11,22,'#0c3c3b','#082c32'),gold,.52,11)});
 nameplate(x,y,PORTS[id].name,home);
 for(let i=0;i<5;i++){
  const X=x+(i-2)*19.65;
  dot(X,Y,8.55,'#123d40','#e6cd88',.4);
  dot(X,Y,7.5,'#052a2b','#e3be7880',.24);
  slot('船棋',X-8.55,Y-8.55,17.1,17.1);
  if(home&&demo){
   dot(X,Y,7.5,suit[i],'#ffd78a',.34);dot(X,Y,6.91,'#1c3634','#efcea4',.18);
   art('junk-'+i,X,Y-1.15,11.6,9,.99,false);txt(marks[i],X,Y+4.2,3.3,sand,Kai)
  }else {
   scope(()=>{c.globalAlpha=.46;shape('M'+(X-4.3)+' '+(Y+1.4)+'h8.6l-1.8 2.1h-5.2Z',gold);shape('M'+(X-.5)+' '+(Y+.5)+'v-5l-3.25 5Z M'+(X+.1)+' '+(Y+.5)+'v-4.5l3.1 4.5Z',gold)})
  }
 }
}
for(const [id,[x,y]] of Object.entries(coords))port(id,x,y);
// Upper land title and public play areas
scope(()=>{
 const g=c.createRadialGradient(295,151,14,295,151,87);g.addColorStop(0,'#032b2ad9');g.addColorStop(1,'#032b2a00');box(204,107,188,121,g);
 glow(2,.9);txt('永乐宝船',290,145,26,'#ffe2a0',Bold,600,'center',3.2);
 txt('THE YONGLE TREASURE FLEET',291,165,4.25,'#ffe7af','Georgia',600,'center',.91);
 line(230,175,279,175,gold,.45);line(304,175,353,175,gold,.45);diamond(291,175,3.1,gold);diamond(291,175,1.8,ink)
});
card(412,113,'永乐帝','emperor');
card(485,113,'本期诏令','explore');
ornate(554,113,34,85,'#102c2bdf','#d4b278',.46,2);
txt('复命',571,124,6.2,sand,Song);
line(560,131,582,131,gold,.3);
for(const [i,t] of ['第 6–8 轮','刘家港','1 行动点','交 1 件方物','+4 声望','横放角色卡'].entries())
 txt(t,571,139+i*9.5,4.3,i===4?gold:sand,Song);
// Leave the former trading area open, with a small reminder of the two letter effects.
scope(()=>{
 glow();art('treasure-ship',202,391,65,51);
 ornate(122,419,67,32,'#542a21e6',gold,.4,2);
 ornate(206,419,67,32,'#0c4039e6',gold,.4,2);
 txt('国书 · 缔约',155.5,429,6.1,sand,Song);
 txt('上排无印看红栏',155.5,441,4.8,sand,Sans);
 txt('国书 · 贸易',239.5,429,6.1,sand,Song);
 txt('领商票时看绿栏',239.5,441,4.8,sand,Sans);
});
// The cards cover only the event windows, keeping numbers, wind and seals visible.
const tx=403,ty=201;
ornate(tx,ty,184,81,grad(ty,81,'#144642','#082c2e'),gold,.46,2);
for(let i=0;i<8;i++){
 const x=tx+2.5+(i%4)*45.2, y=ty+1+Math.floor(i/4)*39.6;
 const seal=[1,4,7].includes(i);
 box(x,y,43.4,7.6,seal?'#853e26':'#163b36');
 txt((i+1)+'  '+(i<4?'← 西':'东 →')+(seal?' · 批诏':''),x+21.7,y+3.8,4.1,sand,Sans,600);
 box(x,y+7.7,43.4,31.3,'#041f25c7',gold,.25,.5);
 slot('事件 '+(i+1),x,y+7.7,43.4,31.3);
 if(demo && i===0){
  box(x+.7,y+8.4,42,30,'#fcf2d3');
  box(x+.7,y+8.4,42,7,'#89331e');
  txt('风平浪静',x+21.7,y+12,4.2,sand,Song);
  txt('从刘家港启航。',x+21.7,y+22,3.6,ink,Sans);
  txt('本轮按常规行动。',x+21.7,y+29,3.6,ink,Sans);
 } else {
  rose(x+21.7,y+23.4,12,demo?.8:.4);
  if(!demo)txt('事件',x+21.7,y+23.4,5,sand,Song);
 }
}
scope(()=>{glow();txt('印 度 洋',464,304,11.5,'#ecd295cc',Kai,500,'center',3.6)});
txt('双向航线   ·   每段 1 行动点',463,319,5.3,'#fbe2ae',Song,500);
box(0,0,W,H,null,'#392417',2);box(1.4,1.4,W-2.8,H-2.8,null,'#e3bc74',.64);
for (const x of [198,396,594]){scope(()=>{c.setLineDash([2,2.5]);line(x,0,x,H,'#fff3cc9a',.42)});for(const y of [0,H])diamond(x,y,2.5,'#f9ce81')}
scope(()=>{c.setLineDash([2,2.5]);line(0,285,W,285,'#fff3cc9a',.42)});
for (const x of [198,396,594]){dot(x,285,1.6,ink,gold,.38);diamond(x,285,1,sand)}
});
for(const x of [198,396,594]){line(x,-3,x,-.4,'#392b19',.4);line(x,H+.4,x,H+3,'#392b19',.4)}
for(const x of [-6,W])line(x,285,x+6,285,'#392b19',.43)
txt('刘家港满泊示意  /  船棋 Ø15 mm     ·     船印 11 mm     ·     轮末船印从下排推至上排',0,H+10,5,'#325048',Sans,500,'left',.09);
txt('白色虚线为拼缝     ·     单张裁后 198 × 285 mm',W,H+10,5,'#325048',Sans,500,'right',.09);
const issues=[];
for (let i=0;i<slots.length;i++){
 const a=slots[i];
 if ([198,396,594].some(s=>a.x<s&&a.x+a.w>s)||a.y<285&&a.y+a.h>285)issues.push('seam '+JSON.stringify(a));
 for(const b of slots.slice(i+1))if(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y)issues.push('overlap '+JSON.stringify([a,b]));
}
for(const lane of lanesToTest){
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',lane);
 const hits=new Set();
 const L=p.getTotalLength();
 for(let i=0;i<L;i+=.25){
  const {x,y}=p.getPointAtLength(i);
  for(const a of slots)if(x>a.x-1.25&&x<a.x+a.w+1.25&&y>a.y-1.25&&y<a.y+a.h+1.25)hits.add(a.name);
  if(x<3||x>W-3)hits.add('edge');
 }
 if(hits.size)issues.push([lane,[...hits]]);
}
window.sheet = sheet;window.showBoard=scale=>{const out=document.createElement('canvas');out.width=(W+pad*2)*scale;out.height=(H+head+foot)*scale;const ctx=out.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(sheet,0,0,out.width,out.height);return out.toDataURL('image/png')};
return [slots.length,issues,document.fonts.check('12px "Weibei SC"')];
})()
