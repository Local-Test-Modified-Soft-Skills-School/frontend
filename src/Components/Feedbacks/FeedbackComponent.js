import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { API } from "../../config/api";
import { usePermission } from "../../contexts/PermissionsContext";
import "./Feedback.css";


const FeedbackCard = ({ feedback, onEdit, onDelete, currentUserId }) => {
    const formatDate = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        const time = date.toLocaleTimeString("uk-UA", {
            hour: "2-digit",
            minute: "2-digit",
        });
        const dateStr = date.toLocaleDateString("uk-UA", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
        });
        return `${time} ${dateStr}`;
    };

    const authorName = feedback.author || "Анонім";
    const authorEmail = feedback.email || (feedback.author?.includes("@") ? feedback.author : "");
    const displayName = feedback.author?.includes("@") ? feedback.author.split("@")[0] : authorName;

    const isOwner = feedback.authorId === currentUserId;

    return (
        <div className="feedback-card">
            <div className="feedback-header">
                <div className="feedback-user">
                    <div className="user-avatar">
                        {displayName?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div className="user-info">
                        <span className="user-name">{displayName}</span>
                        {authorEmail && <span className="user-email">{authorEmail}</span>}
                    </div>
                </div>
                <div className="feedback-header-right">
                    <span className="feedback-time">{formatDate(feedback.created_at)}</span>
                    {isOwner && (
                        <div className="feedback-actions">
                            <button 
                                className="feedback-action-btn edit-btn"
                                onClick={() => onEdit(feedback)}
                                title="Редагувати"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                            </button>
                            <button 
                                className="feedback-action-btn delete-btn"
                                onClick={() => onDelete(feedback._id)}
                                title="Видалити"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    <line x1="10" y1="11" x2="10" y2="17"></line>
                                    <line x1="14" y1="11" x2="14" y2="17"></line>
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            </div>
            {feedback.title && (
                <h4 className="feedback-card-title">{feedback.title}</h4>
            )}
            <div className="feedback-message">
                {feedback.message}
            </div>
        </div>
    );
};

const FeedbackSection = ({ testId, targetUserId }) => {
    const { userInfo } = useSelector((state) => state.auth);
    
    const canCreate = usePermission("feedback:create");
    const canList = usePermission("feedback:list");
    
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [sortOrder, setSortOrder] = useState("newest");
    const [editingFeedback, setEditingFeedback] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        message: "",
    });
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState("");

    const currentUserId = userInfo?._id || localStorage.getItem("userId");

    useEffect(() => {
        if (canList) {
            fetchFeedbacks();
        } else {
            setLoading(false);
        }
    }, [testId, targetUserId, canList]);

    const getAuthHeaders = () => ({
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
    });

    const fetchFeedbacks = async () => {
        setLoading(true);
        try {
            const response = await axios.get(API.FEEDBACKS.BASE, getAuthHeaders());
            const userFeedbacks = response.data.filter(
                (fb) => fb.testId === testId && fb.userId === targetUserId
            );
            setFeedbacks(userFeedbacks);
        } catch (err) {
            console.error("Error fetching feedbacks:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.message.trim()) return;

        setSubmitting(true);
        setError("");

        try {
            if (editingFeedback) {
                await axios.patch(
                    API.FEEDBACKS.BY_ID(editingFeedback._id),
                    {
                        title: formData.title.trim() || null,
                        author: userInfo?.fullname || userInfo?.email || "Анонім",
                        message: formData.message.trim(),
                    },
                    getAuthHeaders()
                );
                setEditingFeedback(null);
            } else {
                const feedbackData = {
                    testId: testId,
                    userId: targetUserId, 
                    authorId: currentUserId, 
                    title: formData.title.trim() || null,
                    author: userInfo?.fullname || userInfo?.email || "Анонім",
                    message: formData.message.trim(),
                    created_at: new Date().toISOString(),
                };
                await axios.post(API.FEEDBACKS.BASE, feedbackData, getAuthHeaders());
            }

            setFormData({ title: "", message: "" });
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);

            if (canList) {
                fetchFeedbacks();
            }
        } catch (err) {
            console.error("Error saving feedback:", err);
            if (err.response?.status === 403) {
                setCanCreate(false);
                setError("У вас немає права на створення відгуків");
            } else {
                setError("Помилка при збереженні відгуку");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (feedback) => {
        setEditingFeedback(feedback);
        setFormData({
            title: feedback.title || "",
            message: feedback.message || "",
        });
    };

    const handleCancelEdit = () => {
        setEditingFeedback(null);
        setFormData({ title: "", message: "" });
    };

    const handleDelete = async (feedbackId) => {
        if (!window.confirm("Ви впевнені, що хочете видалити цей відгук?")) {
            return;
        }

        try {
            await axios.delete(API.FEEDBACKS.BY_ID(feedbackId), getAuthHeaders());
            fetchFeedbacks();
        } catch (err) {
            console.error("Error deleting feedback:", err);
            alert("Помилка при видаленні відгуку");
        }
    };

    const sortedFeedbacks = [...feedbacks].sort((a, b) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

    if (loading) {
        return (
            <div className="feedback-container">
                <h2 className="feedback-title">Відгуки</h2>
                <p className="feedback-loading">Завантаження...</p>
            </div>
        );
    }

    if (!canList && !canCreate) {
        return null;
    }

    return (
        <div className="feedback-container">
            <h2 className="feedback-title">Відгуки</h2>

            {canCreate && (
                <div className="feedback-form-section">
                    <form onSubmit={handleSubmit} className="feedback-form">
                        {editingFeedback && (
                            <div className="editing-notice">
                                ✏️ Редагування відгуку
                                <button type="button" className="cancel-edit-btn" onClick={handleCancelEdit}>
                                    Скасувати
                                </button>
                            </div>
                        )}
                        <div className="form-group">
                            <input
                                type="text"
                                placeholder="Заголовок (необов'язково)"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                maxLength={100}
                                className="feedback-input"
                            />
                        </div>
                        <div className="form-group">
                            <textarea
                                placeholder="Напишіть ваш відгук..."
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                maxLength={500}
                                required
                                rows={4}
                                className="feedback-textarea"
                            />
                            <span className="char-counter">
                                {formData.message.length}/500
                            </span>
                        </div>
                        <div className="form-actions">
                            <button
                                type="submit"
                                className="feedback-submit-btn"
                                disabled={submitting || !formData.message.trim()}
                            >
                                {submitting ? "Надсилання..." : editingFeedback ? "Зберегти зміни" : "Залишити відгук"}
                            </button>
                            {showSuccess && (
                                <span className="feedback-success">✓ {editingFeedback ? "Відгук оновлено!" : "Відгук додано!"}</span>
                            )}
                            {error && (
                                <span className="feedback-error">{error}</span>
                            )}
                        </div>
                    </form>
                </div>
            )}

            {canList && (
                <div className="feedback-list-section">
                    {feedbacks.length > 0 && (
                        <div className="feedback-sort">
                            <span>Сортування:</span>
                            <select 
                                value={sortOrder} 
                                onChange={(e) => setSortOrder(e.target.value)}
                                className="sort-select"
                            >
                                <option value="newest">Спочатку нові</option>
                                <option value="oldest">Спочатку старі</option>
                            </select>
                        </div>
                    )}

                    {sortedFeedbacks.length > 0 ? (
                        <div className="feedback-list">
                            {sortedFeedbacks.map((feedback, index) => (
                                <FeedbackCard
                                    key={feedback._id || index}
                                    feedback={feedback}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    currentUserId={currentUserId}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="coming-soon">Поки що немає відгуків</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default FeedbackSection;
