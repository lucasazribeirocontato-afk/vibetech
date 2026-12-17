import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import './s.css';

const CONTATOS={'E-mail':'mailto:vibe.suporte.tech@gmail.com',WhatsApp:'',Discord:'',Instagram:''};
const SERVICOS=[
['Desenvolvimento web','Sites institucionais e comerciais.','Apresenta a marca e recebe contatos.'],
['Bots para Discord','Bots personalizados com tickets, cargos e registros.','Organiza a comunidade.'],
['Sistemas personalizados','Sistemas de gerenciamento e controle.','Segue o seu jeito de trabalhar.'],
['Dashboards administrativos','Painéis para acompanhar a operação.','Informação em um só lugar.'],
['Automações','Fluxos para tarefas repetitivas.','Menos trabalho manual.'],
['Integrações digitais','Conexão entre site, bot e outras ferramentas.','Dados sem retrabalho.']];
const ETAPAS=['Entendimento da necessidade','Planejamento da solução','Desenvolvimento','Testes e validação','Entrega e suporte'];
const TDT=['Site personalizado','Bot Discord integrado','Gerenciamento de membros e cargos','Sistemas de liderança','Tickets','Registros administrativos','Controle financeiro','Gerenciamento do cofre','Metas e acompanhamento de atividades'];

const Logo=()=><svg viewBox="0 0 100 48" width="50" aria-hidden="true" fill="currentColor"><path d="M0 0h16l20 30L52 8h48v9H80v31H68V17H57L36 48z"/></svg>;

function App(){
 const [rota,setRota]=useState(location.pathname);
 const [servico,setServico]=useState(SERVICOS[0][0]);
 const [status,setStatus]=useState('');
 useEffect(()=>{const f=()=>setRota(location.pathname);addEventListener('popstate',f);return()=>removeEventListener('popstate',f)},[]);
 const ir=(p,id)=>e=>{e?.preventDefault();history.pushState({},'',p);setRota(p);setTimeout(()=>id?document.getElementById(id)?.scrollIntoView():scrollTo(0,0))};
 const L=({p='/',id,children,...r})=><a href={p+(id?'#'+id:'')} onClick={ir(p,id)} {...r}>{children}</a>;
 async function enviar(e){
  e.preventDefault();const f=e.currentTarget,d=new FormData(f);
  if(d.get('arquivo')?.size>1e6)return setStatus('O arquivo passa de 1 MB. Envie um menor.');
  setStatus('Enviando…');
  try{const r=await fetch('/api/orcamentos',{method:'POST',body:d});if(!r.ok)throw 0;f.reset();setStatus('Pedido enviado.')}
  catch{setStatus('Não foi possível enviar. Escreva para vibe.suporte.tech@gmail.com.')}
 }
 return <>
 <header><L className="marca"><Logo/>VIBE TECH</L><nav><L id="sobre">Sobre</L><L id="servicos">Serviços</L><L p="/projetos/tdt">Portfólio</L><L id="orcamento" className="btn">Orçamento</L></nav></header>
 {rota==='/projetos/tdt'?<main>
  <section className="hero"><h1>TDT | Tropa da Turquia</h1><p>Projeto concluído. Desenvolvimento web, bot Discord e integração: um ecossistema digital que reúne plataforma web e bot personalizado.</p></section>
  <section><h2>O que foi desenvolvido</h2><ul className="grade">{TDT.map(t=><li key={t}>{t}</li>)}</ul><L id="orcamento" className="btn">Pedir um projeto assim</L></section>
 </main>:<main>
  <section className="hero"><Logo/><h1>Tecnologia que transforma ideias em soluções.</h1><p>Sites, bots, sistemas e automações sob medida para pessoas, comunidades e negócios.</p><L p="/projetos/tdt" className="btn">Ver projeto</L><L id="orcamento" className="btn vazio">Solicitar orçamento</L></section>
  <section><h2>Projeto em destaque</h2><L p="/projetos/tdt" className="case"><h3>Tropa da Turquia</h3><p>Plataforma web e bot Discord integrados.</p></L></section>
  <section id="sobre"><h2>Sobre</h2><div className="grade">
   <article><h3>Missão</h3><p>Criar soluções digitais que resolvem necessidades reais.</p></article>
   <article><h3>Visão</h3><p>Ser uma parceira de tecnologia em quem se confia.</p></article>
   <article><h3>Valores</h3><p>Clareza, qualidade, inovação e compromisso.</p></article></div></section>
  <section id="servicos"><h2>Serviços</h2><div className="grade">{SERVICOS.map(([t,d,b])=><article key={t}><h3>{t}</h3><p>{d} {b}</p><a href="#orcamento" onClick={()=>setServico(t)}>Orçar este serviço</a></article>)}</div></section>
  <section><h2>Como trabalhamos</h2><ol>{ETAPAS.map(t=><li key={t}>{t}</li>)}</ol></section>
  <section id="orcamento"><h2>Solicite um orçamento</h2><form name="orcamento" onSubmit={enviar}>
   <label>Nome<input name="nome" required/></label><label>Contato<input name="contato" required/></label>
   <label>Empresa ou organização<input name="empresa"/></label>
   <label>Serviço<select name="servico" value={servico} onChange={e=>setServico(e.target.value)}>{SERVICOS.map(s=><option key={s[0]}>{s[0]}</option>)}</select></label>
   <label className="todo">Descrição do projeto<textarea name="descricao" rows="4" required/></label>
   <label>Orçamento estimado<input name="valor"/></label><label>Prazo desejado<input name="prazo"/></label>
   <label className="todo">Arquivo (até 1 MB)<input type="file" name="arquivo"/></label>
   <input name="site" hidden tabIndex="-1"/><button className="btn">Enviar pedido</button><p role="status">{status}</p></form></section>
 </main>}
 <footer>{Object.entries(CONTATOS).filter(c=>c[1]).map(([n,u])=><a key={n} href={u}>{n}</a>)}<span>VIBE TECH</span></footer>
 </>;
}
createRoot(document.getElementById('root')).render(<App/>);
