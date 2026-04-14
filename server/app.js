const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/applications', require('./routes/applications'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/gmail', require('./routes/gmail'));
app.use('/api/ollama', require('./routes/ollama'));

module.exports = app;
