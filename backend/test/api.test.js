// Tests sans MongoDB : les rares accès à la base sont simulés avec mock.method.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";
import { buildCarQuery } from "../src/car-query.js";
import { Car } from "../src/models/Car.js";
import { User } from "../src/models/User.js";
import { UPLOADS } from "../src/upload.js";

let server, base;
const userId = new mongoose.Types.ObjectId().toString();
const secret = process.env.JWT_SECRET || "tp1-development-secret";
const bearer = () => ({ Authorization: `Bearer ${jwt.sign({ sub: userId }, secret, { expiresIn: "5m" })}` });

const sample = {
  brand: "Citroën", model: "Saxo", yearStart: 1996, country: "France",
  category: "rally", power: 120, drivetrain: "FWD",
};

function carForm({ type = "image/jpeg", name = "photo.jpg", extra = {} } = {}) {
  const body = new FormData();
  for (const [key, value] of Object.entries({ ...sample, ...extra })) body.append(key, String(value));
  if (type) body.append("photo", new Blob(["octets"], { type }), name);
  return body;
}

test.before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => server.close());

test("health sans dépendre de MongoDB", async () => {
  const r = await fetch(base + "/api/health");
  assert.equal(r.status, 200);
  assert.equal((await r.json()).status, "ok");
});

test("401 sans JWT sur le catalogue et le garage", async () => {
  for (const url of ["/api/cars", "/api/favorites"]) {
    assert.equal((await fetch(base + url)).status, 401, url);
  }
});

test("401 avec un JWT signé par un autre secret", async () => {
  const forged = jwt.sign({ sub: "intrus" }, "mauvais-secret");
  const r = await fetch(base + "/api/cars", { headers: { Authorization: `Bearer ${forged}` } });
  assert.equal(r.status, 401);
});

test("403 sur les routes d'administration pour un simple utilisateur", async (t) => {
  t.mock.method(User, "findById", async () => ({ role: "user" }));
  const id = new mongoose.Types.ObjectId();
  for (const [method, url] of [
    ["GET", "/api/cars/pending"],
    ["PATCH", `/api/cars/${id}/status`],
    ["PUT", `/api/cars/${id}`],
    ["DELETE", `/api/cars/${id}`],
  ]) {
    const r = await fetch(base + url, { method, headers: bearer() });
    assert.equal(r.status, 403, `${method} ${url}`);
  }
});

test("400 pour une proposition sans photo", async () => {
  const r = await fetch(base + "/api/cars", { method: "POST", headers: bearer(), body: carForm({ type: null }) });
  assert.equal(r.status, 400);
  assert.equal((await r.json()).message, "Une photo est requise");
});

test("400 pour un fichier qui n'est pas une image", async () => {
  const body = carForm({ type: "text/html", name: "page.html" });
  const r = await fetch(base + "/api/cars", { method: "POST", headers: bearer(), body });
  assert.equal(r.status, 400);
});

test("une proposition reste « pending » et le nom du fichier ne choisit pas son extension", async (t) => {
  let saved;
  t.mock.method(User, "findById", async () => ({ role: "user" }));
  t.mock.method(Car, "create", async (data) => {
    saved = data;
    return { id: "1", status: data.status, toPublic: () => ({ status: data.status }) };
  });
  // Un client malveillant tente de s'auto-valider et d'envoyer un « .html ».
  const body = carForm({ name: "piege.html", extra: { status: "approved", ownerId: "autre" } });
  const r = await fetch(base + "/api/cars", { method: "POST", headers: bearer(), body });
  t.after(() => fs.rmSync(path.join(UPLOADS, saved.photoFile), { force: true }));

  assert.equal(r.status, 201);
  assert.equal(saved.status, "pending");
  assert.equal(saved.ownerId, userId);
  assert.match(saved.photoFile, /^[0-9a-f-]{36}\.jpg$/);
});

test("la recherche ne renvoie que les voitures publiées et borne la pagination", () => {
  const { filter, page, limit, sort } = buildCarQuery({ page: "-3", limit: "9999", sort: "constructor" });
  assert.deepEqual(filter, { status: "approved" });
  assert.equal(page, 1);
  assert.equal(limit, 48);
  assert.deepEqual(sort, { brand: 1, model: 1, _id: 1 });
});

test("la recherche ignore accents et majuscules et échappe les caractères regex", () => {
  const { filter } = buildCarQuery({ q: "CITROËN (a+" });
  assert.deepEqual(filter.$and, [
    { searchText: { $regex: "citroen" } },
    { searchText: { $regex: "\\(a\\+" } },
  ]);
});

test("les filtres refusent les valeurs hors liste ou non textuelles", () => {
  const { filter } = buildCarQuery({ category: "camion", brand: ["a", "b"], powerMin: "abc", status: "pending" });
  assert.deepEqual(filter, { status: "approved" });
});

test("filtres puissance et années", () => {
  const { filter } = buildCarQuery({ powerMin: "200", powerMax: "300", yearMin: "1995", yearMax: "1999" });
  assert.deepEqual(filter.power, { $gte: 200, $lte: 300 });
  assert.deepEqual(filter.yearStart, { $lte: 1999 });
  assert.equal(filter.$or.length, 2);
});

test("le modèle prépare le texte de recherche et ne l'expose pas", async () => {
  const car = new Car({ ...sample, photoFile: "x.jpg" });
  await car.validate();
  assert.equal(car.searchText, "citroen saxo");
  const json = car.toPublic();
  assert.equal(json.photoUrl, "/api/media/x.jpg");
  assert.equal(json.searchText, undefined);
  assert.equal(json.photoFile, undefined);
  assert.equal(json.status, "pending");
});

test("le jeu de départ respecte le schéma et crédite chaque photo", async () => {
  const cars = JSON.parse(fs.readFileSync(new URL("../src/seed/cars.json", import.meta.url)));
  assert.equal(cars.length, 40);
  for (const { file, ...data } of cars) {
    await new Car(data).validate();
    assert.ok(data.photoUrl && data.photoCredit && data.photoLicense && data.photoSource, data.model);
  }
});
