import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import Button from './Button';

const Navbar = () => {
  const { user, logout, isHR } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
    const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification, deleteAllNotifications } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
  };

  return (
    <nav className="bg-blue-600 dark:bg-gray-900 text-white shadow-lg transition-colors duration-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center space-x-2">
            <span className="text-2xl">💼</span>
            <div>
              <h1 className="text-xl md:text-2xl font-bold">Job Tracker</h1>
              {user && (
                <p className="text-xs text-blue-200 dark:text-gray-400">
                  {isHR ? 'HR Dashboard' : 'Applicant Portal'}
                </p>
              )}
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-blue-700 dark:hover:bg-gray-800 transition-colors"
              title={darkMode ? 'Light Mode' : 'Dark Mode'}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {user && (
              <>
                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-2 rounded-lg hover:bg-blue-700 dark:hover:bg-gray-800 transition-colors relative"
                  >
                    🔔
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
                      <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 dark:text-white">Notifications</h3>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                          {notifications.length > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm('Delete ALL notifications?')) {
                                  deleteAllNotifications();
                                }
                              }}
                              className="text-xs text-red-600 dark:text-red-400 hover:underline"
                            >
                              Delete all
                            </button>
                          )}
                      </div>
                      <div className="divide-y dark:divide-gray-700">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                            No notifications
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => handleNotificationClick(notif)}
                              className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                                !notif.read ? 'bg-blue-50 dark:bg-gray-700/50' : ''
                              }`}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <p className="font-medium text-gray-800 dark:text-white text-sm">
                                    {notif.title}
                                  </p>
                                  <p className="text-gray-600 dark:text-gray-300 text-xs mt-1">
                                    {notif.message}
                                  </p>
                                  <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
                                    {new Date(notif.createdAt).toLocaleString('id-ID')}
                                  </p>
                                </div>
                                {!notif.read && (
                                      <span className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1"></span>
                                    )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm('Delete this notification?')) {
                                      deleteNotification(notif.id);
                                    }
                                  }}
                                  className="ml-2 text-xs text-red-600 dark:text-red-400 hover:underline"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Menu */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfile(!showProfile)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-blue-700 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="w-8 h-8 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden md:block">{user.name}</span>
                  </button>

                  {/* Profile Dropdown */}
                  {showProfile && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-50">
                      <div className="p-4 border-b dark:border-gray-700">
                        <p className="font-medium text-gray-800 dark:text-white">{user.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                        <span className="inline-block mt-2 px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded">
                          {isHR ? 'HR' : 'Applicant'}
                        </span>
                      </div>
                      <div className="p-2">
                        <button
                          onClick={logout}
                          className="w-full text-left px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                        >
                          🚪 Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
