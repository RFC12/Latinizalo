const fs=require('fs');const {open,p}=require('./explorar-aw');
const show=(z,a,b)=>{for(let i=a;i<b;i+=32){const r=z.subarray(i,Math.min(b,i+32));console.log(i.toString(16).padStart(6),r.toString('hex').replace(/(.{8})/g,'$1 '),r.toString('latin1').replace(/[^\x20-\x7e]/g,'.'))}};
const z=open(p+'spa_betrayal.ff').z;
let i=z.indexOf('bet_at11_aarrrgh');show(z,i-256,i+640);
i=z.indexOf('L_BET_GDN_ILO');console.log('----');show(z,i-700,i+260);
i=1859578;console.log('----');show(z,i-500,i+200);
// cuantos descriptores de flujo hay por archivo .ff
const re=(z)=>{let n=0,by={};for(let q=0;q+36<z.length;q++){if(z[q]==1&&(z[q+1]==1)&&z[q+3]==0&&z.readUInt32LE(q+4)==1){const o=z.readUInt32LE(q+8),s=z.readUInt32LE(q+16);if(!(o&2047)&&z.readUInt32LE(q+12)==0&&z.readUInt32LE(q+20)==0&&s>1000&&s<5e7){n++;by[z[q+2]]=(by[z[q+2]]||0)+1}}}return[n,JSON.stringify(by)]};
for(const f of fs.readdirSync(p).filter(x=>/\.ff$/.test(x))){try{const r=open(p+f);const fl=r.z.toString('latin1').split('reference libFLAC').length-1;const c=re(r.z);if(c[0]||fl)console.log(f,'flujos',...c,'flac dentro',fl)}catch(e){console.log(f,e.message)}}
