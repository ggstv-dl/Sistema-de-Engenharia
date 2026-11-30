// Mantém PNG com transparência; permite ao usuário optar pelo original.
export async function otimizarFoto(arquivo, ladoMax = 1920) {
  if (!['image/jpeg', 'image/png'].includes(arquivo.type)) return arquivo;
  const imagem = await createImageBitmap(arquivo);
  try {
    const escala = Math.min(1, ladoMax / Math.max(imagem.width, imagem.height));
    if (escala === 1 && arquivo.size < 512 * 1024) return arquivo;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(imagem.width * escala));
    canvas.height = Math.max(1, Math.round(imagem.height * escala));
    canvas.getContext('2d').drawImage(imagem, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, arquivo.type, .82));
    if (!blob || (blob.size >= arquivo.size && escala === 1)) return arquivo;
    return new File([blob], arquivo.name, { type: blob.type, lastModified: arquivo.lastModified });
  } finally { imagem.close(); }
}
