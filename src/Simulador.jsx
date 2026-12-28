import React, { useState } from 'react';
import { VH, preco } from './contratoCalc.js';
import { CATALOGO } from './horas.js';

const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ITENS = Object.fromEntries(Object.values(CATALOGO).flatMap(([servico, itens]) =>
  Object.entries(itens).map(([nome, horas]) => [nome, { servico, horas }])));

export default function Simulador({ usar }) {
  const [escolha, setEscolha] = useState('Landing Page');
  const { servico, horas } = ITENS[escolha];
  const valor = brl(preco(horas, VH)) + (escolha.includes('por mês') ? '/mês' : '');
  return <section id="precos"><h2>Quanto custa, em média</h2>
    <form onSubmit={e => { e.preventDefault(); usar(servico, `${escolha}: ${valor}`); }}>
      <label>Tipo de projeto<select value={escolha} onChange={e => setEscolha(e.target.value)}>
        {Object.entries(CATALOGO).map(([g, [, itens]]) => <optgroup key={g} label={g}>
          {Object.keys(itens).map(n => <option key={n}>{n}</option>)}</optgroup>)}</select></label>
      <article aria-live="polite"><h3>{valor}</h3><p>Estimativa média. O valor final varia com a complexidade e os requisitos, e sai na proposta.</p></article>
      <button className="btn todo">Pedir orçamento com esta estimativa</button>
    </form></section>;
}
