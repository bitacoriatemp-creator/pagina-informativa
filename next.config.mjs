// La app (cuenta, pago, producto). Misma variable que src/lib/appUrl.ts; aquí
// se lee en build porque los redirects se resuelven en el servidor.
const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://app.bitacoria.com").replace(/\/$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Única página activa: la landing, servida en la raíz (bitacoria.com).
    images: {
        unoptimized: true,
    },
    async redirects() {
        return [
            // /registro es una página real (la hoja de contacto), así que aquí
            // no lleva redirect. Lo que sí sigue vivo es el enlace antiguo
            // ?registro=1, que abría el modal de alta: desde el 2026-12-30 va a
            // /empezar, que es por donde ahora se empieza.
            { source: "/", has: [{ type: "query", key: "registro" }], destination: "/empezar", permanent: false },
            // /esia dado de baja (la conferencia ya pasó) → manda a la landing.
            { source: "/esia", destination: "/", permanent: false },
            { source: "/esia/:path*", destination: "/", permanent: false },
            // /plataforma ya no existe (la landing está en raíz) → a la landing.
            { source: "/plataforma", destination: "/", permanent: false },
            { source: "/plataforma/:path*", destination: "/", permanent: false },
            // /planes es la página propia de precios; /pricing, su alias en inglés (308).
            { source: "/pricing", destination: "/planes", permanent: true },
            // JC 2026-11-30: el problema y el mundo viven ahora en la página única
            // /como-funciona, cada uno en su parte (308: se mudaron para siempre).
            { source: "/el-problema", destination: "/como-funciona#el-problema", permanent: true },
            { source: "/alcance-global", destination: "/como-funciona#donde-trabajamos", permanent: true },
            // Cuenta y producto viven en la app: el sitio solo vende y enlaza (307).
            { source: "/login", destination: `${APP_URL}/auth`, permanent: false },
            { source: "/app", destination: APP_URL, permanent: false },
            // El /dashboard de este repo es una maqueta con datos de prueba que
            // respondía 200 en producción. Redirigir mata la maqueta sin romper
            // enlaces guardados; borrar ese código queda para un PR posterior.
            { source: "/dashboard/:path*", destination: `${APP_URL}/dashboard/:path*`, permanent: false },
        ];
    },
};

export default nextConfig;
