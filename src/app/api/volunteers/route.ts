import { NextResponse } from 'next/server';
import { serverDb } from '@/lib/server-db';

export async function GET() {
  return NextResponse.json(serverDb.getVolunteers());
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newVolunteer = serverDb.addVolunteer(body);
    return NextResponse.json(newVolunteer, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create volunteer' }, { status: 400 });
  }
}
