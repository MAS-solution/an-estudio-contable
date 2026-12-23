{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nav=$('.nav'),menu=$('.menu'),sub=$('.sub button');
const ver=(b,v)=>b.setAttribute('aria-expanded',v);
const cerrar=()=>{nav.classList.remove('abierto');document.body.style.overflow='';ver(menu,false);ver(sub,false)};
menu.onclick=()=>{const a=nav.classList.toggle('abierto');ver(menu,a);document.body.style.overflow=a?'hidden':''};
sub.onclick=()=>ver(sub,sub.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!e.target.closest('.sub'))ver(sub,false);if(e.target.closest('.nav a'))cerrar()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')cerrar()});
matchMedia('(min-width:1001px)').addEventListener('change',cerrar);
const fq=e=>{const b=e.target.closest?.('.faq b');if(!b||b.isContentEditable||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();ver(b,b.getAttribute('aria-expanded')!=='true')};
document.addEventListener('click',fq);document.addEventListener('keydown',fq);
const fl=$('.flota'),fv=()=>fl.classList.toggle('no',scrollY<innerHeight*.7||$$('.vias').some(x=>x.offsetParent));
addEventListener('scroll',fv,{passive:true});addEventListener('hashchange',()=>setTimeout(fv));fv();
['mouseover','focusin'].forEach(t=>document.addEventListener(t,e=>{const l=e.target.closest?.('.indice li[data-s]');if(l)$$('.vitrina img').forEach(i=>i.classList.toggle('ve',i.dataset.s===l.dataset.s))}));
}