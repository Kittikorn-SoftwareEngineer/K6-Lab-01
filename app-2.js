const express = require('express');
const app = express();
const port = 3000;

// CPU-blocking route
app.get("/", (req, res) => {
    let start = Date.now();
    while (Date.now() - start < 2000) {

    }
    res.status(200).json({ message: "Slow response done after 2 seconds" });
});

app.get("/slow", (req, res) => {
    setTimeout(() => {
        res.status(200).json({ message: "Slow response" });
    }, 1000);
});

app.listen(port, () => {
    console.log(`Server (CPU-Blocked) is running on http://localhost:${port}`);
});
