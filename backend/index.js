const express = require('express');
const cors = require('cors');
const { processHierarchies } = require('./graphHandler');

const app = express();
app.use(
  cors({
    origin: "https://bajaj-lalitha.vercel.app/",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json());

const PORT = process.env.PORT || 3000;

// POST /bfhl endpoint
app.post('/bfhl', (req, res) => {
    try {
        const { data } = req.body;
        
        if (!data || !Array.isArray(data)) {
            return res.status(400).json({
                is_success: false,
                message: "'data' must be an array of strings."
            });
        }

        const result = processHierarchies(data);

        res.status(200).json({
            // Actual user identity payload
            user_id: "s_venkata_lalitha_15042004", // Format: fullname_ddmmyyyy as requested by prompt rules
            email_id: "venkatalalitha_sannayila@srmap.edu.in",
            college_roll_number: "AP23110011534",
            
            // Processed payload
            hierarchies: result.hierarchies,
            invalid_entries: result.invalid_entries,
            duplicate_edges: result.duplicate_edges,
            summary: result.summary
        });
    } catch (error) {
        console.error("Server Error: ", error);
        res.status(500).json({
            is_success: false,
            message: "Internal Server Error"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
