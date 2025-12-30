import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import VideoPanel from '../components/VideoPanel.jsx';
import AgentDashboard from '../components/AgentDashboard.jsx';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { connectSocket, disconnectSocket, getSocket } from '../utils/socket.js';

function AgentConsole() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showcase, setShowcase] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/agent/login');
      return;
    }

    loadShowcase();
    const socket = connectSocket();

    socket.on('question-received', (data) => {
      setQuestions((prev) => [data.question, ...prev]);
    });

    socket.on('lead-received', (data) => {
      setLeads((prev) => [data.lead, ...prev]);
    });

    socket.on('question-updated', (data) => {
      setQuestions((prev) =>
        prev.map((q) => (q._id === data.question._id ? data.question : q))
      );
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
        loadQuestions(latestShowcase._id);
        loadLeads(latestShowcase._id);
      } else {
        // Create a default showcase if none exists
        const newShowcase = await api.post('/showcase', {
          title: 'Live Showcase',
          location: 'San Mateo, CA',
          scheduledTime: new Date().toISOString()
        });
        setShowcase(newShowcase.data);
        const socket = getSocket();
        if (socket) {
          socket.emit('join-showcase', newShowcase.data._id);
        }
      }
    } catch (error) {
      console.error('Error loading showcase:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadQuestions = async (showcaseId) => {
    try {
      const response = await api.get(`/questions/showcase/${showcaseId}`);
      setQuestions(response.data);
    } catch (error) {
      console.error('Error loading questions:', error);
    }
  };

  const loadLeads = async (showcaseId) => {
    try {
      const response = await api.get(`/leads/showcase/${showcaseId}`);
      setLeads(response.data);
    } catch (error) {
      console.error('Error loading leads:', error);
    }
  };

  const handleToggleLive = async () => {
    if (!showcase) return;

    try {
      const response = await api.patch(`/showcase/${showcase._id}/live`, {
        isLive: !showcase.isLive
      });
      setShowcase(response.data);
    } catch (error) {
      console.error('Error updating live status:', error);
      alert('Failed to update live status');
    }
  };

  const handleMarkHandled = async (questionId) => {
    try {
      await api.patch(`/questions/${questionId}/handle`);
      setQuestions((prev) =>
        prev.map((q) => (q._id === questionId ? { ...q, status: 'Handled' } : q))
      );
    } catch (error) {
      console.error('Error marking question as handled:', error);
      alert('Failed to mark question as handled');
    }
  };

  if (loading) {
    return (
      <div className="card">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (!showcase) {
    return (
      <div className="card">
        <p>No showcase available. Please create one.</p>
      </div>
    );
  }

  return (
    <div className="page-grid">
      <section className="card">
        <div className="tag">Agent Console</div>
        <h2 style={{ marginBottom: '1rem' }}>Welcome back, {user?.name}</h2>
        <VideoPanel
          listing={showcase}
          isLive={showcase.isLive}
          onToggleLive={handleToggleLive}
          canControl={true}
        />
      </section>

      <section className="card">
        <AgentDashboard
          questions={questions}
          leads={leads}
          onMarkHandled={handleMarkHandled}
        />
      </section>
    </div>
  );
}

export default AgentConsole;

