import React, { useState, useEffect } from "react";
import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import "./ManageSkills.css";
import axios from "axios";
import { API } from "../../config/api";

import Pencil from "../../Assets/Images/pencil.png";
import Delete from "../../Assets/Images/delete.png";

function ManageSkills() {
  const [skills, setSkills] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [characteristics, setCharacteristics] = useState([]);
  const [newSkill, setNewSkill] = useState({
    type: "",
    characteristics: [],
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteSkillId, setDeleteSkillId] = useState(null);

  const handleShowDeleteModal = (id) => {
    setDeleteSkillId(id);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteSkillId(null);
  };

  const handleShowModal = () => {
    setShowModal(true);
    setNewSkill({ type: "", characteristics: [] });
    setIsCharacteristicsValid(false);
  };

  const [isEditting, setIsEditting] = useState(false);
  const [skillToEdit, setSkillToEdit] = useState({});
  const [isCharacteristicsValid, setIsCharacteristicsValid] = useState(false);

  const handleCloseModal = () => {
    setShowModal(false);
    setIsEditting(false);
    setIsCharacteristicsValid(false);
  };

  const handleEditSkill = (skill) => {
    setIsEditting(true);
    setSkillToEdit(skill);
    setShowModal(true);
    setNewSkill({
      type: skill.title,
      characteristics: skill.characteristics.map((c) => ({
        characteristicId: c.characteristicId,
        title: c.title,
      })),
    });
    setIsCharacteristicsValid(skill.characteristics.length > 0);
  };

  const handleEditSaveSkill = async () => {
    const authToken = localStorage.getItem("authToken");
    try {
      const response = await axios.patch(
        API.SOFT_SKILLS.BY_ID(skillToEdit.id),
        newSkill,
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      console.log("Skill edited successfully:", response.data);
      handleCloseModal();
      fetchSkills(authToken);
    } catch (error) {
      console.error("Error editing skill:", error);
    }
  };

  const confirmDeleteSkill = async () => {
    const authToken = localStorage.getItem("authToken");
    try {
      await axios.delete(
        API.SOFT_SKILLS.BY_ID(deleteSkillId),
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      setSkills(prevSkills => prevSkills.filter(skill => skill.id !== deleteSkillId));
      handleCloseDeleteModal();
      fetchSkills(authToken);
    } catch (error) {
      console.error("Error deleting skill:", error);
    }
  };

  const handleSaveSkill = async () => {
    const authToken = localStorage.getItem("authToken");
    try {
      const response = await axios.post(
        API.SOFT_SKILLS.BASE,
        newSkill,
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      console.log("Skill saved successfully:", response.data);
      handleCloseModal();
      fetchSkills(authToken);
    } catch (error) {
      console.error("Error saving skill:", error);
    }
  };

  const handleSkillChange = (e) => {
    setNewSkill({ ...newSkill, type: e.target.value });
  };

  const handleCharacteristicChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions).map(option => ({
      characteristicId: option.value,
      title: option.textContent,
    }));

    const updatedCharacteristics = [...newSkill.characteristics, ...selectedOptions].reduce((acc, char) => {
      if (!acc.some(c => c.characteristicId === char.characteristicId)) {
        acc.push(char);
      }
      return acc;
    }, []);

    setNewSkill({ ...newSkill, characteristics: updatedCharacteristics });
    setIsCharacteristicsValid(updatedCharacteristics.length > 0);
  };

  const deleteSelectedCharacteristic = (characteristicId) => {
    setNewSkill((prevState) => ({
      ...prevState,
      characteristics: prevState.characteristics.filter(
        (char) => char.characteristicId !== characteristicId
      ),
    }));
  };

  const fetchSkills = async (authToken) => {
    try {
      const response = await axios.get(API.SOFT_SKILLS.BASE, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setSkills(response.data.map((skill) => ({
        id: skill._id,
        title: skill.type,
        characteristics: skill.characteristics.map((c) => ({
          characteristicId: c.characteristicId,
          title: c.title,
        })),
      })));
    } catch (error) {
      console.error("Error fetching skills:", error);
    }
  };

  const fetchCharacteristics = async (authToken) => {
    try {
      const response = await axios.get(API.CHARACTERISTICS.BASE, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setCharacteristics(response.data.map((char) => ({
        _id: char._id,
        title: char.title,
      })));
    } catch (error) {
      console.error("Error fetching characteristics:", error);
    }
  };

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      console.error("Auth token is not available.");
      return;
    }
    fetchSkills(authToken);
    fetchCharacteristics(authToken);
  }, []);

  return (
    <>
      <div className="manageTable">
        <h1 className="manageTable__title">Софт Скіли</h1>

        <button
          type="button"
          data-testid="add_skill"
          className="manageTable__add"
          onClick={handleShowModal}
        >
          <svg className="manageTable__ico" width="35" height="33" viewBox="0 0 35 33" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3.91998 16.5H31.2" stroke="#292E46" strokeWidth="6" strokeLinecap="round" />
            <path d="M17.56 30V3.00001" stroke="#292E46" strokeWidth="6" strokeLinecap="round" />
          </svg>
          Додати новий...
        </button>

        <table className="manageTable__table">
          <div className="manageTable__body">
            {skills.map((skill, index) => (
              <div className="manageTable__tr" key={index}>
                <div className="manageTable__td-wrap">
                  <div className="manageTable__td skill_admin">{skill.title}</div>
                  <div className="char_skill">
                    <div className="manageTable__td">{skill.characteristics.map(c => c.title).join(", ")}</div>
                  </div>
                </div>
                <button className="manageTable__btn" type="button" onClick={() => handleEditSkill(skill)}>
                  <img src={Pencil} alt="Pencil" />
                </button>
                <button className="manageTable__btn" type="button" onClick={() => handleShowDeleteModal(skill.id)}>
                  <img src={Delete} alt="Delete" />
                </button>
              </div>
            ))}
          </div>
        </table>
      </div>

      <Modal size="xl" show={showModal} onHide={handleCloseModal}>
        <Modal.Header className="modalHeader" closeButton>
          <Modal.Title className="titleModal">
            {isEditting ? "Редагувати софт скіл" : "Додати новий софт скіл"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modalBody">
          <div className="modal-content-wrapper">
            <Form.Group className="mb-3">
              <Form.Label>Назва</Form.Label>
              <Form.Control
                type="text"
                data-testid="skill_title"
                className="titleInput"
                value={newSkill.type}
                onChange={handleSkillChange}
                style={{ color: "#382B4A" }}
              />
            </Form.Group>
            <Row>
              <Col xs={6}>
                <Form>
                  <Form.Group required className="mb-3">
                    <Form.Label>Характеристики</Form.Label>
                    <div className="select-wrapper">
                      <Form.Control
                        as="select"
                        multiple
                        data-testid="characteristic_select"
                        className="charactList"
                        onChange={handleCharacteristicChange}
                        required
                      >
                        {characteristics.map((char, index) => (
                          <option key={index} value={char._id}>
                            {char.title}
                          </option>
                        ))}
                      </Form.Control>
                    </div>
                    {!isCharacteristicsValid && (
                      <div style={{ color: '#fffff' }}>
                        Оберіть хоча б одну характеристику.
                      </div>
                    )}
                  </Form.Group>
                </Form>
              </Col>
              <Col xs={6}>
                <Form>
                  <Form.Group required className="mb-3">
                    <Form.Label>Обрані характеристики:</Form.Label>
                    <div className="charactList addedCharactList">
                      {newSkill.characteristics.map((char, index) => (
                        <div key={index} className="selectedCharacteristicItem">
                          <span>{char.title}</span>
                          <button
                            type="button"
                            onClick={() => deleteSelectedCharacteristic(char.characteristicId)}
                          > ✕
                          </button>
                        </div>
                      ))}
                    </div>
                    {!isCharacteristicsValid && (
                      <div style={{ color: '#fffff' }}>
                        Будь ласка, виберіть хоча б одну характеристику.
                      </div>
                    )}
                  </Form.Group>
                </Form>
              </Col>
            </Row>
          </div>
        </Modal.Body>
        <Modal.Footer className="modalFooter">
          <div className="modal-footer-wrapper">
            <Button variant="secondary" className="cancelButton" onClick={handleCloseModal}>
              Закрити
            </Button>
            {isEditting ? (
              <Button
                data-testid="save_skill"
                variant="primary"
                className="skill-save-btn"
                onClick={handleEditSaveSkill}
              >
                Зберегти зміни
              </Button>
            ) : (
              <Button
                data-testid="save_skill"
                variant="primary"
                className="skill-save-btn"
                onClick={handleSaveSkill}
              >
                Зберегти
              </Button>
            )}
          </div>
        </Modal.Footer>
      </Modal>

      <Modal show={showDeleteModal} onHide={handleCloseDeleteModal} dialogClassName="delete-modal-dialog" centered>
        <Modal.Header className="modalHeader" closeButton>
          <Modal.Title className="titleModal">Підтвердження</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modalBody">
          Ви справді бажаєте видалити цей скіл?
        </Modal.Body>
        <Modal.Footer className="modalFooter">
          <Button variant="secondary" className="cancelButton" onClick={handleCloseDeleteModal}>
            Скасувати
          </Button>
          <Button
            variant="danger"
            className="saveButton"
            style={{ background: 'linear-gradient(135deg, #ff4b4b 0%, #ff6b6b 100%)', boxShadow: 'none' }}
            onClick={confirmDeleteSkill}
          >
            Видалити
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default ManageSkills;