import { NextResponse } from 'next/server';
import { serverDb } from '@/lib/server-db';
import { validateUrgency } from '@/lib/urgency-validator';

export async function GET() {
  const needs = serverDb.getNeeds();
  // Optional: populate volunteer data for ASSIGNED needs
  const populatedNeeds = needs.map(n => {
    if (n.status === 'ASSIGNED' && n.assignedVolunteerId) {
      return { ...n, assignedVolunteer: serverDb.getVolunteerById(n.assignedVolunteerId) };
    }
    return n;
  });
  
  return NextResponse.json(populatedNeeds);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Apply Smart Urgency Validator
    const validationResult = await validateUrgency(body.description || "", body.category || "");
    
    body.urgency = validationResult.finalUrgency;
    body.aiReasoning = validationResult.reasoning;

    const newNeed = serverDb.addNeed(body);
    let assignedVolunteer = null;
    if (newNeed.assignedVolunteerId) {
      assignedVolunteer = serverDb.getVolunteerById(newNeed.assignedVolunteerId);
    }
    
    return NextResponse.json({
      need: newNeed,
      assignedVolunteer: assignedVolunteer
    });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create need' }, { status: 500 });
  }
}
