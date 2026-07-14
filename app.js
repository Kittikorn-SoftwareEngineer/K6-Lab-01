const express = require('express');
const app = express();
const port = 3000;

app.get("/", (req, res) => {
    res.status(200).json({ message: "Hello World!" });
});

app.get("/slow", (req, res) => {
    setTimeout(() => {
        res.status(200).json({ message: "Slow response" });
    }, 1000);
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
