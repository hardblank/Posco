"use client";

import {useRef,useState,type FormEvent} from "react";

type Profile={name:string;email:string;avatar:string|null;stagingUrl:string|null};

async function thumbnail(file:File){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>10*1024*1024)throw new Error("Escolha uma imagem JPG, PNG ou WebP de até 10 MB.");
  const image=await createImageBitmap(file);
  try{
    const canvas=document.createElement("canvas");
    const context=canvas.getContext("2d");
    if(!context)throw new Error("Não foi possível abrir a foto.");
    const side=Math.min(image.width,image.height);
    for(const size of [160,112,80]){
      canvas.width=canvas.height=size;
      context.fillStyle="#fff";
      context.fillRect(0,0,size,size);
      context.drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,size,size);
      const avatar=canvas.toDataURL("image/jpeg",0.68);
      if(avatar.length<=14000)return avatar;
    }
    throw new Error("A foto é muito detalhada. Escolha outra imagem.");
  }finally{image.close()}
}

export default function AccountSettings(){
  const dialog=useRef<HTMLDialogElement>(null);
  const [profile,setProfile]=useState<Profile|null>(null);
  const [avatarBusy,setAvatarBusy]=useState(false);
  const [busy,setBusy]=useState(false);
  const [feedback,setFeedback]=useState("");

  async function open(){
    setFeedback("");
    setProfile(null);
    dialog.current?.showModal();
    setBusy(true);
    try{
      const response=await fetch("/api/profile",{cache:"no-store"});
      if(!response.ok)throw new Error();
      setProfile(await response.json());
    }catch{setFeedback("Não foi possível carregar seu perfil. Feche e tente novamente.")}
    finally{setBusy(false)}
  }

  async function save(payload:object,success:string){
    setBusy(true);
    setFeedback("");
    try{
      const response=await fetch("/api/profile",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
      const result=await response.json();
      if(!response.ok){setFeedback(result.error||"Não foi possível salvar.");return false;}
      setFeedback(success);
      return true;
    }catch{setFeedback("Não foi possível salvar. Tente novamente.");return false;}
    finally{setBusy(false)}
  }

  async function changePassword(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget,data=new FormData(form);
    if(data.get("newPassword")!==data.get("confirmation")){setFeedback("As senhas novas precisam ser iguais.");return;}
    if(await save({action:"password",currentPassword:data.get("currentPassword"),newPassword:data.get("newPassword")},"Senha alterada."))form.reset();
  }

  return <div className="accountToolbar">
    <button type="button" className="accountGear" aria-label="Configurações do perfil" aria-haspopup="dialog" onClick={open}><span aria-hidden="true">⚙</span></button>
    <dialog ref={dialog} className="guideDialog accountDialog" aria-labelledby="account-title">
      <div className="guideHeading">
        <h2 id="account-title">Meu perfil</h2>
        <form method="dialog"><button type="submit" aria-label="Fechar configurações" disabled={busy||avatarBusy}>×</button></form>
      </div>
      {!profile&&busy&&<p>Carregando perfil…</p>}
      {profile&&<>
        <form onSubmit={event=>{event.preventDefault();void save({action:"profile",name:profile.name,avatar:profile.avatar},"Perfil atualizado.");}}>
          <fieldset disabled={busy||avatarBusy}>
            <div className="accountPhoto">
              {profile.avatar?<img src={profile.avatar} alt="Sua foto de perfil" width={64} height={64}/>:<span aria-hidden="true">{(profile.name||profile.email).slice(0,1).toUpperCase()}</span>}
              <label>Foto de perfil<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async event=>{
                const input=event.currentTarget,file=input.files?.[0];
                if(!file)return;
                setAvatarBusy(true);
                try{const avatar=await thumbnail(file);setProfile(current=>current?{...current,avatar}:current);setFeedback("");}
                catch(error){setFeedback(error instanceof Error?error.message:"Não foi possível abrir a foto.");}
                finally{input.value="";setAvatarBusy(false);}
              }}/></label>
              {profile.avatar&&<button type="button" onClick={()=>setProfile({...profile,avatar:null})}>Remover foto</button>}
            </div>
            <label>Nome<input autoComplete="name" maxLength={80} value={profile.name} onChange={event=>setProfile({...profile,name:event.target.value})}/></label>
            <label>E-mail da conta<input type="email" value={profile.email} readOnly/></label>
            <button className="guidePrimary" type="submit">Salvar perfil</button>
          </fieldset>
        </form>
        <details>
          <summary>Alterar senha</summary>
          <form onSubmit={changePassword}>
            <fieldset disabled={busy}>
              <label>Senha atual<input name="currentPassword" type="password" autoComplete="current-password" required/></label>
              <label>Nova senha<input name="newPassword" type="password" autoComplete="new-password" minLength={8} required/></label>
              <label>Confirmar nova senha<input name="confirmation" type="password" autoComplete="new-password" minLength={8} required/></label>
              <button className="guidePrimary" type="submit">Salvar nova senha</button>
            </fieldset>
          </form>
        </details>
        {profile.stagingUrl&&<a className="accountStageLink" href={profile.stagingUrl} target="_blank" rel="noopener noreferrer">Abrir homologação ↗</a>}
      </>}
      <p role="status">{feedback}</p>
    </dialog>
  </div>;
}
