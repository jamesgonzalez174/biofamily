import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { profileQuery, memberSettingsQuery } from "@/lib/member-queries";

type Role = "admin" | "user";

interface AuthState {
  session: Session | null;
  user: User | null;
  roles: Role[];
  isAdmin: boolean;
  loading: boolean;
}

const AuthCtx = createContext<AuthState>({
  session: null, user: null, roles: [], isAdmin: false, loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();

  useEffect(() => {
    let mounted = true;
    // Roles and shared member data only need loading when the signed-in user
    // changes — not on every TOKEN_REFRESHED event.
    let loadedUserId: string | null = null;

    const fetchRoles = async (userId: string) => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
      if (!mounted) return;
      setRoles((data ?? []).map((r) => r.role as Role));
    };

    // Single source of truth: onAuthStateChange fires once with the initial
    // session on subscribe, so we don't need a separate getSession() call.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setLoading(false);
      const uid = s?.user?.id ?? null;
      if (uid === loadedUserId) return;
      loadedUserId = uid;
      if (s?.user) {
        // defer to avoid deadlocks inside the auth callback
        setTimeout(() => {
          fetchRoles(s.user.id);
          // Start loading shared member data before pages mount.
          qc.prefetchQuery(profileQuery(s.user.id));
          qc.prefetchQuery(memberSettingsQuery);
        }, 0);
      } else {
        setRoles([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthCtx.Provider value={{
      session, user: session?.user ?? null, roles,
      isAdmin: roles.includes("admin"), loading,
    }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
