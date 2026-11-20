import {QUESTIONS,STAGES} from './course.mjs';
export function ordered(events,sessionId){return events.filter(event=>event.sessionId===sessionId).sort((first,second)=>first.sequence-second.sequence||first.clientAt.localeCompare(second.clientAt)||first.id.localeCompare(second.id));}
export function summarize(events,sessionId){
  const records=Object.fromEntries(QUESTIONS.map(question=>[question.id,{answers:[],hints:[],outcome:null,shownSolution:false,enteredAt:null}]));
  for(const event of ordered(events,sessionId)){
    const record=records[event.questionId];if(!record)continue;
    if(event.type==='enter')record.enteredAt=event.clientAt;
    if(event.type==='hint')record.hints.push(event);
    if(event.type==='solution'){record.outcome='solution';record.shownSolution=true;}
    if(event.type==='defer')record.outcome='defer';
    if(event.type==='answer'){record.answers.push(event);record.outcome=event.correct?'correct':null;}
  }
  for(const record of Object.values(records))record.status=record.outcome==='correct'?(record.answers.length===1&&!record.hints.length&&!record.shownSolution?'first':'helped'):record.outcome?'review':'pending';
  return records;
}
export function stagesState(records){return STAGES.map(stage=>{const questions=QUESTIONS.filter(question=>question.stage===stage.id);const finished=questions.every(question=>records[question.id]?.outcome);return {...stage,finished,count:questions.length,done:questions.filter(question=>records[question.id]?.outcome).length,first:questions.filter(question=>records[question.id]?.status==='first').length,helped:questions.filter(question=>records[question.id]?.status==='helped').length,review:questions.filter(question=>records[question.id]?.status==='review').length};});}
export function displayAnswer(question,value){return question.type==='choice'?question.options[value]??'无效选项':String(value)+(question.unit?' '+question.unit:'');}
export const statusText={first:'首答正确',helped:'提示或订正后正确',review:'需要再练',pending:'尚未完成'};
