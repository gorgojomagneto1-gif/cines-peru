import { Client, Account, Databases, ID, Query } from "appwrite";

const client = new Client()
  .setEndpoint("https://sfo.cloud.appwrite.io/v1")
  .setProject("693e2015001117dc3da7");

const account = new Account(client);
const databases = new Databases(client);

// Configuración de la base de datos para planes
const DATABASE_ID = "693ef903003b7fc4e111";
const PLANES_COLLECTION_ID = "planes_salida";

// Funciones helper para planes
async function crearPlan(planData) {
  try {
    const response = await databases.createDocument(
      DATABASE_ID,
      PLANES_COLLECTION_ID,
      ID.unique(),
      planData
    );
    return { ok: true, data: response };
  } catch (error) {
    console.error("Error creando plan:", error);
    return { ok: false, error: error.message };
  }
}

async function obtenerPlanes(userId) {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      PLANES_COLLECTION_ID,
      [
        Query.equal("userId", userId),
        Query.orderDesc("fechaPlan")
      ]
    );
    return { ok: true, data: response.documents };
  } catch (error) {
    console.error("Error obteniendo planes:", error);
    return { ok: false, error: error.message };
  }
}

async function eliminarPlan(planId) {
  try {
    await databases.deleteDocument(DATABASE_ID, PLANES_COLLECTION_ID, planId);
    return { ok: true };
  } catch (error) {
    console.error("Error eliminando plan:", error);
    return { ok: false, error: error.message };
  }
}

export { 
  client, 
  account, 
  databases, 
  crearPlan, 
  obtenerPlanes, 
  eliminarPlan,
  DATABASE_ID,
  PLANES_COLLECTION_ID,
  ID 
};
