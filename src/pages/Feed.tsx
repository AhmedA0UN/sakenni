import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { calculateCompatibility, type UserPreferences } from '../utils/matching';
import { MapPin, DollarSign, MessageSquare } from 'lucide-react';

interface Roommate {
  id: string;
  name: string;
  bio: string;
  preferences: UserPreferences;
}

interface Listing {
  id: string;
  title: string;
  price: number;
  location: string;
  description: string;
  image: string;
}

const Feed: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'roommates' | 'housing'>('roommates');
  const [roommates, setRoommates] = useState<Roommate[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [currentUserPrefs, setCurrentUserPrefs] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch current user prefs
        if (user) {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) setCurrentUserPrefs(userDoc.data().preferences);
        }

        // Fetch Roommates (Other users)
        let roommatesList: Roommate[] = [];
        try {
          const usersSnap = await getDocs(collection(db, 'users'));
          usersSnap.forEach(doc => {
            const data = doc.data();
            if (doc.id !== user?.uid) {
              roommatesList.push({ 
                id: doc.id, 
                name: data.name || 'Anonymous User',
                bio: data.bio || 'No bio provided yet.',
                preferences: data.preferences || { budget: 3, cleanliness: 3, noiseTolerance: 3, sleepSchedule: 1 }
              } as Roommate);
            }
          });
        } catch (e) {
          console.warn("Could not fetch users from Firestore, using mock data instead.");
        }
        
        // Mock roommates if none in DB or fetch failed
        if (roommatesList.length === 0) {
          roommatesList = [
            { id: '1', name: 'Alex Rivers', bio: 'Architecture student, very quiet, loves plants.', preferences: { budget: 2, cleanliness: 5, noiseTolerance: 1, sleepSchedule: 1 } },
            { id: '2', name: 'Sam Chen', bio: 'Computer Science major, late night gamer.', preferences: { budget: 4, cleanliness: 3, noiseTolerance: 4, sleepSchedule: 2 } },
            { id: '3', name: 'Jordan Taylor', bio: 'Social student, loves cooking and hosting.', preferences: { budget: 3, cleanliness: 4, noiseTolerance: 5, sleepSchedule: 3 } }
          ];
        }
        setRoommates(roommatesList);

        // Fetch Housing
        let listingsList: Listing[] = [];
        try {
          const listingsSnap = await getDocs(collection(db, 'listings'));
          listingsSnap.forEach(doc => {
            listingsList.push({ id: doc.id, ...doc.data() } as Listing);
          });
        } catch (e) {
          console.warn("Could not fetch listings from Firestore, using mock data instead.");
        }

        // Mock listings if none in DB or fetch failed
        if (listingsList.length === 0) {
          listingsList = [
            { id: 'h1', title: 'Modern Studio near Campus', price: 850, location: 'University Heights', description: 'Fully furnished, all utilities included.', image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400&q=80' },
            { id: 'h2', title: 'Shared 3BR Apartment', price: 600, location: 'Downtown', description: 'Large kitchen, high-speed internet.', image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=400&q=80' }
          ];
        }
        setListings(listingsList);

      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    fetchData();
  }, [user]);

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <div className="flex gap-4 mb-8" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
        <button 
          onClick={() => setTab('roommates')}
          style={{ 
            background: 'none', 
            fontSize: '1.2rem', 
            fontWeight: 700, 
            color: tab === 'roommates' ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom: tab === 'roommates' ? '2px solid var(--accent)' : 'none',
            paddingBottom: '0.5rem'
          }}
        >
          Roommates
        </button>
        <button 
          onClick={() => setTab('housing')}
          style={{ 
            background: 'none', 
            fontSize: '1.2rem', 
            fontWeight: 700, 
            color: tab === 'housing' ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom: tab === 'housing' ? '2px solid var(--accent)' : 'none',
            paddingBottom: '0.5rem'
          }}
        >
          Housing
        </button>
      </div>

      {loading ? (
        <p>Loading your matches...</p>
      ) : (
        <div className="grid">
          {tab === 'roommates' ? (
            roommates.map(rm => {
              const match = currentUserPrefs ? calculateCompatibility(currentUserPrefs, rm.preferences) : { score: 0, explanation: "Complete your profile to see compatibility" };
              return (
                <div key={rm.id} className="card">
                  <div className="flex justify-between items-start mb-4">
                    <h3>{rm.name}</h3>
                    <div style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: 'var(--accent)', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.8rem', fontWeight: 700 }}>
                      {match.score}% Match
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>{rm.bio}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--accent)', fontStyle: 'italic', marginBottom: '1rem' }}>"{match.explanation}"</p>
                  <button className="btn-outline" style={{ width: '100%', fontSize: '0.8rem' }}><MessageSquare size={14} className="inline mr-2" /> Message</button>
                </div>
              );
            })
          ) : (
            listings.map(l => (
              <div key={l.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <img src={l.image} alt={l.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                <div style={{ padding: '1.5rem' }}>
                  <h3 className="mb-2">{l.title}</h3>
                  <div className="flex items-center gap-2 text-muted mb-2" style={{ fontSize: '0.85rem' }}>
                    <MapPin size={14} /> {l.location}
                  </div>
                  <div className="flex items-center gap-2 mb-4" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                    <DollarSign size={16} /> {l.price}/month
                  </div>
                  <button className="btn-primary" style={{ width: '100%' }}>View Details</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Feed;
