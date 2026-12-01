import {getUserId,unauthorized} from "../auth/session";
import {onboardingStatus} from "../supabase";

async function handle(req:Request,complete=false){
  const userId=await getUserId(req);
  if(!userId)return unauthorized();
  const headers={"cache-control":"no-store"};
  try{
    return Response.json({pending:await onboardingStatus(userId,complete)},{headers});
  }catch{
    return Response.json({error:"Não foi possível acessar o status do tour."},{status:502,headers});
  }
}

export function GET(req:Request){return handle(req)}
export function POST(req:Request){return handle(req,true)}
