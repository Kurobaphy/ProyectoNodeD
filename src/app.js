import express from "express";
import cors from "cors";

const app = express();
const tareas = [];
let siguienteId = 1;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Hola mundo, desde mi servidor de express");
});

app.get("/tareas", (req, res) => {
    res.json(tareas);
});

app.post("/tareas", (req, res) => {
    const datos = req.body ?? {};
    const { titulo } = datos;

    if (typeof titulo !== "string" || !titulo.trim() || Object.keys(datos).length !== 1) {
        return res.status(400).json({ mensaje: "Envía solo un título válido" });
    }

    const tarea = { id: siguienteId, titulo: titulo.trim(), completada: false };
    siguienteId++;
    tareas.push(tarea);

    res.status(201).json(tarea);
});

app.param("id", (req, res, next, valor) => {
    const id = Number(valor);

    if (!/^\d+$/.test(valor) || !Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ mensaje: "El ID debe ser un entero positivo" });
    }

    const indice = tareas.findIndex((tarea) => tarea.id === id);

    if (indice === -1) {
        return res.status(404).json({ mensaje: "Tarea no encontrada" });
    }

    req.indiceTarea = indice;
    next();
});

app.get("/tareas/:id", (req, res) => {
    res.json(tareas[req.indiceTarea]);
});

app.put("/tareas/:id", (req, res) => {
    const datos = req.body ?? {};
    const { titulo, completada } = datos;
    const campos = Object.keys(datos);

    if (!campos.length || campos.some((campo) => campo !== "titulo" && campo !== "completada")) {
        return res.status(400).json({ mensaje: "Envía el título, el estado completada o ambos" });
    }

    if (titulo !== undefined && (typeof titulo !== "string" || !titulo.trim())) {
        return res.status(400).json({ mensaje: "El título debe ser texto y tener contenido" });
    }

    if (completada !== undefined && typeof completada !== "boolean") {
        return res.status(400).json({ mensaje: "Completada debe ser true o false" });
    }

    const tarea = tareas[req.indiceTarea];
    if (titulo !== undefined) tarea.titulo = titulo.trim();
    if (completada !== undefined) tarea.completada = completada;

    res.json(tarea);
});

app.delete("/tareas/:id", (req, res) => {
    tareas.splice(req.indiceTarea, 1);
    res.status(204).end();
});

app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ mensaje: "El cuerpo debe ser JSON válido" });
    }

    next(error);
});

export default app;
