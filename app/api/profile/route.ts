import {getUserId,unauthorized} from "../auth/session";
import {profileAccount,signInWithPassword} from "../supabase";
import {stagingLink} from "../environment";

const headers={"cache-control":"no-store"};
const error=(message:string,status:number)=>Response.json({error:message},{status,headers});

export async function GET(req:Request){
  const userId=await getUserId(req);
  if(!userId)return unauthorized();
  try{
    const account=await profileAccount(userId);
    const email=account.email??"";
    return Response.json({
      email,
      name:account.user_metadata?.shiftzone_name??"",
      avatar:account.user_metadata?.shiftzone_avatar??null,
      stagingUrl:stagingLink(email),
    },{headers});
  }catch{return error("Não foi possível carregar seu perfil.",502)}
}

export async function PATCH(req:Request){
  const userId=await getUserId(req);
  if(!userId)return unauthorized();
  const body=await req.json().catch(()=>null);
  if(!body||typeof body!=="object")return error("Revise os dados enviados.",400);
  try{
    if(body.action==="profile"){
      const name=typeof body.name==="string"?body.name.trim():"";
      const avatar=body.avatar;
      if(name.length>80||(avatar!==null&&(typeof avatar!=="string"||avatar.length>14000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar))))return error("Revise o nome e a foto.",400);
      await profileAccount(userId,{user_metadata:{shiftzone_name:name,shiftzone_avatar:avatar}});
      return Response.json({ok:true},{headers});
    }
    if(body.action==="password"){
      const {currentPassword,newPassword}=body;
      if(typeof currentPassword!=="string"||!currentPassword||typeof newPassword!=="string"||newPassword.length<8||new TextEncoder().encode(newPassword).length>72||currentPassword===newPassword)return error("Use uma senha nova com pelo menos 8 caracteres e até 72 bytes.",400);
      const account=await profileAccount(userId);
      const verified=await signInWithPassword(account.email??"",currentPassword).catch(()=>null);
      if(verified?.id!==userId)return error("A senha atual está incorreta.",403);
      await profileAccount(userId,{password:newPassword});
      return Response.json({ok:true},{headers});
    }
    return error("Opção inválida.",400);
  }catch{return error("Não foi possível salvar. Tente novamente.",502)}
}
