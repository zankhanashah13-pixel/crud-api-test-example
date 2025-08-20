// Called on npm start, this file runs a mock API server that is used by tests
// for testing behavior from Postman or other client applications. This is to
// be removed when real API endpoints are provided
const { createMockApiServerApp } = require('./mock-api-server');

const PORT = process.env.PORT || 8080;
const app = createMockApiServerApp();

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
