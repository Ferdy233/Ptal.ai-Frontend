import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LockClosedIcon, KeyIcon, EyeIcon, EyeSlashIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../../contexts/AuthContext';

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    uid: '',
    token: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get email from navigation state
  const email = location.state?.email || '';

  useEffect(() => {
    // If no email, redirect to forgot password page
    if (!email) {
      navigate('/forgot-password');
    }
  }, [email, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    // Validation
    if (!formData.uid.trim()) {
      setError('Please enter the UID from your email');
      return;
    }

    if (!formData.token.trim()) {
      setError('Please enter the reset token from your email');
      return;
    }

    if (!formData.newPassword) {
      setError('Please enter a new password');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const result = await resetPassword(formData.uid.trim(), formData.token.trim(), formData.newPassword);

      if (result.success) {
        setSuccessMessage('Password reset successful! Redirecting to login...');
        // Redirect to login after success
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(result.error || 'Password reset failed. Please check your UID and token.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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
          <div className="mx-auto w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-4">
            <KeyIcon className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-pink-500 bg-clip-text text-transparent">
            Reset Password
          </h1>
          <p className="text-sm text-gray-300">
            Enter the UID and token from your email, then set your new password.
          </p>
          {email && (
            <p className="text-sm font-semibold text-blue-300 mt-2">
              For: {email}
            </p>
          )}
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 p-3 bg-green-500 bg-opacity-20 border border-green-500 rounded-md">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="h-5 w-5 text-green-300" />
              <p className="text-green-300 text-sm">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 rounded-md">
            <p className="text-red-300 text-sm text-center">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* UID Field */}
          <div className="mb-4">
            <label htmlFor="uid" className="block text-sm font-medium text-white mb-2">
              UID
            </label>
            <input
              id="uid"
              name="uid"
              type="text"
              value={formData.uid}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
              placeholder="Enter UID from email"
            />
          </div>

          {/* Token Field */}
          <div className="mb-4">
            <label htmlFor="token" className="block text-sm font-medium text-white mb-2">
              Reset Token
            </label>
            <input
              id="token"
              name="token"
              type="text"
              value={formData.token}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
              placeholder="Enter reset token from email"
            />
          </div>

          {/* New Password Field */}
          <div className="mb-4">
            <label htmlFor="newPassword" className="block text-sm font-medium text-white mb-2">
              New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockClosedIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="newPassword"
                name="newPassword"
                type={showPassword ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 focus:outline-none cursor-pointer disabled:opacity-50"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password Field */}
          <div className="mb-6">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-white mb-2">
              Confirm New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockClosedIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                placeholder="Confirm new password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isLoading}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 focus:outline-none cursor-pointer disabled:opacity-50"
                tabIndex={-1}
              >
                {showConfirmPassword ? (
                  <EyeIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-blue-600 text-white w-full py-3 px-4 rounded-lg shadow-lg font-semibold text-lg hover:opacity-90 hover:scale-[1.01] active:scale-100 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Resetting Password...
              </>
            ) : (
              <>
                <CheckCircleIcon className="h-5 w-5" />
                Reset Password
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <p className="text-sm text-gray-300 mb-2">
            <Link to="/forgot-password" className="text-blue-300 hover:text-blue-200">
              Didn't receive the email?
            </Link>
          </p>
          <p className="text-sm text-gray-300">
            Remember your password? <Link to="/login" className="text-blue-300 hover:text-blue-200">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
