import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import VideoPanel from '../components/VideoPanel.jsx';
import BuyerPanel from '../components/BuyerPanel.jsx';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { connectSocket, disconnectSocket, getSocket } from '../utils/socket.js';

function Buyer() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showcase, setShowcase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sendingQuestion, setSendingQuestion] = useState(false);
  const [expressingInterest, setExpressingInterest] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/buyer/login');
      return;
    }

    loadShowcase();
    const socket = connectSocket();

    socket.on('question-received', () => {
      // Questions are handled by agent dashboard
    });

    socket.on('showcase-status-updated', (data) => {
      if (showcase && showcase._id === data.showcaseId) {
        setShowcase((prev) => ({ ...prev, isLive: data.isLive }));
      }
    });

    return () => {
      disconnectSocket();
    };
  }, [user]);

  const loadShowcase = async () => {
    try {
      const response = await api.get('/showcase');
      if (response.data.length > 0) {
        const latestShowcase = response.data[0];
        setShowcase(latestShowcase);
        const socket = getSocket();
        if (socket) {
          socket.emit('join-showcase', latestShowcase._id);
        }
      }
    } catch (error) {
      console.error('Error loading showcase:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendQuestion = async (text) => {
    if (!showcase) return;

    setSendingQuestion(true);
    try {
      await api.post('/questions', {
        text,
        showcaseId: showcase._id
      });
    } catch (error) {
      console.error('Error sending question:', error);
      alert('Failed to send question. Please try again.');
    } finally {
      setSendingQuestion(false);
    }
  };

  const handleShowInterest = async () => {
    if (!showcase) return;

    setExpressingInterest(true);
    try {
      await api.post('/leads', {
        showcaseId: showcase._id
      });
      alert('Interest expressed! The agent will see you in their dashboard.');
    } catch (error) {
      if (error.response?.status === 400) {
        alert('You have already expressed interest.');
      } else {
        alert('Failed to express interest. Please try again.');
      }
    } finally {
      setExpressingInterest(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <p>Loading showcase...</p>
      </div>
    );
  }

  if (!showcase) {
    return (
      <div className="card">
        <p>No active showcase available. Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="page-grid">
      <section className="card">
        <div className="tag">Buyer</div>
        <VideoPanel listing={showcase} isLive={showcase.isLive} canControl={false} />
        <BuyerPanel
          buyer={user}
          onSendQuestion={handleSendQuestion}
          onShowInterest={handleShowInterest}
          loading={sendingQuestion || expressingInterest}
        />
      </section>

      <aside className="card" style={{ background: '#0f172a', color: 'white' }}>
        <h3>Live Chat</h3>
        <p style={{ marginTop: '1rem', opacity: 0.9 }}>
          Ask questions in real-time during the live showcase. Your questions will appear on the agent's private dashboard instantly.
        </p>
        <p style={{ marginTop: '1rem', opacity: 0.8 }}>
          Click "Show Interest" to let the agent know you're seriously interested in this property.
        </p>
      </aside>
    </div>
  );
}

export default Buyer;

