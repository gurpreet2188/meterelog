export async function useFileFromUri(uri: string) {
  const f = await fetch(uri);
  if (!f.ok) {
    return;
  }

  try {
    const blob = await f.blob();
    return new File([blob], 'file.pdf', { type: 'application/pdf' });
  } catch (e) {
    console.error(e);
    return null;
  }
}
