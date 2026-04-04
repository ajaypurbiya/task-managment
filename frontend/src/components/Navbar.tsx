import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Navbar = () => {
  const { accessToken, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-40 bg-gradient-to-r from-sky-600 via-sky-500 to-emerald-500 backdrop-blur-md border-b border-sky-200 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-sky-600 font-bold text-lg">✓</span>
            </div>
            <h1 className="text-2xl font-bold text-white">
              <Link to="/" className="hover:text-sky-100 transition-colors">TaskFlow</Link>
            </h1>
          </div>
          <div>
            {accessToken ? (
              <button 
                onClick={logout} 
                className="px-6 py-2 bg-white text-sky-600 font-semibold rounded-lg hover:bg-sky-50 shadow-md hover:shadow-lg transition-all duration-200"
              >
                Logout
              </button>
            ) : (
              <Link 
                to="/login" 
                className="px-6 py-2 bg-white text-sky-600 font-semibold rounded-lg hover:bg-sky-50 shadow-md hover:shadow-lg transition-all duration-200 inline-block"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;