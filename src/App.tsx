import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Auth from './pages/Auth';
import ProfileForm from './pages/ProfileForm';
import Feed from './pages/Feed';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/profile" element={<ProfileForm />} />
            <Route path="/feed" element={<Feed />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
