// Local stand-in for Google Places API (New) + a few fictional business websites (manual screenshots only).
// Modeled on scripts/fixture-hunt.ts. Serves by Host header on port 80.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const DIR = path.dirname(new URL(import.meta.url).pathname);
const port = Number(process.env.PORT ?? 80);
const page = (title, body, { viewport = true } = {}) =>
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${title}</title>${viewport ? '<meta name="viewport" content="width=device-width">' : ""}</head><body>${body}</body></html>`;

const now = Date.now();
const daysAgo = (d) => new Date(now - d * 86400000).toISOString();

const B = [
  {
    id: "fx_alborada", name: "Café Alborada", host: "cafealborada-ruzafa.es", lat: 39.4625, lng: -0.3742, addr: "Carrer de Cuba 14, Ruzafa, 46006 València", rating: 4.5, count: 212, type: "cafe",
    html: page("Café Alborada · Ruzafa", `<h1>Café Alborada</h1><p>Desayunos y brunch de barrio en Ruzafa desde 2016.</p>
      <p>Nuestras tostadas se hacen con pan de masa madre y aceite de la Serra d'Espadà. Buscamos un obrador de confianza que nos sirva pan artesano cada mañana antes de las 7:30.</p>
      <p>Estamos contratando: camarero o camarera de barra para fines de semana.</p>
      <p>Propietaria: Lucía Ferrer</p><p>Escríbenos a hola@cafealborada-ruzafa.es</p>
      <p><a href="https://www.instagram.com/cafealborada">Instagram</a></p><footer>© 2026 Café Alborada</footer>`),
  },
  {
    id: "fx_brunchbmc", name: "Brunch Club Benimaclet", host: "brunchclubbenimaclet.es", lat: 39.4862, lng: -0.3591, addr: "Carrer de Murta 7, Benimaclet, 46020 València", rating: 4.8, count: 4, type: "brunch_restaurant",
    reviews: [5, 5, 4, 5].map((r, i) => ({ rating: r, text: { text: "Muy buen brunch, volveremos.", languageCode: "es" }, publishTime: daysAgo(10 + i * 12) })),
    html: page("Brunch Club Benimaclet", `<h1>Brunch Club Benimaclet</h1><p>Acabamos de abrir en Benimaclet: brunch todos los días de 9 a 16 h.</p>
      <p>Huevos benedict, tostadas de pan artesano y bollería del día.</p><p>Reservas: reservas@brunchclubbenimaclet.es</p>
      <p><a href="https://www.instagram.com/brunchclubbmc">Instagram</a></p><footer>© 2026 Brunch Club</footer>`),
  },
  {
    id: "fx_albufera", name: "Hotel Albufera Suites", host: "hotelalbuferasuites.es", lat: 39.4702, lng: -0.3768, addr: "Carrer de Sant Vicent Màrtir 51, 46002 València", rating: 4.2, count: 486, type: "hotel",
    html: page("Hotel Albufera Suites", `<h1>Hotel Albufera Suites</h1><p>28 habitaciones en el centro histórico de València.</p>
      <p>Desayuno buffet de 7 a 11 h con bollería y pan recién horneado, zumo natural y productos de la huerta.</p>
      <p>Director: Andrés Llorens</p><p>Contacto: recepcion@hotelalbuferasuites.es</p><footer>© 2019 Hotel Albufera Suites</footer>`),
  },
  {
    id: "fx_mercat", name: "Bar Mercat Colón", host: "barmercatcolon.es", lat: 39.4693, lng: -0.3693, addr: "Carrer de Jorge Juan 19, 46004 València", rating: 3.9, count: 158, type: "bar",
    reviews: [{ rating: 2, text: { text: "El café bien, pero el pan de los bocadillos estaba duro y era de ayer. Una pena para el precio.", languageCode: "es" }, publishTime: daysAgo(9) }, { rating: 4, text: { text: "Buen almuerzo.", languageCode: "es" }, publishTime: daysAgo(40) }],
    html: page("Bar Mercat Colón", `<h1>Bar Mercat Colón</h1><p>Almuerzos valencianos de toda la vida: bocadillos con pan del día, cacaos y cremaet.</p>
      <p>Abrimos de lunes a sábado de 7 a 17 h.</p><p><a href="https://www.facebook.com/barmercatcolon">Facebook</a></p><footer>© 2026</footer>`),
  },
  {
    id: "fx_tostaderia", name: "La Tostadería del Carmen", host: "latostaderiadelcarmen.es", lat: 39.4781, lng: -0.3806, addr: "Carrer de Dalt 22, El Carme, 46003 València", rating: 4.4, count: 97, type: "cafe",
    html: page("La Tostadería del Carmen", `<h1>La Tostadería del Carmen</h1><p>Tostadas dulces y saladas con pan de masa madre de fermentación lenta.</p>
      <p>Gerente: Marta Soler</p><p>info@latostaderiadelcarmen.es</p><footer>© 2021 La Tostadería</footer>`, { viewport: false }),
  },
  {
    id: "fx_lasnaves", name: "Cafetería Las Naves Express", host: "lasnavesexpress.es", lat: 39.4618, lng: -0.3466, addr: "Carrer de Joan Verdeguer 16, 46024 València", rating: 4.0, count: 61, type: "cafe",
    html: page("Las Naves Express", `<h1>Las Naves Express</h1><p>Franquicia de cafeterías con más de 40 locales. Desayunos con pan artesano.</p><footer>© 2026</footer>`),
  },
  {
    id: "fx_voramar", name: "Restaurante Vora Mar", host: "restaurantevoramar.es", lat: 39.4667, lng: -0.3239, addr: "Passeig de Neptú 30, 46011 València", rating: 4.6, count: 1290, type: "seafood_restaurant",
    html: page("Restaurante Vora Mar", `<h1>Restaurante Vora Mar</h1><p>Arroces y pescado de lonja frente a la playa de la Malva-rosa.</p><footer>© 2026</footer>`),
  },
  {
    id: "fx_santacat", name: "Granja Santa Caterina", host: "granjasantacaterina.es", lat: 39.4752, lng: -0.3771, addr: "Plaça de Santa Caterina 3, 46001 València", rating: 4.3, count: 734, type: "cafe",
    html: page("Granja Santa Caterina", `<h1>Granja Santa Caterina</h1><p>Horchata, chocolate y desayunos con pan artesano desde 1952.</p>
      <p>Encargado: Pablo Montesinos</p><p>granja@granjasantacaterina.es</p><p><a href="https://www.instagram.com/granjasantacaterina">Instagram</a></p><footer>© 2025 Granja Santa Caterina</footer>`),
  },
];

const IMG = { "/img/hogaza.jpg": "hogaza.jpg", "/img/croissant.jpg": "croissant.jpg", "/img/obrador.jpg": "obrador.jpg" };

function details(b) {
  return {
    id: b.id, displayName: { text: b.name, languageCode: "es" }, formattedAddress: b.addr,
    location: { latitude: b.lat, longitude: b.lng }, primaryType: b.type, businessStatus: "OPERATIONAL",
    googleMapsUri: `https://maps.google.com/?cid=${b.id}`, nationalPhoneNumber: "96" + String(Math.abs(hash(b.id)) % 10000000).padStart(7, "3"),
    internationalPhoneNumber: "+34 96" + String(Math.abs(hash(b.id)) % 10000000).padStart(7, "3"),
    websiteUri: `http://${b.host}/`,
    regularOpeningHours: { periods: [1, 2, 3, 4, 5, 6].map((day) => ({ open: { day, hour: 7, minute: 30 }, close: { day, hour: 17, minute: 0 } })), weekdayDescriptions: [] },
    rating: b.rating, userRatingCount: b.count, reviews: b.reviews ?? [],
  };
}
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; }
function send(res, status, body, type = "application/json") { res.writeHead(status, { "content-type": type }); res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body)); }

http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const host = (req.headers.host ?? "").split(":")[0];
    const url = new URL(req.url ?? "/", "http://x");
    const p = url.pathname;
    let body = {};
    try { body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch {}
    if (IMG[p]) return send(res, 200, fs.readFileSync(path.join(DIR, "img", IMG[p])), "image/jpeg");
    const site = B.find((b) => b.host === host);
    if (site) return p === "/" ? send(res, 200, site.html, "text/html; charset=utf-8") : send(res, 404, "not found", "text/plain");
    if (p === "/health") return send(res, 200, { ok: true });
    if (req.method === "POST" && p === "/v1/places:searchText") {
      if (body.pageSize === 1) return send(res, 200, { places: [{ location: { latitude: 39.4699, longitude: -0.3763 }, formattedAddress: "València, España", displayName: { text: "València" } }] });
      return send(res, 200, { places: B.map((b) => ({ id: b.id, displayName: { text: b.name }, formattedAddress: b.addr, location: { latitude: b.lat, longitude: b.lng }, businessStatus: "OPERATIONAL", primaryType: b.type, googleMapsUri: `https://maps.google.com/?cid=${b.id}` })) });
    }
    if (req.method === "POST" && p === "/v1/places:searchNearby") return send(res, 200, { places: [] });
    const m = p.match(/^\/v1\/places\/([^/]+)$/);
    if (req.method === "GET" && m) { const b = B.find((x) => x.id === decodeURIComponent(m[1])); return b ? send(res, 200, details(b)) : send(res, 404, { error: { message: "not found" } }); }
    return send(res, 404, "not found", "text/plain");
  });
}).listen(port, "0.0.0.0", () => console.log(`fixture on ${port}`));
