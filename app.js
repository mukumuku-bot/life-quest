const $=s=>document.querySelector(s);
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const dateKey=localDate();
$('#today').textContent=new Date().toLocaleDateString('ja-JP',{month:'long',day:'numeric',weekday:'short'});
const defaults={points:0,tickets:0,xp:0,name:'名もなき冒険者',materials:{},bestiary:{},days:{},dayClaims:{},explorationSpent:{},area:'古代樹海',gearInventory:[],gearEquipped:{}};
let state={...defaults,...JSON.parse(localStorage.getItem('lifeQuest')||'{}')};
for(const k of ['days','dayClaims','explorationSpent','materials','bestiary','gearEquipped'])state[k]||={};
if(!Array.isArray(state.gearInventory))state.gearInventory=[];
const tasks=[['toeic','TOEIC','分','TOEIC学習時間'],['startup','起業','分','起業活動時間'],['research','研究','分','研究時間（週間目標用）'],['exam','受験勉強','分','受験勉強時間'],['game','ゲーム','分','ゲーム時間'],['workMinutes','バイト時間','分','シフトで働いた時間'],['work','バイト出勤','回','シフト日に出勤したら1'],['phone','0時までスマホなし','回','達成したら1'],['sleepLate','0時を超えた就寝','分','0:00以降に寝た時間（探索計算用）']];
const areas=[['古代樹海','🌲','樹脂・古木片'],['蒼霧湿原','🌫️','霧露草・湿原泥'],['赤岩峡谷','⛰️','赤鉄鉱・岩甲殻'],['星降る高原','🌌','星砂・夜光石'],['忘却遺跡','🏛️','古代文字片・遺物片'],['白霜山脈','❄️','氷晶・白獣毛'],['翠風海岸','🌊','潮貝・風紋珊瑚'],['深淵樹海','🌑','深緑核・影樹皮']];
const monsters=[
['森林ウサギ','一般','🐇'],['森の猟犬','希少','🐺'],['古樹の月狐','レア','🦊'],
['苔角トカゲ','一般','🦎'],['霧沼ガエル','希少','🐸'],['沼底の大蛇','レア','🐍'],
['砂岩モグラ','一般','🦫'],['巨大イノシシ','希少','🐗'],['灼熱サソリ','レア','🦂'],
['星明かりウサギ','一般','🐇'],['星風フクロウ','希少','🦉'],['翠眼の梟竜','レア','🐉'],['流星の大鷹','超レア','🦅'],
['ルーン甲虫','一般','🪲'],['遺跡ゴーレム','希少','🗿'],['古代角獣','レア','🦌'],['時詠みの守衛','超レア','⏳'],
['雪原ウサギ','一般','🐇'],['白霜オオカミ','希少','🐺'],['氷角ラム','レア','🐏'],['氷晶ワイバーン','超レア','🐲'],
['珊瑚ガニ','一般','🦀'],['風切りカモメ','希少','🕊️'],['嵐甲の海亀','レア','🐢'],['暴風海蛇','超レア','🐲'],
['影鹿','一般','🦌'],['深淵猟犬','希少','🐕‍🦺'],['森の守護獣','超レア','🦁'],['樹海の古王','伝説','🐉']
];
function syncWeekly(){const latest=JSON.parse(localStorage.getItem('lifeQuest')||'{}');for(const k of ['weeklyPlans','weeklyReviews','weeklyRewards','researchRewards','startupMilestones','startupEvents','gearInventory','gearEquipped'])if(latest[k])state[k]=latest[k];return latest}
function save(){const latest=syncWeekly();localStorage.setItem('lifeQuest',JSON.stringify(state));renderStats();window.dispatchEvent(new Event('lifequest-state-updated'))}
function calc(v){let p=0,t=0;const toe=v.toeic||0,game=v.game||0,exam=v.exam||0;
if(toe<60)p-=1;else{p++;t++;if(toe>=120)p++}
if(exam>=60)p++;if(exam>=120)p++;
if(game<=120){p++;t++;if(game<=60)p++;if(game<=30)p++}else p--;
if(v.work>=1)t++;if(v.phone>=1)t++;
const explore=Math.max(0,(v.toeic||0)+(v.exam||0)+(v.startup||0)+(v.workMinutes||0)-(v.game||0)-(v.sleepLate||0));
return{p,t,explore}}
function readInputs(){const v={};tasks.forEach(([id])=>v[id]=Number($('#'+id).value)||0);return v}
function renderTasks(){const saved=state.days[dateKey]||{};$('#taskGrid').innerHTML=tasks.map(([id,name,unit,hint])=>'<div class="task"><div class="task-head"><h3>'+name+'</h3><small>'+hint+'</small></div><input id="'+id+'" type="number" min="0" step="1" value="'+(saved[id]??0)+'"><span class="unit">'+unit+'</span></div>').join('');tasks.forEach(([id])=>$('#'+id).addEventListener('input',preview));if(state.dayClaims[dateKey]){$('#saveDay').disabled=true;$('#saveDay').textContent='本日の報酬受取済み';$('#taskGrid').querySelectorAll('input').forEach(x=>x.disabled=true)}preview()}
function preview(){const r=calc(readInputs()),spent=state.explorationSpent[dateKey]||0;$('#dayPoints').textContent=r.p+' pt';$('#dayTickets').textContent=r.t+' 枚';$('#dayExplore').textContent=Math.max(0,r.explore-spent)+' 分（残り）'}
function renderStats(){const r=calc(state.days[dateKey]||{}),spent=state.explorationSpent[dateKey]||0;$('#points').textContent=state.points;$('#tickets').textContent=state.tickets;$('#explore').textContent=Math.max(0,r.explore-spent)+'分';$('#huntTickets').textContent=state.tickets;$('#level').textContent=1+Math.floor(state.xp/100);$('#xpBar').style.width=(state.xp%100)+'%';$('#xpText').textContent=(state.xp%100)+' / 100 XP';$('#heroName').textContent=state.name}
function switchTab(id){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id))}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
$('#saveDay').onclick=()=>{if(state.dayClaims[dateKey])return;const latest=JSON.parse(localStorage.getItem('lifeQuest')||'{}');state.tickets=Number(latest.tickets)||0;const v=readInputs(),r=calc(v);state.days[dateKey]=v;state.dayClaims[dateKey]=true;state.points+=r.p;state.tickets+=r.t;const avatarBonus=window.LQAvatar?.getBonuses(state)||{};state.xp+=Math.max(0,r.p)*5+(Number(avatarBonus.dailyXp)||0);save();$('#saveDay').disabled=true;$('#saveDay').textContent='本日の報酬受取済み';$('#taskGrid').querySelectorAll('input').forEach(x=>x.disabled=true);preview()};
function renderAreas(){$('#areaGrid').innerHTML=areas.map(([n,e,d])=>'<button class="area '+(state.area===n?'selected':'')+'" data-area="'+n+'"><span>'+e+'</span><b>'+n+'</b><small>'+d+'</small></button>').join('');document.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>{state.area=b.dataset.area;state.tickets=Number(syncWeekly().tickets)||0;renderAreas();save()})}
$('#runExplore').onclick=()=>{const v=state.days[dateKey];if(!v){$('#exploreResult').textContent='先に今日の時間記録を保存しよう。';return}state.tickets=Number(syncWeekly().tickets)||0;const total=calc(v).explore,spent=state.explorationSpent[dateKey]||0,remaining=Math.max(0,total-spent);if(remaining<=0){$('#exploreResult').textContent='今日使える探索時間は残っていません。記録した時間の範囲で探索しよう。';return}const avatarBonus=window.LQAvatar?.getBonuses(state)||{};const rolls=Math.max(1,Math.floor(remaining/30))+(Number(avatarBonus.exploreRolls)||0);const area=areas.find(a=>a[0]===state.area)||areas[0];const found=[];for(let i=0;i<rolls;i++){const n=1+Math.floor(Math.random()*2)+(Number(avatarBonus.exploreMaterial)||0);state.materials[area[2]]=(state.materials[area[2]]||0)+n;found.push(area[2]+' ×'+n)}state.explorationSpent[dateKey]=total;state.xp+=rolls*3;save();renderCollection();preview();$('#exploreResult').textContent=state.area+'を'+remaining+'分探索。地域素材を発見：'+found.join('、')+'。探索と討伐の報酬は別々に記録される。'};
$('#runHunt').onclick=()=>{const latest=JSON.parse(localStorage.getItem('lifeQuest')||'{}');state.tickets=Number(latest.tickets)||0;if(state.tickets<1){$('#huntResult').textContent='討伐権が足りません。デイリーミッションを達成しよう。';return}state.tickets--;const count=2+Math.floor(Math.random()*5),roll=Math.random();let m=roll<.003?monsters[7]:roll<.025?monsters[6]:roll<.15?monsters[4]:roll<.43?monsters[2]:monsters[0];state.bestiary[m[0]]=(state.bestiary[m[0]]||0)+count;state.materials[m[0]+'の討伐素材']=(state.materials[m[0]+'の討伐素材']||0)+count;state.xp+=count*4;save();renderCollection();$('#huntResult').textContent='遠征完了！ '+m[2]+' '+m[0]+'に遭遇。'+count+'体を狩猟。討伐素材を獲得した！'};
function renderCollection(){$('#bestiary').innerHTML=monsters.map(m=>'<div class="rarity"><small>'+m[1]+'</small><strong>'+(state.bestiary[m[0]]?m[2]+' '+m[0]:'？？？')+'</strong><small>討伐記録：'+(state.bestiary[m[0]]||0)+'</small></div>').join('');const entries=Object.entries(state.materials);$('#materials').textContent=entries.length?entries.map(([k,v])=>k+' × '+v).join('　／　'):'まだ素材はありません。'}
window.addEventListener('lifequest-state-updated',()=>{const latest=JSON.parse(localStorage.getItem('lifeQuest')||'{}');Object.assign(state,latest);renderStats();renderCollection()});
$('#saveName').onclick=()=>{state.tickets=Number(syncWeekly().tickets)||0;state.name=$('#nameInput').value.trim()||'名もなき冒険者';save();$('#heroName').textContent=state.name};
renderTasks();renderAreas();renderCollection();renderStats();