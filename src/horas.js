// Catálogo oficial de horas da VIBE TECH. Não alterar sem autorização.
// Preço = horas x valor/hora do nível escolhido.
export const TAXA_PF = 60; // somada uma vez para pessoa física (não entra na manutenção mensal)
export const NIVEIS = {
  'Básico': [17, 'Solução simples, com o essencial e sem integrações.'],
  'Intermediário': [22, 'Personalização e algumas integrações.'],
  'Avançado': [30, 'Regras próprias, várias integrações, login ou painel.'],
};
// grupo: [serviço correspondente no formulário, { item: horas }]
export const CATALOGO = {
  'Sites': ['Desenvolvimento web', {
    'Landing Page': 10, 'Site institucional': 25, 'Site empresarial': 40, 'Portfólio': 16,
    'Site para igreja/projeto social': 18, 'E-commerce': 55, 'Página de divulgação': 8,
    'Reformulação de site': 18, 'Manutenção (por mês)': 2, 'Otimização': 10 }],
  'Sistemas e aplicações': ['Sistemas personalizados', {
    'Sistema de gestão': 60, 'Painel administrativo': 24, 'Sistema de cadastro': 16,
    'Sistema de orçamentos': 24, 'Controle financeiro': 40, 'CRM': 55, 'Dashboard': 16,
    'Aplicação web': 60, 'Integração com banco de dados': 12, 'Correções e melhorias': 10 }],
  'Bots para Discord': ['Bots para Discord', {
    'Bot personalizado': 12, 'Bot de atendimento': 18, 'Bot de tickets': 12, 'Bot de moderação': 14,
    'Bot de registros': 8, 'Bot de vendas': 24, 'Bot de gerenciamento de servidor': 18,
    'Bot de recrutamento': 22 }],
};
