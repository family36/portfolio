import {parse,total,group,csv} from './data.mjs'
const $=id=>document.getElementById(id)
const money=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toLocaleString('en-US',{maximumFractionDigits:2})
const pct=n=>(100*n).toFixed(1)+'%',tone=n=>n<0?'neg':'pos'
const month=s=>'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[+s.slice(-2)-1]
const sample=parse(await (await fetch('sample.csv')).text())
let data,filtered
function options(id,items){
 const s=$(id),old=s.value
 s.replaceChildren(...items.map(([k,v])=>new Option(v,k)))
 if(items.some(([k])=>k===old))s.value=old
}
function setup(rows){
 data=rows
 $('source').textContent=rows===sample?'Sample data':'Local CSV'
 $('reset').hidden=rows===sample
 for(const id of ['year','period','region'])$(id).replaceChildren()
 options('year',[...new Set(rows.map(r=>r.month.slice(0,4)))].reverse().map(y=>[y,y]))
 render()
}
function render(){
 const year=data.filter(r=>r.month.startsWith($('year').value))
 const q=r=>'Q'+Math.ceil(+r.month.slice(-2)/3)
 options('period',[['','Full year'],...[...new Set(year.map(q))].map(v=>[v,v])])
 const period=year.filter(r=>!$('period').value||q(r)===$('period').value)
 options('region',[['','All regions'],...[...new Set(period.map(r=>r.region))].sort().map(v=>[v,v])])
 filtered=period.filter(r=>!$('region').value||r.region===$('region').value)
 const s=total(filtered),months=group(filtered,'month'),regions=group(filtered,'region').sort((a,b)=>b.rate-a.rate)
 $('range').textContent=months.length+' reported month'+(months.length===1?'':'s')+' · '+$('year').value
 $('stats').innerHTML=[['TOTAL SALES',money(s.actual)],['SALES TARGET',money(s.target)],['VARIANCE',(s.gap>0?'+':'')+money(s.gap),tone(s.gap)],['ATTAINMENT',pct(s.rate),tone(s.gap)]].map(([label,value,c])=>'<div class="metric"><span>'+label+'</span><strong class="'+(c||'')+'">'+value+'</strong></div>').join('')
 const rank=$('rank')
 rank.replaceChildren()
 const scale=Math.max(1.2,...regions.map(r=>r.rate))
 for(const r of regions){
  const line=document.createElement('div')
  line.className='region'
  const label=document.createElement('div')
  label.className='row'
  const name=document.createElement('b')
  name.textContent=r.name
  const gap=document.createElement('div')
  gap.className='muted'
  gap.textContent=r.gap===0?'On target':money(Math.abs(r.gap))+(r.gap>0?' above target':' below target')

  const rate=document.createElement('strong')
  rate.className=tone(r.gap)
  rate.textContent=pct(r.rate)
  label.append(name,rate)
  const meter=document.createElement('div')
  meter.className='meter'
  const bar=document.createElement('div')
  if(r.gap<0)bar.className='below'
  bar.style.width=r.rate/scale*100+'%'
  const marker=document.createElement('i')
  marker.style.left=100/scale+'%'
  meter.append(bar,marker)
  line.append(label,meter,gap)
  rank.append(line)
 }
 const low=regions.at(-1)
 $('insight').textContent=(s.gap===0?'Sales matched the target.':'Sales finished '+money(Math.abs(s.gap))+(s.gap>0?' above':' below')+' target.')+' '+(regions.length===1?'':regions[0].name+' led at '+pct(regions[0].rate)+' of target. '+(low.gap<0?low.name+' fell short by '+money(-low.gap)+'.':'All regions met their targets.'))
 $('count').textContent=filtered.length+' records'
 document.querySelector('tbody').innerHTML=filtered.map(r=>'<tr><td>'+r.month+'</td><td>'+r.region+'</td><td>'+money(r.actual)+'</td><td>'+money(r.target)+'</td><td class="'+tone(r.actual-r.target)+'">'+money(r.actual-r.target)+'</td><td>'+pct(r.actual/r.target)+'</td></tr>').join('')
 chart(months)
}
function chart(rows){
 const width=$('trend').clientWidth||600,h=width<480?190:226,step=(width-79)/Math.max(1,rows.length-1)
 const max=Math.max(...rows.flatMap(r=>[r.actual,r.target]))
 const unit=10**Math.floor(Math.log10(max/4)),top=Math.ceil(max/4/unit)*unit*4
 const x=i=>rows.length===1?width/2:56+step*i,y=v=>h+16-h*v/top
 let inner=''
 for(let i=0;i<=4;i++){
  const v=top*i/4
  inner+='<path stroke="#e1e8e1" d="M54 '+y(v)+'H'+(width-10)+'"/><text x="47" y="'+(y(v)+4)+'" text-anchor="end">$'+Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2}).format(v/100)+'</text>'
 }
 const path=k=>rows.map((r,i)=>(i?'L':'M')+x(i)+' '+y(r[k])).join(' ')
 inner+='<path fill="url(#green)" d="'+path('actual')+'L'+x(rows.length-1)+' '+y(0)+'H'+x(0)+'Z"/><path stroke="#db633a" stroke-width="2" stroke-dasharray="6 5" fill="none" d="'+path('target')+'"/><path stroke="#17745e" stroke-width="3" fill="none" d="'+path('actual')+'"/>'
 const describe=r=>month(r.name)+' · '+money(r.actual)+' sales / '+money(r.target)+' target'
 rows.forEach((r,i)=>{
  if(step>33||i%2===0)inner+='<text x="'+x(i)+'" y="'+(h+39)+'" text-anchor="middle">'+month(r.name)+'</text>'
  if(rows.length===1)inner+='<circle cx="'+x(i)+'" cy="'+y(r.target)+'" r="5" fill="#db633a"/>'
  inner+='<circle tabindex="0" data-i="'+i+'" aria-label="'+describe(r)+'" cx="'+x(i)+'" cy="'+y(r.actual)+'" r="5" fill="#17745e" stroke="white" stroke-width="2"/>'
 })
 $('trend').innerHTML='<svg height="'+(h+52)+'" fill="#59716a" font-size="11" aria-label="Monthly sales and targets"><defs><linearGradient id="green" x2="0" y2="1"><stop stop-color="#6fc7a1" stop-opacity=".4"/><stop offset="1" stop-color="#6fc7a1" stop-opacity=".02"/></linearGradient></defs>'+inner+'</svg>'
 $('tip').textContent=describe(rows.at(-1))
 for(const c of document.querySelectorAll('[data-i]'))c.onmouseenter=c.onfocus=c.onclick=()=>$('tip').textContent=describe(rows[c.dataset.i])
}
document.querySelectorAll('select').forEach(s=>s.onchange=render)
$('export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv(filtered)],{type:'text/csv;charset=utf-8'}))
 a.download='sales-'+$('year').value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('reset').onclick=()=>setup(sample)
$('print').onclick=()=>window.print()
const dialog=document.querySelector('dialog')
$('upload').onclick=()=>{$('error').textContent='';dialog.showModal()}
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>1000000)throw Error('Choose a file smaller than 1 MB.')
  const rows=parse(await file.text());setup(rows);dialog.close()
 }catch(err){$('error').textContent=err.message}
 e.target.value=''
}
setup(sample)
new ResizeObserver(()=>chart(group(filtered,'month'))).observe($('trend'))