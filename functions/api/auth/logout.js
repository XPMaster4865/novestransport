// GET /api/auth/logout
import { clearSessionCookie, redirect } from "../../../lib/session.js";

export const onRequestGet = () => redirect("/portal.html", [clearSessionCookie()]);
