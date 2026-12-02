import * as v from "valibot";

export default {
  server: {
    SESSION_SECRET: v.pipe(v.string(), v.minLength(32)),
    ADMIN_REGISTRATION: v.optional(
      v.pipe(v.union([v.string(), v.boolean()]), v.parseBoolean()),
      false,
    ),
    WEBAUTHN_RP_NAME: v.optional(v.pipe(v.string(), v.nonEmpty()), "Yokie"),
    WEBAUTHN_RP_ID: v.pipe(v.string(), v.nonEmpty()),
  },
  client: {
    VITE_APP_NAME: v.optional(v.pipe(v.string(), v.minLength(1)), "Yokie"),
    VITE_TIME_ZONE: v.optional(v.pipe(v.string(), v.nonEmpty()), "Asia/Singapore"),
  },
};
