import {isStaging} from "./environment";
const config=()=>process.env as Record<string,string|undefined>;
function settings(){
  const c=config(),staging=isStaging();
  const url=(staging?c.SHIFTZONE_STAGING_SUPABASE_URL:c.SUPABASE_URL||c.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/,"");
  const anon=staging?c.SHIFTZONE_STAGING_SUPABASE_ANON_KEY:c.SUPABASE_ANON_KEY||c.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service=staging?c.SHIFTZONE_STAGING_SUPABASE_SERVICE_ROLE_KEY:c.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!anon||!service)throw new Error("Variáveis do Supabase não configuradas");
  if(staging&&url===(c.SUPABASE_URL||c.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/,""))throw new Error("A homologação precisa de um Supabase separado");
  return {url,anon,service};
}
async function parse(response:Response){const text=await response.text(),data=text?JSON.parse(text):null;if(!response.ok)throw new Error(data?.message||data?.error_description||data?.error||"Falha no Supabase");return data}
export async function signInWithPassword(email:string,password:string){const {url,anon}=settings(),response=await fetch(`${url}/auth/v1/token?grant_type=password`,{method:"POST",headers:{apikey:anon,"content-type":"application/json"},body:JSON.stringify({email,password})}),data=await parse(response) as {user?:{id?:string;email?:string}};if(!data.user?.id)throw new Error("Não foi possível identificar a conta");return {id:data.user.id,email:data.user.email||email}}
export async function signUp(email:string,password:string,redirectTo:string){const {url,anon}=settings();return parse(await fetch(`${url}/auth/v1/signup`,{method:"POST",headers:{apikey:anon,"content-type":"application/json"},body:JSON.stringify({email,password,data:{shiftzone_tour_pending:true},options:{email_redirect_to:redirectTo}})})) as Promise<{user?:{id?:string};session?:unknown}>}
export async function sendRecovery(email:string,redirectTo:string){const {url,anon}=settings();return parse(await fetch(`${url}/auth/v1/recover`,{method:"POST",headers:{apikey:anon,"content-type":"application/json"},body:JSON.stringify({email,redirect_to:redirectTo})}))}
export async function updatePassword(accessToken:string,password:string){const {url,anon}=settings();return parse(await fetch(`${url}/auth/v1/user`,{method:"PUT",headers:{apikey:anon,authorization:`Bearer ${accessToken}`,"content-type":"application/json"},body:JSON.stringify({password})}))}
export async function db(path:string,init:RequestInit={}){const {url,service}=settings(),headers=new Headers(init.headers);headers.set("apikey",service);headers.set("authorization",`Bearer ${service}`);if(init.body)headers.set("content-type","application/json");return parse(await fetch(`${url}/rest/v1/${path}`,{...init,headers}))}

export async function onboardingStatus(userId:string,complete=false){
  const {url,service}=settings();
  const response=await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(userId)}`,{
    method:complete?"PUT":"GET",
    cache:"no-store",
    headers:{apikey:service,authorization:`Bearer ${service}`,"content-type":"application/json"},
    body:complete?JSON.stringify({user_metadata:{shiftzone_tour_pending:false}}):undefined,
  });
  const user=await parse(response) as {user_metadata?:{shiftzone_tour_pending?:boolean}};
  return user.user_metadata?.shiftzone_tour_pending===true;
}

export async function profileAccount(userId:string,changes?:{user_metadata?:Record<string,string|null>;password?:string}){
  const {url,service}=settings();
  return parse(await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(userId)}`,{
    method:changes?"PUT":"GET",
    cache:"no-store",
    headers:{apikey:service,authorization:`Bearer ${service}`,"content-type":"application/json"},
    body:changes?JSON.stringify(changes):undefined,
  })) as Promise<{id:string;email?:string;user_metadata?:{shiftzone_name?:string;shiftzone_avatar?:string}}>;
}
