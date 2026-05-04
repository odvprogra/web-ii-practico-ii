require('dotenv').config();
const db = require('./src/db/database');

const PORT = process.env.PORT || 3000;

db.init().then(() => {
  const app = require('./src/app');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
