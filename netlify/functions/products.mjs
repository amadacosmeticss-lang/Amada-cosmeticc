import { getStore } from "@netlify/blobs";

const STORE_NAME = "amada-store";
const PRODUCTS_KEY = "products";

const DEFAULT_PRODUCTS = [
  { id: 1, name: "Base de Maquillaje", price: 65000, emoji: "💄", category: "Maquillaje", desc: "Cobertura media-alta, acabado natural y duradero.", badge: "Nuevo" },
  { id: 2, name: "Labial Mate", price: 35000, emoji: "💋", category: "Maquillaje", desc: "Larga duración, no transfiere. 12 tonos disponibles." },
  { id: 3, name: "Sérum Vitamina C", price: 89000, emoji: "✨", category: "Skincare", desc: "Ilumina y unifica el tono de tu piel. Uso diario.", badge: "Top" },
  { id: 4, name: "Crema Hidratante", price: 55000, emoji: "🧴", category: "Skincare", desc: "Textura ligera, absorción rápida, hidratación 24h." },
  { id: 5, name: "Perfume Floral", price: 120000, emoji: "🌸", category: "Fragancias", desc: "Notas de rosa, jazmín y sándalo. 50ml.", badge: "Popular" },
  { id: 6, name: "Set Brochas", price: 78000, emoji: "🖌️", category: "Accesorios", desc: "Set de 8 brochas profesionales, pelo sintético suave." },
];

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

async function getProducts() {
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  const data = await store.get(PRODUCTS_KEY, { type: "json" });
  if (!data) {
    await store.setJSON(PRODUCTS_KEY, DEFAULT_PRODUCTS);
    return DEFAULT_PRODUCTS;
  }
  return data;
}

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  try {
    const store = getStore({ name: STORE_NAME, consistency: "strong" });

    if (req.method === "GET") {
      const products = await getProducts();
      return new Response(JSON.stringify(products), { headers });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const products = await getProducts();

      if (body.id && products.some((p) => p.id === body.id)) {
        const idx = products.findIndex((p) => p.id === body.id);
        products[idx] = { ...products[idx], ...body };
      } else {
        body.id = Date.now();
        products.push(body);
      }

      await store.setJSON(PRODUCTS_KEY, products);
      return new Response(JSON.stringify(products), { headers });
    }

    if (req.method === "DELETE") {
      const url = new URL(req.url);
      const id = parseInt(url.searchParams.get("id"));
      if (!id) {
        return new Response(JSON.stringify({ error: "ID requerido" }), { status: 400, headers });
      }
      let products = await getProducts();
      products = products.filter((p) => p.id !== id);
      await store.setJSON(PRODUCTS_KEY, products);
      return new Response(JSON.stringify(products), { headers });
    }

    return new Response(JSON.stringify({ error: "Método no soportado" }), { status: 405, headers });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers });
  }
};

export const config = { path: "/api/products" };
