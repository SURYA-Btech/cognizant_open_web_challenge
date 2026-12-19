import { useQuery } from '@tanstack/react-query';
import { policyService, planService } from '@/services/api/policyService';

export function usePolicies(customerId?: string) {
  return useQuery({
    queryKey: ['policies', customerId ?? 'all'],
    queryFn: () => policyService.getPolicies(customerId),
  });
}

export function usePlans() {
  return useQuery({
    queryKey: ['plans'],
    queryFn: () => planService.getPlans(),
  });
}
