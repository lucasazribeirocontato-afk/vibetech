# LGPD: rotina e pendências

## Pedido de exclusão (o painel ainda não faz isso)
1. Confirme a identidade de quem pediu.
2. Faça backup fora do repositório.
3. No console do D1, localize antes de apagar:
   `SELECT id,nome,contato FROM orcamentos WHERE contato = 'CONTATO';`
   `SELECT id,nome,contato FROM clients WHERE contato = 'CONTATO';`
   `SELECT id,numero,cliente FROM contracts WHERE cliente LIKE '%NOME%';`
4. Apague pelo id conferido. Contrato e cliente ligado a usuário: avaliar obrigação de guarda antes.
5. Apague também no Nexora, no Gmail, no WhatsApp, no histórico de avisos e nos backups quando vencerem.

## Incidente
Conter, trocar segredos, registrar o que aconteceu e avaliar comunicação à ANPD e aos afetados (prazo curto).

## Pendências
- Definir prazo de retenção e rotina de limpeza.
- O código de IP usa prefixo fixo e pode ser revertido por tentativa: usar um segredo e apagar após alguns dias.
- Revisão jurídica do texto da política.
