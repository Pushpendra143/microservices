import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import AddProduct from './pages/AddProduct';
import ManageStock from './pages/ManageStock';
import AddCustomer from './pages/AddCustomer';
import Billing from './pages/Billing';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';

import StoreSelector from './components/StoreSelector';

function NavBar({ isAuthenticated, setIsAuthenticated }) {
  const { darkMode, toggleTheme, logoutUser, storeInfo } = useAppContext();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const handleLogout = () => {
    setIsAuthenticated(false);
    logoutUser();
    setIsSidebarOpen(false);
  };

  const NavLinks = ({ mobile = false }) => {
    const baseClasses = mobile
      ? "block py-3 px-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-200 font-medium"
      : "hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors";

    const activeClasses = mobile
      ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
      : "text-blue-600 dark:text-blue-400";

    const links = [
      { path: '/dashboard', label: 'Dashboard' },
      { path: '/', label: 'Billing' },
      { path: '/add-product', label: 'Add Product' },
      { path: '/manage-stock', label: 'Manage Stock' },
      { path: '/add-customer', label: 'Customers' },
    ];

    return (
      <>
        {links.map(link => (
          <Link
            key={link.path}
            to={link.path}
            className={`${baseClasses} ${location.pathname === link.path ? activeClasses : ''}`}
            onClick={() => mobile && setIsSidebarOpen(false)}
          >
            {link.label}
          </Link>
        ))}
      </>
    );
  };

  return (
    <>
      <nav className="bg-white dark:bg-gray-800 text-gray-800 dark:text-white p-4 shadow-md transition-colors duration-200 sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            {/* Hamburger Menu (Mobile Only) */}
            {isAuthenticated && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}

            <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent truncate max-w-[150px] md:max-w-none">
              POS System
            </h1>

            {/* Store Selector (Desktop) */}
            <div className="hidden md:block">
              {isAuthenticated && <StoreSelector />}
            </div>
          </div>

          <div className="flex items-center space-x-2 md:space-x-6">
            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-6">
              {isAuthenticated && storeInfo && <NavLinks />}
            </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="hidden md:block bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar Drawer */}
      {isAuthenticated && (
        <>
          {/* Overlay */}
          {isSidebarOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden transition-opacity"
              onClick={() => setIsSidebarOpen(false)}
            ></div>
          )}

          {/* Sidebar */}
          <div className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out md:hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-5 flex flex-col h-full">
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">Menu</h2>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Mobile Store Selector */}
              <div className="mb-6">
                <StoreSelector />
              </div>

              {/* Mobile Links */}
              <div className="flex-1 space-y-2 overflow-y-auto">
                {storeInfo && <NavLinks mobile={true} />}
              </div>

              {/* Mobile Logout */}
              <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 p-3 rounded-lg font-medium hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                  </svg>
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function AppContent() {
  const { user } = useAppContext();
  const [isAuthenticated, setIsAuthenticated] = useState(!!user);

  const ProtectedRoute = ({ children }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    return children;
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        <NavBar isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} />

        <div className="container mx-auto p-4 md:p-6">
          <Routes>
            <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />

            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />

            <Route path="/" element={
              <ProtectedRoute>
                <Billing />
              </ProtectedRoute>
            } />
            <Route path="/add-product" element={
              <ProtectedRoute>
                <AddProduct />
              </ProtectedRoute>
            } />
            <Route path="/manage-stock" element={
              <ProtectedRoute>
                <ManageStock />
              </ProtectedRoute>
            } />
            <Route path="/add-customer" element={
              <ProtectedRoute>
                <AddCustomer />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
