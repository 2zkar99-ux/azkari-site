import {useState} from "react";
import {getUsers,saveUsers,setCurrent,inputStyle,User} from "./storage";
export default function RegisterForm({onDone}:{onDone:(u:User)=>void}){
const [name,setName]=useState("");
const [email,setEmail]=useState("");
const [pass,setPass]=useState("");
const [msg,setMsg]=useState("");
function register(){
if(!name.trim()||!email.trim()||pass.length<4){setMsg("عبي الاسم والإيميل وكلمة سر 4 أحرف على الأقل");return}
const users=getUsers();
if(users.find(u=>u.email===email.trim())){setMsg("هذا الإيميل مسجل من قبل، سجل دخول");return}
const u={name:name.trim(),email:email.trim(),pass};
users.push(u);saveUsers(users);setCurrent(u);onDone(u);
}
return(<div>
<input style={inputStyle} placeholder="الاسم" value={name} onChange={e=>setName(e.target.value)} />
<input style={inputStyle} placeholder="الإيميل" value={email} onChange={e=>setEmail(e.target.value)} />
<input style={inputStyle} type="password" placeholder="كلمة السر" value={pass} onChange={e=>setPass(e.target.value)} />
{msg&&<p style={{color:"#F5D67A"}}>{msg}</p>}
<button onClick={register} style={{width:"100%",padding:14,borderRadius:14,background:"#0B5A3A",color:"#fff",border:"2px solid #C9A227",fontSize:20,fontWeight:800}}>إنشاء حساب</button>
</div>);
}
