"use client";

import {useEffect,useRef,useState} from "react";

const guides = {
  mensal: {
    title: "Visão mensal",
    steps: [
      {target:"month", title:"Período financeiro", text:"O painel abre no mês vigente. Use o seletor ou as setas para consultar outro período. Em + Novo mês, escolha se quer copiar contas fixas e parceladas ou começar sem contas."},
      {target:"balance", title:"Saldo após os gastos listados", text:"Mostra a renda fixa e os freelas menos todos os gastos cadastrados, inclusive os que ainda faltam pagar. A barra indica quanto da renda está comprometida."},
      {target:"income", title:"Renda bruta total", text:"Soma renda fixa e renda freelancer. Preencha o campo de renda fixa e saia dele para salvar. No modo Família, você pode informar a renda de cada pessoa."},
      {target:"freelance", title:"Rendas freelancer", text:"Toque no cartão e em + Adicionar trabalho freelancer. Registre nome e valor do trabalho e toque em Confirmar e salvar. O valor entra na renda do mês selecionado."},
      {target:"spending", title:"Total de gastos", text:"Confira quanto somam os lançamentos da agenda, pagos e pendentes. Para mudar o total, edite os valores das contas na agenda."},
      {target:"food", title:"Benefícios de alimentação", text:"Informe o valor recebido no campo de cada pessoa e saia do campo para salvar. O benefício é acompanhado separadamente da renda em dinheiro."},
      {target:"due", title:"Dívidas por vencimento", text:"Use + Adicionar novo vencimento para criar um grupo de contas por dia. Na busca, digite o nome de uma conta para encontrá-la."},
      {target:"expense", title:"Adicionar ou editar uma conta", text:"Toque em + Adicionar conta até dia… ou abra uma conta existente. Preencha nome, valor, vencimento e tipo. Para uma parcela, informe o número atual e o total. Use Confirmar e salvar."},
      {target:"payments", title:"Pagamentos do mês", text:"Veja o total pago, o valor pendente e o progresso. Para dar baixa, abra a conta, selecione Paga em Status do pagamento, informe a data e salve. Informações conferidas indica que você revisou o lançamento."},
      {target:"profile", title:"Perfil individual ou familiar", text:"Escolha Individual ou Família. Use Editar nomes para ajustar quem aparece nos campos de renda, benefícios e responsáveis."},
    ],
  },
  anual: {
    title: "Resumo anual",
    steps: [
      {target:"year", title:"Ano analisado", text:"Escolha o ano para consultar os períodos cadastrados nele."},
      {target:"annualMetrics", title:"Indicadores do ano", text:"Saldo acumulado é a diferença entre a renda e os gastos. Renda total inclui renda fixa e freelas. Gastos do ano reúne as contas do período, com o total já pago. Freelancers mostra quanto veio dos trabalhos extras."},
      {target:"chart", title:"Entradas x gastos", text:"Compare as barras de renda e gastos dos meses. O valor ao lado mostra o saldo de cada mês. Toque na linha para abrir a agenda mensal."},
      {target:"annualHighlights", title:"Destaques do ano", text:"Veja o melhor e o menor saldo, as parcelas ativas no mês mais recente e o total pendente nas contas cadastradas."},
      {target:"history", title:"Histórico de meses", text:"Toque no mês em Todos os meses para conferir as contas e pagamentos daquele período na Visão mensal."},
    ],
  },
  dados: {
    title: "Dados e backup",
    steps: [
      {target:"overview", title:"Dados armazenados", text:"Confira quantos meses, contas e trabalhos freelancer estão registrados na sua conta."},
      {target:"backup", title:"Backup completo", text:"Toque em Baixar backup completo e guarde o JSON em local seguro. Use esse arquivo se precisar recuperar os dados financeiros."},
      {target:"excel", title:"Exportar para Excel", text:"Toque em Baixar nova planilha Excel para consultar o resumo, as contas por vencimento e os detalhes de pagamentos e parcelas."},
      {target:"pdf", title:"Exportar mês em PDF", text:"Selecione o mês e toque em Baixar relatório PDF. O relatório inclui o resumo do período e as contas por vencimento."},
      {target:"restore", title:"Recuperar um backup", text:"Antes de continuar, baixe uma cópia dos dados atuais. Selecione um JSON gerado pelo ShiftZone, toque em Restaurar dados e confirme a substituição dos dados atuais."},
      {target:"import", title:"Analisar um extrato", text:"Escolha a conta e o mês de destino, envie OFX, CSV ou PDF com texto selecionável e toque em Analisar arquivo. Revise categorias e possíveis duplicidades. Os registros confirmados vão para Movimentações, que está temporariamente fora do menu."},
    ],
  },
  leitura: {
    title: "Leitura",
    steps: [
      {target:"readingMonth", title:"Mês analisado", text:"Escolha o mês no seletor. Os cartões são calculados a partir dos lançamentos e do histórico disponível."},
      {target:"insights", title:"Alertas e tendências", text:"Os cartões podem mostrar contas a conferir, parcelas perto do fim e mudanças nos gastos. A análise varia conforme os dados cadastrados."},
      {target:"insights", title:"Como chegamos nisso", text:"Abra essa seção de um cartão para ver quais valores e comparações deram origem à análise."},
      {target:"insights", title:"Próximo passo", text:"Veja a sugestão de ação no fim do cartão. Para atualizar as informações da análise, ajuste os lançamentos ou metas de origem."},
    ],
  },
  metas: {
    title: "Metas",
    steps: [
      {target:"createGoal", title:"Criar uma meta", text:"Toque em + Criar meta. Informe o nome, o valor desejado e o que já guardou. Use o aporte mensal, a data desejada ou ambos para planejar quando chegar ao valor."},
      {target:"goalMetrics", title:"Indicadores das metas", text:"Veja o total acumulado, o compromisso mensal, quantas metas estão no prazo e a estimativa do saldo após os aportes planejados."},
      {target:"goalProgress", title:"Progresso de uma meta", text:"No cartão, confira quanto já guardou, quanto falta, a previsão e o impacto estimado no orçamento."},
      {target:"goalProgress", title:"Registrar um aporte", text:"Na meta, toque em + Adicionar valor, informe o valor e a data e selecione Confirmar aporte. O valor entra no progresso e no histórico."},
      {target:"goalProgress", title:"Editar e vincular uma meta", text:"Use Editar para ajustar o valor, o aporte planejado, o prazo ou a prioridade. Se a meta for quitar dívida, você pode vinculá-la a uma dívida parcelada disponível."},
    ],
  },
};

type GuideModule = keyof typeof guides;

export default function DashboardGuide({module,ready=true,paused=false}:{module:GuideModule;ready?:boolean;paused?:boolean}){
  const {title,steps}=guides[module];
  const [step,setStep]=useState<number|null>(null);
  const [pending,setPending]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState(false);
  const help=useRef<HTMLDialogElement>(null);
  const current=step!==null&&step>=0?steps[step]:null;
  const target=current?.target;

  useEffect(()=>{
    if(module!=="mensal")return;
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
  },[module]);

  useEffect(()=>{
    if(!target||!ready||paused)return;
    const matches=Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`));
    const element=matches.find(item=>item.getClientRects().length>0);
    if(!element)return;
    element.classList.add("guideHighlight");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({block:"start",behavior:reduced?"instant":"smooth"});
    return ()=>element.classList.remove("guideHighlight");
  },[target,ready,paused]);

  function startAt(index:number){
    help.current?.close();
    setError(false);
    setStep(index);
  }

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
        <h2 id="guide-help-title">Guia de {title}</h2>
        <form method="dialog"><button aria-label="Fechar guia">×</button></form>
      </div>
      {steps.map((topic,index)=><details key={topic.title}>
        <summary>{topic.title}</summary>
        <p>{topic.text}</p>
        <button type="button" className="guideTopic" onClick={()=>startAt(index)}>Ver na tela</button>
      </details>)}
      <button type="button" className="guidePrimary" onClick={()=>startAt(0)}>{module==="mensal"?"Refazer tour":"Começar tour"}</button>
    </dialog>
    {step!==null&&ready&&!paused&&<aside className="guidePanel" aria-labelledby="guide-step-title">
      <div aria-live="polite">
        {current&&<span className="guideProgress">Etapa {step+1} de {steps.length}</span>}
        <h2 id="guide-step-title">{current?.title??"Vamos organizar seu primeiro mês?"}</h2>
        <p>{current?.text??"Veja como usar os campos da Visão mensal. As outras abas têm seus próprios tutoriais no botão Ajuda."}</p>
      </div>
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
