import React, { memo, useEffect, useState, useCallback } from 'react';
import './Notifications.css';
import { useNotifications } from './NotificationsContext';
import { debounce } from "lodash";
import axios from 'axios';
import { API } from '../../config/api';

const ClockIcon = () => (
  <svg className="clock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12,6 12,12 16,14" />
  </svg>
);

const UserIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const NotificationSidebar = ({ isVisible, onClose }) => {
  const { notifications, error, loading, markNotificationAsRead } = useNotifications();
  const [users, setUsers] = useState({});
  const [viewMode, setViewMode] = useState('new'); 

  const fetchUserWithRetry = async (userId, retries = 5, delayTime = 1000) => {
    const cachedUser = localStorage.getItem(`user_${userId}`);
    if (cachedUser) {
      return JSON.parse(cachedUser);
    }
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;
      const response = await axios.get(
        API.USERS.BY_ID(userId),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      localStorage.setItem(`user_${userId}`, JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      if (retries > 0 && error.response?.status === 429) {
        await new Promise((resolve) => setTimeout(resolve, delayTime));
        return fetchUserWithRetry(userId, retries - 1, delayTime * 2);
      }
      return null;
    }
  };

  const fetchUsers = useCallback(
    debounce(async () => {
      const uniqueUserIds = [...new Set(notifications.map((n) => n.ownerId))];
      const usersData = await Promise.all(
        uniqueUserIds.map((id) =>
          users[id] ? Promise.resolve(users[id]) : fetchUserWithRetry(id)
        )
      );
      const usersMap = usersData.reduce((acc, user) => {
        if (user) {
          acc[user._id] = user;
        }
        return acc;
      }, {});
      setUsers((prevUsers) => ({ ...prevUsers, ...usersMap }));
    }, 1000),
    [notifications]
  );

  useEffect(() => {
    if (notifications.length > 0) {
      fetchUsers();
    }
  }, [notifications, fetchUsers]);

  const handleViewAllClick = () => {
    window.location.href = '/notifications';
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    const time = date.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    const dateFormatted = date.toLocaleDateString('uk-UA', { 
      day: '2-digit', 
      month: '2-digit', 
      year: '2-digit' 
    });
    return { time, date: dateFormatted };
  };

  const handleClose = () => {
    setViewMode('new'); 
    onClose();
  };

  const handleMarkRead = async (e, id) => {
      e.stopPropagation(); 
      try {
          await markNotificationAsRead([id]);
      } catch (err) {
          console.error("Failed to mark as read", err);
      }
  };

  const getTestLink = (message) => {
    if (!message?.includes('Test Link:')) return null;
    return message.split('Test Link:')[1]?.trim();
  };

  const getMessageText = (message) => {
    if (!message?.includes('Test Link:')) return null;
    const text = message.split('Test Link:')[0].trim();
    if (text === 'No additional message provided.' || !text) return null;
    return text;
  };

  const displayedNotifications = notifications.filter(n => {
      if (viewMode === 'new') return n.status !== 'read';
      return n.status === 'read';
  });

  return (
    <div className={`notification-sidebar ${isVisible ? 'visible' : ''}`}>
      <div className="notification-sidebar-header">
        <div 
          className={`clock-icon-wrapper ${viewMode === 'history' ? 'active' : ''}`}
          onClick={() => setViewMode(viewMode === 'new' ? 'history' : 'new')}
          title={viewMode === 'new' ? "Показати історію" : "Показати нові"}
          style={{ cursor: 'pointer' }}
        >
           <ClockIcon />
        </div>
        <div className="close-btn_notification" onClick={handleClose}>×</div>
      </div>
      <h3>{viewMode === 'new' ? 'Нові сповіщення' : 'Історія сповіщень'}</h3> 
      <div className="viewAll" onClick={handleViewAllClick}>
        Переглянути всі
      </div>
      {error && <div className="error">{error}</div>}
      {loading ? (
        <p className='loading'>Завантаження сповіщень...</p>
      ) : displayedNotifications.length === 0 ? (
        <p className="noNotifications">
            {viewMode === 'new' ? 'Немає нових сповіщень' : 'Історія порожня'}
        </p>
      ) : (
        <ul id="notification-list" className="list">
          {displayedNotifications.map((notification) => {
            const { time, date } = formatDateTime(notification.created_at);
            const testLink = getTestLink(notification.meta?.message);
            const messageText = getMessageText(notification.meta?.message);
            
            const owner = users[notification.ownerId] || {};
            const ownerName = owner.firstName 
              ? `${owner.firstName} ${owner.lastName || ''}` 
              : 'Завантаження...';

            return (
              <li key={notification._id} className="item-notification">
                <div className="notification-header">
                   <div className="notification-title-row">
                      <span className="theme">{notification.title}</span>
                   </div>
                   <div className="notification-meta-row">
                      <span className="name-with-icon">
                        <UserIcon />
                        {ownerName}
                      </span>
                      <span className="separator">•</span>
                      <span className="date-time">
                        {time} {date}
                      </span>
                   </div>
                   {viewMode === 'new' && (
                        <button 
                            className="mark-read-btn" 
                            onClick={(e) => handleMarkRead(e, notification._id)}
                            title="Позначити як прочитане"
                        >
                            <CheckIcon />
                        </button>
                   )}
                </div>
                <div className="content">
                  {testLink ? (
                    <>
                      {messageText && <p>{messageText}</p>}
                      <a href={testLink} className="go-to-test-button">
                        Перейти до тесту
                      </a>
                    </>
                  ) : (
                    notification.meta?.fullDescription || notification.meta?.description || notification.content
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default memo(NotificationSidebar);
