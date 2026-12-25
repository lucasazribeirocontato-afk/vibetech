import React, { useState, useEffect } from 'react';
import { montar } from './Contrato.jsx';
const ST = { preparando:'Preparando documento', aguardando_cliente:'Aguardando assinatura do cliente', assinado_cliente:'Assinado pelo cliente', aguardando_vibe:'Aguardando assinatura da VIBE TECH', assinado_ambos:'Assinado por ambas as partes', aguardando_validacao:'Aguardando validação', validado:'Validado', cancelado:'Cancelado' };

export default function Contratos({ api, falha }) {
  const [itens, setItens] = useState(null), [ver, setVer] = useState(null), [busca, setBusca] = useState('');
  const carregar = () => api('/api/admin/contratos').then(r => setItens(r.itens)).catch(e => { setItens([]); falha(e); });
  useEffect(() => { carregar(); }, []);
  async function mudar(c, status) {
    if (!confirm(`Marcar o contrato ${c.numero} como "${ST[status]}"? Só marque o que você conferiu.`)) return;
    try { await api('/api/admin/contratos', 'PATCH', { id: c.id, status }); carregar(); } catch (e) { falha(e); }
  }
  if (!itens) return <p>Carregando…</p>;
  if (ver) return <>
    <div className="nao-imprime topo"><button onClick={() => setVer(null)}>Voltar</button><button onClick={() => window.print()}>Imprimir / Salvar PDF</button></div>
    <div className="contrato" dangerouslySetInnerHTML={{ __html: montar(JSON.parse(ver.dados)) }}/></>;
  const lista = itens.filter(c => `${c.numero} ${c.cliente}`.toLowerCase().includes(busca.toLowerCase()));
  return <>
    <input aria-label="Buscar contrato" placeholder="Buscar por número ou cliente" value={busca} onChange={e => setBusca(e.target.value)}/>
    {!lista.length && <p>Nenhum contrato encontrado.</p>}
    {lista.map(c => <article key={c.id}><h2>{c.numero} · {c.cliente}</h2>
      <small>Salvo em {new Date(c.criado_em.replace(' ', 'T') + 'Z').toLocaleDateString('pt-BR')}</small>
      <label>Status<select value={c.status} onChange={e => mudar(c, e.target.value)}>{Object.entries(ST).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
      <p><button onClick={() => setVer(c)}>Ver contrato</button></p></article>)}
  </>;
}
