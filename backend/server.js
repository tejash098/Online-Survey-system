const express = require("express");
const mysql = require("mysql2/promise"); // mysql2 instead of mysql
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(cors({ origin: "http://localhost:3000" }));

// Database connection using mysql2 with promises
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Secret key for JWT from environment variables
const JWT_SECRET = process.env.JWT_SECRET;

// Admin Signup Route
app.post("/api/admin/signup", async (req, res) => {
  const { name, email, username, password } = req.body;

  try {
    //if the username already exists
    const [existingUser] = await db.query(
      "SELECT * FROM admins WHERE username = ?",
      [username]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({ message: "Username already exists" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new admin into the database
    await db.query(
      "INSERT INTO admins (name, email, username, password) VALUES (?, ?, ?, ?)",
      [name, email, username, hashedPassword]
    );

    res.status(201).json({ message: "Admin registered successfully!" });
  } catch (error) {
    console.error("Signup Error:", error);
    res.status(500).json({ message: "Error signing up" });
  }
});

//Login API
app.post("/api/login", async (req, res) => {
  const { username, password, role } = req.body;
  let table = "";

  if (role === "admin") table = "admins";
  else if (role === "supervisor") table = "supervisors";
  else if (role === "surveyor") table = "surveyors";
  else return res.status(400).send({ message: "Invalid role" });

  try {
    const [results] = await db.query(
      `SELECT * FROM ${table} WHERE username = ?`,
      [username]
    );

    if (results.length === 0)
      return res.status(401).send({ message: "User not found" });

    const user = results[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword)
      return res.status(401).send({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, role }, JWT_SECRET, {
      expiresIn: "1h",
    });
    res.send({ token, message: "Login successful" });
  } catch (error) {
    res.status(500).send(error);
  }
});

//change password

app.post("/api/change-password", async (req, res) => {
  const { username, role, newPassword } = req.body;
  let table = "";

  if (role === "admin") table = "admins";
  else if (role === "supervisor") table = "supervisors";
  else if (role === "surveyor") table = "surveyors";
  else return res.status(400).send({ message: "Invalid role" });

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const [result] = await db.query(
      `UPDATE ${table} SET password = ? WHERE username = ?`,
      [hashedPassword, username]
    );

    if (result.affectedRows === 0) {
      return res.status(404).send({ message: "User not found" });
    }

    res.send({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).send({ message: "Internal server error" });
  }
});

// Verify Token Middleware (Fixed)
const verifyToken = (req, res, next) => {
  console.log("  Received Request Headers:", req.headers);

  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.error("  No token provided in request!");
    return res.status(403).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  console.log(" Received Token:", token);

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      console.error("  JWT Verification Error:", err.message);
      return res.status(401).json({ message: "Unauthorized" });
    }

    req.user = decoded;
    console.log(" Decoded User:", req.user);
    next();
  });
};

//   Add Supervisor API
app.post("/api/supervisors", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).send({ message: "Forbidden" });
  }

  try {
    const { name, email, username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO supervisors (name, email, username, password) VALUES (?, ?, ?, ?)";
    const [result] = await db.query(sql, [
      name,
      email,
      username,
      hashedPassword,
    ]);

    res.status(201).send({
      message: "Supervisor created successfully!",
      id: result.insertId,
    });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

//   Fetch All Supervisors with Assigned Cities
app.get("/api/supervisors", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).send({ message: "Forbidden" });
  }

  const sql = `
    SELECT s.id, s.name, s.email, s.username, GROUP_CONCAT(c.city_name) AS cities 
    FROM supervisors s
    LEFT JOIN assigned_cities c ON s.id = c.supervisor_id
    GROUP BY s.id
  `;

  try {
    const [results] = await db.query(sql);
    res.send(results);
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

//   Assign City to Supervisor API
app.post("/api/assign-city", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).send({ message: "Forbidden" });
  }

  try {
    const { supervisorId, city } = req.body;

    const sql =
      "INSERT INTO assigned_cities (supervisor_id, city_name) VALUES (?, ?)";
    await db.query(sql, [supervisorId, city]);

    res.send({ message: "City assigned successfully!" });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

// Add Surveyor API
app.post("/api/surveyors", verifyToken, async (req, res) => {
  if (req.user.role !== "supervisor")
    return res.status(403).send({ message: "Forbidden" });

  const { name, email, username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  const sql =
    "INSERT INTO surveyors (name, email, username, password, supervisor_id) VALUES (?, ?, ?, ?, ?)";
  db.query(
    sql,
    [name, email, username, hashedPassword, req.user.id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.status(201).send({ message: "Surveyor created successfully!" });
    }
  );
});

// Fetch all surveyors under a supervisor (Fixed)
app.get("/api/surveyors", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "supervisor") {
      return res.status(403).json({ message: "Access denied" });
    }

    const supervisorId = req.user.id;
    console.log("Supervisor ID:", supervisorId);

    const sql = `
      SELECT s.id, s.name, s.email, s.username, GROUP_CONCAT(c.city_name) AS cities
      FROM surveyors s
      LEFT JOIN surveyor_cities c ON s.id = c.surveyor_id
      WHERE s.supervisor_id = ?
      GROUP BY s.id
    `;

    const [surveyors] = await db.query(sql, [supervisorId]); // Use `db.query` instead of `pool.query`
    console.log("Fetched Surveyors:", surveyors);

    res.json(surveyors);
  } catch (error) {
    console.error("Error fetching surveyors:", error.message);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

// Fetch cities assigned to the supervisor (Fixed)
app.get("/api/supervisor-cities", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "supervisor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    console.log("Fetching Assigned Cities for Supervisor ID:", req.user.id);

    const sql = `
      SELECT DISTINCT city_name 
      FROM assigned_cities 
      WHERE supervisor_id = ? 
    `;

    const [results] = await db.query(sql, [req.user.id]); //  Use `db.query`

    console.log("Fetched Assigned Cities:", results);
    res.json(results);
  } catch (err) {
    console.error("Error fetching assigned cities:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Assign City to Surveyor API
app.post("/api/assign-surveyor-city", verifyToken, async (req, res) => {
  try {
    console.log("  Supervisor ID:", req.user.id);
    console.log("🛠 Role:", req.user.role);

    if (req.user.role !== "supervisor") {
      console.error("  Forbidden: User is not a supervisor!");
      return res
        .status(403)
        .json({ message: "Forbidden: Only supervisors can assign cities." });
    }

    const { surveyorId, city } = req.body;
    console.log("📦 Incoming body:", req.body);

    if (!surveyorId || !city) {
      console.error("  Missing Data:", { surveyorId, city });
      return res
        .status(400)
        .json({ message: "Surveyor ID and City are required." });
    }

    const sql = `
      INSERT INTO surveyor_cities (surveyor_id, city_name) 
      VALUES (?, ?)
    `;

    console.log("📥 Running DB Query...");
    const [result] = await db.query(sql, [surveyorId, city]);
    console.log("📤 DB Insert Result:", result);

    await db
      .promise()
      .query(
        `INSERT INTO surveyor_cities (surveyor_id, city_name) VALUES (?, ?)`,
        [surveyorId, city]
      );
    res.json({ message: "City assigned successfully!" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      // Duplicate surveyor_id detected
      return res
        .status(400)
        .json({ message: "City already assigned to this surveyor." });
    }
    console.error("  Unexpected Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Fetch Assigned Cities for Surveyor (Improved)
app.get("/api/surveyor-city", verifyToken, async (req, res) => {
  try {
    console.log("Surveyor API accessed by:", req.user); // Debugging

    if (req.user.role !== "surveyor") {
      console.error("Unauthorized access attempt:", req.user.role);
      return res.status(403).json({ message: "Forbidden" });
    }

    const sql =
      "SELECT DISTINCT city_name FROM surveyor_cities WHERE surveyor_id = ?";

    const [results] = await db.query(sql, [req.user.id]); //   Await for proper async handling

    if (!results.length) {
      return res.json({ city_name: "Not Assigned" }); //   Consistent response structure
    }

    console.log("Fetched Assigned Cities:", results);
    res.json({ city_name: results.map((row) => row.city_name).join(", ") }); //   Combine multiple cities into a string
  } catch (err) {
    console.error("Error fetching assigned city:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Submit Survey API
app.post("/api/submit-survey", verifyToken, (req, res) => {
  if (req.user.role !== "surveyor") {
    return res.status(403).send({ message: "Forbidden" });
  }

  const {
    cleanliness,
    visiting_places,
    population,
    road_infrastructure_quality,
    street_lighting_condition,
    local_issues_noticed,
  } = req.body;

  const sql = `
    INSERT INTO surveys (
      surveyor_id,
      city_name,
      cleanliness,
      visiting_places,
      population,
      road_infrastructure_quality,
      street_lighting_condition,
      local_issues_noticed,
      status
    )
    VALUES (
      ?,
      (SELECT city_name FROM surveyor_cities WHERE surveyor_id = ? LIMIT 1),
      ?, ?, ?, ?, ?, ?, 'Pending'
    )
    ON DUPLICATE KEY UPDATE
      cleanliness = VALUES(cleanliness),
      visiting_places = VALUES(visiting_places),
      population = VALUES(population),
      road_infrastructure_quality = VALUES(road_infrastructure_quality),
      street_lighting_condition = VALUES(street_lighting_condition),
      local_issues_noticed = VALUES(local_issues_noticed),
      status = 'Pending'
  `;

  db.query(
    sql,
    [
      req.user.id,
      req.user.id,
      cleanliness,
      visiting_places,
      population,
      road_infrastructure_quality,
      street_lighting_condition,
      local_issues_noticed,
    ],
    (err, result) => {
      if (err) {
        console.error("❌ Error submitting survey:", err);
        return res.status(500).send({ message: "Internal Server Error" });
      }
      console.log("✅ Survey inserted or updated");
      res.send({ message: "Survey submitted successfully!" });
    }
  );
});

// Fetch Survey Status for Surveyor
app.get("/api/survey-status", verifyToken, (req, res) => {
  if (req.user.role !== "surveyor")
    return res.status(403).send({ message: "Forbidden" });

  const sql =
    "SELECT status, improving_comment FROM surveys WHERE surveyor_id = ?";
  db.query(sql, [req.user.id], (err, result) => {
    if (err) return res.status(500).send(err);
    nd(result[0] || { status: "Not Submitted" });
  });
});

// Fetch all surveys under supervisor
app.get("/api/supervisor-surveys", verifyToken, async (req, res) => {
  try {
    console.log("  Received Token:", req.headers.authorization); // Debugging

    if (!req.user || req.user.role !== "supervisor") {
      console.error(
        "🚫 Unauthorized access attempt by:",
        req.user?.role || "Unknown"
      );
      return res.status(403).json({ message: "Forbidden" });
    }

    const sql = `
      SELECT s.id, s.city_name, s.cleanliness, s.visiting_places, s.population, 
      s.road_infrastructure_quality, s.street_lighting_condition, s.local_issues_noticed,
      s.status
      FROM surveys s
      JOIN surveyors sur ON s.surveyor_id = sur.id
      WHERE sur.supervisor_id = ?
    `;

    //   Use async/await for proper error handling
    const [results] = await db.query(sql, [req.user.id]);

    if (!results.length) {
      console.log("ℹ️ No surveys found for supervisor ID:", req.user.id);
      return res.json({ message: "No surveys available" });
    }

    console.log("  Fetched Surveys:", results);
    res.json({ surveys: results }); //   Send fetched surveys
  } catch (err) {
    console.error("🔥 Error fetching surveys:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Approve Survey
app.post("/api/approve-survey", verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== "supervisor") {
      console.error(
        "🚫 Unauthorized approval attempt by:",
        req.user?.role || "Unknown"
      );
      return res.status(403).json({ message: "Forbidden" });
    }

    const { surveyId } = req.body;
    if (!surveyId) {
      return res.status(400).json({ message: "Survey ID is required" });
    }

    const sql = "UPDATE surveys SET status='Approved' WHERE id=?";
    const [result] = await db.query(sql, [surveyId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Survey not found" });
    }

    console.log("  Survey Approved:", surveyId);
    res.json({ message: "Survey approved successfully!" });
  } catch (err) {
    console.error("🔥 Error approving survey:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Return Survey with Improvement Comments
app.post("/api/return-survey", verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== "supervisor") {
      console.error(
        "🚫 Unauthorized return attempt by:",
        req.user?.role || "Unknown"
      );
      return res.status(403).json({ message: "Forbidden" });
    }

    const { surveyId, improvingComment } = req.body;
    if (!surveyId || !improvingComment) {
      return res
        .status(400)
        .json({ message: "Survey ID and improving comment are required" });
    }

    const sql =
      "UPDATE surveys SET status='Returned', improving_comment=? WHERE id=?";
    const [result] = await db.query(sql, [improvingComment, surveyId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Survey not found" });
    }

    console.log(
      "  Survey Returned with Comment:",
      surveyId,
      "-",
      improvingComment
    );
    res.json({ message: "Survey returned with comments!" });
  } catch (err) {
    console.error("🔥 Error returning survey:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Fetch all surveys for Admin
app.get("/api/admin-surveys", verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      console.error(
        "🚫 Unauthorized access attempt by:",
        req.user?.role || "Unknown"
      );
      return res.status(403).json({ message: "Forbidden" });
    }

    const sql = `
      SELECT id, city_name, cleanliness, visiting_places, population, road_infrastructure_quality, 
      street_lighting_condition, local_issues_noticed, 
      status, improving_comment
      FROM surveys
    `;

    const [results] = await db.query(sql);

    if (!results.length) {
      console.log("ℹ️ No surveys available for admin.");
      return res.json({ message: "No surveys available" });
    }

    console.log("  Fetched Surveys for Admin:", results);
    res.json(results);
  } catch (err) {
    console.error("🔥 Error fetching admin surveys:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Fetch Surveys for Surveyor
app.get("/api/surveyor-surveys", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "surveyor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const sql = `
  SELECT id, city_name, cleanliness, visiting_places, population, road_infrastructure_quality, street_lighting_condition, local_issues_noticed, status
  FROM surveys
  WHERE surveyor_id = ?
`;

    const [results] = await db.query(sql, [req.user.id]);

    if (!results.length) {
      return res.json([]);
    }

    res.json(results);
  } catch (err) {
    console.error("Error fetching surveys for surveyor:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Delete Survey by Surveyor
// DELETE route to delete a survey for surveyor
app.delete("/api/surveyor-surveys/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "surveyor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const surveyId = req.params.id;

    const [rows] = await db.query(
      "SELECT * FROM surveys WHERE id = ? AND surveyor_id = ?",
      [surveyId, req.user.id]
    );

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Survey not found or not authorized" });
    }

    await db.query("DELETE FROM surveys WHERE id = ?", [surveyId]);
    res.status(200).json({ message: "Survey deleted successfully" });
  } catch (err) {
    console.error("Error deleting survey:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Change Password API
app.post("/api/change-password", verifyToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;

  let table;
  if (userRole === "admin") table = "admins";
  else if (userRole === "supervisor") table = "supervisors";
  else if (userRole === "surveyor") table = "surveyors";
  else return res.status(400).send({ message: "Invalid user role" });

  // Get current password hash from database
  db.query(
    `SELECT password FROM ${table} WHERE id = ?`,
    [userId],
    async (err, results) => {
      if (err) return res.status(500).send(err);
      if (results.length === 0)
        return res.status(404).send({ message: "User not found" });

      const storedHash = results[0].password;
      const passwordMatch = await bcrypt.compare(oldPassword, storedHash);

      if (!passwordMatch)
        return res.status(400).send({ message: "Incorrect old password" });

      // Hash new password and update
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      db.query(
        `UPDATE ${table} SET password = ? WHERE id = ?`,
        [hashedPassword, userId],
        (err, result) => {
          if (err) return res.status(500).send(err);
          res.send({ message: "Password updated successfully!" });
        }
      );
    }
  );
});

app.listen(5000, () => {
  console.log("Server is running on port 5000");
});
