const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://100.28.218.34:3000';

export const API = {
    BASE_URL: API_BASE_URL,

    AUTH: {
        SIGNIN: `${API_BASE_URL}/auth/signin`,
        SIGNUP: `${API_BASE_URL}/auth/signup`,
    },

    USERS: {
        BASE: `${API_BASE_URL}/users`,
        BY_ID: (userId) => `${API_BASE_URL}/users/${userId}`,
        TEST_RESULTS: (userId, testId) => `${API_BASE_URL}/users/${userId}/tests/${testId}/results`,
        BELBIN_RESULTS: (userId) => `${API_BASE_URL}/users/${userId}/tests/belbin/results`,
    },

    TESTS: {
        BASE: `${API_BASE_URL}/tests`,
        BY_ID: (testId) => `${API_BASE_URL}/tests/${testId}`,
        BELBIN: `${API_BASE_URL}/tests/belbin`,
    },

    CHARACTERISTICS: {
        BASE: `${API_BASE_URL}/characteristics`,
        BY_ID: (id) => `${API_BASE_URL}/characteristics/${id}`,
    },

    SOFT_SKILLS: {
        BASE: `${API_BASE_URL}/soft-skills`,
        BY_ID: (id) => `${API_BASE_URL}/soft-skills/${id}`,
    },

    QUESTIONS: {
        BASE: `${API_BASE_URL}/questions`,
    },

    NOTIFICATIONS: {
        BASE: `${API_BASE_URL}/notifications`,
        BY_ID: (id) => `${API_BASE_URL}/notifications/${id}`,
        USER_NOTIFICATIONS: `${API_BASE_URL}/notifications/user-notifications`,
        STREAM: `${API_BASE_URL}/notifications/stream`,
        FOCUS_GROUP: `${API_BASE_URL}/notifications/focus-group`,
    },

    ROLES: {
        BASE: `${API_BASE_URL}/roles`,
        BY_ID: (id) => `${API_BASE_URL}/roles/${id}`,
        PERMISSIONS: `${API_BASE_URL}/roles/permissions`,
    },

    FEEDBACKS: {
        BASE: `${API_BASE_URL}/feedbacks`,
        BY_ID: (id) => `${API_BASE_URL}/feedbacks/${id}`,
    },
};

export default API;
