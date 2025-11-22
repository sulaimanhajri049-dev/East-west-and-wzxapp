
import { User } from '../types';

const USERS_KEY = 'sharq_users';
const SESSION_KEY = 'sharq_session';

export type SignupResult = 'SUCCESS' | 'EMAIL_EXISTS' | 'USERNAME_EXISTS';
export type LoginResult = {
  user: User | null;
  status: 'SUCCESS' | 'USER_NOT_FOUND' | 'WRONG_PASSWORD';
};

export const authService = {
  login: (email: string, pass: string): LoginResult => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find((u: any) => u.email === email);
    
    if (!user) {
      return { user: null, status: 'USER_NOT_FOUND' };
    }

    if (user.pass !== pass) {
      return { user: null, status: 'WRONG_PASSWORD' };
    }

    const safeUser = { email: user.email, name: user.name || email.split('@')[0] };
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return { user: safeUser, status: 'SUCCESS' };
  },

  signup: (email: string, pass: string, name: string): SignupResult => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    
    if (users.some((u: any) => u.email === email)) {
      return 'EMAIL_EXISTS'; 
    }
    
    if (users.some((u: any) => u.name === name)) {
      return 'USERNAME_EXISTS';
    }
    
    const newUser = { email, pass, name: name };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return 'SUCCESS';
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  }
};
