import React, { useState, useEffect } from 'react';
import { useProfile } from '../hooks/useProfile';
import { 
  User, Home, DollarSign, MapPin, 
  Clock, Heart, Star, Map, School,
  ArrowRight, ArrowLeft, CheckCircle2,
  Sparkles, Smile, Shield, Lock, Zap
} from 'lucide-react';
import { type SakaniProfile, STATE_UNIVERSITIES, TUNISIAN_GOVERNORATES } from '../utils/matching';

/**
 * REUSABLE COMPONENTS
 */
const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="card mb-6">
    <div className="flex items-center gap-2 mb-6" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
      <span style={{ color: 'var(--accent)' }}>{icon}</span>
      <h3 style={{ margin: 0 }}>{title}</h3>
    </div>
    <div style={{ display: 'grid', gap: '1.5rem' }}>{children}</div>
  </div>
);

const FormField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="form-group">
    <label style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{label}</label>
    {children}
  </div>
);

const Slider: React.FC<{ 
  value: number; 
  onChange: (val: number) => void; 
  labels: [string, string]; 
}> = ({ value, onChange, labels }) => (
  <div className="mt-2">
    <input 
      type="range" min={1} max={5} value={value} 
      onChange={(e) => onChange(parseInt(e.target.value))} 
      style={{ margin: '0.5rem 0' }}
    />
    <div className="flex justify-between text-muted" style={{ fontSize: '0.75rem' }}>
      <span>{labels[0]}</span>
      <span>{labels[1]}</span>
    </div>
  </div>
);

const ProfileForm: React.FC = () => {
  const { profile, loading, saving, updateProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<SakaniProfile | null>(null);

  useEffect(() => {
    if (profile) setFormData(profile);
  }, [profile]);

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;
    const result = await updateProfile(formData);
    if (result.success) {
      alert('Complete profile saved successfully!');
      window.location.href = '/feed'; // Redirect to feed after success
    } else {
      alert('Error: ' + result.error);
    }
  };

  if (loading) return <div className="container mt-8 text-center">Loading your Sakani profile...</div>;
  if (!formData) return null;

  // Helpers for nested updates
  const updatePref = (key: keyof SakaniProfile['preferences'], value: any) => {
    setFormData({ ...formData, preferences: { ...formData.preferences, [key]: value } });
  };

  const updateChar = (key: keyof SakaniProfile['character'], value: any) => {
    setFormData({ ...formData, character: { ...formData.character, [key]: value } });
  };

  const updatePriority = (key: keyof SakaniProfile['priorities'], value: number) => {
    setFormData({ ...formData, priorities: { ...formData.priorities, [key]: value } });
  };

  return (
    <div className="container" style={{ maxWidth: '800px', paddingBottom: '6rem' }}>
      {/* PROGRESS INDICATOR */}
      <div className="flex items-center justify-between mb-8 mt-6">
        <div style={{ flex: 1 }}>
          <h1 className="mb-2">{step === 1 ? "Step 1: Basic Profile" : "Step 2: Character Analysis"}</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            {step === 1 ? "Essential info and housing preferences." : "Help us find someone who matches your lifestyle."}
          </p>
        </div>
        <div className="text-right">
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent)' }}>Page {step} of 2</span>
          <div style={{ width: '120px', height: '6px', background: 'var(--border)', borderRadius: '3px', marginTop: '8px', overflow: 'hidden' }}>
            <div style={{ width: step === 1 ? '50%' : '100%', height: '100%', background: 'var(--accent)', transition: '0.3s' }}></div>
          </div>
        </div>
      </div>

      <form onSubmit={step === 2 ? handleFinalSubmit : (e) => e.preventDefault()}>
        
        {/* STEP 1: BASIC & HOUSING */}
        {step === 1 && (
          <div className="fade-in">
            <Section title="Student Information" icon={<User size={20} />}>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <FormField label="Full Name">
                  <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </FormField>
                <FormField label="Governorate (State)">
                  <select value={formData.preferences.governorate} onChange={(e) => updatePref('governorate', e.target.value)}>
                    {TUNISIAN_GOVERNORATES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </FormField>
              </div>
              <div className="grid" style={{ gridTemplateColumns: '1fr' }}>
                <FormField label="University / Institute (Filtered by state)">
                  <select value={formData.university} onChange={(e) => setFormData({ ...formData, university: e.target.value })}>
                    <option value="">Choose my institute</option>
                    {STATE_UNIVERSITIES[formData.preferences.governorate]?.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </FormField>
              </div>
              <FormField label="Short Bio">
                <textarea 
                  value={formData.bio} 
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })} 
                  placeholder="Tell us about yourself..."
                  style={{ minHeight: '80px' }}
                />
              </FormField>
            </Section>

            <Section title="Housing & Budget" icon={<Map size={20} />}>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <FormField label="Monthly Budget (DT)">
                  <div style={{ position: 'relative' }}>
                    <DollarSign size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                      type="number" 
                      value={formData.preferences.budget} 
                      onChange={(e) => updatePref('budget', parseInt(e.target.value) || 0)} 
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                </FormField>
                <FormField label="Preferred Zone (Neighborhood)">
                  <input 
                    value={formData.preferences.locationPreference} 
                    onChange={(e) => updatePref('locationPreference', e.target.value)} 
                    placeholder="Ex: El Menzah, Zrig..."
                  />
                </FormField>
              </div>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <FormField label="Room Type">
                  <select value={formData.preferences.roomType} onChange={(e) => updatePref('roomType', e.target.value)}>
                    <option value="Private">Private</option>
                    <option value="Shared">Shared</option>
                    <option value="Studio">Studio</option>
                  </select>
                </FormField>
                <FormField label="Move-in Date">
                  <input type="date" value={formData.preferences.moveInDate} onChange={(e) => updatePref('moveInDate', e.target.value)} />
                </FormField>
              </div>
            </Section>

            <div className="flex justify-end">
              <button 
                type="button" 
                onClick={() => setStep(2)} 
                className="btn-primary" 
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '1rem 2rem' }}
              >
                Next: Character Analysis <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: CHARACTER ANALYSIS */}
        {step === 2 && (
          <div className="fade-in">
            <Section title="Personality Traits" icon={<Smile size={20} />}>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <FormField label="Social">
                  <Slider value={formData.character.introversion} onChange={(v) => updateChar('introversion', v)} labels={['Introvert', 'Extrovert']} />
                </FormField>
                <FormField label="Discipline">
                  <Slider value={formData.character.discipline} onChange={(v) => updateChar('discipline', v)} labels={['Relaxed', 'Very Disciplined']} />
                </FormField>
                <FormField label="Calmness">
                  <Slider value={formData.character.calmness} onChange={(v) => updateChar('calmness', v)} labels={['Stressed', 'Always Zen']} />
                </FormField>
                <FormField label="Flexibility">
                  <Slider value={formData.character.flexibility} onChange={(v) => updateChar('flexibility', v)} labels={['Rigid', 'Very Flexible']} />
                </FormField>
              </div>
            </Section>

            <Section title="Lifestyle" icon={<Zap size={20} />}>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <FormField label="Daily Rhythm">
                  <select value={formData.character.routineType} onChange={(e) => updateChar('routineType', e.target.value)}>
                    <option value="morning">Morning Person</option>
                    <option value="balanced">Balanced</option>
                    <option value="night-owl">Night Owl</option>
                  </select>
                </FormField>
                <FormField label="Study Style">
                  <select value={formData.character.studyStyle} onChange={(e) => updateChar('studyStyle', e.target.value)}>
                    <option value="silent">Total Silence</option>
                    <option value="music">With Music</option>
                    <option value="group">In Groups</option>
                  </select>
                </FormField>
                <FormField label="Cleanliness Standards">
                  <select value={formData.character.livingStyle} onChange={(e) => updateChar('livingStyle', e.target.value)}>
                    <option value="very-clean">Neat Freak</option>
                    <option value="moderate">Moderate</option>
                    <option value="relaxed">Relaxed</option>
                  </select>
                </FormField>
                <FormField label="Noise Tolerance">
                  <select value={formData.character.noisePreference} onChange={(e) => updateChar('noisePreference', e.target.value)}>
                    <option value="silent">Need Silence</option>
                    <option value="medium">Medium</option>
                    <option value="high">Noise OK</option>
                  </select>
                </FormField>
              </div>
            </Section>

            <Section title="Matching Priorities" icon={<Star size={20} />}>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <FormField label="Budget Importance">
                  <Slider value={formData.priorities.budget} onChange={(v) => updatePriority('budget', v)} labels={['Low', 'Crucial']} />
                </FormField>
                <FormField label="Cleanliness Importance">
                  <Slider value={formData.priorities.cleanliness} onChange={(v) => updatePriority('cleanliness', v)} labels={['Low', 'Crucial']} />
                </FormField>
                <FormField label="Social Life Importance">
                  <Slider value={formData.priorities.social} onChange={(v) => updatePriority('social', v)} labels={['Low', 'Crucial']} />
                </FormField>
                <FormField label="Schedule Importance">
                  <Slider value={formData.priorities.schedule} onChange={(v) => updatePriority('schedule', v)} labels={['Low', 'Crucial']} />
                </FormField>
              </div>
            </Section>

            <div className="flex justify-between items-center gap-4">
              <button 
                type="button" 
                onClick={() => setStep(1)} 
                className="btn-outline" 
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '1rem 2rem' }}
              >
                <ArrowLeft size={18} /> Back
              </button>
              <button 
                type="submit" 
                className="btn-primary" 
                disabled={saving}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '1rem 2rem', background: 'var(--success)', border: 'none' }}
              >
                {saving ? "Saving..." : (
                  <>Finalize my Profile <CheckCircle2 size={18} /></>
                )}
              </button>
            </div>
          </div>
        )}

      </form>
    </div>
  );
};

export default ProfileForm;
