// Co-op Five Oaks receipt 31 Dec 2026 16:32: every price already matched, so only dates and notes change.
const fs=require('fs');let s=fs.readFileSync('src/App.jsx','utf8');
const R={10260:'Cad Instnt Sachet 2 x 0.55',4009:'Sch Chilli C 0.79 (special offer)',3512:'Cp Onion Bhajis 2.60',3158:'Cp Onions 1.10 (no members price now)',10404:'Cp Tiger Bloomer 2.15 (members £1.73)',9695:'Cp Baking Pots 0.95 (members £0.74)'};
if(s.includes('Five Oaks (receipt 31 Dec 16:32)'))throw 'already applied';
let n=0;
s=s.split('\n').map(l=>{const m=l.match(/^  \{id:(\d+),/);if(!m||!R[m[1]])return l;n++;
 let i=l.indexOf('}, //');let row=i<0?l:l.slice(0,i+2),note=i<0?'':l.slice(i+2).replace(/^ \/\/ /,'');
 row=row.replace(/upd:"[^"]*"/,'upd:"31 Dec"').replace(/(upds:\{[^}]*coop:")[^"]*"/,'$131 Dec"');
 const add='Co-op Five Oaks (receipt 31 Dec 16:32): '+R[m[1]];
 // keep any "until" offer note last
 const p=note.split(' | ');const last=/until \d\d\/\d\d\/\d\d$/.test(p[p.length-1])?p.pop():null;
 return row+' // '+[...p.filter(Boolean),add,...(last?[last]:[])].join(' | ');
}).join('\n');
if(n!==6)throw 'rows '+n;fs.writeFileSync('src/App.jsx',s);console.log('updated',n);
