import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { doc, setDoc, getDoc, collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import './ProfileSetup.css';

export default function ProfileSetup() {
  const [height, setHeight] = useState('');
  const [currentWeight, setCurrentWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Check if profile already exists
    const checkProfile = async () => {
      if (currentUser) {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          navigate('/dashboard');
        }
      }
    };
    checkProfile();
  }, [currentUser, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!height || !currentWeight || !targetWeight) {
      return setError('Please fill in all fields');
    }

    try {
      setError('');
      setLoading(true);

      const userData = {
        height: parseFloat(height),
        currentWeight: parseFloat(currentWeight),
        targetWeight: parseFloat(targetWeight),
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', currentUser.uid), userData);

      // Add initial weight entry
      const weightEntry = {
        weight: parseFloat(currentWeight),
        date: new Date().toISOString(),
        userId: currentUser.uid
      };

      await addDoc(collection(db, 'weights'), weightEntry);

      navigate('/dashboard');
    } catch (err) {
      setError('Failed to save profile: ' + err.message);
    }

    setLoading(false);
  }

  return (
    <div className="profile-setup-container">
      <div className="profile-setup-card">
        <h2>Setup Your Profile</h2>
        <p className="subtitle">Let's get started with your fitness journey!</p>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Height (cm)</label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="e.g., 170"
              min="100"
              max="250"
              required
            />
          </div>
          <div className="form-group">
            <label>Current Weight (kg)</label>
            <input
              type="number"
              value={currentWeight}
              onChange={(e) => setCurrentWeight(e.target.value)}
              placeholder="e.g., 70"
              min="30"
              max="300"
              step="0.1"
              required
            />
          </div>
          <div className="form-group">
            <label>Target Weight (kg)</label>
            <input
              type="number"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
              placeholder="e.g., 65"
              min="30"
              max="300"
              step="0.1"
              required
            />
          </div>
          <button disabled={loading} type="submit" className="btn-primary">
            {loading ? 'Saving...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}

