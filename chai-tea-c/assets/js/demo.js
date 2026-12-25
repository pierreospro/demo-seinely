(function(){
var D=document,$=function(i){return D.getElementById(i)},K='chai-tea-c',CT=window.CT||[];
D.documentElement.classList.add('js');
function load(){try{var s=JSON.parse(localStorage.getItem(K))||{};return{o:s.o||[],x:s.x||[]}}catch(e){return{o:[],x:[]}}}
function save(s){try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}}
function fam(f){return CT.find(function(a){return a.id===f})||CT[0]}
function el(t,x,c){var e=D.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e}
var mb=D.querySelector('.mb'),nav=$('nav');
mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded',false);mb.focus()}});

/* accueil : la page change de boisson */
var pb=D.querySelectorAll('.par button');
pb.forEach(function(b){b.addEventListener('click',function(){
 var F=fam(b.dataset.f),p=F.items.find(function(i){return i.id===b.dataset.p});
 pb.forEach(function(q){q.setAttribute('aria-pressed',q===b)});
 D.body.style.setProperty('--liq',p.c);
 $('hn').textContent=F.n+', '+p.n.toLowerCase();$('hm').textContent=F.ml+' ml, de haut en bas';
 $('hl').replaceChildren.apply($('hl'),p.i.map(function(t){return el('li',t)}));
 $('hgo').href='composer.html?f='+F.id+'&p='+p.id;
 D.querySelectorAll('.perles use').forEach(function(u){u.style.translate=(Math.random()*22-11)+'px '+(-Math.random()*16)+'px'});
})});

/* carte : parfums épuisés */
function carte(){var x=load().x;D.querySelectorAll('[data-k]').forEach(function(l){var o=x.indexOf(l.dataset.k.split('/')[1])>-1;l.classList.toggle('out',o);l.querySelector('em').hidden=!o})}

/* composer */
var cf=$('cf'),cur={};
function radios(box,name,list,val,out){box.replaceChildren.apply(box,list.map(function(a){var l=el('label'),i=el('input');i.type='radio';i.name=name;i.value=a.id;i.checked=a.id===val;i.disabled=out.indexOf(a.id)>-1;l.append(i,el('span',a.n));return l}))}
function draw(){
 var F=fam(cur.f),x=load().x,ok=F.items.filter(function(i){return x.indexOf(i.id)<0});
 if(!ok.some(function(i){return i.id===cur.p}))cur.p=ok[0]?ok[0].id:null;
 radios($('of'),'f',CT,F.id,[]);radios($('op'),'p',F.items,cur.p,x);
 var p=F.items.find(function(i){return i.id===cur.p});
 if(!p){$('rn').textContent=F.n+' : tout est épuisé';$('ri').textContent='';return}
 $('rn').textContent=F.n+', '+p.n.toLowerCase();$('ri').textContent=p.i[0]+', '+p.i.slice(1).join(', ').toLowerCase()+'. '+F.ml+' ml.';
 $('rp').textContent='Ardoise '+F.a+', Deliveroo '+F.d+'. Prix à confirmer.';
 var c=$('cupbox');c.querySelector('.liq').style.fill=p.c;c.querySelector('.cr').style.display=p.t?'':'none';
 var burst=cf.elements.b.value==='Perles qui éclatent';
 c.querySelectorAll('.pe circle').forEach(function(q){q.setAttribute('fill',burst?'#f58a3c':F.dark?'#2a1710':'#fffdf8')});
}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function jourFr(s){var a=s.split('-');return a[2]+'/'+a[1]+'/'+a[0]}
function txt(o){return o.boisson+', sucre '+o.sucre+' %, '+o.perles.toLowerCase()}
var ST={attente:'En attente de réponse',ok:'Acceptée par la boutique (démo)',non:'Refusée par la boutique (démo)'};
function suivi(){var o=load().o;$('suivi').hidden=!o.length;$('sl').replaceChildren.apply($('sl'),o.map(function(a){var l=el('li');l.append(el('b',ST[a.st]),el('br'),txt(a)+'. Le '+jourFr(a.jour)+' à '+a.heure+'.');return l}))}
if(cf){
 var q=new URLSearchParams(location.search);cur.f=fam(q.get('f')).id;cur.p=q.get('p')||(q.get('f')?null:'taro');
 $('jour').min=iso(new Date());draw();suivi();
 cf.addEventListener('change',function(e){if(e.target.name==='f'||e.target.name==='p'){cur[e.target.name]=e.target.value;var n=e.target.name,v=e.target.value;draw();var r=cf.querySelector('input[name='+n+'][value='+v+']');if(r)r.focus({preventScroll:true})}else if(e.target.name==='b')draw()});
 cf.addEventListener('submit',function(e){e.preventDefault();
  var n=$('nom').value.trim(),j=$('jour').value,h=$('heure').value,m='',bad=null;
  if(!cur.p||load().x.indexOf(cur.p)>-1){m='Ce parfum est épuisé, choisissez-en un autre.';draw()}
  else if(!n){m='Indiquez un prénom pour le retrait.';bad='nom'}
  else if(!j){m='Choisissez un jour.';bad='jour'}
  else if(!h||h<'11:00'||h>'19:45'){m='Choisissez une heure entre 11 h et 19 h 45.';bad='heure'}
  else if(new Date(j+'T'+h)<new Date()){m='Ce moment est déjà passé.';bad='heure'}
  $('err').textContent=m;if(m){if(bad)$(bad).focus();return}
  var F=fam(cur.f),s=load();
  s.o.unshift({id:Date.now(),nom:n,jour:j,heure:h,boisson:F.n+' '+F.items.find(function(i){return i.id===cur.p}).n.toLowerCase(),sucre:cf.elements.s.value,perles:cf.elements.b.value,st:'attente'});
  save(s);suivi();$('suivi').scrollIntoView({block:'center'});
 });
}

/* patron */
function patron(){
 var s=load(),L=$('pl0');$('pv').hidden=!!s.o.length;
 L.replaceChildren.apply(L,s.o.map(function(o){var l=el('li');l.append(el('b',o.nom+', le '+jourFr(o.jour)+' à '+o.heure),el('br'),txt(o));
  if(o.st==='attente'){var d=el('div','','bs');[['Accepter','ok','bt'],['Refuser','non','bt al']].forEach(function(a){var b=el('button',a[0],a[2]);b.type='button';b.addEventListener('click',function(){var t=load();t.o.forEach(function(z){if(z.id===o.id)z.st=a[1]});save(t);patron()});d.append(b)});l.append(d)}
  else l.append(el('br'),el('b',ST[o.st]));return l}));
 var seen={},P=[];CT.forEach(function(F){F.items.forEach(function(i){if(!seen[i.id]){seen[i.id]=1;P.push(i)}})});
 $('ep').replaceChildren.apply($('ep'),P.map(function(i){var b=el('button',i.n);b.type='button';b.setAttribute('aria-pressed',s.x.indexOf(i.id)>-1);b.addEventListener('click',function(){var t=load(),k=t.x.indexOf(i.id);k>-1?t.x.splice(k,1):t.x.push(i.id);save(t);b.setAttribute('aria-pressed',k<0)});return b}));
}
if($('ep')){patron();$('rz').addEventListener('click',function(){save({o:[],x:[]});patron()})}
function sync(){carte();if(cf){draw();suivi()}if($('ep'))patron()}
carte();window.addEventListener('storage',sync);window.addEventListener('pageshow',function(e){if(e.persisted)sync()});

/* wallet */
if($('wb')){var n=3,pp=D.querySelectorAll('.wp'),w=function(){pp.forEach(function(c,i){c.classList.toggle('on',i<n)});$('wn').textContent=n+(n>1?' perles':' perle')+' sur 10';$('wb').textContent=n===10?'Recommencer un gobelet':'Ajouter une perle'};w();$('wb').addEventListener('click',function(){n=n===10?0:n+1;w()})}
})();
