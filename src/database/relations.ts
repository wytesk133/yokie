import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  userCredentials: {
    user: r.one.users({
      from: r.userCredentials.userId,
      to: r.users.uuid,
    }),
  },
  users: {
    credentials: r.many.userCredentials(),
  },
}));
