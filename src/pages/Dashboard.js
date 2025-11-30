import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, getDocs, getDoc, doc, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useNavigate } from 'react-router-dom';
import WeightChart from '../components/WeightChart';
import ProgressBar from '../components/ProgressBar';
import StatsCard from '../components/StatsCard';
import './Dashboard.css';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [weights, setWeights] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalExercises: 0,
    thisWeekExercises: 0,
    thisMonthExercises: 0,
    currentWeight: 0,
    targetWeight: 0
  });

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  async function loadData() {
    try {
      // Load user profile
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userDocSnap = await getDoc(userDocRef);
      if (userDocSnap.exists()) {
        const userData = { id: currentUser.uid, ...userDocSnap.data() };
        setUserData(userData);
        setStats(prev => ({
          ...prev,
          currentWeight: userData.currentWeight || 0,
          targetWeight: userData.targetWeight || 0
        }));
      }

      // Load weights
      const weightsQuery = query(
        collection(db, 'weights'),
        where('userId', '==', currentUser.uid),
        orderBy('date', 'desc'),
        limit(30)
      );
      const weightsSnapshot = await getDocs(weightsQuery);
      const weightsData = weightsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setWeights(weightsData);
      if (weightsData.length > 0) {
        setStats(prev => ({
          ...prev,
          currentWeight: weightsData[0].weight
        }));
      }

      // Load exercises
      const exercisesQuery = query(
        collection(db, 'exercises'),
        where('userId', '==', currentUser.uid),
        orderBy('date', 'desc')
      );
      const exercisesSnapshot = await getDocs(exercisesQuery);
      const exercisesData = exercisesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setExercises(exercisesData);

      // Calculate stats
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const thisWeek = exercisesData.filter(ex => new Date(ex.date) >= weekAgo);
      const thisMonth = exercisesData.filter(ex => new Date(ex.date) >= monthAgo);

      setStats(prev => ({
        ...prev,
        totalExercises: exercisesData.length,
        thisWeekExercises: thisWeek.length,
        thisMonthExercises: thisMonth.length
      }));
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!userData) {
    navigate('/profile-setup');
    return null;
  }

  const progress = userData.targetWeight && stats.currentWeight
    ? Math.max(0, Math.min(100, ((userData.currentWeight - stats.currentWeight) / (userData.currentWeight - userData.targetWeight)) * 100))
    : 0;

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>Weight & Training Tracker</h1>
        <div className="nav-links">
          <button onClick={() => navigate('/input')} className="nav-btn">Add Entry</button>
          <button onClick={() => navigate('/history')} className="nav-btn">History</button>
          <button onClick={handleLogout} className="nav-btn logout">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Dashboard</h2>
          <button onClick={() => navigate('/input')} className="btn-primary">
            + Add Weight/Exercise
          </button>
        </div>

        <div className="stats-grid">
          <StatsCard
            title="Current Weight"
            value={`${stats.currentWeight.toFixed(1)} kg`}
            icon="⚖️"
          />
          <StatsCard
            title="Target Weight"
            value={`${stats.targetWeight.toFixed(1)} kg`}
            icon="🎯"
          />
          <StatsCard
            title="Total Exercises"
            value={stats.totalExercises}
            icon="💪"
          />
          <StatsCard
            title="This Week"
            value={stats.thisWeekExercises}
            icon="📅"
          />
        </div>

        <div className="progress-section">
          <h3>Weight Progress</h3>
          <ProgressBar
            current={stats.currentWeight}
            target={stats.targetWeight}
            startWeight={userData.currentWeight}
          />
        </div>

        <div className="chart-section">
          <h3>Weight Trend (Last 30 Days)</h3>
          <WeightChart weights={weights} />
        </div>
      </div>
    </div>
  );
}

