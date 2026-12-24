// Matriz de permissões. Deve ser aplicada no servidor em toda rota protegida.
const P = {
  ADMIN: ['clientes','orcamentos','projetos','servicos','documentos'],
  COMERCIAL: ['clientes','orcamentos','propostas','comercial'],
  DESENVOLVEDOR: ['projetos_atribuidos','tarefas','atualizacoes','arquivos_autorizados'],
  SUPORTE: ['chamados','comunicacao','historico_atendimento']
};
export const PAPEIS = ['OWNER', ...Object.keys(P)];
// Nega por padrão. O papel precisa vir da sessão, nunca do corpo da requisição.
export const pode = (papel, recurso) =>
  papel === 'OWNER' || (Object.hasOwn(P, papel) && P[papel].includes(recurso));
