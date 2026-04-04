import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { axiosPublic } from '../api/axios';
import useAuth from '../hooks/useAuth';

interface RegisterFormInputs {
  name?: string;
  email: string;
  password: string;
}

const Register = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormInputs>();
  const { setAccessToken, setUser } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data: RegisterFormInputs) => {
    try {
      const response = await axiosPublic.post('/auth/register', data);
      const { accessToken, user } = response.data;
      setAccessToken(accessToken);
      setUser(user);
      navigate('/');
      alert('Account created successfully.');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Registration failed.';
      alert(`An error occurred: ${errorMessage}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="w-full max-w-md animate-fadeIn">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex justify-center items-center w-16 h-16 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-2xl mb-4 shadow-lg">
            <span className="text-2xl font-bold text-white">+</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Get Started</h1>
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-sky-600 hover:text-sky-700 transition-colors">
              Log in
            </Link>
          </p>
        </div>

        {/* Form Card */}
        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-800 mb-2">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="John Doe"
                {...register('name')}
                className={`input-primary ${errors.name ? 'input-error' : ''}`}
              />
              {errors.name && (
                <p className="text-error flex items-center gap-1">
                  <span>⚠️</span> {errors.name.message as string}
                </p>
              )}
            </div>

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
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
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
                  Creating account...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          {/* Features List */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span className="text-green-500 font-bold">✓</span>
              <span>Fast task management</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span className="text-green-500 font-bold">✓</span>
              <span>Real-time updates</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span className="text-green-500 font-bold">✓</span>
              <span>Completely free</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;