export const PF = 60;
export const preco = (horas, vh) => Math.round((horas * vh + PF) * 100) / 100;
export const escapar = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const preencher = (modelo, dados) => modelo.replace(/\{\{(\w+)\}\}/g, (_, k) => escapar(dados[k] ?? '________'));
