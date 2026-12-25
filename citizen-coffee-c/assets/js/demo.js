/* Démo Citizen Coffee par Seinely : tout reste dans ce navigateur, rien n'est envoyé. */
(function(){
const CLE='citizen-c-demo',$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const J=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
// Horaires publics relevés le 25/12/2026, à confirmer. [ouverture, fermeture] par jour, dimanche en premier.
const H={table:[[11,16],[12,18],[9,18],[9,18],[9,18],[9,18],[9,18]],emporter:[null,[9,16],[9,16],[9,16],[9,16],[9,16],[9,16]]};
const LIEU={table:'Table, 4 rue de l’Écureuil',emporter:'À emporter, 44 rue Ganterie'};
const ST={attente:'En attente de réponse',ok:'Confirmée par le comptoir',non:'Refusée par le comptoir'};
let mem={};
const lire=()=>{let e=mem;try{e=JSON.parse(localStorage.getItem(CLE))||{}}catch(_){}
 return Object.assign({lignes:null,attente:'0',complet:false,dem:[],tampons:3},e)};
const ecrire=e=>{mem=e;try{localStorage.setItem(CLE,JSON.stringify(e))}catch(_){}peindre()};
const modif=f=>{const e=lire();f(e);ecrire(e)};
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
function paris(){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
 const g=t=>+p.find(x=>x.type===t).value;return{d:new Date(Date.UTC(g('year'),g('month')-1,g('day'))),h:g('hour')}}
const FERIES=['01-01','05-01','05-08','07-14','08-15','11-01','11-11','12-25'],ferie=d=>FERIES.includes(d.toISOString().slice(5,10));
const auj=()=>{const d=paris().d,j=d.getUTCDay(),h=H.table[j];return ferie(d)?'Jour férié : horaires à confirmer': J[j]+' : '+h[0]+'\u00a0h – '+h[1]+'\u00a0h, à confirmer'};
function saucoupes(n){let s='';for(let i=0;i<10;i++){const y=196-i*17,p=i<n;s+='<g fill="'+(p?'#fbfdfb':'none')+'" stroke="#17201d" stroke-width="2"'+(p?'':' stroke-dasharray="4 5" opacity=".55"')+'><path d="M60 '+y+'h200l-16 11H76z"/></g>'}
 return s+(n>=10?'<path d="M118 -6h84c0 34-14 48-42 48s-42-14-42-48z" fill="#17201d"/><path d="M200 4c24-4 26 24-6 24" fill="none" stroke="#17201d" stroke-width="7"/>':'')}
function peindre(){const e=lire();
 $$('[data-auj]').forEach(n=>n.textContent=auj());
 $$('[data-attente]').forEach(n=>{n.hidden=e.attente==='0';n.textContent='Attente annoncée : environ '+e.attente+' min (essai)'});
 $$('[data-complet]').forEach(n=>n.hidden=!e.complet);
 $$('[data-motjour]').forEach(n=>{n.replaceChildren();const l=(e.lignes||[]).filter(Boolean);(l.length?l:n.dataset.motjour.split('|')).forEach(x=>n.append(el('p','',x)))});
 $$('[data-essai]').forEach(n=>n.hidden=!(e.lignes||[]).some(Boolean));
 const p=$('#pile');if(p){p.innerHTML=saucoupes(e.tampons);$('#compte').textContent=e.tampons>=10?'10 sur 10 : un café offert (exemple)':e.tampons+' soucoupe'+(e.tampons>1?'s':'')+' sur 10';$('#plus').disabled=e.tampons>=10}
 const s=$('#suivi');if(s){s.replaceChildren();e.dem.slice().reverse().forEach(d=>{const b=el('div','dem');b.append(el('p','',d.nom+', '+d.quoi),el('p','st',ST[d.st]));s.append(b)});$('#suivi-t').hidden=!e.dem.length}
 const l=$('#demandes');if(l){l.replaceChildren();if(!e.dem.length){const v=el('p','vide','Aucune demande. Faites-en une depuis la page '),a=el('a','','Tablée');a.href='tablee.html';v.append(a,'.');l.append(v)}
  e.dem.slice().reverse().forEach(d=>{const b=el('div','dem');b.append(el('p','',d.nom+', '+d.quoi),el('p','st',ST[d.st]));
   if(d.st==='attente')[['ok','Confirmer','bt'],['non','Refuser','bt sec']].forEach(([v,t,c])=>{const k=el('button',c,t);k.type='button';k.setAttribute('aria-label',t+' la demande de '+d.nom);k.onclick=()=>{modif(x=>{x.dem.find(y=>y.id===d.id).st=v});$('#dit').textContent='Demande de '+d.nom+' : '+ST[v].toLowerCase()+'.'};b.append(k)});l.append(b)})}
 if($('#jours'))creneaux();
}
const val=n=>($('input[name='+n+']:checked')||{}).value;
function radios(box,nom,items){const avant=val(nom);box.replaceChildren();items.forEach(([v,t,off])=>{const l=el('label'),i=el('input');i.type='radio';i.name=nom;i.value=v;i.disabled=!!off;i.checked=v===avant&&!off;l.append(i,el('span','',t));box.append(l)});
 if(!val(nom)){const p=$('input:not(:disabled)',box);if(p)p.checked=true}}
function creneaux(){const m=val('mode')||'table',e=lire(),n=paris(),js=[];
 for(let i=0;i<11&&js.length<7;i++){const d=new Date(n.d.getTime()+i*864e5),w=d.getUTCDay(),h=H[m][w];if(!h||ferie(d)||(i===0&&n.h>=h[1]-1))continue;
  const c=m==='table'&&w===0&&e.complet;js.push([d.toISOString().slice(0,10),(i===0?'aujourd’hui':J[w]+' '+d.getUTCDate())+(c?' : complet':''),c])}
 radios($('#jours'),'jour',js);heures();$('#bloc-conv').hidden=m!=='table'}
function heures(){const m=val('mode')||'table',j=val('jour');if(!j)return;const n=paris(),d=new Date(j+'T00:00:00Z'),h=H[m][d.getUTCDay()],r=[];
 for(let x=h[0];x<h[1];x++)if(d.getTime()!==n.d.getTime()||x>n.h)r.push([x+'\u00a0h',x+'\u00a0h']);radios($('#heures'),'heure',r)}
const f=$('#tablee');if(f){f.addEventListener('change',e=>{if(e.target.name==='mode')creneaux();if(e.target.name==='jour')heures()});
 f.addEventListener('submit',e=>{e.preventDefault();const nom=$('#nom').value.trim();if(!nom){$('#err').textContent='Indiquez un prénom pour envoyer la demande d’essai.';$('#nom').focus();return}
  $('#err').textContent='';const m=val('mode'),d=new Date(val('jour')+'T00:00:00Z'),q=LIEU[m]+', '+J[d.getUTCDay()]+' '+d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'})+' à '+val('heure')+(m==='table'?', '+$('#conv').value:'');
  modif(x=>{x.dem.push({id:Date.now(),nom:nom.slice(0,30),quoi:q,st:'attente'});x.dem=x.dem.slice(-6)});$('#suivi-t').focus()})}
const ed=$('#editeur');if(ed){const e=lire(),ch=$$('input[type=text]',ed);ch.forEach((c,i)=>{c.value=(e.lignes||[])[i]||'';c.oninput=()=>modif(x=>{x.lignes=ch.map(y=>y.value.trim())})});
 const w=$('input[name=attente][value="'+e.attente+'"]');if(w)w.checked=true;$$('input[name=attente]').forEach(r=>r.onchange=()=>modif(x=>{x.attente=r.value}));
 const c=$('#complet');c.checked=e.complet;c.onchange=()=>modif(x=>{x.complet=c.checked});
 $('#raz').onclick=()=>{try{localStorage.removeItem(CLE)}catch(_){}mem={};ch.forEach(x=>x.value='');c.checked=false;$('input[name=attente][value="0"]').checked=true;peindre();$('#dit').textContent='La démonstration est remise à zéro.'}}
if($('#plus')){$('#plus').onclick=()=>modif(e=>{e.tampons=Math.min(10,e.tampons+1)});$('#zero').onclick=()=>modif(e=>{e.tampons=0})}
const m=$('.menu');if(m)m.onclick=()=>{const o=$('#nav').classList.toggle('ouvert');m.setAttribute('aria-expanded',o)};
$$('.sem b').forEach(b=>{if(+b.dataset.j===paris().d.getUTCDay())b.classList.add('on')});
addEventListener('storage',e=>{if(e.key===CLE||e.key===null)peindre()});peindre();
})();
