/** Opciones compartidas de exportación. WebGL necesita el backend ANGLE en Chromium. */
export function comun(o) {
  return { chromiumOptions: { gl: o.gl || "angle" }, ...(o.navegador ? { browserExecutable: String(o.navegador) } : {}) };
}
