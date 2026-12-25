(function(){
var D=document,$=function(i){return D.getElementById(i)},K='first-liberty-c',FL=window.FL;
D.documentElement.classList.add('js');
function load(){var s={};try{s=JSON.parse(localStorage.getItem(K))||{}}catch(e){}return{o:s.o||[],t:s.t||[],x:s.x||[],p:Object.assign({},FL.p,s.p)}}
function save(s){try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}}
function eu(v){return v.toFixed(2).replace('.',',')+'\u00a0€'}
function el(t,x,c){var e=D.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e}
function fill(b,l){b.replaceChildren.apply(b,l)}
/* menu */
var mb=D.querySelector('.mb'),nav=$('nav');
mb.addEventListener('click',function(){mb.setAttribute('aria-expanded',nav.classList.toggle('open'))});
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}});
/* prix et plats retirés, sur toutes les pages */
function ardoise(){var s=load();D.querySelectorAll('[data-p]').forEach(function(b){b.textContent=eu(s.p[b.dataset.p])});
 D.querySelectorAll('[data-k]').forEach(function(l){var o=s.x.indexOf(l.dataset.k)>-1;l.classList.toggle('out',o);l.querySelector('em').hidden=!o})}
/* heure de Rouen */
function paris(){var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(a){p[a.type]=a.value});return{d:p.year+'-'+p.month+'-'+p.day,h:p.hour+':'+p.minute}}
function dow(d){return new Date(d+'T12:00:00Z').getUTCDay()}
function fr(d){return d.split('-').reverse().join('/')}
/* accueil */
var tb=D.querySelectorAll('.tabs button');
function moment(m,anim){tb.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m)});D.querySelectorAll('.mo').forEach(function(p){p.hidden=p.dataset.m!==m;p.classList.toggle('go',anim&&!p.hidden)})}
if(tb.length){var h=+paris().h.slice(0,2);moment(h>=5&&h<11?'matin':h>=15&&h<18?'gouter':h>=18&&h<20?'soir':'midi',true);tb.forEach(function(b){b.addEventListener('click',function(){moment(b.dataset.m,true)})});
 var j=D.querySelector('.hor tr[data-j="'+dow(paris().d)+'"]');if(j)j.className='now'}
/* choix */
function choix(box,type,name,list,cur){fill(box,list.map(function(a){var l=el('label'),i=el('input'),s=el('span',a.n);i.type=type;i.name=name;i.value=a.id;i.checked=a.id===cur;i.disabled=!!a.off;if(a.d)s.append(el('small',a.d));l.append(i,s);return l}))}
function quand(j,h,a,b){var n=paris();if(!j)return['Choisissez un jour.',0];if(dow(j)===0)return['Le café est fermé le dimanche. Choisissez un autre jour.',0];if(j<n.d)return['Ce jour est déjà passé.',0];
 if(!h||h<a||h>b)return['Choisissez une heure entre '+a.replace(':',' h ')+' et '+b.replace(':',' h ')+'.',1];if(j===n.d&&h<=n.h)return['Cette heure est déjà passée.',1];return null}
var ST={attente:'En attente de réponse',ok:'Acceptée (démo)',non:'Refusée (démo)'};
function lib(o){return o.l?o.l.map(function(a){return a.n}).join(' + ')+', '+eu(o.tot):o.nb+(o.nb>1?' personnes ':' personne ')+o.ou+(o.mot?', « '+o.mot+' »':'')}
function qd(o){return fr(o.j)+' à '+o.h.replace(':',' h ')}
function suivi(k,a,b){var l=load()[k];if(!$(a))return;$(a).hidden=!l.length;fill($(b),l.map(function(o){var i=el('li');i.append(el('b',ST[o.st]),el('br'),lib(o)+'. Le '+qd(o)+'.');return i}))}
/* commander */
var cf=$('cf'),T=[],c={f:'bagel',i:'cheddar',m:'menu'};
function F(){return FL.fam.find(function(f){return f.id===c.f})}
function cmd(){var f=F(),s=load(),L=f.items.map(function(i){return{id:i.id,n:i.n,d:i.d,off:s.x.indexOf(i.id)>-1}}),ok=L.filter(function(i){return!i.off});
 if(!ok.some(function(i){return i.id===c.i}))c.i=ok[0]?ok[0].id:null;
 choix($('of'),'radio','f',FL.fam,c.f);choix($('oi'),'radio','i',L,c.i);
 var it=f.items.find(function(i){return i.id===c.i});
 $('fs').hidden=!f.sup.length;choix($('os'),'checkbox','s',f.sup.map(function(a){return{id:a[0],n:a[0]+' +'+eu(a[1])}}));
 choix($('om'),'radio','m',[{id:'seul',n:'Seul, '+eu(it?s.p[it.p]:0)},{id:'menu',n:'En menu, '+eu(s.p[f.m])}],c.m);$('mx').hidden=c.m!=='menu';$('la').hidden=!f.acc}
function tick(){fill($('tl'),T.map(function(a,k){var l=el('li'),b=el('button','Retirer');b.type='button';b.setAttribute('aria-label','Retirer '+a.n);b.onclick=function(){T.splice(k,1);tick();$('tt').tabIndex=-1;$('tt').focus()};l.append(el('b',a.n),el('b',eu(a.v)),el('small',a.d),b);return l}));$('tv').hidden=!!T.length;$('to').textContent=eu(T.reduce(function(s,a){return s+a.v},0))}
if(cf){cmd();$('jour').min=paris().d;suivi('o','suivi','sl');
 cf.addEventListener('change',function(e){var n=e.target.name,v=e.target.value;if(n!=='f'&&n!=='i'&&n!=='m')return;
  var sup=n==='f'?[]:[].filter.call(cf.querySelectorAll('[name=s]:checked'),Boolean).map(function(i){return i.value});
  c[n]=v;cmd();cf.querySelectorAll('[name=s]').forEach(function(i){i.checked=sup.indexOf(i.value)>-1});
  cf.querySelector('[name='+n+'][value="'+v+'"]').focus({preventScroll:true})});
 cf.addEventListener('submit',function(e){e.preventDefault();var f=F(),s=load(),it=f.items.find(function(i){return i.id===c.i});if(!it||s.x.indexOf(it.id)>-1){cmd();return}
  var v=c.m==='menu'?s.p[f.m]:s.p[it.p],d=[];cf.querySelectorAll('[name=s]:checked').forEach(function(i){d.push('supplément '+i.value.toLowerCase());v+=f.sup.find(function(a){return a[0]===i.value})[1]});
  if(c.m==='menu'){if(f.acc)d.push($('sa').value.toLowerCase());d.push($('sb').value,$('sd').value.toLowerCase())}
  T.push({id:it.id,n:(c.m==='menu'?'Menu ':'')+(c.m==='menu'?f.n.toLowerCase():f.n)+' '+it.n,v:v,d:d.join(', ')});$('err').textContent='';tick()});
 $('rf').addEventListener('submit',function(e){e.preventDefault();var n=$('nom').value.trim(),j=$('jour').value,h=$('heure').value,q,m='',b,s=load(),r=T.find(function(a){return s.x.indexOf(a.id)>-1});
  if(!T.length)m='Le ticket est vide. Ajoutez un plat.';else if(r)m=r.n+' n’est plus disponible aujourd’hui. Retirez-le du ticket.';else if(!n){m='Indiquez un prénom.';b='nom'}else if(q=quand(j,h,'11:00','14:30')){m=q[0];b=q[1]?'heure':'jour'}
  $('err').textContent=m;if(m){if(b)$(b).focus();return}
  s.o.unshift({id:Date.now(),nom:n,j:j,h:h,l:T,tot:T.reduce(function(x,a){return x+a.v},0),st:'attente'});save(s);T=[];tick();suivi('o','suivi','sl');$('suivi').scrollIntoView({block:'center'})})}
/* table */
var tf=$('tf');
if(tf){$('tj').min=paris().d;suivi('t','tsuivi','tsl');tf.addEventListener('submit',function(e){e.preventDefault();var n=$('tn').value.trim(),j=$('tj').value,h=$('th').value,p=+$('tp').value,q,m='',b;
 if(!n){m='Indiquez un prénom.';b='tn'}else if(q=quand(j,h,'07:00',j&&dow(j)===1?'17:30':'18:00')){m=q[0];b=q[1]?'th':'tj'}else if(!(p>=1&&p<=20&&p%1===0)){m='Indiquez un nombre entre 1 et 20.';b='tp'}
 $('ter').textContent=m;if(m){$(b).focus();return}
 var s=load();s.t.unshift({id:Date.now(),nom:n,j:j,h:h,nb:p,ou:tf.elements.ou.value==='peu importe'?'en terrasse ou en salle':tf.elements.ou.value,mot:$('tw').value.trim(),st:'attente'});save(s);suivi('t','tsuivi','tsl');$('tsuivi').scrollIntoView({block:'center'})})}
/* wallet */
var wb=$('wb');
if(wb){var n=4,dr=function(){[].forEach.call($('bulbs').children,function(b,i){b.setAttribute('class',i<n?'on':'')});$('wc').textContent=n===10?'10 sur 10 : le prochain bagel est offert':n+(n>1?' bagels':' bagel')+' sur 10';wb.textContent=n===10?'Utiliser le bagel offert':'Un bagel de plus'};wb.onclick=function(){n=n===10?0:n+1;dr()};$('wr').onclick=function(){n=4;dr()}}
/* patron */
function liste(k,box){var l=load()[k];fill($(box),l.length?l.map(function(o){var i=el('li');i.append(el('b',o.nom+', '+qd(o)),el('br'),lib(o)+'.');
  if(o.st==='attente'){var p=el('p','','cta');[['ok','Accepter','bt'],['non','Refuser','bl']].forEach(function(a){var b=el('button',a[1],a[2]);b.type='button';b.setAttribute('aria-label',a[1]+' la demande de '+o.nom);b.onclick=function(){var s=load();s[k].forEach(function(x){if(x.id===o.id)x.st=a[0]});save(s);liste(k,box)};p.append(b)});i.append(p)}else i.append(el('br'),el('em',ST[o.st]));return i}):[el('li',k==='o'?'Aucune commande. Envoyez-en une depuis la page Commander.':'Aucune demande. Envoyez-en une depuis la page Table.')])}
function champs(){var p=load().p;fill($('pl'),Object.keys(FL.pn).map(function(k){var l=el('label',FL.pn[k]),i=el('input');i.name=k;i.inputMode='decimal';i.value=p[k].toFixed(2).replace('.',',');l.append(i);return l}))}
function retires(){var x=load().x;fill($('px'),FL.fam[0].items.map(function(a){var b=el('button',a.n);b.type='button';b.setAttribute('aria-pressed',x.indexOf(a.id)>-1);b.onclick=function(){var s=load(),k=s.x.indexOf(a.id);k<0?s.x.push(a.id):s.x.splice(k,1);save(s);b.setAttribute('aria-pressed',k<0)};return b}))}
if($('pf')){champs();retires();liste('o','po');liste('t','pt');
 $('pf').addEventListener('submit',function(e){e.preventDefault();var s=load(),n=0,bad=null;$('pok').textContent='';$('pl').querySelectorAll('input').forEach(function(i){var t=i.value.trim().replace('€','').trim().replace(',','.'),v=+t;if(!/^\d{1,2}(\.\d{1,2})?$/.test(t)||v<=0){bad=bad||i;return}if(s.p[i.name]!==v){s.p[i.name]=v;n++}});
  $('per').textContent=bad?'Écrivez un prix comme 9,50.':'';if(bad){bad.focus();return}save(s);champs();$('pok').textContent=n?(n>1?n+' prix changés':'1 prix changé')+' sur toutes les pages de la démo.':'Aucun prix n’a changé.'});
 $('raz').onclick=function(){try{localStorage.removeItem(K)}catch(e){}champs();retires();liste('o','po');liste('t','pt');$('per').textContent='';$('pok').textContent='La démo est remise à zéro.'}}
ardoise();
window.addEventListener('storage',function(){ardoise();suivi('o','suivi','sl');suivi('t','tsuivi','tsl');if(cf)cmd();if($('pf')){champs();retires();liste('o','po');liste('t','pt')}});
})();
