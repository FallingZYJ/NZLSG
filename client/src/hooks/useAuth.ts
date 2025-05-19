import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";

// Define AuthUser type for type safety
export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isAuthenticated: boolean;
  subscription: 'free' | 'monthly' | 'annual' | 'student' | 'admin';
  subscriptionExpiryDate: string | Date;
  isStudent: boolean;
  isAdmin: boolean;
  studentId: string | null;
  school: string | null;
  studentVerified: boolean;
}

export function useAuth() {
  const { data: user, isLoading } = useQuery<AuthUser>({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }), 
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}