import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import BuyerRegister from './pages/BuyerRegister.jsx';
import BuyerLogin from './pages/BuyerLogin.jsx';
import Buyer from './pages/Buyer.jsx';
import AgentRegister from './pages/AgentRegister.jsx';
import AgentLogin from './pages/AgentLogin.jsx';
import AgentConsole from './pages/AgentConsole.jsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

function AppContent() {
  const { user, logout } = useAuth();

  const buyerGuard = (element) => {
    if (!user || user.role !== 'buyer') {
      return <Navigate to="/buyer/login" replace />;
    }
    return element;
  };

  const agentGuard = (element) => {
    if (!user || user.role !== 'agent') {
      return <Navigate to="/agent/login" replace />;
    }
    return element;
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Live Showcase</h1>
        <nav>
          {user ? (
            <>
              <span className="user-info">Welcome, {user.name}</span>
              <button className="logout-button" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/buyer/login">Buyer</NavLink>
              <NavLink to="/agent/login">Agent Dashboard</NavLink>
            </>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/buyer/login" replace />} />
        
        {/* Buyer Routes */}
        <Route path="/buyer/register" element={<BuyerRegister />} />
        <Route path="/buyer/login" element={<BuyerLogin />} />
        <Route path="/buyer" element={buyerGuard(<Buyer />)} />
        
        {/* Agent Routes */}
        <Route path="/agent/register" element={<AgentRegister />} />
        <Route path="/agent/login" element={<AgentLogin />} />
        <Route path="/agent" element={agentGuard(<AgentConsole />)} />
      </Routes>
    </div>
  );
}

export default App;

