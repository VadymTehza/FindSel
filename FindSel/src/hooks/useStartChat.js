import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { startChat } from '../api/chats.js';
import { useAuth } from '../context/useAuth.js';

// «Написати продавцю»: створює (або знаходить) чат і відкриває його
export function useStartChat() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const start = async (productId) => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    setError('');
    setLoading(true);
    try {
      const chat = await startChat(user, productId);
      navigate(`/chats?chat=${chat.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { start, error, loading };
}
