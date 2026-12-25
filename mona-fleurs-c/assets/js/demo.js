// Mona Fleurs -c : démonstration locale. Aucun envoi réseau, tout reste dans ce navigateur.
(function(){
var K='seinely-mona-fleurs-c',$=function(i){return document.getElementById(i)},mem={};
var F={calla:'calla noir',lisianthus:'lisianthus',tulipe:'tulipe',celosie:'célosie',amaryllis:'amaryllis',rose:'rose Red Naomi'},IDS=Object.keys(F);
function lire(){try{mem=JSON.parse(localStorage.getItem(K))||mem}catch(e){}mem.d=mem.d||[];mem.off=mem.off||{};mem.w=mem.w==null?3:mem.w;mem.mot=mem.mot||'';return mem}
function ecrire(s){mem=s;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}tout()}
function el(t,x,c){var e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e}
function bt(t,c,f){var b=el('button',t,'bt '+c);b.type='button';b.onclick=f;return b}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function date(s){return new Date(s+'T12:00')}
function jour(s){return date(s).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
function heures(s){var fin=s&&date(s).getDay()===0?12:19,r=[];for(var h=9;h<=fin;h++)r.push(h+' h');return r}
var P=[[0,-190],[-62,-172],[62,-172],[-108,-128],[108,-128],[-34,-128],[34,-128],[-72,-88],[72,-88]];
// Bouquet dessiné : liste de fleurs, au plus neuf têtes
function bouquet(z,l){if(!z)return;var h='',t='';P.slice(0,l.length).forEach(function(p,i){h+='<path d="M0 40Q'+p[0]*.3+' '+p[1]*.4+' '+p[0]+' '+p[1]+'" fill="none" stroke="#5f8a62" stroke-width="5"/>';t='<use href="#f-'+l[i]+'" transform="translate('+p[0]+' '+p[1]+') rotate('+p[0]*.22+') scale(1.22)"/>'+t});
z.innerHTML='<svg viewBox="-160 -245 320 345" aria-hidden="true"><path d="M-112 -70L0 60 112 -70 70 -40 0 -62-70 -40Z" fill="#c9a970"/>'+h+t+'<path d="M-112 -70L-22 48-34 92 34 92 22 48 112 -70 0 6Z" fill="#dcc191"/><path d="M0 6L-22 48 22 48Z" fill="#c9a970"/><path d="M-24 44H24V56H-24Z" fill="#b54a23"/></svg>'}
function neuf(l){var r=[];for(var i=0;i<9;i++)r.push(l[i%l.length]);return r}
var m=document.querySelector('.menu'),nav=$('nav');
m.onclick=function(){m.setAttribute('aria-expanded',nav.classList.toggle('ouvert'))};
var f=$('cde');
function choisies(){return [].filter.call(f.querySelectorAll('[name=fl]'),function(c){return c.checked&&!c.disabled}).map(function(c){return c.value})}
function apercu(){var c=choisies();bouquet($('apercu'),neuf(c.length?c:IDS.filter(function(i){return !lire().off[i]}).concat('tulipe')));$('aptxt').textContent=c.length?'Vos envies : '+c.map(function(i){return F[i]}).join(', ')+'.':'Aucune préférence : la saison décide.'}
function creneaux(s,d,garde){var v=garde&&s.value;s.textContent='';heures(d).forEach(function(h){s.append(el('option',h))});if(v&&heures(d).indexOf(v)>=0)s.value=v}
if(f){var t=new Date();t.setDate(t.getDate()+1);f.d.min=iso(t);if(t.getDay()===1)t.setDate(t.getDate()+1);f.d.value=iso(t);creneaux(f.h,f.d.value);
f.d.onchange=function(){creneaux(f.h,f.d.value,true)};
var pre=f.querySelector('[value="'+location.hash.slice(1).replace(/[^a-z]/g,'')+'"]');if(pre)pre.checked=true;
f.addEventListener('change',apercu);
f.onsubmit=function(e){e.preventDefault();var er='',b=+f.b.value;
if(!(b>=1))er='Indiquez votre budget en euros.';
else if(!f.d.value||f.d.value<f.d.min)er='Choisissez un jour à partir de demain.';
else if(date(f.d.value).getDay()===1)er='La boutique n’est pas annoncée ouverte le lundi. Choisissez du mardi au dimanche.';
else if(!f.nom.value.trim())er='Indiquez un prénom pour le retrait.';
$('err').textContent=er;$('err').hidden=!er;if(er)return;
var s=lire();s.d.unshift({id:Date.now(),nom:f.nom.value.trim(),b:b,d:f.d.value,h:f.h.value,o:f.o.value,m:f.m.value.trim(),fl:choisies(),e:'attente'});ecrire(s);f.nom.value='';f.m.value='';$('suivi').scrollIntoView({block:'nearest'})}}
var ET={attente:'En attente de réponse',oui:'Confirmée par la boutique',non:'Refusée par la boutique'};
function fiche(x,patron){var b=el('div','','dem '+x.e);
b.append(el('h3',x.nom+', '+x.b.toLocaleString('fr-FR')+' €'),el('p','Retrait '+jour(x.d)+' à '+x.h+'. '+x.o+'.'),el('p',x.fl.length?'Envies : '+x.fl.map(function(i){return F[i]}).join(', ')+'.':'La saison décide.'));
if(x.m)b.append(el('p','« '+x.m+' »'));
b.append(el('p',x.e==='autre'?'La boutique propose '+x.h2:ET[x.e],'et'));
if(patron&&x.e==='attente'){var r=el('div','','bts'),s=el('select');s.setAttribute('aria-label','Autre heure pour '+x.nom);heures(x.d).forEach(function(h){if(h!==x.h)s.append(el('option',h))});
var maj=function(e){return function(){var q=lire();q.d.forEach(function(y){if(y.id===x.id){y.e=e;if(e==='autre')y.h2=s.value}});ecrire(q)}};
r.append(bt('Confirmer','',maj('oui')),bt('Refuser','v',maj('non')),s,bt('Proposer cette heure','v',maj('autre')));b.append(r)}return b}
function tout(){var s=lire();
[['suivi',false],['demandes',true]].forEach(function(p){var z=$(p[0]);if(!z)return;z.textContent='';if(!s.d.length)z.append(el('p',p[1]?'Aucune demande. Envoyez-en une depuis la page Commander.':'Votre demande d’essai s’affichera ici, avec la réponse de la boutique.'));s.d.forEach(function(x){z.append(fiche(x,p[1]))})});
document.querySelectorAll('[data-f]').forEach(function(l){var o=!!s.off[l.dataset.f];l.classList.toggle('fini',o);var n=l.querySelector('.pause');if(n)n.hidden=!o});
document.querySelectorAll('[data-t]').forEach(function(c){c.checked=!s.off[c.dataset.t]});
document.querySelectorAll('.mot').forEach(function(k){k.hidden=!s.mot;k.textContent=s.mot});
if(f){f.querySelectorAll('[name=fl]').forEach(function(c){c.disabled=!!s.off[c.value]});apercu()}
if($('wn')){bouquet($('wb'),['tulipe','lisianthus','rose','celosie','amaryllis','calla','lisianthus','tulipe'].slice(0,s.w));$('wn').textContent=s.w+' / 8';$('wm').textContent=s.w>=8?'Bouquet complet. La récompense reste à choisir avec la boutique.':s.w?'Un passage, une fleur. Encore '+(8-s.w)+'.':'Le premier passage pose la première fleur.';$('tamp').textContent=s.w>=8?'Recommencer':'Simuler un passage'}}
document.querySelectorAll('[data-t]').forEach(function(c){c.onchange=function(){var s=lire();if(c.checked)delete s.off[c.dataset.t];else s.off[c.dataset.t]=1;ecrire(s)}});
if($('tamp'))$('tamp').onclick=function(){var s=lire();s.w=s.w>=8?0:s.w+1;ecrire(s)};
var c=$('fmot');if(c){c.mot.value=lire().mot;c.onsubmit=function(e){e.preventDefault();var s=lire();s.mot=c.mot.value.trim();ecrire(s);$('motok').textContent=s.mot?'Affiché sur l’ardoise de l’accueil et de la page Bouquets.':'Retiré de l’ardoise.'}}
if($('raz'))$('raz').onclick=function(){mem={};try{localStorage.removeItem(K)}catch(e){}if(c){c.mot.value='';$('motok').textContent=''}tout()};
window.addEventListener('storage',function(e){if(e.key===K||e.key===null){mem={};tout()}});
tout()})();
