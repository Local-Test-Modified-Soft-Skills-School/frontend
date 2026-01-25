import React, { useState, useEffect } from "react";
import { API } from "../../config/api";
import { usePermission } from "../../contexts/PermissionsContext";
import "./AdminNotifications.css";

const NotificationForm = () => {
  const canCreateNotifications = usePermission("notifications:create");
  
  const [users, setUsers] = useState([]);
  const [addedUsers, setAddedUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [tests, setTests] = useState([]);
  const [softSkills, setSoftSkills] = useState([]);
  const [characteristics, setCharacteristics] = useState([]);
  const [selectedSoftSkills, setSelectedSoftSkills] = useState([]);
  const [selectedCharacteristics, setSelectedCharacteristics] = useState([]);
  const [selectionType, setSelectionType] = useState("softSkills");
  const [focusGroupCount, setFocusGroupCount] = useState(10);
  const [showFocusGroupModal, setShowFocusGroupModal] = useState(false);
  const [recommendedUsers, setRecommendedUsers] = useState([]);
  const [loadingFocusGroup, setLoadingFocusGroup] = useState(false);
  const [formData, setFormData] = useState({
    type: "testInvitation",
    nameOrArticle: "",
    dateOfEvent: "",
    role: "Web-Programming",
    selectedTest: "",
    additionalDescription: "",
    picture: null,
  });
  const [error, setError] = useState(null);

  const getToken = () => {
    return localStorage.getItem("authToken");
  };

  useEffect(() => {
    const token = getToken();

    if (!token) {
      setError("Токен не знайдено. Будь ласка, увійдіть.");
      return;
    }

    fetch(API.USERS.BASE, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Не вдалося завантажити користувачів");
        }
        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setUsers(data);
        } else {
          throw new Error("Unexpected API response for users");
        }
      })
      .catch((err) => {
        console.error(err);
        setError(err.message || "Не вдалося завантажити користувачів");
      });

    fetch(API.TESTS.BASE, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Не вдалося завантажити тести");
        }
        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setTests(data);
        } else {
          throw new Error("Unexpected API response for tests");
        }
      })
      .catch((err) => {
        console.error(err);
        setError(err.message || "Не вдалося завантажити тести");
      });

    fetch(API.SOFT_SKILLS.BASE, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Не вдалося завантажити soft skills");
        }
        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setSoftSkills(data);
        } else {
          throw new Error("Unexpected API response for soft skills");
        }
      })
      .catch((err) => {
        console.error(err);
        setError(err.message || "Не вдалося завантажити soft skills");
      });

    fetch(API.CHARACTERISTICS.BASE, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Не вдалося завантажити характеристики");
        }
        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setCharacteristics(data);
        } else {
          throw new Error("Unexpected API response for characteristics");
        }
      })
      .catch((err) => {
        console.error(err);
        setError(err.message || "Не вдалося завантажити характеристики");
      });
  }, []);

  const handleAddUser = (user) => {
    if (!addedUsers.some((u) => u._id === user._id)) {
      setAddedUsers((prevUsers) => [...prevUsers, user]);
    }
  };

  const handleRemoveUser = (user) => {
    setAddedUsers((prevUsers) => prevUsers.filter((u) => u._id !== user._id));
  };

  const handleClearForm = () => {
    setFormData({
      type: "testInvitation",
      nameOrArticle: "",
      dateOfEvent: "",
      role: "Web-Programming",
      selectedTest: "",
      additionalDescription: "",
      picture: null,
    });
    setSearch("");
    setAddedUsers([]);
    setSelectedSoftSkills([]);
    setSelectedCharacteristics([]);
    setSelectionType("softSkills");
    setRecommendedUsers([]);
    setFocusGroupCount(10);
    setError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSoftSkillChange = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(options[i].value);
      }
    }
    setSelectedSoftSkills(selected);
  };

  const handleCharacteristicChange = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(options[i].value);
      }
    }
    setSelectedCharacteristics(selected);
  };

  const handleGenerateFocusGroup = async () => {
    const targetIds = selectionType === "softSkills" ? selectedSoftSkills : selectedCharacteristics;

    if (targetIds.length === 0) {
      setError(`Будь ласка, оберіть хоча б один ${selectionType === "softSkills" ? "soft skill" : "характеристику"}`);
      return;
    }

    if (focusGroupCount < 1) {
      setError("Кількість учасників має бути більше 0");
      return;
    }

    setLoadingFocusGroup(true);
    setError(null);
    const token = getToken();

    try {
      const response = await fetch(API.NOTIFICATIONS.FOCUS_GROUP, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          targetIds,
          count: focusGroupCount,
          selectionType,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Не вдалося сформувати фокус-групу");
      }

      const data = await response.json();
      setRecommendedUsers(data.users || []);
      setShowFocusGroupModal(true);
    } catch (err) {
      console.error(err);
      setError(err.message || "Помилка при формуванні фокус-групи");
    } finally {
      setLoadingFocusGroup(false);
    }
  };

  const handleAcceptRecommendations = () => {
    const newUsers = recommendedUsers.filter(
      (rec) => !addedUsers.some((u) => u._id === rec._id)
    );
    setAddedUsers((prevUsers) => [...prevUsers, ...newUsers]);
    setShowFocusGroupModal(false);
  };

  const handleCloseModal = () => {
    setShowFocusGroupModal(false);
  };

  const handleSendNotification = () => {
    const token = getToken();

    if (!formData.nameOrArticle) {
      setError("Назва обов'язкова.");
      return;
    }

    if (addedUsers.length === 0) {
      setError("Потрібно додати хоча б одного отримувача.");
      return;
    }

    let apiData;

    if (formData.type === "testInvitation") {
      if (!formData.selectedTest) {
        setError("Будь ласка, оберіть тест для запрошення.");
        return;
      }
      const testLink = `/test/${formData.selectedTest}`;
      apiData = {
        studentIds: addedUsers.map((user) => user._id),
        type: "testInvitation",
        title: formData.nameOrArticle,
        meta: {
          dueDate: formData.dateOfEvent,
          testId: formData.selectedTest,
          message: formData.additionalDescription
            ? `${formData.additionalDescription}\n\nTest Link: ${testLink}`
            : `Test Link: ${testLink}`,
        },
      };
    } else {
      apiData = {
        studentIds: addedUsers.map((user) => user._id),
        title: formData.nameOrArticle,
        type: "event",
        meta: {
          date: formData.dateOfEvent,
          role: formData.role,
          description: formData.additionalDescription || "Опис не надано.",
          shortDescription: formData.nameOrArticle,
        },
      };
    }

    fetch(API.NOTIFICATIONS.BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(apiData),
    })
      .then((response) => {
        if (!response.ok) {
          return response.json().then((data) => {
            throw new Error(data.message || "Failed to send notification");
          });
        }
        return response.json();
      })
      .then((data) => {
        console.log("Notification sent successfully:", data);
        handleClearForm();
      })
      .catch((err) => {
        console.error(err);
        setError(err.message || "Failed to send notification due to a network error.");
      });
  };

  return (
    <div className="notification-form">
      <h1>Створити сповіщення</h1>
      <div className="main-info">
        <div className="form-group">
          <label>Тип:</label>
          <select
            name="type"
            value={formData.type}
            onChange={handleInputChange}
          >
            <option value="testInvitation">Запрошення на тест</option>
            <option value="event">Оголошення події</option>
          </select>
        </div>

        <div className="form-group">
          <label>Назва</label>
          <div className="input-with-counter">
            <input
              type="text"
              name="nameOrArticle"
              placeholder="Введіть назву або статтю"
              value={formData.nameOrArticle}
              onChange={handleInputChange}
              maxLength={100}
            />
            <span className="char-counter">{100 - formData.nameOrArticle.length} символів</span>
          </div>
        </div>
        <div className="form-group">
          <label>{formData.type === "testInvitation" ? "Кінцева дата:" : "Дата події:"}</label>
          <input
            type="datetime-local"
            name="dateOfEvent"
            value={formData.dateOfEvent}
            onChange={handleInputChange}
          />
        </div>

        <div className="focus-group-criteria-section">
          <label className="criteria-section-label">Критерій формування фокус-групи:</label>
          
          <div className="selection-type-radio">
            <label className="radio-label">
              <input
                type="radio"
                name="selectionType"
                value="softSkills"
                checked={selectionType === "softSkills"}
                onChange={(e) => setSelectionType(e.target.value)}
              />
              <span>За Soft Skills</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="selectionType"
                value="characteristics"
                checked={selectionType === "characteristics"}
                onChange={(e) => setSelectionType(e.target.value)}
              />
              <span>За характеристиками</span>
            </label>
          </div>

          {selectionType === "softSkills" ? (
            <div className="selection-dropdown-wrapper">
              <select
                multiple
                value={selectedSoftSkills}
                onChange={handleSoftSkillChange}
                className="selection-dropdown"
              >
                {softSkills.map((skill) => (
                  <option key={skill._id} value={skill._id}>
                    {skill.type}
                  </option>
                ))}
              </select>
              <small className="selection-help">Утримуйте Ctrl (Cmd на Mac) для вибору кількох</small>
            </div>
          ) : (
            <div className="selection-dropdown-wrapper">
              <select
                multiple
                value={selectedCharacteristics}
                onChange={handleCharacteristicChange}
                className="selection-dropdown"
              >
                {characteristics.map((char) => (
                  <option key={char._id} value={char._id}>
                    {char.title}
                  </option>
                ))}
              </select>
              <small className="selection-help">Утримуйте Ctrl (Cmd на Mac) для вибору кількох</small>
            </div>
          )}
        </div>
      </div>

      {(selectionType === "softSkills" ? selectedSoftSkills.length > 0 : selectedCharacteristics.length > 0) && (
        <div className="focus-group-section">
          <h3>Фокус-група</h3>
          <div className="focus-group-controls">
            <div className="form-group">
              <label>Кількість учасників:</label>
              <input
                type="number"
                min="1"
                value={focusGroupCount}
                onChange={(e) => setFocusGroupCount(Number(e.target.value))}
              />
            </div>
            <button
              type="button"
              onClick={handleGenerateFocusGroup}
              disabled={loadingFocusGroup}
              className="focus-group-button"
            >
              {loadingFocusGroup ? "Завантаження..." : "Сформувати фокус-групу"}
            </button>
          </div>
        </div>
      )}


      <div className="form-group">
        <label>Одержувачі:</label>
        <input
          type="text"
          placeholder="Пошук за ім’ям"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          maxLength={50}
        />
      </div>

      <div className="recipients">
        <div className="user-list-row">
          <h3>Користувачі:</h3>
          <div className="user-list">
            {error ? (
              <div className="error">{error}</div>
            ) : users.length === 0 ? (
              <div>Завантаження користувачів...</div>
            ) : (
              users
                .filter(
                  (user) =>
                    !addedUsers.some((addedUser) => addedUser._id === user._id) &&
                    `${user.firstName} ${user.lastName}`
                      .toLowerCase()
                      .includes(search.toLowerCase())
                )
                .map((user) => (
                  <div key={user._id} className="user-item">
                    <div className="user-info">
                      <span className="user-name">{user.firstName} {user.lastName}</span>
                      <span className="user-email">{user.email || 'Немає email'}</span>
                    </div>
                    <button onClick={() => handleAddUser(user)}>Додати</button>
                  </div>
                ))
            )}
          </div>
        </div>

        <div className="added-users-row">
          <h3>Додані користувачі:</h3>
          <div className="added-users-list">
            {addedUsers.length > 0 ? (
              addedUsers.map((user) => (
                <div key={user._id} className="added-user">
                  <div className="user-info">
                    <span className="user-name">{user.firstName} {user.lastName}</span>
                    <span className="user-email">{user.email || 'Немає email'}</span>
                  </div>
                  <button onClick={() => handleRemoveUser(user)}>×</button>
                </div>
              ))
            ) : (
              <p>Користувачі ще не додані.</p>
            )}
          </div>
        </div>
      </div>

      {formData.type === "testInvitation" ? (
        <div className="form-group">
          <label>Оберіть тест:</label>
          {tests.length === 0 ? (
            <p>Завантаження тестів...</p>
          ) : (
            <select
              name="selectedTest"
              value={formData.selectedTest}
              onChange={handleInputChange}
            >
              <option value="">Оберіть тест</option>
              {tests
                .filter(
                  (test) => typeof test.title === "string" && test.title.trim() !== ""
                )
                .map((test) => (
                  <option key={test._id} value={test._id}>
                    {test.title}
                  </option>
                ))}
            </select>
          )}
        </div>
      ) : (
        <div className="form-group">
          <label>Додатковий опис:</label>
          <div className="input-with-counter">
            <textarea
              name="additionalDescription"
              rows="5"
              value={formData.additionalDescription}
              onChange={handleInputChange}
              maxLength={500}
            />
            <span className="char-counter">{500 - formData.additionalDescription.length} символів</span>
          </div>
        </div>
      )}

      <div className="form-actions">
        <button onClick={handleClearForm}>Очистити</button>
        <button onClick={handleSendNotification}>Надіслати</button>
      </div>

      {showFocusGroupModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Рекомендовані учасники фокус-групи</h2>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <div className="modal-body">
              {recommendedUsers.length > 0 ? (
                <>
                  <p className="modal-description">
                    Відібрані студенти з найнижчими показниками за обраними soft skills:
                  </p>
                  <div className="recommended-users-list">
                    {recommendedUsers.map((user) => (
                      <div key={user._id} className="recommended-user-item">
                        <div className="user-info">
                          <span className="user-name">{user.firstName} {user.lastName}</span>
                          <span className="user-email">{user.email}</span>
                        </div>
                        <span className="user-score">Бали: {user.score}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p>Не знайдено студентів з результатами тестування для обраних soft skills.</p>
              )}
            </div>
            <div className="modal-footer">
              <button onClick={handleCloseModal} className="btn-secondary">Скасувати</button>
              <button onClick={handleAcceptRecommendations} className="btn-primary">
                Додати всіх
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationForm;
