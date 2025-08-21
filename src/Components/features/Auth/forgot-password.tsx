import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EnvelopeIcon, KeyIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../../contexts/AuthContext';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { forgotPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      const result = await forgotPassword(email.trim());

      if (result.success) {
        setSuccessMessage('Password reset instructions have been sent to your email. Please check your inbox.');
        // Redirect to reset password page after a delay
        setTimeout(() => {
          navigate('/reset-password', { state: { email: email.trim() } });
        }, 3000);
      } else {
        setError(result.error || 'Failed to send reset instructions. Please try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    // Clear error when user starts typing
    if (error) setError('');
  };

  return (
    <div className="h-screen bg-gradient-to-r from-blue-600 to-red-400 flex items-center justify-center">
      <div 
        className="p-10 rounded-xl shadow-md text-white w-full max-w-md"
        style={{ backgroundColor: "rgba(55, 20, 88, 0.5)" }}
      >
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mb-4">
            <KeyIcon className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-pink-500 bg-clip-text text-transparent">
            Forgot Password
          </h1>
          <p className="text-sm text-gray-300">
            Enter your email address and we'll send you instructions to reset your password.
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 p-3 bg-green-500 bg-opacity-20 border border-green-500 rounded-md">
            <p className="text-green-300 text-sm text-center">{successMessage}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 rounded-md">
            <p className="text-red-300 text-sm text-center">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <EnvelopeIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={handleEmailChange}
                required
                disabled={isLoading}
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md leading-5 bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                placeholder="Enter your email address"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !email.trim()}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-700 to-pink-500 text-white w-full py-3 px-4 rounded-lg shadow-lg font-semibold text-lg hover:opacity-90 hover:scale-[1.01] active:scale-100 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Sending Instructions...
              </>
            ) : (
              <>
                <EnvelopeIcon className="h-5 w-5" />
                Send Reset Instructions
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <Link 
            to="/login" 
            className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 text-sm font-medium"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Login
          </Link>
        </div>

        <div className="mt-4 text-center">
          <p className="text-sm text-gray-300">
            Don't have an account? <Link to="/register" className="text-blue-300 hover:text-blue-200">Sign up here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
