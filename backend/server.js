const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

const PORT = process.env.PORT || 3000;

// =========================
// MIDDLEWARE
// =========================

app.use(cors());
app.use(express.json());

// =========================
// CONEXIÓN A POSTGRESQL
// =========================

const pool = new Pool({

    connectionString: process.env.DATABASE_URL,

    ssl: process.env.DATABASE_URL
        ? { rejectUnauthorized: false }
        : false

});

// =========================
// COMPROBAR CONEXIÓN
// =========================

pool.query("SELECT NOW()", (error) => {

    if (error) {

        console.error(
            "Error conectando a PostgreSQL:",
            error.message
        );

    } else {

        console.log(
            "PostgreSQL conectado correctamente"
        );

    }

});

// =========================
// OBTENER TAREAS
// =========================

app.get("/api/tasks", async (req, res) => {

    try {

        const result = await pool.query(
            `
            SELECT
                id,
                text,
                completed,
                created_at AS "createdAt"
            FROM tasks
            ORDER BY id DESC
            `
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Error obteniendo las tareas"
        });

    }

});

// =========================
// CREAR TAREA
// =========================

app.post("/api/tasks", async (req, res) => {

    try {

        const { text } = req.body;

        if (!text || text.trim() === "") {

            return res.status(400).json({
                error: "El texto de la tarea es obligatorio"
            });

        }

        const result = await pool.query(
            `
            INSERT INTO tasks (text)
            VALUES ($1)
            RETURNING
                id,
                text,
                completed,
                created_at AS "createdAt"
            `,
            [text.trim()]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Error creando la tarea"
        });

    }

});

// =========================
// COMPLETAR / DESCOMPLETAR
// =========================

app.patch("/api/tasks/:id", async (req, res) => {

    try {

        const { id } = req.params;
        const { completed } = req.body;

        const result = await pool.query(
            `
            UPDATE tasks
            SET completed = $1
            WHERE id = $2
            RETURNING
                id,
                text,
                completed,
                created_at AS "createdAt"
            `,
            [completed, id]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                error: "Tarea no encontrada"
            });

        }

        res.json(result.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Error actualizando la tarea"
        });

    }

});

// =========================
// ELIMINAR TAREA
// =========================

app.delete("/api/tasks/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(
            `
            DELETE FROM tasks
            WHERE id = $1
            RETURNING id
            `,
            [id]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                error: "Tarea no encontrada"
            });

        }

        res.json({
            message: "Tarea eliminada correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Error eliminando la tarea"
        });

    }

});

// =========================
// INICIAR SERVIDOR
// =========================

app.listen(PORT, () => {

    console.log(
        `Servidor ejecutándose en http://localhost:${PORT}`
    );

});