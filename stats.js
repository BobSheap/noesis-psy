"use strict";
// Les ex æquo reçoivent la moyenne des rangs occupés (premier rang = 1).
function ranks(values) {
  const order = values.map((v, i) => i).sort((a,b) => values[a]-values[b]);
  const result = [];
  for (let i=0, j; i<order.length; i=j) {
    j=i+1;
    while(j<order.length && values[order[i]]===values[order[j]]) j++;
    for(let k=i; k<j; k++) result[order[k]]=(i+1+j)/2;
  }
  return result;
}
function describe(values) {
  if(!values.length || !values.every(Number.isFinite)) throw Error("Série invalide.");
  const sorted=[...values].sort((a,b)=>a-b);
  const n=sorted.length, mean=sorted[0]===sorted[n-1]?sorted[0]:values.reduce((a,b)=>a+b,0)/n;
  const median=(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2;
  const sd=n>1 ? Math.sqrt(values.reduce((sum,v)=>sum+(v-mean)**2,0)/(n-1)) : null;
  return {n,mean,median,sd,min:sorted[0],max:sorted[n-1]};
}
function correlation(x,y) {
  if(x.length!==y.length || x.length<2) throw Error("Deux paires au minimum sont nécessaires.");
  const a=describe(x), b=describe(y);
  if(!a.sd || !b.sd) return null;
  const r=x.reduce((s,v,i)=>s+(v-a.mean)*(y[i]-b.mean),0)/((a.n-1)*a.sd*b.sd);
  return Math.max(-1,Math.min(1,r));
}
function analyze(rows) {
  const x=rows.map(r=>r[0]), y=rows.map(r=>r[1]);
  return {x:describe(x),y:describe(y),pearson:correlation(x,y),spearman:correlation(ranks(x),ranks(y))};
}
function parsePairs(input) {
  const pairs=[];
  const lines=input.split(/\r?\n/);
  lines.forEach((line,i)=>{
    if(!line.trim()) return;
    const cols=line.trim().split(/[;\t]/);
    if(cols.length!==2 || !cols.every(s=>/^[+-]?\d+(?:[.,]\d+)?$/.test(s.trim())))
      throw Error("Ligne "+(i+1)+" — indique deux nombres séparés par un point-virgule ou une tabulation.");
    const pair=cols.map(s=>Number(s.trim().replace(",",".")));
    if(pair.some(v=>Math.abs(v)>1e12 || (v!==0 && Math.abs(v)<1e-10))) throw Error("Ligne "+(i+1)+" — valeur hors limites.");
    pairs.push(pair);
  });
  if(pairs.length<2 || pairs.length>5000) throw Error("Saisis entre 2 et 5 000 paires de scores.");
  return pairs;
}
if(typeof module!=="undefined") module.exports={ranks,describe,correlation,analyze,parsePairs};
