const pendingRequests = new Map();

const getRequestKey = (url, options = {}) => {
    const method = options.method || 'GET';
    const body = options.body || '';
    return `${method}:${url}:${body}`;
};

export const fetchWithRetry = async (url, options = {}, maxRetries = 3) => {
    const requestKey = getRequestKey(url, options);

    if (pendingRequests.has(requestKey)) {
        console.log(`Reusing pending request for: ${url}`);
        return pendingRequests.get(requestKey);
    }

    const requestPromise = (async () => {
        let attempt = 0;

        while (attempt < maxRetries) {
            try {
                const response = await fetch(url, options);

                if (response.status === 429 && attempt < maxRetries - 1) {
                    attempt++;
                    const delay = Math.pow(2, attempt) * 2500; // 5s, 10s, 20s
                    console.warn(
                        `Rate limited! Retrying in ${delay / 1000} seconds... (attempt ${attempt}/${maxRetries})`
                    );
                    await new Promise((resolve) => setTimeout(resolve, delay));
                    continue;
                }

                return response;
            } catch (error) {
                if (attempt >= maxRetries - 1) {
                    throw error;
                }

                attempt++;
                const delay = Math.pow(2, attempt) * 1500;
                console.warn(
                    `Request failed! Retrying in ${delay}ms... (attempt ${attempt}/${maxRetries})`
                );
                await new Promise((resolve) => setTimeout(resolve, delay));
            }
        }
    })();

    pendingRequests.set(requestKey, requestPromise);

    try {
        const result = await requestPromise;
        return result;
    } finally {
        setTimeout(() => {
            pendingRequests.delete(requestKey);
        }, 100);
    }
};


export const axiosWithRetry = async (axiosCall, cacheKey = null, maxRetries = 3) => {
    if (cacheKey && pendingRequests.has(cacheKey)) {
        console.log(`Reusing pending axios request: ${cacheKey}`);
        return pendingRequests.get(cacheKey);
    }

    const requestPromise = (async () => {
        let attempt = 0;

        while (attempt < maxRetries) {
            try {
                const response = await axiosCall();
                return response;
            } catch (error) {
                if (error.response?.status === 429 && attempt < maxRetries - 1) {
                    attempt++;
                    const delay = Math.pow(2, attempt) * 1500; // 3s, 6s, 12s
                    console.warn(
                        `Rate limited! Retrying in ${delay}ms... (attempt ${attempt}/${maxRetries})`
                    );
                    await new Promise((resolve) => setTimeout(resolve, delay));
                    continue;
                }

                throw error;
            }
        }
    })();

    if (cacheKey) {
        pendingRequests.set(cacheKey, requestPromise);
    }

    try {
        const result = await requestPromise;
        return result;
    } finally {
        if (cacheKey) {
            setTimeout(() => {
                pendingRequests.delete(cacheKey);
            }, 100);
        }
    }
};

export const getErrorMessage = (error) => {
    if (error.response?.status === 429) {
        return 'Забагато запитів. Будь ласка, зачекайте кілька хвилин і спробуйте знову.';
    }

    if (error.response?.status === 401) {
        return 'Помилка авторизації. Будь ласка, увійдіть знову.';
    }

    if (error.response?.status === 404) {
        return 'Дані не знайдено.';
    }

    if (error.response?.status === 500) {
        return 'Помилка сервера. Спробуйте пізніше.';
    }

    return error.message || 'Невідома помилка. Спробуйте пізніше.';
};
