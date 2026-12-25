// Imita o D1 sobre node:sqlite. Troca ?1, ?2 por ? porque o vínculo numerado varia entre versões do Node.
export const criarD1 = db => ({ prepare(sql) {
  const ordem = [];
  const s = db.prepare(sql.replace(/\?(\d+)/g, (_, n) => { ordem.push(n - 1); return '?'; }));
  const make = v => { const a = ordem.length ? ordem.map(i => v[i]) : v; return {
    bind: (...x) => make(x), first: async () => s.get(...a), all: async () => ({ results: s.all(...a) }),
    run: async () => ({ meta: s.run(...a) }) }; };
  return make([]);
} });
