const dolar = 41.30;

class Gasto {
    constructor(nombre, monto, cuotas, esDolar = false) {
        this.nombre = nombre;
        this.monto = monto;
        this.cuotas = cuotas;
        this.esDolar = esDolar;
    }

    get montoFinal() {
        if (this.esDolar) {
            return this.monto * dolar;
        }

        return this.monto;
    }
}

const meses = [
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
    'enero27',
    'febrero27',
    'marzo27',
    'abril27',
    'mayo27',
    'junio27',
    'julio27'
];
//14.250

let gastos = [
    new Gasto("MercadoPago2", 231, 4),
    new Gasto("MercadoPago3", 305, 2),
    new Gasto("MercadoPago4", 298, 2),
    new Gasto("MercadoPago5", 330, 1),
    new Gasto("Ibelars", 1796, 4),
    new Gasto("paprik", 316, 3),

    // Gasto en dólares
    new Gasto("google", 2, 10, true),

    new Gasto("apple", 2, 10, true),

    new Gasto("prestamo", 1275, 10)
];

let result = 0;
for (g = 0; g < gastos.length; g++) {
    //result= gastos[g].amount * gastos[g].cuotas;
    console.log(gastos[g].monto * gastos[g].cuotas);
    result = result + (gastos[g].monto * gastos[g].cuotas)
}
console.log(`Total es ${result}`)



/* Buscar cantidad máxima de cuotas */
let maxCuota = 0;

for (const gasto of gastos) {
    if (gasto.cuotas > maxCuota) {
        maxCuota = gasto.cuotas;
    }
}

/* Construir matriz */
let matriz = [];

for (const gasto of gastos) {

    let fila = [];

    for (let i = 0; i < maxCuota; i++) {

        if (i < gasto.cuotas) {
            fila.push(gasto.montoFinal);
        }
        else {
            fila.push(0);
        }

    }

    matriz.push(fila);
}

/* Calcular total por mes */
let deudaTotal = 0;

for (let c = 0; c < maxCuota; c++) {

    let totalMes = 0;

    for (let f = 0; f < matriz.length; f++) {
        totalMes += matriz[f][c];
    }

    console.log(`Cuota ${meses[c]} valor total ${totalMes}`);

    deudaTotal += totalMes;
}

console.log(`Deuda total: ${deudaTotal}`);