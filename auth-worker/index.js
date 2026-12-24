// Hash de senhas. Só o projeto Pages acessa, pelo binding SENHAS (sem URL pública).
import bcrypt from 'bcryptjs';
const CUSTO = 12;
let falso; // iguala o tempo quando o e-mail não existe

export class Senhas {
  async fetch(req) {
    const { senha, hash } = await req.json();
    if (new URL(req.url).pathname === '/hash') return Response.json({ hash: await bcrypt.hash(senha, CUSTO) });
    falso ??= await bcrypt.hash(crypto.randomUUID(), CUSTO);
    const igual = await bcrypt.compare(senha, hash || falso);
    return Response.json({ ok: Boolean(hash) && igual });
  }
}
export default { fetch: () => new Response(null, { status: 404 }) };
