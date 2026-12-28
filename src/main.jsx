import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import './s.css';
import Admin from './Admin.jsx';
import Privacidade from './Privacidade.jsx';
import Simulador from './Simulador.jsx';

const SITEKEY='0x4AAAAAAG4KeWpBkcOax55a'; // chave do site do Cloudflare Turnstile (pública)
const WA='https://wa.me/5551989595687?text='+encodeURIComponent('Olá! Vim pelo site da VIBE TECH e quero conversar sobre um projeto.');
const CONTATOS={'E-mail':'mailto:vibe.suporte.tech@gmail.com',WhatsApp:WA,Discord:'',Instagram:''};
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
const CAT={'VIBE TECH':'Empresa','TDT | Tropa da Turquia':'Site + Bot','Tchê Bot | Fora do Script':'Bot Discord','Bot Vila Kennedy':'Bot Discord','Alparone Ticket Bot':'Bot Discord','Mission Store':'E-commerce','VIBE Finance':'Sistema','VIBE OS':'Sistema','Meu Painel Pessoal':'Desktop','Entre Jeitos':'Audiovisual','Identidade de criador GTA RP':'Design'};
const ETAPAS=['Entendimento da necessidade','Planejamento da solução','Desenvolvimento','Testes e validação','Entrega e suporte'];
const TDT=['Site personalizado','Bot Discord integrado','Gerenciamento de membros e cargos','Sistemas de liderança','Tickets','Registros administrativos','Controle financeiro','Gerenciamento do cofre','Metas e acompanhamento de atividades'];

const Logo=()=><svg viewBox="0 0 100 48" width="50" aria-hidden="true" fill="currentColor"><path d="M0 0h16l20 30L52 8h48v9H80v31H68V17H57L36 48z"/></svg>;

function App(){
 const [rota,setRota]=useState(location.pathname);
 const [servico,setServico]=useState(SERVICOS[0][0]);
 const [status,setStatus]=useState('');
 const ts=useRef({id:null,token:''});
 const nova=()=>{if(SITEKEY&&window.turnstile&&ts.current.id!=null){window.turnstile.reset(ts.current.id);ts.current.token=''}};
 useEffect(()=>{
  if(!SITEKEY||rota==='/projetos/tdt')return;
  let on=true;
  const montar=()=>{const el=document.getElementById('ts');if(!on||!el||!window.turnstile)return;ts.current.token='';ts.current.id=window.turnstile.render(el,{sitekey:SITEKEY,callback:t=>{ts.current.token=t},'expired-callback':()=>{ts.current.token=''}})};
  if(window.turnstile)montar();else{let s=document.getElementById('tsjs');if(!s){s=document.createElement('script');s.id='tsjs';s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;document.head.appendChild(s)}s.addEventListener('load',montar)}
  return()=>{on=false;if(ts.current.id!=null&&window.turnstile)window.turnstile.remove(ts.current.id);ts.current.id=null};
 },[rota]);
 useEffect(()=>{const f=()=>setRota(location.pathname);addEventListener('popstate',f);return()=>removeEventListener('popstate',f)},[]);
 const ir=(p,id)=>e=>{e?.preventDefault();history.pushState({},'',p);setRota(p);setTimeout(()=>id?document.getElementById(id)?.scrollIntoView():scrollTo(0,0))};
 const L=({p='/',id,children,...r})=><a href={p+(id?'#'+id:'')} onClick={ir(p,id)} {...r}>{children}</a>;
 async function enviar(e){
  e.preventDefault();const f=e.currentTarget,d=new FormData(f);
  if(d.get('arquivo')?.size>1e6)return setStatus('O arquivo passa de 1 MB. Envie um menor.');
  if(SITEKEY){if(!ts.current.token)return setStatus('Confirme a verificação antes de enviar.');d.set('cf-turnstile-response',ts.current.token)}
  setStatus('Enviando…');
  try{const r=await fetch('/api/orcamentos',{method:'POST',body:d});if(!r.ok){const j=await r.json().catch(()=>({}));nova();return setStatus(j.erro||'Não foi possível enviar. Tente de novo.')}f.reset();nova();setStatus('Pedido enviado.')}
  catch{nova();setStatus('Não foi possível enviar. Escreva para vibe.suporte.tech@gmail.com.')}
 }
 return <>
 <header><L className="marca"><Logo/>VIBE TECH</L><nav><L id="sobre">Sobre</L><L id="servicos">Serviços</L><L id="portfolio">Portfólio</L><L id="precos">Preços</L><L id="contato">Contato</L><L id="orcamento" className="btn">Orçamento</L></nav></header>
 {rota==='/projetos/tdt'?<main>
  <section className="hero"><h1>TDT | Tropa da Turquia</h1><p>Projeto concluído. Desenvolvimento web, bot Discord e integração: um ecossistema digital que reúne plataforma web e bot personalizado.</p></section>
  <section><h2>O que foi desenvolvido</h2><ul className="grade">{TDT.map(t=><li key={t}>{t}</li>)}</ul><L id="orcamento" className="btn">Pedir um projeto assim</L></section>
 </main>:<main>
  <section className="hero"><div><h1>Tecnologia que transforma ideias em soluções.</h1><p>Sites, bots, sistemas e automações sob medida para pessoas, comunidades e negócios.</p><L id="portfolio" className="btn">Ver projetos</L><L id="orcamento" className="btn vazio">Solicitar orçamento</L></div>
   <div className="mock" aria-hidden="true"><div className="mock-top"><i/><i/><i/><b>Painel VIBE</b></div>
    {[['Tickets','Atendimento','ok','72%'],['Orçamentos','Novos pedidos','a','48%'],['Bot Discord','Online','ok','90%']].map(([t,d,c,w])=><div className="mock-row" key={t}><div><strong>{t}</strong><small>{d}</small></div><span className={'chip '+c}>{c==='ok'?'Ativo':'Novo'}</span><em style={{width:w}}/></div>)}</div></section>
  <section id="portfolio"><h2>Projetos</h2><div className="grade">{PROJETOS.slice(0,6).map(([t,d,itens,link])=><article key={t}><span className="tag">{CAT[t]}</span><h3>{t}</h3><p>{d}</p><ul>{itens.slice(0,3).map(i=><li key={i}>{i}</li>)}</ul>{link&&<L p={link}>Ver o case completo</L>}</article>)}</div>
   <h3 className="sub">Outros projetos</h3><div className="grade peq">{PROJETOS.slice(6).map(([t,d])=><article key={t}><span className="tag">{CAT[t]}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section>
  <section id="sobre"><h2>Sobre</h2><div className="grade">
   <article><h3>Missão</h3><p>Criar soluções digitais que resolvem necessidades reais.</p></article>
   <article><h3>Visão</h3><p>Ser uma parceira de tecnologia em quem se confia.</p></article>
   <article><h3>Valores</h3><p>Clareza, qualidade, inovação e compromisso.</p></article></div></section>
  <section id="servicos"><h2>Serviços</h2><div className="grade">{SERVICOS.map(([t,d,b])=><article key={t}><h3>{t}</h3><p>{d} {b}</p><a href="#orcamento" onClick={()=>setServico(t)}>Orçar este serviço</a></article>)}</div></section>
  <section><h2>Como trabalhamos</h2><ol>{ETAPAS.map(t=><li key={t}>{t}</li>)}</ol></section>
  <Simulador usar={(s,v)=>{setServico(s);const f=document.forms.namedItem('orcamento');f.elements.valor.value=v;document.getElementById('orcamento').scrollIntoView()}}/>
  <section id="orcamento"><h2>Solicite um orçamento</h2><form name="orcamento" onSubmit={enviar}>
   <label>Nome<input name="nome" required/></label><label>Contato<input name="contato" required/></label>
   <label>Empresa ou organização<input name="empresa"/></label><label>Serviço<select name="servico" value={servico} onChange={e=>setServico(e.target.value)}>{SERVICOS.map(s=><option key={s[0]}>{s[0]}</option>)}</select></label>
   <label className="todo">Descrição do projeto<textarea name="descricao" rows="4" required/></label>
   <label>Orçamento estimado<input name="valor"/></label><label>Prazo desejado<input name="prazo"/></label>
   <label className="todo">Arquivo (PDF, imagem ou documento, até 1 MB)<input type="file" name="arquivo" accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx"/></label>
   <div className="todo lgpd"><p>Usamos seus dados apenas para analisar e responder este pedido. Envie só o necessário: não inclua senhas, documentos pessoais ou dados sensíveis na descrição ou no arquivo. <a href="/privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a></p>
    <label className="aceite"><input type="checkbox" name="aceite" required/><span>Li a Política de Privacidade e concordo com o uso dos meus dados para atender esta solicitação.</span></label></div>
   {SITEKEY&&<div id="ts" className="todo"/>}<input name="site" hidden tabIndex="-1"/><button className="btn">Enviar pedido</button><p role="status">{status}</p></form></section>
  <section id="contato"><h2>Contato</h2><p>Prefere conversar antes de pedir o orçamento? Escreva pelo WhatsApp ou por e-mail.</p><a className="btn" href={WA} target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a><a className="btn vazio" href={CONTATOS['E-mail']}>Enviar e-mail</a><p className="dados"><span>(51) 98959-5687</span><span>vibe.suporte.tech@gmail.com</span></p></section>
 </main>}
 <a className="wa" href={WA} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp"><svg viewBox="0 0 24 24" width="20" aria-hidden="true" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><span>Falar no WhatsApp</span></a>
 <footer>{Object.entries(CONTATOS).filter(c=>c[1]).map(([n,u])=><a key={n} href={u}>{n}</a>)}<a href="/privacidade">Privacidade</a><span>VIBE TECH</span></footer>
 </>;
}
// O endereço do painel não fica escrito no código, só o hash dele. A proteção real é o login.
async function iniciar(){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(location.pathname.replace(/\/+$/,'')));
  const h=[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');
  return h==='0933dd205eb0190686188c3775a6470474ff34140e19f62ce2b74e5752893a27';
}
const raiz=createRoot(document.getElementById('root'));
iniciar().catch(()=>false).then(painel=>raiz.render(painel?<Admin/>:location.pathname.replace(/\/+$/,'')==='/privacidade'?<Privacidade/>:<App/>));
