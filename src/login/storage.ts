export type User={name:string;email:string;pass:string};
export function getUsers():User[]{
try{return JSON.parse(localStorage.getItem("azkari_users")||"[]")}catch{return []}
}
export function saveUsers(u:User[]){localStorage.setItem("azkari_users",JSON.stringify(u))}
export function getCurrent():User|null{
try{return JSON.parse(localStorage.getItem("azkari_current")||"null")}catch{return null}
}
export function setCurrent(u:User|null){
if(u) localStorage.setItem("azkari_current",JSON.stringify(u));
else localStorage.removeItem("azkari_current");
}
export const inputStyle={width:"100%",padding:14,borderRadius:14,border:"1px solid #C9A227",background:"#071F18",color:"#fff",fontSize:18,marginBottom:12,boxSizing:"border-box" as const};
