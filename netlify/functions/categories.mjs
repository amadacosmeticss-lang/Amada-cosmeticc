import { getStore } from "@netlify/blobs";

const STORE_NAME = "amada-store";
const CATEGORIES_KEY = "categories";

const DEFAULT_CATEGORIES = ["Maquillaje", "Skincare", "Fragancias", "Accesorios"];

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

async function getCategories() {
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  const data = await store.get(CATEGORIES_KEY, { type: "json" });
  if (!data) {
    await store.setJSON(CATEGORIES_KEY, DEFAULT_CATEGORIES);
    return DEFAULT_CATEGORIES;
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
      const categories = await getCategories();
      return new Response(JSON.stringify(categories), { headers });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const name = body.name?.trim();
      if (!name) {
        return new Response(JSON.stringify({ error: "Nombre requerido" }), { status: 400, headers });
      }
      const categories = await getCategories();
      if (categories.includes(name)) {
        return new Response(JSON.stringify({ error: "Categoría ya existe" }), { status: 400, headers });
      }
      categories.push(name);
      await store.setJSON(CATEGORIES_KEY, categories);
      return new Response(JSON.stringify(categories), { headers });
    }

    if (req.method === "DELETE") {
      const url = new URL(req.url);
      const name = url.searchParams.get("name");
      if (!name) {
        return new Response(JSON.stringify({ error: "Nombre requerido" }), { status: 400, headers });
      }
      let categories = await getCategories();
      categories = categories.filter((c) => c !== name);
      await store.setJSON(CATEGORIES_KEY, categories);
      return new Response(JSON.stringify(categories), { headers });
    }

    return new Response(JSON.stringify({ error: "Método no soportado" }), { status: 405, headers });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers });
  }
};

export const config = { path: "/api/categories" };
