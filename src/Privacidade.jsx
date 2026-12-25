import React from 'react';
import './admin.css';
const S = [
  ['Quais dados coletamos', 'Nome, contato, empresa, descrição do pedido, estimativa de valor e prazo e arquivo anexado. CPF/CNPJ e endereço são opcionais. Para limitar abusos, guardamos um código derivado do endereço IP.'],
  ['Para que usamos', 'Responder ao pedido, preparar orçamento e contrato, prestar o serviço e proteger o site. Não vendemos dados.'],
  ['Com quem são compartilhados', 'Usamos a Cloudflare para hospedagem, banco de dados e verificação anti-robô. Quando o aviso no celular está ativo, o nome e o serviço pedido passam pelo serviço ntfy.'],
  ['Por quanto tempo', 'Enquanto forem necessários para o atendimento, o contrato ou o cumprimento de obrigações legais.'],
  ['Seus direitos', 'Você pode pedir acesso, correção ou exclusão dos seus dados, ou tirar dúvidas, pelo e-mail vibe.suporte.tech@gmail.com. Podemos pedir a confirmação da sua identidade.']
];
export default () => <main className="adm"><h1>Política de privacidade</h1><p>VIBE TECH</p>
  {S.map(([t, x]) => <section key={t}><h2>{t}</h2><p>{x}</p></section>)}<p><a href="/">Voltar ao site</a></p></main>;
