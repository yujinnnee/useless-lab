import fs from 'node:fs';
import {decodePng,encodePng} from './png.mjs';
const sheet=decodePng(process.argv[2]??'art/pith-sheet.png');
// Object rectangles measured on the supplied 1536 x 1024 sheet.
const regions=[
 ['membrane-01','thick',15,40,362,268],['long-01','thick',369,39,737,287],
 ['membrane-02','thick',624,28,1030,284],['network-01','fine',1045,23,1483,296],
 ['fork-01','fine',29,293,283,515],['tuft-01','thick',294,318,568,453],
 ['thin-01','fine',602,312,946,392],['long-02','thick',880,293,1251,430],
 ['short-01','fine',1260,324,1510,415],['short-02','thick',15,514,289,610],
 ['thin-02','fine',326,468,529,620],['membrane-03','thick',550,428,901,605],
 ['fork-02','fine',894,436,1255,593],['short-03','thick',1262,447,1507,605],
 ['network-02','fine',18,648,337,746],['fork-03','fine',328,592,568,761],
 ['tuft-02','thick',607,612,904,780],['long-03','thick',897,628,1218,749],
 ['long-04','fine',1235,635,1513,754],['membrane-04','thick',21,780,349,968],
 ['long-05','thick',356,785,629,985],['network-03','fine',587,763,913,989],
 ['long-06','fine',925,792,1167,991],['network-04','fine',1157,761,1512,992],
];
fs.mkdirSync('public/assets/pith',{recursive:true});const catalog=[];
for(const [name,kind,x0,y0,x1,y1] of regions){
 const rw=x1-x0,rh=y1-y0,seen=new Uint8Array(rw*rh);let largest=[];
 for(let ry=0;ry<rh;ry++)for(let rx=0;rx<rw;rx++){
  const at=ry*rw+rx;if(seen[at]||sheet.pixels[((y0+ry)*sheet.width+x0+rx)*4+3]<40)continue;
  const group=[at];seen[at]=1;
  for(let q=0;q<group.length;q++){
   const k=group[q],gx=k%rw,gy=Math.floor(k/rw);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const nx=gx+dx,ny=gy+dy,n=ny*rw+nx;
    if(nx<0||ny<0||nx>=rw||ny>=rh||seen[n])continue;
    if(sheet.pixels[((y0+ny)*sheet.width+x0+nx)*4+3]<40)continue;
    seen[n]=1;group.push(n);
   }
  }
  if(group.length>largest.length)largest=group;
 }
 const keep=new Uint8Array(rw*rh);let minX=x1,minY=y1,maxX=x0,maxY=y0;
 for(const at of largest){const rx=at%rw,ry=Math.floor(at/rw);
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const nx=rx+dx,ny=ry+dy;if(nx<0||ny<0||nx>=rw||ny>=rh)continue;
   keep[ny*rw+nx]=1;minX=Math.min(minX,x0+nx);maxX=Math.max(maxX,x0+nx);minY=Math.min(minY,y0+ny);maxY=Math.max(maxY,y0+ny);
  }
 }
 const sw=maxX-minX+1,sh=maxY-minY+1,rotate=sw>sh*1.15;
 const width=(rotate?sh:sw)+16,height=(rotate?sw:sh)+16,pixels=Buffer.alloc(width*height*4);
 for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
  const sx=minX+x,sy=minY+y,src=(sy*sheet.width+sx)*4,alpha=sheet.pixels[src+3];
  if(alpha<16||!keep[(sy-y0)*rw+sx-x0])continue;
  const dx=8+(rotate?sh-1-y:x),dy=8+(rotate?x:y),dst=(dy*width+dx)*4;
  sheet.pixels.copy(pixels,dst,src,src+3);pixels[dst+3]=Math.round((alpha-16)/239*255);
 }
 const spine=Array.from({length:17},(_,i)=>{
  const y=Math.max(8,Math.min(height-9,Math.round(i/16*height))),weighted=[];
  for(let row=Math.max(0,y-4);row<=Math.min(height-1,y+4);row++)for(let x=0;x<width;x++)if(pixels[(row*width+x)*4+3]>128)weighted.push(x);
  weighted.sort((a,b)=>a-b);return weighted.length?weighted[Math.floor(weighted.length/2)]/width:.5;
 });
 const id='pith-'+name;fs.writeFileSync(`public/assets/pith/${id}.png`,encodePng({width,height,pixels}));
 catalog.push({id,width,height,kind,spine});
}
fs.writeFileSync('src/game/pithCatalog.ts','// Extracted from the user-supplied sheet; pixel dimensions and texture spines.\nexport const PITH_CATALOG = '+JSON.stringify(catalog,null,2)+' as const;\n');
console.log('Extracted',catalog.length,'transparent sprites');
