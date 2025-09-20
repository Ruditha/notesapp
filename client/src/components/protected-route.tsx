import { ReactNode, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
  fallback?: ReactNode;
  requireAuth?: boolean;
}

export function ProtectedRoute({ 
  children, 
  fallback,
  requireAuth = true 
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  // Compute desired redirect path but don't perform navigation during render
  let redirectPath: string | null = null;

  if (!isLoading) {
    if (requireAuth && !isAuthenticated && !fallback) {
      redirectPath = "/login";
    } else if (!requireAuth && isAuthenticated) {
      redirectPath = "/dashboard";
    }
  }

  // Perform navigation in useEffect (safe side-effect)
  useEffect(() => {
    if (redirectPath) {
      setLocation(redirectPath);
    }
    // we intentionally exclude setLocation from deps list to avoid unnecessary re-runs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [redirectPath]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If auth required but not authenticated and a fallback is provided, render it
  if (requireAuth && !isAuthenticated) {
    if (fallback) return <>{fallback}</>;
    // otherwise navigation will be attempted by useEffect, render nothing while redirecting
    return null;
  }

  // If guest-only page and user is authenticated, useEffect will redirect; render null
  if (!requireAuth && isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}

// Convenience component for pages that require authentication
export function RequireAuth({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <ProtectedRoute requireAuth={true} fallback={fallback}>
      {children}
    </ProtectedRoute>
  );
}

// Convenience component for pages that should redirect if authenticated (login/signup)
export function RequireGuest({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute requireAuth={false}>
      {children}
    </ProtectedRoute>
  );
}
