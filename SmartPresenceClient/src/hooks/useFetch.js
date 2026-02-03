import { useState, useEffect } from 'react';

export const useFetch = (fn) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await fn();
        setData(result);
      } catch (err) {
        setError(err.message || 'Error fetching data');
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [fn]);

  return { data, loading, error, refetch: () => fn().then(setData).catch(setError) };
};
