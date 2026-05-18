import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const extractTags = (prompt) => axios.post(`${API_URL}/extract-tags`, { prompt }).then(res => res.data);
export const createPath = (data) => axios.post(`${API_URL}/create-path`, data).then(res => res.data);
export const generatePretests = (pathId) => axios.post(`${API_URL}/generate-pretests?path_id=${pathId}`).then(res => res.data);
export const submitPretestsAndGenerate = (data) => axios.post(`${API_URL}/submit-pretests-and-generate`, data).then(res => res.data);
export const getPaths = () => axios.get(`${API_URL}/paths`).then(res => res.data);
export const getPath = (pathId) => axios.get(`${API_URL}/paths/${pathId}`).then(res => res.data);
export const deletePath = (pathId) => axios.delete(`${API_URL}/paths/${pathId}`).then(res => res.data);
export const getTest = (testId, testType) => axios.get(`${API_URL}/test?test_id=${testId}&test_type=${testType}`).then(res => res.data);
export const submitTest = (data) => axios.post(`${API_URL}/submit-test`, data).then(res => res.data);
export const getResources = (milestoneName) => axios.get(`${API_URL}/resources?milestone_name=${milestoneName}`).then(res => res.data);
export const updateAdaptPersist = (data) => axios.post(`${API_URL}/update-adapt-persist`, data).then(res => res.data);
export const generateFullTest = (pathId, milestoneName) => axios.post(`${API_URL}/generate-full-test?path_id=${pathId}&milestone_name=${milestoneName}`).then(res => res.data);
