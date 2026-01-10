import React, { useState, useEffect, useCallback } from 'react';
import './NotificationsPage.css';
import { useNotifications } from './NotificationsContext';
import { debounce } from "lodash";
import axios from 'axios';
import { API } from '../../config/api';

const ClockIcon = () => (
  <svg className="page-clock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12,6 12,12 16,14" />
  </svg>
);

const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: 'middle' }}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const NotificationsPage = () => {
  const { notifications, error, markNotificationAsRead } = useNotifications();
  const [paginatedNotifications, setPaginatedNotifications] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFetching, setIsFetching] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [users, setUsers] = useState({});
  const [viewMode, setViewMode] = useState('new');
  const notificationsPerPage = 10;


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

      setUsers((prevUsers) => ({
        ...prevUsers,
        ...usersMap,
      }));
    }, 1000),
    [notifications]
  );

  useEffect(() => {
    if (notifications.length > 0) {
      fetchUsers();
    }
  }, [notifications, fetchUsers]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationAsRead([id]);
      setPaginatedNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, status: 'read' } : n)
      );
    } catch (err) {
      console.error("Failed to mark read manually", err);
    }
  };

  const loadMoreNotifications = useCallback(async () => {
    if (isFetching || !hasMore) return;
    setIsFetching(true);

    try {
      const token = localStorage.getItem('authToken');

      const response = await axios.get(
        API.NOTIFICATIONS.USER_NOTIFICATIONS,
        {
          params: { pageNumber: currentPage, pageSize: notificationsPerPage },
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const fetchedNotifications = response.data;

      if (fetchedNotifications.length > 0) {
        setPaginatedNotifications((prev) => {
          const newNotifications = fetchedNotifications.filter(
            (notif) => !prev.some((item) => item._id === notif._id)
          );
          const updatedNotifications = [...prev, ...newNotifications];
          localStorage.setItem('cachedNotifications', JSON.stringify(updatedNotifications));
          return updatedNotifications.sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          );
        });
        setCurrentPage((prev) => prev + 1);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Failed to fetch more notifications:', error);
    } finally {
      setIsFetching(false);
    }
  }, [currentPage, isFetching, hasMore]);

  useEffect(() => {
    loadMoreNotifications();
  }, []);

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    const time = date.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    const dateFormatted = date.toLocaleDateString('uk-UA', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    });
    return `${time} ${dateFormatted}`;
  };

  const displayedNotifications = paginatedNotifications.filter(n => {
    if (viewMode === 'new') return n.status !== 'read';
    return n.status === 'read';
  });

  return (
    <div className="notifications-page">
      <div className="notifications-page-header">
        <h1>{viewMode === 'new' ? 'Нові сповіщення' : 'Історія сповіщень'}</h1>
        <div
          className={`page-clock-wrapper ${viewMode === 'history' ? 'active' : ''}`}
          onClick={() => setViewMode(viewMode === 'new' ? 'history' : 'new')}
          title={viewMode === 'new' ? "Показати історію" : "Показати нові"}
        >
          <ClockIcon />
        </div>
      </div>
      {error && <div className="error">{error}</div>}

      {displayedNotifications.length === 0 ? (
        <p className="no-notifications">
          {viewMode === 'new' ? 'Немає нових сповіщень' : 'Історія порожня'}
        </p>
      ) : (
        <div className="notifications-list">
          {displayedNotifications.map((notification) => {
            const owner = users[notification.ownerId] || {};
            const ownerName = owner.firstName
              ? `${owner.firstName} ${owner.lastName || ''}`
              : 'Ім\'я Прізвище';

            return (
              <div key={notification._id} className="notification-item">
                <div className="notification-header">
                  <div className="notification-title-row">
                    <div className="notification-title">{notification.title}</div>
                  </div>
                  <div className="notification-meta-row">
                    <span className="name-with-icon">
                      <UserIcon />
                      {ownerName}
                    </span>
                    <span className="separator">•</span>
                    <span className="notification-time">
                      {formatDateTime(notification.created_at)}
                    </span>
                  </div>
                  {viewMode === 'new' && (
                    <button
                      className="mark-read-btn"
                      onClick={() => handleMarkRead(notification._id)}
                      title="Позначити як прочитане"
                    >
                      <CheckIcon />
                    </button>
                  )}
                </div>
                <div className="notification-body">
                  {notification.meta?.message?.includes('Test Link:') ? (
                    <>
                      {(() => {
                        const messagePart = notification.meta.message.split('Test Link:')[0].trim();
                        const testLink = notification.meta.message.split('Test Link:')[1]?.trim();
                        const showMessage = messagePart && messagePart !== 'No additional message provided.';
                        return (
                          <>
                            {showMessage && <p>{messagePart}</p>}
                            <a href={testLink} className="go-to-test-btn">Перейти до тесту</a>
                          </>
                        );
                      })()}
                    </>
                  ) : (
                    <p>{notification.meta?.description || notification.meta?.fullDescription || ''}</p>
                  )}
                  {notification.meta?.images && notification.meta.images.length > 0 && (
                    <div className="notification-images">
                      {notification.meta.images.map((img, index) => (
                        <img key={index} src={img} alt={`Зображення ${index + 1}`} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {hasMore && paginatedNotifications.length >= notificationsPerPage && (
        <button
          className="show-more-btn"
          onClick={loadMoreNotifications}
          disabled={isFetching}
        >
          {isFetching ? 'Завантаження...' : 'Завантажити ще'}
        </button>
      )}
    </div>
  );
};


export default NotificationsPage;
