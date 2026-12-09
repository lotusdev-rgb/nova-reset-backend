import nodemailer from "nodemailer";

function text(value, limit = 1000) {
    return typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, limit) : "";
}

function safeList(value, limit = 20, itemLimit = 300) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, limit).map(item => text(item, itemLimit)).filter(Boolean).map(escapeHtml);
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export default async function handler(req, res) {
    const origin = req.headers.origin;
    const host = req.headers.host;
    const allowedOrigin = text(process.env.ALLOWED_ORIGIN, 300).replace(/\/$/, "");
    let sameOrigin = false;

    if (origin && host) {
        try {
            sameOrigin = new URL(origin).host === host;
        } catch {
            return res.status(403).json({ success: false, message: "Solicitud no permitida." });
        }
    }

    const explicitlyAllowed = Boolean(origin && allowedOrigin && origin.replace(/\/$/, "") === allowedOrigin);
    if (origin && !sameOrigin && !explicitlyAllowed) {
        return res.status(403).json({ success: false, message: "Solicitud no permitida." });
    }

    if (origin && (sameOrigin || explicitlyAllowed)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") return res.status(204).end();
    if (req.method !== "POST") {
        return res.status(405).json({ success: false, message: "Método no permitido." });
    }

    try {
        const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
        if (Buffer.byteLength(JSON.stringify(body), "utf8") > 24000) {
            return res.status(413).json({ success: false, message: "El reporte excede el tamaño permitido." });
        }
        if (text(body.website, 200)) {
            return res.status(200).json({ success: true, message: "Correo enviado con éxito." });
        }

        const email = text(body.email, 254);
        if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) {
            return res.status(400).json({ success: false, message: "Dirección de correo no válida." });
        }

        const sourceUserData = body.userData && typeof body.userData === "object" ? body.userData : {};
        const sourceReportData = body.reportData && typeof body.reportData === "object" ? body.reportData : {};
        const userData = {
            passion: escapeHtml(text(sourceUserData.passion, 1200)),
            mission: escapeHtml(text(sourceUserData.mission, 1200)),
            softSkills: safeList(sourceUserData.softSkills, 20, 160),
            hardSkills: safeList(sourceUserData.hardSkills, 40, 160),
            otherSkills: escapeHtml(text(sourceUserData.otherSkills, 300))
        };
        const reportData = {
            roles: Array.isArray(sourceReportData.roles) ? sourceReportData.roles.slice(0, 4).map(role => ({
                title: escapeHtml(text(role && role.title, 160)),
                desc: escapeHtml(text(role && (role.desc || role.description), 500))
            })) : [],
            marketMatch: escapeHtml(text(sourceReportData.marketMatch, 1200)),
            tasks: safeList(sourceReportData.tasks, 5, 500),
            keywords: safeList(sourceReportData.keywords, 12, 120),
            strategy: safeList(sourceReportData.strategy, 5, 500)
        };

        const mailUser = text(process.env.EMAIL_USER, 254);
        const mailPass = process.env.EMAIL_PASS;
        if (!mailUser || !mailPass) {
            return res.status(503).json({ success: false, message: "El servicio de correo no está configurado." });
        }

        // Configuración de Gmail
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: mailUser,
                pass: mailPass
            }
        });

        // Contenido del correo
        const mailOptions = {
            from: `"Nova Reset Studio" <${mailUser}>`,
            to: email,
            subject: 'Tu Reporte Ikigai & Plan de Carrera • Nova Reset Studio',

            html: `
    <div style="
        font-family: Arial, Helvetica, sans-serif;
        background-color: #0b0f19;
        color: #f8fafc;
        padding: 30px;
        max-width: 700px;
        margin: 0 auto;
        border-radius: 16px;
        border: 1px solid #00d2c4;
    ">

        <!-- CABECERA -->
        <div style="text-align:center; margin-bottom:30px;">
            <h1 style="
                color:#00d2c4;
                margin:0 0 8px 0;
                font-size:26px;
            ">
                NOVA RESET STUDIO
            </h1>

            <p style="
                color:#94a3b8;
                margin:0;
                font-size:13px;
            ">
                Tu Matriz Ikigai & Perfil Profesional
            </p>

            <p style="
                color:#64748b;
                margin-top:6px;
                font-size:11px;
            ">
                Reporte generado por Nova Reset Studio • Arly Dev
            </p>
        </div>

        <!-- TU IKIGAI -->
        <div style="
            background:#0f172a;
            border:1px solid #1e293b;
            border-radius:12px;
            padding:20px;
            margin-bottom:18px;
        ">
            <h2 style="
                color:#00d2c4;
                font-size:16px;
                margin-top:0;
            ">
                TU MATRIZ IKIGAI
            </h2>

            <p style="font-size:13px; line-height:1.6;">
                <strong style="color:#ffffff;">Lo que amas:</strong><br>
                ${userData?.passion || 'N/A'}
            </p>

            <p style="font-size:13px; line-height:1.6;">
                <strong style="color:#ffffff;">Tu misión / impacto:</strong><br>
                ${userData?.mission || 'N/A'}
            </p>
        </div>

        <!-- EN QUÉ DESTACAS -->
        <div style="
            background:#0f172a;
            border:1px solid #1e293b;
            border-radius:12px;
            padding:20px;
            margin-bottom:18px;
        ">
            <h2 style="
                color:#00d2c4;
                font-size:16px;
                margin-top:0;
            ">
                EN QUÉ DESTACAS
            </h2>

            <p style="
                color:#cbd5e1;
                font-size:13px;
                line-height:1.6;
            ">
                Tu perfil combina fortalezas personales como
                <strong style="color:#ffffff;">
                    ${userData?.softSkills?.slice(0, 3).join(', ') || 'habilidades interpersonales'}
                </strong>
                con conocimientos técnicos en
                <strong style="color:#ffffff;">
                    ${userData?.hardSkills?.slice(0, 3).join(', ') || 'áreas multidisciplinares'}.
                </strong>
            </p>

            <p style="font-size:12px; color:#94a3b8;">
                <strong>Habilidades blandas:</strong>
                ${userData?.softSkills?.join(', ') || 'N/A'}
            </p>

            <p style="font-size:12px; color:#94a3b8;">
                <strong>Habilidades técnicas:</strong>
                ${userData?.hardSkills?.join(', ') || 'N/A'}
            </p>

            ${
                userData?.otherSkills
                ? `
                    <p style="font-size:12px; color:#94a3b8;">
                        <strong>Otras habilidades:</strong>
                        ${userData.otherSkills}
                    </p>
                `
                : ''
            }
        </div>

        <!-- ROLES -->
        <div style="
            background:#0f172a;
            border:1px solid #1e293b;
            border-radius:12px;
            padding:20px;
            margin-bottom:18px;
        ">
            <h2 style="
                color:#00d2c4;
                font-size:16px;
                margin-top:0;
            ">
                ROLES PROFESIONALES SUGERIDOS
            </h2>

            ${
                reportData?.roles?.length
                    ? reportData.roles.map((role, index) => `
                        <div style="
                            background:#020617;
                            padding:14px;
                            border-radius:10px;
                            border:1px solid #1e293b;
                            margin-bottom:10px;
                        ">
                            <div style="
                                color:#00d2c4;
                                font-size:12px;
                                font-weight:bold;
                            ">
                                #${index + 1}
                            </div>

                            <div style="
                                color:#ffffff;
                                font-size:14px;
                                font-weight:bold;
                                margin:4px 0;
                            ">
                                ${role.title}
                            </div>

                            <div style="
                                color:#94a3b8;
                                font-size:12px;
                                line-height:1.5;
                            ">
                                ${role.desc}
                            </div>
                        </div>
                    `).join('')
                    : '<p style="color:#94a3b8;">No se generaron roles específicos.</p>'
            }
        </div>

        <!-- ADECUACIÓN AL MERCADO -->
        <div style="
            background:#0f172a;
            border:1px solid #1e293b;
            border-radius:12px;
            padding:20px;
            margin-bottom:18px;
        ">
            <h2 style="
                color:#00d2c4;
                font-size:16px;
                margin-top:0;
            ">
                ANÁLISIS DE ADECUACIÓN AL MERCADO
            </h2>

            <p style="
                color:#cbd5e1;
                font-size:13px;
                line-height:1.7;
                white-space:pre-line;
            ">
                ${reportData?.marketMatch || 'No disponible.'}
            </p>
        </div>

        <!-- TAREAS -->
        <div style="
            background:#0f172a;
            border:1px solid #1e293b;
            border-radius:12px;
            padding:20px;
            margin-bottom:18px;
        ">
            <h2 style="
                color:#00d2c4;
                font-size:16px;
                margin-top:0;
            ">
                TAREAS CLAVE EN TU DÍA A DÍA
            </h2>

            ${
                reportData?.tasks?.length
                    ? reportData.tasks.map(task => `
                        <div style="
                            margin-bottom:8px;
                            color:#cbd5e1;
                            font-size:13px;
                            line-height:1.5;
                        ">
                            <span style="color:#00d2c4; font-weight:bold;">✓</span>
                            ${task}
                        </div>
                    `).join('')
                    : '<p style="color:#94a3b8;">No disponible.</p>'
            }
        </div>

        <!-- KEYWORDS -->
        <div style="
            background:#0f172a;
            border:1px solid #1e293b;
            border-radius:12px;
            padding:20px;
            margin-bottom:18px;
        ">
            <h2 style="
                color:#00d2c4;
                font-size:16px;
                margin-top:0;
            ">
                PALABRAS CLAVE PARA TU BÚSQUEDA
            </h2>

            <p style="
                color:#cbd5e1;
                font-size:13px;
                line-height:1.7;
            ">
                ${
                    reportData?.keywords?.length
                        ? reportData.keywords.join(' • ')
                        : 'No disponible.'
                }
            </p>
        </div>

        <!-- ESTRATEGIA -->
        <div style="
            background:#0f172a;
            border:1px solid #00d2c4;
            border-radius:12px;
            padding:20px;
            margin-bottom:25px;
        ">
            <h2 style="
                color:#00d2c4;
                font-size:16px;
                margin-top:0;
            ">
                ESTRATEGIA DE POSICIONAMIENTO
            </h2>

            ${
                reportData?.strategy?.length
                    ? reportData.strategy.map((item, index) => `
                        <p style="
                            color:#cbd5e1;
                            font-size:13px;
                            line-height:1.6;
                        ">
                            <strong style="color:#ffffff;">
                                ${index + 1}.
                            </strong>
                            ${item}
                        </p>
                    `).join('')
                    : '<p style="color:#94a3b8;">No disponible.</p>'
            }
        </div>

        <!-- CIERRE -->
        <div style="
            text-align:center;
            border-top:1px solid #1e293b;
            padding-top:20px;
        ">
            <p style="
                color:#ffffff;
                font-size:13px;
                font-weight:bold;
                margin-bottom:6px;
            ">
                Tu conocimiento tiene valor cuando sabes dónde dirigirlo.
            </p>

            <p style="
                color:#94a3b8;
                font-size:11px;
                line-height:1.5;
            ">
                Usa este reporte como punto de partida para desarrollar tu ruta profesional,
                fortalecer tus habilidades y construir un posicionamiento coherente con tu perfil.
            </p>

            <p style="
                color:#64748b;
                font-size:10px;
                margin-top:22px;
            ">
                © 2026 Nova Reset Studio • Arlene Capellán (Arly Dev). Todos los derechos reservados.
            </p>
        </div>

    </div>
  `
        };

        await transporter.sendMail(mailOptions);

        return res.status(200).json({
            success: true,
            message: 'Reporte enviado.'
        });

    } catch (error) {

        console.error('NOVA email send failed:', error && error.code ? error.code : 'unknown');

        return res.status(500).json({
            success: false,
            message: 'Fallo interno al enviar el correo.'
        });
    }
}
