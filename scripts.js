// Cada operación queda definida en un solo sitio.
// Para añadir una función de un argumento, agrega una entrada aquí
// y reconoce su nombre en la lista "funciones".
const operaciones = {
  "+": {
    tipo: "binaria",
    operador: (a, b) => a + b,
    precedencia: 1,
  },
  "−": {
    tipo: "binaria",
    operador: (a, b) => a - b,
    precedencia: 1,
  },
  "×": {
    tipo: "binaria",
    operador: (a, b) => a * b,
    precedencia: 2,
  },
  "÷": {
    tipo: "binaria",
    operador: (a, b) => a / b,
    precedencia: 2,
  },
  "^": {
    tipo: "binaria",
    operador: (a, b) => a ** b,
    precedencia: 3,
  },
  "sin": {
    tipo: "funcion",
    operador: (x) => Math.sin(x),
  },
  "cos": {
    tipo: "funcion",
    operador: (x) => Math.cos(x),
  },
  "tan": {
    tipo: "funcion",
    operador: (x) => Math.tan(x),
  },
  "√": {
    tipo: "funcion",
    operador: (x) => Math.sqrt(x),
  },
  "log": {
    tipo: "funcion",
    operador: (x) => Math.log10(x),
  },
};

const display = document.querySelector("#display");
const history = document.querySelector("#history");
const keypad = document.querySelector(".keypad");

let expresion = "";
let resultadoMostrado = false;

function mostrar(valor) {
  display.textContent = valor;
}

function formatearResultado(valor) {
  if (!Number.isFinite(valor)) {
    throw new Error("Resultado no válido");
  }

  // Evita mostrar resultados con pequeños errores de precisión.
  const limpio = Number.parseFloat(valor.toPrecision(12));
  return String(limpio);
}
function normalizarExpresion(texto) {
  return texto
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replaceAll("√", "sqrt")
    .replaceAll("π", "pi");
}

function tokenizar(texto) {
  const entrada = normalizarExpresion(texto);
  const tokens = [];
  const patron = /\s*([0-9]*\.?[0-9]+|pi|e|sin|cos|tan|log|sqrt|[()+\-*/^%])/gy;

  let posicion = 0;

  while (posicion < entrada.length) {
    patron.lastIndex = posicion;
    const coincidencia = patron.exec(entrada);

    if (!coincidencia) {
      throw new Error("Carácter no reconocido");
    }

    tokens.push(coincidencia[1]);
    posicion = patron.lastIndex;
  }

  return tokens;
}

function calcular(texto) {
  const tokens = tokenizar(texto);
  let posicion = 0;

  function actual() {
    return tokens[posicion];
  }

  function consumir(tokenEsperado) {
    if (actual() !== tokenEsperado) {
      throw new Error("Expresión incompleta");
    }
    posicion += 1;
  }

  function expresionPrincipal() {
    let valor = termino();

    while (actual() === "+" || actual() === "-") {
      const simbolo = actual();
      posicion += 1;
      const siguiente = termino();
      const operacion = simbolo === "+" ? operaciones["+"] : operaciones["−"];
      valor = operacion.operador(valor, siguiente);
    }

    return valor;
  }

  function termino() {
    let valor = potencia();

    while (["*", "/", "%"].includes(actual())) {
      const simbolo = actual();
      posicion += 1;
      const siguiente = potencia();

      if (simbolo === "*") {
        valor = operaciones["×"].operador(valor, siguiente);
      } else if (simbolo === "/") {
        valor = operaciones["÷"].operador(valor, siguiente);
      } else {
        // Porcentaje postfix: 50% = 0.5
        valor = valor / 100;
      }
    }

    return valor;
  }

  function potencia() {
    let valor = unario();

    if (actual() === "^") {
      posicion += 1;
      // La potencia se evalúa de derecha a izquierda: 2^3^2 = 2^(3^2).
      valor = operaciones["^"].operador(valor, potencia());
    }

    return valor;
  }

  function unario() {
    if (actual() === "+") {
      posicion += 1;
      return unario();
    }

    if (actual() === "-") {
      posicion += 1;
      return -unario();
    }

    return primario();
  }

  function primario() {
    const token = actual();

    if (token === undefined) {
      throw new Error("Falta un valor");
    }

    if (token === "(") {
      posicion += 1;
      const valor = expresionPrincipal();
      consumir(")");
      return valor;
    }

    if (["sin", "cos", "tan", "log", "sqrt"].includes(token)) {
      posicion += 1;
      consumir("(");
      const argumento = expresionPrincipal();
      consumir(")");

      const nombre = token === "sqrt" ? "√" : token;
      return operaciones[nombre].operador(argumento);
    }

    if (token === "pi") {
      posicion += 1;
      return Math.PI;
    }

    if (token === "e") {
      posicion += 1;
      return Math.E;
    }

    if (/^[0-9]*\.?[0-9]+$/.test(token)) {
      posicion += 1;
      return Number(token);
    }

    throw new Error("Expresión no válida");
  }

  if (tokens.length === 0) {
    throw new Error("Escribe una expresión");
  }

  const valor = expresionPrincipal();

  if (posicion < tokens.length) {
    throw new Error("Expresión incompleta");
  }

  return valor;
}

function añadirValor(valor) {
  if (resultadoMostrado) {
    expresion = "";
    history.textContent = "";
    resultadoMostrado = false;
  }

  expresion += valor;
  mostrar(expresion);
}

function limpiar() {
  expresion = "";
  history.textContent = "";
  resultadoMostrado = false;
  mostrar("0");
}

function borrarUltimo() {
  if (resultadoMostrado) {
    limpiar();
    return;
  }

  expresion = expresion.slice(0, -1);
  mostrar(expresion || "0");
}

function calcularResultado() {
  try {
    const respuesta = calcular(expresion);
    history.textContent = `${expresion} =`;
    expresion = formatearResultado(respuesta);
    mostrar(expresion);
    resultadoMostrado = true;
  } catch {
    mostrar("Error");
    resultadoMostrado = true;
  }
}

keypad.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button");

  if (!boton) return;

  const accion = boton.dataset.action;
  const valor = boton.dataset.value;

  if (accion === "clear") {
    limpiar();
  } else if (accion === "delete") {
    borrarUltimo();
  } else if (accion === "equals") {
    calcularResultado();
  } else if (valor === "±") {
    // Cambia el signo de la expresión completa.
    añadirValor("−(" + expresion + ")");
  } else if (valor) {
    añadirValor(valor);
  }
});
