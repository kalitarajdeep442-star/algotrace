import { useRef, useState } from 'react';
import { parseSubmissions } from './utils/cfParser';
import { generateUpsolveQueue } from './utils/upsolveEngine';
import StatsCharts from './components/StatsCharts';
import UpsolveQueue from './components/UpsolveQueue';
import './App.css';

function App() {
  const [handle, setHandle] = useState('');
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [upsolveQueue, setUpsolveQueue] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Cache the full Codeforces problemset across searches without triggering re-renders
  const problemsetCacheRef = useRef(null);

  async function fetchProblemsetOnce() {
    if (problemsetCacheRef.current) {
      return problemsetCacheRef.current;
    }

    const res = await fetch('https://codeforces.com/api/problemset.problems');
    const data = await res.json();

    if (data.status !== 'OK') {
      throw new Error(data.comment || 'Could not load Codeforces problemset.');
    }

    problemsetCacheRef.current = data.result.problems;
    return problemsetCacheRef.current;
  }

  async function handleSearch(e) {
    e.preventDefault();

    const trimmedHandle = handle.trim();
    if (!trimmedHandle) {
      setError('Please enter a Codeforces handle.');
      setUser(null);
      setStats(null);
      setUpsolveQueue(null);
      return;
    }

    setLoading(true);
    setError('');
    setUser(null);
    setStats(null);
    setUpsolveQueue(null);

    try {
      const encodedHandle = encodeURIComponent(trimmedHandle);

      const [infoRes, statusRes, allProblems] = await Promise.all([
        fetch(`https://codeforces.com/api/user.info?handles=${encodedHandle}`),
        fetch(`https://codeforces.com/api/user.status?handle=${encodedHandle}`),
        fetchProblemsetOnce(),
      ]);

      const [infoData, statusData] = await Promise.all([
        infoRes.json(),
        statusRes.json(),
      ]);

      if (infoData.status !== 'OK') {
        throw new Error(infoData.comment || 'User not found.');
      }
      if (statusData.status !== 'OK') {
        throw new Error(statusData.comment || 'Could not load submissions.');
      }

      const foundUser = infoData.result[0];
      const parsedStats = parseSubmissions(statusData.result);
      const queue = generateUpsolveQueue(
        foundUser.rating,
        parsedStats.tagStats,
        parsedStats.solvedSet,
        allProblems
      );

      setUser(foundUser);
      setStats(parsedStats);
      setUpsolveQueue(queue);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const hasResults = Boolean(user || stats || upsolveQueue);

  return (
    <div className="app-container">
      <header className={`hero ${!hasResults && !loading ? 'hero--idle' : ''}`}>
        <h1 className="brand-title">
          Algo<span className="brand-accent">Trace</span>
        </h1>
        <p className="brand-subtitle">
          Analyze Codeforces submissions and get targeted upsolve recommendations.
        </p>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="Enter Codeforces handle (e.g., tourist)"
            className="search-input"
          />
          <button type="submit" disabled={loading} className="search-button">
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {user && (
        <section className="stats-grid" aria-label="User summary">
          <div className="stat-card">
            <div className="stat-label">Handle</div>
            <div className="stat-value">{user.handle}</div>
            <div className="stat-meta">{user.rank ?? 'Unrated'}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Current Rating</div>
            <div className="stat-value">{user.rating ?? 'Unrated'}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Max Rating</div>
            <div className="stat-value">{user.maxRating ?? 'Unrated'}</div>
            <div className="stat-meta">{user.maxRank ?? ''}</div>
          </div>

          {stats && (
            <div className="stat-card">
              <div className="stat-label">Total Solved</div>
              <div className="stat-value stat-value--accent">{stats.totalSolved}</div>
              <div className="stat-meta">Unique problems</div>
            </div>
          )}
        </section>
      )}

      {stats && <StatsCharts stats={stats} />}

      {upsolveQueue && <UpsolveQueue queue={upsolveQueue} />}
    </div>
  );
}

export default App;