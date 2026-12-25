(function(){var $=Demo.$,v=$("#pain");if(!v)return;var g=$("#coupes"),NS="http://www.w3.org/2000/svg",c=null,pts=[],n=0,dit=$("#dit"),four=$("#four"),A=[[230,215,300,95],[370,232,440,82],[510,232,580,82],[650,215,720,98]];
function pt(e){var m=v.getScreenCTM().inverse(),p=v.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m)}
function coupe(d){var a=document.createElementNS(NS,"path"),z=document.createElementNS(NS,"path");a.setAttribute("class","a");z.setAttribute("class","z");a.setAttribute("d",d);z.setAttribute("d",d);g.appendChild(a);g.appendChild(z);return [a,z]}
function neuf(){g.textContent="";n=0;v.classList.remove("cuit");four.disabled=false;dit.textContent=""}
function trait(){if(v.classList.contains("cuit"))neuf();var q=A[n%4],k=n>3?35:0;coupe("M"+(q[0]+k)+" "+q[1]+"Q"+(q[0]+20+k)+" "+(q[1]-80)+" "+(q[2]+k)+" "+q[3]);n++}
v.addEventListener("pointerdown",function(e){if(!e.target.closest(".p1,.p2"))return;if(v.classList.contains("cuit"))neuf();v.setPointerCapture(e.pointerId);var p=pt(e);pts=[p];c=coupe("M"+p.x+" "+p.y)});
v.addEventListener("pointermove",function(e){if(!c)return;var p=pt(e),l=pts[pts.length-1];if(Math.hypot(p.x-l.x,p.y-l.y)<7)return;pts.push(p);var d="M"+pts.map(function(q){return q.x.toFixed(0)+" "+q.y.toFixed(0)}).join("L");c[0].setAttribute("d",d);c[1].setAttribute("d",d)});
function fin(){if(!c)return;if(pts.length<2){c[0].remove();c[1].remove()}else n++;c=null}v.addEventListener("pointerup",fin);v.addEventListener("pointercancel",fin);
$("#aide").addEventListener("click",trait);$("#neuf").addEventListener("click",neuf);
four.addEventListener("click",function(){if(!n){trait();trait();trait()}setTimeout(function(){v.classList.add("cuit")},30);dit.textContent=n===1?"Un seul trait, bien franc. Il sort du four.":"Cuit\u00a0! Personne d\u2019autre n\u2019a le m\u00eame."});
trait();trait();
})();