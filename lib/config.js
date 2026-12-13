// Noves Transport – staff portal settings.
// IDs are not secret. In Discord: Settings → Advanced → turn on Developer Mode,
// then right-click the server / a role / a person → Copy ID.

// The Noves Discord server ID.
export const GUILD_ID = "1480297682248536316";

// Roles that can get into the staff portal: "role ID": "name shown on the site".
export const STAFF_ROLES = {
  "1480300855411474473": "Owner",
  "1480300902605783201": "Co-Owner",
  "1557418317981950063": "Admin",
  "1480301021275361424": "Mod",
  "1576710429026029780": "Staff Key",
  "1525516565297107086": "Livery Designer",
  "1525516685639942216": "Media",
  "1557108009354919958": "Server Helper",
  "1559272978485743767": "Route Maker",
  "1581422031780454511": "Website Builder",
};

// Discord user IDs that can always get in, whatever roles they have.
export const ALLOW_USERS = [
  // "123456789012345678",
];

// Roles that can also edit the website (routes, fleet, photos, About us) in the staff portal.
export const EDITOR_ROLES = [
  "1480300855411474473", // Owner
  "1480300902605783201", // Co-Owner
  "1581422031780454511", // Website Builder
];
