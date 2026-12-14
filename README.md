# Aprende Teología

[Escuela bíblica en línea de la pastora Paola Fraire](https://www.aprendeteologia.com/).

El sitio se publica desde la raíz de la rama `main`. Usa HTML, CSS y JavaScript sin dependencias de compilación. Para revisar la página en tu equipo, ejecuta `python3 -m http.server 8080 --bind 127.0.0.1` desde esta carpeta y abre [la vista local](http://127.0.0.1:8080/).

## Contenido

- En `index.html` están el plan de estudios, las 24 materias, los requisitos, los enlaces de la escuela y los datos estructurados. Al cambiar el programa, actualiza también el bloque JSON-LD y el resumen de `llms.txt`.
- `main.js` controla la navegación, las pestañas por año, las animaciones y el reproductor. La primera clase se carga desde YouTube cuando el visitante la solicita.
- Las solicitudes de inscripción, beca y patrocinio abren el correo del visitante. El sitio no procesa pagos ni registra automáticamente a los estudiantes.
- `styles.css` usa Jost en tres pesos. Consulta [los créditos](CREDITS.md) para conocer las fuentes de las imágenes y la licencia de la tipografía.

## Antes de publicar

Revisa los anchos de teléfono, tableta y escritorio, la navegación por teclado, la preferencia de movimiento reducido y los enlaces directos a cada año. Comprueba que los cambios de imágenes también estén reflejados en las variantes de tamaño, las precargas y la vista previa social. Después de publicar, verifica que la portada y los archivos públicos coincidan con la revisión de `main`.
