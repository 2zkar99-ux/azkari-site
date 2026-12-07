import { supabase } from "../lib/supabase"
import { useState, useEffect } from "react";
const GOOGLE_CLIENT_ID = "ضع_هنا_Client_ID_من_جوجل";
function decodeJwt(t: string){ try{ const b=t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"); return JSON.parse(atob(b)); }catch{ return null; } }

export default function LoginPage(){
  const [tab,setTab]=useState<"login"|"register">("login");
  const [user,setUser]=useState<any>(()=>{ try{ return JSON.parse(localStorage.getItem("azkari_current_user")||"null"); }catch{ return null; } });
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [pass,setPass]=useState(""); const [show,setShow]=useState(false); const [msg,setMsg]=useState("");

  useEffect(()=>{
    if(!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes("ضع_هنا")) return;
    const s=document.createElement("script"); s.src="https://accounts.google.com/gsi/client"; s.async=true;
    s.onload=()=>{ // @ts-ignore
      window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback:(res:any)=>{ const d=decodeJwt(res.credential); if(!d) return; const u={name:d.name,email:d.email,picture:d.picture,provider:"google"}; localStorage.setItem("azkari_current_user",JSON.stringify(u)); setUser(u); } });
    };
    document.body.appendChild(s);
  },[]);

  const googleLogin=async()=>{ await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:"https://azkari-site-murex.vercel.app"}}) };

  const submit=(e:any)=>{
    e.preventDefault();
    if(!email.trim()||!pass.trim()){ setMsg("اكتب الإيميل وكلمة السر"); return; }
    if(tab==="register"){
      if(!name.trim()){ setMsg("اكتب اسمك"); return; }
      const users=JSON.parse(localStorage.getItem("azkari_users")||"[]");
      if(users.find((u:any)=>u.email===email.trim())){ setMsg("هذا الإيميل مسجل من قبل"); return; }
      users.push({name:name.trim(),email:email.trim(),password:pass}); localStorage.setItem("azkari_users",JSON.stringify(users));
      const u={name:name.trim(),email:email.trim(),provider:"email"}; localStorage.setItem("azkari_current_user",JSON.stringify(u)); setUser(u);
    } else {
      const users=JSON.parse(localStorage.getItem("azkari_users")||"[]");
      const u=users.find((x:any)=>x.email===email.trim()&&x.password===pass);
      if(!u){ setMsg("الإيميل أو كلمة السر غير صحيحة"); return; }
      const uu={name:u.name,email:u.email,provider:"email"}; localStorage.setItem("azkari_current_user",JSON.stringify(uu)); setUser(uu);
    }
  };

  const input:any={ width:"100%", background:"#0a2e22", color:"#fff", border:"1.5px solid #c9a227", borderRadius:"20px", padding:"20px 18px", fontSize:"22px", outline:"none", textAlign:"right", boxSizing:"border-box" };
  const tabBtn=(a:boolean):any=>({ flex:1, padding:"18px", borderRadius:"20px", border:"1.5px solid #c9a227", cursor:"pointer", fontSize:"26px", background: a ? "#2ec4a8" : "#123f32", color:"#fff" });

  if(user) return (
    <div style={{ minHeight:"70vh", padding:"10px 14px 20px", direction:"rtl", background:"#06281e", display:"flex", justifyContent:"center" }}>
      <div style={{ width:"100%", maxWidth:480, background:"#0e3d2e", border:"1.5px solid #c9a227", borderRadius:"28px", padding:"26px 20px", textAlign:"center" }}>
        {user.picture && <img src={user.picture} alt="" style={{width:84,height:84,borderRadius:"50%",border:"3px solid #c9a227"}}/>}
        <h2 style={{color:"#fff"}}>أهلاً بك {user.name}</h2><p style={{color:"#d7e8df"}}>{user.email}</p>
        <p style={{color:"#ffd97a"}}>دخولك محفوظ، ما بيطلع حتى لو سكرت الموقع</p>
        <button onClick={()=>{ localStorage.removeItem("azkari_current_user"); setUser(null); }} style={{background:"#2ec4a8",color:"#fff",border:"1.5px solid #c9a227",borderRadius:"20px",padding:"16px 26px",fontSize:20,fontWeight:"bold",cursor:"pointer"}}>تسجيل خروج</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"80vh", padding:"10px 14px 20px", direction:"rtl", background:"#06281e" }}>
      <h1 style={{ textAlign:"center", color:"#2ec4a8", fontSize:44, margin:"8px 0 10px" }}>تسجيل دخول</h1>
      <div style={{ width:"100%", maxWidth:480, margin:"0 auto", background:"#0e3d2e", border:"1.5px solid #c9a227", borderRadius:"28px", padding:"20px 18px 26px" }}>
        <div style={{ display:"flex", gap:12 }}>
          <button onClick={()=>{setTab("register");setMsg("");}} style={tabBtn(tab==="register")}>حساب جديد</button>
          <button onClick={()=>{setTab("login");setMsg("");}} style={tabBtn(tab==="login")}>دخول</button>
        </div>

        <button onClick={googleLogin} style={{ width:"100%", marginTop:10, background:"#0a2e22", color:"#fff", border:"1.5px solid #c9a227", borderRadius:"20px", padding:"16px", fontSize:20, display:"flex", justifyContent:"center", alignItems:"center", gap:10, cursor:"pointer" }}><span style={{fontWeight:"bold",fontSize:24,background:"#fff",color:"#000",width:32,height:32,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center"}}>G</span> المتابعة باستخدام جوجل</button>

        <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:10, marginTop:10 }}>
          {tab==="register" && <input style={input} placeholder="الاسم" value={name} onChange={e=>setName(e.target.value)} />}
          <input style={input} placeholder="الإيميل" type="email" dir="ltr" value={email} onChange={e=>setEmail(e.target.value)} />
          <div style={{ position:"relative" }}>
            <input style={{...input, paddingLeft:60}} placeholder="كلمة السر" type={show?"text":"password"} value={pass} onChange={e=>setPass(e.target.value)} />
            <button type="button" onClick={()=>setShow(!show)} style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", background:"#c9a227", border:"none", borderRadius:12, padding:"8px 10px", cursor:"pointer", fontWeight:"bold" }}>{show?"إخفاء":"إظهار"}</button>
          </div>
          <button type="submit" style={{ background:"#1d7a5f", color:"#fff", border:"1.5px solid #c9a227", borderRadius:"20px", padding:"12px", fontSize:22, fontWeight:"bold", cursor:"pointer" }}>{tab==="login"?"دخول":"إنشاء حساب"}</button>
        </form>
        {msg && <p style={{ textAlign:"center", color:"#ffd97a", marginTop:14, fontSize:17 }}>{msg}</p>}
        <p style={{ textAlign:"center", color:"#d7e8df", marginTop:16, fontSize:18 }}>حسابك محفوظ في السحابة.</p>
      </div>
    </div>
  );
}
