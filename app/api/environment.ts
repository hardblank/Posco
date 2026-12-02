export const isStaging=()=>process.env.SHIFTZONE_ENV==="staging";
export const isDeveloper=(email:string)=>Boolean(email&&email.trim().toLowerCase()===process.env.SHIFTZONE_DEVELOPER_EMAIL?.trim().toLowerCase());

export function stagingLink(email:string){
  if(isStaging()||!isDeveloper(email)||!process.env.SHIFTZONE_STAGING_URL)return null;
  try{
    const url=new URL(process.env.SHIFTZONE_STAGING_URL);
    return url.protocol==="https:"&&!url.username&&!url.password?url.origin:null;
  }catch{return null}
}
