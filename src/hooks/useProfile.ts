import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import type { SakaniProfile } from '../utils/matching';

const defaultProfile: SakaniProfile = {
  name: '',
  university: '',
  bio: '',
  preferences: {
    budget: 500,
    governorate: 'Tunis',
    locationPreference: '',
    roomType: 'Shared',
    moveInDate: '',
    pets: false
  },
  character: {
    introversion: 3,
    discipline: 3,
    calmness: 3,
    flexibility: 3,
    socialTolerance: 3,
    routineType: 'balanced',
    studyStyle: 'music',
    livingStyle: 'moderate',
    noisePreference: 'medium',
    interactionStyle: 'friendly',
    privacyLevel: 'balanced'
  },
  priorities: {
    budget: 3,
    cleanliness: 3,
    social: 3,
    schedule: 3
  }
};

export const useProfile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<SakaniProfile | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as any;
          // Merge with defaults to ensure new nested fields exist
          setProfile({
            ...defaultProfile,
            ...data,
            preferences: { ...defaultProfile.preferences, ...data.preferences },
            character: { ...defaultProfile.character, ...data.character },
            priorities: { ...defaultProfile.priorities, ...data.priorities }
          });
        } else {
          setProfile(defaultProfile);
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const updateProfile = async (newData: SakaniProfile) => {
    if (!user) return { success: false, error: 'No user logged in' };
    setSaving(true);
    try {
      await setDoc(doc(db, 'users', user.uid), newData, { merge: true });
      setProfile(newData);
      return { success: true };
    } catch (err: any) {
      console.error("Error updating profile:", err);
      return { success: false, error: err.message };
    } finally {
      setSaving(false);
    }
  };

  return { profile, loading, saving, updateProfile };
};
