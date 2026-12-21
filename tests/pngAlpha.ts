import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

// Decode the asset's alpha for surface-registration tests without a browser.
export function readAlpha(file: URL) {
 const png=readFileSync(file),width=png.readUInt32BE(16),height=png.readUInt32BE(20);
 if(png[24]!==8||png[25]!==6||png[28]!==0) throw new Error('Expected non-interlaced 8-bit RGBA PNG');
 const chunks:Buffer[]=[];
 for(let o=8;o<png.length;){const n=png.readUInt32BE(o);if(png.toString('ascii',o+4,o+8)==='IDAT') chunks.push(png.subarray(o+8,o+8+n));o+=n+12;}
 const raw=inflateSync(Buffer.concat(chunks)),stride=width*4,pixels=Buffer.alloc(height*stride);
 const paeth=(a:number,b:number,c:number)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
 for(let y=0;y<height;y++) {const filter=raw[y*(stride+1)];for(let x=0;x<stride;x++){const at=y*stride+x,a=x>=4?pixels[at-4]:0,b=y?pixels[at-stride]:0,c=y&&x>=4?pixels[at-stride-4]:0;pixels[at]=(raw[y*(stride+1)+x+1]+(filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}}
 return {width,height,alpha:(x:number,y:number)=>pixels[(Math.max(0,Math.min(height-1,Math.round(y)))*width+Math.max(0,Math.min(width-1,Math.round(x))))*4+3]};
}
