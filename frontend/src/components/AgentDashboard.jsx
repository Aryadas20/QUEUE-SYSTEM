function AgentDashboard({ questions, leads, onMarkHandled }) {
  return (
    <div>
      <div className="tag">Agent Dashboard</div>

      <div style={{ marginBottom: '2rem' }}>
        <h3 className="panel-title">Live Questions</h3>
        <div className="questions-list">
          {questions.length === 0 ? (
            <p style={{ color: '#64748b', fontStyle: 'italic' }}>No questions yet</p>
          ) : (
            questions.map((q) => (
              <div key={q._id || q.id} className="question-card">
                <header>
                  <span>{q.buyerId?.name || 'Buyer'}</span>
                  <span className="pill">{q.status}</span>
                </header>
                <div style={{ marginBottom: '0.5rem' }}>{q.text}</div>
                <footer>
                  <span>{new Date(q.createdAt).toLocaleTimeString()}</span>
                  {q.status === 'New' && (
                    <button
                      onClick={() => onMarkHandled(q._id || q.id)}
                      style={{
                        background: '#10b981',
                        color: 'white',
                        border: 'none',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      Mark Handled
                    </button>
                  )}
                </footer>
              </div>
            ))
          )}
        </div>
      </div>

      <div>
        <h3 className="panel-title">Interested Buyers ({leads.length})</h3>
        <div className="leads-list">
          {leads.length === 0 ? (
            <p style={{ color: '#64748b', fontStyle: 'italic' }}>No leads yet</p>
          ) : (
            leads.map((lead) => (
              <div key={lead._id || lead.id} className="lead-card">
                <strong>{lead.buyerId?.name || 'Buyer'}</strong>
                <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
                  {lead.buyerId?.email}
                </div>
                {lead.buyerId?.phone && (
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Phone: {lead.buyerId.phone}</div>
                )}
                {lead.buyerId?.budget && (
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Budget: {lead.buyerId.budget}</div>
                )}
                {lead.buyerId?.intent && (
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Intent: {lead.buyerId.intent}</div>
                )}
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                  Expressed: {new Date(lead.expressedAt).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default AgentDashboard;

