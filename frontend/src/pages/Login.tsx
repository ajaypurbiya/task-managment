import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { axiosPublic } from '../api/axios';
import useAuth from '../hooks/useAuth';

interface LoginFormInputs {
  email: string;
  password: string;
}

const Login = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormInputs>();
  const { setAccessToken, setUser } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data: LoginFormInputs) => {
    try {
      const response = await axiosPublic.post('/auth/login', data);
      const { accessToken, user } = response.data;
      setAccessToken(accessToken);
      setUser(user);
      navigate('/');
      alert('Logged in successfully.');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Login failed.';
      alert(`An error occurred: ${errorMessage}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="w-full max-w-md animate-fadeIn">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex justify-center items-center w-16 h-16 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-2xl mb-4 shadow-lg">
            <span className="text-2xl font-bold text-white">✓</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome Back</h1>
          <p className="text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-sky-600 hover:text-sky-700 transition-colors">
              Create one
            </Link>
          </p>
        </div>

        {/* Form Card */}
        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-800 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                {...register('email', { required: 'Email is required' })}
                className={`input-primary ${errors.email ? 'input-error' : ''}`}
              />
              {errors.email && (
                <p className="text-error flex items-center gap-1">
                  <span>⚠️</span> {errors.email.message as string}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-800 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password', { required: 'Password is required' })}
                className={`input-primary ${errors.password ? 'input-error' : ''}`}
              />
              {errors.password && (
                <p className="text-error flex items-center gap-1">
                  <span>⚠️</span> {errors.password.message as string}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full justify-center shadow-lg"
            >
              {isSubmitting ? (
                <>
                  <span className="inline-block animate-spin mr-2">⏳</span>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="text-sm text-gray-500">or</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs font-semibold text-blue-900 mb-2">Demo Credentials:</p>
            <p className="text-xs text-blue-800">
              <strong>Email:</strong> demo@example.com
            </p>
            <p className="text-xs text-blue-800">
              <strong>Password:</strong> password123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;