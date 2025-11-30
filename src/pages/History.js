import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useNavigate } from 'react-router-dom';
import './History.css';

export default function History() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [weights, setWeights] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadHistory();
    }
  }, [currentUser]);

  async function loadHistory() {
    try {
      // Load weights
      const weightsQuery = query(
        collection(db, 'weights'),
        where('userId', '==', currentUser.uid),
        orderBy('date', 'desc')
      );
      const weightsSnapshot = await getDocs(weightsQuery);
      const weightsData = weightsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setWeights(weightsData);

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
    } catch (err) {
      console.error('Error loading history:', err);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatExerciseType(type) {
    return type.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  const allItems = [
    ...weights.map(w => ({ ...w, type: 'weight' })),
    ...exercises.map(e => ({ ...e, type: 'exercise' }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (loading) {
    return <div className="loading">Loading history...</div>;
  }

  return (
    <div className="history-page">
      <nav className="navbar">
        <h1>Weight & Training Tracker</h1>
        <div className="nav-links">
          <button onClick={() => navigate('/dashboard')} className="nav-btn">Dashboard</button>
          <button onClick={() => navigate('/input')} className="nav-btn">Add Entry</button>
        </div>
      </nav>

      <div className="history-container">
        <h2>Activity History</h2>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All ({allItems.length})
          </button>
          <button
            className={`tab ${activeTab === 'weights' ? 'active' : ''}`}
            onClick={() => setActiveTab('weights')}
          >
            Weights ({weights.length})
          </button>
          <button
            className={`tab ${activeTab === 'exercises' ? 'active' : ''}`}
            onClick={() => setActiveTab('exercises')}
          >
            Exercises ({exercises.length})
          </button>
        </div>

        <div className="history-list">
          {activeTab === 'all' && (
            <>
              {allItems.length === 0 ? (
                <div className="empty-state">No activity recorded yet.</div>
              ) : (
                allItems.map(item => (
                  <div key={item.id} className="history-item">
                    {item.type === 'weight' ? (
                      <>
                        <div className="item-icon">⚖️</div>
                        <div className="item-content">
                          <div className="item-title">Weight Recorded</div>
                          <div className="item-details">{item.weight} kg</div>
                          <div className="item-date">{formatDate(item.date)}</div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="item-icon">💪</div>
                        <div className="item-content">
                          <div className="item-title">{formatExerciseType(item.type)}</div>
                          <div className="item-details">
                            {item.duration ? `${item.duration} minutes` : ''}
                            {item.reps ? `${item.reps} reps` : ''}
                          </div>
                          <div className="item-date">{formatDate(item.date)}</div>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </>
          )}

          {activeTab === 'weights' && (
            <>
              {weights.length === 0 ? (
                <div className="empty-state">No weight records yet.</div>
              ) : (
                weights.map(weight => (
                  <div key={weight.id} className="history-item">
                    <div className="item-icon">⚖️</div>
                    <div className="item-content">
                      <div className="item-title">Weight Recorded</div>
                      <div className="item-details">{weight.weight} kg</div>
                      <div className="item-date">{formatDate(weight.date)}</div>
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          {activeTab === 'exercises' && (
            <>
              {exercises.length === 0 ? (
                <div className="empty-state">No exercise records yet.</div>
              ) : (
                exercises.map(exercise => (
                  <div key={exercise.id} className="history-item">
                    <div className="item-icon">💪</div>
                    <div className="item-content">
                      <div className="item-title">{formatExerciseType(exercise.type)}</div>
                      <div className="item-details">
                        {exercise.duration ? `${exercise.duration} minutes` : ''}
                        {exercise.reps ? `${exercise.reps} reps` : ''}
                      </div>
                      <div className="item-date">{formatDate(exercise.date)}</div>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

