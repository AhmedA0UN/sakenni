import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { calculateCompatibility, type SakaniProfile, STATE_UNIVERSITIES, TUNISIAN_GOVERNORATES } from '../utils/matching';
import { MapPin, DollarSign, MessageSquare, Star, Filter, Users, Home, School } from 'lucide-react';

interface Listing {
  id: string;
  title: string;
  price: number;
  location: string;
  governorate: string;
  nearbyCollege: string;
  description: string;
  image: string;
}

const GABES_NEIGHBORHOODS = ["Zrig", "M'teu", "Gabes Sud", "Teboulbou", "Chenini", "Bab Bhar", "Bou Chemma", "Ghannouch"];
const TUNIS_NEIGHBORHOODS = ["Centre Urbain Nord", "Menzah", "Ennasr", "Lac 1", "Lac 2", "Marsa", "Bardo"];

const HOUSE_IMAGES = [
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=600&q=80"
];

const generateMockHouses = (): Listing[] => {
  const houses: Listing[] = [];
  for (let i = 0; i < 200; i++) {
    const isGabes = Math.random() < 0.4;
    const gov = isGabes ? "Gabes" : TUNISIAN_GOVERNORATES[Math.floor(Math.random() * TUNISIAN_GOVERNORATES.length)];
    const neighborhood = gov === "Gabes" 
      ? GABES_NEIGHBORHOODS[Math.floor(Math.random() * GABES_NEIGHBORHOODS.length)]
      : gov === "Tunis" 
        ? TUNIS_NEIGHBORHOODS[Math.floor(Math.random() * TUNIS_NEIGHBORHOODS.length)]
        : "Centre-ville";

    const unisForState = STATE_UNIVERSITIES[gov] || ["University of Tunis"];
    const nearbyCollege = unisForState[Math.floor(Math.random() * unisForState.length)];

    const titles = ["Studio Moderne", "Appartement S+1", "Chambre Etudiante", "S+2 Haut Standing", "Studio près de la Fac"];
    
    houses.push({
      id: `house-${i}`,
      title: `${titles[Math.floor(Math.random() * titles.length)]} in ${neighborhood}`,
      price: gov === "Tunis" || gov === "Ariana" ? 600 + Math.floor(Math.random() * 600) : 300 + Math.floor(Math.random() * 400),
      location: `${neighborhood}, ${gov}`,
      governorate: gov,
      nearbyCollege: nearbyCollege,
      description: "Clean, furnished apartment, ideal for students. Heating and Wifi included.",
      image: HOUSE_IMAGES[Math.floor(Math.random() * HOUSE_IMAGES.length)]
    });
  }
  return houses;
};

const MALE_NAMES = ["Ahmed", "Yassine", "Mohamed", "Rayen", "Hamza", "Sami", "Anis", "Khalil", "Wassim", "Mehdi", "Omar", "Ali", "Skander", "Marwen", "Amine", "Iheb", "Zied", "Fedi", "Aziz", "Bilel", "Youssef", "Tarek", "Firas", "Oussama", "Slim"];
const FEMALE_NAMES = ["Mariem", "Sarra", "Fatma", "Nour", "Selima", "Linda", "Emna", "Hiba", "Ines", "Khadija", "Rania", "Myriam", "Molka", "Farah", "Eya", "Ghofrane", "Siwar", "Cyrine", "Malek", "Tasnim", "Soumaya", "Dorra", "Olfa", "Wafa", "Asma"];

const generateMockRoommates = (): (SakaniProfile & { id: string })[] => {
  const mocks: (SakaniProfile & { id: string })[] = [];
  
  // Add 20 specific ISIMG Gabes students
  for (let i = 0; i < 20; i++) {
    const isMale = Math.random() > 0.5;
    const name = isMale 
      ? `${MALE_NAMES[Math.floor(Math.random() * MALE_NAMES.length)]} ${MALE_NAMES[Math.floor(Math.random() * MALE_NAMES.length)]}`
      : `${FEMALE_NAMES[Math.floor(Math.random() * FEMALE_NAMES.length)]} ${MALE_NAMES[Math.floor(Math.random() * MALE_NAMES.length)]}`;
    
    mocks.push({
      id: `isimg-rm-${i}`,
      name: name,
      university: "ISIMG Gabes",
      bio: "ISIMG student looking for a roommate near the institute.",
      preferences: {
        budget: Math.floor(Math.random() * 300) + 200, 
        governorate: "Gabes",
        locationPreference: "Zrig",
        roomType: Math.random() > 0.5 ? "Private" : "Shared",
        moveInDate: "2026-09-01",
        pets: false
      },
      character: {
        introversion: Math.floor(Math.random() * 5) + 1,
        discipline: Math.floor(Math.random() * 5) + 1,
        calmness: Math.floor(Math.random() * 5) + 1,
        flexibility: Math.floor(Math.random() * 5) + 1,
        socialTolerance: Math.floor(Math.random() * 5) + 1,
        routineType: ['morning', 'balanced', 'night-owl'][Math.floor(Math.random() * 3)] as any,
        studyStyle: ['silent', 'music', 'group'][Math.floor(Math.random() * 3)] as any,
        livingStyle: ['very-clean', 'moderate', 'relaxed'][Math.floor(Math.random() * 3)] as any,
        noisePreference: ['silent', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
        interactionStyle: 'friendly',
        privacyLevel: 'balanced'
      },
      priorities: {
        budget: Math.floor(Math.random() * 5) + 1,
        cleanliness: Math.floor(Math.random() * 5) + 1,
        social: Math.floor(Math.random() * 5) + 1,
        schedule: Math.floor(Math.random() * 5) + 1
      }
    });
  }

  // Add remaining 180 random students
  for (let i = 0; i < 180; i++) {
    const isMale = Math.random() > 0.5;
    const gov = TUNISIAN_GOVERNORATES[i % TUNISIAN_GOVERNORATES.length];
    const unisForState = STATE_UNIVERSITIES[gov] || ["University of Tunis"];
    const university = unisForState[Math.floor(Math.random() * unisForState.length)];
    const name = isMale 
      ? `${MALE_NAMES[Math.floor(Math.random() * MALE_NAMES.length)]} ${MALE_NAMES[Math.floor(Math.random() * MALE_NAMES.length)]}`
      : `${FEMALE_NAMES[Math.floor(Math.random() * FEMALE_NAMES.length)]} ${MALE_NAMES[Math.floor(Math.random() * MALE_NAMES.length)]}`;
    
    mocks.push({
      id: `mock-rm-${i}`,
      name: name,
      university: university,
      bio: "Tunisian student looking for a good roommate experience.",
      preferences: {
        budget: Math.floor(Math.random() * 800) + 300,
        governorate: gov,
        locationPreference: "City Center",
        roomType: "Private",
        moveInDate: "2026-09-01",
        pets: false
      },
      character: {
        introversion: Math.floor(Math.random() * 5) + 1,
        discipline: Math.floor(Math.random() * 5) + 1,
        calmness: Math.floor(Math.random() * 5) + 1,
        flexibility: Math.floor(Math.random() * 5) + 1,
        socialTolerance: Math.floor(Math.random() * 5) + 1,
        routineType: ['morning', 'balanced', 'night-owl'][Math.floor(Math.random() * 3)] as any,
        studyStyle: ['silent', 'music', 'group'][Math.floor(Math.random() * 3)] as any,
        livingStyle: ['very-clean', 'moderate', 'relaxed'][Math.floor(Math.random() * 3)] as any,
        noisePreference: ['silent', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
        interactionStyle: 'friendly',
        privacyLevel: 'balanced'
      },
      priorities: {
        budget: Math.floor(Math.random() * 5) + 1,
        cleanliness: Math.floor(Math.random() * 5) + 1,
        social: Math.floor(Math.random() * 5) + 1,
        schedule: Math.floor(Math.random() * 5) + 1
      }
    });
  }
  return mocks;
};

const MOCK_ROOMMATES = generateMockRoommates();
const MOCK_HOUSES = generateMockHouses();

const normalizeProfile = (data: any): SakaniProfile => ({
  name: data.name || 'Anonymous Student',
  university: data.university || 'N/A',
  bio: data.bio || 'No bio.',
  preferences: {
    budget: data.preferences?.budget || 500,
    governorate: data.preferences?.governorate || 'Tunis',
    locationPreference: data.preferences?.locationPreference || '',
    roomType: data.preferences?.roomType || 'Shared',
    moveInDate: data.preferences?.moveInDate || '',
    pets: data.preferences?.pets || false,
  },
  character: {
    introversion: data.character?.introversion || 3,
    discipline: data.character?.discipline || 3,
    calmness: data.character?.calmness || 3,
    flexibility: data.character?.flexibility || 3,
    socialTolerance: data.character?.socialTolerance || 3,
    routineType: data.character?.routineType || 'balanced',
    studyStyle: data.character?.studyStyle || 'music',
    livingStyle: data.character?.livingStyle || 'moderate',
    noisePreference: data.character?.noisePreference || 'medium',
    interactionStyle: data.character?.interactionStyle || 'friendly',
    privacyLevel: data.character?.privacyLevel || 'balanced'
  },
  priorities: {
    budget: data.priorities?.budget || 3,
    cleanliness: data.priorities?.cleanliness || 3,
    social: data.priorities?.social || 3,
    schedule: data.priorities?.schedule || 3
  }
});

const Feed: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'roommates' | 'housing'>('roommates');
  const [roommates, setRoommates] = useState<(SakaniProfile & { id: string })[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [currentUserProfile, setCurrentUserProfile] = useState<SakaniProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAllStates, setShowAllStates] = useState(false);
  const [filterUniversity, setFilterUniversity] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (user) {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) setCurrentUserProfile(normalizeProfile(userDoc.data()));
        }

        let dbRoommates: (SakaniProfile & { id: string })[] = [];
        try {
          const usersSnap = await getDocs(collection(db, 'users'));
          usersSnap.forEach(doc => {
            if (doc.id !== user?.uid) dbRoommates.push({ id: doc.id, ...normalizeProfile(doc.data()) });
          });
        } catch (e) {}
        
        setRoommates([...dbRoommates, ...MOCK_ROOMMATES]);
        setListings(MOCK_HOUSES);
      } catch (err) {
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredRoommates = roommates.filter(rm => {
    const stateMatch = showAllStates || (currentUserProfile && rm.preferences.governorate === currentUserProfile.preferences.governorate);
    const uniMatch = !filterUniversity || rm.university === filterUniversity;
    return stateMatch && uniMatch;
  });

  const filteredHouses = listings.filter(h => {
    const stateMatch = showAllStates || (currentUserProfile && h.governorate === currentUserProfile.preferences.governorate);
    const uniMatch = !filterUniversity || h.nearbyCollege === filterUniversity;
    return stateMatch && uniMatch;
  });

  if (loading) return <div className="container mt-8">Loading...</div>;

  const currentUnis = (currentUserProfile && STATE_UNIVERSITIES[currentUserProfile.preferences.governorate]) || [];

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <div className="flex justify-between items-center mt-8 mb-4">
        <div className="flex gap-4">
          <button onClick={() => setTab('roommates')} style={{ background: 'none', fontSize: '1.2rem', fontWeight: 700, color: tab === 'roommates' ? 'var(--accent)' : 'var(--text-muted)', borderBottom: tab === 'roommates' ? '2px solid var(--accent)' : 'none', paddingBottom: '0.5rem' }}>Roommates</button>
          <button onClick={() => setTab('housing')} style={{ background: 'none', fontSize: '1.2rem', fontWeight: 700, color: tab === 'housing' ? 'var(--accent)' : 'var(--text-muted)', borderBottom: tab === 'housing' ? '2px solid var(--accent)' : 'none', paddingBottom: '0.5rem' }}>Housing</button>
        </div>
        
        <div className="flex gap-2">
          {!showAllStates && currentUnis.length > 0 && (
            <select 
              value={filterUniversity} 
              onChange={(e) => setFilterUniversity(e.target.value)}
              className="btn-outline"
              style={{ fontSize: '0.8rem', padding: '0.5rem' }}
            >
              <option value="">All Universities</option>
              {currentUnis.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          )}
          <button onClick={() => setShowAllStates(!showAllStates)} className="btn-outline" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
            {showAllStates ? "Filter by my state" : "View all Tunisia"}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        {tab === 'roommates' ? <Users size={16} /> : <Home size={16} />}
        <span>
          {tab === 'roommates' ? filteredRoommates.length : filteredHouses.length} results found {showAllStates ? "in Tunisia" : `in ${currentUserProfile?.preferences?.governorate}`}
          {filterUniversity && ` for ${filterUniversity}`}
        </span>
      </div>

      <div className="grid">
        {tab === 'roommates' ? (
          filteredRoommates.map(rm => {
            const match = currentUserProfile ? calculateCompatibility(currentUserProfile, rm) : { score: 0, explanation: "" };
            return (
              <div key={rm.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <h3 style={{ fontSize: '1.1rem' }}>{rm.name}</h3>
                  <div style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: 'var(--accent)', padding: '2px 8px', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 700 }}>{match.score}% Match</div>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>{rm.university}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}><MapPin size={12} className="inline mr-1" /> {rm.preferences.governorate}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontStyle: 'italic', marginBottom: '1rem' }}><Star size={12} className="inline mr-1" /> {match.explanation}</div>
                <button className="btn-outline" style={{ width: '100%', fontSize: '0.8rem' }}><MessageSquare size={14} className="inline mr-2" /> Contact</button>
              </div>
            );
          })
        ) : (
          filteredHouses.map(l => (
            <div key={l.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <img src={l.image} style={{ width: '100%', height: '180px', objectFit: 'cover' }} alt="" />
              <div style={{ padding: '1.5rem' }}>
                <h3 className="mb-2" style={{ fontSize: '1.1rem' }}>{l.title}</h3>
                <div className="flex items-center gap-2 mb-2" style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600 }}><School size={14} /> Near {l.nearbyCollege}</div>
                <div className="flex items-center gap-2 text-muted mb-2" style={{ fontSize: '0.8rem' }}><MapPin size={14} /> {l.location}</div>
                <div className="flex items-center gap-2 mb-4" style={{ fontWeight: 700, color: 'var(--accent)' }}><DollarSign size={16} /> {l.price} DT/month</div>
                <button className="btn-primary" style={{ width: '100%' }}>Details</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Feed;
