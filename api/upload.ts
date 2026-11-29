import { put } from '@vercel/blob';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminFromRequest } from './_lib/auth.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(501).json({
      error:
        'Vercel Blob is not configured (missing BLOB_READ_WRITE_TOKEN). Add a Blob Store in Vercel Storage or paste an external audio/image URL.',
    });
  }

  try {
    const rawName =
      typeof req.query.filename === 'string' && req.query.filename.trim()
        ? req.query.filename.trim()
        : `upload-${Date.now()}`;
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '-');

    const blob = await put(safeName, req, {
      access: 'public',
      addRandomSuffix: true,
    });

    return res.status(200).json({ url: blob.url, pathname: blob.pathname });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'File upload failed.',
    });
  }
}

