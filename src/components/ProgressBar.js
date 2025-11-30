import './ProgressBar.css';

export default function ProgressBar({ current, target, startWeight }) {
  if (!target || !current || !startWeight) {
    return <div className="progress-bar-container">No target set</div>;
  }

  const isLosing = target < startWeight;
  const totalChange = Math.abs(startWeight - target);
  const currentChange = Math.abs(startWeight - current);
  const progress = Math.min(100, (currentChange / totalChange) * 100);

  const remaining = Math.abs(current - target);

  return (
    <div className="progress-bar-container">
      <div className="progress-info">
        <div className="progress-label">
          <span>Start: {startWeight.toFixed(1)} kg</span>
          <span>Current: {current.toFixed(1)} kg</span>
          <span>Target: {target.toFixed(1)} kg</span>
        </div>
        <div className="progress-remaining">
          {remaining > 0 ? (
            <span>{remaining.toFixed(1)} kg to go</span>
          ) : (
            <span className="success">🎉 Target achieved!</span>
          )}
        </div>
      </div>
      <div className="progress-bar-wrapper">
        <div
          className="progress-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="progress-percentage">{progress.toFixed(1)}%</div>
    </div>
  );
}

