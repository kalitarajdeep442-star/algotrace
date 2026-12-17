function UpsolveQueue({ queue }) {
  if (!queue) return null;

  const { weakestTags, targetRange, recommendations } = queue;

  return (
    <section className="card" aria-label="Smart Upsolve Queue">
      <h2 className="card-title">Smart Upsolve Queue</h2>

      <div className="upsolve-meta">
        <div>
          <strong>Target Rating:</strong>{' '}
          <span className="rating-pill">
            {targetRange.minRating} – {targetRange.maxRating}
          </span>
        </div>

        <div className="badge-group">
          <strong>Weakest Tags:</strong>
          {weakestTags.length > 0 ? (
            weakestTags.map((tag) => (
              <span key={tag} className="tag-badge">
                {tag}
              </span>
            ))
          ) : (
            <span className="empty-state">Not enough tag data yet</span>
          )}
        </div>
      </div>

      {recommendations.length === 0 ? (
        <p className="empty-state">
          No matching unsolved problems found in this rating range.
        </p>
      ) : (
        <div className="table-wrapper">
          <table className="problems-table">
            <thead>
              <tr>
                <th>Problem</th>
                <th>Rating</th>
                <th>Tags</th>
              </tr>
            </thead>
            <tbody>
              {recommendations.map((prob) => (
                <tr key={`${prob.contestId}-${prob.index}`}>
                  <td>
                    <a href={prob.url} target="_blank" rel="noreferrer">
                      {prob.contestId}
                      {prob.index}. {prob.name}
                    </a>
                  </td>
                  <td>
                    <span className="rating-pill">{prob.rating}</span>
                  </td>
                  <td className="problem-tags">{prob.tags.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default UpsolveQueue;