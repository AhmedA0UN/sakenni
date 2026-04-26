import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import type { UserPreferences } from '../utils/matching';

export const useProfile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<{
    name: string;
    bio: string;
    preferences: UserPreferences;
  } | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile({
            name: data.name || '',
            bio: data.bio || '',
            preferences: data.preferences || {
              budget: 3,
              cleanliness: 3,
              noiseTolerance: 3,
              sleepSchedule: 1
            }
          });
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const updateProfile = async (newData: { name: string; bio: string; preferences: UserPreferences }) => {
    if (!user) return { success: false, error: 'No user found' };
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), newData);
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
