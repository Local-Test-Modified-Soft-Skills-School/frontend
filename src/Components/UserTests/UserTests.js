import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { API } from "../../config/api";
import { Carousel } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./UserTests.css";
import { axiosWithRetry } from "../../utils/apiRetry";
import { useLoader } from "../../contexts/LoaderContext";

export default function UserTests({ userId: propUserId }) {
  const [matchedData, setMatchedData] = useState({});
  const localUserId = localStorage.getItem("userId");
  const userId = propUserId || localUserId;
  const token = localStorage.getItem("authToken");
  const navigate = useNavigate();
  const { showLoader, hideLoader } = useLoader();



  const fetchUserResults = useCallback(async () => {
    showLoader();
    try {
      const cacheKey = `userTests:${userId}`;
      const headers = { Authorization: `Bearer ${token}` };

      const userResultsResponse = await axiosWithRetry(
        () => axios.get(API.USERS.BY_ID(userId), { headers }),
        cacheKey
      );
      const userResults = userResultsResponse.data;

      const softSkillsCacheKey = `softSkills:all`;
      const softSkillsResponse = await axiosWithRetry(
        () => axios.get(API.SOFT_SKILLS.BASE, { headers }),
        softSkillsCacheKey
      );
      const softSkills = softSkillsResponse.data;

      const userCharMap = new Map();
      if (userResults.characteristics) {
        userResults.characteristics.forEach((c) => {
          userCharMap.set(c.characteristicId, c.points);
        });
      }

      const organizedData = {};
      softSkills.forEach((skill) => {
        if (!skill.characteristics) return;
        const matched = skill.characteristics
          .filter((c) => userCharMap.has(c.characteristicId))
          .map((c) => ({
            title: c.title,
            points: userCharMap.get(c.characteristicId),
          }));
        if (matched.length > 0) {
          organizedData[skill.type] = matched;
        }
      });

      setMatchedData(organizedData);
    } catch (error) {
      console.error("Error fetching user results or characteristics:", error);
    } finally {
      hideLoader();
    }
  }, [userId, token, showLoader, hideLoader]);

  useEffect(() => {
    fetchUserResults();
  }, [fetchUserResults]);

  const chunkArray = (array, chunkSize) => {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  };

  return (
    <div className="main_wrapper">
      <div className="buttons-container">
        <button onClick={() => navigate(`/emotional-intelligence-results/${userId}`)}>
          Результати емоційного інтелекту
        </button>
        <button onClick={() => navigate(`/belbinresult/${userId}`)}>
          Результати тесту Белбіна
        </button>
        <button onClick={() => navigate(`/critical-thinking-results/${userId}`)}>
          Результати критичного мислення
        </button>
      </div>

      {Object.keys(matchedData).length === 0 ? (
        <div style={{ color: 'white' }}>No data available</div>
      ) : (
        Object.keys(matchedData).map((softSkill, index) => (
          <div className="test1" key={index}>
            <div className="test1_label">
              <label>{softSkill}</label>
            </div>

            <Carousel>
              {chunkArray(matchedData[softSkill], 4).map((chunk, chunkIndex) => (
                <Carousel.Item key={chunkIndex}>
                  <div className="test1_cards">
                    {chunk.map((char, charIndex) => (
                      <div className="test1_card1" key={charIndex}>
                        <p className="characteritiscs_title">{char.title}</p>
                        <p
                          style={{
                            backgroundColor: "rgb(225, 225, 225)",
                            borderRadius: "10px",
                            boxShadow: "black"
                          }}
                        >
                          {char.points}
                        </p>
                      </div>
                    ))}
                  </div>
                </Carousel.Item>
              ))}
            </Carousel>
          </div>
        ))
      )}
    </div>
  );
}
