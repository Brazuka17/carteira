/* Ícones 3D do app Viagens & Milhas, desenhados em vetor. Troca os emojis de função pelos desenhos; clima e destinos ficam como estão.
   Se este arquivo não carregar, o app segue com os emojis. */
(function () {
  const AZ = ["#3b9eff", "#0b5fc0"], LA = ["#ffb547", "#e07b00"], VE = ["#3ecf8e", "#0e8a56"], TE = ["#2fc7b5", "#0a7f86"], RX = ["#a66bff", "#6a34c9"], VM = ["#ff6b6b", "#d1304b"], AM = ["#ffd23f", "#f29d0b"], CI = ["#8fa6b8", "#546b7d"], RS = ["#ff7ac0", "#c62a85"];
  const I = {
    hoje: [["#ffb224", "#ff7a1a"], [["c", 24, 24, 10, "m"], ["M24 4v5M24 39v5M4 24h5M39 24h5M9.9 9.9l3.5 3.5M34.6 34.6l3.5 3.5M38.1 9.9l-3.5 3.5M13.4 34.6l-3.5 3.5", "r"]]],
    mala: [AZ, [["M17 14V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5", "r"], ["M14 13h20a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5V18a5 5 0 0 1 5-5z", "m"], ["M18 19v15M30 19v15", "d"], ["M16 43h0M32 43h0", "r"]]],
    estrela: [AM, [["M24 5l5.8 11.9 13.1 1.9-9.5 9.2 2.3 13L24 34.8 12.300 41l2.300-13-9.500-9.200 13.100-1.900z", "m"]]],
    cartao: [RX, [["M10 10h28a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5z", "m"], ["M8 19.500h32", "b"], ["M11 31h8M33 31h4", "d"]]],
    fogo: [["#ff5c38", "#e0245e"], [["M25 4c1 8 12 12 12 24a13 13 0 0 1-26 0c0-6 3-9 5-12 1 3 2 5 4 5 2-6 1-12 5-17z", "m"], ["M24.500 25c1 4 6 5 6 10.500a6.500 6.500 0 0 1-13 0c0-4 5-6 7-10.500z", "s", "#ffd75e"]]],
    ticket: [LA, [["M8 12h32a3 3 0 0 1 3 3v5a4 4 0 0 0 0 8v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5a4 4 0 0 0 0-8v-5a3 3 0 0 1 3-3z", "m"], ["M30 17v2M30 23v2M30 29v2", "d"], ["M13 20h10M13 27h7", "d"]]],
    cal: [VM, [["M12 9h24a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5z", "m"], ["M16 5v7M32 5v7", "r"], ["M10 18.500h28", "d"], ["M15 26h0M24 26h0M33 26h0M15 34h0M24 34h0", "t"]]],
    vip: [TE, [["M16 11h16a5 5 0 0 1 5 5v12H11V16a5 5 0 0 1 5-5z", "s"], ["M9 20a4 4 0 0 1 4 4v4h22v-4a4 4 0 0 1 8 0v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4z", "m"], ["M11 37v5M37 37v5", "r"]]],
    crono: [AZ, [["M19 4h10M24 4v6M37 12l2 2", "r"], ["c", 24, 27, 16, "m"], ["M24 18v9l6 4", "d"]]],
    alarme: [VM, [["M6 13l7-6M42 13l-7-6M13 41l-3 3M35 41l3 3", "r"], ["c", 24, 26, 16, "m"], ["M24 17v9l6 4", "d"]]],
    camera: [RX, [["M17 12l3-5h8l3 5h7a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5z", "m"], ["M24 17.500a8 8 0 1 0 .01 0z", "d"], ["M37 18h0", "t"]]],
    lista: [VE, [["M12 6h24a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z", "m"], ["M14 16l2.500 2.500 4-4.500M14 26l2.500 2.500 4-4.500M26 17h8M26 27h8M14 36h20", "d"]]],
    aviao: [AZ, [["M24 3c2.500 0 4 3 4 7v8l16 10v5l-16-5v8l5 4v4l-9-3-9 3v-4l5-4v-8L4 33v-5l16-10v-8c0-4 1.500-7 4-7z", "m"]]],
    sobe: [AZ, [["M5 26l4-1.500 5 4 9-3.500L12 12l5-2 15 11 7-2.800c3-1.100 5.500.3 4.500 2.800-.5 1.500-2 2.400-4 3.200L15 34.500c-2 .8-3.500.4-5-1.500z", "m"], ["M6 42h36", "r"]]],
    desce: [TE, [["M7 11l4 1 3 6 9 3 1-16 5 2 6 17 7 2.500c3 1 4 4 2 5.500-1.200 1-3 .8-5 .1L12 23c-2-.7-3-1.500-3.500-4z", "m"], ["M6 42h36", "r"]]],
    sino: [AM, [["M24 5a12 12 0 0 1 12 12c0 10 3 13 5 16H7c2-3 5-6 5-16A12 12 0 0 1 24 5z", "m"], ["M20 40a4.500 4.500 0 0 0 8 0", "r"]]],
    passaporte: [["#4f7bd9", "#27408b"], [["M12 4h24a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z", "m"], ["M24 12a8 8 0 1 0 .01 0zM16 20h16M18 36h12", "d"]]],
    lupa: [CI, [["M32 32l10 10", "r"], ["c", 21, 21, 15, "m"], ["M14 20a7.500 7.500 0 0 1 6-6", "d"]]],
    olho: [CI, [["M3 24c5-9 12-14 21-14s16 5 21 14c-5 9-12 14-21 14S8 33 3 24z", "m"], ["M24 18a6 6 0 1 0 .01 0z", "d"]]],
    pessoa: [RX, [["c", 24, 15, 9, "m"], ["M6 43c1-11 8-15 18-15s17 4 18 15z", "m"]]],
    grupo: [TE, [["c", 33, 16, 7, "s"], ["M25 40c1-9 4-13 9-13s10 4 11 13z", "s"], ["c", 17, 15, 8, "m"], ["M3 41c1-10 6-14 14-14s13 4 14 14z", "m"]]],
    recibo: [VE, [["M10 5l5 3 4.500-3 4.500 3 4.500-3 4.500 3 5-3v38l-5-3-4.500 3-4.500-3-4.500 3-4.500-3-5 3z", "m"], ["M17 17h14M17 25h14M17 33h8", "d"]]],
    lampada: [AM, [["M24 4a14 14 0 0 1 8 25c-1.500 1.300-2 3-2 5H18c0-2-.5-3.700-2-5a14 14 0 0 1 8-25z", "m"], ["M19 39h10M21 44h6", "r"]]],
    cambio: [VE, [["c", 24, 24, 19, "m"], ["M14 20h18l-5-5M34 28H16l5 5", "d"]]],
    calc: [CI, [["M13 4h22a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z", "m"], ["M16 13h16", "b"], ["M17 24h0M24 24h0M31 24h0M17 34h0M24 34h0M31 34h0", "t"]]],
    mapa: [VE, [["M5 11l12-5 14 5 12-5v31l-12 5-14-5-12 5z", "m"], ["M17 8v28M31 13v27", "d"]]],
    barras: [AZ, [["M8 26h6a2 2 0 0 1 2 2v13H6V28a2 2 0 0 1 2-2z", "s"], ["M21 16h6a2 2 0 0 1 2 2v23H19V18a2 2 0 0 1 2-2z", "m"], ["M34 6h6a2 2 0 0 1 2 2v33H32V8a2 2 0 0 1 2-2z", "m"]]],
    linha: [RS, [["M10 5h28a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V10a5 5 0 0 1 5-5z", "m"], ["M12 32l8-9 6 5 10-13M29 15h7v7", "d"]]],
    moedas: [AM, [["c", 31, 17, 12, "s"], ["c", 19, 29, 15, "m"], ["M23 23.500c-3-2-8-1-8 2 0 4 8 2.500 8 6 0 3-5 4-8.500 2M19 20v2M19 36v2", "d"]]],
    etiqueta: [VM, [["M24 5h15a4 4 0 0 1 4 4v15L25 42a4 4 0 0 1-5.600 0L6 28.600A4 4 0 0 1 6 23z", "m"], ["M34 14h0", "t"]]],
    presente: [RS, [["M24 14c-8 0-12-3-10-7s8-1 10 7c2-8 8-11 10-7s-2 7-10 7z", "r"], ["M8 14h32a2 2 0 0 1 2 2v6H6v-6a2 2 0 0 1 2-2z", "m"], ["M9 24h30v15a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4z", "m"], ["M24 17v23", "d"]]],
    bussola: [TE, [["c", 24, 24, 19, "m"], ["M31 17l-4 10-10 4 4-10z", "d"]]],
    alvo: [VM, [["c", 24, 24, 19, "m"], ["M24 13a11 11 0 1 0 .01 0z", "d"], ["M24 24h0", "t"]]],
    clipe: [CI, [["M36 22L22 36a8 8 0 0 1-11.500-11.500L26 9a5.500 5.500 0 0 1 8 8L19.500 31.500", "r"]]],
    nota: [VE, [["M7 12h34a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3z", "m"], ["M24 18.500a5.500 5.500 0 1 0 .01 0z", "d"], ["M11 24h0M37 24h0", "t"]]],
    globo: [AZ, [["c", 24, 24, 19, "m"], ["M7 24h34M24 7c-10 9-10 25 0 34M24 7c10 9 10 25 0 34", "d"]]],
    raio: [TE, [["M28 3L9 27h12l-3 18 21-26H26z", "m"]]],
    moeda: [AM, [["c", 24, 24, 19, "m"], ["M24 12a12 12 0 1 0 .01 0z", "d"]]],
    trofeu: [AM, [["M12 10H5c0 8 3 12 9 13M36 10h7c0 8-3 12-9 13M24 30v8M16 42h16", "r"], ["M12 5h24v13a12 12 0 0 1-24 0z", "m"]]],
    repete: [TE, [["M8 22a16 16 0 0 1 28-8l4 4M40 8v10H30M40 26a16 16 0 0 1-28 8l-4-4M8 40V30h10", "r"]]],
    pare: [VM, [["c", 24, 24, 19, "m"], ["M14 24h20", "b", "#fff"]]],
    carro: [VM, [["M9 22l4-10a5 5 0 0 1 5-3h12a5 5 0 0 1 5 3l4 10a5 5 0 0 1 4 5v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2H13v2a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V27a5 5 0 0 1 4-5z", "m"], ["M14 21l3-7h14l3 7z", "s", "#dff2ff"], ["M12 29h0M36 29h0", "t"]]],
    taxi: [AM, [["M9 22l4-10a5 5 0 0 1 5-3h12a5 5 0 0 1 5 3l4 10a5 5 0 0 1 4 5v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2H13v2a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V27a5 5 0 0 1 4-5z", "m"], ["M14 21l3-7h14l3 7z", "s", "#dff2ff"], ["M12 29h0M36 29h0", "t"]]],
    cama: [RX, [["M6 10v31M42 41v-5", "r"], ["c", 15, 20, 5, "s", "#f3e6ff"], ["M6 26h31a6 6 0 0 1 6 6v5H6z", "m"]]],
    hotel: [RX, [["M11 5h26a3 3 0 0 1 3 3v35H8V8a3 3 0 0 1 3-3z", "m"], ["M17 14h0M24 14h0M31 14h0M17 22h0M24 22h0M31 22h0", "t"], ["M20 42V33h8v9", "d"]]],
    predio: [CI, [["M11 5h26a3 3 0 0 1 3 3v35H8V8a3 3 0 0 1 3-3z", "m"], ["M17 14h0M24 14h0M31 14h0M17 22h0M24 22h0M31 22h0", "t"], ["M20 42V33h8v9", "d"]]],
    pino: [VM, [["M24 3a15 15 0 0 1 15 15c0 11-15 27-15 27S9 29 9 18A15 15 0 0 1 24 3z", "m"], ["c", 24, 18, 5.5, "s", "#fff"]]],
    estac: [AZ, [["M11 4h26a7 7 0 0 1 7 7v26a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7V11a7 7 0 0 1 7-7z", "m"], ["M18 35V14h8a7 7 0 0 1 0 14h-8", "b", "#fff"]]],
    semaforo: [CI, [["M17 3h14a5 5 0 0 1 5 5v32a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5z", "m"], ["c", 24, 12, 4.4, "s", "#ff5c5c"], ["c", 24, 24, 4.4, "s", "#ffd23f"], ["c", 24, 36, 4.4, "s", "#3ecf8e"]]],
    porta: [LA, [["M13 4h22a3 3 0 0 1 3 3v36H10V7a3 3 0 0 1 3-3z", "m"], ["M31 25h0", "t"], ["M5 43h38", "r"]]],
    casa: [VM, [["M10 22h28v18a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z", "s", "#f5e3c8"], ["M24 4l20 18a2 2 0 0 1-1.5 3.5h-37A2 2 0 0 1 4 22z", "m"], ["M21 42v-9h6v9", "d", "#a5622a"]]],
    caixa: [AZ, [["M24 4v20M16 17l8 8 8-8", "r"], ["M6 26h9l3 6h12l3-6h9v13a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z", "m"]]],
    doc: [AZ, [["M12 4h17l10 10v27a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z", "m"], ["M16 22h16M16 29h16M16 36h9", "d"]]],
    ampulheta: [LA, [["M12 5h24M12 43h24", "r"], ["M14 7h20c0 9-4 13-8 17 4 4 8 8 8 17H14c0-9 4-13 8-17-4-4-8-8-8-17z", "m"], ["M20 14h8M19 37h10", "d"]]],
    engrenagem: [CI, [["M24 4v40M4 24h40M9.9 9.9l28.2 28.2M38.1 9.9L9.9 38.1", "r"], ["c", 24, 24, 14, "m"], ["M24 18a6 6 0 1 0 .01 0z", "d"]]],
    carrinho: [TE, [["M3 7h6l5 24h23M17 40h0M34 40h0", "r"], ["M11 13h33l-4 15H14z", "m"]]],
    celular: [AZ, [["M15 3h18a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z", "m"], ["M16 10h16v24H16z", "s", "#dff2ff"], ["M24 39.500h0", "t"]]],
    balanca: [LA, [["M24 7v33M14 42h20M8 13h32", "r"], ["M2 28l7-14 7 14a7 7 0 0 1-14 0z", "m"], ["M32 28l7-14 7 14a7 7 0 0 1-14 0z", "m"]]],
    lanche: [LA, [["M6 26h36", "r", "#3ecf8e"], ["M24 6c11 0 18 6 18 14H6C6 12 13 6 24 6z", "m"], ["M8 32h32v3a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7z", "m"], ["M17 13h0M25 11h0M32 14h0", "t"]]],
    tesoura: [RS, [["M15 33L36 5M33 33L12 5", "r"], ["c", 12, 37, 7, "m"], ["c", 36, 37, 7, "m"]]],
    lotus: [RS, [["M5 22c7 0 12 4 14 19C10 41 5 33 5 22zM43 22c-7 0-12 4-14 19 9 0 14-8 14-19z", "s"], ["M24 8c6 6 8 13 8 20 0 6-3 11-8 13-5-2-8-7-8-13 0-7 2-14 8-20z", "m"]]],
    notebook: [CI, [["M4 38h40", "r"], ["M11 8h26a3 3 0 0 1 3 3v23H8V11a3 3 0 0 1 3-3z", "m"], ["M13 13h22v15H13z", "s", "#dff2ff"]]],
    saude: [VM, [["M11 4h26a7 7 0 0 1 7 7v26a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7V11a7 7 0 0 1 7-7z", "m"], ["M24 14v20M14 24h20", "b", "#fff"]]],
    cadeado: [AM, [["M15 22v-6a9 9 0 0 1 18 0v6", "r"], ["M12 21h24a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V25a4 4 0 0 1 4-4z", "m"], ["M24 30v6", "d", "#5a3a00"]]],
    balao: [TE, [["M10 6h28a6 6 0 0 1 6 6v17a6 6 0 0 1-6 6H24l-11 9v-9h-3a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z", "m"], ["M14 17h20M14 25h12", "d"]]],
    livro: [AZ, [["M11 4h26a3 3 0 0 1 3 3v34a3 3 0 0 1-3 3H12a5 5 0 0 1-5-5V8a4 4 0 0 1 4-4z", "m"], ["M11 37h27M17 14h14M17 21h9", "d"]]],
    aviso: [AM, [["M20.500 6.500a4 4 0 0 1 7 0l16.500 30a4 4 0 0 1-3.500 6H7.500a4 4 0 0 1-3.500-6z", "m"], ["M24 18v10M24 35h0", "b", "#3a2600"]]],
    certo: [VE, [["c", 24, 24, 19, "m"], ["M14 25l7 7 13-15", "b", "#fff"]]],
    lapis: [LA, [["M33 5l10 10-26 26-13 3 3-13z", "m"], ["M28 10l10 10", "d"]]],
    olhoF: [CI, [["M3 24c5-9 12-14 21-14s16 5 21 14c-5 9-12 14-21 14S8 33 3 24z", "m"], ["M24 18a6 6 0 1 0 .01 0z", "d"], ["M8 42L40 6", "r", "#ff7b7b"]]],
    camisa: [AZ, [["M16 5c2 4 14 4 16 0l12 7-5 10-5-2v23H14V20l-5 2-5-10z", "m"]]],
    sacola: [RS, [["M16 17v-5a8 8 0 0 1 16 0v5", "r"], ["M9 15h30l3 25a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z", "m"]]]
  };
  // Aviões de voo: ida verde, volta azul. O sentido vem do data-dir mais próximo; sem ele, 🛫 é ida e 🛬 é volta
  const IDA = ["#34c46f", "#15803d"]; ["sobe", "desce", "aviao"].forEach(k => { I[k + "-ida"] = [IDA, I[k][1]]; I[k + "-volta"] = [AZ, I[k][1]]; });
  const MAPA = { "☀": "hoje", "🧳": "mala", "⭐": "estrela", "💳": "cartao", "🏧": "cartao", "🔥": "fogo", "🎫": "ticket", "🎟": "ticket", "📅": "cal", "🛋": "vip", "⏱": "crono", "⏰": "alarme", "📸": "camera", "📷": "camera", "✈": "aviao", "🛫": "sobe", "🛬": "desce", "🔔": "sino", "🛂": "passaporte", "🛃": "passaporte", "🔍": "lupa", "👁": "olho", "👤": "pessoa", "🤝": "grupo", "🧾": "recibo", "💡": "lampada", "💱": "cambio", "🧮": "calc", "🗺": "mapa", "📊": "barras", "📈": "linha", "💰": "moedas", "🏷": "etiqueta", "🎁": "presente", "🧭": "bussola", "🎯": "alvo", "📎": "clipe", "💵": "nota", "🌐": "globo", "⚡": "raio", "🪙": "moeda", "🏆": "trofeu", "🔁": "repete", "⛔": "pare", "🚗": "carro", "🚙": "carro", "🚕": "taxi", "🏨": "hotel", "🛏": "cama", "📍": "pino", "📌": "pino", "🅿": "estac", "🚦": "semaforo", "🚪": "porta", "🏠": "casa", "🏢": "predio", "📥": "caixa", "💸": "nota", "🔎": "lupa", "📋": "lista", "📄": "doc", "⏳": "ampulheta", "⚙": "engrenagem", "🛒": "carrinho", "📲": "celular", "📱": "celular", "⚖": "balanca", "🗓": "cal", "📆": "cal", "🍔": "lanche", "💆": "lotus", "💇": "tesoura", "💻": "notebook", "🏥": "saude", "🙈": "olhoF", "🕐": "crono", "🔒": "cadeado", "🔄": "repete", "💬": "balao", "📘": "livro", "🛑": "pare", "⚠": "aviso", "✅": "certo", "✏": "lapis", "👕": "camisa", "🛍": "sacola" };
  const el = (s, at) => s[0] === "c" ? `<circle cx="${s[1]}" cy="${s[2]}" r="${s[3]}" ${at}/>` : `<path d="${s[0]}" ${at}/>`, rl = s => s[0] === "c" ? s[4] : s[1], ex = s => s[0] === "c" ? s[5] : s[2];
  const mix = (c, p) => "#" + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * p + 255 * (1 - p)).toString(16).padStart(2, "0")).join("");
  // Azul e verde-água somem no fundo escuro: versão mais clara no tema escuro e sempre dentro do quadro azul do Hoje ("-c")
  const CLARO = [AZ, TE, IDA], cor = (x, y, f) => f ? `"${y}"` : x === y ? `"${x}"` : `"${x}" data-ld="${x},${y}"`;
  const pinta = (nome, atr) => atr.replace(/"(#\w+)" data-ld="([^"]+)"/, (m, a, ld) => `"${a}" style="${nome}:light-dark(${ld})"`);
  const simb = (id, par, ps, k, f) => { const [a, b] = par, cl = CLARO.includes(par), a1 = cl ? mix(a, .72) : a, b1 = cl ? mix(a, .95) : b, A = cor(a, a1, f), B = cor(b, b1, f);
    return `<radialGradient id="r-${id}" cx=".32" cy=".22" r=".95"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".18" ${pinta("stop-color", "stop-color=" + A)}/><stop offset="1" ${pinta("stop-color", "stop-color=" + B)}/></radialGradient><symbol id="ic-${id}" viewBox="-1 -1 50 52">${ps.map(s => { const r = rl(s), x = ex(s), v = x ? `"${x}"` : null;
      return r === "m" ? el(s, pinta("fill", "fill=" + B) + ' transform="translate(0 1.600)"') + el(s, `fill="url(#r-${id})"`) + el(s, 'fill="url(#ic-brilho)"')
        : r === "s" ? el(s, pinta("fill", "fill=" + (v || B))) + el(s, 'fill="url(#ic-brilho)"')
        : el(s, 'fill="none" stroke-linecap="round" stroke-linejoin="round" ' + pinta("stroke", "stroke=" + (v || (r === "r" ? (ps.some(y => rl(y) === "m") && k !== "hoje" && !cl ? B : A) : r === "b" ? '"#00000088"' : '"#ffffffe6"'))) + ` stroke-width="${r === "b" ? 6 : r === "t" ? 4.800 : r === "r" ? 4.400 : 3.200}"`); }).join("")}</symbol>`; };
  const NS = "http://www.w3.org/2000/svg", sp = document.createElement("div"); sp.setAttribute("aria-hidden", "true"); sp.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  sp.innerHTML = `<svg xmlns="${NS}" width="0" height="0"><defs><linearGradient id="ic-brilho" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${Object.keys(I).map(k => simb(k, I[k][0], I[k][1], k) + (CLARO.includes(I[k][0]) ? simb(k + "-c", I[k][0], I[k][1], k, true) : "")).join("")}</svg>`;
  document.documentElement.appendChild(sp);
  // Selo de programa ou categoria, na cor dele
  const feitos = {}, ALT = { cracha: "passaporte" };
  window.IC3 = (k, c, px) => { k = ALT[k] || k; if (!I[k]) return ""; let id = k;
    if (/^#[0-9a-f]{6}$/i.test(c || "")) { id = k + "-" + c.slice(1); if (!feitos[id]) { feitos[id] = 1; sp.firstChild.insertAdjacentHTML("beforeend", simb(id, [mix(c, .62), mix(c, .92)], I[k][1], k)); } }
    return `<svg class="ic3" width="${px}" height="${px}"><use href="#ic-${id}"/></svg>`; };
  const re = new RegExp("(" + Object.keys(MAPA).join("|") + ")\\uFE0F?", "gu"), tem = s => { re.lastIndex = 0; return re.test(s); };
  const troca = n => { const p = n.parentElement; if (!p || !tem(n.data) || p.closest("svg,script,style,option,textarea,title")) return;
    const lst = p.closest('[data-s="lista"]'), claro = p.closest(".heroi"), so = !n.data.replace(re, "").trim() && p.childNodes.length === 1 && !/^(BUTTON|B|P|H2)$/.test(p.tagName), f = document.createDocumentFragment(); let i = 0;
    n.data.replace(re, (m, c, pos) => { f.append(n.data.slice(i, pos)); i = pos + m.length; let k = c === "🧳" && (lst || /^\s*Lista/.test(n.data.slice(i))) ? "lista" : MAPA[c]; const dr = /^(sobe|desce|aviao)$/.test(k) && ((p.closest("[data-dir]") || { dataset: {} }).dataset.dir || (k === "sobe" ? "ida" : k === "desce" ? "volta" : "")); if (dr) k += "-" + dr; const s = document.createElementNS(NS, "svg"), u = document.createElementNS(NS, "use");
      s.setAttribute("class", "ic3"); s.setAttribute("aria-hidden", "true"); s.style.cssText = `width:${so ? 1.3 : 1.35}em;height:${so ? 1.3 : 1.35}em;vertical-align:-.3em;${so ? "display:inline-block" : ""}`;
      u.setAttribute("href", "#ic-" + k + (claro && CLARO.includes(I[k][0]) ? "-c" : "")); s.append(u); f.append(s); return m; });
    f.append(n.data.slice(i)); n.replaceWith(f); };
  const anda = r => { if (!tem(r.textContent)) return; const tw = document.createTreeWalker(r, 4), ns = []; let n; while (n = tw.nextNode()) ns.push(n); ns.forEach(troca); };
  const obs = new MutationObserver(ms => ms.forEach(m => m.type === "characterData" ? m.target.isConnected && troca(m.target) : m.addedNodes.forEach(x => x.isConnected && (x.nodeType === 1 ? x.closest("svg") || anda(x) : x.nodeType === 3 && troca(x)))));
  anda(document.body); obs.observe(document.body, { childList: true, subtree: true, characterData: true });
})();
