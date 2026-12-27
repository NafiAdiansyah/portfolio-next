import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAuthenticatedAdmin } from '@/lib/admin-auth';

export async function POST(request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      {
        error:
          'Cloudinary belum dikonfigurasi. Isi CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET di .env.local, atau masukkan URL gambar/CV secara manual.',
      },
      { status: 400 }
    );
  }

  const formData = await request.formData();
  const file = formData.get('file');
  const folder = String(formData.get('folder') || 'portfolio');

  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'File wajib dipilih.' }, { status: 400 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(signString).digest('hex');

  const uploadBody = new FormData();
  uploadBody.append('file', file);
  uploadBody.append('api_key', apiKey);
  uploadBody.append('timestamp', String(timestamp));
  uploadBody.append('folder', folder);
  uploadBody.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: 'POST',
    body: uploadBody,
  });

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json(
      { error: data?.error?.message || 'Upload ke Cloudinary gagal.' },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    url: data.secure_url,
    publicId: data.public_id,
    resourceType: data.resource_type,
  });
}
