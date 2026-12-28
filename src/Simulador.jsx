import React, { useState } from 'react';
import { preco } from './contratoCalc.js';
import { CATALOGO, NIVEIS, TAXA_PF } from './horas.js';

const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ITENS = Object.fromEntries(Object.values(CATALOGO).flatMap(([servico, itens]) =>
  Object.entries(itens).map(([nome, horas]) => [nome, { servico, horas }])));

export default function Simulador({ usar }) {
  const [escolha, setEscolha] = useState('Landing Page');
  const [nivel, setNivel] = useState('Básico');
  const [cliente, setCliente] = useState('PF');
  const [vh, explica] = NIVEIS[nivel];
  const { servico, horas } = ITENS[escolha];
  const mensalidade = escolha.includes('por mês');
  const taxa = cliente === 'PF' && !mensalidade ? TAXA_PF : 0;
  const valor = brl(preco(horas, vh, taxa)) + (mensalidade ? '/mês' : '');
  return <section id="precos"><h2>Quanto custa, em média</h2>
    <form onSubmit={e => { e.preventDefault(); usar(servico, `${valor} ${nivel} ${cliente}: ${escolha}`); }}>
      <label>Tipo de projeto<select value={escolha} onChange={e => setEscolha(e.target.value)}>
        {Object.entries(CATALOGO).map(([g, [, itens]]) => <optgroup key={g} label={g}>
          {Object.keys(itens).map(n => <option key={n}>{n}</option>)}</optgroup>)}</select></label>
      <label>Nível<select value={nivel} onChange={e => setNivel(e.target.value)}>
        {Object.keys(NIVEIS).map(n => <option key={n}>{n}</option>)}</select></label>
      <label>Cliente<select value={cliente} onChange={e => setCliente(e.target.value)}>
        <option value="PF">Pessoa física</option><option value="PJ">Empresa (CNPJ)</option></select></label>
      <article className="todo" aria-live="polite"><h3>{valor}</h3><p>{explica}</p>{taxa > 0 && <p>Inclui taxa de {brl(taxa)} para pessoa física.</p>}<p>Estimativa média. O valor final varia com a complexidade e os requisitos, e sai na proposta.</p></article>
      <button className="btn todo">Pedir orçamento com esta estimativa</button>
    </form></section>;
}
