import React, { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../../config/api";
import { Card, Button } from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import { getUserInfo } from "../../Redux/Actions/userActions.js";
import DescriptionComponent from "../Description/DescriptionComponent";
import { useLoader } from "../../contexts/LoaderContext";
import "./TestCards.css";

export default function TestCards() {
  const [tests, setTests] = useState([]);
  const [showDescription, setShowDescription] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const isLoading = useSelector((state) => state.auth.loading);
  const { showLoader, hideLoader } = useLoader();

  useEffect(() => {
    dispatch(getUserInfo());
  }, [dispatch]);

  useEffect(() => {
    if (isLoading || !userInfo) {
      showLoader();
    } else {
      hideLoader();
    }
  }, [isLoading, userInfo, showLoader, hideLoader]);

  const fetchTests = async (authToken, retries = 3, delay = 1000) => {
    try {
      const response = await axios.get(
        API.TESTS.BASE,
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      const fetchedTests = response.data.map((test) => ({
        id: test._id,
        title: test.title,
      }));

      setTests(fetchedTests);
    } catch (error) {
      if (error.response?.status === 429 && retries > 0) {
        console.warn(`Too Many Requests: Retrying in ${delay}ms...`);
        setTimeout(() => fetchTests(authToken, retries - 1, delay * 2), delay);
      } else {
        console.error("Error fetching tests:", error);
      }
    }
  };

  const fetchTestById = async (id) => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) return null;
    const url = id === "belbin"
      ? API.TESTS.BELBIN
      : API.TESTS.BY_ID(id);

    try {
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching test details:", error);
      return null;
    }
  };

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    if (!userInfo || !authToken) {
      console.warn("Missing user info or token. Aborting test fetch.");
      return;
    }
    fetchTests(authToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userInfo]);

  if (isLoading || !userInfo) {
    return null;
  }

  const handleStartClick = async (testId) => {
    const testData = await fetchTestById(testId);
    if (!testData) {
      alert("Не вдалося завантажити деталі тесту.");
      return;
    }

    setSelectedTest({
      id: testData._id,
      title: testData.title,
      description: testData.description,
    });

    setShowDescription(true);
  };

  const filteredTests = tests.filter((test) =>
    test.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const images = [
    "/assets/images/FirstTestImage.svg",
    "/assets/images/SecondTestImage.svg",
    "/assets/images/ThirdTestImage.svg"
  ];

  return (
    <>
      <div className="testcards_main">
        <div className="testcards_controls">
          <h2 className="testcards_title">Тести</h2>
          <div className="search_filter_wrapper">
            <div className="searchbar_container">
              <input
                type="text"
                className="searchbar"
                placeholder="Пошук тестів..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="cards_wrapper justify-content-center">
          {filteredTests.map((test, index) => (
            <div className="firstCard" key={test.id}>
              <Card
                style={{
                  backgroundColor: "white",
                }}
              >
                <Card.Img
                  style={{
                    marginTop: "-2.1%",
                    marginLeft: "-3.4%",
                    width: "107%",
                  }}
                  variant="top"
                  src={images[index % images.length]}
                />

                <Card.Body className="flex-column align-items-center">
                  <Card.Title
                    style={{
                      color: "#292E46",
                      fontWeight: "500",
                      textAlign: "center",
                    }}
                  >
                    {test.title}
                  </Card.Title>
                  <Card.Text
                    style={{
                      color: "#292E46",
                      textAlign: "center",
                      fontSize: "13px",
                      paddingLeft: "10%",
                      paddingRight: "10%",
                    }}
                  >
                    Натисніть «Почати», щоб розпочати тест і дізнатися про свої
                    софт скіли
                  </Card.Text>
                  <Button
                    onClick={() => handleStartClick(test.id)}
                    variant="primary"
                    className="start_test_btn"
                  >
                    Почати
                  </Button>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {showDescription && selectedTest && (
        <DescriptionComponent
          show={showDescription}
          setShow={setShowDescription}
          test={selectedTest}
        />
      )}
    </>
  );
}
