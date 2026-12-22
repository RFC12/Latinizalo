const fs=require('fs'),p='C:/SteamLibrary/steamapps/common/Call of Duty Advanced Warfare/spanish/',O=process.env.LOCALAPPDATA+'/360c-diag/';
function lz4(s,dl){const d=Buffer.alloc(dl);let i=0,o=0;while(i<s.length){const t=s[i++];let l=t>>4;if(l==15){let c;do{c=s[i++];l+=c}while(c==255)}s.copy(d,o,i,i+l);i+=l;o+=l;if(i>=s.length)break;const f=s[i]|s[i+1]<<8;i+=2;let m=t&15;if(m==15){let c;do{c=s[i++];m+=c}while(c==255)}m+=4;for(let k=0;k<m;k++,o++)d[o]=d[o-f]}if(o!=dl)throw Error('lz4 '+o+' '+dl);return d}
function open(f){const b=fs.readFileSync(f);const n=b.readUInt32LE(0x18);let q=0;
 for(let h=0x20;h<b.length&&h<0x100000;h++){if(b[h]==1&&b[h+1]==4){const c=b.readUInt32LE(h+2),d=b.readUInt32LE(h+6);if(c>0&&c<=0x12000&&d>0&&d<=0x10000&&h+10+c<=b.length){q=h+2;break}}}
 const out=[];let al=[];const h0=q;while(q+8<=b.length){const c=b.readUInt32LE(q),d=b.readUInt32LE(q+4);if(!c||!d||c>0x20000)break;out.push(c==d?b.subarray(q+8,q+8+c):lz4(b.subarray(q+8,q+8+c),d));q+=8+c;q=(q+3)&~3;}
 return{z:Buffer.concat(out),h0,end:q,len:b.length,n,b}}
module.exports={open,lz4,p};
if(require.main===module){
for(const f of ['spa_common.ff','spa_betrayal.ff','spa_patch_betrayal.ff']){try{const r=open(p+f);console.log(f,'hdr',r.h0,'end',r.end,'of',r.len,'zone',r.z.length,'cnt',r.n,r.b.subarray(0x18,0x38).toString('hex'));
 const pk={};for(const k of fs.readdirSync(p).filter(x=>/\.pak$/.test(x))){}
 fs.writeFileSync(O+f+'.zone',r.z)}catch(e){console.log(f,e.message)}}
const z=fs.readFileSync(O+'spa_betrayal.ff.zone');
console.log(z.subarray(0,512).toString('hex').match(/.{1,64}/g).join('\n'));
// candidatos: pares offset,tamaño
for(const k of fs.readdirSync(p).filter(x=>/\.pak$/.test(x))){const a=fs.readFileSync(p+k);const off=[];let i=-1;while((i=a.indexOf('fLaC',i+1))>=0)if(!(i&2047))off.push(i);
 let hit=0,ex=[];for(let j=1;j<Math.min(off.length,400);j++){const b=Buffer.alloc(4);b.writeUInt32LE(off[j]);let q=-1;while((q=z.indexOf(b,q+1))>=0){const nx=(j+1<off.length?off[j+1]:a.length)-off[j];for(const w of [-16,-12,-8,-4,4,8,12,16]){if(q+w<0||q+w+4>z.length)continue;const v=z.readUInt32LE(q+w);if(v<=nx&&v>nx-2048){hit++;if(ex.length<3)ex.push([q,w,v,z.subarray(q-48,q+64).toString('hex')])}}}}
 if(hit)console.log(k,'refs',hit,'de',off.length,JSON.stringify(ex))}
const s=z.toString('latin1').match(/[\x20-\x7e]{6,}/g);console.log(s.length,s.slice(0,60).join('|').slice(0,3500));}
