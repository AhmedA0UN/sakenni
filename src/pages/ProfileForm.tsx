import React, { useState, useEffect } from 'react';
import { useProfile } from '../hooks/useProfile';

const ProfileForm: React.FC = () => {
  const { profile, loading, saving, updateProfile } = useProfile();
  
  // Local state for the form inputs
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    preferences: {
      budget: 3,
      cleanliness: 3,
      noiseTolerance: 3,
      sleepSchedule: 1
    }
  });

  // Sync local form state when profile data is loaded
  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await updateProfile(formData);
    if (result.success) {
      alert('Profile updated successfully!');
    } else {
      alert('Error: ' + result.error);
    }
  };

  if (loading) return <div className="container mt-4">Loading profile...</div>;

  return (
    <div className="container" style={{ maxWidth: '600px', paddingBottom: '4rem' }}>
      <h2 className="mb-4">My Student Profile</h2>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Display Name</label>
            <input 
              value={formData.name} 
              onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Bio / About Me</label>
            <textarea 
              value={formData.bio} 
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })} 
              placeholder="Tell others about yourself..."
              style={{ minHeight: '100px' }}
            />
          </div>

          <h3 className="mt-4 mb-4">Living Preferences</h3>
          
          <div className="form-group">
            <label>Budget Level (1: Low - 5: High)</label>
            <input 
              type="range" min="1" max="5" 
              value={formData.preferences.budget} 
              onChange={(e) => setFormData({
                ...formData, 
                preferences: { ...formData.preferences, budget: parseInt(e.target.value) }
              })} 
            />
            <div className="flex justify-between text-muted" style={{ fontSize: '0.8rem' }}>
              <span>Low</span><span>Mid</span><span>High</span>
            </div>
          </div>

          <div className="form-group">
            <label>Cleanliness Level (1: Messy - 5: Neat Freak)</label>
            <input 
              type="range" min="1" max="5" 
              value={formData.preferences.cleanliness} 
              onChange={(e) => setFormData({
                ...formData, 
                preferences: { ...formData.preferences, cleanliness: parseInt(e.target.value) }
              })} 
            />
          </div>

          <div className="form-group">
            <label>Noise Tolerance (1: Quiet - 5: Loves Parties)</label>
            <input 
              type="range" min="1" max="5" 
              value={formData.preferences.noiseTolerance} 
              onChange={(e) => setFormData({
                ...formData, 
                preferences: { ...formData.preferences, noiseTolerance: parseInt(e.target.value) }
              })} 
            />
          </div>

          <div className="form-group">
            <label>Sleep Schedule</label>
            <select 
              value={formData.preferences.sleepSchedule} 
              onChange={(e) => setFormData({
                ...formData, 
                preferences: { ...formData.preferences, sleepSchedule: parseInt(e.target.value) }
              })}
            >
              <option value={1}>Early Bird</option>
              <option value={2}>Night Owl</option>
              <option value={3}>Flexible</option>
            </select>
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileForm;
