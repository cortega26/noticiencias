<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="3.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html xmlns="http://www.w3.org/1999/xhtml" lang="es">
      <head>
        <title><xsl:value-of select="/rss/channel/title"/> — Fuente RSS</title>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <style type="text/css">
          body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #1f2937; background: #fafaf9; max-width: 46rem; margin: 0 auto; padding: 2rem 1.25rem; line-height: 1.6; }
          .banner { background: #ffffff; border: 1px solid #e5e7eb; border-left: 4px solid #0f766e; border-radius: 0.5rem; padding: 1.25rem 1.5rem; margin-bottom: 2rem; }
          .banner h1 { margin: 0 0 0.5rem; font-size: 1.5rem; color: #111827; }
          .banner p { margin: 0.35rem 0; font-size: 0.95rem; color: #4b5563; }
          .feed-url { display: inline-block; margin-top: 0.5rem; padding: 0.35rem 0.65rem; background: #f3f4f6; border-radius: 0.375rem; font-family: ui-monospace, monospace; font-size: 0.85rem; color: #0f766e; word-break: break-all; }
          .actions { margin-top: 0.75rem; font-size: 0.9rem; }
          .actions a { color: #0f766e; font-weight: 600; text-decoration: underline; margin-right: 1rem; }
          h2 { font-size: 1.15rem; margin: 1.5rem 0 1rem; color: #111827; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.5rem; }
          article { padding: 1rem 0; border-bottom: 1px solid #e5e7eb; }
          article h3 { margin: 0 0 0.35rem; font-size: 1.05rem; }
          article h3 a { color: #111827; text-decoration: none; }
          article h3 a:hover { color: #0f766e; text-decoration: underline; }
          .meta { font-size: 0.8rem; color: #6b7280; margin-bottom: 0.35rem; }
          article p { margin: 0; font-size: 0.92rem; color: #374151; }
        </style>
      </head>
      <body>
        <div class="banner">
          <h1><xsl:value-of select="/rss/channel/title"/> — Fuente RSS</h1>
          <p><strong>Esto es un canal RSS</strong> para seguir Noticiencias sin algoritmos ni cuentas. Copia la dirección de esta página y pégala en tu lector favorito (Feedly, Inoreader, NetNewsWire, Reeder o Thunderbird).</p>
          <div class="feed-url"><xsl:value-of select="/rss/channel/link"/>rss.xml</div>
          <div class="actions">
            <a href="/">Volver a Noticiencias</a>
            <a href="/newsletter/">Cómo seguirnos</a>
            <a href="/series/">Ver series</a>
          </div>
        </div>
        <h2>Últimas publicaciones</h2>
        <xsl:for-each select="/rss/channel/item">
          <article>
            <h3><a href="{link}"><xsl:value-of select="title"/></a></h3>
            <div class="meta"><xsl:value-of select="pubDate"/></div>
            <p><xsl:value-of select="description"/></p>
          </article>
        </xsl:for-each>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
