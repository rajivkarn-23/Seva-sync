import { EventEmitter } from 'events';
import { PREDEFINED_CATEGORIES } from './constants';

export interface Volunteer {
  id: string;
  name: string;
  coords: { lat: number; lng: number };
  phone: string;
  status: 'AVAILABLE' | 'ASSIGNED';
  skills: string[];
  points: number;
  rescuesCompleted: number;
}

export interface Need {
  id: string;
  category: string;
  urgency: number;
  reportedUrgency?: number;
  aiReasoning?: string;
  location: string;
  coords: { lat: number; lng: number };
  description: string;
  required_skills: string[];
  createdAt: number;
  status: 'PENDING' | 'ASSIGNED' | 'COMPLETED';
  assignedVolunteerId?: string;
}

class ServerDb extends EventEmitter {
  private needs: Need[] = [];
  private volunteers: Volunteer[] = [];

  constructor() {
    super();
    this.needs = [];
    
    // Auto-generate 10,000 random volunteers across India
    const firstNames = ['Amit', 'Neha', 'Ravi', 'Priya', 'Rajesh', 'Suresh', 'Anita', 'Vikas', 'Pooja', 'Sunil', 'Kiran', 'Rohit', 'Sneha', 'Manoj', 'Kavita', 'Rahul', 'Anjali', 'Deepak', 'Swati', 'Vijay', 'Geeta', 'Sanjay', 'Rekha', 'Ajay', 'Meena', 'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Ayaan', 'Krishna', 'Ishaan', 'Shaurya', 'Diya', 'Myra', 'Aarohi', 'Ananya', 'Riya'];
    const lastNames = ['Kumar', 'Sharma', 'Singh', 'Gupta', 'Patel', 'Yadav', 'Verma', 'Mishra', 'Chowdhury', 'Jain', 'Reddy', 'Rao', 'Nair', 'Pillai', 'Iyer', 'Menon', 'Bose', 'Das', 'Roy', 'Ghosh', 'Khan', 'Ahmed', 'Bhat', 'Bansal', 'Agarwal'];
    
    const MAJOR_CITIES = [
      { lat: 28.6139, lng: 77.2090 }, // Delhi
      { lat: 19.0760, lng: 72.8777 }, // Mumbai
      { lat: 12.9716, lng: 77.5946 }, // Bangalore
      { lat: 13.0827, lng: 80.2707 }, // Chennai
      { lat: 22.5726, lng: 88.3639 }, // Kolkata
      { lat: 17.3850, lng: 78.4867 }, // Hyderabad
      { lat: 18.5204, lng: 73.8567 }, // Pune
      { lat: 23.0225, lng: 72.5714 }, // Ahmedabad
      { lat: 25.5941, lng: 85.1376 }, // Patna
      { lat: 26.8467, lng: 80.9462 }  // Lucknow
    ];
    
    for (let i = 0; i < 10000; i++) {
       const fname = firstNames[Math.floor(Math.random() * firstNames.length)];
       const lname = lastNames[Math.floor(Math.random() * lastNames.length)];
       
       // Pick 1 or 2 random categories for this volunteer
       const numSkills = Math.random() > 0.6 ? 2 : 1;
       const skillsSelection: string[] = [];
       const categories = [...PREDEFINED_CATEGORIES];
       for(let s=0; s<numSkills; s++) {
           const randIdx = Math.floor(Math.random() * categories.length);
           skillsSelection.push(categories[randIdx]);
           categories.splice(randIdx, 1);
       }

       // Pick a random city base and simulate highly-populated metropolitan clusters
       const baseCity = MAJOR_CITIES[Math.floor(Math.random() * MAJOR_CITIES.length)];
       // Add some random noise (e.g. +/- 2 degrees) to cluster them realistically
       const lat = baseCity.lat + (Math.random() - 0.5) * 4;
       const lng = baseCity.lng + (Math.random() - 0.5) * 4;
       
       // Generate somewhat realistic gamification metrics for pre-seed
       const rescuesCompleted = Math.floor(Math.random() * 50); // 0 to 49 rescues
       const points = rescuesCompleted * 100 + Math.floor(Math.random() * 50);

       this.volunteers.push({
          id: `v_${Math.random().toString(36).substring(2, 9)}`,
          name: `${fname} ${lname}`,
          phone: `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`,
          coords: { lat, lng },
          status: 'AVAILABLE',
          skills: skillsSelection,
          points,
          rescuesCompleted
       });
    }
  }

  getNeeds() {
    return this.needs;
  }

  getVolunteers() {
    return this.volunteers;
  }
  
  getVolunteerById(id: string) {
    return this.volunteers.find(v => v.id === id);
  }

  addVolunteer(data: Omit<Volunteer, 'id' | 'status' | 'points' | 'rescuesCompleted'>) {
    const newVol: Volunteer = {
      ...data,
      id: 'v_' + Math.random().toString(36).substr(2, 9),
      status: 'AVAILABLE',
      points: 0,
      rescuesCompleted: 0
    };
    this.volunteers.push(newVol);
    this.emit('db_update', { type: 'VOLUNTEER_CREATED', data: newVol });
    return newVol;
  }

  addNeed(needData: Omit<Need, 'id' | 'createdAt' | 'status'>) {
    const newNeed: Need = {
      ...needData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
      status: 'PENDING'
    };
    
    // Auto-assign nearest available volunteer
    const nearest = this.getNearestVolunteer(newNeed.coords.lat, newNeed.coords.lng, true);
    if (nearest) {
      newNeed.status = 'ASSIGNED';
      newNeed.assignedVolunteerId = nearest.id;
      nearest.status = 'ASSIGNED';
      // emit update for volunteer status change
      this.emit('db_update', { type: 'VOLUNTEER_ASSIGNED', data: nearest });
    }

    this.needs.unshift(newNeed); // prepend
    this.emit('db_update', { type: 'NEED_CREATED', data: newNeed });
    return newNeed;
  }

  assignNeed(needId: string, volunteerId: string) {
    const need = this.needs.find(n => n.id === needId);
    if (!need) throw new Error('Need not found');
    
    const volunteer = this.volunteers.find(v => v.id === volunteerId);
    if (!volunteer) throw new Error('Volunteer not found');

    if (need.assignedVolunteerId && need.assignedVolunteerId !== volunteerId) {
       const oldVol = this.volunteers.find(v => v.id === need.assignedVolunteerId);
       if (oldVol) oldVol.status = 'AVAILABLE';
    }

    need.status = 'ASSIGNED';
    need.assignedVolunteerId = volunteerId;
    volunteer.status = 'ASSIGNED';
    
    this.emit('db_update', { type: 'NEED_ASSIGNED', data: need });
    this.emit('db_update', { type: 'VOLUNTEER_ASSIGNED', data: volunteer });
    return need;
  }

  // Find nearest volunteer (optionally filtering only AVAILABLE ones)
  getNearestVolunteer(lat: number, lng: number, onlyAvailable: boolean = false): Volunteer | null {
    const pool = onlyAvailable ? this.volunteers.filter(v => v.status === 'AVAILABLE') : this.volunteers;
    if (pool.length === 0) return null;

    let nearest = pool[0];
    let minDistance = this.getDistanceFromLatLonInKm(lat, lng, nearest.coords.lat, nearest.coords.lng);

    for (const v of pool) {
      const dist = this.getDistanceFromLatLonInKm(lat, lng, v.coords.lat, v.coords.lng);
      if (dist < minDistance) {
        minDistance = dist;
        nearest = v;
      }
    }
    return nearest;
  }

  private getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * (Math.PI / 180);  
    const dLon = (lon2 - lon1) * (Math.PI / 180); 
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
    return R * c;
  }
}

// Ensure singleton pattern even across Next.js fast-refreshes
const globalForDb = globalThis as unknown as { serverDbV4: ServerDb };
export const serverDb = globalForDb.serverDbV4 || new ServerDb();
if (process.env.NODE_ENV !== 'production') globalForDb.serverDbV4 = serverDb;
