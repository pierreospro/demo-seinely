/* Kawa Lab, démonstration : tout reste dans ce navigateur, rien n'est envoyé. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var EN=document.documentElement.lang==='en',t=function(f,e){return EN?e:f};
var CLE='kawa-lab-c',N='\u00a0';
var NOMS={golden:'Golden latte',matcha:'Matcha',cafe:t('Café de spécialité','Speciality coffee'),chai:'Chai latte',douceur:t('Gourmandise maison','House treat')};
var vide=function(){return{dem:[],jour:'',out:{}}},mem=vide();
function lire(){try{mem=Object.assign(vide(),JSON.parse(localStorage.getItem(CLE))||{})}catch(e){}return mem}
function ecrire(d){mem=d;try{localStorage.setItem(CLE,JSON.stringify(d))}catch(e){}}
function el(n,txt,c){var e=document.createElement(n);if(txt!=null)e.textContent=txt;if(c)e.className=c;return e}
function p2(n){return(n<10?'0':'')+n}
function heure(m){var h=Math.floor(m/60),x=m%60;return EN?((h%12)||12)+(x?':'+p2(x):'')+N+(h<12?'am':'pm'):h+N+'h'+(x?N+p2(x):'')}
function paris(){var o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(p){o[p.type]=p.value});return{min:+o.hour*60+ +o.minute,jour:o.year+'-'+o.month+'-'+o.day}}
var OUV=510,FER=1170;

/* menu */
var mb=$('.mb'),nav=$('#nav');
if(mb)mb.addEventListener('click',function(){var on=nav.classList.toggle('on');mb.setAttribute('aria-expanded',on)});

/* verre gradué : le niveau suit l'heure de Rouen */
var l1=$('.l1');
if(l1){
  var boisson='golden';
  var niveau=function(){
    var m=paris().min,ouvert=m>=OUV&&m<FER,a=ouvert?m:OUV;
    var y=Math.min(62+(a-OUV)/(FER-OUV)*278,322),k=boisson==='cafe'?.1:.48;
    l1.style.transform='translateY('+y+'px)';$('.l2').style.transform='translateY('+(y+(372-y)*k)+'px)';
    var e=$('#etat'),r=FER-m,h=Math.floor(r/60);
    e.textContent=ouvert?t('Ouvert, encore ','Open for another ')+(h?h+N+'h'+(r%60?N+p2(r%60):''):r+N+'min'):t('Fermé, on remplit à ','Closed, refilling at ')+heure(OUV);
  };
  var choisir=function(v){boisson=v;document.body.className='p-index b-'+v;$('#quoi').textContent=$('#q-'+v).dataset.q;$('#cta').href='commande.html?b='+v;niveau()};
  $$('.choix input').forEach(function(i){i.addEventListener('change',function(){choisir(i.value)});if(i.checked)choisir(i.value)});
  setInterval(niveau,30000);
}

/* date et créneaux dans les horaires d'ouverture */
function creneaux(f){
  var d=f.elements.date,s=f.elements.heure,n=paris(),der=1155;
  var min=n.jour;if(n.min>der-15){var x=new Date(n.jour+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+1);min=x.toISOString().slice(0,10)}
  d.min=min;if(!d.value)d.value=min;
  function maj(){var av=s.value,now=paris();s.textContent='';for(var m=OUV;m<=der;m+=15){if(d.value===now.jour&&m<now.min+15)continue;var o=el('option',heure(m));o.value=m;s.appendChild(o)}if(av)s.value=av;if(s.selectedIndex<0)s.selectedIndex=0}
  d.addEventListener('change',maj);maj();
}
function valide(f){
  var e=f.elements,err='';
  if(!e.date.value||e.date.value<e.date.min||!e.heure.value)err=t('Choisissez un jour à partir d’aujourd’hui et une heure.','Choose a day from today onwards and a time.');
  else if(e.nom.value.trim().length<2)err=t('Indiquez votre nom.','Enter your name.');
  else if(!/^(\+|00)?[\d\s.()\-]+$/.test(e.tel.value.trim())||e.tel.value.replace(/\D/g,'').length<10)err=t('Indiquez un téléphone à 10 chiffres au moins.','Enter a phone number with at least 10 digits.');
  return err;
}
function quand(d){return new Date(d.date+'T12:00:00Z').toLocaleDateString(EN?'en-GB':'fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})+t(' à ',' at ')+heure(d.heure)}
function resume(d){return d.type==='table'?t('Table pour ','Table for ')+d.pers:Object.keys(d.art).map(function(k){return d.art[k]+' × '+NOMS[k]}).join(', ')}
var ST={attente:t('En attente de confirmation','Waiting for confirmation'),ok:t('Confirmée par la maison','Confirmed by the shop'),non:t('Refusée par la maison','Declined by the shop')};
function suivi(type){
  var z=$('#suivi');if(!z)return;var l=lire().dem.filter(function(d){return d.type===type}),d=l[l.length-1];
  z.textContent='';z.hidden=!d;if(!d)return;
  z.appendChild(el('p',ST[d.st],'st'));z.appendChild(el('p',resume(d)));z.appendChild(el('p',quand(d)));
  z.appendChild(el('p',t('Essai gardé dans ce téléphone. Kawa Lab n’a rien reçu.','Test kept on this phone. Kawa Lab has received nothing.')));
  if(d.st==='attente'){var a=el('a',t('Répondre côté patron','Answer in the owner’s app'),'lien');a.href='patron.html';z.appendChild(a)}
}
function envoyer(f,d){
  d.date=f.elements.date.value;d.heure=+f.elements.heure.value;d.nom=f.elements.nom.value.trim();d.tel=f.elements.tel.value.trim();d.st='attente';
  var m=lire(),der=m.dem[m.dem.length-1];d.id=der?der.id+1:1;m.dem.push(d);ecrire(m);suivi(d.type);var z=$('#suivi');z.focus();z.scrollIntoView({block:'center'});
}

/* commande & retrait */
var fc=$('#f-commande');
if(fc){
  var q={},pre=new URLSearchParams(location.search).get('b'),out=lire().out;
  $$('.pas',fc).forEach(function(l){
    var k=l.dataset.k,o=$('output',l),b=$$('button',l);q[k]=(pre===k&&!out[k])?1:0;
    function maj(){o.textContent=q[k];b[0].disabled=q[k]===0;b[1].disabled=q[k]>=12||!!out[k]}
    if(out[k])$('b',l).appendChild(el('span',t(' (épuisé aujourd’hui)',' (sold out today)')));
    b[0].onclick=function(){q[k]--;maj()};b[1].onclick=function(){q[k]++;maj()};maj();
  });
  creneaux(fc);suivi('commande');
  fc.addEventListener('submit',function(e){e.preventDefault();var art={};Object.keys(q).forEach(function(k){if(q[k])art[k]=q[k]});
    var er=Object.keys(art).length?valide(fc):t('Ajoutez au moins une boisson ou une gourmandise.','Add at least one drink or treat.');
    $('.err',fc).textContent=er;if(!er)envoyer(fc,{type:'commande',art:art,mot:fc.elements.mot.value.trim()})});
}
/* tablée */
var ft=$('#f-table');
if(ft){creneaux(ft);suivi('table');ft.addEventListener('submit',function(e){e.preventDefault();var er=valide(ft);$('.err',ft).textContent=er;if(!er)envoyer(ft,{type:'table',pers:+ft.elements.pers.value})})}

/* carte : ce que le patron a écrit */
if($('.teinte')){var c=lire();$$('.teinte[data-k]').forEach(function(s){s.classList.toggle('out',!!c.out[s.dataset.k])});if(c.jour){$('#jour').textContent=c.jour;$('#jour-n').hidden=false}}

/* fidélité */
var tb=$('.tubes');
if(tb){var n=0,li=$$('li',tb),pl=$('#plus'),dit=$('#dit');pl.addEventListener('click',function(){n=n>=10?0:n+1;li.forEach(function(x,i){x.classList.toggle('on',i<n)});
  dit.textContent=n===10?t('Carte pleine. La récompense, c’est vous qui la choisissez.','Card full. The reward is yours to decide.'):n+t(' sur 10',' out of 10');pl.textContent=n===10?t('Recommencer','Start again'):t('Ajouter un passage','Add a visit')})}

/* côté patron */
var pa=$('#demandes');
if(pa){
  var rendre=function(){
    var m=lire();pa.textContent='';
    if(!m.dem.length){pa.appendChild(el('p',t('Aucune demande pour l’instant. Passez une commande d’essai, elle arrive ici.','No requests yet. Place a test order and it lands here.')));var a=el('a',t('Faire un essai','Try it'),'bt');a.href='commande.html';pa.appendChild(a);return}
    m.dem.slice().reverse().forEach(function(d){
      var b=el('div',null,'dem');b.appendChild(el('p',ST[d.st],'st'));b.appendChild(el('p',resume(d)));b.appendChild(el('p',quand(d)));b.appendChild(el('p',d.nom+', '+d.tel));if(d.mot)b.appendChild(el('p','« '+d.mot+' »'));
      if(d.st==='attente'){var z=el('div',null,'bts');[['ok',t('Confirmer','Confirm'),'bt'],['non',t('Refuser','Decline'),'bt v']].forEach(function(x){var y=el('button',x[1],x[2]);y.type='button';y.onclick=function(){var s=lire();s.dem.forEach(function(r){if(r.id===d.id)r.st=x[0]});ecrire(s);rendre();$('#dit').textContent=ST[x[0]]};z.appendChild(y)});b.appendChild(z)}
      pa.appendChild(b)});
  };rendre();
  var fj=$('#f-jour'),m0=lire();fj.elements.jour.value=m0.jour;
  fj.addEventListener('submit',function(e){e.preventDefault();var m=lire();m.jour=fj.elements.jour.value.trim();ecrire(m);$('#jour-ok').textContent=t('C’est sur la carte.','It’s on the menu.')});
  $$('.bas input').forEach(function(i){i.checked=!!m0.out[i.name];i.addEventListener('change',function(){var m=lire();m.out[i.name]=i.checked;ecrire(m)})});
  $('#raz').addEventListener('click',function(){ecrire(vide());fj.reset();$$('.bas input').forEach(function(i){i.checked=false});$('#jour-ok').textContent='';rendre();$('#raz-ok').textContent=t('Essais effacés.','Tests erased.')});
}
})();
