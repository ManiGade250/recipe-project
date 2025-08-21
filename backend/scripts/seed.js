const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./recipes.db");
const data = JSON.parse(fs.readFileSync("recipes.json", "utf-8"));

db.serialize(() => {
  db.run(fs.readFileSync("schema.sql", "utf-8"));

  const stmt = db.prepare(
    `INSERT INTO recipes 
    (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  data.forEach(recipe => {
    const rating = isNaN(recipe.rating) ? null : recipe.rating;
    const prep_time = isNaN(recipe.prep_time) ? null : recipe.prep_time;
    const cook_time = isNaN(recipe.cook_time) ? null : recipe.cook_time;
    const total_time = isNaN(recipe.total_time) ? null : recipe.total_time;

    stmt.run(
      recipe.cuisine,
      recipe.title,
      rating,
      prep_time,
      cook_time,
      total_time,
      recipe.description,
      JSON.stringify(recipe.nutrients),
      recipe.serves
    );
  });

  stmt.finalize();
  console.log("✅ Data seeded into SQLite");
});

db.close();
