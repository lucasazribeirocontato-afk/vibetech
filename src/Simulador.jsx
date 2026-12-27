import React, { useState } from 'react';
import { VH, preco } from './contratoCalc.js';
import { HORAS } from './horas.js';

const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Simulador({ usar }) {
  const opcoes = Object.entries(HORAS).filter(([, h]) => h > 0);
  const [escolha, setEscolha] = useState(opcoes[0]?.[0]);
  if (!opcoes.length) return null; // sem horas preenchidas, nada aparece no site
  const valor = brl(preco(HORAS[escolha], VH));
  return <section id="precos"><h2>Quanto custa, em média</h2>
    <form onSubmit={e => { e.preventDefault(); usar(escolha, `Estimativa do site: ${valor}`); }}>
      <label>Tipo de projeto<select value={escolha} onChange={e => setEscolha(e.target.value)}>
        {opcoes.map(([n]) => <option key={n}>{n}</option>)}</select></label>
      <article aria-live="polite"><h3>{valor}</h3><p>Estimativa média. O valor final sai na proposta.</p></article>
      <button className="btn todo">Pedir orçamento com esta estimativa</button>
    </form></section>;
}
