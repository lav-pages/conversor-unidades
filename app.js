const CATEGORIES = {
  length: {
    label: "Longitud",
    help: "Unidades de distancia: metros, kilómetros, pies, millas, etc.",
    units: [
      { value: "mm", label: "Milímetros (mm)" },
      { value: "cm", label: "Centímetros (cm)" },
      { value: "m", label: "Metros (m)" },
      { value: "km", label: "Kilómetros (km)" },
      { value: "in", label: "Pulgadas (in)" },
      { value: "ft", label: "Pies (ft)" },
      { value: "yd", label: "Yardas (yd)" },
      { value: "mi", label: "Millas (mi)" },
    ],
    convert(value, from, to) {
      const factors = {
        mm: 0.001,
        cm: 0.01,
        m: 1,
        km: 1000,
        in: 0.0254,
        ft: 0.3048,
        yd: 0.9144,
        mi: 1609.344,
      };
      return (value * factors[from]) / factors[to];
    },
  },
  temperature: {
    label: "Temperatura",
    help: "Unidades térmicas en grados y escala absoluta.",
    units: [
      { value: "C", label: "Celsius (°C)" },
      { value: "F", label: "Fahrenheit (°F)" },
      { value: "K", label: "Kelvin (K)" },
    ],
    convert(value, from, to) {
      if (from === to) return value;
      const toCelsius = {
        C: (v) => v,
        F: (v) => ((v - 32) * 5) / 9,
        K: (v) => v - 273.15,
      };
      const fromCelsius = {
        C: (v) => v,
        F: (v) => (v * 9) / 5 + 32,
        K: (v) => v + 273.15,
      };
      if (!toCelsius[from] || !fromCelsius[to]) return NaN;
      return fromCelsius[to](toCelsius[from](value));
    },
  },
  data: {
    label: "Datos",
    help: "Unidades decimales de almacenamiento de datos.",
    units: [
      { value: "B", label: "Bytes (B)" },
      { value: "KB", label: "Kilobytes (KB)" },
      { value: "MB", label: "Megabytes (MB)" },
      { value: "GB", label: "Gigabytes (GB)" },
      { value: "TB", label: "Terabytes (TB)" },
    ],
    convert(value, from, to) {
      const factors = {
        B: 1,
        KB: 1_000,
        MB: 1_000_000,
        GB: 1_000_000_000,
        TB: 1_000_000_000_000,
      };
      return (value * factors[from]) / factors[to];
    },
  },
  weight: {
    label: "Peso",
    help: "Unidades de masa/peso para uso común.",
    units: [
      { value: "mg", label: "Miligramos (mg)" },
      { value: "g", label: "Gramos (g)" },
      { value: "kg", label: "Kilogramos (kg)" },
      { value: "lb", label: "Libras (lb)" },
      { value: "oz", label: "Onzas (oz)" },
      { value: "t", label: "Toneladas (t)" },
    ],
    convert(value, from, to) {
      const factors = {
        mg: 0.000001,
        g: 0.001,
        kg: 1,
        lb: 0.45359237,
        oz: 0.028349523125,
        t: 1000,
      };
      return (value * factors[from]) / factors[to];
    },
  },
  time: {
    label: "Tiempo",
    help: "Convierte entre unidades de tiempo.",
    units: [
      { value: "ms", label: "Milisegundos (ms)" },
      { value: "s", label: "Segundos (s)" },
      { value: "min", label: "Minutos (min)" },
      { value: "h", label: "Horas (h)" },
      { value: "d", label: "Días (d)" },
      { value: "wk", label: "Semanas (wk)" },
    ],
    convert(value, from, to) {
      const factors = {
        ms: 0.001,
        s: 1,
        min: 60,
        h: 3600,
        d: 86400,
        wk: 604800,
      };
      return (value * factors[from]) / factors[to];
    },
  },
};

function parseNumber(value) {
  if (typeof value !== "string") return NaN;
  const normalized = value.trim().replace(",", ".");
  if (normalized === "") return NaN;
  return Number(normalized);
}

function roundTo(value, decimals = 6) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: 6,
  }).format(roundTo(value));
}

function convertUnits({ category, fromUnit, toUnit, value }) {
  const categoryConfig = CATEGORIES[category];
  if (!categoryConfig || !Number.isFinite(value)) {
    return { error: "entrada_invalida" };
  }

  const isFromValid = categoryConfig.units.some((unit) => unit.value === fromUnit);
  const isToValid = categoryConfig.units.some((unit) => unit.value === toUnit);

  if (!isFromValid || !isToValid) {
    return { error: "unidad_invalida" };
  }

  if (fromUnit === toUnit) {
    return {
      error: "misma_unidad",
      result: value,
      formula: `${formatNumber(value)} ${fromUnit} → ${formatNumber(value)} ${toUnit}`,
    };
  }

  const result = categoryConfig.convert(value, fromUnit, toUnit);
  if (!Number.isFinite(result)) {
    return { error: "conversion_invalida" };
  }

  return {
    result,
    formula: `${formatNumber(value)} ${fromUnit} → ${formatNumber(result)} ${toUnit}`,
  };
}

function initTomSelect(selectElement) {
  if (typeof window.TomSelect !== "function") return null;
  return new window.TomSelect(selectElement, {
    create: false,
    sortField: [{ field: "$order", direction: "asc" }],
    maxOptions: 10,
    dropdownParent: "body",
    controlInput: null,
    render: {
      no_results: () => '<div class="no-results">Sin resultados</div>',
    },
  });
}

function initConverter() {
  const categorySelect = document.getElementById("category");
  const fromUnitSelect = document.getElementById("from-unit");
  const toUnitSelect = document.getElementById("to-unit");
  const inputValue = document.getElementById("input-value");
  const fromUnitLabel = document.getElementById("from-unit-label");
  const toUnitLabel = document.getElementById("to-unit-label");
  const swapBtn = document.getElementById("swap-btn");
  const copyBtn = document.getElementById("copy-btn");
  const resultValue = document.getElementById("result-value");
  const formulaValue = document.getElementById("formula-value");
  const errorEl = document.getElementById("error-message");

  const selects = {};
  const categoryTs = initTomSelect(categorySelect);

  function getSelectedCategory() {
    return categoryTs ? categoryTs.getValue() : categorySelect.value;
  }

  function setupUnitOptions() {
    const category = getSelectedCategory();
    const config = CATEGORIES[category];
    if (!config) return;

    fromUnitLabel.textContent = `Unidad origen (${config.label})`;
    toUnitLabel.textContent = `Unidad destino (${config.label})`;

    const options = config.units.map((unit) => ({
      value: unit.value,
      text: unit.label,
    }));
    const fromDefault = config.units[0].value;
    const toDefault = config.units[Math.min(1, config.units.length - 1)].value;

    function syncUnitSelect(selectKey, nativeSelect, defaultValue) {
      const instance = selects[selectKey];
      if (instance) {
        instance.clear(true);
        instance.clearOptions();
        instance.addOptions(options);
        instance.setValue(defaultValue, true);
        instance.refreshOptions(false);
        return;
      }

      nativeSelect.innerHTML = options
        .map((opt) => `<option value="${opt.value}">${opt.text}</option>`)
        .join("");
      nativeSelect.value = defaultValue;

      const created = initTomSelect(nativeSelect);
      selects[selectKey] = created;
      if (created) {
        created.on("change", runConversion);
      }
    }

    syncUnitSelect("from", fromUnitSelect, fromDefault);
    syncUnitSelect("to", toUnitSelect, toDefault);
  }

  function resetView() {
    resultValue.textContent = "0";
    formulaValue.textContent = "Ingresa un valor para convertir.";
  }

  function runConversion() {
    const value = parseNumber(inputValue.value);
    const category = getSelectedCategory();
    const fromUnit = fromUnitSelect.value;
    const toUnit = toUnitSelect.value;

    const conversion = convertUnits({ category, fromUnit, toUnit, value });

    if (conversion.error) {
      if (conversion.error === "entrada_invalida") {
        errorEl.textContent = "Ingresa un valor numérico válido.";
        resetView();
        return;
      } else if (conversion.error === "misma_unidad") {
        errorEl.textContent =
          "La unidad de origen y destino no pueden ser iguales. Elige unidades distintas.";
        resultValue.textContent = `${formatNumber(conversion.result)} ${toUnit}`;
        formulaValue.textContent = `${conversion.formula} (sin conversión)`;
        return;
      } else {
        errorEl.textContent = "Selecciona unidades válidas para esta categoría.";
        resetView();
        return;
      }
    }

    resultValue.textContent = `${formatNumber(conversion.result)} ${toUnit}`;
    formulaValue.textContent = conversion.formula;
    errorEl.textContent = "";
  }

  function handleCategoryChange() {
    setupUnitOptions();
    runConversion();
  }

  if (categoryTs) {
    categoryTs.on("change", handleCategoryChange);
  } else {
    categorySelect.addEventListener("change", handleCategoryChange);
  }
  inputValue.addEventListener("input", runConversion);

  swapBtn.addEventListener("click", () => {
    const from = selects.from ? selects.from.getValue() : fromUnitSelect.value;
    const to = selects.to ? selects.to.getValue() : toUnitSelect.value;

    if (selects.from && selects.to) {
      selects.from.setValue(to, true);
      selects.to.setValue(from, true);
    } else {
      fromUnitSelect.value = to;
      toUnitSelect.value = from;
    }
    runConversion();
  });

  copyBtn.addEventListener("click", async () => {
    if (!navigator.clipboard) {
      errorEl.textContent = "Tu navegador no permite copiar automáticamente.";
      return;
    }
    const text = `Resultado: ${resultValue.textContent}\n${formulaValue.textContent}`;
    try {
      await navigator.clipboard.writeText(text);
      errorEl.textContent = "Resultado copiado al portapapeles.";
    } catch (_error) {
      errorEl.textContent = "No se pudo copiar el resultado.";
    }
  });

  setupUnitOptions();
  resetView();
  runConversion();
}

if (typeof document !== "undefined") {
  initConverter();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { parseNumber, convertUnits };
}
