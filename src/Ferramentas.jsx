import React, { useState } from 'react';
import { VH, preco } from './contratoCalc.js';
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const num = s => Math.max(0, Number(String(s).replace(',', '.')) || 0);

const MENSAL = { Nenhuma: 0, 'Manutenção de site': 78, 'Gestão de bot': 156, 'Suporte de sistemas': 156, 'Hospedagem e monitoramento': 78,
  'Suporte técnico': 117, 'Suporte Discord': 117, 'Atualizações': 78, 'Consultoria': 78 };

export function Calculadora() {
  const [horas, setHoras] = useState('24'), [vh, setVh] = useState(String(VH)), [extra, setExtra] = useState('0'), [mensal, setMensal] = useState('Nenhuma');
  const h = num(horas), v = num(vh), ok = h > 0 && v > 0;
  return <form onSubmit={e => e.preventDefault()}>
    <label>Horas estimadas<input inputMode="decimal" value={horas} onChange={e => setHoras(e.target.value)}/></label>
    <label>Valor por hora (R$)<input inputMode="decimal" value={vh} onChange={e => setVh(e.target.value)}/></label>
    <label>Custos externos (R$)<input inputMode="decimal" value={extra} onChange={e => setExtra(e.target.value)}/></label>
    <label>Manutenção mensal<select value={mensal} onChange={e => setMensal(e.target.value)}>
      {Object.entries(MENSAL).map(([n, p]) => <option key={n} value={n}>{n}{p ? ` (${brl(p)})` : ''}</option>)}</select></label>
    {ok ? <article>
      <p>{h} h × {brl(v)} = {brl(h * v)}</p>
      <h2>Preço do serviço: {brl(preco(h, v))}</h2>
      <p>Custos externos (à parte): {brl(num(extra))}</p><p>Total com externos: {brl(preco(h, v) + num(extra))}</p>
      <p>Manutenção (por mês, à parte): {brl(MENSAL[mensal])}</p></article> : <p>Informe horas e valor por hora.</p>}
  </form>;
}

export const Manual = () => <article><h2>Manual dos contratos</h2><ol>
  <li>Cadastre o cliente na aba Clientes.</li>
  <li>Calcule o preço na aba Calculadora.</li>
  <li>Em Novo contrato, escolha o cliente, preencha tudo e clique em Gerar contrato.</li>
  <li>Revise o texto e clique em Salvar contrato. Cada número só pode ser usado uma vez.</li>
  <li>Salve em PDF e assine em <a href="https://assinador.iti.br" target="_blank" rel="noreferrer">assinador.iti.br</a>.</li>
  <li>Envie ao cliente para assinar o mesmo arquivo no Gov.br.</li>
  <li>Confira o arquivo devolvido em <a href="https://validar.iti.gov.br" target="_blank" rel="noreferrer">validar.iti.gov.br</a>.</li>
  <li>Na aba Contratos, atualize o status apenas com o que foi conferido.</li></ol>
  <p><b>Guarde os PDFs assinados:</b> eles são o documento oficial e não ficam no sistema. Para corrigir um contrato salvo, gere outro com novo número e marque o antigo como Cancelado.</p>
  <p>O modelo precisa de revisão jurídica antes do uso com clientes.</p></article>;
