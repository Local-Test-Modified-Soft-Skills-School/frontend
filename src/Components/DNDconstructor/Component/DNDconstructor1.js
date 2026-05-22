import React, { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../../../config/api";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
import SplitscreenIcon from "@mui/icons-material/Splitscreen";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import LinearScaleIcon from "@mui/icons-material/LinearScale";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";

import CloseIcon from "@mui/icons-material/Close";
import Toast from "react-bootstrap/Toast";
import DraggableYesNoQuestion from "./DraggableYesNoQuestion";
import DraggableMultiChoice from "./DraggableMultiChoiceQuestion";
import DraggableSliderQuestion from "./DraggableSliderQuestion";
import DraggableRadioButton from "./RadioButtonQuestion";
import YesNoQuestionItem from "./YesNoQuestionItem";
import MultiChoiceItem from "./MultiChoiceItem";
import SliderQuestionItem from "./SliderQuestionItem";
import RadioButtonItem from "./RadioButtonItem";
import DropArea from "./DropedArea";
import { ItemTypes } from "./ItemTypes";
import "./DNDconstructor.css"
import { useLoader } from "../../../contexts/LoaderContext";

function DNDconstructor() {
  const [items, setItems] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [skills, setSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState(
    JSON.parse(localStorage.getItem("common-characteristic")) || []
  );
  const [isTimerEnabled, setIsTimerEnabled] = useState(false);
  const [timerValue, setTimerValue] = useState(0);
  const [testDescription, setTestDescription] = useState("");
  const { showLoader, hideLoader } = useLoader();

  const addItem = (newItem) => {
    const updatedItems = [...items, { ...newItem, id: Math.random() }];
    setItems(updatedItems);
    localStorage.setItem("dnd-items", JSON.stringify(updatedItems));
  };

  const deleteItem = (index) => {
    const updatedItems = items.filter((_, idx) => idx !== index);
    setItems(updatedItems);
    localStorage.setItem("dnd-items", JSON.stringify(updatedItems));
  };

  const updateItem = (index, newItemContent) => {
    const updatedItems = items.map((item, idx) =>
      idx === index ? { ...item, ...newItemContent } : item
    );
    setItems(updatedItems);
    localStorage.setItem("dnd-items", JSON.stringify(updatedItems));
  };

  const handleCreateTest = async () => {
    try {
      const authToken = localStorage.getItem("authToken");
      const savedItems = Array.isArray(JSON.parse(localStorage.getItem("dnd-items")))
        ? JSON.parse(localStorage.getItem("dnd-items"))
        : [];

      if (!testTitle.trim()) {
        setToastMessage("Будь ласка, введіть назву тесту.");
        setShowToast(true);
        return;
      }

      if (!savedItems || savedItems.length === 0) {
        setToastMessage("Будь ласка, додайте хоча б одне питання.");
        setShowToast(true);
        return;
      }

      const questionsForApi = savedItems.map((item) => {
        if (item.type === ItemTypes.MULTI_CHOICE && item.options) {
          const answers = item.options.map((opt) => opt.label);
          const correctAnswers = item.options.map((opt) => opt.checked);
          const characteristics = item.options.map((opt) => ({
            characteristicId: opt.characteristicId,
            points: opt.points,
          }));
          return {
            question: item.content,
            type: "multiple_choice",
            answers: answers,
            correctAnswers: correctAnswers,
            characteristics: characteristics,
          };
        } else if (item.type === ItemTypes.YES_NO_QUESTION) {
          return {
            question: item.content,
            type: "yes_no",
            answers: item.answers,
            correctAnswers: item.answers.map((answer) => answer === "Yes"),
            characteristics: [
              {
                characteristicId: item.characteristics[0].id,
                points: item.points[0],
              },
              {
                characteristicId: item.characteristics[1].id,
                points: item.points[1],
              },
            ],
          };
        } else if (item.type === ItemTypes.SLIDER) {
          return {
            question: item.content,
            type: "slider",
            answers: item.answers,
            characteristics: item.characteristics,
          };
        } else if (item.type === ItemTypes.RADIO && item.options) {
          const answers = item.options.map((opt) => opt.label);
          const correctAnswers = item.options.map((opt) => opt.checked);
          const characteristics = item.options.map((opt) => ({
            characteristicId: opt.characteristicId,
            points: opt.points,
          }));
          return {
            question: item.content,
            type: "radio",
            answers: answers,
            correctAnswers: correctAnswers,
            characteristics: characteristics,
          };
        }
        return null;
      }).filter(Boolean);

      const responses = await Promise.all(
        questionsForApi.map((question) =>
          axios.post(
            API.QUESTIONS.BASE,
            question,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${authToken}`,
              },
            }
          )
        )
      );

      const questionIds = responses.map((response) => response.data._id);

      const testData = {
        title: testTitle,
        description: testDescription,
        questions: questionIds,
        timer: isTimerEnabled ? timerValue * 60 : 0
      };

      const testResponse = await axios.post(
        API.TESTS.BASE,
        testData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      console.log("Test created:", testResponse.data);
      setToastMessage("Тест успішно створено!");
      setShowToast(true);

      localStorage.removeItem("dnd-items");
      setItems([]);
      setTestTitle("");
      setTestDescription("");
      setIsTimerEnabled(false);
      setTimerValue(0);
    } catch (error) {
      console.error("Error creating test:", error);

      let errorMessage = "Помилка створення тесту: ";

      if (error.response) {
        if (error.response.status === 500) {
          errorMessage += "Заповніть усі поля для створення тесту.";
        } else if (error.response.data && error.response.data.message) {
          errorMessage += error.response.data.message.join(", ");
        } else {
          errorMessage += `Код статусу ${error.response.status}.`;
        }
      } else if (error.request) {
        errorMessage += "Запит було відправлено, але відповідь не отримано.";
      } else {
        errorMessage += error.message;
      }

      setToastMessage(errorMessage);
      setShowToast(true);
    }
  };

  const handleSkillChange = (event) => {
    if (!selectedSkills.some((el) => el._id === event.target.value._id)) {
      setSelectedSkills([...selectedSkills, event.target.value]);
    }
  };

  const handleDeleteSkill = (skillToDelete) => {
    setSelectedSkills(
      selectedSkills.filter((skill) => skill._id !== skillToDelete)
    );
  };

  useEffect(() => {
    const savedItems = JSON.parse(localStorage.getItem("dnd-items"));
    if (savedItems) {
      setItems(savedItems);
    }
  }, []);

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      console.error("Auth token is not available.");
      return;
    }
    showLoader();
    fetchCharacteristics(authToken).finally(() => hideLoader());
  }, [showLoader, hideLoader]);

  const fetchCharacteristics = async (authToken) => {
    try {
      const response = await axios.get(
        API.CHARACTERISTICS.BASE,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      const fetchedCharacteristics = response.data.map((char) => ({
        _id: char._id,
        title: char.title,
      }));
      setSkills(fetchedCharacteristics);
    } catch (error) {
      console.error("Error fetching characteristics:", error);
    }
  };

  useEffect(() => {
    localStorage.setItem("common-characteristic", JSON.stringify(selectedSkills));
  }, [selectedSkills]);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="app">
        <aside className="side-panel">
          <h3 className="side-panel-title">Конструктор</h3>
          <p className="side-panel-subtitle">Оберіть елемент</p>

          <div className="draggable-group">
            <div className="draggable-item" title="Додати питання Так/Ні">
              <DraggableYesNoQuestion
                content={
                  <div className="drag-content">
                    <SplitscreenIcon className="drag-icon" />
                    <span className="drag-label">Так / Ні</span>
                  </div>
                }
                onAdd={() => addItem({ type: "yes_no", content: "Питання" })}
              />
            </div>

            <div className="draggable-item" title="Додати питання з варіантами">
              <DraggableMultiChoice
                content={
                  <div className="drag-content">
                    <CheckBoxIcon className="drag-icon" />
                    <span className="drag-label">Мульти-вибір</span>
                  </div>
                }
                onAdd={() => addItem({ type: "multiple_choice", content: "Питання" })}
              />
            </div>

            <div className="draggable-item" title="Додати шкалу оцінювання">
              <DraggableSliderQuestion
                content={
                  <div className="drag-content">
                    <LinearScaleIcon className="drag-icon" />
                    <span className="drag-label">Шкала</span>
                  </div>
                }
                onAdd={() => addItem({ type: "slider", content: "Питання" })}
              />
            </div>

            <div className="draggable-item" title="Додати питання з однією відповіддю">
              <DraggableRadioButton
                content={
                  <div className="drag-content">
                    <RadioButtonCheckedIcon className="drag-icon" />
                    <span className="drag-label">Один вибір</span>
                  </div>
                }
                onAdd={() => addItem({ type: "radio", content: "Питання" })}
              />
            </div>
          </div>

          <div className="side-panel-footer">
            <p>Клікніть або перетягніть</p>
          </div>
        </aside>

        <main className="main-content">
          <div className="test_description_container">
            <input
              className="test-title-input"
              placeholder="Введіть назву тесту..."
              value={testTitle}
              onChange={(e) => setTestTitle(e.target.value)}
              maxLength={100}
            />
            <span className="char-counter">{100 - testTitle.length} символів</span>
          </div>

          <div className="test_description_container">
            <textarea
              className="test-desc-input"
              placeholder="Опис тесту (буде відображатись на головній сторінці)..."
              value={testDescription}
              onChange={(e) => setTestDescription(e.target.value)}
              maxLength={500}
              rows={3}
            />
            <span className="char-counter">{500 - testDescription.length} символів</span>
          </div>

          <div className="skills-card-container">
            <div className="skills-card-header">
              <h3>Оберіть характеристики для оцінки</h3>
              <p>Оберіть категорії софт скілів, які будуть оцінюватись у цьому тесті</p>
            </div>

            <div className="skills-selector-wrapper">
              <FormControl fullWidth size="small">
                <Select
                  className="modern-skill-select"
                  id="test-skill-selector"
                  value=""
                  onChange={handleSkillChange}
                  displayEmpty
                  renderValue={() => <span style={{ color: '#555' }}>+ Додати скіл</span>}
                >
                  {skills.map((skill) => (
                    <MenuItem key={skill._id} value={skill}>
                      {skill.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>

            {selectedSkills.length > 0 && (
              <div className="selected-skills-chips">
                {selectedSkills.map((skill) => (
                  <div key={skill._id} className="skill-chip">
                    <span>{skill.title}</span>
                    <button onClick={() => handleDeleteSkill(skill._id)} className="chip-delete-btn">
                      <CloseIcon fontSize="small" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="item-list">
            {items.length === 0 && (
              <div className="empty-questions-hint">
                <p>Перетягніть типи питань з лівої панелі сюди</p>
              </div>
            )}
            {items.map((item, index) => {
              if (item.type === ItemTypes.YES_NO_QUESTION) {
                return (
                  <YesNoQuestionItem
                    key={item.id}
                    content={item.content}
                    points={item.points}
                    answers={item.answers}
                    index={index}
                    onDelete={deleteItem}
                    items={items}
                    onUpdate={updateItem}
                    characteristics={selectedSkills}
                  />
                );
              } else if (item.type === "multiple_choice") {
                return (
                  <MultiChoiceItem
                    key={item.id}
                    content={item.content}
                    points={item.points}
                    answers={item.answers}
                    index={index}
                    onDelete={deleteItem}
                    items={items}
                    onUpdate={updateItem}
                    characteristics={selectedSkills}
                  />
                );
              } else if (item.type === "slider") {
                return (
                  <SliderQuestionItem
                    key={item.id}
                    content={item.content}
                    points={item.points}
                    answers={item.answers}
                    index={index}
                    onDelete={deleteItem}
                    items={items}
                    onUpdate={updateItem}
                    characteristics={selectedSkills}
                  />
                );
              } else if (item.type === "radio") {
                return (
                  <RadioButtonItem
                    key={item.id}
                    content={item.content}
                    points={item.points}
                    answers={item.answers}
                    index={index}
                    onDelete={deleteItem}
                    items={items}
                    onUpdate={updateItem}
                    characteristics={selectedSkills}
                  />
                );
              }
              return null;
            })}
          </div>

          <div className="timer-settings">
            <div className="timer-header">
              <div className="timer-title-section">
                <div className="timer-icon">⏱</div>
                <div className="timer-title-text">
                  <h4>Таймер тесту</h4>
                  <p>Обмежте час на проходження</p>
                </div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={isTimerEnabled}
                  onChange={(e) => setIsTimerEnabled(e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            {isTimerEnabled && (
              <div className="timer-input-section">
                <label>Ліміт часу:</label>
                <div className="timer-input-wrapper">
                  <input
                    type="number"
                    value={timerValue}
                    onChange={(e) => {
                      const value = Math.min(1440, Math.max(1, Number(e.target.value)));
                      setTimerValue(value);
                    }}
                    min="1"
                    max="1440"
                  />
                  <span className="timer-unit">хвилин</span>
                </div>
                <span className="timer-hint">Максимум 1440 хв (24 год)</span>
              </div>
            )}
          </div>

          <DropArea onAddItem={addItem} items={items} />

          <button className="create-test-btn" onClick={handleCreateTest}>
            Створити тест
          </button>

          <Toast
            onClose={() => setShowToast(false)}
            show={showToast}
            delay={3000}
            autohide
            style={{
              position: "fixed",
              top: 20,
              right: 20,
              zIndex: 1000,
              backgroundColor: toastMessage.startsWith("Error")
                ? "#f8d7da"
                : toastMessage.startsWith("Please")
                  ? "#fff3cd"
                  : "#dff0d8",
            }}
          >
            <Toast.Header
              style={{
                backgroundColor: toastMessage.startsWith("Error")
                  ? "#d9534f"
                  : toastMessage.startsWith("Please")
                    ? "#ffbb00"
                    : "#5cb85c",
                color: "white",
              }}
            >
              <strong className="me-auto">Конструктор Тестів</strong>
            </Toast.Header>
            <Toast.Body>{toastMessage}</Toast.Body>
          </Toast>
        </main>
      </div>
    </DndProvider>
  );
}

export default DNDconstructor;