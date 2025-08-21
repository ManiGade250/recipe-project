const express = require("express");
const router = express.Router();
const db = require("../db");

// GET /api/recipes?page=1&limit=10
router.get("/", (req, res) => {
  let { page = 1, limit = 10 } = req.query;
  page = parseInt(page);
  limit = parseInt(limit);
  const offset = (page - 1) * limit;

  db.get("SELECT COUNT(*) as count FROM recipes", (err, row) => {
    if (err) return res.status(500).json({ error: err.message });

    db.all(
      `SELECT * FROM recipes ORDER BY rating DESC LIMIT ? OFFSET ?`,
      [limit, offset],
      (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        res.json({
          page,
          limit,
          total: row.count,
          data: rows.map(r => ({
            ...r,
            nutrients: JSON.parse(r.nutrients)
          }))
        });
      }
    );
  });
});

// GET /api/recipes/search
router.get("/search", (req, res) => {
  let conditions = [];
  let values = [];

  if (req.query.title) {
    conditions.push(`title LIKE ?`);
    values.push(`%${req.query.title}%`);
  }
  if (req.query.cuisine) {
    conditions.push(`cuisine LIKE ?`);
    values.push(`%${req.query.cuisine}%`);
  }
  if (req.query.rating) {
    const match = req.query.rating.match(/(>=|<=|=|>|<)(\d+(\.\d+)?)/);
    if (match) {
      conditions.push(`rating ${match[1]} ?`);
      values.push(parseFloat(match[2]));
    }
  }
  if (req.query.total_time) {
    const match = req.query.total_time.match(/(>=|<=|=|>|<)(\d+)/);
    if (match) {
      conditions.push(`total_time ${match[1]} ?`);
      values.push(parseInt(match[2]));
    }
  }
  if (req.query.calories) {
    const match = req.query.calories.match(/(>=|<=|=|>|<)(\d+)/);
    if (match) {
      conditions.push(`CAST(REPLACE(json_extract(nutrients, '$.calories'), ' kcal', '') AS INTEGER) ${match[1]} ?`);
      values.push(parseInt(match[2]));
    }
  }

  const query = `
    SELECT * FROM recipes
    ${conditions.length ? "WHERE " + conditions.join(" AND ") : ""}
    ORDER BY rating DESC
  `;

  db.all(query, values, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows.map(r => ({ ...r, nutrients: JSON.parse(r.nutrients) })) });
  });
});

module.exports = router;
