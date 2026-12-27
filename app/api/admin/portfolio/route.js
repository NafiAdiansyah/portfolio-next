import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAuthenticatedAdmin } from '@/lib/admin-auth';
import {
  getPortfolioDocument,
  resetPortfolioDocumentFromJson,
  savePortfolioDocument,
} from '@/lib/portfolio-service';

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await getPortfolioDocument();
  return NextResponse.json(result);
}

export async function PUT(request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  try {
    const saved = await savePortfolioDocument(body);
    revalidatePath('/id');
    revalidatePath('/en');
    return NextResponse.json({ ok: true, data: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Gagal menyimpan ke MongoDB' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    // ignore empty body
  }

  if (body?.action !== 'reset') {
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }

  try {
    const resetDoc = await resetPortfolioDocumentFromJson();
    revalidatePath('/id');
    revalidatePath('/en');
    return NextResponse.json({ ok: true, data: resetDoc });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Gagal reset data ke MongoDB' },
      { status: 500 }
    );
  }
}
