"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type AdminSearchContextValue = {
  query: string;
  setQuery: (q: string) => void;
  clearQuery: () => void;
};

const AdminSearchContext = createContext<AdminSearchContextValue>({
  query: "",
  setQuery: () => {},
  clearQuery: () => {},
});

export function AdminSearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const clearQuery = useCallback(() => setQuery(""), []);

  const value = useMemo(
    () => ({ query, setQuery, clearQuery }),
    [query, clearQuery],
  );

  return (
    <AdminSearchContext.Provider value={value}>
      {children}
    </AdminSearchContext.Provider>
  );
}

export function useAdminSearch() {
  return useContext(AdminSearchContext);
}
