"use client";

import {useEffect,useRef,useState} from "react";

const steps=[
  {target:"month",title:"Escolha o período",text:"A Visão mensal abre no mês vigente. Use o seletor em Período financeiro para consultar outro mês ou + Novo mês para preparar um período futuro."},
  {target:"income",title:"Preencha sua renda fixa",text:"Informe quanto você recebe no campo de renda fixa. No modo Família, você pode preencher a renda de cada pessoa. O app salva quando você sai do campo."},
  {target:"expense",title:"Cadastre sua primeira conta",text:"Toque em + Adicionar conta até dia…, preencha o nome e o valor e selecione Confirmar e salvar. Você pode editar a conta e marcar como paga depois."},
  {target:null,title:"Explore as outras áreas",text:"Use o menu para acompanhar seu histórico, guardar uma cópia dos dados, entender seus gastos e organizar suas metas."},
];

const sections=[
  {title:"Visão mensal",summary:"Renda, contas e pagamentos do mês",text:"Escolha o período e preencha a renda fixa e as rendas freelancer. Na Agenda de contas, adicione ou edite contas por vencimento. Para registrar um pagamento, abra a conta, escolha Paga em Status do pagamento e salve. Use + Novo mês para preparar um período futuro."},
  {title:"Resumo anual",summary:"Comparação de entradas e gastos",text:"Escolha o ano para ver renda, gastos e saldo acumulado. Em Histórico, toque em um mês para abrir a agenda daquele período."},
  {title:"Dados e backup",summary:"Exportação e recuperação de dados",text:"Use Baixar backup completo para guardar o JSON usado na restauração. Você também pode baixar uma planilha Excel ou selecionar um mês e exportar em PDF. Antes de restaurar, baixe uma cópia dos dados atuais, pois eles serão substituídos."},
  {title:"Leitura",summary:"Análises dos seus lançamentos",text:"Escolha o mês para ver alertas e tendências com base nos dados cadastrados. Abra Como chegamos nisso para entender o cálculo e Próximo passo para consultar a sugestão."},
  {title:"Metas",summary:"Planejamento e registro de aportes",text:"Toque em + Criar meta e informe o valor desejado e o que já guardou. Para atualizar o progresso, use + Adicionar valor e depois Confirmar aporte."},
];

export default function DashboardGuide({ready,paused}:{ready:boolean;paused:boolean}){
  const [step,setStep]=useState<number|null>(null);
  const [pending,setPending]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState(false);
  const help=useRef<HTMLDialogElement>(null);
  const current=step!==null&&step>=0?steps[step]:null;
  const target=current?.target;

  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/onboarding",{signal:controller.signal})
      .then(async response=>{
        if(!response.ok)return;
        const status: {pending:boolean}=await response.json();
        if(status.pending&&!controller.signal.aborted){
          setPending(true);
          setStep(value=>value??-1);
        }
      })
      .catch(()=>{});
    return ()=>controller.abort();
  },[]);

  useEffect(()=>{
    if(!target||!ready||paused)return;
    const matches=Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`));
    const element=matches.find(item=>item.getClientRects().length>0);
    if(!element)return;
    element.classList.add("guideHighlight");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({block:"center",behavior:reduced?"instant":"smooth"});
    return ()=>element.classList.remove("guideHighlight");
  },[target,ready,paused]);

  async function finish(){
    if(pending){
      setSaving(true);
      setError(false);
      try{
        const response=await fetch("/api/onboarding",{method:"POST"});
        if(!response.ok)throw new Error();
        setPending(false);
      }catch{
        setError(true);
        return;
      }finally{
        setSaving(false);
      }
    }
    setStep(null);
  }

  return <>
    <button type="button" className="guideHelp" aria-haspopup="dialog" onClick={()=>help.current?.showModal()}>Ajuda</button>
    <dialog ref={help} className="guideDialog" aria-labelledby="guide-help-title">
      <div className="guideHeading">
        <h2 id="guide-help-title">Guia do ShiftZone</h2>
        <form method="dialog"><button aria-label="Fechar guia">×</button></form>
      </div>
      {sections.map(section=><details key={section.title}>
        <summary>{section.title}<small>{section.summary}</small></summary>
        <p>{section.text}</p>
      </details>)}
      <button type="button" className="guidePrimary" onClick={()=>{help.current?.close();setError(false);setStep(0)}}>Refazer tour</button>
    </dialog>
    {step!==null&&ready&&!paused&&<aside className="guidePanel" aria-labelledby="guide-step-title">
      <div aria-live="polite">
        {current&&<span className="guideProgress">Etapa {step+1} de {steps.length}</span>}
        <h2 id="guide-step-title">{current?.title??"Vamos organizar seu primeiro mês?"}</h2>
        <p>{current?.text??"O tour mostra onde informar sua renda e como cadastrar a primeira conta."}</p>
      </div>
      {step===steps.length-1&&<ul>{sections.slice(1).map(section=><li key={section.title}><strong>{section.title}</strong> · {section.summary}</li>)}</ul>}
      {error&&<p role="alert">Não conseguimos salvar sua escolha. Tente novamente.</p>}
      <div className="guideActions">
        <button type="button" disabled={saving} onClick={finish}>{step===-1?"Pular por agora":"Sair do tour"}</button>
        {step>0&&<button type="button" disabled={saving} onClick={()=>setStep(step-1)}>Voltar</button>}
        <button type="button" className="guidePrimary" disabled={saving} onClick={()=>step===steps.length-1?void finish():setStep(step+1)}>
          {step===-1?"Começar tour":step===steps.length-1?"Concluir":"Próximo"}
        </button>
      </div>
    </aside>}
  </>;
}
