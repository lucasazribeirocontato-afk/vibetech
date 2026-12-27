// Google Apps Script: avisa quando chega e-mail de orçamento no Gmail.
// Propriedades do script: NTFY_TOPIC, WHATSAPP_NUMERO, CALLMEBOT_APIKEY.
// Crie um acionador de tempo para verificarOrcamentos (a cada 1 minuto).
function verificarOrcamentos() {
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(1000)) return;
  const p = PropertiesService.getScriptProperties();
  const marca = GmailApp.getUserLabelByName('vibe-avisado') || GmailApp.createLabel('vibe-avisado');
  const conversas = GmailApp.search('in:inbox subject:(orçamento OR orcamento) newer_than:1d -label:vibe-avisado', 0, 5);
  conversas.forEach(function (c) {
    const texto = 'Novo e-mail de orçamento. Abra o Gmail.';
    const topico = p.getProperty('NTFY_TOPIC');
    const numero = p.getProperty('WHATSAPP_NUMERO');
    const chave = p.getProperty('CALLMEBOT_APIKEY');
    let enviado = false;
    if (topico) enviado = enviar('https://ntfy.sh/' + encodeURIComponent(topico), { method: 'post', payload: texto }) || enviado;
    if (numero && chave) enviado = enviar('https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(numero) +
      '&text=' + encodeURIComponent(texto) + '&apikey=' + encodeURIComponent(chave), {}) || enviado;
    if (enviado) c.addLabel(marca);
  });
  trava.releaseLock();
}

function enviar(url, opcoes) {
  opcoes.muteHttpExceptions = true;
  try { return UrlFetchApp.fetch(url, opcoes).getResponseCode() < 300; }
  catch (e) { console.error('falha no envio'); return false; }
}
