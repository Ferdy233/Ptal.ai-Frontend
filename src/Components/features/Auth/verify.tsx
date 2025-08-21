import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { EnvelopeIcon, ShieldCheckIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../../contexts/AuthContext';

const VerifyAccount = () => {
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [resendMessage, setResendMessage] = useState('');
  const [countdown, setCountdown] = useState(0);

  const { verifyAccount, resendVerification } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get email from navigation state or localStorage
  const email = location.state?.email || localStorage.getItem('pending_verification_email') || '';

  useEffect(() => {
    // Store email in localStorage for page refreshes
    if (location.state?.email) {
      localStorage.setItem('pending_verification_email', location.state.email);
    }

    // Redirect to register if no email
    if (!email) {
      navigate('/register');
    }
  }, [email, navigate, location.state]);

  // Countdown timer for resend button
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!verificationCode.trim()) {
      setError('Please enter the verification code');
      return;
    }

    setIsLoading(true);

    try {
      const result = await verifyAccount(email, verificationCode.trim());

      if (result.success) {
        setSuccessMessage('Account verified successfully! Redirecting to dashboard...');
        // Clear pending verification email
        localStorage.removeItem('pending_verification_email');
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setError(result.error || 'Verification failed. Please check your code and try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setError('');
    setResendMessage('');
    setIsResending(true);

    try {
      const result = await resendVerification(email);

      if (result.success) {
        setResendMessage('Verification code sent! Please check your email.');
        setCountdown(60); // 60 second cooldown
      } else {
        setError(result.error || 'Failed to resend verification code. Please try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^a-zA-Z0-9]/g, ''); // Allow alphanumeric characters
    if (value.length <= 6) { // Assuming 6-character codes
      setVerificationCode(value);
    }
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
            <ShieldCheckIcon className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-pink-500 bg-clip-text text-transparent">
            Verify Your Account
          </h1>
          <p className="text-sm text-gray-300">
            We've sent a verification code to
          </p>
          <p className="text-sm font-semibold text-blue-300 mt-1">
            {email}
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

        {/* Resend Success Message */}
        {resendMessage && (
          <div className="mb-4 p-3 bg-blue-500 bg-opacity-20 border border-blue-500 rounded-md">
            <p className="text-blue-300 text-sm text-center">{resendMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="code" className="block text-sm font-medium text-white mb-2">
              Verification Code
            </label>
            <div className="relative">
              <input
                id="code"
                name="code"
                type="text"
                value={verificationCode}
                onChange={handleCodeChange}
                required
                disabled={isLoading}
                className="block w-full px-4 py-3 text-center text-2xl font-mono tracking-widest border border-gray-300 rounded-md leading-5 bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                placeholder="3f08a0"
                maxLength={6}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">
              Enter the 6-character verification code from your email
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading || !verificationCode.trim()}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-700 to-pink-500 text-white w-full py-3 px-4 rounded-lg shadow-lg font-semibold text-lg hover:opacity-90 hover:scale-[1.01] active:scale-100 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Verifying...
              </>
            ) : (
              <>
                <ShieldCheckIcon className="h-5 w-5" />
                Verify Account
              </>
            )}
          </button>

          {/* Resend Code Button */}
          <div className="text-center">
            <p className="text-sm text-gray-300 mb-2">
              Didn't receive the code?
            </p>
            <button
              type="button"
              onClick={handleResendCode}
              disabled={isResending || countdown > 0}
              className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isResending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-300"></div>
                  Sending...
                </>
              ) : countdown > 0 ? (
                <>
                  <ArrowPathIcon className="h-4 w-4" />
                  Resend in {countdown}s
                </>
              ) : (
                <>
                  <ArrowPathIcon className="h-4 w-4" />
                  Resend Code
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-300">
            Wrong email? <Link to="/register" className="text-blue-300 hover:text-blue-200">Register again</Link>
          </p>
          <p className="text-sm text-gray-300 mt-2">
            Already verified? <Link to="/login" className="text-blue-300 hover:text-blue-200">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyAccount;
