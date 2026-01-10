// src/pages/SignIn.jsx - WITH GOOGLE OPTIONS AND REDIRECT
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { 
  FaUser, 
  FaLock, 
  FaEnvelope, 
  FaEye, 
  FaEyeSlash,
  FaGoogle,
  FaFacebook,
  FaTwitter,
  FaGithub
} from "react-icons/fa";

export default function SignIn() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    if (!isLogin) {
      if (!formData.name) {
        newErrors.name = "Name is required";
      }
      
      if (!formData.confirmPassword) {
        newErrors.confirmPassword = "Please confirm your password";
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      if (isLogin) {
        // Login logic
        const userData = {
          id: `user_${Date.now()}`,
          email: formData.email,
          name: formData.email.split('@')[0],
          isGuest: false,
          role: "user",
          watchlist: [],
          favorites: [],
          watchHistory: [],
          preferences: {
            genres: [],
            language: "en",
            adultContent: false
          },
          createdAt: new Date().toISOString()
        };
        
        login(userData);
        showToast("Successfully signed in!", "success");
        
        // REDIRECT TO HOME PAGE
        setTimeout(() => {
          navigate("/home"); // ← Make sure this is "/home"
        }, 1000);
        
      } else {
        // Signup logic
        const userData = {
          id: `user_${Date.now()}`,
          email: formData.email,
          name: formData.name,
          isGuest: false,
          role: "user",
          watchlist: [],
          favorites: [],
          watchHistory: [],
          preferences: {
            genres: [],
            language: "en",
            adultContent: false
          },
          createdAt: new Date().toISOString()
        };
        
        login(userData);
        showToast("Account created successfully!", "success");
        
        // REDIRECT TO HOME PAGE
        setTimeout(() => {
          navigate("/home"); // ← Make sure this is "/home"
        }, 1000);
      }
      
      // Reset form
      setFormData({
        email: "",
        password: "",
        name: "",
        confirmPassword: ""
      });
      
    } catch (error) {
      showToast(error.message || "Authentication failed", "error");
    }
  };

  const handleSocialLogin = (provider) => {
    showToast(`Signing in with ${provider} (demo mode)`, "info");
    
    // Simulate social login
    const socialUser = {
      id: `user_${Date.now()}`,
      email: `user@${provider}.com`,
      name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
      isGuest: false,
      role: "user",
      watchlist: [],
      favorites: [],
      watchHistory: [],
      preferences: {
        genres: [],
        language: "en",
        adultContent: false
      },
      createdAt: new Date().toISOString()
    };
    
    login(socialUser);
    
    setTimeout(() => {
      navigate("/home"); // ← Redirect to home
    }, 1500);
  };

  const showToast = (message, type = "info") => {
    const existingToasts = document.querySelectorAll('.custom-toast');
    existingToasts.forEach(toast => toast.remove());
    
    const toast = document.createElement("div");
    toast.className = `custom-toast fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 ${
      type === "success" ? "bg-green-600" : 
      type === "error" ? "bg-red-600" : 
      type === "warning" ? "bg-yellow-600" : 
      "bg-blue-600"
    } text-white`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => {
        if (toast.parentNode) {
          document.body.removeChild(toast);
        }
      }, 300);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-600 to-purple-600 rounded-2xl mb-4">
            <span className="text-white text-2xl font-bold">CS</span>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent">
            CineScope
          </h1>
          <p className="text-gray-400 mt-2">Your personal movie universe</p>
        </div>

        {/* Form Card */}
        <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 border border-gray-700 shadow-2xl">
          <div className="flex justify-center mb-8">
            <div className="flex bg-gray-900 rounded-xl p-1">
              <button
                onClick={() => setIsLogin(true)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${isLogin ? 'bg-gradient-to-r from-red-600 to-red-700 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${!isLogin ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Sign Up
              </button>
            </div>
          </div>

          {/* Social Login Buttons */}
          <div className="mb-6">
            <p className="text-center text-gray-400 mb-4">Continue with</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleSocialLogin('google')}
                className="flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-gray-800 py-3 rounded-xl font-medium transition-all"
              >
                <FaGoogle className="text-red-500" />
                Google
              </button>
              <button
                onClick={() => handleSocialLogin('github')}
                className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-xl font-medium transition-all"
              >
                <FaGithub />
                GitHub
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mt-3">
              <button
                onClick={() => handleSocialLogin('facebook')}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium transition-all"
              >
                <FaFacebook />
                Facebook
              </button>
              <button
                onClick={() => handleSocialLogin('twitter')}
                className="flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-3 rounded-xl font-medium transition-all"
              >
                <FaTwitter />
                Twitter
              </button>
            </div>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-800 text-gray-400">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaUser className="text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-3 bg-gray-900 border ${errors.name ? 'border-red-500' : 'border-gray-700'} rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white`}
                    placeholder="Enter your name"
                  />
                </div>
                {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaEnvelope className="text-gray-500" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-3 bg-gray-900 border ${errors.email ? 'border-red-500' : 'border-gray-700'} rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaLock className="text-gray-500" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-12 py-3 bg-gray-900 border ${errors.password ? 'border-red-500' : 'border-gray-700'} rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password}</p>}
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaLock className="text-gray-500" />
                  </div>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-3 bg-gray-900 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-700'} rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white`}
                    placeholder="Confirm your password"
                  />
                </div>
                {errors.confirmPassword && <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>}
              </div>
            )}

            {isLogin && (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-700 bg-gray-900 text-red-600 focus:ring-red-500"
                  />
                  <label htmlFor="remember-me" className="ml-2 text-sm text-gray-400">
                    Remember me
                  </label>
                </div>
                <button
                  type="button"
                  className="text-sm text-red-400 hover:text-red-300"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-4 rounded-xl font-semibold text-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {isLogin ? "Sign In" : "Create Account"}
            </button>
          </form>

          {/* Guest Access */}
          <div className="mt-8 pt-6 border-t border-gray-700">
            <p className="text-center text-gray-400 mb-4">
              Or continue as guest
            </p>
            <button
              onClick={() => navigate("/home")}
              className="w-full bg-gray-900 hover:bg-gray-800 text-gray-300 py-3 rounded-xl font-semibold transition-all"
            >
              Browse as Guest
            </button>
          </div>

          {/* Terms */}
          <p className="text-xs text-gray-500 text-center mt-6">
            By {isLogin ? "signing in" : "signing up"}, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}