import {useState} from "react";
export default function Tasbeeh(){
const [n,setN]=useState(0);
const [g,setG]=useState(33);
const beads=Array.from({length:33});
return(
<div style={{padding:"20px 20px 100px",direction:"rtl",background:"#071F18",minHeight:"100vh",color:"#fff",textAlign:"center"}}>
<h2 style={{color:"#2EC4A6"}}>السبحة الإلكترونية</h2>
<div style={{position:"relative",width:290,height:290,margin:"20px auto"}}>
{beads.map((_,i)=>{
const a=i*360/33*Math.PI/180;
return <span key={i} style={{position:"absolute",left:145+132*Math.cos(a)-8,top:145+132*Math.sin(a)-8,width:16,height:16,borderRadius:"50%",background:i<(n%33)?"#F5D67A":"#C9A227",border:"1px solid #071F18",zIndex:1}} />
})}
<div style={{position:"absolute",inset:24,borderRadius:"50%",background:"#0B3D2E",border:"6px solid #C9A227",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",zIndex:2}}>
<div style={{fontSize:90,color:"#2EC4A6",fontWeight:800,lineHeight:1}}>{n}</div>
<div style={{fontSize:20,marginTop:10}}>الهدف: {g}</div>
</div>
</div>
<div style={{display:"flex",justifyContent:"center",gap:16}}>
<button onClick={()=>setN(0)} style={{width:130,height:130,borderRadius:"50%",background:"#1E4A3A",color:"#fff",border:"2px solid #C9A227",fontSize:22}}>تصفير</button>
<button onClick={()=>setN(n+1)} style={{width:130,height:130,borderRadius:"50%",background:"#0B5A3A",color:"#fff",border:"3px dotted #F5D67A",fontSize:28,fontWeight:800}}>سبّح</button>
</div>
<div style={{display:"flex",justifyContent:"center",gap:10,marginTop:20}}>
{[33,100,500,1000].map(x=><button key={x} onClick={()=>{setG(x);setN(0)}} style={{padding:"12px 18px",borderRadius:14,background:g===x?"#2EC4A6":"#1E3A30",color:"#fff",border:"1px solid #C9A227",fontSize:18}}>{x}</button>)}
</div>
</div>
)}
