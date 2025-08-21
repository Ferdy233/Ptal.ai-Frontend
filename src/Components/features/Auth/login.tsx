
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { EnvelopeIcon, LockClosedIcon, EyeIcon, EyeSlashIcon, UserPlusIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get the intended destination or default to dashboard
  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login(formData.username, formData.password);

      if (result.success) {
        // Redirect to intended destination or dashboard
        navigate(from, { replace: true });
      } else {
        if (result.needsVerification) {
          // Redirect to verification page - we'll need to get the email somehow
          // For now, we'll show an error and ask them to verify
          setError('Please verify your account first. Check your email for the verification code.');
          // You might want to redirect to verification page if you have the email
          // navigate('/verify', { state: { email: userEmail } });
        } else {
          setError(result.error || 'Login failed');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="h-screen bg-gradient-to-r from-blue-600 to-red-400 flex items-center justify-center ">
      <div className=" p-10  rounded-xl shadow-md text-white w-full max-w-md "style={{ backgroundColor: "rgba(55, 20, 88, 0.5)"}}>
        <h1 className="text-4xl font-bold mb-2  text-center bg-gradient-to-r from-blue-400 to-pink-500 bg-clip-text text-transparent">Ptal AI Login</h1>
        <p className="text-center text-sm mb-6">Access your social media automation dashboard.</p>
        {error && (
          <div className="mb-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 rounded-md">
            <p className="text-red-300 text-sm">{error}</p>
            {error.includes('verify') && (
              <p className="text-red-300 text-xs mt-2">
                <Link to="/verify" className="text-blue-300 hover:text-blue-200 underline">
                  Go to verification page
                </Link>
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
        <div className="mb-6">
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-6" style={{ color: "#fff"}}>
              Username or Full Name
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <EnvelopeIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-black placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:opacity-50"
                placeholder="Enter your username or full name"
              />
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
                value={formData.password}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-black placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:opacity-50"
                placeholder="Enter your password"
              />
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

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-700 to-pink-500 text-white w-full py-2 px-4 rounded-lg shadow-lg font-semibold text-lg hover:opacity-90 hover:scale-[1.01] active:scale-100 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Signing In...
              </>
            ) : (
              <>
                <UserPlusIcon className="h-5 w-5" />
                Secure Login
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-4">
          <p className="text-sm mb-2">
            <Link to="/forgot-password" className="text-blue-300 hover:text-blue-200 underline">
              Forgot your password?
            </Link>
          </p>
          <p className="text-sm">
            Don’t have an account? <Link to="/register" className="text-blue-300 hover:text-blue-200">Sign up here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
