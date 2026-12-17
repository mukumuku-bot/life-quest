(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const write=s=>localStorage.setItem('lifeQuest',JSON.stringify(s));
const list=$('#milestoneList');
const escapeText=s=>String(s??'');
function refreshStats(s){
 $('#points').textContent=Number(s.points)||0;
 $('#tickets').textContent=Number(s.tickets)||0;
 $('#huntTickets').textContent=Number(s.tickets)||0;
 const xp=Number(s.xp)||0;$('#level').textContent=1+Math.floor(xp/100);
 $('#xpBar').style.width=(xp%100)+'%';$('#xpText').textContent=(xp%100)+' / 100 XP';
 const entries=Object.entries(s.materials||{});
 $('#materials').textContent=entries.length?entries.map(([k,v])=>k+' × '+v).join('　／　'):'まだ素材はありません。';
 window.dispatchEvent(new Event('lifequest-state-updated'));
}
function render(){
 const s=read();s.startupMilestones||=[];list.replaceChildren();
 if(!s.startupMilestones.length){const p=document.createElement('p');p.className='muted';p.textContent='まだマイルストーンがありません。まずは大きな目標を登録しよう。';list.appendChild(p);return}
 s.startupMilestones.slice().sort((a,b)=>(a.completedAt?1:0)-(b.completedAt?1:0)).forEach(m=>{
  const card=document.createElement('article');card.className='milestone-card'+(m.completedAt?' completed':'');
  const body=document.createElement('div');body.className='milestone-body';
  const title=document.createElement('h4');title.textContent=escapeText(m.title);
  const desc=document.createElement('p');desc.textContent=escapeText(m.description)||'達成条件のメモなし';desc.className='muted';
  const status=document.createElement('small');status.className='milestone-status';status.textContent=m.completedAt?'達成済み · '+new Date(m.completedAt).toLocaleDateString('ja-JP'):'進行中';
  body.append(title,desc,status);card.appendChild(body);
  const actions=document.createElement('div');actions.className='milestone-actions';
  if(!m.completedAt){
   const done=document.createElement('button');done.className='primary';done.type='button';done.textContent='達成イベントを発生';
   done.addEventListener('click',()=>complete(m.id));actions.appendChild(done);
   const remove=document.createElement('button');remove.className='secondary';remove.type='button';remove.textContent='削除';remove.addEventListener('click',()=>removePending(m.id));actions.appendChild(remove);
  }else{
   const reward=document.createElement('span');reward.className='milestone-reward';reward.textContent='報酬受取済み';actions.appendChild(reward);
  }
  card.appendChild(actions);list.appendChild(card);
 });
}
function add(){
 const title=$('#milestoneTitle').value.trim(),description=$('#milestoneDescription').value.trim();
 if(!title){$('#milestoneMessage').textContent='マイルストーン名を入力してください。';return}
 const s=read();s.startupMilestones||=[];
 if(s.startupMilestones.some(m=>String(m.title).trim().toLocaleLowerCase()===title.toLocaleLowerCase())){
  $('#milestoneMessage').textContent='同じ名前のマイルストーンは登録済みです。';return;
 }
 s.startupMilestones.push({id:'milestone-'+Date.now(),title,description,createdAt:new Date().toISOString(),completedAt:null});
 write(s);$('#milestoneTitle').value='';$('#milestoneDescription').value='';
 $('#milestoneMessage').textContent='マイルストーンを登録しました。大きな一歩を積み上げよう。';render();
}
function removePending(id){
 const s=read();const m=(s.startupMilestones||[]).find(x=>x.id===id);
 if(!m||m.completedAt)return;
 s.startupMilestones=s.startupMilestones.filter(x=>x.id!==id);write(s);render();
}
function complete(id){
 const s=read();s.startupMilestones||=[];
 const m=s.startupMilestones.find(x=>x.id===id);
 if(!m||m.completedAt)return;
 m.completedAt=new Date().toISOString();
 m.reward={points:10,xp:50,token:1};
 s.points=(Number(s.points)||0)+10;
 s.xp=(Number(s.xp)||0)+50;
 s.materials||={};s.materials['起業の証']=(Number(s.materials['起業の証'])||0)+1;
 s.startupEvents||={};s.startupEvents[id]={title:m.title,completedAt:m.completedAt,reward:m.reward};
 write(s);refreshStats(s);$('#milestoneMessage').textContent='起業マイルストーン達成！ 特別イベント報酬を獲得しました。';render();
}
$('#addMilestone').addEventListener('click',add);
$('#milestoneTitle').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add()}});
window.addEventListener('lifequest-state-updated',render);
render();
})();