import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["exceljs", "bcryptjs", "@prisma/client"],
  // Permite probar desde el teléfono por la red local en modo desarrollo.
  allowedDevOrigins: ["192.168.1.104", "192.168.*.*"],
};

export default nextConfig;
