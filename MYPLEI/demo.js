{
const $=i=>document.getElementById(i);
// Letras y música inventadas para esta demo.
const songs=[
 ['Alma Nueva',[0,5,7,5],96,'Hoy me puse el alma nueva\npara salir a caminar.\n\nLa de ayer quedó doblada\nen el fondo del placard.\n\nAlma nueva, zapatos viejos,\nqué manera de bailar.\n\nSi me ves pasar cantando\nno me vengas a buscar.\n\nQue la noche recién llega\ny no pienso regresar.'],
 ['Canción del Puerto',[0,3,5,7],84,'Suena un barco en la neblina\ny el café se enfría igual.\n\nLas gaviotas desayunan\nlo que el río quiso dar.\n\nPuerto mío, puerto lento,\nguardame un lugar.\n\nQue los hombres se hacen viento\ncuando aprenden a esperar.\n\nY las sogas, en silencio,\nsaben todo de soltar.'],
 ['Luna de Abril',[0,8,3,10],88,'Bajo la luna de abril\ncamino sin apuro,\nlas calles cantan bajito\ny el viento me cuenta un secreto.\n\nAy, luna, luna de abril,\nquedate un rato más,\nque esta noche la ciudad\nno se quiere dormir.\n\nLas luces del puerto tiemblan,\nlos barcos vuelven despacio,\ny yo guardo en el bolsillo\nla tarde que nos quedó.\n\nAy, luna, luna de abril,\nquedate un rato más.'],
 ['Noche de Feria',[0,7,9,5],112,'Se encendieron las guirnaldas\ny la vuelta al mundo echó a girar.\n\nVos traías un pochoclo\ny yo, ganas de bailar.\n\nNoche de feria, noche de feria,\nque no apaguen la ciudad.\n\nUna ficha para el cielo\ny otra ficha para volver.\n\nSi se corta la corriente\nte lo canto otra vez.'],
 ['Tarde de Domingo',[0,9,5,7],76,'Tarde de domingo,\nla radio en el balcón.\n\nMi vieja riega plantas\ny desafina el sol.\n\nNo hay apuro en esta mesa,\nqueda pan y queda amor.\n\nQue el lunes toque el timbre:\nno le abrimos, no, señor.\n\nTarde de domingo,\ndame un rato más de sol.'],
 ['Viento Norte',[0,10,8,7],104,'Viento norte, viento norte,\nno me empujes el portón.\n\nQue adentro duermen los sueños\ny afuera ladra el calor.\n\nVengo de tierra colorada,\nllevo el polvo en la canción.\n\nViento norte, si me llevás,\ndejame en el corazón.\n\nY si no sabés la calle\npreguntale al acordeón.']];
let cur=2,auto=false,speed=8,size=1,last=0,pos=0,held=0;
const ly=$('ly'),ls=$('ls'),wv=$('wv');
wv.innerHTML=Array.from({length:64},(_,i)=>`<i style="height:${18+72*Math.abs(Math.sin(i*1.7)*.5+Math.sin(i*.6)*.5)}%"></i>`).join('');
ls.innerHTML=songs.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('');
const bars=[...wv.children];
const paint=()=>{const on=auto;$('tp').setAttribute('aria-pressed',on);$('tp').setAttribute('aria-label',on?'Frenar la letra':'Bajar la letra sola');
 $('pp').setAttribute('aria-pressed',!!deck);$('pp').setAttribute('aria-label',deck?'Pausar la canción':'Reproducir la canción');
 $('sp').value=speed;ly.style.setProperty('--z',size);[...ls.children].forEach((b,i)=>b.setAttribute('aria-current',i===cur))};
const lit=()=>{const m=ly.scrollTop+ly.clientHeight*.36;let best=null,d=1e9;for(const p of ly.children){const e=Math.abs(p.offsetTop+p.offsetHeight/2-m);if(e<d){d=e;best=p}}for(const p of ly.children)p.classList.toggle('on',p===best)};
const show=()=>{$('t').textContent=songs[cur][0];ly.replaceChildren(...songs[cur][3].split('\n').map(l=>{const p=document.createElement('p');p.textContent=l||'\u00a0';return p}));ly.scrollTop=pos=0;lit()};
const tick=n=>{const dt=Math.min(.1,(n-last)/1000);last=n;
 if(auto&&n>held){const h=ly.children[0].offsetHeight;pos+=speed*2/60*h*dt;ly.scrollTop=pos;if(pos>=ly.scrollHeight-ly.clientHeight-1){auto=false;paint()}}
 if(deck){const k=((ctx.currentTime-deck.t0)/60%1)*bars.length;bars.forEach((b,i)=>b.classList.toggle('on',i<k))}
 requestAnimationFrame(tick)};
ly.addEventListener('scroll',lit,{passive:true});
const hold=()=>{held=performance.now()+900;setTimeout(()=>pos=ly.scrollTop,880)};
['wheel','touchmove','keydown'].forEach(e=>ly.addEventListener(e,hold,{passive:true}));
// Sonido: un arpegio sintetizado por tema, con cambio sin silencio.
let ctx,deck=null;
const note=(o,f,t,d,v,w)=>{const a=ctx.createOscillator(),g=ctx.createGain();a.type=w;a.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);a.connect(g).connect(o);a.start(t);a.stop(t+d+.05)};
const start=i=>{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
 const out=ctx.createGain(),lp=ctx.createBiquadFilter();lp.frequency.value=2400;out.connect(lp).connect(ctx.destination);
 out.gain.setValueAtTime(0,ctx.currentTime);out.gain.linearRampToValueAtTime(.5,ctx.currentTime+.05);
 const s=songs[i],b=60/s[2]/2,root=196*2**((i*2%7)/12),d={out,t0:ctx.currentTime,n:0};let next=ctx.currentTime+.03;
 const run=()=>{while(next<ctx.currentTime+.3){const c=s[1][(d.n>>3)%4],minor=s[1][1]===8||s[1][1]===3||s[1][1]===10,ar=[0,7,12,minor&&!c?15:16,19,12,7,12][d.n%8],f=k=>root*2**(k/12);
  note(out,f(c+(ar===16&&c&&minor?12:ar)),next,.5,.16,'triangle');if(d.n%8===0)note(out,f(c-12),next,b*7,.3,'sine');if(d.n%4===2)note(out,f(c+24),next,.12,.03,'square');next+=b;d.n++}};
 run();d.id=setInterval(run,90);return d};
const stop=(d,s)=>{if(!d)return;clearInterval(d.id);const t=ctx.currentTime;d.out.gain.cancelScheduledValues(t);d.out.gain.setValueAtTime(d.out.gain.value,t);d.out.gain.linearRampToValueAtTime(0,t+s);setTimeout(()=>d.out.disconnect(),s*1000+80)};
const pick=i=>{cur=(i+songs.length)%songs.length;auto=false;if(deck){const old=deck;deck=start(cur);stop(old,.12)}show();paint()};
$('tp').onclick=()=>{auto=!auto;pos=ly.scrollTop;if(auto&&pos>=ly.scrollHeight-ly.clientHeight-2)pos=ly.scrollTop=0;paint()};
$('sl').onclick=()=>{speed=Math.max(1,speed-1);paint()};$('fa').onclick=()=>{speed=Math.min(30,speed+1);paint()};
$('sm').onclick=()=>{size=Math.max(.7,size-.1);paint();lit()};$('bg').onclick=()=>{size=Math.min(1.6,size+.1);paint();lit()};
$('pp').onclick=()=>{if(deck){stop(deck,.08);deck=null;auto=false}else deck=start(cur);paint()};
$('pv').onclick=()=>pick(cur-1);$('nx').onclick=()=>pick(cur+1);
ls.onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&deck)$('pp').click()});
show();auto=!matchMedia('(prefers-reduced-motion:reduce)').matches;paint();
requestAnimationFrame(n=>{last=n;held=n+1200;tick(n)});
}
