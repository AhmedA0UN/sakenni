import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, Heart } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="container">
      <header className="text-center" style={{ padding: '4rem 0' }}>
        <h1 style={{ marginBottom: '1.5rem' }}>Find your perfect <span style={{ color: 'var(--accent)' }}>student home</span> and roommates.</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 2.5rem' }}>
          Sakani uses smart matching to connect you with compatible students based on your lifestyle, budget, and habits.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/auth" className="btn-primary">Get Started</Link>
          <Link to="/feed" className="btn-outline">Browse Listings</Link>
        </div>
      </header>

      <section className="grid" style={{ padding: '4rem 0' }}>
        <div className="card text-center">
          <Zap size={40} color="var(--accent)" style={{ margin: '0 auto 1rem' }} />
          <h3>Smart Matching</h3>
          <p className="mt-4" style={{ color: 'var(--text-muted)' }}>Our algorithm calculates compatibility scores so you can choose with confidence.</p>
        </div>
        <div className="card text-center">
          <Shield size={40} color="var(--accent)" style={{ margin: '0 auto 1rem' }} />
          <h3>Verified Students</h3>
          <p className="mt-4" style={{ color: 'var(--text-muted)' }}>A safe community designed specifically for university students.</p>
        </div>
        <div className="card text-center">
          <Heart size={40} color="var(--accent)" style={{ margin: '0 auto 1rem' }} />
          <h3>Lifestyle First</h3>
          <p className="mt-4" style={{ color: 'var(--text-muted)' }}>Match based on sleep schedules, cleanliness levels, and social habits.</p>
        </div>
      </section>

      <footer className="text-center" style={{ padding: '4rem 0', color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
        <p>&copy; 2026 Sakani. Built for the Hackathon.</p>
      </footer>
    </div>
  );
};

export default Home;
