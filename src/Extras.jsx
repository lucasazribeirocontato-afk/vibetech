import React, { useState, useEffect } from 'react';

export function Clientes({ api, falha }) {
  const [itens, setItens] = useState(null);
  const [aviso, setAviso] = useState('');
  const carregar = () => api('/api/admin/clientes').then(d => setItens(d.itens)).catch(e => { setItens([]); falha(e); });
  useEffect(() => { carregar(); }, []);
  async function adicionar(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try { await api('/api/admin/clientes', 'POST', Object.fromEntries(new FormData(form))); form.reset(); setAviso('Cliente cadastrado.'); carregar(); }
    catch (x) { setAviso(x.message); falha(x); }
  }
  if (!itens) return <p>Carregando…</p>;
  return <>
    <details><summary>Adicionar cliente</summary><form onSubmit={adicionar}>
      {[['nome','Nome ou razão social',80,true],['contato','WhatsApp ou e-mail',120,true],['empresa','Nome fantasia',120],['documento','CPF ou CNPJ',18],['endereco','Endereço',200]]
        .map(([k, n, max, req]) => <label key={k}>{n}<input name={k} maxLength={max} required={req}/></label>)}
      <button>Salvar cliente</button></form></details>
    <p role="status">{aviso}</p>
    {!itens.length && <p>Nenhum cliente ainda.</p>}
    {itens.map(c => <article key={c.id}><h2>{c.nome}{c.empresa && ` · ${c.empresa}`}</h2><p>{c.contato}</p>
      {c.documento && <p>CPF/CNPJ: {c.documento}</p>}{c.endereco && <p>{c.endereco}</p>}</article>)}
  </>;
}

export function Senha({ api, falha, avisar }) {
  async function trocar(e) {
    e.preventDefault();
    const form = e.currentTarget, { atual, nova, repetir } = Object.fromEntries(new FormData(form));
    if (nova !== repetir) return avisar('As senhas novas não são iguais.');
    avisar('Salvando…');
    try { await api('/api/auth/senha', 'POST', { atual, nova }); form.reset(); avisar('Senha trocada.'); }
    catch (x) { falha(x); }
  }
  return <form onSubmit={trocar}>
    <label>Senha atual<input name="atual" type="password" autoComplete="current-password" required/></label>
    <label>Nova senha (12 a 72)<input name="nova" type="password" autoComplete="new-password" minLength="12" required/></label>
    <label>Repita a nova senha<input name="repetir" type="password" autoComplete="new-password" required/></label>
    <button>Trocar senha</button></form>;
}
