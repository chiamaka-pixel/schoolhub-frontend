import { useEffect, useState } from 'react';
import apiClient from '../api/client';

interface CurrentUser {
  id: number;
  username: string;
  role: string;
  school_id: number | null;
  school_name: string | null;
  school_logo: string | null;
}

function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await apiClient.get('/me/');
        setUser(response.data);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return { user, loading };
}

export default useCurrentUser;