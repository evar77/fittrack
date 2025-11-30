import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import './Input.css';

export default function Input() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('weight');
  const [weight, setWeight] = useState('');
  const [exerciseType, setExerciseType] = useState('jogging');
  const [duration, setDuration] = useState('');
  const [reps, setReps] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const exerciseTypes = [
    { value: 'jogging', label: 'Jogging', needsDuration: true },
    { value: 'push-up', label: 'Push-up', needsReps: true },
    { value: 'sit-up', label: 'Sit-up', needsReps: true },
    { value: 'gym', label: 'Gym', needsDuration: true },
    { value: 'cycling', label: 'Cycling', needsDuration: true },
    { value: 'swimming', label: 'Swimming', needsDuration: true },
    { value: 'yoga', label: 'Yoga', needsDuration: true },
    { value: 'other', label: 'Other', needsDuration: true }
  ];

  const selectedExercise = exerciseTypes.find(ex => ex.value === exerciseType);

  async function handleWeightSubmit(e) {
    e.preventDefault();

    if (!weight || parseFloat(weight) <= 0) {
      return setError('Please enter a valid weight');
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);

      await addDoc(collection(db, 'weights'), {
        userId: currentUser.uid,
        weight: parseFloat(weight),
        date: new Date().toISOString()
      });

      setSuccess('Weight recorded successfully!');
      setWeight('');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError('Failed to record weight: ' + err.message);
    }

    setLoading(false);
  }

  async function handleExerciseSubmit(e) {
    e.preventDefault();

    const needsDuration = selectedExercise?.needsDuration;
    const needsReps = selectedExercise?.needsReps;

    if (needsDuration && (!duration || parseFloat(duration) <= 0)) {
      return setError('Please enter a valid duration');
    }

    if (needsReps && (!reps || parseInt(reps) <= 0)) {
      return setError('Please enter a valid number of reps');
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);

      const exerciseData = {
        userId: currentUser.uid,
        type: exerciseType,
        date: new Date().toISOString()
      };

      if (needsDuration) {
        exerciseData.duration = parseFloat(duration);
        exerciseData.unit = 'minutes';
      }

      if (needsReps) {
        exerciseData.reps = parseInt(reps);
        exerciseData.unit = 'reps';
      }

      await addDoc(collection(db, 'exercises'), exerciseData);

      setSuccess('Exercise recorded successfully!');
      setDuration('');
      setReps('');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError('Failed to record exercise: ' + err.message);
    }

    setLoading(false);
  }

  return (
    <div className="input-page">
      <nav className="navbar">
        <h1>Weight & Training Tracker</h1>
        <div className="nav-links">
          <button onClick={() => navigate('/dashboard')} className="nav-btn">Dashboard</button>
          <button onClick={() => navigate('/history')} className="nav-btn">History</button>
        </div>
      </nav>

      <div className="input-container">
        <div className="input-card">
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'weight' ? 'active' : ''}`}
              onClick={() => setActiveTab('weight')}
            >
              Add Weight
            </button>
            <button
              className={`tab ${activeTab === 'exercise' ? 'active' : ''}`}
              onClick={() => setActiveTab('exercise')}
            >
              Add Exercise
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          {activeTab === 'weight' ? (
            <form onSubmit={handleWeightSubmit} className="input-form">
              <div className="form-group">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="e.g., 70.5"
                  min="30"
                  max="300"
                  step="0.1"
                  required
                />
              </div>
              <button disabled={loading} type="submit" className="btn-primary">
                {loading ? 'Recording...' : 'Record Weight'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleExerciseSubmit} className="input-form">
              <div className="form-group">
                <label>Exercise Type</label>
                <select
                  value={exerciseType}
                  onChange={(e) => setExerciseType(e.target.value)}
                  className="select-input"
                >
                  {exerciseTypes.map(ex => (
                    <option key={ex.value} value={ex.value}>
                      {ex.label}
                    </option>
                  ))}
                </select>
              </div>

              {selectedExercise?.needsDuration && (
                <div className="form-group">
                  <label>Duration (minutes)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g., 30"
                    min="1"
                    step="1"
                    required
                  />
                </div>
              )}

              {selectedExercise?.needsReps && (
                <div className="form-group">
                  <label>Number of Reps</label>
                  <input
                    type="number"
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    placeholder="e.g., 50"
                    min="1"
                    step="1"
                    required
                  />
                </div>
              )}

              <button disabled={loading} type="submit" className="btn-primary">
                {loading ? 'Recording...' : 'Record Exercise'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

