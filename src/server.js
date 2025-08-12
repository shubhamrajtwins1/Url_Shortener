// src/server.js
const express = require('express');
const dotenv = require('dotenv');
dotenv.config();

const shorten = require('./routes/shorten');
const redirect = require('./routes/redirect');

const app = express();
app.use(express.json());

app.use(shorten);
app.use('/', redirect);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`listening on ${port}`));