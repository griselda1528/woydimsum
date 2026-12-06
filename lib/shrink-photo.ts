/** Kecilkan foto di HP sebelum diunggah: foto kamera 3-8 MB jadi sekitar 100-300 KB. */
export async function shrinkPhoto(file: File, maxSide: number): Promise<File> {
    if (!file.type.startsWith('image/')) return file;
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
        return file; // Format yang tidak dikenal browser; server yang memutuskan.
    }
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
    if (!blob || (scale === 1 && blob.size >= file.size)) return file;
    return new File([blob], 'foto.jpg', { type: 'image/jpeg' });
}
