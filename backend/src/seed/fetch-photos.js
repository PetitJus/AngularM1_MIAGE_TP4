// Outil ponctuel : complète cars.json avec l'adresse, l'auteur et la licence de chaque photo
// Wikimedia Commons désignée par le champ "file". Relancer après un ajout :
//   node src/seed/fetch-photos.js
import fs from "node:fs/promises";

const FILE = new URL("./cars.json", import.meta.url);
const cars = JSON.parse(await fs.readFile(FILE, "utf8"));
const missing = cars.filter((car) => car.file && !car.photoUrl);

const strip = (html = "") => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 200);

// L'API accepte 50 titres par requête : une seule suffit et ménage la limite de débit.
for (let start = 0; start < missing.length; start += 50) {
  const batch = missing.slice(start, start + 50);
  const response = await fetch("https://commons.wikimedia.org/w/api.php", {
    method: "POST",
    headers: { "User-Agent": "car-catalog-seed/1.0" },
    body: new URLSearchParams({
      action: "query", format: "json", formatversion: "2", prop: "imageinfo",
      iiprop: "url|extmetadata", iiurlwidth: "960", titles: batch.map((car) => `File:${car.file}`).join("|"),
    }),
  });
  if (!response.ok) throw new Error(`Wikimedia Commons a répondu ${response.status} : réessayer plus tard`);
  const { query } = await response.json();
  const renamed = new Map((query.normalized ?? []).map((entry) => [entry.from, entry.to]));
  const pages = new Map(query.pages.map((page) => [page.title, page.imageinfo?.[0]]));

  for (const car of batch) {
    const title = `File:${car.file}`;
    const info = pages.get(renamed.get(title) ?? title);
    if (!info) {
      console.warn(`Absent de Commons : ${car.file}`);
      continue;
    }
    car.photoUrl = info.thumburl.split("?")[0];
    car.photoCredit = strip(info.extmetadata.Artist?.value) || "Auteur inconnu";
    car.photoLicense = strip(info.extmetadata.LicenseShortName?.value);
    car.photoSource = info.descriptionurl;
    console.log(`${car.brand} ${car.model} -> ${car.file} [${car.photoLicense}]`);
  }
}

await fs.writeFile(FILE, JSON.stringify(cars, null, 2) + "\n");
