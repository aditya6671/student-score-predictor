const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  try {
    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      let errorMessage = `Server error: ${response.status} ${response.statusText}`;
      try {
        const errorData = await response.json();
        if (errorData && errorData.detail) {
          errorMessage = typeof errorData.detail === 'string' ? errorData.detail : JSON.stringify(errorData.detail);
        }
      } catch {
      }
      throw new Error(errorMessage);
    }
    return await response.json();
  } catch (err) {
    if (err.message && err.message.includes('Failed to fetch')) {
      throw new Error('Unable to connect to prediction server. Ensure FastAPI backend is running.');
    }
    throw err;
  }
}

export async function fetchHealth() {
  return request('/health');
}

export async function fetchMetadata() {
  return request('/metadata');
}

export async function predictScore(payload) {
  return request('/predict', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function fetchInsights() {
  return request('/insights');
}

export async function fetchRandomProfile() {
  return request('/random-profile', { method: 'POST' });
}

export async function fetchRiskHealth() {
  return request('/risk/health');
}

export async function fetchRiskMetadata() {
  return request('/risk/metadata');
}

export async function predictAcademicRisk(payload) {
  return request('/risk/predict', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function fetchRiskRandomProfile() {
  return request('/risk/random-profile', { method: 'POST' });
}

export async function fetchExperimentalMetadata() {
  return request('/experimental/metadata');
}

export async function predictExperimentalScore(payload) {
  return request('/experimental/predict', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function fetchExperimentalRandomProfile() {
  return request('/experimental/random-profile', { method: 'POST' });
}
