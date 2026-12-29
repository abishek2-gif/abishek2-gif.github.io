const one = selector => document.querySelector(selector);
const header = one('header');
const menu = one('#menu');
const links = Array.from(document.querySelectorAll('nav a[href^="#"]'));
const sections = links.map(link => one(link.hash));
function menuState(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  menu.querySelector('span').textContent=open?'Close':'Menu';
  one('#navigation').hidden=!open;
  header.classList.toggle('open',open);
}
menu.addEventListener('click',()=>menuState(!header.classList.contains('open')));
document.addEventListener('click',e=>{
  if(!menu.contains(e.target)&&header.classList.contains('open'))menuState(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('open')){
    menuState(false);
    menu.focus();
  }
});
document.addEventListener('focusin',e=>{
  if(!one('.controls').contains(e.target)&&header.classList.contains('open'))menuState(false);
});
let currentIndex = -1;
function track(){
  header.classList.toggle('scrolled',scrollY>36);
  let index = Math.max(0,sections.filter(s => s.getBoundingClientRect().top<=innerHeight*.33).length-1);
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)index=links.length-1;
  if(currentIndex!==index){
    links.forEach((l,i)=>i===index?l.setAttribute('aria-current','location'):l.removeAttribute('aria-current'));
    currentIndex=index;
  }
}
track();
window.addEventListener('scroll',track,{passive:true});
window.addEventListener('resize',track);
const greetings=[['si','ආයුබෝවන්!'],['de','Hallo!'],['en','Hey!']];
const bubble=one('.hello');
const trigger=one('.greet');
let count=0,timeout;
function greet(){
  clearTimeout(timeout);
  const [lang,words]=greetings[count++%greetings.length];
  bubble.lang=lang;
  bubble.textContent=words;
  bubble.classList.remove('show');
  requestAnimationFrame(()=>bubble.classList.add('show'));
  timeout=setTimeout(()=>{bubble.textContent='';bubble.classList.remove('show');},2450);
  if(!document.documentElement.classList.contains('live'))return;
  document.querySelectorAll('.fleck').forEach(item=>item.remove());
  const shapes=['✦','✷','♥','✶','✧'];
  const colours=['#ffce38','#fffef4','#ff5353','#6ad8fe','#fffef4'];
  for(let i=0;i<13;i++){
    const angle=(i/13)*Math.PI*2-Math.PI/2;
    const radius=trigger.clientWidth*(.42+Math.random()*.34);
    const item=document.createElement('span');
    item.className='fleck';
    item.setAttribute('aria-hidden','true');
    item.textContent=shapes[i%5];
    item.style.color=colours[i%5];
    item.style.fontSize=15+Math.random()*17+'px';
    item.style.setProperty('--dx',Math.cos(angle)*radius+'px');
    item.style.setProperty('--dy',Math.sin(angle)*radius+'px');
    item.style.setProperty('--spin',(Math.random()-.5)*410+'deg');
    one('.portrait').append(item);
    item.addEventListener('animationend',()=>item.remove(),{once:true});
  }
}
trigger.addEventListener('click',greet);
const clockFormat = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Colombo',hour:'numeric', minute:'2-digit',hour12:true});
function time() {one('#local').textContent=clockFormat.format(new Date());}
time();
setInterval(time,10000);
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const tabList = one('.tabs');
function placeMarker(){
  const selected = tabList.querySelector('[aria-selected=true]');
  tabList.style.setProperty('--tab-left',selected.offsetLeft+'px');
  tabList.style.setProperty('--tab-width',selected.offsetWidth+'px');
}
if ('ResizeObserver' in window) {
  const sizes = new ResizeObserver(placeMarker);
  tabs.forEach(tab=>sizes.observe(tab));
  sizes.observe(tabList);
} else {
  window.addEventListener('resize',placeMarker);
}
function selectTab(choice){
  const previous=tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true');
  const next=tabs.indexOf(choice);
  if(previous===next)return;
  for (const tab of tabs) {
    const selected = tab===choice;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex=selected?0:-1;
    const panel=document.getElementById(tab.getAttribute('aria-controls'));
    panel.hidden=!selected;
    panel.classList.toggle('switch',selected);
    if(selected) panel.style.setProperty('--slide',next>previous?'1rem':'-1rem');
  }
  placeMarker();
}
tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=> selectTab(tab));
  tab.addEventListener('keydown', e=>{
    const next = {ArrowLeft:index+tabs.length-1,ArrowRight:index+1,Home:0,End:tabs.length-1}[e.key];
    if (next===undefined) return;
    e.preventDefault();
    const target=tabs[next%tabs.length];
    selectTab(target);
    target.focus();
  });
});
const dial=one('#dial');
function readDial(){
  const raw = dial.valueAsNumber;
  const formatted=raw.toLocaleString('en-US');
  const pct=raw*100/1023;
  const rounded=Math.round(pct)+'%';
  one('#raw').textContent=formatted;
  one('#reading').value=rounded;
  one('#arc').setAttribute('stroke-dasharray',pct+' 100');
  one('#arc').style.opacity=raw===0?0:1;
  one('#formula').textContent=formatted+' ÷ 1,023 × 100 '+(Number.isInteger(pct)?'= ':'≈ ')+rounded;
  dial.setAttribute('aria-valuetext',formatted+' of 1,023, '+rounded);
}
readDial();
dial.addEventListener('input',readDial);
