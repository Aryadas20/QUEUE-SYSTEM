import { useState } from 'react';

function BuyerPanel({ buyer, onSendQuestion, onShowInterest, loading }) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onSendQuestion(message.trim());
      setMessage('');
    }
  };

  return (
    <div style={{ marginTop: '1.5rem' }}>
      <div className="tag">Buyer Console</div>
      <div className="buyer-summary">
        <div>
          <strong>{buyer?.name}</strong>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{buyer?.email}</div>
        </div>
      </div>

      <form className="question-form" onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a question for the agent..."
          disabled={loading}
        />
        <button className="interest-button" type="submit" disabled={loading || !message.trim()}>
          Send Question
        </button>
      </form>

      <button
        type="button"
        className="interest-button"
        onClick={onShowInterest}
        disabled={loading}
        style={{ marginTop: '0.75rem', background: '#10b981' }}
      >
        Show Interest
      </button>
    </div>
  );
}

export default BuyerPanel;

