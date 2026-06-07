import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export const useVideo = (id: string | undefined) => {
  return useQuery({
    queryKey: ['video', id],
    queryFn: async () => {
      if (!id) return null;
      const response = await api.get(`/projects/${id}`);
      return response.data;
    },
    enabled: !!id,
    refetchInterval: (query) => {
      // Poll if status is not completed
      return query.state.data?.status === 'COMPLETED' ? false : 3000;
    },
  });
};
