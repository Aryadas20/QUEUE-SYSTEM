import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';

function BuyerRegister() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    budget: '',
    intent: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/register/buyer', formData);
      login(response.data.token, response.data.user);
      navigate('/buyer');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="card">
        <form className="registration-form" onSubmit={handleSubmit}>
          <h2>Buyer Registration</h2>
          
          <label>
            Full Name *
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Email *
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Password *
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </label>

          <label>
            Phone
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </label>

          <label>
            Budget
            <input
              type="text"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              placeholder="e.g., $500K - $750K"
            />
          </label>

          <label>
            Intent
            <select name="intent" value={formData.intent} onChange={handleChange}>
              <option value="">Select intent</option>
              <option value="First-time buyer">First-time buyer</option>
              <option value="Investor">Investor</option>
              <option value="Relocating">Relocating</option>
              <option value="Upgrading">Upgrading</option>
            </select>
          </label>

          {error && <div className="form-error">{error}</div>}

          <button className="interest-button" type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p className="auth-footnote">
          Already have an account? <Link to="/buyer/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default BuyerRegister;

