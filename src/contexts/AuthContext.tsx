import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Types for user and authentication
export interface User {
  id: string;
  email: string;
  full_name: string;
  is_verified?: boolean;
  created_at?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; needsVerification?: boolean }>;
  logout: () => Promise<void>;
  register: (userData: RegisterData) => Promise<{ success: boolean; error?: string; needsVerification?: boolean }>;
  verifyAccount: (email: string, code: string) => Promise<{ success: boolean; error?: string }>;
  resendVerification: (email: string) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (uid: string, token: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
}

export interface RegisterData {
  full_name: string;
  username: string;
  email: string;
  password: string;
  confirm_password: string;
}

// API base URL - using Vite proxy
const API_BASE_URL = '/api';

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Auth Provider component
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing authentication on app load
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const storedUser = localStorage.getItem('ptal_user');
        const storedToken = localStorage.getItem('ptal_token');
        
        if (storedUser && storedToken) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        // Clear invalid data
        localStorage.removeItem('ptal_user');
        localStorage.removeItem('ptal_token');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  // Login function
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string; needsVerification?: boolean }> => {
    try {
      setIsLoading(true);

      const response = await fetch(`${API_BASE_URL}/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: email, password }),
      });

      const data = await response.json();
      console.log('Login response data:', data);

      if (response.ok) {
        // Store token
        localStorage.setItem('ptal_token', data.token || data.access_token);

        // Since backend only returns token, create a basic user object
        // In a real app, you'd make another API call to get user details
        const basicUser: User = {
          id: 'temp_id', // You might want to decode this from the token or make another API call
          email: email, // This is actually the username, but we'll use it temporarily
          full_name: email, // Temporary - should get real name from user profile API
          is_verified: true // Assuming verified since login succeeded
        };

        localStorage.setItem('ptal_user', JSON.stringify(basicUser));
        setUser(basicUser);
        return { success: true };
      } else {
        // Check if account needs verification
        if (data.error && data.error.includes('verify')) {
          return { success: false, error: data.error, needsVerification: true };
        }
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error. Please check your connection.' };
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (userData: RegisterData): Promise<{ success: boolean; error?: string; needsVerification?: boolean }> => {
    try {
      setIsLoading(true);

      console.log('Sending registration request to:', `${API_BASE_URL}/register/`);
      console.log('Request body:', JSON.stringify(userData, null, 2));

      const response = await fetch(`${API_BASE_URL}/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        console.error('Non-JSON response received:', textResponse);

        // Handle specific error cases
        if (response.status === 500 && textResponse.includes('IntegrityError')) {
          return {
            success: false,
            error: 'This email or username is already registered. Please try with different credentials.'
          };
        }

        return {
          success: false,
          error: `Server error (${response.status}): Please try again later or contact support.`
        };
      }

      const data = await response.json();
      console.log('Response data:', data);

      if (response.ok) {
        // Registration successful - backend returns { "message": "User created successfully." }
        return { success: true, needsVerification: true };
      } else {
        // Handle error response
        return { success: false, error: data.error || data.message || data.detail || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'Network error. Please check your connection.' };
    } finally {
      setIsLoading(false);
    }
  };

  // Verify account function
  const verifyAccount = async (email: string, code: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);

      const response = await fetch(`${API_BASE_URL}/verify/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store user data and token after verification
        if (data.user && data.token) {
          localStorage.setItem('ptal_user', JSON.stringify(data.user));
          localStorage.setItem('ptal_token', data.token || data.access_token);
          setUser(data.user);
        }
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Verification failed' };
      }
    } catch (error) {
      console.error('Verification error:', error);
      return { success: false, error: 'Network error. Please check your connection.' };
    } finally {
      setIsLoading(false);
    }
  };

  // Resend verification function
  const resendVerification = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/resend-verification/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to resend verification code' };
      }
    } catch (error) {
      console.error('Resend verification error:', error);
      return { success: false, error: 'Network error. Please check your connection.' };
    }
  };

  // Forgot password function
  const forgotPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/forgot-password/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to send reset code' };
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      return { success: false, error: 'Network error. Please check your connection.' };
    }
  };

  // Reset password function
  const resetPassword = async (uid: string, token: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/reset-password/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uid, token, new_password: newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Password reset failed' };
      }
    } catch (error) {
      console.error('Reset password error:', error);
      return { success: false, error: 'Network error. Please check your connection.' };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      const token = localStorage.getItem('ptal_token');
      if (token) {
        // Call logout API
        await fetch(`${API_BASE_URL}/logout/`, {
          method: 'POST',
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with local logout even if API call fails
    } finally {
      // Always clear local storage
      setUser(null);
      localStorage.removeItem('ptal_user');
      localStorage.removeItem('ptal_token');
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    register,
    verifyAccount,
    resendVerification,
    forgotPassword,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
