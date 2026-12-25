import React, { useState, useEffect, useCallback } from 'react';
import './admin.css';
import { Clientes, Senha } from './Extras.jsx';
import Contrato from './Contrato.jsx';
import Contratos from './Contratos.jsx';
import { Calculadora, Manual } from './Ferramentas.jsx';

const STATUS = { novo:'Novo', em_analise:'Em análise', aguardando_info:'Aguardando informações', proposta_enviada:'Proposta enviada', aprovado:'Aprovado', recusado:'Recusado', cancelado:'Cancelado' };

async function api(url, method = 'GET', corpo) {
  const r = await fetch(url, { method, headers: corpo && { 'Content-Type': 'application/json' }, body: corpo && JSON.stringify(corpo) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.erro || 'Falha no servidor. Tente de novo.'), { status: r.status });
  return d;
}

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [msg, setMsg] = useState('');
  const [aba, setAba] = useState('orcamentos');
  const [itens, setItens] = useState(null);
  const [filtro, setFiltro] = useState({ status: '', busca: '', pagina: 1 });
  const [temMais, setTemMais] = useState(false);

  useEffect(() => { api('/api/auth/me').then(setUser).catch(() => setUser(null)); }, []);
  const falha = e => { if (e.status === 401) setUser(null); setMsg(e.message); };
  const carregar = useCallback(() => {
    setItens(null);
    api('/api/admin/orcamentos?' + new URLSearchParams(filtro))
      .then(d => { setItens(d.itens); setTemMais(d.temMais); }).catch(e => { setItens([]); falha(e); });
  }, [filtro]);
  useEffect(() => { if (user) carregar(); }, [user, carregar]);

  async function entrar(e) {
    e.preventDefault(); setMsg('Entrando…');
    try { setUser(await api('/api/auth/login', 'POST', Object.fromEntries(new FormData(e.currentTarget)))); setMsg(''); }
    catch (x) { setMsg(x.message); }
  }
  const sair = () => api('/api/auth/logout', 'POST').then(() => { setUser(null); setItens(null); setMsg(''); }).catch(falha);
  async function mudar(o, status) {
    if (!confirm(`Mudar o pedido de ${o.nome} para "${STATUS[status]}"?`)) return;
    try { await api('/api/admin/orcamentos', 'PATCH', { id: o.id, status }); setMsg('Status atualizado.'); carregar(); }
    catch (x) { falha(x); }
  }

  async function cadastrar(o) {
    try { await api('/api/admin/clientes', 'POST', { orcamento_id: o.id }); setMsg('Cliente cadastrado.'); }
    catch (x) { falha(x); }
  }

  if (user === undefined) return <div className="adm"><p>Carregando…</p></div>;
  if (!user) return <div className="adm login"><h1>VIBE TECH</h1><form onSubmit={entrar}>
    <label>E-mail<input name="email" type="email" autoComplete="username" required/></label>
    <label>Senha<input name="senha" type="password" autoComplete="current-password" required/></label>
    <button>Entrar</button><p role="status">{msg}</p></form></div>;

  return <div className="adm">
    <div className="topo"><h1>VIBE TECH</h1><span>{user.nome}</span><button onClick={sair}>Sair</button></div>
    <nav className="topo">{[['orcamentos','Orçamentos'],['clientes','Clientes'],['contrato','Novo contrato'],['contratos','Contratos'],['calculadora','Calculadora'],['manual','Manual'],['senha','Trocar senha']].map(([v, n]) =>
      <button key={v} aria-current={aba === v ? 'page' : undefined} onClick={() => { setAba(v); setMsg(''); }}>{n}</button>)}</nav>
    <p role="status">{msg}</p>
    {aba === 'clientes' && <Clientes api={api} falha={falha}/>}
    {aba === 'contrato' && <Contrato api={api} falha={falha}/>}
    {aba === 'contratos' && <Contratos api={api} falha={falha}/>}
    {aba === 'calculadora' && <Calculadora/>}
    {aba === 'manual' && <Manual/>}
    {aba === 'senha' && <Senha api={api} falha={falha} avisar={setMsg}/>}
    {aba === 'orcamentos' && <>
    <div className="filtros">
      <form onSubmit={e => { e.preventDefault(); setFiltro({ ...filtro, busca: e.currentTarget.busca.value, pagina: 1 }); }}>
        <input name="busca" aria-label="Buscar" placeholder="Nome, contato ou empresa"/><button>Buscar</button></form>
      <select aria-label="Filtrar por status" value={filtro.status} onChange={e => setFiltro({ ...filtro, status: e.target.value, pagina: 1 })}>
        <option value="">Todos os status</option>{Object.entries(STATUS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
    </div>
    {!itens ? <p>Carregando…</p> : !itens.length ? <p>Nenhum pedido encontrado.</p> : itens.map(o => <article key={o.id}>
      <h2>{o.nome}{o.empresa && ` · ${o.empresa}`}</h2>
      <small>#{o.id} · {new Date(o.criado_em.replace(' ', 'T') + 'Z').toLocaleString('pt-BR')} · {o.servico}</small>
      <p><b>Contato:</b> {o.contato}</p>{o.documento && <p><b>CPF/CNPJ:</b> {o.documento}</p>}{o.endereco && <p><b>Endereço:</b> {o.endereco}</p>}<p className="texto">{o.descricao}</p>
      {(o.valor || o.prazo) && <p><b>Estimativa:</b> {o.valor || '—'} · <b>Prazo:</b> {o.prazo || '—'}</p>}
      {o.arquivo_nome && <p><b>Anexo:</b> {o.arquivo_nome} (download ainda não disponível)</p>}
      <label>Status<select value={o.status} onChange={e => mudar(o, e.target.value)}>
        {Object.entries(STATUS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
      <p><button onClick={() => cadastrar(o)}>Cadastrar como cliente</button></p>
    </article>)}
    <div className="topo">
      {filtro.pagina > 1 && <button onClick={() => setFiltro({ ...filtro, pagina: filtro.pagina - 1 })}>Anterior</button>}
      {temMais && <button onClick={() => setFiltro({ ...filtro, pagina: filtro.pagina + 1 })}>Próxima</button>}
    </div></>}
  </div>;
}
