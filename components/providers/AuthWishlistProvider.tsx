"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface ClientUser {
  id: string;
  customerCode: string;
  email: string;
  name: string;
  avatar?: string;
  role: "ADMIN" | "CUSTOMER";
}

interface AuthWishlistContextValue {
  user: ClientUser | null;
  loading: boolean;
  wishlistSlugs: string[];
  isLiked: (slug: string) => boolean;
  refreshAuth: () => Promise<void>;
  toggleLike: (slug: string) => Promise<{ ok: boolean; needsAuth?: boolean; liked?: boolean }>;
  logout: () => Promise<void>;
}

const AuthWishlistContext = createContext<AuthWishlistContextValue>({
  user: null,
  loading: true,
  wishlistSlugs: [],
  isLiked: () => false,
  refreshAuth: async () => {},
  toggleLike: async () => ({ ok: false }),
  logout: async () => {},
});

export function AuthWishlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      if (meRes.ok) {
        const meData = (await meRes.json()) as { user?: ClientUser | null };
        setUser(meData.user ?? null);
        if (meData.user) {
          const wRes = await fetch("/api/wishlist", { cache: "no-store" });
          if (wRes.ok) {
            const wData = (await wRes.json()) as { slugs?: string[] };
            setWishlistSlugs(wData.slugs ?? []);
          }
        } else {
          setWishlistSlugs([]);
        }
      } else {
        setUser(null);
        setWishlistSlugs([]);
      }
    } catch {
      setUser(null);
      setWishlistSlugs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const isLiked = useCallback(
    (slug: string) => wishlistSlugs.includes(slug),
    [wishlistSlugs]
  );

  const toggleLike = useCallback(
    async (slug: string) => {
      if (!user) {
        return { ok: false, needsAuth: true };
      }

      const currentlyLiked = wishlistSlugs.includes(slug);
      setWishlistSlugs((prev) =>
        currentlyLiked ? prev.filter((s) => s !== slug) : [slug, ...prev]
      );

      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productSlug: slug }),
        });
        if (res.status === 401) {
          setWishlistSlugs((prev) =>
            currentlyLiked ? [slug, ...prev] : prev.filter((s) => s !== slug)
          );
          return { ok: false, needsAuth: true };
        }
        if (!res.ok) {
          setWishlistSlugs((prev) =>
            currentlyLiked ? [slug, ...prev] : prev.filter((s) => s !== slug)
          );
          return { ok: false };
        }
        const data = (await res.json()) as { liked: boolean; slugs: string[] };
        setWishlistSlugs(data.slugs);
        return { ok: true, liked: data.liked };
      } catch {
        setWishlistSlugs((prev) =>
          currentlyLiked ? [slug, ...prev] : prev.filter((s) => s !== slug)
        );
        return { ok: false };
      }
    },
    [user, wishlistSlugs]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistSlugs([]);
  }, []);

  return (
    <AuthWishlistContext.Provider
      value={{
        user,
        loading,
        wishlistSlugs,
        isLiked,
        refreshAuth,
        toggleLike,
        logout,
      }}
    >
      {children}
    </AuthWishlistContext.Provider>
  );
}

export function useAuthWishlist() {
  return useContext(AuthWishlistContext);
}
