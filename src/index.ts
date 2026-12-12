import express from "express"
import dotenv from "dotenv"

dotenv.config()

const app = express();
const port = process.env.PORT

app.use(express.json())

app.get('/', (req, res) => {
    res.send('SERVER RUNNING OKAY!');
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});