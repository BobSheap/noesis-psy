const test=require("node:test");
const assert=require("node:assert/strict");
const {parsePairs,describe,ranks,analyze,correlation}=require("./stats.js");
test("décimales françaises et tabulations",()=>{
  assert.deepEqual(parsePairs("1,2;4\r\n\n-2\t 5.2"),[[1.2,4],[-2,5.2]]);
});
test("pas de suppression silencieuse",()=>{
  for(const s of ["","1;2","1;2\n3;","1;2\n3;4;5","NaN;2\n3;4","a;2\n2;4","1;2\n2;Infinity"])
    assert.throws(()=>parsePairs(s));
});
test("moyenne et écart-type corrigé",()=>{
  assert.deepEqual(describe([3,1,2]),{n:3,mean:2,median:2,sd:1,min:1,max:3});
});
test("médiane paire",()=>assert.equal(describe([9,2,1,4]).median,3));
test("moyenne des rangs",()=>assert.deepEqual(ranks([4,1,4,2,2]),[4.5,1,4.5,2.5,2.5]));
test("corrélation indéfinie",()=>{
  const a=analyze([[1,0],[1,1]]);
  assert.equal(a.pearson,null);
  assert.equal(a.spearman,null);
});
test("corrélation inverse",()=>assert.ok(Math.abs(correlation([1,2,3],[6,4,2])+1)<1e-12));
test("ex æquo dans les deux séries",()=>assert.ok(Math.abs(analyze([[1,1],[1,2],[2,2]]).spearman-.5)<1e-12));
test("association monotone non linéaire",()=>{
  const a=analyze([[1,1],[2,4],[3,9],[4,16]]);
  assert.ok(a.pearson<.99 && Math.abs(a.spearman-1)<1e-12);
});
test("effectifs différents",()=>assert.throws(()=>correlation([1,2],[1,2,3])));
test("constante décimale",()=>assert.equal(correlation([0.1,0.1,0.1],[1,2,3]),null));
