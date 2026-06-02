import React, { createContext, useContext, useReducer, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authService } from '../services/api';

const AuthContext = createContext(null);

const init = { user: null, wallet: null, token: null, loading: true, authed: false };

function reducer(state, action) {
  switch (action.type) {
    case 'LOADING':    return { ...state, loading: action.v };
    case 'LOGIN':      return { ...state, ...action.payload, authed: true, loading: false };
    case 'UPDATE_USER':return { ...state, user: { ...state.user, ...action.payload } };
    case 'UPDATE_BAL': return { ...state, wallet: { ...state.wallet, balance: action.balance } };
    case 'LOGOUT':     return { ...init, loading: false };
    default:           return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, init);

  useEffect(() => { restore(); }, []);

  const restore = async () => {
    try {
      const token = await SecureStore.getItemAsync('aw_token');
      if (!token) return dispatch({ type: 'LOADING', v: false });
      const res = await authService.getMe();
      dispatch({ type: 'LOGIN', payload: { token, ...res.data.data } });
    } catch {
      await SecureStore.deleteItemAsync('aw_token');
      dispatch({ type: 'LOADING', v: false });
    }
  };

  const login = async (token, user, wallet) => {
    await SecureStore.setItemAsync('aw_token', token);
    dispatch({ type: 'LOGIN', payload: { token, user, wallet } });
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('aw_token');
    dispatch({ type: 'LOGOUT' });
  };

  const updateBalance = (balance) => dispatch({ type: 'UPDATE_BAL', balance });
  const updateUser    = (data)    => dispatch({ type: 'UPDATE_USER', payload: data });

  return (
    <AuthContext.Provider value={{ ...state, login, logout, updateBalance, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
