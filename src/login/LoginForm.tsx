import {useState} from "react";
import {getUsers,setCurrent,inputStyle,User} from "./storage";
export default function LoginForm({onDone}:{onDone:(u:User)=>void}){
const [email,setEmail]=useState("");
const [pass,setPass]=useState("");
const [msg,setMsg]=useState("");
function login(){
const u=getUsers().find(x=>x.email===email.trim()&&x.pass===pass);
if(!u){setMsg("الإيميل أو كلمة السر خطأ");return}
setCurrent(u);onDone(u);
}
return(<div>
<input style={inputStyle} placeholder="الإيميل" value={email} onChange={e=>setEmail(e.target.value)} />
<input style={inputStyle} type="password" placeholder="كلمة السر" value={pass} onChange={e=>setPass(e.target.value)} />
{msg&&<p style={{color:"#F5D67A"}}>{msg}</p>}
<button onClick={login} style={{width:"100%",padding:14,borderRadius:14,background:"#0B5A3A",color:"#fff",border:"2px solid #C9A227",fontSize:20,fontWeight:800}}>دخول</button>
</div>);
}
