// ─── Archive Hooks ────────────────────────────────────────────────────────
// Routes:
//   GET    /api/archive?entityType&search&page&pageSize
//   POST   /api/archive/{entityType}/{id}/restore
//   DELETE /api/archive/{entityType}/{id}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../lib/apiClient';
import toast from 'react-hot-toast';

/**
 * Paginated list of soft-deleted records.
 * @param {{ entityType?: string, search?: string, page?: number, pageSize?: number }} params
 * @returns {import('@tanstack/react-query').UseQueryResult<import('../types').PagedResult>}
 */
export const useArchivedRecords = (params = {}) => {
  const { entityType = '', search = '', page = 1, pageSize = 25 } = params;

  return useQuery({
    queryKey: ['archive', { entityType, search, page, pageSize }],
    queryFn: () => {
      const q = new URLSearchParams({ page, pageSize });
      if (entityType) q.set('entityType', entityType);
      if (search)     q.set('search', search);
      return apiClient.get(`/archive?${q}`).then((r) => r.data?.data ?? r.data);
    },
  });
};

/**
 * Restore a single archived record back to its active state.
 * mutate({ entityType: string, entityId: number })
 */
export const useRestoreRecord = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ entityType, entityId }) =>
      apiClient
        .post(`/archive/${entityType}/${entityId}/restore`)
        .then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['archive'] });
      toast.success('Record restored successfully');
    },
    onError: (e) => toast.error(e.response?.data?.message ?? 'Failed to restore record'),
  });
};

/**
 * Permanently delete a single archived record. Irreversible.
 * Restricted to TENANT_OWNER role.
 * mutate({ entityType: string, entityId: number })
 */
export const usePurgeRecord = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ entityType, entityId }) =>
      apiClient
        .delete(`/archive/${entityType}/${entityId}`)
        .then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['archive'] });
      toast.success('Record permanently deleted');
    },
    onError: (e) => toast.error(e.response?.data?.message ?? 'Failed to purge record'),
  });
};
