// src/pages/Profile.jsx - UPDATED for your AuthContext
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { 
  FaUser, 
  FaEnvelope, 
  FaCalendar, 
  FaHistory, 
  FaEdit, 
  FaSave,
  FaTimes,
  FaCamera,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaStar,
  FaHeart,
  FaPlayCircle
} from "react-icons/fa";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Initialize form data with user data
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    // For guest users, show warning
    if (user?.isGuest) {
      alert("Guest users cannot update their profile. Please sign up or log in to save changes.");
      return;
    }

    // Validation
    if (isChangingPassword && formData.newPassword !== formData.confirmPassword) {
      showToast("New passwords don't match", "error");
      return;
    }

    try {
      // Prepare update data
      const updateData = {
        name: formData.name,
        email: formData.email,
      };

      // If there's a new profile image, convert to base64
      if (profileImage) {
        const base64Image = await convertToBase64(profileImage);
        updateData.profileImage = base64Image;
      }

      // Update user data using updateUser from AuthContext
      updateUser(updateData);
      
      showToast("Profile updated successfully!", "success");
      setIsEditing(false);
      setIsChangingPassword(false);
      
      // Reset password fields
      setFormData({
        ...formData,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      
      // Clear image preview
      setProfileImage(null);
      setImagePreview("");
      
    } catch (error) {
      console.error("Profile update error:", error);
      showToast("Failed to update profile", "error");
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setIsChangingPassword(false);
    setProfileImage(null);
    setImagePreview("");
    // Reset form to original user data
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not available";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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

  // Mock statistics - you can replace with real data
  const statistics = {
    moviesWatched: user?.watchHistory?.length || 0,
    watchlist: user?.watchlist?.length || 0,
    favorites: user?.favorites?.length || 0,
    ratings: 34, // Mock data
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header with Edit Button */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent">
            My Profile
          </h1>
          
          {!user?.isGuest && (
            <div className="flex gap-3">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg hover:shadow-xl"
                >
                  <FaEdit /> Edit Profile
                </button>
              ) : (
                <>
                  <button
                    onClick={handleCancelEdit}
                    className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all"
                  >
                    <FaTimes /> Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg"
                  >
                    <FaSave /> Save Changes
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Guest User Warning */}
        {user?.isGuest && (
          <div className="mb-6 p-4 bg-yellow-600/20 border border-yellow-600/50 rounded-xl">
            <p className="text-yellow-400 text-center">
              ⚠️ You are browsing as a guest. Sign up or log in to save your profile changes permanently.
            </p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1">
            {/* Profile Card */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700 shadow-2xl">
              <div className="flex flex-col items-center">
                {/* Profile Image */}
                <div className="relative mb-6">
                  <div className="w-40 h-40 rounded-full bg-gradient-to-br from-red-500 to-purple-500 flex items-center justify-center overflow-hidden border-4 border-gray-800">
                    {imagePreview ? (
                      <img 
                        src={imagePreview} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : user?.profileImage ? (
                      <img 
                        src={user.profileImage} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FaUser className="text-white text-7xl" />
                    )}
                  </div>
                  
                  {isEditing && !user?.isGuest && (
                    <label className="absolute bottom-2 right-2 bg-gray-900 p-3 rounded-full cursor-pointer hover:bg-gray-800 transition-colors shadow-lg border border-gray-700">
                      <FaCamera className="text-white text-xl" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* User Info */}
                {isEditing && !user?.isGuest ? (
                  <div className="w-full space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        placeholder="Enter your name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold mb-2">{user?.name || "Guest User"}</h2>
                    <p className="text-gray-400 mb-1">{user?.email || "No email"}</p>
                    
                    <div className="mt-4 px-4 py-2 bg-gradient-to-r from-red-600/20 to-purple-600/20 rounded-full">
                      <span className="bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent font-semibold">
                        {user?.isGuest ? "Guest" : (user?.role === 'admin' ? 'Administrator' : 'Member')}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-500 mt-4 text-center">
                      Member since {formatDate(user?.createdAt)}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Password Change Section */}
            {isEditing && !user?.isGuest && (
              <div className="mt-6 bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <FaLock /> Change Password
                  </h3>
                  <button
                    onClick={() => setIsChangingPassword(!isChangingPassword)}
                    className="text-sm text-red-400 hover:text-red-300 transition-colors"
                  >
                    {isChangingPassword ? "Cancel" : "Change Password"}
                  </button>
                </div>
                
                {isChangingPassword && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Current Password</label>
                      <div className="relative">
                        <input
                          type={showCurrentPassword ? "text" : "password"}
                          name="currentPassword"
                          value={formData.currentPassword}
                          onChange={handleInputChange}
                          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          placeholder="Enter current password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                        >
                          {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">New Password</label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          name="newPassword"
                          value={formData.newPassword}
                          onChange={handleInputChange}
                          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          placeholder="Enter new password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                        >
                          {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Confirm New Password</label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          placeholder="Confirm new password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                        >
                          {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-500 text-center">
                      Note: This demo uses localStorage. In a real app, passwords would be securely handled server-side.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column - Account Details & Statistics */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700 shadow-2xl">
              {/* Statistics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-gradient-to-br from-red-600/20 to-red-600/10 p-4 rounded-xl border border-red-600/20">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-red-600/20 rounded-lg">
                      <FaPlayCircle className="text-red-400 text-lg" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Movies Watched</p>
                      <p className="text-2xl font-bold">{statistics.moviesWatched}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/10 p-4 rounded-xl border border-purple-600/20">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-purple-600/20 rounded-lg">
                      <FaHeart className="text-purple-400 text-lg" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Watchlist</p>
                      <p className="text-2xl font-bold">{statistics.watchlist}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-blue-600/20 to-blue-600/10 p-4 rounded-xl border border-blue-600/20">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-blue-600/20 rounded-lg">
                      <FaStar className="text-blue-400 text-lg" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Favorites</p>
                      <p className="text-2xl font-bold">{statistics.favorites}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-green-600/20 to-green-600/10 p-4 rounded-xl border border-green-600/20">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-green-600/20 rounded-lg">
                      <FaHistory className="text-green-400 text-lg" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Ratings</p>
                      <p className="text-2xl font-bold">{statistics.ratings}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Details */}
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <FaUser /> Account Details
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-gray-900/50 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-800 rounded-lg">
                      <FaUser className="text-gray-400 text-xl" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Full Name</p>
                      {isEditing && !user?.isGuest ? (
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="bg-transparent text-lg focus:outline-none focus:border-b-2 focus:border-red-500 w-full"
                        />
                      ) : (
                        <p className="text-lg">{user?.name || "Not set"}</p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-gray-900/50 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-800 rounded-lg">
                      <FaEnvelope className="text-gray-400 text-xl" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Email Address</p>
                      {isEditing && !user?.isGuest ? (
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="bg-transparent text-lg focus:outline-none focus:border-b-2 focus:border-red-500 w-full"
                        />
                      ) : (
                        <p className="text-lg">{user?.email || "No email"}</p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-gray-900/50 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-800 rounded-lg">
                      <FaCalendar className="text-gray-400 text-xl" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Member Since</p>
                      <p className="text-lg">{formatDate(user?.createdAt)}</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-gray-900/50 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-800 rounded-lg">
                      <FaHistory className="text-gray-400 text-xl" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Account Type</p>
                      <p className="text-lg">
                        {user?.isGuest ? 'Guest' : (user?.role === 'admin' ? 'Administrator' : 'Member')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="pt-6 border-t border-gray-700">
                <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {user?.watchHistory?.length > 0 ? (
                    user.watchHistory.slice(0, 5).map((movie, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-500/20 to-purple-500/20 rounded-lg flex items-center justify-center">
                            <FaPlayCircle className="text-red-400" />
                          </div>
                          <div>
                            <p className="font-medium">{movie.title || "Movie"}</p>
                            <p className="text-xs text-gray-500">Watched</p>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500">
                          {formatDate(movie.watchedAt || new Date().toISOString())}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <FaHistory className="text-4xl mx-auto mb-3 opacity-50" />
                      <p>No activity yet. Start watching movies!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* User Preferences */}
            {user?.preferences && (
              <div className="mt-6 bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700 shadow-2xl">
                <h3 className="text-xl font-bold mb-4">Preferences</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-900/50 rounded-xl">
                    <p className="text-sm text-gray-400 mb-2">Preferred Language</p>
                    <p className="text-lg">{user.preferences.language === 'en' ? 'English' : user.preferences.language}</p>
                  </div>
                  <div className="p-4 bg-gray-900/50 rounded-xl">
                    <p className="text-sm text-gray-400 mb-2">Favorite Genres</p>
                    <div className="flex flex-wrap gap-2">
                      {user.preferences.genres && user.preferences.genres.length > 0 ? (
                        user.preferences.genres.map((genre, index) => (
                          <span key={index} className="px-3 py-1 bg-red-600/20 text-red-400 rounded-full text-sm">
                            {genre}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-500">No genres selected</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}