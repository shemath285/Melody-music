const $=s=>document.querySelector(s), au=$('#au');
const langs=[
 ['English','english pop'],['Hindi','hindi bollywood'],['Tamil','tamil songs'],['Telugu','telugu songs'],
 ['Malayalam','malayalam songs'],['Kannada','kannada songs'],['Punjabi','punjabi songs'],['Bengali','bengali songs'],
 ['Marathi','marathi songs'],['Urdu','urdu songs'],['Spanish','canciones españolas latin'],['French','chansons françaises'],
 ['German','deutsche lieder'],['Italian','canzoni italiane'],['Portuguese','musica brasileira'],['Korean','k-pop'],
 ['Japanese','j-pop'],['Chinese','mandarin pop'],['Arabic','arabic songs'],['Turkish','türkçe şarkılar'],
 ['Russian','русские песни'],['Indonesian','lagu indonesia'],['Thai','เพลงไทย'],['Swahili','bongo flava'],['Persian','persian music']
];
const grads=[['#ff0080','#ff8c00'],['#00e676','#00b0ff'],['#7c4dff','#ff0080'],['#ffe600','#00e676'],['#00b0ff','#7c4dff'],['#ff8c00','#ffe600']];
let list=[],idx=-1,liked=JSON.parse(localStorage.getItem('rb_liked')||'[]'),shuffle=false,repeat=false,view='home';

$('#chips').innerHTML=langs.map((l,i)=>{const g=grads[i%grads.length];return `<button class="chip" style="background:linear-gradient(90deg,${g[0]},${g[1]})" data-q="${l[1]}" data-n="${l[0]}">${l[0]}</button>`}).join('');
$('#chips').onclick=e=>{const b=e.target.closest('.chip');if(b)load(b.dataset.q,b.dataset.n+' Songs')};
$('#go').onclick=()=>{const v=$('#q').value.trim();if(v)load(v,'Results for "'+v+'"')};
$('#q').onkeydown=e=>{if(e.key==='Enter')$('#go').click()};
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.nav button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  view=b.dataset.v;
  if(view==='home')load('top hits','Trending');
  else if(view==='lib'){$('#title').textContent='Liked Songs';list=liked.slice();render()}
  else localView();
});

async function load(term,title){
  $('#title').textContent=title;$('#grid').innerHTML='<div class="msg">Loading music… 🎶</div>';
  try{
    const r=await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=40&term='+encodeURIComponent(term));
    const d=await r.json();
    list=d.results.filter(x=>x.previewUrl).map(x=>({id:x.trackId,t:x.trackName,a:x.artistName,img:x.artworkUrl100.replace('100x100','300x300'),src:x.previewUrl}));
    render();
  }catch(e){$('#grid').innerHTML='<div class="msg">Could not load songs. Open this file in your browser with internet on.</div>'}
}
function render(){
  if(!list.length){$('#grid').innerHTML='<div class="msg">Nothing here yet.</div>';return}
  $('#grid').innerHTML=list.map((s,i)=>{const g=grads[i%grads.length];
    return `<div class="card ${i===idx?'playing':''}" style="--c1:${g[0]};--c2:${g[1]}" data-i="${i}">
    <img loading="lazy" src="${s.img||''}" alt=""><button class="heart ${liked.some(l=>l.id===s.id)?'on':''}" data-h="${i}">♥</button>
    <b>${esc(s.t)}</b><span>${esc(s.a)}</span></div>`}).join('');
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
$('#grid').onclick=e=>{
  const h=e.target.closest('[data-h]');
  if(h){e.stopPropagation();const s=list[h.dataset.h];const k=liked.findIndex(l=>l.id===s.id);
    k>-1?liked.splice(k,1):liked.push(s);localStorage.setItem('rb_liked',JSON.stringify(liked));
    if(view==='lib'){list=liked.slice();idx=-1}render();return}
  const c=e.target.closest('.card');if(c)play(+c.dataset.i);
};
function play(i){
  if(i<0||i>=list.length)return;idx=i;const s=list[i];
  au.src=s.src;au.play();$('#art').src=s.img||'';$('#tt').textContent=s.t;$('#ar').textContent=s.a;
  document.querySelectorAll('.card').forEach((c,k)=>c.classList.toggle('playing',k===i));
}
function nextSong(){if(!list.length)return;play(shuffle?Math.floor(Math.random()*list.length):(idx+1)%list.length)}
$('#next').onclick=nextSong;
$('#prev').onclick=()=>{if(au.currentTime>3)au.currentTime=0;else play((idx-1+list.length)%list.length)};
$('#pp').onclick=()=>{if(idx<0&&list.length)return play(0);au.paused?au.play():au.pause()};
$('#shuf').onclick=e=>{shuffle=!shuffle;e.target.classList.toggle('on',shuffle)};
$('#rep').onclick=e=>{repeat=!repeat;e.target.classList.toggle('on',repeat)};
au.onplay=()=>{$('#pp').textContent='⏸';$('#player').classList.add('playing-on')};
au.onpause=()=>{$('#pp').textContent='▶';$('#player').classList.remove('playing-on')};
au.onended=()=>repeat?(au.currentTime=0,au.play()):nextSong();
const fmt=t=>isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
au.ontimeupdate=()=>{$('#cur').textContent=fmt(au.currentTime);$('#dur').textContent=fmt(au.duration);$('#seek').value=au.duration?au.currentTime/au.duration*100:0};
$('#seek').oninput=e=>{if(au.duration)au.currentTime=e.target.value/100*au.duration};
$('#vol').oninput=e=>au.volume=e.target.value;au.volume=.8;
document.onkeydown=e=>{if(e.code==='Space'&&e.target.tagName!=='INPUT'){e.preventDefault();$('#pp').click()}};

function localView(){
  $('#title').textContent='My Files (play your own full songs)';
  $('#grid').innerHTML='<div class="msg">Add your own MP3/M4A/WAV files to play full-length songs.<br><label class="up">➕ Choose audio files<input id="fi" type="file" accept="audio/*" multiple hidden></label></div>';
  $('#fi').onchange=e=>{
    list=[...e.target.files].map((f,i)=>({id:'l'+i+f.name,t:f.name.replace(/\.[^.]+$/,''),a:'My device',img:'',src:URL.createObjectURL(f)}));
    idx=-1;render();
  };
}
load('top hits','Trending');
