import React from "react";
import { Modal, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Description.css";

export default function DescriptionComponent({ show, setShow, test }) {
  const navigate = useNavigate();

  const handleClose = () => setShow(false);
  const handleStartTest = () => {
    handleClose();
    navigate(`/test/${test.id}`);
  };

  if (!test) return null;

  return (
    <Modal show={show} onHide={handleClose} centered className="description-modal">
      <Modal.Header>
        <Modal.Title className="modal-title">{test.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="modal-body">
        <div className="description-text">
          <h5 className="description-header">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '8px' }}>
              <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" stroke="#2f49d1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M14 2V8H20" stroke="#2f49d1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M16 13H8" stroke="#2f49d1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M16 17H8" stroke="#2f49d1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10 9H8" stroke="#2f49d1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Про тест
          </h5>
          <p className="modal-text">
            {test.description ? test.description : "Опис відсутній."}
          </p>
        </div>
      </Modal.Body>
      <Modal.Footer className="modal-footer">
        <Button variant="secondary" onClick={handleClose} className="close-btn">
          х
        </Button>
        <Button onClick={handleStartTest} className="desc-begin-btn">
          Почати тест
        </Button>
      </Modal.Footer>
    </Modal>
  );
}