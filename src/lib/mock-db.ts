export interface Need {
  id: string;
  category: string;
  urgency: number;
  location: string;
  coords: { lat: number; lng: number };
  description: string;
  required_skills: string[];
  createdAt: number;
  status?: string;
  assignedVolunteerId?: string;
}

export interface Volunteer {
  id: string;
  name: string;
  coords: { lat: number; lng: number };
  phone: string;
}

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);  
  const dLon = (lon2 - lon1) * (Math.PI / 180); 
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c; // Distance in km
}

const STORAGE_KEY = 'smart_allocation_mock_needs';
const VOLUNTEER_KEY = 'smart_allocation_mock_volunteers';

export const mockDb = {
  getNeeds: (): Need[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  getVolunteers: (): Volunteer[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(VOLUNTEER_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  getNearestVolunteer: (lat: number, lng: number): Volunteer | null => {
    const volunteers = mockDb.getVolunteers();
    if (volunteers.length === 0) return null;

    let nearest = volunteers[0];
    let minDistance = getDistanceFromLatLonInKm(lat, lng, nearest.coords.lat, nearest.coords.lng);

    for (const v of volunteers) {
      const dist = getDistanceFromLatLonInKm(lat, lng, v.coords.lat, v.coords.lng);
      if (dist < minDistance) {
        minDistance = dist;
        nearest = v;
      }
    }
    return nearest;
  },

  addNeed: (need: Omit<Need, 'id' | 'createdAt'>): Need => {
    const current = mockDb.getNeeds();
    const newNeed: Need = {
      ...need,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
    };
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([newNeed, ...current]));
    }
    return newNeed;
  },

  seedDummyData: () => {
    if (typeof window === 'undefined') return;
    const currentNeeds = mockDb.getNeeds();
    if (currentNeeds.length === 0) {
      const dummyNeeds: Need[] = [
        {
          id: '1',
          category: 'Medical Relief',
          urgency: 5,
          location: 'City General Hospital Area',
          coords: { lat: 25.6110, lng: 85.1440 },
          description: 'Emergency blood donors needed for critical care ward.',
          required_skills: ['Blood Donor', 'First Aid'],
          createdAt: Date.now() - 10000,
        },
        {
          id: '2',
          category: 'Logistics',
          urgency: 3,
          location: 'Community Center, West District',
          coords: { lat: 25.5980, lng: 85.1100 },
          description: 'Drivers needed to transport donated food supplies to shelters.',
          required_skills: ['Driver', 'Heavy Lifting'],
          createdAt: Date.now() - 50000,
        }
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dummyNeeds));
    }

    const currentVols = mockDb.getVolunteers();
    if (currentVols.length === 0) {
      const dummyVolunteers: Volunteer[] = [
        { id: 'v1', name: 'Ravi Kumar', coords: { lat: 25.6000, lng: 85.1300 }, phone: '+91 99999 99991' },
        { id: 'v2', name: 'Neha Sharma', coords: { lat: 25.6200, lng: 85.1500 }, phone: '+91 99999 99992' },
        { id: 'v3', name: 'Amit Singh', coords: { lat: 25.5800, lng: 85.1000 }, phone: '+91 99999 99993' }
      ];
      localStorage.setItem(VOLUNTEER_KEY, JSON.stringify(dummyVolunteers));
    }
  }
};
