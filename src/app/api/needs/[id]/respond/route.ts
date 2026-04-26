import { NextResponse } from 'next/server';
import { serverDb } from '@/lib/server-db';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { volunteerId } = body;
    
    if (!volunteerId) {
      return NextResponse.json({ error: 'Missing volunteerId' }, { status: 400 });
    }

    const updatedNeed = serverDb.assignNeed(id, volunteerId);
    return NextResponse.json(updatedNeed);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to assign' }, { status: 500 });
  }
}
