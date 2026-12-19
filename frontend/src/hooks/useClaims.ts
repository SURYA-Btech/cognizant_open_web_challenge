import { useQuery } from '@tanstack/react-query';
import { claimService } from '@/services/api/claimService';

export function useClaims(filters?: { customerId?: string; hospitalId?: string }) {
  return useQuery({
    queryKey: ['claims', filters?.customerId ?? 'all', filters?.hospitalId ?? 'all'],
    queryFn: () => claimService.getClaims(filters),
  });
}
