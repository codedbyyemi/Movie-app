// src/pages/SignIn.jsx - WITH PROPER SOCIAL LOGIN FUNCTIONALITY
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { 
  FaUser, 
  FaLock, 
  FaEnvelope, 
  FaEye, 
  FaEyeSlash,
  FaGoogle,
  FaFacebook,
  FaTwitter,
  FaGithub,
  FaChevronDown,
  FaChevronUp,
  FaSignOutAlt,
  FaSpinner,
  FaArrowRight,
  FaInfoCircle,
  FaExclamationTriangle,
  FaPlus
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
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [showGoogleAccountSelector, setShowGoogleAccountSelector] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState("");
  const [firebaseAvailable, setFirebaseAvailable] = useState(true);
  const { login: loginToContext } = useAuth();
  const navigate = useNavigate();

  // Mock Google accounts for demo
  const mockGoogleAccounts = [
    {
      uid: 'google_12345',
      email: 'arowojobeyemi19@gmail.com',
      displayName: 'Arowojobe Yemi',
      photoURL: '',
      provider: 'google',
      lastLogin: new Date().toISOString()
    },
    {
      uid: 'google_67890',
      email: 'maryoluwayemi15@gmail.com',
      displayName: 'Oluwayemi Mary',
      photoURL: '',
      provider: 'google',
      lastLogin: new Date().toISOString()
    }
  ];

  // Load saved accounts from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('savedAccounts') || '[]');
    if (saved.length === 0) {
      // Add mock accounts for demo
      localStorage.setItem('savedAccounts', JSON.stringify(mockGoogleAccounts));
      setSavedAccounts(mockGoogleAccounts);
    } else {
      setSavedAccounts(saved);
    }
    
    // Check if Firebase is available
    try {
      if (typeof require === 'function') {
        const firebase = require("../services/firebase");
        if (!firebase.auth || !firebase.auth.signInWithEmailAndPassword) {
          setFirebaseAvailable(false);
        }
      }
    } catch (error) {
      setFirebaseAvailable(false);
    }
  }, []);

  // Save account to localStorage
  const saveAccount = (accountInfo) => {
    const saved = JSON.parse(localStorage.getItem('savedAccounts') || '[]');
    const existingIndex = saved.findIndex(acc => 
      acc.email === accountInfo.email && acc.provider === accountInfo.provider
    );
    
    if (existingIndex >= 0) {
      saved[existingIndex] = accountInfo;
    } else {
      saved.push(accountInfo);
    }
    
    localStorage.setItem('savedAccounts', JSON.stringify(saved));
    setSavedAccounts(saved);
  };

  // Remove account from saved list
  const handleRemoveAccount = (email, provider) => {
    const saved = savedAccounts.filter(acc => 
      !(acc.email === email && acc.provider === provider)
    );
    
    localStorage.setItem('savedAccounts', JSON.stringify(saved));
    setSavedAccounts(saved);
    showToast("Account removed from list", "info");
  };

  // Show toast notification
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

  // Handle social login with Firebase
  const handleSocialLogin = async (providerName) => {
    setSocialLoading(providerName);
    
    try {
      let provider;
      let userData;
      
      if (!firebaseAvailable) {
        // Mock social login for demo
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        userData = {
          id: `${providerName}_${Date.now()}`,
          email: `user@${providerName}.com`,
          name: `${providerName.charAt(0).toUpperCase() + providerName.slice(1)} User`,
          isGuest: false,
          role: "user",
          provider: providerName,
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
        
        // Save account info
        const accountInfo = {
          uid: userData.id,
          email: userData.email,
          displayName: userData.name,
          photoURL: '',
          provider: providerName,
          lastLogin: new Date().toISOString()
        };
        
        saveAccount(accountInfo);
        
        // Login to context
        loginToContext(userData);
        showToast(`Signed in with ${providerName}!`, "success");
        
        setTimeout(() => {
          navigate("/home");
        }, 1000);
        
        setSocialLoading("");
        return;
      }

      // Real Firebase social login
      const firebaseModule = await import("../services/firebase");
      const { auth, githubProvider, facebookProvider, twitterProvider } = firebaseModule;
      
      const { signInWithPopup, signInWithRedirect, getRedirectResult } = await import("firebase/auth");
      
      // Select the correct provider
      switch(providerName) {
        case 'facebook':
          provider = facebookProvider;
          break;
        case 'twitter':
          provider = twitterProvider;
          break;
        case 'github':
          provider = githubProvider;
          break;
        default:
          return;
      }
      
      // Check if mobile device
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      if (isMobile) {
        // Use redirect for mobile
        await signInWithRedirect(auth, provider);
        
        // Check redirect result
        try {
          const result = await getRedirectResult(auth);
          if (result) {
            const user = result.user;
            handleSocialLoginSuccess(user, providerName);
          }
        } catch (redirectError) {
          console.error('Redirect error:', redirectError);
        }
      } else {
        // Use popup for desktop
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        handleSocialLoginSuccess(user, providerName);
      }
      
    } catch (error) {
      console.error(`${providerName} login error:`, error);
      
      // Handle specific errors
      if (error.code === 'auth/account-exists-with-different-credential') {
        showToast('An account already exists with this email using a different sign-in method.', 'error');
      } else if (error.code === 'auth/popup-closed-by-user') {
        showToast('Sign-in popup was closed. Please try again.', 'info');
      } else if (error.code === 'auth/cancelled-popup-request') {
        // Multiple popups opened, ignore
      } else if (error.code === 'auth/popup-blocked') {
        showToast('Popup was blocked by your browser. Please allow popups for this site.', 'error');
      } else if (error.code === 'auth/operation-not-allowed') {
        showToast(`${providerName} sign-in is not enabled. Please contact the administrator.`, 'error');
      } else {
        showToast(`Failed to sign in with ${providerName}: ${error.message}`, 'error');
      }
      
      setSocialLoading("");
    }
  };

  // Handle successful social login
  const handleSocialLoginSuccess = (user, providerName) => {
    // Save account info
    const accountInfo = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      provider: providerName,
      lastLogin: new Date().toISOString()
    };
    
    saveAccount(accountInfo);
    
    // Create user data for context
    const userData = {
      id: user.uid,
      email: user.email,
      name: user.displayName || user.email.split('@')[0],
      picture: user.photoURL,
      isGuest: false,
      role: "user",
      provider: providerName,
      watchlist: [],
      favorites: [],
      watchHistory: [],
      preferences: {
        genres: [],
        language: "en",
        adultContent: false
      },
      createdAt: user.metadata.creationTime || new Date().toISOString()
    };
    
    // Login to context
    loginToContext(userData);
    showToast(`Welcome! Signed in with ${providerName}`, "success");
    
    // Redirect to home
    setTimeout(() => {
      navigate("/home");
    }, 1000);
    
    setSocialLoading("");
  };

  // Handle Google account login (existing code)
  const handleAddGoogleAccount = async (shouldSignIn = false, specificEmail = null) => {
    try {
      setIsLoading(true);
      
      if (!firebaseAvailable) {
        // Use mock authentication for demo
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        let newAccount;
        
        if (specificEmail) {
          // Find existing account
          newAccount = savedAccounts.find(acc => acc.email === specificEmail);
        } else {
          // Create a new mock account
          newAccount = {
            uid: `google_${Date.now()}`,
            email: `newaccount${Date.now()}@gmail.com`,
            displayName: 'New Google User',
            photoURL: '',
            provider: 'google',
            lastLogin: new Date().toISOString()
          };
        }
        
        if (!newAccount) {
          showToast("Account not found", "error");
          setIsLoading(false);
          return;
        }
        
        // Save the account
        saveAccount(newAccount);
        
        if (shouldSignIn) {
          // Login to app context
          const userData = {
            id: newAccount.uid,
            email: newAccount.email,
            name: newAccount.displayName || newAccount.email.split('@')[0],
            picture: newAccount.photoURL,
            isGuest: false,
            role: "user",
            provider: "google",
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
          
          loginToContext(userData);
          showToast(`Welcome ${newAccount.displayName || 'User'}!`, "success");
          
          setTimeout(() => {
            navigate("/home");
          }, 1000);
        } else {
          // Just add the account without signing in
          showToast("Google account added to your list!", "success");
          // Stay on the same page to show the updated account list
          setTimeout(() => {
            setShowGoogleAccountSelector(true); // Re-open modal to show new account
          }, 500);
        }
        
        setIsLoading(false);
        return;
      }

      // Real Firebase implementation
      const firebaseModule = await import("../services/firebase");
      const { auth, googleProvider } = firebaseModule;
      
      const { signInWithPopup } = await import("firebase/auth");
      
      // Configure Google provider
      googleProvider.setCustomParameters({
        prompt: specificEmail ? 'none' : 'select_account'
      });
      
      if (specificEmail) {
        googleProvider.setCustomParameters({
          login_hint: specificEmail
        });
      }

      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Save account info
      const accountInfo = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        provider: 'google',
        lastLogin: new Date().toISOString()
      };
      
      saveAccount(accountInfo);
      
      if (shouldSignIn) {
        // Login to app context
        const userData = {
          id: user.uid,
          email: user.email,
          name: user.displayName || user.email.split('@')[0],
          picture: user.photoURL,
          isGuest: false,
          role: "user",
          provider: "google",
          watchlist: [],
          favorites: [],
          watchHistory: [],
          preferences: {
            genres: [],
            language: "en",
            adultContent: false
          },
          createdAt: user.metadata.creationTime || new Date().toISOString()
        };
        
        loginToContext(userData);
        showToast(`Welcome ${user.displayName || 'User'}!`, "success");
        
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      } else {
        // Just add the account without signing in
        showToast(`Google account ${user.email} added to your list!`, "success");
        // Stay on the same page to show the updated account list
        setTimeout(() => {
          setShowGoogleAccountSelector(true); // Re-open modal to show new account
        }, 500);
      }
      
    } catch (error) {
      console.error('Google Account Error:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        showToast("Account addition cancelled", "info");
      } else if (error.code === 'auth/network-request-failed') {
        showToast("Network error. Please check your connection.", "error");
      } else {
        showToast("Failed to add Google account", "error");
      }
      setIsLoading(false);
    }
  };

  // Sign in with existing Google account
  const handleSignInWithGoogleAccount = async (account) => {
    try {
      setIsLoading(true);
      
      if (!firebaseAvailable) {
        // Mock sign-in
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const userData = {
          id: account.uid,
          email: account.email,
          name: account.displayName || account.email.split('@')[0],
          picture: account.photoURL,
          isGuest: false,
          role: "user",
          provider: "google",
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
        
        loginToContext(userData);
        showToast(`Welcome ${account.displayName || 'User'}!`, "success");
        
        setTimeout(() => {
          navigate("/home");
        }, 1000);
        setIsLoading(false);
        return;
      }

      // Real Firebase sign-in
      await handleAddGoogleAccount(true, account.email);
      
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      showToast("Failed to sign in with Google", "error");
      setIsLoading(false);
    }
  };

  // Handle email/password sign in
  const handleEmailSignIn = async (email, password) => {
    try {
      setIsLoading(true);
      
      if (!firebaseAvailable) {
        // Mock email sign-in
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const userData = {
          id: `user_${Date.now()}`,
          email: email,
          name: email.split('@')[0],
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
        
        loginToContext(userData);
        showToast("Successfully signed in!", "success");
        
        setTimeout(() => {
          navigate("/home");
        }, 1000);
        setIsLoading(false);
        return;
      }

      // Real Firebase email sign-in
      const firebaseModule = await import("../services/firebase");
      const { auth } = firebaseModule;
      
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const userData = {
        id: user.uid,
        email: user.email,
        name: user.displayName || email.split('@')[0],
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
        createdAt: user.metadata.creationTime || new Date().toISOString()
      };
      
      loginToContext(userData);
      showToast("Successfully signed in!", "success");
      
      setTimeout(() => {
        navigate("/home");
      }, 1000);
      
    } catch (error) {
      console.error('Email Sign-In Error:', error);
      showToast("Invalid email or password", "error");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Handle email/password sign up
  const handleEmailSignUp = async (email, password, name) => {
    try {
      setIsLoading(true);
      
      if (!firebaseAvailable) {
        // Mock email sign-up
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const userData = {
          id: `user_${Date.now()}`,
          email: email,
          name: name,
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
        
        loginToContext(userData);
        showToast("Account created successfully!", "success");
        
        setTimeout(() => {
          navigate("/home");
        }, 1000);
        setIsLoading(false);
        return;
      }

      // Real Firebase email sign-up
      const firebaseModule = await import("../services/firebase");
      const { auth } = firebaseModule;
      
      const { createUserWithEmailAndPassword } = await import("firebase/auth");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const userData = {
        id: user.uid,
        email: user.email,
        name: name,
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
        createdAt: user.metadata.creationTime || new Date().toISOString()
      };
      
      loginToContext(userData);
      showToast("Account created successfully!", "success");
      
      setTimeout(() => {
        navigate("/home");
      }, 1000);
      
    } catch (error) {
      console.error('Email Sign-Up Error:', error);
      showToast("Account creation failed", "error");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      if (isLogin) {
        await handleEmailSignIn(formData.email, formData.password);
      } else {
        await handleEmailSignUp(formData.email, formData.password, formData.name);
      }
      
      setFormData({
        email: "",
        password: "",
        name: "",
        confirmPassword: ""
      });
      
    } catch (error) {
      console.log("Form submission error handled");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md mx-auto">
        {/* Logo */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-red-600 to-purple-600 rounded-2xl mb-3 sm:mb-4">
            <span className="text-white text-xl sm:text-2xl font-bold">CS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent">
            CineScope
          </h1>
          <p className="text-gray-400 mt-1 sm:mt-2 text-sm sm:text-base">Your personal movie universe</p>
        </div>

        {/* Firebase Warning */}
        {!firebaseAvailable && (
          <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-300">
              <FaExclamationTriangle />
              <span className="text-sm">Using demo mode. Firebase may not be installed.</span>
            </div>
          </div>
        )}

        {/* Form Card */}
        <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-4 sm:p-6 md:p-8 border border-gray-700 shadow-2xl">
          {/* Google Account Selector Modal */}
          {showGoogleAccountSelector && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-purple-600 rounded-xl flex items-center justify-center">
                        <span className="text-white font-bold">CS</span>
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">Choose an account</h2>
                        <p className="text-sm text-gray-600">to continue to CineScope</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowGoogleAccountSelector(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Account List */}
                <div className="p-4 max-h-96 overflow-y-auto">
                  {savedAccounts
                    .filter(acc => acc.provider === 'google')
                    .map((account) => (
                      <div
                        key={account.email}
                        className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg cursor-pointer group"
                        onClick={() => {
                          setShowGoogleAccountSelector(false);
                          handleSignInWithGoogleAccount(account);
                        }}
                      >
                        <div className="flex items-center gap-3">
                          {account.photoURL ? (
                            <img 
                              src={account.photoURL} 
                              alt={account.displayName}
                              className="w-10 h-10 rounded-full"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-yellow-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {account.displayName?.charAt(0) || account.email?.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900">{account.displayName || account.email?.split('@')[0]}</p>
                            <p className="text-sm text-gray-600">{account.email}</p>
                          </div>
                        </div>
                        <FaArrowRight className="text-gray-400 group-hover:text-gray-600" />
                      </div>
                    ))}
                  
                  {/* Add Account Option */}
                  <div
                    className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg cursor-pointer border-t border-gray-200 mt-2"
                    onClick={() => {
                      setShowGoogleAccountSelector(false);
                      handleAddGoogleAccount(false); // Add account without signing in
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 border-2 border-gray-300 border-dashed rounded-full flex items-center justify-center">
                        <FaPlus className="text-gray-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Add another account</p>
                        <p className="text-sm text-gray-600">Sign in with a different Google account</p>
                      </div>
                    </div>
                    <FaArrowRight className="text-gray-400" />
                  </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
                  <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                    <FaInfoCircle />
                    <span>Before using this app, you can review CineScope's</span>
                  </div>
                  <div className="flex gap-4 text-xs text-gray-600">
                    <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>
                    <span className="text-gray-400">•</span>
                    <a href="#" className="text-blue-600 hover:underline">Terms of Service</a>
                  </div>
                  <div className="mt-3 text-xs text-gray-500 flex items-center justify-between">
                    <span>English (United States)</span>
                    <div className="flex gap-3">
                      <a href="#" className="hover:underline">Help</a>
                      <a href="#" className="hover:underline">Privacy</a>
                      <a href="#" className="hover:underline">Terms</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Google Sign-In Section */}
          <div className="mb-6">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold text-gray-300">Sign in with Google</h3>
              <p className="text-sm text-gray-400 mt-1">Click to see your Google accounts</p>
            </div>
            
            {/* Google Sign-In Button */}
            <button
              onClick={() => setShowGoogleAccountSelector(true)}
              disabled={isLoading || socialLoading}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 text-gray-800 py-4 px-4 rounded-xl font-medium transition-all shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <FaSpinner className="animate-spin text-gray-600" />
                  <span className="font-semibold text-lg text-gray-600">Loading...</span>
                </>
              ) : (
                <>
                  <FaGoogle className="text-red-500 text-xl" />
                  <span className="font-semibold text-lg">Continue with Google</span>
                </>
              )}
            </button>
            
            {savedAccounts.filter(acc => acc.provider === 'google').length > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-400">Saved accounts</p>
                  <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-full">
                    {savedAccounts.filter(acc => acc.provider === 'google').length}
                  </span>
                </div>
                <div className="space-y-2">
                  {savedAccounts
                    .filter(acc => acc.provider === 'google')
                    .slice(0, 2)
                    .map((account) => (
                      <div
                        key={account.email}
                        className="flex items-center justify-between p-2 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 cursor-pointer"
                        onClick={() => handleSignInWithGoogleAccount(account)}
                      >
                        <div className="flex items-center gap-2">
                          {account.photoURL ? (
                            <img 
                              src={account.photoURL} 
                              alt={account.displayName}
                              className="w-6 h-6 rounded-full"
                            />
                          ) : (
                            <div className="w-6 h-6 bg-gradient-to-r from-red-500 to-yellow-500 rounded-full flex items-center justify-center text-white text-xs">
                              {account.displayName?.charAt(0) || account.email?.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="text-sm text-gray-300">
                              {account.displayName || account.email?.split('@')[0]}
                            </p>
                            <p className="text-xs text-gray-500 truncate max-w-[150px]">{account.email}</p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveAccount(account.email, account.provider);
                          }}
                          className="text-gray-500 hover:text-red-400 p-1"
                        >
                          <FaSignOutAlt size={12} />
                        </button>
                      </div>
                    ))}
                </div>
                <div className="mt-3">
                  <button
                    onClick={() => handleAddGoogleAccount(false)}
                    className="w-full flex items-center justify-center gap-2 text-blue-400 hover:text-blue-300 py-2 text-sm"
                  >
                    <FaPlus size={12} />
                    Add another Google account
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-800 text-gray-400">Or continue with email</span>
            </div>
          </div>

          {/* Toggle Buttons */}
          <div className="flex justify-center mb-6 sm:mb-8">
            <div className="flex bg-gray-900 rounded-xl p-1 w-full max-w-xs">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-semibold text-sm sm:text-base transition-all ${isLogin ? 'bg-gradient-to-r from-red-600 to-red-700 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-semibold text-sm sm:text-base transition-all ${!isLogin ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Sign Up
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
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
                    className={`w-full pl-10 pr-4 py-3 bg-gray-900 border ${errors.name ? 'border-red-500' : 'border-gray-700'} rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white text-sm sm:text-base`}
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
                  className={`w-full pl-10 pr-4 py-3 bg-gray-900 border ${errors.email ? 'border-red-500' : 'border-gray-700'} rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white text-sm sm:text-base`}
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
                  className={`w-full pl-10 pr-12 py-3 bg-gray-900 border ${errors.password ? 'border-red-500' : 'border-gray-700'} rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white text-sm sm:text-base`}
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
                    className={`w-full pl-10 pr-4 py-3 bg-gray-900 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-700'} rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white text-sm sm:text-base`}
                    placeholder="Confirm your password"
                  />
                </div>
                {errors.confirmPassword && <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>}
              </div>
            )}

            {isLogin && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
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
                  className="text-sm text-red-400 hover:text-red-300 text-left sm:text-right"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || socialLoading}
              className="w-full bg-gradient-to-r from-red-600 to-purple-700 text-white py-3 sm:py-4 rounded-xl font-semibold text-base sm:text-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <FaSpinner className="animate-spin" />
                  {isLogin ? "Signing In..." : "Creating Account..."}
                </div>
              ) : (
                isLogin ? "Sign In" : "Create Account"
              )}
            </button>
          </form>

          {/* Other Social Login Options - NOW WORKING PROPERLY */}
          <div className="mt-6 pt-6 border-t border-gray-700">
            <p className="text-center text-gray-400 mb-3 sm:mb-4">Other sign-in options</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => handleSocialLogin('facebook')}
                disabled={!!socialLoading || isLoading}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 sm:py-3 rounded-xl font-medium transition-all text-sm sm:text-base disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {socialLoading === 'facebook' ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <>
                    <FaFacebook />
                    <span className="hidden sm:inline">Facebook</span>
                  </>
                )}
              </button>
              <button
                onClick={() => handleSocialLogin('twitter')}
                disabled={!!socialLoading || isLoading}
                className="flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white py-2 sm:py-3 rounded-xl font-medium transition-all text-sm sm:text-base disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {socialLoading === 'twitter' ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <>
                    <FaTwitter />
                    <span className="hidden sm:inline">Twitter</span>
                  </>
                )}
              </button>
              <button
                onClick={() => handleSocialLogin('github')}
                disabled={!!socialLoading || isLoading}
                className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white py-2 sm:py-3 rounded-xl font-medium transition-all text-sm sm:text-base disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {socialLoading === 'github' ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <>
                    <FaGithub />
                    <span className="hidden sm:inline">GitHub</span>
                  </>
                )}
              </button>
            </div>
            {socialLoading && (
              <p className="text-center text-sm text-gray-400 mt-3">
                Signing in with {socialLoading}...
              </p>
            )}
          </div>

          {/* Guest Access */}
          <div className="mt-6 sm:mt-8 pt-6 border-t border-gray-700">
            <p className="text-center text-gray-400 mb-3 sm:mb-4">
              Or continue as guest
            </p>
            <button
              onClick={() => navigate("/home")}
              disabled={isLoading || socialLoading}
              className="w-full bg-gray-900 hover:bg-gray-800 text-gray-300 py-3 rounded-xl font-semibold transition-all text-sm sm:text-base disabled:opacity-70 disabled:cursor-not-allowed"
            >
              Browse as Guest
            </button>
          </div>

          {/* Terms */}
          <p className="text-xs text-gray-500 text-center mt-6 leading-relaxed">
            By {isLogin ? "signing in" : "signing up"}, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}