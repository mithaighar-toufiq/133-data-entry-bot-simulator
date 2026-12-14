
"use strict";
var $=function(id){return document.getElementById(id)};
var KEY="tousi133";
var SAMPLE=[{name:"Priya Sharma",email:"priya@example.com",city:"Pune",phone:"9876543210"},
{name:"Arjun Mehta",email:"arjun@example.com",city:"Ahmedabad",phone:"9812345678"},
{name:"Sara Khan",email:"sara@example.com",city:"Hyderabad",phone:"9000011111"},
{name:"Vikram Rao",email:"vikram@example.com",city:"Bengaluru",phone:"9555544444"},
{name:"Neha Gupta",email:"neha@example.com",city:"Delhi",phone:"9333322222"}];
var rows=[],statuses=[],logLines=[],running=false,paused=false,stopped=false,stats={done:0,fail:0,retry:0},startT=0,timer=null;
function validateRow(r){var e=[];if(!r.name||r.name.trim().length<2)e.push("Name needs at least 2 characters.");
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email||""))e.push("Email looks invalid.");
 if(!r.city||!r.city.trim())e.push("City is required.");
 if(!/^\d{10}$/.test((r.phone||"").replace(/[\s-]/g,"")))e.push("Phone must be exactly 10 digits.");return e}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function save(){try{localStorage.setItem(KEY,JSON.stringify({rows:rows,stats:stats}))}catch(e){}}
function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&Array.isArray(d.rows)){rows=d.rows;stats=d.stats||stats;return}}catch(e){}rows=SAMPLE.slice()}
function log(msg,cls){var t=new Date().toLocaleTimeString();logLines.push("["+t+"] "+msg);
 var d=$("log");d.innerHTML+= '<span class="'+(cls||"")+'">['+t+"] "+esc(msg)+"</span>\n";d.scrollTop=d.scrollHeight}
function render(){var w=$("tableWrap");
 if(!rows.length){w.innerHTML='<div class="empty">Queue is empty. Add a row below or restore the sample data.</div>'}
 else{var h="<table><tr><th>#</th><th>Name</th><th>Email</th><th>City</th><th>Phone</th><th>Status</th><th></th></tr>";
  rows.forEach(function(r,i){var st=statuses[i]||"queued";h+='<tr class="'+(st==="filling"?"active":st==="submitted"?"done":st==="failed"?"failed":"")+'"><td>'+(i+1)+"</td><td>"+esc(r.name)+"</td><td>"+esc(r.email)+"</td><td>"+esc(r.city)+"</td><td>"+esc(r.phone)+"</td><td>"+st+'</td><td><button class="ghost" data-del="'+i+'" '+(running?"disabled":"")+">x</button></td></tr>"});
  w.innerHTML=h+"</table>"}
 $("stDone").textContent=stats.done;$("stFail").textContent=stats.fail;$("stRetry").textContent=stats.retry;
 var done=statuses.filter(function(s){return s==="submitted"||s==="failed"}).length;
 $("prog").style.width=(rows.length?Math.round(done/rows.length*100):0)+"%";
 $("progTxt").textContent=done+" / "+rows.length+" rows processed"}
function sleep(ms){return new Promise(function(res){var iv=setInterval(function(){if(stopped){clearInterval(iv);res()}else if(!paused){clearInterval(iv);setTimeout(res,ms)}},30)})}
function typeInto(id,text,delay){return (async function(){var el=$(id);el.value="";el.classList.add("typing");
 for(var i=0;i<text.length;i++){if(stopped)break;el.value+=text[i];await sleep(delay)}el.classList.remove("typing")})()}
async function processRow(i){var r=rows[i],delay=parseInt($("speed").value,10),errRate=parseInt($("errRate").value,10)/100,maxR=parseInt($("retries").value,10);
 var errs=validateRow(r);if(errs.length){statuses[i]="failed";stats.fail++;log("Row "+(i+1)+" rejected before typing: "+errs.join(" "),"bad");render();save();return}
 for(var attempt=0;attempt<=maxR;attempt++){if(stopped)return;statuses[i]="filling";render();
  $("fStatus").value="Filling row "+(i+1)+(attempt?" (retry "+attempt+")":"");
  log("Row "+(i+1)+": typing "+r.name+(attempt?" — retry "+attempt:""),"info");
  await typeInto("fName",r.name,delay);await typeInto("fEmail",r.email,delay);
  await typeInto("fCity",r.city,delay);await typeInto("fPhone",r.phone,delay);
  if(stopped)return;
  if(Math.random()<errRate){ /* injected fault: corrupt a digit, mock server rejects */
    $("fPhone").value=$("fPhone").value.slice(0,-1)+"X";
    log("Row "+(i+1)+": injected error — phone corrupted, mock form rejected submission.","warn");
    if(attempt<maxR){stats.retry++;log("Row "+(i+1)+": retrying...","warn");render();continue}
    statuses[i]="failed";stats.fail++;$("fStatus").value="Failed row "+(i+1);
    log("Row "+(i+1)+": FAILED after "+attempt+" retries.","bad");render();save();return}
  statuses[i]="submitted";stats.done++;$("fStatus").value="Submitted row "+(i+1)+" OK";
  log("Row "+(i+1)+": submitted successfully.","ok");render();save();return}}
async function run(){if(running)return;if(!rows.length){log("Nothing to do: queue is empty.","bad");return}
 running=true;paused=false;stopped=false;startT=Date.now();
 $("runBtn").disabled=true;$("pauseBtn").disabled=false;$("stopBtn").disabled=false;$("pauseBtn").textContent="Pause";
 timer=setInterval(function(){$("stTime").textContent=Math.round((Date.now()-startT)/1000)+"s"},250);
 log("Bot started ("+rows.length+" rows, error rate "+$("errRate").value+"%).","info");
 for(var i=0;i<rows.length;i++){if(stopped){log("Bot stopped by user at row "+(i+1)+".","warn");break}
  if(statuses[i]==="submitted")continue;await processRow(i);await sleep(220)}
 running=false;clearInterval(timer);$("runBtn").disabled=false;$("pauseBtn").disabled=true;$("stopBtn").disabled=true;
 $("fStatus").value=stopped?"Stopped":"Idle — run complete";log("Run finished.","info");render()}
$("runBtn").addEventListener("click",run);
$("pauseBtn").addEventListener("click",function(){paused=!paused;$("pauseBtn").textContent=paused?"Resume":"Pause";log(paused?"Paused.":"Resumed.","warn")});
$("stopBtn").addEventListener("click",function(){stopped=true;paused=false});
$("resetBtn").addEventListener("click",function(){if(running)return;statuses=rows.map(function(){return"queued"});
 ["fName","fEmail","fCity","fPhone"].forEach(function(id){$(id).value=""});$("fStatus").value="Idle";render();log("Statuses reset.","info")});
$("errRate").addEventListener("input",function(){$("errVal").textContent=$("errRate").value+"%"});
$("addBtn").addEventListener("click",function(){var r={name:$("inName").value.trim(),email:$("inEmail").value.trim(),city:$("inCity").value.trim(),phone:$("inPhone").value.trim()};
 var e=validateRow(r);$("formMsg").textContent=e.join(" ");
 ["inName","inEmail","inCity","inPhone"].forEach(function(id){$(id).classList.remove("err")});
 if(e.length){if(r.name.length<2)$("inName").classList.add("err");if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email))$("inEmail").classList.add("err");
  if(!r.city)$("inCity").classList.add("err");if(!/^\d{10}$/.test(r.phone.replace(/[\s-]/g,"")))$("inPhone").classList.add("err");return}
 rows.push(r);statuses.push("queued");save();render();
 ["inName","inEmail","inCity","inPhone"].forEach(function(id){$(id).value=""});log("Row added: "+r.name,"ok")});
$("sampleBtn").addEventListener("click",function(){if(running)return;rows=SAMPLE.slice();statuses=rows.map(function(){return"queued"});save();render();log("Sample dataset restored.","info")});
$("clearBtn").addEventListener("click",function(){if(running)return;rows=[];statuses=[];save();render();log("Queue cleared.","warn")});
$("tableWrap").addEventListener("click",function(ev){var i=ev.target&&ev.target.getAttribute&&ev.target.getAttribute("data-del");
 if(i===null||i===undefined||running)return;rows.splice(+i,1);statuses.splice(+i,1);save();render()});
$("exportBtn").addEventListener("click",function(){if(!logLines.length){log("Log is empty — run the bot first.","bad");return}
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([logLines.join("\n")],{type:"text/plain"}));
 a.download="data-entry-bot-log.txt";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},500)});
load();statuses=rows.map(function(){return"queued"});render();
log("Simulator ready. "+rows.length+" rows queued. Press Run bot.","info");
window.APP={validateRow:validateRow,getRows:function(){return rows},esc:esc};
