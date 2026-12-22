import express from "express";
import { createOrder } from "./orders";
const app = express(); app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ ok: true });
});

app.post("/orders", (request, response) => {
  response.status(201).json(createOrder(request.body.items ?? []));
});

app.listen(5000, () => {
  console.log("API listening on 5000");
});
