# Plan: Conversor de Unidades (versión ampliada y estructurada)

## 1. Objetivo
Construir un conversor de unidades robusto de una sola página, rápido y claro, con categorías separadas y unidades coherentes según la selección.

## 2. Categorías y unidades soportadas

### Longitud
- mm, cm, m, km, in, ft, yd, mi

### Temperatura
- °C, °F, K

### Datos (decimal)
- B, KB, MB, GB, TB

### Peso
- mg, g, kg, lb, oz, t

### Tiempo
- ms, s, min, h, d, wk

## 3. Comportamiento esperado de UX
- Al cambiar categoría, los selects de unidad origen/destino se reconstruyen con unidades válidas de esa categoría.
- No se deben mezclar categorías (ej. en temperatura nunca mostrar metros/pies).
- Conversión automática al modificar valor, unidades o categoría.
- Botón “Invertir unidades” sin perder categoría activa.
- Botón “Copiar resultado”.

## 4. Requisitos funcionales
- Conversión bidireccional en todas las categorías.
- Validación de entrada numérica (incluyendo decimales).
- Mensajes de error claros ante valor inválido.
- Mostrar fórmula o trazabilidad de conversión.
- Selects modernos y consistentes con tema oscuro.

## 5. Requisitos no funcionales
- Respuesta inmediata en cliente (sin backend).
- Diseño responsive y legible.
- Arquitectura extensible para agregar nuevas categorías.
- Sin persistencia de datos del usuario.

## 6. Implementación técnica sugerida
- Motor de conversión por categoría:
  - Magnitudes lineales: factor a unidad base.
  - Temperatura: funciones directas de ida/vuelta vía Celsius.
- Selects custom con Tom Select.
- Funciones puras:
  - parseo numérico,
  - conversión,
  - formateo de salida.

## 7. Criterios de aceptación
- `1 ft = 0.3048 m`
- `0°C = 32°F`
- `273.15 K = 0°C`
- `1024 KB = 0.001024 GB`
- `1 kg = 2.2046226218 lb` (aprox)
- `2 h = 120 min`
- En temperatura solo deben verse unidades térmicas.
- Entrada no numérica muestra error claro.

## 8. Tareas de ejecución
1. Definir catálogo de categorías y unidades.
2. Implementar motor de conversión por categoría.
3. Integrar selects dinámicos por categoría.
4. Implementar invertir/copiar/validaciones.
5. Ajustar diseño y contraste de dropdown.
6. Probar casos felices, bordes y coherencia de categorías.
