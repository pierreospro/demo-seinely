
document.querySelectorAll('.year').forEach(e=>e.textContent=new Date().getFullYear());
const b=document.querySelector('.burger'),n=document.querySelector('.main-nav');
if(b){b.addEventListener('click',()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);});}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
const sb=document.getElementById('stamp-btn');
if(sb){let c=4;sb.addEventListener('click',()=>{const st=document.querySelectorAll('.stamp');
 if(c>=10){c=0;st.forEach(s=>s.classList.remove('on'));document.getElementById('stamp-note').textContent='Carte réinitialisée — maquette.';return;}
 st[c].classList.add('on');c++;
 document.getElementById('stamp-note').textContent=c>=10?'10 tampons : récompense débloquée (à définir ensemble). Touchez encore pour réinitialiser.':c+' tampons sur 10 — maquette.';});}
document.querySelectorAll('.phone-row').forEach(r=>r.addEventListener('click',()=>{
 document.getElementById('phone-msg').textContent=r.dataset.msg;}));
const f=document.querySelector('form.demo-form');
if(f){f.addEventListener('submit',e=>{e.preventDefault();const m=document.getElementById('form-msg');
 m.style.display='block';m.textContent=f.dataset.msg;f.reset();});}
