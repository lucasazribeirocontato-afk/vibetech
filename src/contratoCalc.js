export const VH = 39;
export const PF_ANTIGO = 60; // só para contratos salvos antes da regra de R$ 39/h
export const preco = (horas, vh, pf = 0) => Math.round((horas * vh + pf) * 100) / 100;
export const escapar = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const preencher = (modelo, dados) => modelo.replace(/\{\{(\w+)\}\}/g, (_, k) => escapar(dados[k] ?? '________'));
