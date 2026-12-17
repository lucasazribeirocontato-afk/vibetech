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
const PROJETOS=[
['VIBE TECH','Marca e produtos da própria empresa.',['Identidade visual','Site institucional','Site V2 com portfólio, serviços, orçamentos e painel admin','Bot Discord de atendimento, vendas e gestão de serviços']],
['TDT | Tropa da Turquia','Ecossistema com site e bot integrados.',['Bot V1/V2 de gerenciamento','Bot V3 com cofre, vendas, repasses, aprovações e dashboard','Membros, cargos, liderança, tickets, registros e metas','Controle financeiro e contabilidade do cofre'],'/projetos/tdt'],
['Tchê Bot | Fora do Script','Bot para comunidade de GTA RP.',['Tickets e atendimento','Cargos e membros','Ferramentas administrativas']],
['Bot Vila Kennedy','Bot administrativo para organização de GTA RP.',['Recrutamento, suporte e denúncias','Hierarquia e liderança','Logs, eventos, metas e rankings','Dashboard web']],
['Alparone Ticket Bot','Atendimento no Discord com estilo italiano.',['Sistema de tickets','Mensagens e identidade personalizadas']],
['Mission Store','Loja virtual de streetwear cristão.',['Catálogo e categorias','Carrinho e pedidos','Checkout pelo WhatsApp','Banco de dados']],
['VIBE Finance','Gestão financeira pessoal.',['Receitas, despesas e investimentos','Metas e limites por categoria','Gráficos, relatórios e planilhas']],
['VIBE OS','Launcher central de projetos.',['Acesso à VIBE TECH, Mission Store e VIBE Finance','Menu de inicialização']],
['Meu Painel Pessoal','Aplicação desktop com Electron, React e SQLite.',['Controle financeiro','Gráficos e indicadores','Informações pessoais']],
['Entre Jeitos','Audiovisual educativo para crianças de 4 a 6 anos.',['Personagens de letras, animais e objetos','Animações 3D e vídeos musicais','Identidade visual e logotipo']],
['Identidade de criador GTA RP','Visual urbano em vermelho, preto e branco.',['Identidade para Twitch e MTA RP','Avatar personalizado','Artes e efeitos visuais']]];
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
 <header><L className="marca"><Logo/>VIBE TECH</L><nav><L id="sobre">Sobre</L><L id="servicos">Serviços</L><L id="portfolio">Portfólio</L><L id="orcamento" className="btn">Orçamento</L></nav></header>
 {rota==='/projetos/tdt'?<main>
  <section className="hero"><h1>TDT | Tropa da Turquia</h1><p>Projeto concluído. Desenvolvimento web, bot Discord e integração: um ecossistema digital que reúne plataforma web e bot personalizado.</p></section>
  <section><h2>O que foi desenvolvido</h2><ul className="grade">{TDT.map(t=><li key={t}>{t}</li>)}</ul><L id="orcamento" className="btn">Pedir um projeto assim</L></section>
 </main>:<main>
  <section className="hero"><Logo/><h1>Tecnologia que transforma ideias em soluções.</h1><p>Sites, bots, sistemas e automações sob medida para pessoas, comunidades e negócios.</p><L id="portfolio" className="btn">Ver projetos</L><L id="orcamento" className="btn vazio">Solicitar orçamento</L></section>
  <section id="portfolio"><h2>Projetos</h2><div className="grade">{PROJETOS.map(([t,d,itens,link])=><article key={t}><h3>{t}</h3><p>{d}</p><ul>{itens.map(i=><li key={i}>{i}</li>)}</ul>{link&&<L p={link}>Ver o case completo</L>}</article>)}</div></section>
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
