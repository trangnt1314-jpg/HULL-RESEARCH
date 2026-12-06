/* Hull Entry + Bollinger BB-B dynamic exit research. Closed-bar indicators; next-open entries. */
(function(root){'use strict';
const H=typeof module==='object'?require('./hull-research'):root.HullResearch;
const finite=Number.isFinite;
function bands(c,period=20,mult=2){const out=Array(c.length).fill(null);for(let i=period-1;i<c.length;i++){const a=c.slice(i-period+1,i+1).map(x=>x.c),mid=a.reduce((s,x)=>s+x,0)/period,sd=Math.sqrt(a.reduce((s,x)=>s+(x-mid)**2,0)/period);out[i]={middle:mid,upper:mid+mult*sd,lower:mid-mult*sd};}return out;}
function summarize(trades,initial){const wins=trades.filter(x=>x.net>0),losses=trades.filter(x=>x.net<0),gp=wins.reduce((s,x)=>s+x.net,0),gl=-losses.reduce((s,x)=>s+x.net,0),net=trades.reduce((s,x)=>s+x.net,0);let eq=initial,peak=initial,dd=0;for(const t of trades){eq+=t.net;peak=Math.max(peak,eq);dd=Math.max(dd,peak>0?(peak-eq)/peak*100:0);}return {trades:trades.length,wins:wins.length,losses:losses.length,winRate:trades.length?wins.length/trades.length*100:0,grossProfit:gp,grossLoss:gl,netProfit:net,profitFactor:gl?gp/gl:(gp?Infinity:0),expectancy:trades.length?net/trades.length:0,maxDrawdownPct:dd,finalEquity:initial+net};}
function run(c,opt={}){const mode=opt.mode||'HMA',length=Number(opt.length||55),period=Number(opt.period||20),mult=Number(opt.mult??2),fee=Number(opt.fee??.0005),slip=Number(opt.slippage??0),initial=Number(opt.capital||100),partial=Number(opt.partialPct??50)/100;
if(!Array.isArray(c)||c.length<Math.max(length+20,period+5,60))throw Error('Không đủ nến cho Hull/Bollinger.');if(!c.every(k=>[k.t,k.ct,k.o,k.h,k.l,k.c,k.v].every(finite)))throw Error('Dữ liệu OHLCV không hợp lệ.');if(period<2||mult<=0||partial<=0||partial>=1||fee<0||slip<0||initial<=0)throw Error('Tham số BB-B không hợp lệ.');
const hull=H.hullSeries(c,mode,length),bb=bands(c,period,mult),trades=[],signals=[];let equity=initial,pos=null;
const fill=(px,side,entry)=>px*(side===1?1-slip:1+slip);
function closeQty(qty,px,time,reason,p){const exit=fill(px,p.side,false),gross=qty*(exit-p.entry)*p.side,exitFee=fee*qty*exit,net=gross-exitFee;equity+=gross-exitFee; p.realizedNet+=net;p.fees+=exitFee;p.closedQty+=qty;p.events.push({time,price:exit,qty,reason,net});return net;}
function finish(px,time,reason){if(!pos)return;const q=pos.qty-pos.closedQty;if(q>1e-12)closeQty(q,px,time,reason,pos);trades.push({side:pos.side===1?'LONG':'SHORT',entryTime:pos.time,exitTime:time,entry:pos.entry,exit:px,qty:pos.qty,gross:pos.realizedGross??pos.realizedNet+pos.fees,fees:pos.fees,net:pos.realizedNet,reason,barsHeld:pos.bars,partialTaken:pos.partialTaken,events:pos.events});pos=null;}
for(let i=period;i<c.length;i++){const sig=i-1,b=bb[sig],bar=c[i],h=hull[sig],h2=hull[sig-2];if(!b||!finite(h)||!finite(h2))continue;const side=h>h2?1:h<h2?-1:0;
if(pos){pos.bars++; // Existing stop/target are based only on the previous closed candle.
 const stop=pos.stop,target=pos.partialTaken?null:pos.target;let stopHit=pos.side===1?bar.l<=stop:bar.h>=stop,targetHit=target!==null&&(pos.side===1?target>pos.entry&&bar.h>=target:target<pos.entry&&bar.l<=target);
 // Conservative same-bar ordering: stop is assumed before target.
 if(stopHit){const stopFill=pos.side===1&&bar.o<stop?bar.o:pos.side===-1&&bar.o>stop?bar.o:stop;finish(stopFill,bar.t,'BB_DYNAMIC_SL');}
 else if(targetHit){const q=pos.qty*partial;closeQty(q,target,bar.t,'BB_PARTIAL_TP',pos);pos.partialTaken=true;}
 if(pos){const opposite=side!==0&&side!==pos.side;if(opposite){finish(bar.o,bar.t,'OPPOSITE_HULL_SIGNAL');}else{const candidate=pos.side===1?b.lower:b.upper;pos.stop=pos.side===1?Math.max(pos.stop,candidate):Math.min(pos.stop,candidate);}}
 }
 if(side){signals.push({time:bar.t,signalTime:c[sig].ct,side:side===1?'LONG':'SHORT'});if(!pos){const entry=fill(bar.o,side,true),stop=side===1?b.lower:b.upper,target=side===1?b.upper:b.lower;if((side===1&&stop>=entry)||(side===-1&&stop<=entry))continue;const qty=equity/entry,entryFee=fee*qty*entry;equity-=entryFee;pos={side,entry,time:bar.t,qty,bars:0,stop,target,partialTaken:false,closedQty:0,realizedNet:-entryFee,fees:entryFee,events:[{time:bar.t,price:entry,qty,reason:'ENTRY',net:-entryFee}]};}}
}
if(pos)finish(c.at(-1).c,c.at(-1).ct,'END_OF_DATA');return {config:{mode,length,period,mult,partialPct:partial*100,fee,slippage:slip,capital:initial,entry:'HULL_CLOSED_BAR_NEXT_OPEN',exit:'BB-B_PARTIAL_TP_DYNAMIC_OUTER_BAND_SL_RUNNER_OPPOSITE_HULL'},bands:bb,hull,signals,results:{...summarize(trades,initial),tradeLog:trades}};}
const api={bands,run};if(typeof module==='object')module.exports=api;else root.HullBBExit=api;
})(globalThis);
