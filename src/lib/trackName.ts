export function extractTrackName(url: string | undefined): string {
  if (!url) return 'Wedding Ambience';
  if (url === '/audio/wedding-ambience.wav' || url.endsWith('/wedding-ambience.wav')) {
    return 'Bansuri & Tanpura';
  }
  if (url.startsWith('data:')) {
    return 'Uploaded Audio Track';
  }
  try {
    const pathname = new URL(url, window.location.origin).pathname;
    const rawFile = decodeURIComponent(pathname.split('/').pop() || '');
    if (!rawFile) return 'Wedding Ambience';
    // Strip leading timestamp prefix added on upload (e.g. 1795921600000-)
    const withoutTimestamp = rawFile.replace(/^\d{10,15}-/, '');
    // Strip file extension and replace dashes/underscores with spaces
    const clean = withoutTimestamp
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]+/g, ' ')
      .trim();
    return clean || rawFile;
  } catch {
    return 'Wedding Ambience';
  }
}

