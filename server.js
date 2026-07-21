import express from "express";
import cors from "cors";
import prisma from "./prisma.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
    res.json("Yes bro! Server is running");
});

const getUserId = (id) => Number(id);

const createUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const user = await prisma.user.create({
            data: { name, email, password },
        });
        res.status(201).json(user);
    } catch (error) {
        next(error);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    } catch (error) {
        next(error);
    }
};

app.post("/users", createUser);
app.get("/users", getAllUsers);

app.get("/users/:id", async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: getUserId(req.params.id) },
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(user);
    } catch (error) {
        next(error);
    }
});

app.patch("/users/:id", async (req, res, next) => {
    try {
        const id = getUserId(req.params.id);
        const existingUser = await prisma.user.findUnique({ where: { id } });

        if (!existingUser) {
            return res.status(404).json({ message: "User not found" });
        }

        const { name, email, password } = req.body;
        const user = await prisma.user.update({
            where: { id },
            data: { name, email, password },
        });
        res.json(user);
    } catch (error) {
        next(error);
    }
});

app.delete("/users/:id", async (req, res, next) => {
    try {
        const id = getUserId(req.params.id);
        const existingUser = await prisma.user.findUnique({ where: { id } });

        if (!existingUser) {
            return res.status(404).json({ message: "User not found" });
        }

        await prisma.user.delete({
            where: { id },
        });
        res.status(204).send();
    } catch (error) {
        next(error);
    }
});

// These aliases keep the routes you already started with working.
app.post("/addUser", createUser);
app.get("/allUsers", getAllUsers);

app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ message: "Database operation failed" });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
