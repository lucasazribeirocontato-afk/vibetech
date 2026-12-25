// Confere o começo do arquivo: a extensão sozinha pode ser falsificada. Não é antivírus.
const ZIP = [0x50,0x4B,3,4], OLE = [0xD0,0xCF,0x11,0xE0];
const ASSINATURAS = { pdf:[0x25,0x50,0x44,0x46,0x2D], png:[0x89,0x50,0x4E,0x47], jpg:[0xFF,0xD8,0xFF], jpeg:[0xFF,0xD8,0xFF], gif:[0x47,0x49,0x46,0x38],
  webp:[0x52,0x49,0x46,0x46], docx:ZIP, xlsx:ZIP, pptx:ZIP, doc:OLE, xls:OLE, ppt:OLE };
export function conteudoConfere(ext, buffer) {
  const b = new Uint8Array(buffer);
  if (ext === 'txt' || ext === 'csv') return !b.includes(0);
  const a = ASSINATURAS[ext];
  return !!a && a.every((x, i) => b[i] === x) && (ext !== 'webp' || String.fromCharCode(...b.slice(8, 12)) === 'WEBP');
}
