import React, { useState, useEffect } from 'react';
import modelo from './contrato.html?raw';
import modeloAntigo from './contrato-v1.html?raw';
import { VH, PF_ANTIGO, preco, preencher } from './contratoCalc.js';

// chave, rótulo, valor inicial
const CAMPOS = [['numero','Nº da proposta'],['data','Data da proposta'],['c_nome','Seu nome ou razão social'],['c_doc','Seu CPF/CNPJ'],['c_end','Seu endereço'],['c_email','Seu e-mail'],['c_tel','Seu telefone'],
['cli_nome','Cliente'],['cli_doc','CPF/CNPJ do cliente'],['cli_end','Endereço do cliente'],['cli_email','E-mail do cliente'],['cli_tel','Telefone do cliente'],
['servico','Serviço'],['entregaveis','Entregáveis'],['excluidos','Não incluído'],['inicio','Início (data ou condição)'],['prazo','Prazo (dias úteis)'],['horas','Horas estimadas'],['vh','Valor por hora (R$)',String(VH)],
['entrada','Entrada (%)','50'],['saldo','Na entrega (%)','50'],['forma','Forma de pagamento','PIX'],['multa','Multa por atraso (%)','2'],['juros','Juros ao mês (%)','1'],['dias_revisao','Dias para revisar','5'],['revisoes','Rodadas de revisão'],
['garantia','Garantia (dias)','30'],['horario','Horário de suporte'],['canal','Canal de suporte'],['resposta','Prazo de 1ª resposta'],['manutencao','Manutenção mensal','não contratada'],['custos','Custos externos'],['foro','Foro (cidade/UF)']];
const brl = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 2 });

export function montar(d) {
  const horas = Number(String(d.horas).replace(',', '.')), vh = Number(String(d.vh).replace(',', '.'));
  const antigo = d.regra !== '39', pf = antigo ? PF_ANTIGO : 0;
  return preencher(antigo ? modeloAntigo : modelo, { ...d, vh: brl(vh), pf: brl(pf), preco: brl(preco(horas, vh, pf)),
    data: d.data.split('-').reverse().join('/'), autorizo: d.portfolio ? 'X' : ' ', nao_autorizo: d.portfolio ? ' ' : 'X',
    pagamento: `${d.entrada}% no início e ${d.saldo}% na entrega, por ${d.forma}` });
}

export default function Contrato({ api, falha }) {
  const [clientes, setClientes] = useState([]);
  const [d, setD] = useState(() => Object.fromEntries(CAMPOS.map(([k, , v]) => [k, v || ''])));
  const [portfolio, setPortfolio] = useState(false);
  const [html, setHtml] = useState('');
  useEffect(() => { api('/api/admin/clientes').then(r => setClientes(r.itens)).catch(falha); }, []);
  const mudar = (k, v) => { setD(x => ({ ...x, [k]: v })); setHtml(''); };

  function gerar(e) {
    e.preventDefault();
    const horas = Number(d.horas.replace(',', '.')), vh = Number(d.vh.replace(',', '.'));
    if (!(horas > 0 && vh > 0)) return alert('Informe horas e valor por hora maiores que zero.');
    if (Number(d.entrada) + Number(d.saldo) !== 100) return alert('Entrada e entrega precisam somar 100%.');
    setHtml(montar({ ...d, portfolio, regra: '39' }));
  }
  async function salvar() {
    try { await api('/api/admin/contratos', 'POST', { dados: { ...d, portfolio, regra: '39' } }); alert('Contrato salvo.'); }
    catch (x) { alert(x.message); falha(x); }
  }

  return <>
    <form className="nao-imprime" onSubmit={gerar}>
      <label>Cliente cadastrado<select defaultValue="" onChange={e => { const c = clientes.find(x => x.id === Number(e.target.value)); if (!c) return; const email = c.contato.includes('@');
        Object.entries({ cli_nome: c.nome, cli_doc: c.documento || '', cli_end: c.endereco || '', cli_email: email ? c.contato : '', cli_tel: email ? '' : c.contato }).forEach(([k, v]) => mudar(k, v)); }}>
        <option value="">Escolher…</option>{clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
      {CAMPOS.map(([k, n]) => <label key={k}>{n}<input type={k === 'data' ? 'date' : 'text'} value={d[k]} onChange={e => mudar(k, e.target.value)} required/></label>)}
      <label>Cliente autoriza portfólio?<select value={portfolio ? 's' : 'n'} onChange={e => { setPortfolio(e.target.value === 's'); setHtml(''); }}><option value="n">Não</option><option value="s">Sim</option></select></label>
      <button>Gerar contrato</button>
    </form>
    {html && <>
      <div className="nao-imprime"><p>1. Revise. 2. Salve em PDF. 3. Assine em <a href="https://assinador.iti.br" target="_blank" rel="noreferrer">assinador.iti.br</a> e envie ao cliente. 4. Confira o arquivo devolvido em <a href="https://validar.iti.gov.br" target="_blank" rel="noreferrer">validar.iti.gov.br</a>.</p>
        <button onClick={salvar}>Salvar contrato</button> <button onClick={() => window.print()}>Imprimir / Salvar PDF</button></div>
      <div className="contrato" dangerouslySetInnerHTML={{ __html: html }}/></>}
  </>;
}
