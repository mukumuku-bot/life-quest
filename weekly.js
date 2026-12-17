(()=> {
const $=s=>document.querySelector(s);
const read=()=>JSON.parse(localStorage.getItem('lifeQuest')||'{}');
const write=s=>localStorage.setItem('lifeQuest',JSON.stringify(s));
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const monday=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-(x.getDay()+6)%7);return x};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fmt=d=>(d.getMonth()+1)+'/'+d.getDate();
const fields=[['toeic','TOEIC'],['exam','受験'],['startup','起業'],['research','研究'],['workMinutes','バイト'],['game','ゲーム']];
const start=monday(new Date()),next=addDays(start,7),weekKey=key(start),nextKey=key(next);
const state=read();state.weeklyPlans||={};state.weeklyReviews||={};state.weeklyRewards||={};
$('#reviewTitle').textContent='今週の振り返り（'+fmt(start)+'〜'+fmt(addDays(start,6))+'）';
$('#planTitle').textContent='次週の時間割り当て（'+fmt(next)+'〜'+fmt(addDays(next,6))+'）';
function renderReview(){
 const s=read(),plan=s.weeklyPlans?.[weekKey]?.days||{},totals={};fields.forEach(([id])=>totals[id]=0);
 for(let i=0;i<7;i++){const day=s.days?.[key(addDays(start,i))]||{};fields.forEach(([id])=>totals[id]+=(Number(day[id])||0))}
 $('#weeklyReview').innerHTML=fields.map(([id,label])=>'<div class="weekly-stat"><small>'+label+'・今週の実績</small><strong>'+Math.floor(totals[id]/60)+'時間 '+(totals[id]%60)+'分</strong></div>').join('');
 $('#reviewStatus').textContent=s.weeklyReviews?.[weekKey]?'振り返り完了済み':'未完了';
}
function renderPlan(){
 const s=read(),plan=s.weeklyPlans?.[nextKey]?.days||{};
 $('#weeklyPlan').innerHTML='<table class="plan-table"><thead><tr><th>曜日</th>'+fields.map(f=>'<th>'+(f[0]==='game'?'ゲーム上限':f[1])+'<br>(分)</th>').join('')+'</tr></thead><tbody>'+Array.from({length:7},(_,i)=>{const d=addDays(next,i),k=key(d),v=plan[k]||{};return '<tr><td>'+['日','月','火','水','木','金','土'][d.getDay()]+'曜 '+fmt(d)+'</td>'+fields.map(([id])=>'<td><input type="number" min="0" step="5" data-date="'+k+'" data-field="'+id+'" value="'+(Number(v[id])||0)+'"></td>').join('')+'</tr>'}).join('')+'</tbody></table>';
 $('#planStatus').textContent=s.weeklyPlans?.[nextKey]?.saved?'保存済み・いつでも編集できます':'未保存';
}
function renderDailyTargets(){
 const s=read(),today=key(new Date()),target=s.weeklyPlans?.[weekKey]?.days?.[today]||{};
 fields.forEach(([id,label])=>{
  const input=document.getElementById(id);if(!input)return;
  const card=input.closest('.task');if(!card)return;
  let line=card.querySelector('.plan-progress');if(!line){line=document.createElement('div');line.className='plan-progress';card.appendChild(line)}
  const goal=Number(target[id])||0,actual=Number(input.value)||0;
  line.textContent=goal>0?(id==='game'?'ゲーム上限：'+goal+'分 ／ 実績 '+actual+'分 '+(actual<=goal?'✓ 上限内':'上限を'+(actual-goal)+'分超過'):'今週の計画：'+goal+'分 ／ '+actual+'分 '+(actual>=goal?'✓ 達成':'あと'+(goal-actual)+'分')):'今週の計画：未設定';
  line.classList.toggle('achieved',goal>0&&(id==='game'?actual<=goal:actual>=goal));
  if(!input.dataset.planListener){input.addEventListener('input',renderDailyTargets);input.dataset.planListener='1'}
 });
}
function researchProgress(s=read()){
 const days=s.weeklyPlans?.[weekKey]?.days||{};let goal=0,actual=0;
 for(let i=0;i<7;i++){const date=key(addDays(start,i));goal+=Math.max(0,Number(days[date]?.research)||0);actual+=Math.max(0,Number(s.days?.[date]?.research)||0)}
 return{goal,actual};
}
function checkResearchReward(){
 const s=read();s.researchRewards||={};const p=researchProgress(s);
 if(p.goal>0&&p.actual>=p.goal&&!s.researchRewards[weekKey]){
  s.tickets=(Number(s.tickets)||0)+1;
  s.researchRewards[weekKey]={goal:p.goal,actual:p.actual,claimedAt:new Date().toISOString()};
  write(s);window.dispatchEvent(new Event('lifequest-state-updated'));
  $('#tickets').textContent=s.tickets;$('#huntTickets').textContent=s.tickets;
 }
 const claimed=!!s.researchRewards?.[weekKey];
 $('#researchStatus').textContent=p.goal>0?'研究週間目標：'+p.actual+' / '+p.goal+'分'+(claimed?' — 達成報酬（討伐権1枚）受取済み':p.actual>=p.goal?' — 達成！':' — あと'+(p.goal-p.actual)+'分'):'研究週間目標：未設定（次週の時間割で設定）';
}
function rewardIfReady(){
 const s=read();s.weeklyPlans||={};s.weeklyReviews||={};s.weeklyRewards||={};
 if(s.weeklyReviews[weekKey]&&s.weeklyPlans[nextKey]?.saved&&!s.weeklyRewards[weekKey]){
  s.tickets=(Number(s.tickets)||0)+2;s.weeklyRewards[weekKey]=true;write(s);window.dispatchEvent(new Event('lifequest-state-updated'));
  $('#weeklyReward').textContent='週間準備完了！週末イベント用の討伐権を2枚獲得！';
 }else if(s.weeklyRewards[weekKey])$('#weeklyReward').textContent='今週の週間準備報酬（討伐権2枚）は受取済みです。';
 else $('#weeklyReward').textContent='振り返りと次週の計画を両方完了すると、討伐権を2枚獲得できます。';
 const fresh=read();$('#tickets').textContent=Number(fresh.tickets)||0;$('#huntTickets').textContent=Number(fresh.tickets)||0;
}
$('#completeReview').onclick=()=>{
 const s=read();s.weeklyReviews||={};s.weeklyReviews[weekKey]=true;write(s);
 $('#reviewStatus').textContent='振り返り完了済み';$('#completeReview').textContent='振り返り完了済み';
 rewardIfReady();
};
$('#savePlan').onclick=()=>{
 const s=read();s.weeklyPlans||={};const days={};
 document.querySelectorAll('#weeklyPlan input').forEach(el=>{const d=el.dataset.date;days[d]||={};days[d][el.dataset.field]=Math.max(0,Number(el.value)||0)});
 s.weeklyPlans[nextKey]={days,saved:true,savedAt:new Date().toISOString()};write(s);
 $('#planStatus').textContent='保存済み・いつでも編集できます';$('#savePlan').textContent='計画を更新する';rewardIfReady();
};
if(state.weeklyReviews[weekKey])$('#completeReview').textContent='振り返り完了済み';
renderReview();renderPlan();renderDailyTargets();checkResearchReward();rewardIfReady();
window.addEventListener('lifequest-state-updated',()=>{renderReview();renderDailyTargets();checkResearchReward()});
})();