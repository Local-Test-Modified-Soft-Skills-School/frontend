import React, { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import axios from "axios";
import { API } from "../../../config/api";
import "./Results.css";
import FeedbackSection from "../../Feedbacks/FeedbackComponent";
import { useLoader } from "../../../contexts/LoaderContext";

const ResultPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const results = location.state?.results;
  const [characteristics, setCharacteristics] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const { showLoader, hideLoader } = useLoader();

  useEffect(() => {
    let ignore = false;

    const latestTest = results?.tests.find(test => test.testId === id);
    const charData = latestTest?.results.characteristics || [];

    if (!results || !latestTest) {
      setError("Результатів не знайдено.");
      return;
    }

    if (charData.length === 0) {
      setError("Характеристик не знайдено.");
      return;
    }

    const fetchCharacteristics = async () => {
      showLoader();
      try {
        const authToken = localStorage.getItem("authToken");
        const characteristicsWithTitles = [];
        const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

        for (const [index, char] of charData.entries()) {
          if (index > 0) await delay(200);

          const response = await axios.get(
            API.CHARACTERISTICS.BY_ID(char.characteristicId),
            { headers: { Authorization: `Bearer ${authToken}` } }
          );

          characteristicsWithTitles.push({
            title: response.data.title,
            points: char.points,
          });
        }

        if (!ignore) {
          setCharacteristics(characteristicsWithTitles);
          setReady(true);
          hideLoader();
        }
      } catch (e) {
        if (!ignore) {
          console.error("Error fetching characteristics:", e);
          setError("Не вдалося завантажити деталі характеристик.");
          hideLoader();
        }
      }
    };

    fetchCharacteristics();

    return () => {
      ignore = true;
    };
  }, [id, results, showLoader, hideLoader]);

  if (!ready && !error) return null;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="results-container">
      <h1 className="results-title">Результати Тесту</h1>
      {characteristics.length > 0 ? (
        <div className="results-list">
          {characteristics.map((char, index) => (
            <div className="results-card" key={index}>
              <h3 className="results-title-card">{char.title}</h3>
              <p className="results-points">{char.points} бали</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="no-results">Характеристики недоступні.</p>
      )}

      <FeedbackSection testId={id} targetUserId={localStorage.getItem("userId")} />
    </div>
  );
};

export default ResultPage;

