/** A phone photo is 3 to 8 MB; mobile data is not free. Sent at 1600 px. */
export async function shrink(file: File, max = 1600): Promise<Blob> {
  if (file.size < 300_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}
export async function photoForm(file: File, max?: number): Promise<FormData> {
  const form = new FormData();
  const blob = await shrink(file, max);
  form.append("file", blob, blob === file ? file.name : "photo.jpg");
  return form;
}
