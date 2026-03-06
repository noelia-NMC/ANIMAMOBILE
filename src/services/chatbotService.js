import http from './http';

export const sendMobileQuery = async (query, history = []) => {
  const { data } = await http.post('/chatbot-mobile/query', {
    query,
    history: JSON.stringify(history),
  });
  return data;
};
