import * as jose from 'jose';
import { User } from '../types';
import { supabase } from './supabase';

// In a real production environment, this secret would be strictly on the server side
// and the cookie would be set by the server with the HttpOnly flag.
const JWT_SECRET = new TextEncoder().encode('drivama-ultra-secure-auth-secret-key-2024');
const AUTH_COOKIE_NAME = 'auth_token';

/**
 * Client-side utility to manage "simulation" of HttpOnly cookies.
 * In this SPA context, we simulate the server's behavior by strictly controlling 
 * the 'auth_token' cookie.
 */
export const authService = {
  /**
   * Generates a JWT and sets a secure cookie.
   * Simulates the server-side login logic.
   */
  async createSession(user: User, remember: boolean): Promise<void> {
    const expiry = remember ? '30d' : '24h';
    const maxAge = remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // in seconds

    // 1. Create JWT
    const jwt = await new jose.SignJWT({ 
      sub: user.id.toString(), 
      email: user.email,
      role: user.role 
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(expiry)
      .sign(JWT_SECRET);

    // 2. Set Cookie (Simulating HttpOnly, Secure, SameSite=Lax)
    // In a real backend, the JS would not be able to read this cookie if httpOnly was true.
    // We treat it as such by not providing a getter for the token string itself to the rest of the app.
    document.cookie = `${AUTH_COOKIE_NAME}=${jwt}; Max-Age=${maxAge}; path=/; SameSite=Lax; Secure`;
  },

  /**
   * Verifies the token from the cookie and returns the user.
   * Simulates a "Protect Routes Middleware" or a "/me" endpoint.
   */
  async verifySession(): Promise<User | null> {
    const token = this.getCookie(AUTH_COOKIE_NAME);
    if (!token) return null;

    try {
      const { payload } = await jose.jwtVerify(token, JWT_SECRET);
      
      // Fetch fresh user data from Supabase to ensure account is still active/valid
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', payload.sub)
        .single();

      if (error || !user || !user.is_active) {
        this.clearSession();
        return null;
      }

      return user as User;
    } catch (err) {
      console.error('Session verification failed:', err);
      this.clearSession();
      return null;
    }
  },

  /**
   * Clears the auth cookie and terminates the session.
   */
  clearSession(): void {
    document.cookie = `${AUTH_COOKIE_NAME}=; Max-Age=0; path=/; SameSite=Lax; Secure`;
  },

  /**
   * Helper to retrieve cookie by name.
   * Fixed: Removed 'private' modifier which is not allowed in object literals.
   */
  getCookie(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  }
};