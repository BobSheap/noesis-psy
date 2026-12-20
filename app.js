"use strict";
const $=id=>document.getElementById(id);
const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const fmt=x=>x===null?"N/D":x.toLocaleString("fr-FR",{maximumSignificantDigits:4});
function download(name,text){
  const link=make("a","");
  link.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
  link.download="noesis-"+name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
const nav=[...document.querySelectorAll("nav button")];
function show(page){
  stop();
  document.querySelectorAll("section").forEach((el,i)=>{
    el.hidden=i!==page;
    if(page===i) nav[i].setAttribute("aria-current","page");
    else nav[i].removeAttribute("aria-current");
  });
  document.title=nav[page].textContent+" · NOESIS";
}
nav.forEach((b,i)=>b.onclick=()=>show(i));

// Statistiques. Les données ne sont jamais écrites dans le stockage local.
const example="1,8;75\n2,1;50\n2,4;75\n2,6;25\n2,9;50\n3,1;25\n3,3;50\n3,6;25\n3,8;0\n4,2;25\n4,5;0\n4,8;0";
let pairs=[], report="";
function axis(id,fallback){return $(id).value.trim()||fallback}
function plot(a){
  const w=$("chart").clientWidth<450?350:650;
  const h=w===350?260:305;
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 "+w+" "+h);
  svg.setAttribute("role","img");
  svg.setAttribute("aria-label","Nuage de "+pairs.length+" points. Axe horizontal "+axis("xlabel","X")+", vertical "+axis("ylabel","Y")+".");
  function draw(tag,attrs,txt=""){
    const e=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
    e.textContent=txt;
    svg.append(e);
    return e;
  }
  const pad=69, right=w-26, bottom=h-56, top=36;
  const labels={fill:"#466464","font-size":13,"text-anchor":"middle"};
  const pos=(val,s)=>s.min===s.max?.5:(val-s.min)/(s.max-s.min);
  const x=v=>pad+(right-pad)*pos(v,a.x),y=v=>bottom-(bottom-top)*pos(v,a.y);
  for(let i=0;i<=4;i++){
    const u=a.x.min+(a.x.max-a.x.min)*i/4,v=a.y.min+(a.y.max-a.y.min)*i/4;
    if(a.x.min!==a.x.max||i===2){
      draw("line",{x1:x(u),x2:x(u),y1:top,y2:bottom,stroke:"#e3ece8"});
      draw("text",{...labels,x:x(u),y:bottom+21},fmt(u));
    }
    if(a.y.min!==a.y.max||i===2){
      draw("line",{x1:pad,x2:right,y1:y(v),y2:y(v),stroke:"#dbe6e3","stroke-dasharray":"4 4"});
      draw("text",{...labels,x:pad-12,y:y(v)+4,"text-anchor":"end"},fmt(v));
    }
  }
  const short=s=>s.length>23?s.slice(0,22)+"…":s;
  draw("text",{...labels,x:pad,y:16,"text-anchor":"start"},short(axis("ylabel","Y")));
  draw("text",{...labels,x:(pad+right)/2,y:h-5},short(axis("xlabel","X")));
  if(a.pearson!==null){
    const slope=a.pearson*a.y.sd/a.x.sd;
    const clamp=v=>Math.max(a.y.min,Math.min(a.y.max,v));
    const fit=v=>a.y.mean+slope*(v-a.x.mean);
    const ends=[a.x.min,a.x.max].map(u=>{
      const v=clamp(fit(u));
      return [v===fit(u)?u:a.x.mean+(v-a.y.mean)/slope,v];
    });
    draw("line",{x1:x(ends[0][0]),y1:y(ends[0][1]),x2:x(ends[1][0]),y2:y(ends[1][1]),stroke:"#d18225","stroke-width":2.5});
  }
  const counts=new Map();
  for(const p of pairs){
    const key=p.join(";");
    counts.set(key,(counts.get(key)||0)+1);
  }
  for(const [key,n] of counts){
    const [u,v]=key.split(";").map(Number);
    const point=draw("circle",{cx:x(u),cy:y(v),r:Math.min(11,6+Math.log2(n)),fill:"#00796c",stroke:"white","stroke-width":1.5,opacity:.88});
    const title=document.createElementNS(svg.namespaceURI,"title");
    title.textContent=fmt(u)+" / "+fmt(v)+" · n = "+n;
    point.append(title);
  }
  $("chart").replaceChildren(svg);
}
function refresh(){
  $("error").textContent="";
  try{pairs=parsePairs($("pairs").value)}
  catch(e){
    $("error").textContent=e.message;
    $("chart").replaceChildren();
    $("summary").hidden=$("csv").disabled=true;
    for(const id of ["r","rho","n"]) $(id).textContent="—";
    $("interpret").textContent="Corrige la série pour obtenir les résultats.";
    return;
  }
  $("summary").hidden=$("csv").disabled=false;
  const a=analyze(pairs);
  plot(a);
  $("r").textContent=fmt(a.pearson);
  $("rho").textContent=fmt(a.spearman);
  $("n").textContent=pairs.length;
  $("interpret").textContent=a.pearson===null?"Corrélations indéfinies car au moins un score est constant.":
    "La droite orange résume la tendance linéaire"+(a.pearson===0?" nulle":a.pearson>0?" positive":" négative")+". Une association ne démontre pas une cause.";
  const grid=[["Variable","n","Moyenne","Médiane","Écart-type","Min.","Max."],
    ...[a.x,a.y].map((s,i)=>[i?axis("ylabel","Y"):axis("xlabel","X"),s.n,...[s.mean,s.median,s.sd,s.min,s.max].map(fmt)])];
  $("table").replaceChildren();
  grid.forEach((row,i)=>{
    const tr=$("table").insertRow();
    row.forEach((item,j)=>tr.append(make(i&&j?"td":"th",item)));
  });
  report=[$("origin").textContent,...grid.map(r=>r.join("\t")),"Pearson r = "+fmt(a.pearson),"Spearman ρ = "+fmt(a.spearman),$("interpret").textContent].join("\n");
}
$("sample").onclick=()=>{
  if($("pairs").value && $("pairs").value!==example && !confirm("Remplacer la série par l’exemple ?"))return;
  $("pairs").value=example;
  $("xlabel").value="Sagesse";
  $("ylabel").value="Changements (%)";
  $("origin").textContent="Exemple fictif";
  refresh();
};
for(const id of ["pairs","xlabel","ylabel"]) $(id).oninput=()=>{
  $("origin").textContent="Saisie manuelle";
  refresh();
};
$("load").onclick=()=>$("file").click();
$("file").onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value="";
  try{
    if(file.size>500000)throw Error("Fichier trop volumineux (500 ko maximum).");
    const text=await file.text();
    parsePairs(text);
    if($("pairs").value!==example && !confirm("Remplacer les scores affichés ?"))return;
    $("pairs").value=text;
    $("xlabel").value="X";
    $("ylabel").value="Y";
    $("origin").textContent="Fichier importé";
    refresh();
  }catch(err){$("error").textContent="Import refusé. Série inchangée. "+err.message}
};
$("csv").onclick=()=>download("scores.csv",pairs.map(p=>p.map(v=>v.toLocaleString("fr-FR",{useGrouping:false,maximumSignificantDigits:17})).join(";")).join("\n"));
$("report").onclick=()=>download("resume.txt",report);
$("sample").click();
new ResizeObserver(()=>{if($("chart").clientWidth && !$("summary").hidden)plot(analyze(pairs))}).observe($("chart"));

// Démonstration pédagogique, sans normes cliniques.
const colors=["Rouge","Vert","Bleu"],inks=["#bf203b","#007535","#1753b6"];
let deck=[],results=[],timer,ready=false,begin;
function stop(){
  clearTimeout(timer);
  deck=[];
  ready=false;
  $("start").hidden=false;
  $("choices").hidden=$("stop").hidden=true;
  $("trial").textContent="Quelle est la couleur de l’encre ?";
  $("stimulus").textContent="+";
  $("stimulus").style.color="";
}
function next(){
  ready=false;
  if(!deck.length){
    stop();
    const med=[];
    $("scores").replaceChildren(make("h3","Résultats de l’exercice"));
    for(const [i,name] of ["Congruents","Incongruents"].entries()){
      const ok=results.filter(t=>t.type===i&&t.correct).map(t=>t.time);
      med[i]=ok.length?describe(ok).median:null;
      $("scores").append(make("p",name+" · "+ok.length+"/6 corrects · médiane "+(ok.length?Math.round(med[i])+" ms":"indisponible")));
    }
    if(!med.includes(null)) $("scores").append(make("b","Différence des médianes (incongruent − congruent) = "+Math.round(med[1]-med[0])+" ms"));
    return;
  }
  $("trial").textContent="Essai "+(results.length+1)+" sur 12";
  $("stimulus").textContent="+";
  $("stimulus").style.color="";
  timer=setTimeout(()=>{
    const [ink,word]=deck[0];
    $("stimulus").style.color=inks[ink];
    $("stimulus").textContent=colors[word].toUpperCase();
    begin=performance.now();
    ready=true;
  },450);
}
function answer(index){
  if(!ready)return;
  const [ink,word]=deck.shift();
  results.push({type:Number(ink!==word),correct:ink===index,time:performance.now()-begin});
  next();
}
colors.forEach((color,i)=>{
  const b=make("button",color+" ("+color[0]+")");
  b.onclick=()=>answer(i);
  $("choices").append(b);
});
$("start").onclick=()=>{
  results=[];
  $("scores").replaceChildren();
  deck=colors.flatMap((_,i)=>[[i,i],[i,i],[i,(i+1)%3],[i,(i+2)%3]]);
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  $("start").hidden=true;
  $("choices").hidden=$("stop").hidden=false;
  next();
};
$("stop").onclick=stop;
document.addEventListener("visibilitychange",()=>{if(document.hidden&&deck.length)stop()});
document.addEventListener("keydown",e=>{
  if(!ready||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  const i=["r","v","b"].indexOf(e.key.toLowerCase());
  if(i>=0)answer(i);
});

// Protocole et bibliothèque. Aucun contenu importé ne passe par innerHTML.
const labels=["Question de recherche","Hypothèse directionnelle","Population et recrutement","Conditions et répartition","Mesure et codage","Déroulement","Analyse et exclusions","Éthique et protection des données"];
const demo=[
  "Chez les étudiants, le rappel varie-t-il selon la présence de paroles pendant la lecture ?",
  "Le groupe qui lit en silence rappellera plus de mots que le groupe qui entend une chanson.",
  "Étudiants adultes volontaires. Justifier la taille de l’échantillon avant le recrutement.",
  "Répartition aléatoire entre musique avec paroles et silence. Même liste et même durée.",
  "Nombre de mots distincts correctement rappelés sur 20. Définir les variantes acceptées.",
  "Lecture pendant une minute, tâche distractrice puis rappel libre pendant deux minutes.",
  "Décrire les distributions et estimer la différence des moyennes entre groupes. Définir à l’avance le traitement des interruptions.",
  "Exemple à compléter. Examiner le consentement, le volume sonore, le retrait, les autorisations et la durée de conservation."
];
const key="noesis-psy-v1";
const names=["citation","doi","method","finding","limit"];
const validDOI=s=>s===""||/^10\.\d{4,9}\/\S+$/i.test(s);
function valid(s){
  const text=x=>typeof x==="string";
  return s?.version===1 && Array.isArray(s.plan)&&s.plan.length===8&&s.plan.every(text)
    && Array.isArray(s.books)&&s.books.every(r=>names.every(k=>text(r?.[k]))&&r.citation.trim()&&validDOI(r.doi));
}
let state={version:1,plan:labels.map(()=>""),books:[]},writable=true;
try{
  const raw=localStorage.getItem(key);
  if(raw){
    const value=JSON.parse(raw);
    if(!valid(value))throw Error();
    state=value;
  }
  $("storage").textContent="Stockage local · Sans compte";
}catch{
  writable=false;
  $("storage").textContent="Stockage indisponible. Sauvegarde manuelle requise.";
}
function save(){
  try{
    if(!writable)throw Error();
    localStorage.setItem(key,JSON.stringify(state));
    $("storage").textContent="Enregistré dans ce navigateur";
  }catch{$("storage").textContent="Échec du stockage. Exporte une sauvegarde."}
}
function progress(){
  const n=state.plan.filter(v=>v.trim()).length;
  $("progress").textContent=n+" / 8 rubriques remplies";
  $("done").value=n;
}
function plan(){
  $("fields").replaceChildren();
  labels.forEach((title,i)=>{
    const label=make("label",title),field=make("textarea","");
    field.value=state.plan[i];
    field.oninput=()=>{state.plan[i]=field.value;progress();save()};
    label.append(field);
    $("fields").append(label);
  });
  progress();
}
$("template").onclick=()=>{
  if(state.plan.some(Boolean)&&!confirm("Remplacer le protocole actuel par l’exemple ?"))return;
  state.plan=demo.slice();
  plan();
  save();
};
$("exportPlan").onclick=()=>download("protocole.md",labels.map((l,i)=>"## "+l+"\n\n"+state.plan[i]).join("\n\n"));
let editing=-1;
const form=$("reader");
function books(){
  const query=$("search").value.trim().toLowerCase();
  $("books").replaceChildren();
  state.books.forEach((r,i)=>{
    if(!names.some(k=>r[k].toLowerCase().includes(query)))return;
    const card=make("article","");
    card.append(make("b",r.citation));
    if(r.doi){
      const link=make("a",r.doi);
      link.href="https://doi.org/"+r.doi.split("/").map(encodeURIComponent).join("/");
      link.target="_blank";
      link.rel="noreferrer";
      card.append(make("br",""),link);
    }
    ["Méthode","Résultats","Limites"].forEach((title,j)=>{
      const value=r[names[j+2]];
      if(value)card.append(make("p",title+" — "+value));
    });
    const edit=make("button","Modifier"),remove=make("button","Supprimer");
    edit.onclick=()=>{
      if(dirty()&&!confirm("Abandonner la saisie en cours ?"))return;
      editing=i;
      $("formTitle").textContent="Modifier la fiche";
      for(const field of names)form.elements[field].value=r[field];
      form.elements.citation.focus();
    };
    remove.disabled=editing!==-1;
    remove.onclick=()=>{
      if(editing!==-1)return alert("Termine la modification avant de supprimer une fiche.");
      if(confirm("Supprimer cette fiche ?")){state.books.splice(i,1);save();books()}
    };
    card.append(edit," ",remove);
    $("books").append(card);
  });
  if(!$("books").children.length)$("books").append(make("p",query?"Aucun résultat.":"Ajoute ton premier article pour commencer la revue de littérature."));
}
const dirty=()=>names.some(field=>form.elements[field].value!==(state.books[editing]?.[field]||""));
form.onreset=()=>{editing=-1;$("formTitle").textContent="Nouvelle fiche";books()};
form.onsubmit=e=>{
  e.preventDefault();
  const r=Object.fromEntries(names.map(k=>[k,form.elements[k].value.trim()]));
  r.doi=r.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i,"");
  if(!r.citation)return alert("Renseigne la référence.");
  if(!validDOI(r.doi))return alert("Vérifie le DOI ou laisse ce champ vide.");
  if(editing<0)state.books.unshift(r);
  else state.books[editing]=r;
  $("search").value="";
  form.reset();
  save();
};
$("search").oninput=books;
$("exportRefs").onclick=()=>download("lectures.txt",state.books.map(r=>[r.citation,r.doi,"Méthode — "+r.method,"Résultats — "+r.finding,"Limites — "+r.limit].join("\n")).join("\n\n"));
$("data").onclick=()=>{if(deck.length)stop();$("feedback").textContent=dirty()?"La fiche en cours de saisie est exclue de la sauvegarde.":"";$("dialog").showModal()};
$("backup").onclick=()=>download("sauvegarde.json",JSON.stringify(state,null,2));
$("restore").onclick=()=>$("json").click();
$("json").onchange=async e=>{
  const file=e.target.files[0];
  e.target.value="";
  if(!file)return;
  try{
    const s=JSON.parse(await file.text());
    if(!valid(s))throw Error();
    if(!confirm("Remplacer le protocole et toutes les fiches, y compris la saisie en cours ?"))return;
    state=s;
    writable=true;
    save();
    plan();
    $("search").value="";
    form.reset();
    $("feedback").textContent="Copie restaurée. Vérifie l’état du stockage en bas de page.";
  }catch{$("feedback").textContent="Fichier incompatible. Vérifie le format de la sauvegarde."}
};
plan();
books();
show(0);
