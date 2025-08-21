
import { Link, useNavigate } from 'react-router-dom';
import { EnvelopeIcon, LockClosedIcon, EyeIcon, EyeSlashIcon, UserIcon, UserPlusIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { z } from 'zod';
import { useAuth } from '../../../contexts/AuthContext';

const registerSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirm_password: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});


const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formValues, setFormValues] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: '',
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormValues({ ...formValues, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted with values:', formValues);
    setFormErrors({});
    setSuccessMessage('');

    const result = registerSchema.safeParse(formValues);
    if (!result.success) {
      console.log('Validation errors:', result.error.errors);
      const fieldErrors: { [key: string]: string } = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0]] = err.message;
      });
      setFormErrors(fieldErrors);
      return;
    }

    console.log('Validation passed, calling register API...');

    setIsLoading(true);

    try {
      const registerResult = await register({
        full_name: formValues.full_name,
        username: formValues.username,
        email: formValues.email,
        password: formValues.password,
        confirm_password: formValues.confirm_password
      });

      if (registerResult.success) {
        if (registerResult.needsVerification) {
          // Redirect to verification page with email
          navigate('/verify', { state: { email: formValues.email } });
        } else {
          // If no verification needed, redirect to dashboard
          navigate('/dashboard');
        }
      } else {
        setFormErrors({ general: registerResult.error || 'Registration failed' });
      }
    } catch (error) {
      setFormErrors({ general: 'An unexpected error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-r from-blue-600 to-red-400 flex items-center justify-center">
      <div 
        className="p-10 rounded-xl shadow-md text-white w-full max-w-md"
        style={{ backgroundColor: "rgba(55, 20, 88, 0.5)" }}
      >
        <h1 className="text-3xl font-bold mb-2 text-center bg-gradient-to-r from-blue-400 to-pink-500 bg-clip-text text-transparent">
         Create Ptal AI Account
        </h1>
        <p className="text-center text-sm mb-6">Join us and automate your social media presence.</p>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 p-3 bg-green-500 bg-opacity-20 border border-green-500 rounded-md">
            <p className="text-green-300 text-sm">{successMessage}</p>
          </div>
        )}

        {/* General Error Message */}
        {formErrors.general && (
          <div className="mb-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 rounded-md">
            <p className="text-red-300 text-sm">{formErrors.general}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1" style={{ color: "#fff"}}>
              Full Name
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <UserIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="fullname"
                name="full_name"
                type="text"
                disabled={isLoading}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-black placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:opacity-50"
                placeholder="John Doe"
                value={formValues.full_name}
                onChange={handleChange}
              />
              {formErrors.full_name && (
                <p className="text-red-300 text-xs mt-1">{formErrors.full_name}</p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1" style={{ color: "#fff"}}>
              Username
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <UserIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="username"
                name="username"
                type="text"
                disabled={isLoading}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-black placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:opacity-50"
                placeholder="johndoe123"
                value={formValues.username}
                onChange={handleChange}
              />
              {formErrors.username && (
                <p className="text-red-300 text-xs mt-1">{formErrors.username}</p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1" style={{ color: "#fff"}}>
              Email Address
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <EnvelopeIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                disabled={isLoading}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-black placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:opacity-50"
                placeholder="Enter your email"
                value={formValues.email}
                onChange={handleChange}
              />
              {formErrors.email && (
                <p className="text-red-300 text-xs mt-1">{formErrors.email}</p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1" style={{ color: "#fff"}}>
             Password
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockClosedIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                disabled={isLoading}
                className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-black placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:opacity-50"
                placeholder="Enter your password"
                value={formValues.password}
                onChange={handleChange}
              />
              {formErrors.password && (
                <p className="text-red-300 text-xs mt-1">{formErrors.password}</p>
              )}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 focus:outline-none cursor-pointer disabled:opacity-50"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1" style={{ color: "#fff"}}>
              Confirm Password
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockClosedIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="confirm_password"
                name="confirm_password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={formValues.confirm_password}
                onChange={handleChange}
                disabled={isLoading}
                className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-black placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:opacity-50"
                placeholder="confirm password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isLoading}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 focus:outline-none cursor-pointer disabled:opacity-50"
                tabIndex={-1}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? (
                  <EyeIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            {formErrors.confirm_password && (
              <p className="text-red-300 text-xs mt-1">{formErrors.confirm_password}</p>
            )}
          </div>

          <div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-700 to-pink-500 text-white w-full py-2 px-4 rounded-lg shadow-lg font-semibold text-lg hover:opacity-90 hover:scale-[1.01] active:scale-100 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Creating Account...
              </>
            ) : (
              <>
                <UserPlusIcon className="h-5 w-5" />
                Create Account
              </>
            )}
          </button>
          </div>
        </form>

        <p className="text-sm text-center mt-4">
          Already have an account? <Link to="/login" className="text-blue-300">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;