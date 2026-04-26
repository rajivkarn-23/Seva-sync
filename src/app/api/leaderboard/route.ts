import { NextResponse } from 'next/server';
import { serverDb } from '@/lib/server-db';

export async function GET() {
  const volunteers = serverDb.getVolunteers();
  
  // Sort volunteers by points in descending order and return top 10
  const top10 = volunteers
    .sort((a, b) => b.points - a.points)
    .slice(0, 10);
    
  return NextResponse.json(top10);
}
