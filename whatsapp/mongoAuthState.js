import mongoose from "mongoose";
import { BufferJSON, initAuthCreds, proto } from "@whiskeysockets/baileys";

const authDocSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    data: { type: String, required: true },
  },
  { collection: "whatsapp_auth_state", versionKey: false }
);

const AuthStateDoc =
  mongoose.models.WhatsAppAuthState ||
  mongoose.model("WhatsAppAuthState", authDocSchema);

const writeData = async (id, value) => {
  const serialized = JSON.stringify(value, BufferJSON.replacer);
  await AuthStateDoc.findByIdAndUpdate(
    id,
    { _id: id, data: serialized },
    { upsert: true, new: true }
  );
};

const readData = async (id) => {
  const doc = await AuthStateDoc.findById(id).lean();
  if (!doc || !doc.data) return null;
  return JSON.parse(doc.data, BufferJSON.reviver);
};

const removeData = async (id) => {
  await AuthStateDoc.findByIdAndDelete(id);
};

export const hasSavedMongoSession = async () => {
  const exists = await AuthStateDoc.exists({ _id: "creds" });
  return Boolean(exists);
};

export const clearMongoAuthState = async () => {
  await AuthStateDoc.deleteMany({});
};

/**
 * MongoDB-backed auth state adapter for Baileys.
 * Persists credentials and Signal encryption keys in MongoDB so Render Free
 * restarts, sleeps, and redeploys never lose the scanned QR session.
 */
export const useMongoAuthState = async () => {
  const creds = (await readData("creds")) || initAuthCreds();

  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          if (!ids?.length) return {};
          const keys = ids.map((id) => `${type}-${id}`);
          const docs = await AuthStateDoc.find({ _id: { $in: keys } }).lean();
          const map = new Map();
          for (const d of docs) {
            if (d?.data) {
              map.set(d._id, JSON.parse(d.data, BufferJSON.reviver));
            }
          }
          const result = {};
          for (const id of ids) {
            let value = map.get(`${type}-${id}`) ?? null;
            if (type === "app-state-sync-key" && value) {
              value = proto.Message.AppStateSyncKeyData.fromObject(value);
            }
            result[id] = value;
          }
          return result;
        },
        set: async (data) => {
          const ops = [];
          for (const category of Object.keys(data)) {
            for (const id of Object.keys(data[category] || {})) {
              const value = data[category][id];
              const key = `${category}-${id}`;
              if (value) {
                ops.push({
                  updateOne: {
                    filter: { _id: key },
                    update: {
                      $set: {
                        _id: key,
                        data: JSON.stringify(value, BufferJSON.replacer),
                      },
                    },
                    upsert: true,
                  },
                });
              } else {
                ops.push({
                  deleteOne: { filter: { _id: key } },
                });
              }
            }
          }
          if (ops.length > 0) {
            await AuthStateDoc.bulkWrite(ops, { ordered: false });
          }
        },
      },
    },
    saveCreds: async () => {
      await writeData("creds", creds);
    },
  };
};
