import React from 'react';
import './admin.css';
const S = [
  ['Quem é o responsável', 'VIBE TECH, de Lucas Zavarize. Contato para assuntos de privacidade: vibe.suporte.tech@gmail.com.'],
  ['Quais dados coletamos', 'No formulário: nome, contato, serviço e descrição do pedido e, se você quiser, empresa, estimativa de valor, prazo e um arquivo. Registramos a data do envio, a versão desta política aceita e um código derivado do endereço IP, para limitar abusos. Se houver contratação, podemos pedir CPF ou CNPJ e endereço para o contrato. Se você falar por WhatsApp ou e-mail, recebemos o que você enviar. Não envie senhas nem dados sensíveis.'],
  ['Para que usamos e com qual base legal', 'Para responder ao pedido e preparar orçamento e contrato (procedimentos preliminares e execução de contrato), cumprir obrigações legais e proteger o site contra abusos (legítimo interesse). Não vendemos dados nem enviamos publicidade com eles.'],
  ['Com quem são compartilhados', 'Cloudflare (hospedagem, banco de dados e verificação anti-robô). Google (as fontes do site são carregadas dos servidores do Google, que recebem seu endereço IP; o e-mail usa o Gmail). ntfy (quando o aviso no celular está ativo, recebe o nome e o serviço pedido). Nexora, aplicativo de gestão usado pela VIBE TECH para importar os pedidos. WhatsApp, se você escolher falar por lá. Alguns desses serviços podem tratar dados fora do Brasil.'],
  ['Cookies', 'O site não usa cookies de publicidade nem ferramentas de análise de visitas. A verificação anti-robô da Cloudflare pode usar recursos técnicos necessários à segurança. O painel interno usa um cookie de sessão para quem faz login.'],
  ['Por quanto tempo', 'Enquanto forem necessários para o atendimento, o contrato ou o cumprimento de obrigações legais. Você pode pedir a exclusão a qualquer momento; o que a lei obrigar a guardar será mantido.'],
  ['Seus direitos', 'Você pode pedir a confirmação do tratamento, acesso, correção, anonimização, bloqueio ou exclusão, portabilidade, informação sobre compartilhamentos e revogar um consentimento, pelo e-mail vibe.suporte.tech@gmail.com. Podemos pedir a confirmação da sua identidade. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).'],
  ['Atualização', 'Versão de 28 de dezembro de 2026.']
];
export default () => <main className="adm"><h1>Política de privacidade</h1><p>VIBE TECH</p>
  {S.map(([t, x]) => <section key={t}><h2>{t}</h2><p>{x}</p></section>)}<p><a href="/">Voltar ao site</a></p></main>;
