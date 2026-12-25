import React, { useState, useEffect } from 'react';

export function Clientes({ api, falha }) {
  const [itens, setItens] = useState(null);
  useEffect(() => { api('/api/admin/clientes').then(d => setItens(d.itens)).catch(e => { setItens([]); falha(e); }); }, []);
  if (!itens) return <p>Carregando…</p>;
  if (!itens.length) return <p>Nenhum cliente ainda. Use “Cadastrar como cliente” em um pedido.</p>;
  return itens.map(c => <article key={c.id}><h2>{c.nome}{c.empresa && ` · ${c.empresa}`}</h2><p>{c.contato}</p></article>);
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
