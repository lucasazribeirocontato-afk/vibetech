import { json, usuarioDaSessao } from '../../../lib/auth.js';
export async function onRequestGet({ request, env }) {
  const u = await usuarioDaSessao(request, env);
  return u ? json(200, { nome: u.nome, email: u.email, papel: u.papel }) : json(401, { erro: 'Não autenticado' });
}
