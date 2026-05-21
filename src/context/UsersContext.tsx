import React, { createContext, useCallback, useContext, useState } from 'react';

import { INITIAL_USERS, User } from '@/data/users';

interface UsersContextValue {
  users: User[];
  addUser: (data: Omit<User, 'id'>) => void;
  updateUser: (user: User) => void;
  toggleUser: (id: string) => void;
  deleteUser: (id: string) => void;
}

const UsersContext = createContext<UsersContextValue | null>(null);

export function UsersProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);

  const addUser = useCallback((data: Omit<User, 'id'>) => {
    setUsers(prev => [...prev, { ...data, id: Date.now().toString() }]);
  }, []);

  const updateUser = useCallback((updated: User) => {
    setUsers(prev => prev.map(u => (u.id === updated.id ? updated : u)));
  }, []);

  const toggleUser = useCallback((id: string) => {
    setUsers(prev =>
      prev.map(u => (u.id === id ? { ...u, isActive: !u.isActive } : u))
    );
  }, []);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  }, []);

  return (
    <UsersContext.Provider value={{ users, addUser, updateUser, toggleUser, deleteUser }}>
      {children}
    </UsersContext.Provider>
  );
}

export function useUsers(): UsersContextValue {
  const ctx = useContext(UsersContext);
  if (!ctx) throw new Error('useUsers must be used within UsersProvider');
  return ctx;
}
